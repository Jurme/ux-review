import { auth } from "@/auth"
import { bindSession, emptyWorkspace, isState, type Profile } from "@/lib/access"
import { findCredential } from "@/lib/credentials"
import { sql } from "@/lib/db"
import { sendInvite, signInLink } from "@/lib/mail"
import * as mutations from "@/lib/mutations"
import type { AppState, Mutation } from "@/lib/types"

const ID = "main"

type Row = { document: string; revision: number | string }

export async function currentProfile(): Promise<Profile | null> {
  const session = await auth()
  const email = session?.user?.email?.trim().toLowerCase()
  if (!session || !email) return null
  return {
    email,
    name: session.user?.name?.trim() || email,
    provider: session.provider === "microsoft" ? "microsoft" : session.provider === "email" ? "email" : "google",
  }
}

export async function peekRevision() {
  const rows = await sql<{ revision: number | string }>("select revision from workspace_state where id = $1", [ID])
  return rows[0] ? Number(rows[0].revision) : null
}

function slimState(state: AppState) {
  const activities = state.activities.length > 40 ? state.activities.slice(0, 40) : state.activities
  const notifications = state.notifications.length > 40 ? state.notifications.slice(0, 40) : state.notifications
  if (activities === state.activities && notifications === state.notifications) return null
  return { ...state, activities, notifications }
}

async function readRow() {
  const rows = await sql<Row>("select document, revision from workspace_state where id = $1", [ID])
  const row = rows[0]
  if (!row) return null
  const parsed: unknown = JSON.parse(row.document)
  if (!isState(parsed)) return null
  return { state: parsed, revision: Number(row.revision) }
}

async function insertRow(state: AppState) {
  const rows = await sql<Row>(
    "insert into workspace_state (id, document, revision) values ($1, $2, 1) on conflict (id) do nothing returning document, revision",
    [ID, JSON.stringify(state)],
  )
  return rows[0] ? Number(rows[0].revision) : null
}

async function updateRow(state: AppState, revision: number) {
  const rows = await sql<{ revision: number | string }>(
    "update workspace_state set document = $1, revision = revision + 1, updated_at = now() where id = $2 and revision = $3 returning revision",
    [JSON.stringify(state), ID, revision],
  )
  return rows[0] ? Number(rows[0].revision) : null
}

export async function openWorkspace(profile: Profile, attempt = 0) {
  let row = await readRow()
  if (!row) {
    const created = emptyWorkspace(profile)
    const revision = await insertRow(created)
    if (revision) return { ok: true as const, state: created, revision }
    row = await readRow()
    if (!row) return { ok: false as const, error: "unavailable" as const }
  }
  const bound = bindSession(row.state, profile)
  if (!bound.ok) return { ok: false as const, error: "invite_required" as const, email: profile.email }
  const slimmed = slimState(bound.state)
  const next = slimmed ?? bound.state
  if (!bound.activate && !slimmed) return { ok: true as const, state: next, revision: row.revision }
  const revision = await updateRow(next, row.revision)
  if (!revision) {
    if (attempt > 2) return { ok: false as const, error: "unavailable" as const }
    return openWorkspace(profile, attempt + 1)
  }
  return { ok: true as const, state: next, revision }
}

