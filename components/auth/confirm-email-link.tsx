"use client"

import { useState, useSyncExternalStore } from "react"
import { ArrowRight, KeyRound, LockKeyhole } from "lucide-react"
import { Mark, Spinner } from "@/components/common"
import { cn } from "@/lib/utils"
import { tap } from "@/lib/presentation"

type ConfirmationType = "invite" | "recovery"

function subscribeToUrl(listener: () => void) {
  window.addEventListener("hashchange", listener)
  window.addEventListener("popstate", listener)
  return () => {
    window.removeEventListener("hashchange", listener)
    window.removeEventListener("popstate", listener)
  }
}

function currentUrl() {
  return `${window.location.search}${window.location.hash}`
}

export function ConfirmEmailLink() {
  const url = useSyncExternalStore(subscribeToUrl, currentUrl, () => "")
  const [pending, setPending] = useState(false)
  const [message, setMessage] = useState("")
  const query = new URLSearchParams(url.split("#")[0] || "")
  const fragment = new URLSearchParams(url.split("#")[1] || "")
  const tokenHash = fragment.get("token_hash") || query.get("token_hash") || ""
  const rawType = fragment.get("type") || query.get("type")
  const type: ConfirmationType | null = rawType === "invite" || rawType === "recovery" ? rawType : null

  async function continueToPassword() {
    if (!tokenHash || !type) {
      setMessage("This link is incomplete or expired. Request a fresh email.")
      return
    }
    setPending(true)
    setMessage("")
    try {
      const response = await fetch("/api/auth/confirm", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ tokenHash, type }),
      })
      const result = await response.json() as { ok?: boolean; accessToken?: string; refreshToken?: string; expiresIn?: number; email?: string; message?: string }
      if (!response.ok || !result.ok || !result.accessToken) throw new Error(result.message || "This link is invalid or expired. Request a fresh email.")
      const destination = new URL(`/setup-password?flow=${type}`, window.location.origin)
      destination.hash = new URLSearchParams({
        access_token: result.accessToken,
        refresh_token: result.refreshToken || "",
        token_type: "bearer",
        expires_in: String(result.expiresIn || 3600),
        type,
        email: result.email || "",
      }).toString()
      window.location.replace(destination.toString())
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "This link is invalid or expired. Request a fresh email.")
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
        <div className="mx-auto grid size-11 place-items-center rounded-xl bg-[#FCE9ED] text-[#D72F52]">
          {type === "recovery" ? <KeyRound className="size-5" /> : <LockKeyhole className="size-5" />}
        </div>
        <h1 className="mt-5 text-center text-[26px] font-semibold tracking-tight text-[#1B2437]">
          {type === "recovery" ? "Confirm password reset" : "Accept your invitation"}
        </h1>
        <p className="mt-3 text-center text-[14px] leading-6 text-[#717171]">
          {type === "recovery"
            ? "Continue to verify your email, then choose a new password."
            : "Continue to verify your invitation, then create your password."}
        </p>
        {message ? <p role="alert" className="mt-5 rounded-lg bg-[#FDECEC] px-3 py-2 text-[13px] text-[#D93B3B]">{message}</p> : null}
        <button type="button" className={cn("mt-7 inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#FF385C] text-[15px] font-semibold text-white hover:bg-[#E31C5F] disabled:opacity-60", tap)} onClick={() => void continueToPassword()} disabled={pending || !tokenHash || !type}>
          {pending ? <Spinner className="size-4" /> : null}
          {pending ? "Verifying link…" : "Continue"}
          {!pending ? <ArrowRight className="size-4" /> : null}
        </button>
      </section>
    </main>
  )
}