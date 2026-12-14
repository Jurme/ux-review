import { PRIMARY_ADMIN_EMAIL } from "@/lib/admin"
import { isEmail } from "@/lib/format"
import { crossSiteBlocked } from "@/lib/request-origin"
import { appOrigin } from "@/lib/server/app-origin"
import { observeRoute } from "@/lib/server/observe"
import { createPortalInvitation, isExpiredPortalInvitation, isPendingPortalInvitation, listPendingPortalInvitations, revokePortalInvitation } from "@/lib/server/signup"
import { currentProfile } from "@/lib/server/workspace"
import { deleteSupabaseAuthUser, inviteSupabaseUser } from "@/lib/server/supabase-auth"

async function adminProfile() {
  const profile = await currentProfile()
  if (!profile) return { response: Response.json({ ok: false, message: "Sign in required." }, { status: 401 }) }
  if (profile.email !== PRIMARY_ADMIN_EMAIL) return { response: Response.json({ ok: false, message: "Only the primary admin can manage invitations." }, { status: 403 }) }
  return { profile }
}

export function GET() {
  return observeRoute("GET /api/admin/invitations", listInvitations)
}

async function listInvitations() {
  const result = await adminProfile()
  if (result.response) return result.response
  const invitations = await listPendingPortalInvitations()
  return Response.json({ invitations: invitations.map((item) => ({ email: item.email, expiresAt: item.expires_at })) }, { headers: { "cache-control": "private, no-store" } })
}

export function POST(request: Request) {
  return observeRoute("POST /api/admin/invitations", () => sendInvitation(request))
}

async function sendInvitation(request: Request) {
  const blocked = crossSiteBlocked(request)
  if (blocked) return blocked
  const result = await adminProfile()
  if (result.response) return result.response

  const body = (await request.json().catch(() => null)) as { email?: unknown; name?: unknown; title?: unknown } | null
  const email = typeof body?.email === "string" ? body.email.trim().toLowerCase() : ""
  const name = typeof body?.name === "string" ? body.name.trim().slice(0, 80) : ""
  const title = typeof body?.title === "string" ? body.title.trim().slice(0, 80) : ""
  if (!isEmail(email)) return Response.json({ ok: false, message: "Enter a valid email address." }, { status: 400 })
  if (email === PRIMARY_ADMIN_EMAIL) return Response.json({ ok: false, message: "That address is the administrator account." }, { status: 409 })

  try {
    if (await isExpiredPortalInvitation(email)) {
      await deleteSupabaseAuthUser(email).catch(() => undefined)
      await revokePortalInvitation(email)
    }
    const created = await createPortalInvitation(email)
    if (!created) return Response.json({ ok: false, message: "An invitation or account already exists for that email." }, { status: 409 })
    try {
      const local = email.split("@")[0] || "Reviewer"
      const displayName = name || local.charAt(0).toUpperCase() + local.slice(1)
      const redirectTo = `${appOrigin(request)}/setup-password?flow=invite`
      console.info("Sending Supabase invitation with redirect.", redirectTo)
      await inviteSupabaseUser(email, displayName, redirectTo, title)
    } catch (error) {
      await revokePortalInvitation(email)
      throw error
    }
    return Response.json({ ok: true, email })
  } catch (error) {
    console.error("Invitation could not be created.", error instanceof Error ? error.message : "Unknown error")
    const message = error instanceof Error && error.message === "Supabase Auth is not configured."
      ? "Supabase Auth is not configured on the server."
      : "The invitation email could not be sent. Check Supabase Auth email settings and try again."
    return Response.json({ ok: false, message }, { status: 503 })
  }
}

export function DELETE(request: Request) {
  return observeRoute("DELETE /api/admin/invitations", () => cancelInvitation(request))
}

async function cancelInvitation(request: Request) {
  const blocked = crossSiteBlocked(request)
  if (blocked) return blocked
  const result = await adminProfile()
  if (result.response) return result.response
  const email = new URL(request.url).searchParams.get("email")?.trim().toLowerCase() ?? ""
  if (!isEmail(email)) return Response.json({ ok: false, message: "Enter a valid email address." }, { status: 400 })
  const invited = (await isPendingPortalInvitation(email)) || (await isExpiredPortalInvitation(email))
  if (!invited) return Response.json({ ok: false, message: "That invitation is not pending." }, { status: 404 })
  await revokePortalInvitation(email)
  await deleteSupabaseAuthUser(email).catch(() => undefined)
  return Response.json({ ok: true })
}