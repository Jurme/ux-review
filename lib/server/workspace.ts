import { auth } from "@/auth"
import { bindSession, emptyWorkspace, isState, type Profile } from "@/lib/access"
import { activePortalEmails, hasPortalAccess, revokePortalAccess } from "@/lib/server/signup"
import { deleteSupabaseAuthUser } from "@/lib/server/supabase-auth"
import { sql } from "@/lib/db"
import * as mutations from "@/lib/mutations"
import { uid } from "@/lib/format"
import { PRIMARY_ADMIN_EMAIL } from "@/lib/admin"
import type { AppState, Mutation, User } from "@/lib/types"

const ID = "main"

type Row = { document: string; revision: number | string }

export async function sessionProfile(): Promise<Profile | null> {
  const session = await auth()
  const email = session?.user?.email?.trim().toLowerCase()
  if (!session || !email) return null
  return {
    email,
    name: session.user?.name?.trim() || email,
    provider: "email",
  }
}

export async function currentProfile(): Promise<Profile | null> {
  const profile = await sessionProfile()
  if (!profile || !(await hasPortalAccess(profile.email))) return null
  return profile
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
  const [read, allowedList] = await Promise.all([readRow(), activePortalEmails()])
  let row = read
  const allowedEmails = new Set(allowedList)
  if (!row) {
    const created = emptyWorkspace(profile)
    const revision = await insertRow(created)
    if (revision) return { ok: true as const, state: created, revision }
    row = await readRow()
    if (!row) return { ok: false as const, error: "unavailable" as const }
  }
  const bound = bindSession(row.state, profile)
  if (!bound.ok) return { ok: false as const, error: bound.error, email: profile.email }
  let membershipChanged = false
  const users = bound.state.users.map((user) => {
    const isAdmin = user.email.toLowerCase() === PRIMARY_ADMIN_EMAIL
    const role = isAdmin ? "admin" as const : "member" as const
    const accountStatus = isAdmin || allowedEmails.has(user.email.toLowerCase()) ? "active" as const : "disabled" as const
    if (user.role !== role || user.accountStatus !== accountStatus) membershipChanged = true
    return user.role === role && user.accountStatus === accountStatus ? user : { ...user, role, accountStatus }
  })
  const normalized = membershipChanged ? { ...bound.state, users } : bound.state
  const slimmed = slimState(normalized)
  const next = slimmed ?? normalized
  if (!bound.activate && !slimmed && !membershipChanged) return { ok: true as const, state: next, revision: row.revision }
  const revision = await updateRow(next, row.revision)
  if (!revision) {
    if (attempt > 2) return { ok: false as const, error: "unavailable" as const }
    return openWorkspace(profile, attempt + 1)
  }
  return { ok: true as const, state: next, revision }
}

export async function addAcceptedMember(email: string, name: string, title = "") {
  const normalized = email.trim().toLowerCase()
  for (let attempt = 0; attempt < 4; attempt += 1) {
    const row = await readRow()
    if (!row) return false
    const existing = row.state.users.find((user) => user.email.toLowerCase() === normalized)
    const added: User = existing
      ? { ...existing, name: name.trim() || existing.name, title: title.trim() || existing.title, role: "member", accountStatus: "active" }
      : {
          id: uid("user"),
          name: name.trim() || normalized,
          email: normalized,
          role: "member",
          title: title.trim(),
          accountStatus: "active",
          theme: "light",
        }
    const next: AppState = {
      ...row.state,
      users: existing
        ? row.state.users.map((user) => user.id === existing.id ? added : user)
        : [...row.state.users, added],
    }
    if (await updateRow(next, row.revision)) return true
  }
  return false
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
  updateMember: mutations.updateMember,
  removeMember: mutations.removeMember,
  updateProfile: mutations.updateProfile,
  setAvailability: mutations.setAvailability,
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

export async function mutateWorkspace(profile: Profile, action: ActionName, args: unknown[], expected: number) {
  const opened = await openWorkspace(profile)
  if (!opened.ok) return opened
  if (opened.revision !== expected) return { ok: false as const, error: "conflict" as const }
  const removed = action === "removeMember"
    ? opened.state.users.find((user) => user.id === args[0]) ?? null
    : null
  const run = actions[action] as (state: AppState, ...rest: unknown[]) => Mutation | Promise<Mutation>
  const result = await run(opened.state, ...args)
  if (!result.ok) return { ok: false as const, error: "rejected" as const, message: result.message, state: opened.state, revision: opened.revision }
  if (action === "sweepBoard" && result.state === opened.state) {
    return { ok: true as const, message: result.message, id: result.id, state: opened.state, revision: opened.revision }
  }
  const revision = await updateRow(result.state, opened.revision)
  if (!revision) return { ok: false as const, error: "conflict" as const }
  if (removed) {
    await revokePortalAccess(removed.email)
    await deleteSupabaseAuthUser(removed.email).catch(() => undefined)
  }
  return { ok: true as const, message: result.message, id: result.id, state: result.state, revision }
}
