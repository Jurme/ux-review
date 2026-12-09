import type { Activity, AppState, CriteriaTemplate, Criterion, Feedback, Notification, Review, User, Workspace } from "@/lib/types"

type Row = { id: string }

export type ListPatch<T> = {
  upsert?: T[]
  remove?: string[]
  order?: string[]
}

export type Patch = {
  workspace?: Workspace
  users?: ListPatch<User>
  criteria?: ListPatch<Criterion>
  templates?: ListPatch<CriteriaTemplate>
  reviews?: ListPatch<Review>
  feedback?: ListPatch<Feedback>
  notifications?: ListPatch<Notification>
  activities?: ListPatch<Activity>
}

export type PatchEntry = {
  revision: number
  patch: Patch
}

function sortKeys(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(sortKeys)
  if (!value || typeof value !== "object") return value
  const source = value as Record<string, unknown>
  const sorted: Record<string, unknown> = {}
  for (const key of Object.keys(source).sort()) sorted[key] = sortKeys(source[key])
  return sorted
}

function stable(value: unknown) {
  return JSON.stringify(sortKeys(value)) ?? "null"
}

function diffList<T extends Row>(before: T[], after: T[]): ListPatch<T> | undefined {
  const previous = new Map(before.map((item) => [item.id, item]))
  const nextIds = new Set(after.map((item) => item.id))
  const remove = before.filter((item) => !nextIds.has(item.id)).map((item) => item.id)
  const upsert = after.filter((item) => stable(previous.get(item.id)) !== stable(item))
  const orderChanged = before.map((item) => item.id).join("\0") !== after.map((item) => item.id).join("\0")
  if (!remove.length && !upsert.length && !orderChanged) return undefined
  return {
    ...(upsert.length ? { upsert } : {}),
    ...(remove.length ? { remove } : {}),
    ...(orderChanged ? { order: after.map((item) => item.id) } : {}),
  }
}

export function diffState(before: AppState, after: AppState): Patch {
  const patch: Patch = {}
  if (stable(before.workspace) !== stable(after.workspace)) patch.workspace = after.workspace
  const users = diffList(before.users, after.users)
  const criteria = diffList(before.criteria, after.criteria)
  const templates = diffList(before.templates, after.templates)
  const reviews = diffList(before.reviews, after.reviews)
  const feedback = diffList(before.feedback, after.feedback)
  const notifications = diffList(before.notifications, after.notifications)
  const activities = diffList(before.activities, after.activities)
  if (users) patch.users = users
  if (criteria) patch.criteria = criteria
  if (templates) patch.templates = templates
  if (reviews) patch.reviews = reviews
  if (feedback) patch.feedback = feedback
  if (notifications) patch.notifications = notifications
  if (activities) patch.activities = activities
  return patch
}

function applyList<T extends Row>(list: T[], patch: ListPatch<T> | undefined): T[] {
  if (!patch) return list
  const removed = new Set(Array.isArray(patch.remove) ? patch.remove : [])
  const map = new Map<string, T>()
  for (const item of list) {
    if (item?.id && !removed.has(item.id)) map.set(item.id, item)
  }
  if (Array.isArray(patch.upsert)) {
    for (const item of patch.upsert) {
      if (item?.id) map.set(item.id, item)
    }
  }
  if (!Array.isArray(patch.order)) return [...map.values()]
  const next: T[] = []
  for (const id of patch.order) {
    const item = map.get(id)
    if (item) next.push(item)
  }
  return next
}

export function applyPatch(state: AppState, patch: Patch): AppState {
  return {
    ...state,
    workspace: patch.workspace ?? state.workspace,
    users: applyList(state.users, patch.users),
    criteria: applyList(state.criteria, patch.criteria),
    templates: applyList(state.templates, patch.templates),
    reviews: applyList(state.reviews, patch.reviews),
    feedback: applyList(state.feedback, patch.feedback),
    notifications: applyList(state.notifications, patch.notifications),
    activities: applyList(state.activities, patch.activities),
  }
}
