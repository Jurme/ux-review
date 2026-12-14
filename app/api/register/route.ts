import { crossSiteBlocked } from "@/lib/request-origin"

export async function POST(request: Request) {
  const blocked = crossSiteBlocked(request)
  if (blocked) return blocked
  return Response.json({ ok: false, message: "Accounts can only be created from an administrator invitation." }, { status: 410 })
}
