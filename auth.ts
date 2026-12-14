import { randomBytes } from "node:crypto"
import NextAuth, { CredentialsSignin } from "next-auth"
import Credentials from "next-auth/providers/credentials"
import { checkCredential } from "@/lib/credentials"
import { signInGate } from "@/lib/server/signup"
import { PRIMARY_ADMIN_EMAIL } from "@/lib/admin"
import { clearLegacyCredentials, migratePrimaryAdminPassword, signInSupabase } from "@/lib/server/supabase-auth"
import type { Provider } from "@/lib/types"

const secretHolders = globalThis as unknown as { uxReviewAuthSecret?: string }

function readEnv(name: string) {
  return process.env[name]?.trim() ?? ""
}

class NoAccount extends CredentialsSignin {
  code = "no_account"
}

class WrongPassword extends CredentialsSignin {
  code = "wrong_password"
}

class NeedsApproval extends CredentialsSignin {
  code = "needs_approval"
}

const providers = [
  Credentials({
    name: "Email",
    credentials: {
      email: { label: "Email", type: "email" },
      password: { label: "Password", type: "password" },
    },
    authorize: async (credentials) => {
      let stage = "validate_credentials"
      try {
      const email = String(credentials?.email ?? "").trim().toLowerCase()
      const password = String(credentials?.password ?? "")
      if (!email || !password) throw new NoAccount()
      let supabaseConfigured = true
      let verifiedWithSupabase = false
      let supabaseFailure: unknown
      let supabaseUser: Awaited<ReturnType<typeof signInSupabase>> = null
      stage = "supabase_password_check"
      try {
        supabaseUser = await signInSupabase(email, password)
        verifiedWithSupabase = Boolean(supabaseUser)
      } catch (error) {
        if (email !== PRIMARY_ADMIN_EMAIL) throw error
        supabaseFailure = error
        supabaseConfigured = false
      }
      let name = supabaseUser?.user_metadata?.full_name || supabaseUser?.user_metadata?.name || email
      if (!supabaseUser && email === PRIMARY_ADMIN_EMAIL) {
        stage = "legacy_admin_credential_lookup"
        const legacyAccount = await checkCredential(email, password)
        if (typeof legacyAccount === "string") {
          if (!supabaseConfigured && legacyAccount === "missing") throw new NoAccount()
          throw new WrongPassword()
        }
        name = legacyAccount.name
        if (supabaseConfigured) {
          try {
            stage = "supabase_admin_migration"
            supabaseUser = await migratePrimaryAdminPassword(email, password, name)
            if (!supabaseUser) throw new WrongPassword()
            verifiedWithSupabase = true
          } catch (error) {
            if (error instanceof CredentialsSignin) throw error
            const status = error && typeof error === "object" && "status" in error
              ? Number((error as { status?: unknown }).status)
              : null
            console.error("Primary admin Supabase migration failed; verified legacy sign-in used.", { status })
            supabaseUser = { id: email, email, user_metadata: { full_name: name } }
          }
        } else {
          if (supabaseFailure) {
            const status = supabaseFailure && typeof supabaseFailure === "object" && "status" in supabaseFailure
              ? Number((supabaseFailure as { status?: unknown }).status)
              : null
            console.error("Primary admin Supabase sign-in unavailable; verified legacy sign-in used.", { status })
          }
          supabaseUser = { id: email, email, user_metadata: { full_name: name } }
        }
      }
      if (!supabaseUser) throw new NoAccount()
      stage = "legacy_credential_cleanup"
      if (email === PRIMARY_ADMIN_EMAIL && verifiedWithSupabase) await clearLegacyCredentials(email)
      stage = "invitation_access_check"
      const gate = await signInGate(email)
      if (gate === "pending") throw new NeedsApproval()
      return { id: supabaseUser.id, email, name }
      } catch (error) {
        if (error instanceof CredentialsSignin) throw error
        const status = error && typeof error === "object" && "status" in error
          ? Number((error as { status?: unknown }).status)
          : null
        const code = error && typeof error === "object" && "code" in error
          ? String((error as { code?: unknown }).code)
          : null
        console.error("Email sign-in backend failure.", { stage, name: error instanceof Error ? error.name : "UnknownError", status, code })
        throw error
      }
    },
  }),
]

function asProvider(value: unknown): Provider | undefined {
  if (value === "google" || value === "microsoft" || value === "email") return value
  return undefined
}

function authSecret() {
  const configured = readEnv("AUTH_SECRET")
  if (configured) return configured
  const building = process.env.NEXT_PHASE === "phase-production-build"
  if (process.env.NODE_ENV === "production" && !building) {
    throw new Error("AUTH_SECRET is not set.")
  }
  secretHolders.uxReviewAuthSecret ??= randomBytes(32).toString("base64url")
  return secretHolders.uxReviewAuthSecret
}

export const { handlers, auth, signIn, signOut } = NextAuth({
  providers,
  trustHost: true,
  secret: authSecret(),
  session: { strategy: "jwt" },
  pages: { signIn: "/login", error: "/login" },
  callbacks: {
    async signIn({ user, account }) {
      if (!user.email || account?.provider === "credentials") return true
      const gate = await signInGate(user.email)
      return gate === "open"
    },
    jwt({ token, account, profile, user }) {
      if (account?.provider === "google") token.provider = "google"
      else if (account?.provider === "microsoft-entra-id") token.provider = "microsoft"
      else if (account?.provider === "credentials") token.provider = "email"
      const record = profile as { email?: string; preferred_username?: string } | undefined
      const email = record?.email || record?.preferred_username || user?.email
      if (email) token.email = email.toLowerCase()
      if (user?.name) token.name = user.name
      return token
    },
    session({ session, token }) {
      if (session.user) {
        if (token.email) session.user.email = String(token.email)
        if (token.name) session.user.name = String(token.name)
      }
      session.provider = asProvider(token.provider)
      return session
    },
  },
})
