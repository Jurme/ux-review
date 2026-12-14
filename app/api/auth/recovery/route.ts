import { isEmail } from "@/lib/format"
import { crossSiteBlocked } from "@/lib/request-origin"
import { allowRecovery, clientAddress } from "@/lib/register-limit"
import { appOrigin } from "@/lib/server/app-origin"
import { hasPortalAccess } from "@/lib/server/signup"
import { sendSupabaseRecovery } from "@/lib/server/supabase-auth"

const sent = { ok: true, message: "If that account can reset its password, a secure link will arrive by email." }

export async function POST(request: Request) {
  const blocked = crossSiteBlocked(request)
  if (blocked) return blocked
  const body = (await request.json().catch(() => null)) as { email?: unknown } | null
  const email = typeof body?.email === "string" ? body.email.trim().toLowerCase() : ""
  if (!isEmail(email)) return Response.json({ ok: false, message: "Enter a valid email address." }, { status: 400 })
  if (!allowRecovery(clientAddress(request))) {
    return Response.json({ ok: false, message: "Password recovery is temporarily unavailable." }, { status: 429 })
  }
  try {
    if (await hasPortalAccess(email)) {
      await sendSupabaseRecovery(email, `${appOrigin(request)}/setup-password?flow=recovery`)
    }
    return Response.json(sent)
  } catch {
    console.error("Password recovery could not be sent.")
    return Response.json(sent)
  }
}