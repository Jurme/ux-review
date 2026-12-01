import { randomBytes } from "node:crypto"
import NextAuth, { CredentialsSignin } from "next-auth"
import Credentials from "next-auth/providers/credentials"
import { checkCredential } from "@/lib/credentials"
import { signInGate } from "@/lib/server/signup"
import { PRIMARY_ADMIN_EMAIL } from "@/lib/admin"
import { migratePrimaryAdminPassword, removeLegacyMemberCredentials, signInSupabase } from "@/lib/server/supabase-auth"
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
      const email = String(credentials?.email ?? "").trim().toLowerCase()
      const password = String(credentials?.password ?? "")
      if (!email || !password) throw new NoAccount()
      let supabaseConfigured = true
      let supabaseUser: Awaited<ReturnType<typeof signInSupabase>> = null
      try {
        supabaseUser = await signInSupabase(email, password)
      } catch (error) {
        if (!(error instanceof Error) || error.message !== "Supabase Auth is not configured.") throw error
        supabaseConfigured = false
      }
      let name = supabaseUser?.user_metadata?.full_name || supabaseUser?.user_metadata?.name || email
      if (!supabaseUser && email === PRIMARY_ADMIN_EMAIL) {
        const legacyAccount = await checkCredential(email, password)
        if (typeof legacyAccount === "string") {
          if (!supabaseConfigured && legacyAccount === "missing") throw new NoAccount()
          throw new WrongPassword()
        }
        name = legacyAccount.name
        if (supabaseConfigured) {
          supabaseUser = await migratePrimaryAdminPassword(email, password, name)
          if (!supabaseUser) throw new WrongPassword()
        } else {
          supabaseUser = { id: email, email, user_metadata: { full_name: name } }
        }
      }
      if (!supabaseUser) throw new NoAccount()
      if (email === PRIMARY_ADMIN_EMAIL && supabaseConfigured) await removeLegacyMemberCredentials()
      const gate = await signInGate(email)
      if (gate === "pending") throw new NeedsApproval()
      return { id: supabaseUser.id, email, name }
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
