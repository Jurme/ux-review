"use client"

import Link from "next/link"
import { useEffect, useState } from "react"
import { Plus } from "lucide-react"
import { toast } from "sonner"
import { Avatar, ConfirmDialog, EmptyState, PageHeader, RowMenu, pageWrap } from "@/components/common"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { reviewListStatus } from "@/lib/domain"
import { rankPeople } from "@/lib/progress"
import { inviteMember, removeMember, updateMember, useWorkspace } from "@/lib/store"
import { cn } from "@/lib/utils"
import type { Role } from "@/lib/types"

export function ReviewerDirectory() {
  const { user, users, reviews, feedback } = useWorkspace()
  const [email, setEmail] = useState("")
  const [adding, setAdding] = useState(false)
  const [pending, setPending] = useState(false)
  const [removing, setRemoving] = useState<{ id: string; name: string; role: Role } | null>(null)
  const [busy, setBusy] = useState(false)
  const [now, setNow] = useState<number | null>(null)
  useEffect(() => {
    const id = window.setTimeout(() => setNow(Date.now()), 0)
    return () => window.clearTimeout(id)
  }, [])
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
  if (!user) return null

  const shown = users.filter((person) => person.accountStatus === "active")

  async function addPerson() {
    setPending(true)
    const result = await inviteMember({ name: "", email })
    setPending(false)
    if (result.message) {
      if (result.ok) toast.success(result.message)
      else toast.error(result.message)
    }
    if (result.ok) {
      setEmail("")
      setAdding(false)
    }
  }

  function closeAdd() {
    if (pending) return
    setEmail("")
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
    <div className={pageWrap()}>
      <PageHeader
        eyebrow="Workspace"
        title="Teams"
        description="The people in this workspace. Open a profile to see their level, or add someone after they have signed in."
        action={user.role === "admin" ? (
          <Button size="lg" type="button" onClick={() => setAdding(true)}>
            <Plus />
            Add
          </Button>
        ) : null}
      />
      {shown.length > 0 ? <WeekBoard rows={now === null ? null : rankPeople(users, reviews, feedback, now)} you={user.id} /> : null}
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
                    <td className="px-4 py-3">{person.role === "admin" ? "Admin" : "Reviewer"}</td>
                    <td className="px-4 py-3">{sent.length}</td>
                    <td className="px-4 py-3 text-[13px] text-[#717171]">
                      {sent.length === 0 ? "—" : `${counts.pending} pending · ${counts.in_progress} in progress · ${counts.completed} completed`}
                    </td>
                    {user.role === "admin" ? (
                      <td className="px-4 py-3 text-right">
                        {person.id !== user.id ? (
                          <RowMenu
                            label={`Actions for ${person.name}`}
                            items={[
                              {
                                label: person.role === "admin" ? "Make reviewer" : "Make admin",
                                onClick: () => {
                                  void updateMember(person.id, { role: person.role === "admin" ? "member" : "admin" }).then((result) => {
                                    if (result.message) {
                                      if (result.ok) toast.success(result.message)
                                      else toast.error(result.message)
                                    }
                                  })
                                },
                              },
                              { label: "Remove", destructive: true, onClick: () => setRemoving({ id: person.id, name: person.name, role: person.role }) },
                            ]}
                          />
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
            <h2 id="add-person-title" className="text-[18px] font-semibold tracking-tight text-[#222]">Add someone</h2>
            <p className="mt-2 text-[14px] leading-6 text-[#717171]">Use the email of someone who has already signed in.</p>
            <Input value={email} onChange={(event) => setEmail(event.target.value)} placeholder="Email" aria-label="Email" className="mt-5" autoFocus />
            <div className="mt-6 flex flex-wrap justify-end gap-2">
              <Button type="button" variant="outline" onClick={closeAdd}>Cancel</Button>
              <Button type="submit" disabled={pending}>{pending ? "Adding…" : "Add"}</Button>
            </div>
          </form>
        </div>
      ) : null}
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

function WeekBoard({
  rows,
  you,
}: {
  rows: ReturnType<typeof rankPeople> | null
  you: string
}) {
  const ranked = (rows ?? []).map((row, index) => ({ ...row, place: index + 1 }))
  const top = ranked.slice(0, 3)
  const rest = ranked.slice(3)
  const podium = [top[1], top[0], top[2]].filter((row) => row !== undefined)
  return (
    <section className="mt-8">
      <div className="flex items-end justify-between">
        <h2 className="text-[18px] font-semibold tracking-tight">This week</h2>
        <span className="text-[13px] font-extrabold text-[#FF9600]">7 days</span>
      </div>
      <p className="mt-1 text-[13px] text-[#717171]">Peer reviews finished in the last 7 days.</p>
      {rows === null || ranked.length === 0 ? null : (
        <>
          <div className="mt-6 flex items-end justify-center gap-2 sm:gap-10">
            {podium.map((row) => {
              const first = row.place === 1
              return (
                <Link key={row.person.id} href={`/people/${row.person.id}`} className={cn("flex min-w-0 flex-1 flex-col items-center sm:w-[150px] sm:flex-none", first && "mb-4")}>
                  <span className="relative">
                    <Avatar user={row.person} size={first ? 96 : 72} />
                    <span className={cn(
                      "absolute -bottom-1 left-1/2 grid size-7 -translate-x-1/2 place-items-center rounded-full text-[13px] font-extrabold ring-2 ring-white",
                      row.place === 1 && "bg-[#F0C431] text-white",
                      row.place === 2 && "bg-[#D5DDE4] text-[#3C3C3C]",
                      row.place === 3 && "bg-[#C48A5A] text-white",
                    )}>
                      {row.place}
                    </span>
                  </span>
                  <span className={cn("mt-3 line-clamp-2 text-center text-[15px] leading-5", first || row.person.id === you ? "font-extrabold text-[#222]" : "font-bold text-[#222]")}>{row.person.name}</span>
                  <span className="text-[13px] text-[#717171]">{row.week} {row.week === 1 ? "review" : "reviews"}</span>
                </Link>
              )
            })}
          </div>
          {rest.length > 0 ? (
            <ol className="mt-8 divide-y divide-[var(--border)]">
              {rest.map((row) => (
                <li key={row.person.id}>
                  <Link href={`/people/${row.person.id}`} className={cn("flex items-center gap-3 py-3", row.person.id === you && "font-extrabold")}>
                    <span className="w-6 text-center text-[15px] font-extrabold text-[#AFAFAF]">{row.place}</span>
                    <Avatar user={row.person} size={40} />
                    <span className="min-w-0 flex-1 truncate text-[15px]">{row.person.name}</span>
                    <span className="text-[14px] font-bold text-[#717171]">{row.week} {row.week === 1 ? "review" : "reviews"}</span>
                  </Link>
                </li>
              ))}
            </ol>
          ) : null}
        </>
      )}
    </section>
  )
}
