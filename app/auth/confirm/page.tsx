import { Suspense } from "react"
import type { Metadata } from "next"
import { PasswordSetup } from "@/components/auth/password-setup"

export const metadata: Metadata = { title: "Confirm secure link" }

export default function ConfirmPage() {
  return <Suspense fallback={null}><PasswordSetup /></Suspense>
}