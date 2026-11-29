"use client"

import Link from "next/link"
import { useState } from "react"
import { toast } from "sonner"
import { Avatar, ConfirmDialog, EmptyState, PageHeader, pageWrap } from "@/components/common"
import { Input } from "@/components/ui/input"
import { reviewListStatus } from "@/lib/domain"
import { tap } from "@/lib/presentation"
import { inviteMember, removeMember, updateMember, useWorkspace } from "@/lib/store"
import { cn } from "@/lib/utils"
import type { Role } from "@/lib/types"

export function ReviewerDirectory() {
  const { user, users, reviews, feedback } = useWorkspace()
  const [query, setQuery] = useState("")
  const [email, setEmail] = useState("")
  const [pending, setPending] = useState(false)
  const [removing, setRemoving] = useState<{ id: string; name: string; role: Role } | null>(null)
  const [busy, setBusy] = useState(false)
  if (!user) return null

  const signedIn = users.filter((person) => person.accountStatus === "active")
  const shown = signedIn.filter((person) => {
    const haystack = `${person.name} ${person.email} ${person.title}`.toLowerCase()
    return haystack.includes(query.trim().toLowerCase())
  })

  async function addPerson() {
    setPending(true)
    const result = await inviteMember({ name: "", email })
    setPending(false)
    if (result.message) {
      if (result.ok) toast.success(result.message)
      else toast.error(result.message)
    }
    if (result.ok) setEmail("")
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
    <div className={pageWrap()}>
      <PageHeader
        eyebrow="Workspace"
        title="Teams"
        description="The people in this workspace. Open a profile to see their level, or add someone after they have signed in."
      />
      {user.role === "admin" ? (
        <form
          className="mt-6 flex flex-col gap-2 sm:flex-row"
          onSubmit={(event) => {
            event.preventDefault()
            void addPerson()
          }}
        >
          <Input value={email} onChange={(event) => setEmail(event.target.value)} placeholder="Email of someone who has signed in" aria-label="Email" className="max-w-md" />
          <button type="submit" className={cn("btn btn-primary", tap)} disabled={pending}>
            {pending ? "Adding…" : "Add"}
          </button>
        </form>
      ) : null}
      <Input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search by name or email" aria-label="Search reviewers" className="mt-4 max-w-md" />
      {shown.length === 0 ? (
        <div className="mt-6">
          <EmptyState title="No signed-in reviewers" body="People appear here after they sign in. You can add an email once they have an account." />
        </div>
      ) : (
        <div className="mt-4 overflow-x-auto rounded-[16px] border border-[#EBEBEB]">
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
                        {person.name}
                      </Link>
                    </td>
                    <td className="px-4 py-3 text-[#717171]">{person.email}</td>
                    <td className="px-4 py-3">
                      {user.role === "admin" ? (
                        <select
                          className="h-9 rounded-lg border border-[#EBEBEB] bg-white pl-2"
                          value={person.role}
                          aria-label={`Role for ${person.name}`}
                          onChange={(event) => {
                            void updateMember(person.id, { role: event.target.value as Role }).then((result) => {
                              if (result.message) {
                                if (result.ok) toast.success(result.message)
                                else toast.error(result.message)
                              }
                            })
                          }}
                        >
                          <option value="member">Reviewer</option>
                          <option value="admin">Admin</option>
                        </select>
                      ) : (
                        person.role === "admin" ? "Admin" : "Reviewer"
                      )}
                    </td>
                    <td className="px-4 py-3">{sent.length}</td>
                    <td className="px-4 py-3 text-[13px] text-[#717171]">
                      {sent.length === 0 ? "—" : `${counts.pending} pending · ${counts.in_progress} in progress · ${counts.completed} completed`}
                    </td>
                    {user.role === "admin" ? (
                      <td className="px-4 py-3">
                        {person.id !== user.id ? (
                          <button
                            type="button"
                            className={cn("text-[13px] text-[#D93B3B]", tap)}
                            onClick={() => setRemoving({ id: person.id, name: person.name, role: person.role })}
                          >
                            Remove
                          </button>
                        ) : null}
                      </td>
                    ) : null}
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}
      <ConfirmDialog
        open={removing !== null}
        title={removing ? `Remove ${removing.name}?` : "Remove this person?"}
        body={removing?.role === "admin" ? "This admin will leave the workspace. They can be added again after they sign in." : "This reviewer will leave the workspace. They can be added again after they sign in."}
        confirmLabel={busy ? "Removing…" : "Remove"}
        onConfirm={() => void confirmRemove()}
        onClose={() => { if (!busy) setRemoving(null) }}
      />
    </div>
  )
}
