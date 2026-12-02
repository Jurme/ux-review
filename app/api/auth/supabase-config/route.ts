function normalizedProjectUrl(value: string | undefined) {
  if (!value) return null
  try {
    const url = new URL(value)
    url.pathname = url.pathname.replace(/\/rest\/v1\/?$/i, "").replace(/\/+$/, "")
    return url.origin + url.pathname
  } catch {
    return null
  }
}

export async function GET() {
  const url = normalizedProjectUrl(process.env.SUPABASE_URL)
  const anonKey = process.env.SUPABASE_ANON_KEY?.trim()
  if (!url || !anonKey) return Response.json({ ok: false }, { status: 503, headers: { "cache-control": "no-store" } })
  return Response.json({ url, anonKey }, { headers: { "cache-control": "no-store" } })
}
