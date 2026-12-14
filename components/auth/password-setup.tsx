"use client"

import { useEffect, useState, useSyncExternalStore, type FormEvent } from "react"
import { createClient } from "@supabase/supabase-js"
import { signIn } from "next-auth/react"
import { useRouter } from "next/navigation"
import { LockKeyhole } from "lucide-react"
import { Mark, Spinner } from "@/components/common"
import { openFromCache, refreshWorkspace } from "@/lib/store"
import { cn } from "@/lib/utils"
import { tap } from "@/lib/presentation"

type Flow = "invite" | "recovery"

function subscribeToCallback(listener: () => void) {
  window.addEventListener("hashchange", listener)
  window.addEventListener("popstate", listener)
  return () => {
    window.removeEventListener("hashchange", listener)
    window.removeEventListener("popstate", listener)
  }
}

function callbackLocation() {
  return `${window.location.search}${window.location.hash}`
}

export function PasswordSetup() {
  const router = useRouter()
  const callbackUrl = useSyncExternalStore(subscribeToCallback, callbackLocation, () => "")
  const query = callbackUrl.split("#")[0] || ""
  const fragment = new URLSearchParams(callbackUrl.split("#")[1] || "")
  const queryParams = new URLSearchParams(query)
  const requestedFlow = queryParams.get("flow") || queryParams.get("type") || fragment.get("type")
  const flow: Flow = requestedFlow === "recovery" ? "recovery" : "invite"
  const fragmentAccessToken = fragment.get("access_token") || queryParams.get("access_token") || ""
  const tokenHash = queryParams.get("token_hash") || fragment.get("token_hash") || ""
  const [exchangedAccessToken, setExchangedAccessToken] = useState("")
  const accessToken = fragmentAccessToken || exchangedAccessToken
  const hasUsableLink = Boolean(accessToken || tokenHash)
  const [exchangePending, setExchangePending] = useState(false)
  const email = fragment.get("email") || ""
  const [password, setPassword] = useState("")
  const [confirmation, setConfirmation] = useState("")
  const [message, setMessage] = useState("")
  const [pending, setPending] = useState(false)
  const pkceCode = queryParams.get("code") || ""
  const hasCallbackError = fragment.has("error") || fragment.has("error_code") || queryParams.has("error") || queryParams.has("error_code")
  const waitingForCode = Boolean(pkceCode && !fragmentAccessToken)
  const linkInvalid = Boolean(callbackUrl && !exchangePending && !waitingForCode && hasCallbackError)
  const openedWithoutToken = Boolean(callbackUrl && !hasUsableLink && !exchangePending && !waitingForCode && !hasCallbackError)
  const displayedMessage = message || (exchangePending || waitingForCode
    ? "Verifying your secure link…"
    : callbackUrl && hasCallbackError
      ? "This password link is invalid or expired. Request a new one."
      : openedWithoutToken
        ? "This link arrived without its token, so the form stays locked. Ask for a new invitation."
        : "")

  useEffect(() => {
    if (fragmentAccessToken) return
    if (!pkceCode) return
    let cancelled = false
    void (async () => {
      setExchangePending(true)
      try {
        const response = await fetch("/api/auth/supabase-config", { cache: "no-store" })
        const config = (await response.json()) as { url?: string; anonKey?: string }
        if (!response.ok || !config.url || !config.anonKey) throw new Error("Auth configuration unavailable")
        const supabase = createClient(config.url, config.anonKey, {
          auth: { autoRefreshToken: false, detectSessionInUrl: false, persistSession: true },
        })
        const { data, error } = await supabase.auth.exchangeCodeForSession(pkceCode)
        if (error) throw error
        if (!cancelled) setExchangedAccessToken(data.session?.access_token ?? "")
      } catch {
        if (!cancelled) setExchangedAccessToken("")
      } finally {
        if (!cancelled) setExchangePending(false)
      }
    })()
    return () => { cancelled = true }
  }, [fragmentAccessToken, pkceCode])

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!hasUsableLink) {
      setMessage("This password link is invalid or expired. Request a new one.")
      return
    }
    if (password.length < 8 || password.length > 128) {
      setMessage("Use a password between 8 and 128 characters.")
      return
    }
    if (password !== confirmation) {
      setMessage("The passwords do not match.")
      return
    }
    setPending(true)
    setMessage("")
    try {
      const response = await fetch("/api/auth/password", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ accessToken, tokenHash, password, flow }),
      })
      const body = (await response.json().catch(() => null)) as { ok?: boolean; email?: string; message?: string } | null
      if (!response.ok || !body?.ok) throw new Error(body?.message || "Could not set the password.")
      const address = body.email || email
      const result = await signIn("credentials", { email: address, password, redirect: false, callbackUrl: "/dashboard" })
      if (result?.error) {
        setMessage("Password saved. Sign in with your new password to continue.")
        setPending(false)
        return
      }
      const warmed = openFromCache(address)
      await refreshWorkspace({ quiet: warmed })
      router.replace("/dashboard")
      router.refresh()
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Could not set the password.")
      setPending(false)
    }
  }

  return (
    <main className="grid min-h-dvh place-items-center bg-[#F4F1EF] px-4 py-8">
      <section className="w-full max-w-[420px] rounded-2xl bg-white px-6 py-9 shadow-[0_18px_50px_rgba(40,24,20,0.08)] sm:px-10">
        <div className="mb-8 flex items-center justify-center gap-2.5">
          <Mark />
          <span className="text-[18px] font-bold text-[#1C2434]">UX Review</span>
        </div>
        <h1 className="text-center text-[28px] font-semibold tracking-tight text-[#1B2437]">
          {flow === "invite" ? "Create your password" : "Reset your password"}
        </h1>
        {email ? <p className="mt-2 text-center text-[14px] text-[#717171]">{email}</p> : null}
        <p className="mt-3 text-center text-[14px] leading-6 text-[#717171]">
          {flow === "invite" ? "Enter your new password twice. We’ll sign you in after it’s saved." : "Choose and confirm your new password. We’ll sign you in after it’s saved."}
        </p>
        <form className="mt-7" onSubmit={(event) => void submit(event)}>
          <label className="block text-[14px] font-medium text-[#1C2434]">
            New password
            <span className="relative mt-2 block">
              <LockKeyhole className="absolute top-1/2 left-3.5 size-[18px] -translate-y-1/2 text-[#A7B0BE]" />
              <input className="h-12 w-full rounded-lg border border-[#E6E8EE] bg-white pr-3 pl-11 text-[15px] outline-none focus:border-[#E2B15A] focus:ring-2 focus:ring-[#F6E3C4]" type="password" autoComplete="new-password" minLength={8} maxLength={128} value={password} onChange={(event) => setPassword(event.target.value)} required disabled={linkInvalid} />
            </span>
          </label>
          <label className="mt-5 block text-[14px] font-medium text-[#1C2434]">
            Confirm password
            <input className="mt-2 h-12 w-full rounded-lg border border-[#E6E8EE] bg-white px-3 text-[15px] outline-none focus:border-[#E2B15A] focus:ring-2 focus:ring-[#F6E3C4]" type="password" autoComplete="new-password" minLength={8} maxLength={128} value={confirmation} onChange={(event) => setConfirmation(event.target.value)} required disabled={linkInvalid} />
          </label>
          {displayedMessage ? <p role="status" className="mt-4 rounded-lg bg-[#FDECEC] px-3 py-2 text-[13px] text-[#D93B3B]">{displayedMessage}</p> : null}
          <button type="submit" className={cn("mt-6 inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#FF385C] text-[15px] font-semibold text-white hover:bg-[#E31C5F] disabled:opacity-60", tap)} disabled={pending || !hasUsableLink || linkInvalid}>
            {pending ? <Spinner className="size-4" /> : null}
            {pending ? "Saving password…" : flow === "invite" ? "Create password & continue" : "Save password & continue"}
          </button>
        </form>
      </section>
    </main>
  )
}