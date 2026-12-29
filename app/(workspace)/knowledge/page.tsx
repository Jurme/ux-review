import type { Metadata } from "next"
import { Suspense } from "react"
import { KnowledgeHub } from "@/components/knowledge/knowledge-hub"

export const metadata: Metadata = { title: "Knowledge cards" }

export default function KnowledgePage() {
  return (
    <Suspense fallback={null}>
      <KnowledgeHub />
    </Suspense>
  )
}
