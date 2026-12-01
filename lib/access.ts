import { uid } from "@/lib/format"
import { PRIMARY_ADMIN_EMAIL } from "@/lib/admin"
import type { AppState, Provider, User } from "@/lib/types"

export type Profile = { email: string; name: string; provider: Provider }

export function isState(value: unknown): value is AppState {
  if (!value || typeof value !== "object") return false
  const candidate = value as AppState
  return (
    candidate.version === 1 &&
    Array.isArray(candidate.users) &&
    Array.isArray(candidate.reviews) &&
    Array.isArray(candidate.criteria) &&
    Array.isArray(candidate.feedback) &&
    candidate.workspace !== null &&
    typeof candidate.workspace === "object"
  )
}

export function emptyWorkspace(profile: Profile): AppState {
  const user: User = {
    id: uid("user"),
    name: profile.name.trim() || profile.email,
    email: profile.email.toLowerCase(),
    role: "admin",
    title: "",
    accountStatus: "active",
    theme: "light",
  }
  return {
    version: 1,
    currentUserId: user.id,
    provider: profile.provider,
    workspace: {
      name: "UX Review",
      timezone: "Asia/Thimphu",
      reminderHours: 20,
      projects: [],
      theme: "light",
      ownerId: user.id,
    },
    users: [user],
    criteria: [],
    templates: [],
    reviews: [],
    feedback: [],
    notifications: [],
    activities: [],
  }
}

export function findMember(state: AppState, email: string) {
  const normalized = email.trim().toLowerCase()
  const matches = state.users.filter((user) => user.email.toLowerCase() === normalized)
  const usable = matches.find((user) => user.accountStatus === "active" || user.accountStatus === "invited") ?? null
  return { user: usable, pending: !usable && matches.some((user) => user.accountStatus === "pending") }
}

export function bindSession(
  state: AppState,
  profile: Profile,
): { ok: true; state: AppState; activate: boolean } | { ok: false; error: "invite_required" | "approval_required" } {
  const email = profile.email.toLowerCase()
  if (email === PRIMARY_ADMIN_EMAIL) {
    const existing = state.users.find((user) => user.email.toLowerCase() === email)
    const admin: User = {
      ...(existing ?? { id: uid("user"), name: profile.name.trim() || email, email, title: "", theme: "light" }),
      email,
      role: "admin",
      accountStatus: "active",
    }
    const users = existing
      ? state.users.map((user) => ({
          ...user,
          role: user.id === existing.id ? "admin" as const : user.role === "admin" ? "member" as const : user.role,
          ...(user.id === existing.id ? { accountStatus: "active" as const } : {}),
        }))
      : [...state.users.map((user) => user.role === "admin" ? { ...user, role: "member" as const } : user), admin]
    const activate = !existing || existing.role !== "admin" || existing.accountStatus !== "active" ||
      state.users.some((user) => user.id !== existing.id && user.role === "admin")
    return {
      ok: true,
      activate: activate || state.currentUserId !== admin.id,
      state: {
        ...state,
        currentUserId: admin.id,
        provider: profile.provider,
        workspace: { ...state.workspace, ownerId: admin.id },
        users,
      },
    }
  }
  const found = findMember(state, email)
  if (!found.user) {
    if (state.users.length === 0 && email === PRIMARY_ADMIN_EMAIL) return { ok: true, state: emptyWorkspace(profile), activate: true }
    return { ok: false, error: found.pending ? "approval_required" : "invite_required" }
  }
  const existing = found.user
  const name = existing.accountStatus === "invited" && profile.name.trim() ? profile.name.trim() : existing.name
  const activate = existing.accountStatus !== "active" || existing.name !== name
  return {
    ok: true,
    activate,
    state: {
      ...state,
      currentUserId: existing.id,
      provider: profile.provider,
      users: state.users
        .filter((user) => user.id === existing.id || user.email.toLowerCase() !== email || user.accountStatus !== "pending")
        .map((user) => (user.id === existing.id ? { ...user, accountStatus: "active", name } : user)),
    },
  }
}
