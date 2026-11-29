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
    <svg viewBox="0 0 640 760" className="absolute inset-0 h-full w-full" preserveAspectRatio="xMidYMax meet" aria-hidden>
      <g transform="translate(372 92) rotate(10)">
        <rect width="180" height="208" rx="14" fill="#fff" />
        <rect x="28" y="32" width="118" height="12" rx="4" fill="#ECECEC" />
        <rect x="28" y="54" width="84" height="12" rx="4" fill="#F3F3F3" />
        <rect x="32" y="126" width="18" height="48" rx="4" fill="#E7E7E7" />
        <rect x="58" y="106" width="18" height="68" rx="4" fill="#DCDCDC" />
        <rect x="84" y="90" width="18" height="84" rx="4" fill="#D0D0D0" />
        <rect x="110" y="68" width="18" height="106" rx="4" fill="#F3B7C5" />
      </g>
      <g fill="#CDB8F3">
        <circle cx="292" cy="236" r="8" />
        <circle cx="292" cy="266" r="8" />
      </g>
      <g fill="#B9A4E8">
        <rect x="314" y="230" width="52" height="12" rx="6" />
        <rect x="314" y="260" width="38" height="12" rx="6" />
      </g>
      <path d="M128 560c22-86 92-128 184-130 104-2 188 36 220 112 20 48 16 160-20 218H156c-48-56-48-140-28-200z" fill="#6B62E2" />
      <rect x="276" y="456" width="48" height="42" rx="18" fill="#F6C9B8" />
      <ellipse cx="300" cy="338" rx="108" ry="74" fill="#2EBEB8" />
      <ellipse cx="206" cy="392" rx="24" ry="42" fill="#2EBEB8" />
      <ellipse cx="394" cy="390" rx="22" ry="38" fill="#2EBEB8" />
      <ellipse cx="300" cy="404" rx="82" ry="90" fill="#F6C9B8" />
      <path d="M232 372c18-46 46-62 74-56 8 18-8 28-24 26 22-8 40 2 48 16-22 4-36 16-52 12 8-22-20-18-46 2z" fill="#2EBEB8" />
      <path d="M214 330c28-72 150-84 196-22 4 8-16 22-40 18-8 16-34 16-52 6-16 14-42 16-62 4-10-8-28-12-42-6z" fill="#F3C34E" />
      <ellipse cx="248" cy="318" rx="16" ry="9" fill="#E3A83A" />
      <ellipse cx="268" cy="416" rx="11" ry="13" fill="#2A2A2A" />
      <circle cx="272" cy="412" r="3.4" fill="#fff" />
      <path d="M324 412c16-12 32-8 40 4" stroke="#2A2A2A" strokeWidth="5" fill="none" strokeLinecap="round" />
      <path d="M274 454c16 18 42 18 58 2" stroke="#E48492" strokeWidth="5" fill="none" strokeLinecap="round" />
      <ellipse cx="240" cy="442" rx="12" ry="7" fill="#F3A8B2" opacity="0.8" />
      <ellipse cx="360" cy="438" rx="12" ry="7" fill="#F3A8B2" opacity="0.8" />
      <g fill="#F6C9B8">
        <ellipse cx="456" cy="612" rx="78" ry="62" transform="rotate(-16 456 612)" />
        <rect x="392" y="520" width="24" height="72" rx="12" transform="rotate(-28 404 556)" />
        <rect x="424" y="502" width="24" height="82" rx="12" />
        <rect x="456" y="510" width="24" height="76" rx="12" transform="rotate(16 468 548)" />
        <rect x="484" y="534" width="22" height="60" rx="11" transform="rotate(34 495 564)" />
      </g>
      <path d="M268 578h40a10 10 0 0 1 10 10v12a10 10 0 0 1-10 10h-16l-10 10v-10h-14a10 10 0 0 1-10-10v-12a10 10 0 0 1 10-10z" fill="#fff" />
    </svg>
  )
}

