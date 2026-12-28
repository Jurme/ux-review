import { crossSiteBlocked } from "@/lib/request-origin"
import { observeRoute } from "@/lib/server/observe"
import { currentProfile, isAction, mutateWorkspace } from "@/lib/server/workspace"

export function POST(request: Request) {
  return observeRoute("POST /api/mutate", () => postMutation(request), request)
}

async function postMutation(request: Request) {
  const blocked = crossSiteBlocked(request)
  if (blocked) return blocked
  const length = Number(request.headers.get("content-length") || 0)
  if (Number.isFinite(length) && length > 1_000_000) {
    return Response.json({ ok: false, message: "That change could not be read." }, { status: 413 })
  }
  const profile = await currentProfile()
  if (!profile) return Response.json({ error: "signed_out" }, { status: 401, headers: { "cache-control": "private, no-store" } })
  const body = (await request.json().catch(() => null)) as { action?: unknown; args?: unknown; revision?: unknown } | null
  if (!body || !isAction(body.action) || !Array.isArray(body.args) || body.args.length > 8 || typeof body.revision !== "number" || !Number.isFinite(body.revision)) {
    return Response.json({ ok: false, message: "That change could not be read." }, { status: 400 })
  }
  let result: Awaited<ReturnType<typeof mutateWorkspace>>
  try {
    result = await mutateWorkspace(profile, body.action, body.args, body.revision)
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error)
    console.error(JSON.stringify({ kind: "mutate_error", action: body.action, message: message.slice(0, 300) }))
    return Response.json({ ok: false, message: "That change did not save. Try again." }, { status: 500 })
  }
  if (!result.ok && (result.error === "invite_required" || result.error === "approval_required")) {
    return Response.json({ error: result.error, email: profile.email }, { status: 403 })
  }
  if (!result.ok && result.error === "unavailable") return Response.json({ ok: false, message: "The workspace is unavailable." }, { status: 503 })
  if (!result.ok && result.error === "rejected") {
    return Response.json({ ok: false, message: result.message, state: result.state, revision: result.revision })
  }
  if (!result.ok) return Response.json({ ok: false, message: "That change did not save." }, { status: 400 })
  return Response.json({ ok: true, message: result.message, id: result.id, state: result.state, revision: result.revision })
}