const actions = {
  saveReview: mutations.saveReview,
  publishReview: mutations.publishReview,
  deleteDraft: mutations.deleteDraft,
  deleteReview: mutations.deleteReview,
  rescheduleReview: mutations.rescheduleReview,
  setLifecycle: mutations.setLifecycle,
  setResolved: mutations.setResolved,
  restoreReview: mutations.restoreReview,
  sweepBoard: mutations.sweepBoard,
  remindReviewer: mutations.remindReviewer,
  setReviewerStatus: mutations.setReviewerStatus,
  saveFeedback: mutations.saveFeedback,
  deleteFeedback: mutations.deleteFeedback,
  setFeedbackStatus: mutations.setFeedbackStatus,
  respondToFeedback: mutations.respondToFeedback,
  saveCriterion: mutations.saveCriterion,
  duplicateCriterion: mutations.duplicateCriterion,
  deleteCriterion: mutations.deleteCriterion,
  reorderCriterion: mutations.reorderCriterion,
  saveTemplate: mutations.saveTemplate,
  deleteTemplate: mutations.deleteTemplate,
  inviteMember: mutations.inviteMember,
  updateMember: mutations.updateMember,
  removeMember: mutations.removeMember,
  updateProfile: mutations.updateProfile,
  updateWorkspace: mutations.updateWorkspace,
  addProject: mutations.addProject,
  renameProject: mutations.renameProject,
  removeProject: mutations.removeProject,
  setTheme: mutations.setTheme,
  markRead: mutations.markRead,
  markAllRead: mutations.markAllRead,
  resetDemo: mutations.loadSample,
} as const

export type ActionName = keyof typeof actions

export function isAction(value: unknown): value is ActionName {
  return typeof value === "string" && value in actions
}

export async function mutateWorkspace(profile: Profile, action: ActionName, args: unknown[], expected: number, origin: string) {
  const opened = await openWorkspace(profile)
  if (!opened.ok) return opened
  if (opened.revision !== expected) return { ok: false as const, error: "conflict" as const }
  let nextArgs = args
  if (action === "inviteMember") {
    const input = (args[0] ?? {}) as { name?: unknown; email?: unknown }
    const email = typeof input.email === "string" ? input.email.trim().toLowerCase() : ""
    const account = email ? await findCredential(email) : null
    nextArgs = [{ name: account?.name || (typeof input.name === "string" ? input.name : ""), email }]
  }
  const run = actions[action] as (state: AppState, ...rest: unknown[]) => Mutation | Promise<Mutation>
  const result = await run(opened.state, ...nextArgs)
  if (!result.ok) return { ok: false as const, error: "rejected" as const, message: result.message, state: opened.state, revision: opened.revision }
  const revision = await updateRow(result.state, opened.revision)
  if (!revision) return { ok: false as const, error: "conflict" as const }
  const note = await deliverInvites(opened.state, result.state, action, result.id, origin, profile.name)
  return { ok: true as const, message: note ? `${result.message} ${note}` : result.message, id: result.id, state: result.state, revision }
}

async function deliverInvites(before: AppState, after: AppState, action: ActionName, id: string | undefined, origin: string, senderName: string) {
  const targets: { email: string; name: string; reviewTitle?: string; next?: string }[] = []
  if (action === "inviteMember" && id) {
    const person = after.users.find((user) => user.id === id)
    if (person?.accountStatus === "invited") targets.push({ email: person.email, name: person.name })
  }
  if ((action === "saveReview" || action === "publishReview") && id) {
    const review = after.reviews.find((item) => item.id === id)
    const previous = before.reviews.find((item) => item.id === id)
    if (review && review.lifecycle !== "draft") {
      const already = new Set(previous && previous.lifecycle !== "draft" ? previous.reviewers.map((item) => item.userId) : [])
      for (const reviewer of review.reviewers) {
        if (already.has(reviewer.userId)) continue
        const person = after.users.find((user) => user.id === reviewer.userId)
        if (!person) continue
        targets.push({ email: person.email, name: person.name, reviewTitle: review.title, next: `/reviews/${review.id}` })
      }
    }
  }
  if (targets.length === 0) return ""
  const results = []
  for (const target of targets) {
    const account = await findCredential(target.email)
    results.push(await sendInvite({
      to: target.email,
      recipientName: target.name,
      senderName,
      workspaceName: after.workspace.name,
      reviewTitle: target.reviewTitle,
      link: signInLink(origin, target.email, account ? "sign-in" : "sign-up", target.next),
    }))
  }
  if (results.every((item) => item === "sent")) return "A sign-in link was emailed."
  if (results.every((item) => item === "unconfigured")) return "The sign-in email isn’t set up yet."
  if (results.some((item) => item === "limited")) return "Too many emails were sent just now. Try again later."
  return "The sign-in email did not send."
}
