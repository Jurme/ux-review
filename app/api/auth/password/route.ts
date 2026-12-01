import { acceptPortalInvitation, hasPortalAccess, isPendingPortalInvitation, reopenPortalInvitation } from "@/lib/server/signup"
import { getSupabaseUser, updateSupabasePassword } from "@/lib/server/supabase-auth"
import { addAcceptedMember } from "@/lib/server/workspace"

export async function POST(request: Request) {
  const body = (await request.json().catch(() => null)) as { accessToken?: unknown; password?: unknown; flow?: unknown } | null
  const accessToken = typeof body?.accessToken === "string" ? body.accessToken : ""
  const password = typeof body?.password === "string" ? body.password : ""
  const flow = body?.flow
  if (accessToken.length < 32 || accessToken.length > 4096) return Response.json({ ok: false, message: "This link is invalid or expired." }, { status: 400 })
  if (password.length < 8 || password.length > 128) return Response.json({ ok: false, message: "Use a password between 8 and 128 characters." }, { status: 400 })
  if (flow !== "invite" && flow !== "recovery") return Response.json({ ok: false, message: "This link is invalid or expired." }, { status: 400 })

  try {
    const user = await getSupabaseUser(accessToken)
    const email = user.email?.trim().toLowerCase()
    if (!email) return Response.json({ ok: false, message: "This link is invalid or expired." }, { status: 400 })

    if (flow === "invite") {
      if (!(await isPendingPortalInvitation(email))) return Response.json({ ok: false, message: "This invitation has expired or was already used." }, { status: 410 })
      if (!(await acceptPortalInvitation(email))) return Response.json({ ok: false, message: "This invitation has expired or was already used." }, { status: 410 })
    } else if (!(await hasPortalAccess(email))) {
      return Response.json({ ok: false, message: "This account is not active in the portal." }, { status: 403 })
    }

    try {
      await updateSupabasePassword(accessToken, password)
      if (flow === "invite") {
        const name = user.user_metadata?.full_name || user.user_metadata?.name || email
        const title = user.user_metadata?.title || ""
        if (!(await addAcceptedMember(email, name, title))) throw new Error("Workspace membership could not be activated.")
      }
    } catch (error) {
      if (flow === "invite") await reopenPortalInvitation(email)
      throw error
    }
    return Response.json({ ok: true, email })
  } catch {
    return Response.json({ ok: false, message: "This link is invalid or expired. Request a new one." }, { status: 400 })
  }
}