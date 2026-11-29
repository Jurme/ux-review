import { randomBytes } from "node:crypto"
import NextAuth, { CredentialsSignin } from "next-auth"
import Credentials from "next-auth/providers/credentials"
import Google from "next-auth/providers/google"
import MicrosoftEntraID from "next-auth/providers/microsoft-entra-id"
import { checkCredential } from "@/lib/credentials"
import { signInGate } from "@/lib/server/signup"
import type { Provider } from "@/lib/types"

const secretHolders = globalThis as unknown as { uxReviewAuthSecret?: string }

function readEnv(name: string) {
  return process.env[name]?.trim() ?? ""
}

const providers = []
const googleId = readEnv("AUTH_GOOGLE_ID")
const googleSecret = readEnv("AUTH_GOOGLE_SECRET")
if (googleId && googleSecret) {
  providers.push(Google({ clientId: googleId, clientSecret: googleSecret }))
}
const microsoftId = readEnv("AUTH_MICROSOFT_ID")
const microsoftSecret = readEnv("AUTH_MICROSOFT_SECRET")
if (microsoftId && microsoftSecret) {
  const tenant = readEnv("AUTH_MICROSOFT_TENANT") || "common"
  providers.push(
    MicrosoftEntraID({
      clientId: microsoftId,
      clientSecret: microsoftSecret,
      issuer: `https://login.microsoftonline.com/${tenant}/v2.0`,
    }),
  )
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

providers.push(
  Credentials({
    name: "Email",
    credentials: {
      email: { label: "Email", type: "email" },
      password: { label: "Password", type: "password" },
    },
    authorize: async (credentials) => {
      const email = String(credentials?.email ?? "")
      const password = String(credentials?.password ?? "")
      const account = await checkCredential(email, password)
      if (account === "missing") throw new NoAccount()
      if (account === "password") throw new WrongPassword()
      const gate = await signInGate(account.email)
      if (gate === "pending") throw new NeedsApproval()
      return { id: account.email, email: account.email, name: account.name }
    },
  }),
)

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
