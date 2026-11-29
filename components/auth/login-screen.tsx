"use client"

import Image from "next/image"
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
      <Image
        src="/login-astronaut.png"
        alt=""
        width={150}
        height={150}
        preload
        className="h-auto w-[168px] max-h-full object-contain animate-login-float motion-reduce:animate-none sm:w-[220px] md:max-h-[440px] md:w-[360px]"
      />
    </div>
  )
}

