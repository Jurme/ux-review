"use client"

import { signOut } from "next-auth/react"
import { useRouter, useSearchParams } from "next/navigation"
import { useEffect, useState, useSyncExternalStore, type ReactNode } from "react"
import { Eye, Mail, UserRound } from "lucide-react"
import { toast } from "sonner"
import { Spinner } from "@/components/common"
import { rememberedEmail } from "@/lib/local-workspace"
import { leaveWorkspace, openFromCache, refreshWorkspace, useWorkspace } from "@/lib/store"
import { cn } from "@/lib/utils"
import { tap } from "@/lib/presentation"

let csrfPromise: Promise<string> | null = null

function subscribeEmail() {
  return () => {}
}

function csrfToken() {
  csrfPromise ??= fetch("/api/auth/csrf", { headers: { accept: "application/json" } })
    .then(async (response) => {
      const body = (await response.json().catch(() => null)) as { csrfToken?: string } | null
      if (!response.ok || !body?.csrfToken) throw new Error("csrf")
      return body.csrfToken
    })
    .catch((error: unknown) => {
      csrfPromise = null
      throw error
    })
  return csrfPromise
}

async function postCredentials(email: string, password: string, token: string) {
  const response = await fetch("/api/auth/callback/credentials", {
    method: "POST",
    headers: {
      "content-type": "application/x-www-form-urlencoded",
      "x-auth-return-redirect": "1",
    },
    body: new URLSearchParams({
      email,
      password,
      csrfToken: token,
      callbackUrl: "/dashboard",
    }),
  })
  const body = (await response.json().catch(() => null)) as { url?: string } | null
  const target = body?.url ? new URL(body.url, window.location.origin) : null
  const code = target?.searchParams.get("code") || target?.searchParams.get("error") || ""
  if (!response.ok || !target || code) return code || "failed"
  return "ok" as const
}

