import { PRIMARY_ADMIN_EMAIL } from "@/lib/admin"
import { sql } from "@/lib/db"

type AccessRow = { status: "invited" | "active" }

const allowedUntil = new Map<string, number>()
const ACCESS_TTL_MS = 60_000

function rememberAccess(email: string) {
  allowedUntil.set(email, Date.now() + ACCESS_TTL_MS)
}

function forgetAccess(email: string) {
  allowedUntil.delete(email)
}

export async function hasPortalAccess(email: string) {
  const normalized = email.trim().toLowerCase()
  if (normalized === PRIMARY_ADMIN_EMAIL) return true
  const until = allowedUntil.get(normalized)
  if (until && until > Date.now()) return true
  const rows = await sql<AccessRow>("select status from portal_access where email = $1 and (status = 'active' or expires_at > now())", [normalized])
  const allowed = rows[0]?.status === "active"
  if (allowed) rememberAccess(normalized)
  else forgetAccess(normalized)
  return allowed
}

export async function activePortalEmails() {
  const rows = await sql<{ email: string }>("select email from portal_access where status = 'active'")
  return rows.map((row) => row.email.toLowerCase())
}

export async function createPortalInvitation(email: string) {
  const normalized = email.trim().toLowerCase()
  const rows = await sql<{ email: string }>(
    "insert into portal_access (email, status, expires_at) values ($1, 'invited', now() + interval '7 days') on conflict (email) do update set status = 'invited', created_at = now(), expires_at = now() + interval '7 days', accepted_at = null where portal_access.status = 'invited' and portal_access.expires_at <= now() returning email",
    [normalized],
  )
  return rows.length > 0
}

export async function isPendingPortalInvitation(email: string) {
  const normalized = email.trim().toLowerCase()
  const rows = await sql<{ email: string }>(
    "select email from portal_access where email = $1 and status = 'invited' and expires_at > now()",
    [normalized],
  )
  return rows.length > 0
}

export async function isExpiredPortalInvitation(email: string) {
  const normalized = email.trim().toLowerCase()
  const rows = await sql<{ email: string }>(
    "select email from portal_access where email = $1 and status = 'invited' and expires_at <= now()",
    [normalized],
  )
  return rows.length > 0
}

export async function listPendingPortalInvitations() {
  return sql<{ email: string; expires_at: string }>(
    "select email, expires_at from portal_access where status = 'invited' and expires_at > now() order by created_at desc",
  )
}

export async function acceptPortalInvitation(email: string) {
  const normalized = email.trim().toLowerCase()
  const rows = await sql<{ email: string }>(
    "update portal_access set status = 'active', accepted_at = now() where email = $1 and status = 'invited' and expires_at > now() returning email",
    [normalized],
  )
  if (rows.length > 0) rememberAccess(normalized)
  return rows.length > 0
}

export async function reopenPortalInvitation(email: string) {
  const normalized = email.trim().toLowerCase()
  forgetAccess(normalized)
  await sql(
    "update portal_access set status = 'invited', accepted_at = null where email = $1 and status = 'active'",
    [normalized],
  )
}

export async function revokePortalInvitation(email: string) {
  const normalized = email.trim().toLowerCase()
  await sql("delete from portal_access where email = $1 and status = 'invited'", [normalized])
}

export async function revokePortalAccess(email: string) {
  const normalized = email.trim().toLowerCase()
  forgetAccess(normalized)
  await sql("delete from portal_access where email = $1", [normalized])
}

export async function signInGate(email: string): Promise<"open" | "pending"> {
  const normalized = email.trim().toLowerCase()
  if (normalized === PRIMARY_ADMIN_EMAIL) return "open"
  const rows = await sql<AccessRow>("select status from portal_access where email = $1 and (status = 'active' or expires_at > now())", [normalized])
  return rows[0]?.status === "active" ? "open" : "pending"
}
