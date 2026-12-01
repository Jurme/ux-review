"use client"

import Link from "next/link"
import { useEffect, useState } from "react"
import { Plus } from "lucide-react"
import { toast } from "sonner"
import { Avatar, ConfirmDialog, EmptyState, RowMenu } from "@/components/common"
import { SettingsSection } from "@/components/settings/section"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { reviewListStatus } from "@/lib/domain"
import { removeMember, useWorkspace } from "@/lib/store"
import type { Role } from "@/lib/types"

type PendingInvitation = { email: string; expiresAt: string }

export function PeopleManager() {
  const { user, users, reviews, feedback } = useWorkspace()
  const [email, setEmail] = useState("")
  const [inviteName, setInviteName] = useState("")
  const [inviteTitle, setInviteTitle] = useState("")
  const [adding, setAdding] = useState(false)
  const [pending, setPending] = useState(false)
  const [invitations, setInvitations] = useState<PendingInvitation[]>([])
  const [removing, setRemoving] = useState<{ id: string; name: string; role: Role } | null>(null)
  const [busy, setBusy] = useState(false)
  useEffect(() => {
    if (!adding || pending) return
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return
      setEmail("")
      setAdding(false)
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [adding, pending])
  useEffect(() => {
    let active = true
    void fetch("/api/admin/invitations", { cache: "no-store" })
      .then(async (response) => response.ok ? response.json() as Promise<{ invitations?: PendingInvitation[] }> : null)
      .then((body) => { if (active) setInvitations(body?.invitations ?? []) })
      .catch(() => undefined)
    return () => { active = false }
  }, [])
  if (!user) return null

  const shown = users.filter((person) => person.accountStatus !== "disabled")

  async function addPerson() {
    setPending(true)
    try {
      const response = await fetch("/api/admin/invitations", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ email, name: inviteName, title: inviteTitle }),
      })
      const body = (await response.json().catch(() => null)) as { ok?: boolean; message?: string } | null
      if (!response.ok || !body?.ok) throw new Error(body?.message || "Could not send the invitation.")
      setInvitations((current) => [...current, { email: email.trim().toLowerCase(), expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString() }])
      toast.success("Invitation email sent.")
      setEmail("")
      setInviteName("")
      setInviteTitle("")
      setAdding(false)
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not send the invitation.")
    } finally {
      setPending(false)
    }
  }

  async function cancelInvitation(invitedEmail: string) {
    try {
      const response = await fetch(`/api/admin/invitations?email=${encodeURIComponent(invitedEmail)}`, { method: "DELETE" })
      const body = (await response.json().catch(() => null)) as { ok?: boolean; message?: string } | null
      if (!response.ok || !body?.ok) throw new Error(body?.message || "Could not cancel the invitation.")
      setInvitations((current) => current.filter((item) => item.email !== invitedEmail))
      toast.success("Invitation canceled.")
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not cancel the invitation.")
    }
  }

  function closeAdd() {
    if (pending) return
    setEmail("")
    setInviteName("")
    setInviteTitle("")
    setAdding(false)
  }

  async function confirmRemove() {
    if (!removing) return
    setBusy(true)
    const result = await removeMember(removing.id)
    setBusy(false)
    if (result.message) {
      if (result.ok) toast.success(result.message)
      else toast.error(result.message)
    }
    if (result.ok) setRemoving(null)
  }

  return (
    <>
    <SettingsSection
      title="People"
      description="Only people invited by the primary administrator can create an account."
      action={user.role === "admin" ? (
        <Button type="button" onClick={() => setAdding(true)}>
          <Plus />
          Invite
        </Button>
      ) : null}
    >
      {shown.length === 0 && invitations.length === 0 ? (
        <EmptyState />
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[720px] text-left text-[14px]">
            <thead className="bg-[#F7F7F7] text-[12px] text-[#717171]">
              <tr>
                <th className="px-4 py-3 font-medium">Name</th>
                <th className="px-4 py-3 font-medium">Email</th>
                <th className="px-4 py-3 font-medium">Role</th>
                <th className="px-4 py-3 font-medium">Sent</th>
                <th className="px-4 py-3 font-medium">Status</th>
                {user.role === "admin" ? <th className="px-4 py-3 font-medium"> </th> : null}
              </tr>
            </thead>
            <tbody>
              {shown.map((person) => {
                const sent = reviews.filter((review) => review.ownerId === person.id && review.lifecycle !== "draft")
                const counts = { pending: 0, in_progress: 0, completed: 0 }
                for (const review of sent) counts[reviewListStatus(review.id, feedback, review.ownerId)] += 1
                return (
                  <tr key={person.id} className="border-t border-[#EBEBEB] align-top">
                    <td className="px-4 py-3 font-medium">
                      <Link href={`/people/${person.id}`} className="inline-flex items-center gap-2">
                        <Avatar user={person} size={28} />
                        <span>
                          <span className="block">{person.name}</span>
                          {person.title ? <span className="block text-[12px] font-normal text-[#717171]">{person.title}</span> : null}
                        </span>
                      </Link>
                    </td>
                    <td className="px-4 py-3 text-[#717171]">{person.email}</td>
                    <td className="px-4 py-3">{person.role === "admin" ? "Admin" : "Reviewer"}</td>
                    <td className="px-4 py-3">{sent.length}</td>
                    <td className="px-4 py-3 text-[13px] text-[#717171]">
                      {person.accountStatus === "pending" ? "Waiting for approval" : person.accountStatus === "invited" ? "Invited" : sent.length === 0 ? "—" : `${counts.pending} pending · ${counts.in_progress} in progress · ${counts.completed} completed`}
                    </td>
                    {user.role === "admin" ? (
                      <td className="px-4 py-3 text-right">
                        {person.id !== user.id ? (
                          <RowMenu
                            label={`Actions for ${person.name}`}
                            items={[
                              { label: "Remove", destructive: true, onClick: () => setRemoving({ id: person.id, name: person.name, role: person.role }) },
                            ]}
                          />
                        ) : null}
                      </td>
                    ) : null}
                  </tr>
                )
              })}
              {invitations.map((invitation) => (
                <tr key={invitation.email} className="border-t border-[#EBEBEB] align-top">
                  <td className="px-4 py-3 font-medium text-[#717171]">Invitation pending</td>
                  <td className="px-4 py-3 text-[#717171]">{invitation.email}</td>
                  <td className="px-4 py-3">Reviewer</td>
                  <td className="px-4 py-3">—</td>
                  <td className="px-4 py-3 text-[13px] text-[#717171]">Password setup pending</td>
                  <td className="px-4 py-3 text-right">
                    <RowMenu
                      label={`Actions for invitation to ${invitation.email}`}
                      items={[{ label: "Cancel invitation", destructive: true, onClick: () => void cancelInvitation(invitation.email) }]}
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </SettingsSection>
      {adding ? (
        <div className="fixed inset-0 z-[70] grid place-items-end px-4 py-6 sm:place-items-center">
          <button type="button" className="absolute inset-0 bg-black/40" aria-label="Close" onClick={closeAdd} />
          <form
            role="dialog"
            aria-modal="true"
            aria-labelledby="add-person-title"
            className="relative w-full max-w-[420px] rounded-2xl bg-white p-6 shadow-[0_12px_40px_rgba(0,0,0,0.18)]"
            onSubmit={(event) => {
              event.preventDefault()
              void addPerson()
            }}
          >
            <h2 id="add-person-title" className="text-[18px] font-semibold tracking-tight text-[#222]">Invite someone</h2>
            <p className="mt-2 text-[14px] leading-6 text-[#717171]">They’ll accept using this email, create and confirm a password, then be signed in to their own account.</p>
            <Input value={email} onChange={(event) => setEmail(event.target.value)} placeholder="Email" aria-label="Email" type="email" className="mt-5" autoFocus required />
            <Input value={inviteName} onChange={(event) => setInviteName(event.target.value)} placeholder="Name (for example, Jurme)" aria-label="Invitee name" className="mt-3" />
            <Input value={inviteTitle} onChange={(event) => setInviteTitle(event.target.value)} placeholder="Title (for example, QA Manager)" aria-label="Invitee title" className="mt-3" />
            <div className="mt-6 flex flex-wrap justify-end gap-2">
              <Button type="button" variant="outline" onClick={closeAdd}>Cancel</Button>
              <Button type="submit" disabled={pending}>{pending ? "Inviting…" : "Invite"}</Button>
            </div>
          </form>
        </div>
      ) : null}
      <ConfirmDialog
        open={removing !== null}
        title={removing ? `Remove ${removing.name}?` : "Remove this person?"}
        body="This person will lose access to the portal. Their review history is retained."
        confirmLabel={busy ? "Removing…" : "Remove"}
        onConfirm={() => void confirmRemove()}
        onClose={() => { if (!busy) setRemoving(null) }}
      />
    </>
  )
}