export function LoginScreen() {
  const { gate, inviteEmail } = useWorkspace()
  const router = useRouter()
  const params = useSearchParams()
  const [mode, setMode] = useState<"sign-in" | "sign-up">("sign-in")
  const [name, setName] = useState("")
  const storedEmail = useSyncExternalStore(subscribeEmail, rememberedEmail, () => "")
  const [email, setEmail] = useState<string | null>(null)
  const emailValue = email ?? storedEmail
  const [password, setPassword] = useState("")
  const [pending, setPending] = useState(false)
  const [notice, setNotice] = useState("")

  useEffect(() => {
    router.prefetch("/dashboard")
    void csrfToken().catch(() => undefined)
  }, [router])

  const error = params.get("error")

  async function finishSignIn() {
    try {
      const token = await csrfToken()
      csrfPromise = null
      const outcome = await postCredentials(emailValue, password, token)
      if (outcome !== "ok") {
        void csrfToken().catch(() => undefined)
        return outcome
      }
    } catch {
      csrfPromise = null
      return "failed" as const
    }
    const warmed = openFromCache(emailValue)
    void refreshWorkspace({ quiet: warmed })
    router.replace("/dashboard")
    return "ok" as const
  }

  async function submitEmail() {
    if (!emailValue.trim() || !password) {
      setNotice("Enter your email and password.")
      return
    }
    if (mode === "sign-up" && !name.trim()) {
      setNotice("Enter your name.")
      return
    }
    setNotice("")
    setPending(true)
    let stayPending = false
    try {
      if (mode === "sign-in") {
        const outcome = await finishSignIn()
        if (outcome === "no_account") {
          const message = "No account for that email. Choose Sign up."
          setNotice(message)
          toast.error(message)
        } else if (outcome !== "ok") {
          const message = outcome === "wrong_password" ? "That password is wrong." : "Sign-in didn’t finish. Try again."
          setNotice(message)
          toast.error(message)
        } else stayPending = true
        return
      }
      const response = await fetch("/api/register", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ name, email: emailValue, password }),
      })
      const body = (await response.json().catch(() => null)) as { ok?: boolean; message?: string } | null
      if (response.status === 409) {
        const message = "An account with that email already exists. Sign in instead."
        setNotice(message)
        toast.error(message)
        return
      }
      if (!response.ok || !body?.ok) {
        const message = body?.message || "Could not create the account."
        setNotice(message)
        toast.error(message)
        return
      }
      const outcome = await finishSignIn()
      if (outcome !== "ok") {
        const message = "Account created, but sign-in did not finish. Try again."
        setNotice(message)
        toast.error(message)
      } else stayPending = true
    } finally {
      if (!stayPending) setPending(false)
    }
  }

  if (gate === "invite") {
    return (
      <Shell>
        <h1 className="text-[32px] font-semibold tracking-tight">This workspace hasn’t invited you</h1>
        <p className="mt-3 text-[16px] leading-7 text-[#717171]">
          You’re signed in as {inviteEmail || "this account"}. An admin needs to invite that email before you can open reviews.
        </p>
        <button type="button" className={cn("btn mt-8", tap)} onClick={() => { leaveWorkspace(); void signOut({ callbackUrl: "/login" }) }}>
          Sign out
        </button>
      </Shell>
    )
  }

  const signingIn = mode === "sign-in"

  return (
    <Shell>
      <h1 className="text-center text-[34px] font-bold tracking-tight text-[#1B2437]">{signingIn ? "Login" : "Sign up"}</h1>
      {error || notice ? (
        <p className="mt-5 rounded-xl bg-[#FDECEC] px-3 py-2 text-[13px] text-[#D93B3B]">
          {notice || "Sign-in didn’t finish. Use your email and password."}
        </p>
      ) : null}
      <form
        className="mt-8"
        noValidate
        onSubmit={(event) => {
          event.preventDefault()
          void submitEmail()
        }}
      >
        {signingIn ? null : (
          <Field label="Name" icon={<UserRound className="size-[18px]" />}>
            <input className={fieldClass} value={name} onChange={(event) => setName(event.target.value)} placeholder="Your name" autoComplete="name" aria-label="Name" />
          </Field>
        )}
        <Field label="Email" icon={<Mail className="size-[18px]" />}>
          <input className={fieldClass} type="email" value={emailValue} onChange={(event) => setEmail(event.target.value)} placeholder="you@studio.com" autoComplete="email" aria-label="Email" />
        </Field>
        <Field label="Password" icon={<Eye className="size-[18px]" />}>
          <input className={fieldClass} type="password" value={password} onChange={(event) => setPassword(event.target.value)} placeholder="••••••••" autoComplete={signingIn ? "current-password" : "new-password"} aria-label="Password" minLength={8} />
        </Field>
        {signingIn ? null : <p className="mt-2 text-[13px] text-[#8A93A3]">Use at least 8 characters.</p>}
        <button type="submit" className={cn("mt-7 inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#FF8B96] text-[16px] font-semibold text-white transition-colors hover:bg-[#ff7a87] disabled:opacity-60", tap)} disabled={pending}>
          {pending ? <Spinner className="size-4" /> : null}
          {pending ? (signingIn ? "Signing in…" : "Creating account…") : signingIn ? "Log In" : "Create account"}
        </button>
      </form>
      <p className="mt-8 text-center text-[14px] text-[#1C2434]">
        {signingIn ? "Don’t have an account? " : "Already have an account? "}
        <button
          type="button"
          className={cn("font-medium underline underline-offset-2", tap)}
          onClick={() => { setMode(signingIn ? "sign-up" : "sign-in"); setNotice("") }}
        >
          {signingIn ? "Sign up" : "Log in"}
        </button>
      </p>
    </Shell>
  )
}

const fieldClass = "h-12 w-full rounded-lg border border-[#E6E8EE] bg-white pr-3 pl-11 text-[15px] text-[#1B2437] outline-none placeholder:text-[#C5CAD3] focus:border-[#E2B15A] focus:ring-2 focus:ring-[#F6E3C4]"

