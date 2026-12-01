import type { Metadata } from "next"
import { PasswordSetup } from "@/components/auth/password-setup"

export const metadata: Metadata = { title: "Set password" }

export default function SetupPasswordPage() {
  return <PasswordSetup />
}