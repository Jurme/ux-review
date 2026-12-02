import { verifySupabaseEmailToken } from "@/lib/server/supabase-auth"

export async function POST(request: Request) {
  const body = await request.json().catch(() => null) as { tokenHash?: unknown; type?: unknown } | null
  const tokenHash = typeof body?.tokenHash === "string" ? body.tokenHash : ""
  const type = body?.type
  if (tokenHash.length < 20 || tokenHash.length > 1024 || (type !== "invite" && type !== "recovery")) {
    return Response.json({ ok: false, message: "This link is invalid or expired. Request a fresh email." }, { status: 400 })
  }
  try {
    const session = await verifySupabaseEmailToken(tokenHash, type)
    if (!session.email) return Response.json({ ok: false, message: "This link is invalid or expired." }, { status: 400 })
    return Response.json({ ok: true, ...session }, { headers: { "cache-control": "no-store" } })
  } catch {
    return Response.json({ ok: false, message: "This link is invalid or expired. Request a fresh email." }, { status: 400 })
  }
}