import { Suspense } from "react"
import { ProfileView } from "@/components/profile/profile-view"

export default function PersonPage({ params }: { params: Promise<{ id: string }> }) {
  return (
    <Suspense fallback={null}>
      <PersonGate params={params} />
    </Suspense>
  )
}

async function PersonGate({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  return <ProfileView personId={id} />
}
