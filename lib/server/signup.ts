import { PRIMARY_ADMIN_EMAIL } from "@/lib/admin"
import { sql } from "@/lib/db"

type AccessRow = { status: "invited" | "active" }

async function ensurePortalAccessTable() {
  await sql(
    "create table if not exists portal_access (email text primary key, status text not null check (status in ('invited', 'active')), created_at timestamptz not null default now(), expires_at timestamptz not null, accepted_at timestamptz)",
  )
}

export async function hasPortalAccess(email: string) {
  const normalized = email.trim().toLowerCase()
  if (normalized === PRIMARY_ADMIN_EMAIL) return true
  await ensurePortalAccessTable()
  const rows = await sql<AccessRow>("select status from portal_access where email = $1 and (status = 'active' or expires_at > now())", [normalized])
  return rows[0]?.status === "active"
}

export async function activePortalEmails() {
  await ensurePortalAccessTable()
  const rows = await sql<{ email: string }>("select email from portal_access where status = 'active'")
  return rows.map((row) => row.email.toLowerCase())
}

export async function createPortalInvitation(email: string) {
  const normalized = email.trim().toLowerCase()
  await ensurePortalAccessTable()
  const rows = await sql<{ email: string }>(
    "insert into portal_access (email, status, expires_at) values ($1, 'invited', now() + interval '7 days') on conflict (email) do update set status = 'invited', created_at = now(), expires_at = now() + interval '7 days', accepted_at = null where portal_access.status = 'invited' and portal_access.expires_at <= now() returning email",
    [normalized],
  )
  return rows.length > 0
}

export async function isPendingPortalInvitation(email: string) {
  const normalized = email.trim().toLowerCase()
  await ensurePortalAccessTable()
  const rows = await sql<{ email: string }>(
    "select email from portal_access where email = $1 and status = 'invited' and expires_at > now()",
    [normalized],
  )
  return rows.length > 0
}

export async function isExpiredPortalInvitation(email: string) {
  const normalized = email.trim().toLowerCase()
  await ensurePortalAccessTable()
  const rows = await sql<{ email: string }>(
    "select email from portal_access where email = $1 and status = 'invited' and expires_at <= now()",
    [normalized],
  )
  return rows.length > 0
}

export async function listPendingPortalInvitations() {
  await ensurePortalAccessTable()
  return sql<{ email: string; expires_at: string }>(
    "select email, expires_at from portal_access where status = 'invited' and expires_at > now() order by created_at desc",
  )
}

export async function acceptPortalInvitation(email: string) {
  const normalized = email.trim().toLowerCase()
  await ensurePortalAccessTable()
  const rows = await sql<{ email: string }>(
    "update portal_access set status = 'active', accepted_at = now() where email = $1 and status = 'invited' and expires_at > now() returning email",
    [normalized],
  )
  return rows.length > 0
}

export async function reopenPortalInvitation(email: string) {
  const normalized = email.trim().toLowerCase()
  await ensurePortalAccessTable()
  await sql(
    "update portal_access set status = 'invited', accepted_at = null where email = $1 and status = 'active'",
    [normalized],
  )
}

export async function revokePortalInvitation(email: string) {
  const normalized = email.trim().toLowerCase()
  await ensurePortalAccessTable()
  await sql("delete from portal_access where email = $1 and status = 'invited'", [normalized])
}

export async function revokePortalAccess(email: string) {
  const normalized = email.trim().toLowerCase()
  await ensurePortalAccessTable()
  await sql("delete from portal_access where email = $1", [normalized])
}

export async function signInGate(email: string): Promise<"open" | "pending"> {
  const normalized = email.trim().toLowerCase()
  if (normalized === PRIMARY_ADMIN_EMAIL) return "open"
  await ensurePortalAccessTable()
  const rows = await sql<AccessRow>("select status from portal_access where email = $1 and (status = 'active' or expires_at > now())", [normalized])
  return rows[0]?.status === "active" ? "open" : "pending"
}
