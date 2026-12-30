import { auth } from "@/auth"
import { bindSession, emptyWorkspace, type Profile } from "@/lib/access"
import { activePortalEmails, hasPortalAccess, revokePortalAccess } from "@/lib/server/signup"
import { deleteSupabaseAuthUser } from "@/lib/server/supabase-auth"
import { isRetryableDatabaseError, sql } from "@/lib/db"
import { commitIfCurrent, createWorkspace, loadState } from "@/lib/server/records"
import { type PatchEntry } from "@/lib/workspace-patch"
import * as mutations from "@/lib/mutations"
import { uid } from "@/lib/format"
import { PRIMARY_ADMIN_EMAIL } from "@/lib/admin"
import type { AppState, Mutation, User } from "@/lib/types"

const ID = "main"
const PATCH_KEEP = 200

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

function wait(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

async function pause(attempt: number) {
  await wait(Math.min(120, 10 * attempt) + Math.floor(Math.random() * 30))
}

export async function patchesAfter(since: number, current: number): Promise<PatchEntry[] | null> {
  if (!Number.isInteger(since) || !Number.isInteger(current) || current <= since || current - since > PATCH_KEEP) return null
  try {
    return await readPatches(since, current)
  } catch (error) {
    const text = error instanceof Error ? error.message : String(error)
    if (/42P01|workspace_patches/i.test(text)) return null
    throw error
  }
}

async function readPatches(since: number, current: number): Promise<PatchEntry[] | null> {
  const rows = await sql<{ revision: number | string; patch: string }>(
    "select revision, patch from workspace_patches where revision > $1 and revision <= $2 order by revision asc",
    [since, current],
  )
  if (rows.length !== current - since) return null
  let bytes = 0
  const entries: PatchEntry[] = []
  for (const row of rows) {
    bytes += row.patch.length
    if (bytes > 120_000) return null
    const revision = Number(row.revision)
    let patch: PatchEntry["patch"]
    try {
      const parsed: unknown = JSON.parse(row.patch)
      if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return null
      patch = parsed as PatchEntry["patch"]
    } catch {
      return null
    }
    entries.push({ revision, patch })
  }
  for (let index = 0; index < entries.length; index += 1) {
    if (entries[index].revision !== since + index + 1) return null
  }
  return entries
}

function prepare(state: AppState, profile: Profile, allowedEmails: Set<string>) {
  const bound = bindSession(state, profile)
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
  return { ok: true as const, state: next, write: Boolean(bound.activate || slimmed || membershipChanged) }
}

async function openedWorkspace(profile: Profile) {
  const loaded = await loadState()
  if (loaded) return loaded
  return createWorkspace(emptyWorkspace(profile))
}

export async function openWorkspace(profile: Profile) {
  try {
    const allowedEmails = new Set(await activePortalEmails())
    const deadline = Date.now() + 5000
    for (let attempt = 0; attempt < 80 && Date.now() < deadline; attempt += 1) {
      try {
        const row = await openedWorkspace(profile)
        const prepared = prepare(row.state, profile, allowedEmails)
        if (!prepared.ok) return prepared
        if (!prepared.write) return { ok: true as const, state: prepared.state, revision: row.revision }
        const revision = await commitIfCurrent(row, prepared.state)
        if (revision) return { ok: true as const, state: prepared.state, revision }
      } catch (error) {
        if (!isRetryableDatabaseError(error)) throw error
      }
      await pause(attempt + 1)
    }
    return { ok: false as const, error: "unavailable" as const }
  } catch (error) {
    if (isRetryableDatabaseError(error)) return { ok: false as const, error: "unavailable" as const }
    throw error
  }
}

export async function addAcceptedMember(email: string, name: string, title = "") {
  const normalized = email.trim().toLowerCase()
  try {
    const deadline = Date.now() + 5000
    for (let attempt = 0; attempt < 80 && Date.now() < deadline; attempt += 1) {
      try {
        const row = await loadState()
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
        const revision = await commitIfCurrent(row, next)
        if (revision) return true
      } catch (error) {
        if (!isRetryableDatabaseError(error)) throw error
      }
      await pause(attempt + 1)
    }
    return false
  } catch (error) {
    if (isRetryableDatabaseError(error)) return false
    throw error
  }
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
  claimCollectables: mutations.claimCollectables,
  revealCollectable: mutations.revealCollectable,
  saveKnowledgeProgress: mutations.saveKnowledgeProgress,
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
  return typeof value === "string" && Object.hasOwn(actions, value)
}

export async function mutateWorkspace(profile: Profile, action: ActionName, args: unknown[], _expected: number) {
  void _expected
  try {
    const allowedEmails = new Set(await activePortalEmails())
    const deadline = Date.now() + 5000
    for (let attempt = 0; attempt < 80 && Date.now() < deadline; attempt += 1) {
      try {
        const row = await openedWorkspace(profile)
        const prepared = prepare(row.state, profile, allowedEmails)
        if (!prepared.ok) return prepared
        const removedEmail = action === "removeMember"
          ? prepared.state.users.find((user) => user.id === args[0])?.email ?? null
          : null
        const run = actions[action] as (state: AppState, ...rest: unknown[]) => Mutation | Promise<Mutation>
        const result = await run(prepared.state, ...args)
        if (!result.ok) return { ok: false as const, error: "rejected" as const, message: result.message, state: prepared.state, revision: row.revision }
        if ((action === "sweepBoard" || action === "claimCollectables" || action === "revealCollectable" || action === "saveKnowledgeProgress") && result.state === prepared.state) {
          return { ok: true as const, message: result.message, id: result.id, state: prepared.state, revision: row.revision, removedEmail: null }
        }
        const revision = await commitIfCurrent(row, result.state)
        if (revision) {
          if (removedEmail) {
            await revokePortalAccess(removedEmail)
            await deleteSupabaseAuthUser(removedEmail).catch(() => undefined)
          }
          return { ok: true as const, message: result.message, id: result.id, state: result.state, revision, removedEmail }
        }
      } catch (error) {
        if (!isRetryableDatabaseError(error)) throw error
      }
      await pause(attempt + 1)
    }
    return { ok: false as const, error: "unavailable" as const }
  } catch (error) {
    if (isRetryableDatabaseError(error)) return { ok: false as const, error: "unavailable" as const }
    throw error
  }
}
