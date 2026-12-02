"use client"

import { useEffect, useState, useSyncExternalStore, type FormEvent } from "react"
import { createClient } from "@supabase/supabase-js"
import { signIn } from "next-auth/react"
import { useRouter } from "next/navigation"
import { ArrowRight, Check, Eye, EyeOff, KeyRound, LockKeyhole, ShieldCheck } from "lucide-react"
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
  const requestedFlow = new URLSearchParams(query).get("flow") || fragment.get("type")
  const flow: Flow = requestedFlow === "recovery" ? "recovery" : "invite"
  const fragmentAccessToken = fragment.get("access_token") || ""
  const [accessToken, setAccessToken] = useState(fragmentAccessToken)
  const [exchangePending, setExchangePending] = useState(false)
  const email = fragment.get("email") || ""
  const [password, setPassword] = useState("")
  const [confirmation, setConfirmation] = useState("")
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmation, setShowConfirmation] = useState(false)
  const [message, setMessage] = useState("")
  const [pending, setPending] = useState(false)
  const passwordsMatch = confirmation.length > 0 && password === confirmation
  const linkInvalid = Boolean(callbackUrl && !exchangePending && (!accessToken || fragment.has("error") || fragment.has("error_code")))
  const displayedMessage = message || (exchangePending
    ? "Verifying your secure link…"
    : callbackUrl && (!accessToken || fragment.has("error") || fragment.has("error_code"))
      ? "This password link is invalid or expired. Request a new one."
      : "")

  useEffect(() => {
    if (fragmentAccessToken) return
    const code = new URLSearchParams(query).get("code")
    if (!code) return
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
        const { data, error } = await supabase.auth.exchangeCodeForSession(code)
        if (error) throw error
        if (!cancelled) setAccessToken(data.session?.access_token ?? "")
      } catch {
        if (!cancelled) setAccessToken("")
      } finally {
        if (!cancelled) setExchangePending(false)
      }
    })()
    return () => { cancelled = true }
  }, [fragmentAccessToken, query])

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!accessToken) {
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
        body: JSON.stringify({ accessToken, password, flow }),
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
    <main className="grid min-h-dvh place-items-center bg-[#F0F2EF] px-3 py-5 sm:px-6 sm:py-8">
      <section className="grid min-h-[min(720px,calc(100dvh-40px))] w-full max-w-[1080px] overflow-hidden rounded-[22px] border border-[#E3E7E2] bg-white shadow-[0_24px_70px_rgba(21,46,37,0.12)] md:grid-cols-[0.88fr_1.12fr]">
        <aside className="relative hidden min-h-[640px] overflow-hidden bg-[#173D35] p-9 text-white md:flex md:flex-col md:justify-between lg:p-12">
          <div className="relative z-10 flex items-center gap-2.5">
            <Mark />
            <span className="text-[18px] font-bold">UX Review</span>
          </div>
          <div className="pointer-events-none absolute inset-x-0 top-[17%] bottom-[23%] flex items-center justify-center px-5">
            <object data="/login-astronaut.svg" type="image/svg+xml" aria-label="Astronaut illustration" className="h-full w-full max-w-[430px] border-0" />
          </div>
          <div className="relative z-10 max-w-[360px]">
            <p className="text-[12px] font-semibold uppercase text-[#B9D2C7]">Account security</p>
            <h2 className="mt-3 text-[30px] font-semibold leading-tight">A fresh start for your workspace.</h2>
            <p className="mt-3 text-[14px] leading-6 text-[#D2DED9]">Choose a password you can remember. Your review workspace will be ready when you are.</p>
          </div>
        </aside>

        <div className="flex min-w-0 flex-col px-5 py-7 sm:px-10 sm:py-10 lg:px-16">
          <div className="flex items-center gap-2.5 md:hidden">
            <Mark />
            <span className="text-[17px] font-bold text-[#1C2434]">UX Review</span>
          </div>
          <div className="mx-auto flex w-full max-w-[440px] flex-1 flex-col justify-center py-7 md:py-10">
            <div className="mb-6 grid size-12 place-items-center rounded-xl bg-[#E8F0EC] text-[#245B4B]">
              {linkInvalid ? <KeyRound className="size-5" /> : <ShieldCheck className="size-5" />}
            </div>
            <p className="text-[12px] font-semibold uppercase text-[#5B806F]">
              {flow === "invite" ? "Account setup" : "Password recovery"}
            </p>
            <h1 className="mt-2 text-[30px] font-semibold leading-tight text-[#1B2437] sm:text-[34px]">
              {flow === "invite" ? "Create your password" : "Reset your password"}
            </h1>
            <p className="mt-3 text-[15px] leading-6 text-[#686F6D]">
              {flow === "invite" ? "Set a password to accept your invitation and join the workspace." : "Choose a new password to get back into your workspace."}
            </p>
            {email ? (
              <p className="mt-5 inline-flex max-w-full items-center gap-2 self-start rounded-lg border border-[#E7EBE8] bg-[#F8FAF8] px-3 py-2 text-[13px] text-[#4D5853]">
                <LockKeyhole className="size-4 shrink-0 text-[#5B806F]" />
                <span className="truncate">{email}</span>
              </p>
            ) : null}

            {linkInvalid ? (
              <div role="alert" className="mt-7 rounded-xl border border-[#F2C9C5] bg-[#FFF6F4] p-4">
                <p className="text-[14px] font-semibold text-[#9E3D36]">This link can’t be used</p>
                <p className="mt-1 text-[13px] leading-5 text-[#8D514C]">{displayedMessage}</p>
                <p className="mt-2 text-[13px] leading-5 text-[#8D514C]">Request a fresh email and open the newest link.</p>
              </div>
            ) : null}

            <form className="mt-7 space-y-5" onSubmit={(event) => void submit(event)}>
              <label className="block text-[13px] font-semibold text-[#323A36]">
                New password
                <span className="relative mt-2 block">
                  <LockKeyhole className="absolute top-1/2 left-3.5 size-[17px] -translate-y-1/2 text-[#89948E]" />
                  <input className="h-[50px] w-full rounded-lg border border-[#DDE3DF] bg-white pr-12 pl-11 text-[15px] text-[#1B2437] outline-none transition focus:border-[#517C69] focus:ring-3 focus:ring-[#DDEBE3] disabled:bg-[#F7F8F7]" type={showPassword ? "text" : "password"} autoComplete="new-password" minLength={8} maxLength={128} value={password} onChange={(event) => setPassword(event.target.value)} required disabled={linkInvalid} />
                  <button type="button" className="absolute top-1/2 right-2.5 grid size-8 -translate-y-1/2 place-items-center rounded-md text-[#68756E] hover:bg-[#F2F5F3]" aria-label={showPassword ? "Hide password" : "Show password"} aria-pressed={showPassword} onClick={() => setShowPassword((value) => !value)} disabled={linkInvalid}>
                    {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                  </button>
                </span>
                <span className="mt-2 block text-[12px] font-normal text-[#7C8580]">Use at least 8 characters.</span>
              </label>

              <label className="block text-[13px] font-semibold text-[#323A36]">
                Confirm password
                <span className="relative mt-2 block">
                  <LockKeyhole className="absolute top-1/2 left-3.5 size-[17px] -translate-y-1/2 text-[#89948E]" />
                  <input className="h-[50px] w-full rounded-lg border border-[#DDE3DF] bg-white pr-12 pl-11 text-[15px] text-[#1B2437] outline-none transition focus:border-[#517C69] focus:ring-3 focus:ring-[#DDEBE3] disabled:bg-[#F7F8F7]" type={showConfirmation ? "text" : "password"} autoComplete="new-password" minLength={8} maxLength={128} value={confirmation} onChange={(event) => setConfirmation(event.target.value)} required disabled={linkInvalid} />
                  <button type="button" className="absolute top-1/2 right-2.5 grid size-8 -translate-y-1/2 place-items-center rounded-md text-[#68756E] hover:bg-[#F2F5F3]" aria-label={showConfirmation ? "Hide confirmation password" : "Show confirmation password"} aria-pressed={showConfirmation} onClick={() => setShowConfirmation((value) => !value)} disabled={linkInvalid}>
                    {showConfirmation ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                  </button>
                </span>
                {passwordsMatch ? <span className="mt-2 inline-flex items-center gap-1 text-[12px] font-medium text-[#28704E]"><Check className="size-3.5" /> Passwords match</span> : null}
                {confirmation && !passwordsMatch ? <span className="mt-2 block text-[12px] font-normal text-[#A64A42]">Passwords don’t match yet.</span> : null}
              </label>

              {message && !linkInvalid ? <p role="alert" className="rounded-lg border border-[#F2C9C5] bg-[#FFF6F4] px-3 py-2.5 text-[13px] text-[#9E3D36]">{message}</p> : null}
              <button type="submit" className={cn("mt-1 inline-flex h-[50px] w-full items-center justify-center gap-2 rounded-lg bg-[#FF385C] px-4 text-[15px] font-semibold text-white transition hover:bg-[#E52E53] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#A91E3B] disabled:cursor-not-allowed disabled:opacity-55", tap)} disabled={pending || !accessToken || linkInvalid}>
                {pending ? <Spinner className="size-4" /> : null}
                {pending ? "Saving password…" : flow === "invite" ? "Create password" : "Save new password"}
                {!pending ? <ArrowRight className="size-4" /> : null}
              </button>
            </form>
            <p className="mt-7 text-center text-[12px] leading-5 text-[#89918D]">
              <LockKeyhole className="mr-1 inline size-3.5 align-[-2px]" /> Your password is encrypted and never shown to workspace members.
            </p>
          </div>
        </div>
      </section>
    </main>
  )
}