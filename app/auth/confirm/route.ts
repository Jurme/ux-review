import { NextRequest, NextResponse } from "next/server"
import { createClient } from "@supabase/supabase-js"

function projectUrl() {
  const configuredUrl = process.env.SUPABASE_URL?.trim()
  if (!configuredUrl) return null
  try {
    const url = new URL(configuredUrl)
    url.pathname = url.pathname.replace(/\/rest\/v1\/?$/i, "").replace(/\/+$/, "")
    return url.origin + url.pathname
  } catch {
    return null
  }
}

export async function GET(request: NextRequest) {
  const url = projectUrl()
  const anonKey = process.env.SUPABASE_ANON_KEY?.trim()
  const tokenHash = request.nextUrl.searchParams.get("token_hash")
  const type = request.nextUrl.searchParams.get("type")
  const redirectTo = request.nextUrl.searchParams.get("redirect_to")

  if (!url || !anonKey || !tokenHash || (type !== "invite" && type !== "recovery") || !redirectTo) {
    return NextResponse.redirect(new URL("/login?auth_error=invalid_link", request.url))
  }

  try {
    const destination = new URL(redirectTo)
    const allowedOrigin = (process.env.APP_URL?.trim() || request.nextUrl.origin)
    if (destination.origin !== new URL(allowedOrigin).origin) {
      return NextResponse.redirect(new URL("/login?auth_error=invalid_link", request.url))
    }

    const supabase = createClient(url, anonKey, {
      auth: { autoRefreshToken: false, detectSessionInUrl: false, persistSession: false },
    })
    const { data, error } = await supabase.auth.verifyOtp({
      token_hash: tokenHash,
      type,
    })
    if (error || !data.session) {
      return NextResponse.redirect(new URL("/login?auth_error=invalid_link", request.url))
    }

    destination.hash = new URLSearchParams({
      access_token: data.session.access_token,
      refresh_token: data.session.refresh_token,
      token_type: "bearer",
      expires_in: String(data.session.expires_in),
      type,
    }).toString()
    const response = NextResponse.redirect(destination)
    response.headers.set("cache-control", "private, no-store")
    return response
  } catch {
    return NextResponse.redirect(new URL("/login?auth_error=invalid_link", request.url))
  }
}