function Field({ label, icon, children }: { label: string; icon: ReactNode; children: ReactNode }) {
  return (
    <label className="mt-5 block first:mt-0">
      <span className="text-[15px] font-semibold text-[#1C2434]">{label}</span>
      <span className="relative mt-2 block">
        <span className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-[#A7B0BE]">{icon}</span>
        {children}
      </span>
    </label>
  )
}

function Shell({ children }: { children: ReactNode }) {
  return (
    <div className="grid min-h-dvh place-items-center bg-[#F4F1EF] px-3 py-6 sm:px-6">
      <div className="grid w-full max-w-[1040px] overflow-hidden rounded-[28px] bg-white shadow-[0_18px_50px_rgba(40,24,20,0.08)] md:grid-cols-2">
        <aside className="relative h-[250px] overflow-hidden bg-[#F8E4E0] sm:h-[300px] md:h-auto md:min-h-[680px]">
          <p className="absolute top-6 left-7 z-10 text-[22px] font-bold tracking-tight text-[#FF4D6A] sm:top-8 sm:left-8">UX Review.</p>
          <LoginArt />
        </aside>
        <section className="flex items-center px-6 py-10 sm:px-12">
          <div className="mx-auto w-full max-w-[380px]">{children}</div>
        </section>
      </div>
    </div>
  )
}

function LoginArt() {
  return (
    <div className="absolute inset-x-4 top-14 bottom-3 flex items-center justify-center md:inset-8 md:top-20">
      <svg
        viewBox="0 0 200 220"
        className="h-auto w-[168px] max-h-full animate-login-float overflow-visible motion-reduce:animate-none sm:w-[220px] md:max-h-[440px] md:w-[360px]"
        aria-hidden
      >
        <circle cx="156" cy="46" r="24" fill="#E8E8E8" />
        <circle cx="148" cy="40" r="5" fill="#D4D4D4" />
        <circle cx="164" cy="54" r="3.2" fill="#D0D0D0" />
        <circle cx="158" cy="34" r="2" fill="#DADADA" />
        <circle cx="34" cy="112" r="17" fill="#3E5560" />
        <circle cx="28" cy="106" r="6" fill="#2C414B" />
        <circle cx="40" cy="118" r="4" fill="#54707C" />
        <g transform="rotate(-22 36 40)">
          <ellipse cx="36" cy="40" rx="18" ry="5.5" fill="none" stroke="#F0A8BC" strokeWidth="2.6" />
        </g>
        <circle cx="36" cy="40" r="7.5" fill="#F85888" />
        <circle cx="42" cy="176" r="8" fill="#F86890" />
        <circle cx="170" cy="156" r="11" fill="#F86088" />
        <rect x="112" y="102" width="14" height="28" rx="6" fill="#F85888" />
        <path d="M86 108 C68 92 60 68 66 46" fill="none" stroke="#E6E6E6" strokeWidth="13" strokeLinecap="round" />
        <circle cx="64" cy="40" r="9" fill="#24343C" />
        <path d="M118 112 C136 122 150 136 148 152" fill="none" stroke="#E6E6E6" strokeWidth="12" strokeLinecap="round" />
        <circle cx="148" cy="156" r="8" fill="#24343C" />
        <rect x="84" y="98" width="34" height="46" rx="14" fill="#E6E6E6" stroke="#C8C8C8" strokeWidth="1.4" />
        <rect x="90" y="138" width="11" height="36" rx="5.5" fill="#E6E6E6" stroke="#C8C8C8" strokeWidth="1.4" />
        <rect x="106" y="138" width="11" height="36" rx="5.5" fill="#E4E4E4" stroke="#C8C8C8" strokeWidth="1.4" />
        <rect x="86" y="170" width="16" height="11" rx="4" fill="#24343C" />
        <rect x="106" y="170" width="16" height="11" rx="4" fill="#24343C" />
        <circle cx="102" cy="74" r="22" fill="#EFEFEF" stroke="#F85888" strokeWidth="4.5" />
        <path d="M88 78h22c6 0 12 6 12 12v6H86v-6c0-7 6-12 14-12z" fill="#24343C" />
        <circle cx="96" cy="84" r="2.2" fill="#9FD4E0" />
        <circle cx="98" cy="116" r="2.4" fill="#F85888" />
        <circle cx="110" cy="122" r="1.8" fill="#8AA0A8" />
      </svg>
    </div>
  )
}

