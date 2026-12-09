import { auth } from "@/auth"
import { bindSession, emptyWorkspace, isState, type Profile } from "@/lib/access"
import { activePortalEmails, hasPortalAccess, revokePortalAccess } from "@/lib/server/signup"
import { deleteSupabaseAuthUser } from "@/lib/server/supabase-auth"
import { isRetryableDatabaseError, sql, transaction, type Query } from "@/lib/db"
import { diffState, type PatchEntry } from "@/lib/workspace-patch"
import * as mutations from "@/lib/mutations"
import { uid } from "@/lib/format"
import { PRIMARY_ADMIN_EMAIL } from "@/lib/admin"
import type { AppState, Mutation, User } from "@/lib/types"

const ID = "main"
const PATCH_KEEP = 200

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

function wait(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

async function withWorkspace<T>(run: (query: Query) => Promise<T>): Promise<T> {
  let last: unknown
  for (let attempt = 0; attempt < 5; attempt += 1) {
    try {
      return await transaction(run)
    } catch (error) {
      last = error
      if (!isRetryableDatabaseError(error) || attempt === 4) throw error
      await wait(40 * (attempt + 1))
    }
  }
  throw last
}

async function lockRow(query: Query) {
  const rows = await query<Row>("select document, revision from workspace_state where id = $1 for update", [ID])
  const row = rows[0]
  if (!row) return null
  const parsed: unknown = JSON.parse(row.document)
  if (!isState(parsed)) return null
  return { state: parsed, revision: Number(row.revision) }
}

async function lockOrCreate(query: Query, seed: AppState) {
  const existing = await lockRow(query)
  if (existing) return existing
  await query(
    "insert into workspace_state (id, document, revision) values ($1, $2, 1) on conflict (id) do nothing",
    [ID, JSON.stringify(seed)],
  )
  const created = await lockRow(query)
  if (!created) throw Object.assign(new Error("workspace_missing"), { code: "workspace_missing" })
  return created
}

async function commitRow(query: Query, previous: { state: AppState; revision: number }, next: AppState) {
  const revision = previous.revision + 1
  await query(
    "update workspace_state set document = $1, revision = $2, updated_at = now() where id = $3",
    [JSON.stringify(next), revision, ID],
  )
  await query("insert into workspace_patches (revision, patch) values ($1, $2)", [revision, JSON.stringify(diffState(previous.state, next))])
  await query("delete from workspace_patches where revision <= $1", [revision - PATCH_KEEP])
  return revision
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

export async function openWorkspace(profile: Profile) {
  const allowedEmails = new Set(await activePortalEmails())
  const read = await readRow()
  if (!read) {
    try {
      return await withWorkspace(async (query) => {
        const row = await lockOrCreate(query, emptyWorkspace(profile))
        const prepared = prepare(row.state, profile, allowedEmails)
        if (!prepared.ok) return prepared
        if (!prepared.write) return { ok: true as const, state: prepared.state, revision: row.revision }
        const revision = await commitRow(query, row, prepared.state)
        return { ok: true as const, state: prepared.state, revision }
      })
    } catch (error) {
      if (isRetryableDatabaseError(error)) return { ok: false as const, error: "unavailable" as const }
      throw error
    }
  }
  const prepared = prepare(read.state, profile, allowedEmails)
  if (!prepared.ok || !prepared.write) return prepared.ok ? { ok: true as const, state: prepared.state, revision: read.revision } : prepared
  try {
    return await withWorkspace(async (query) => {
      const row = await lockOrCreate(query, read.state)
      const next = prepare(row.state, profile, allowedEmails)
      if (!next.ok) return next
      if (!next.write) return { ok: true as const, state: next.state, revision: row.revision }
      const revision = await commitRow(query, row, next.state)
      return { ok: true as const, state: next.state, revision }
    })
  } catch (error) {
    if (isRetryableDatabaseError(error)) return { ok: false as const, error: "unavailable" as const }
    throw error
  }
}

export async function addAcceptedMember(email: string, name: string, title = "") {
  const normalized = email.trim().toLowerCase()
  const row = await readRow()
  if (!row) return false
  try {
    return await withWorkspace(async (query) => {
      const locked = await lockRow(query)
      if (!locked) return false
      const existing = locked.state.users.find((user) => user.email.toLowerCase() === normalized)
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
        ...locked.state,
        users: existing
          ? locked.state.users.map((user) => user.id === existing.id ? added : user)
          : [...locked.state.users, added],
      }
      await commitRow(query, locked, next)
      return true
    })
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

export async function mutateWorkspace(profile: Profile, action: ActionName, args: unknown[], _expected: number) {
  void _expected
  const allowedEmails = new Set(await activePortalEmails())
  try {
    const saved = await withWorkspace(async (query) => {
      const row = await lockOrCreate(query, emptyWorkspace(profile))
      const prepared = prepare(row.state, profile, allowedEmails)
      if (!prepared.ok) return prepared
      const removedEmail = action === "removeMember"
        ? prepared.state.users.find((user) => user.id === args[0])?.email ?? null
        : null
      const run = actions[action] as (state: AppState, ...rest: unknown[]) => Mutation | Promise<Mutation>
      const result = await run(prepared.state, ...args)
      if (!result.ok) return { ok: false as const, error: "rejected" as const, message: result.message, state: prepared.state, revision: row.revision }
      if (action === "sweepBoard" && result.state === prepared.state) {
        return { ok: true as const, message: result.message, id: result.id, state: prepared.state, revision: row.revision, removedEmail: null }
      }
      const revision = await commitRow(query, row, result.state)
      return { ok: true as const, message: result.message, id: result.id, state: result.state, revision, removedEmail }
    })
    if (saved.ok && saved.removedEmail) {
      await revokePortalAccess(saved.removedEmail)
      await deleteSupabaseAuthUser(saved.removedEmail).catch(() => undefined)
    }
    return saved
  } catch (error) {
    if (isRetryableDatabaseError(error)) return { ok: false as const, error: "unavailable" as const }
    throw error
  }
}
