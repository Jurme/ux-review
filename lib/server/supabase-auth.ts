import "server-only"
import { createClient } from "@supabase/supabase-js"
import { sql } from "@/lib/db"

type SupabaseUser = {
  id: string
  email?: string
  user_metadata?: { full_name?: string; name?: string; title?: string }
}

type AuthResponse = { user?: SupabaseUser; msg?: string; message?: string }

function projectUrl() {
  const configuredUrl = process.env.SUPABASE_URL?.trim()
  if (!configuredUrl) throw new Error("Supabase Auth is not configured.")
  let projectUrl: URL
  try {
    projectUrl = new URL(configuredUrl)
  } catch {
    throw new Error("SUPABASE_URL must be the Supabase project URL.")
  }
  projectUrl.pathname = projectUrl.pathname.replace(/\/rest\/v1\/?$/i, "").replace(/\/+$/, "")
  return projectUrl.origin + projectUrl.pathname
}

function config() {
  const url = projectUrl()
  const anonKey = process.env.SUPABASE_ANON_KEY?.trim()
  if (!anonKey) throw new Error("Supabase Auth is not configured.")
  return { url, anonKey }
}

function serviceRoleKey() {
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim()
  if (!key) throw new Error("Supabase Auth admin access is not configured.")
  return key
}

function supabaseAdmin() {
  return createClient(projectUrl(), serviceRoleKey(), {
    auth: {
      autoRefreshToken: false,
      detectSessionInUrl: false,
      persistSession: false,
    },
  })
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
  return signInSupabase(email, password)
}

export async function clearLegacyCredentials(email: string) {
  await sql("delete from account_credentials where email = $1", [email.trim().toLowerCase()]).catch(() => [])
}

export async function inviteSupabaseUser(email: string, name: string, redirectTo: string, title = "") {
  const { data, error } = await supabaseAdmin().auth.admin.inviteUserByEmail(email, {
    redirectTo,
    data: { full_name: name, title },
  })
  if (error) throw error
  return data.user as SupabaseUser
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

export async function verifySupabaseEmailToken(tokenHash: string, type: "invite" | "recovery") {
  const { url, anonKey } = config()
  const response = await fetch(`${url}/auth/v1/verify`, {
    method: "POST",
    headers: {
      apikey: anonKey,
      authorization: `Bearer ${anonKey}`,
      "content-type": "application/json",
    },
    body: JSON.stringify({ token_hash: tokenHash, type }),
    cache: "no-store",
  })
  const result = await response.json().catch(() => null) as {
    access_token?: string
    refresh_token?: string
    expires_in?: number
    user?: SupabaseUser
    msg?: string
    message?: string
  } | null
  if (!response.ok || !result?.access_token || !result.user) {
    throw new Error(result?.msg || result?.message || "This link is invalid or expired.")
  }
  return {
    accessToken: result.access_token,
    refreshToken: result.refresh_token ?? "",
    expiresIn: result.expires_in ?? 3600,
    email: result.user.email ?? "",
    user_metadata: result.user.user_metadata,
  }
}
