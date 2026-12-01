import { isEmail } from "@/lib/format"
import { sendSupabaseRecovery } from "@/lib/server/supabase-auth"

function appOrigin(request: Request) {
  const configured = process.env.APP_URL?.trim() || process.env.AUTH_URL?.trim() || process.env.NEXTAUTH_URL?.trim()
  if (configured) return new URL(configured).origin
  if (process.env.VERCEL_URL) return `https://${process.env.VERCEL_URL}`
  if (process.env.NODE_ENV === "production") throw new Error("APP_URL is not configured.")
  return new URL(request.url).origin
}

export async function POST(request: Request) {
  const body = (await request.json().catch(() => null)) as { email?: unknown } | null
  const email = typeof body?.email === "string" ? body.email.trim().toLowerCase() : ""
  if (!isEmail(email)) return Response.json({ ok: false, message: "Enter a valid email address." }, { status: 400 })
  try {
    await sendSupabaseRecovery(email, `${appOrigin(request)}/setup-password?flow=recovery`)
    return Response.json({ ok: true, message: "If that account can reset its password, a secure link will arrive by email." })
  } catch {
    return Response.json({ ok: false, message: "Password recovery is temporarily unavailable." }, { status: 503 })
  }
}