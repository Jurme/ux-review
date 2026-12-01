import "server-only"
import { PRIMARY_ADMIN_EMAIL } from "@/lib/admin"
import { sql } from "@/lib/db"

type SupabaseUser = {
  id: string
  email?: string
  user_metadata?: { full_name?: string; name?: string }
}

type AuthResponse = { user?: SupabaseUser; msg?: string; message?: string }

function config() {
  const url = process.env.SUPABASE_URL?.trim().replace(/\/$/, "")
  const anonKey = process.env.SUPABASE_ANON_KEY?.trim()
  if (!url || !anonKey) throw new Error("Supabase Auth is not configured.")
  return { url, anonKey }
}

function serviceRoleKey() {
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim()
  if (!key) throw new Error("Supabase Auth admin access is not configured.")
  return key
}

async function authRequest<T>(path: string, key: string, options: { method?: string; body?: unknown; token?: string } = {}) {
  const { url } = config()
  const response = await fetch(`${url}/auth/v1/${path}`, {
    method: options.method ?? "POST",
    headers: {
      apikey: key,
      authorization: `Bearer ${options.token ?? key}`,
      ...(options.body === undefined ? {} : { "content-type": "application/json" }),
    },
    ...(options.body === undefined ? {} : { body: JSON.stringify(options.body) }),
    cache: "no-store",
  })
  const payload = (await response.json().catch(() => null)) as T | AuthResponse | null
  if (!response.ok) {
    const message = (payload as AuthResponse | null)?.msg ?? (payload as AuthResponse | null)?.message ?? "Supabase Auth request failed."
    const error = new Error(message)
    Object.assign(error, { status: response.status })
    throw error
  }
  return payload as T
}

export async function signInSupabase(email: string, password: string) {
  const { anonKey } = config()
  try {
    const result = await authRequest<{ user: SupabaseUser }>("token?grant_type=password", anonKey, {
      body: { email: email.trim().toLowerCase(), password },
    })
    return result.user
  } catch (error) {
    const status = error && typeof error === "object" && "status" in error ? Number(error.status) : 0
    if (status === 400 || status === 401) return null
    throw error
  }
}

export async function migratePrimaryAdminPassword(email: string, password: string, name: string) {
  const serviceKey = serviceRoleKey()
  const users = await authRequest<{ users?: SupabaseUser[] }>("admin/users?page=1&per_page=1000", serviceKey, { method: "GET" })
  const existing = users.users?.find((user) => user.email?.toLowerCase() === email.toLowerCase())
  if (existing) {
    await authRequest<SupabaseUser>(`admin/users/${encodeURIComponent(existing.id)}`, serviceKey, {
      method: "PUT",
      body: { password, email_confirm: true, user_metadata: { full_name: name } },
    })
  } else {
    await authRequest<SupabaseUser>("admin/users", serviceKey, {
      body: { email, password, email_confirm: true, user_metadata: { full_name: name } },
    })
  }
  const signedIn = await signInSupabase(email, password)
  if (signedIn) await removeLegacyMemberCredentials()
  return signedIn
}

export async function removeLegacyMemberCredentials() {
  await sql("delete from account_credentials where lower(email) <> $1", [PRIMARY_ADMIN_EMAIL]).catch(() => [])
}

export async function inviteSupabaseUser(email: string, name: string, redirectTo: string) {
  const serviceKey = serviceRoleKey()
  return authRequest<SupabaseUser>(`invite?redirect_to=${encodeURIComponent(redirectTo)}`, serviceKey, {
    body: { email, data: { full_name: name } },
  })
}

export async function deleteSupabaseAuthUser(email: string) {
  const serviceKey = serviceRoleKey()
  const users = await authRequest<{ users?: SupabaseUser[] }>("admin/users?page=1&per_page=1000", serviceKey, { method: "GET" })
  const user = users.users?.find((item) => item.email?.toLowerCase() === email.trim().toLowerCase())
  if (user) await authRequest<void>(`admin/users/${encodeURIComponent(user.id)}`, serviceKey, { method: "DELETE" })
}

export async function sendSupabaseRecovery(email: string, redirectTo: string) {
  const { anonKey } = config()
  return authRequest<AuthResponse>(`recover?redirect_to=${encodeURIComponent(redirectTo)}`, anonKey, {
    body: { email: email.trim().toLowerCase() },
  })
}

export async function updateSupabasePassword(accessToken: string, password: string) {
  const { anonKey } = config()
  return authRequest<SupabaseUser>("user", anonKey, {
    method: "PUT",
    token: accessToken,
    body: { password },
  })
}

export async function getSupabaseUser(accessToken: string) {
  const { anonKey } = config()
  return authRequest<SupabaseUser>("user", anonKey, { method: "GET", token: accessToken })
}