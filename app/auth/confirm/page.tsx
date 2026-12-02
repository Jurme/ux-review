import { Suspense } from "react"
import type { Metadata } from "next"
import { ConfirmEmailLink } from "@/components/auth/confirm-email-link"

export const metadata: Metadata = { title: "Confirm secure link" }

export default function ConfirmPage() {
  return <Suspense fallback={null}><ConfirmEmailLink /></Suspense>
}