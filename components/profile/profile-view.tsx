"use client"

import Link from "next/link"
import { useEffect, useState } from "react"
import { toast } from "sonner"
import { Avatar, pageWrap } from "@/components/common"
import { FACE_COLORS, FACE_IDS, Face } from "@/components/profile/faces"
import { levelFor, LEVELS, peerReviewIds, rankPeople } from "@/lib/progress"
import { updateProfile, useWorkspace } from "@/lib/store"
import { cn } from "@/lib/utils"
import { tap } from "@/lib/presentation"

export function ProfileView({ personId }: { personId: string }) {
  const { user, users, reviews, feedback } = useWorkspace()
  const person = users.find((item) => item.id === personId)
  const [avatar, setAvatar] = useState<string | null>(null)
  const [color, setColor] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)
  const [now, setNow] = useState<number | null>(null)
  useEffect(() => {
    const id = window.setTimeout(() => setNow(Date.now()), 0)
    return () => window.clearTimeout(id)
  }, [])
  if (!user) return null
  if (!person) {
    return (
      <div className={pageWrap()}>
        <h1 className="text-[28px] font-semibold tracking-tight">This person is not in the workspace</h1>
        <Link href="/teams" className="mt-3 inline-block text-[14px] font-medium text-[#FF385C]">Back to Teams</Link>
      </div>
    )
  }

  const profile = person
  const total = peerReviewIds(profile.id, reviews, feedback).length
  const progress = levelFor(total)
  const mine = profile.id === user.id
  const face = avatar ?? profile.avatar ?? "smile"
  const tone = color ?? profile.avatarColor ?? FACE_COLORS[0]
  const board = now === null ? [] : rankPeople(users, reviews, feedback, now).filter((row) => row.week > 0).slice(0, 8)

  async function saveLook() {
    setSaving(true)
    const result = await updateProfile({ name: profile.name, title: profile.title, avatar: face, avatarColor: tone })
    setSaving(false)
    if (result.ok) toast.success("Look saved.")
    else toast.error(result.message || "Could not save that look.")
  }

  return (
    <div className={pageWrap()}>
      <div className="flex flex-wrap items-center gap-4">
        <Avatar user={{ ...profile, avatar: face, avatarColor: tone }} size={72} />
        <div>
          <p className="text-[13px] text-[#717171]">Level {progress.level} · {progress.title}</p>
          <h1 className="text-[28px] font-semibold tracking-tight text-[#222]">{profile.name}</h1>
          <p className="mt-1 text-[14px] text-[#717171]">{profile.title || "Reviewer"} · {total} peer review{total === 1 ? "" : "s"}</p>
        </div>
      </div>

      <section className="mt-10">
        <h2 className="text-[18px] font-semibold tracking-tight">Level path</h2>
        <p className="mt-1 text-[13px] text-[#717171]">
          {progress.next ? `${progress.next.need - total} more peer review${progress.next.need - total === 1 ? "" : "s"} to reach Level ${progress.next.level}.` : "Every level on the path is done."}
        </p>
        <ol className="mt-5 flex items-start gap-0 overflow-x-auto pb-2">
          {LEVELS.map((step, index) => {
            const reached = total >= step.need
            const current = step.level === progress.level
            return (
              <li key={step.level} className="flex items-start">
                {index > 0 ? <span className={cn("mt-5 h-1 w-6 shrink-0 sm:w-10", reached ? "bg-[#FF385C]" : "bg-[#EBEBEB]")} /> : null}
                <span className="flex w-14 flex-col items-center">
                  <span className={cn("grid place-items-center rounded-full text-[13px] font-semibold", current ? "size-12 bg-[#FF385C] text-white shadow-[0_6px_16px_rgba(255,56,92,0.28)]" : reached ? "size-10 bg-[#FF385C] text-white" : "size-10 bg-[#F7F7F7] text-[#717171]")}>
                    {step.level}
                  </span>
                  <span className={cn("mt-2 text-center text-[11px]", current ? "font-medium text-[#222]" : "text-[#717171]")}>{step.title}</span>
                </span>
              </li>
            )
          })}
        </ol>
      </section>

      <section className="mt-10 grid gap-10 lg:grid-cols-2">
        <div>
          <h2 className="text-[18px] font-semibold tracking-tight">This week</h2>
          <p className="mt-1 text-[13px] text-[#717171]">Peer reviews finished in the last 7 days.</p>
          {now === null ? null : board.length === 0 ? (
            <p className="mt-4 text-[14px] text-[#717171]">No peer reviews this week yet.</p>
          ) : (
            <ol className="mt-4 divide-y divide-[var(--border)]">
              {board.map((row, index) => (
                <li key={row.person.id}>
                  <Link href={`/people/${row.person.id}`} className={cn("flex items-center gap-3 py-3", row.person.id === profile.id && "font-medium")}>
                    <span className="w-5 text-[13px] text-[#717171]">{index + 1}</span>
                    <Avatar user={row.person} size={28} />
                    <span className="min-w-0 flex-1 truncate text-[14px]">{row.person.name}</span>
                    <span className="text-[13px] text-[#717171]">{row.week}</span>
                  </Link>
                </li>
              ))}
            </ol>
          )}
        </div>

        {mine ? (
          <div>
            <h2 className="text-[18px] font-semibold tracking-tight">Your look</h2>
            <p className="mt-1 text-[13px] text-[#717171]">Pick a face and a color. It shows wherever your name does.</p>
            <div className="mt-4 flex flex-wrap gap-2">
              {FACE_IDS.map((id) => (
                <button key={id} type="button" aria-label={id} className={cn("rounded-full p-0.5", face === id ? "ring-2 ring-[#222]" : "", tap)} onClick={() => setAvatar(id)}>
                  <Face id={id} color={tone} size={44} />
                </button>
              ))}
            </div>
            <div className="mt-3 flex flex-wrap gap-2">
              {FACE_COLORS.map((item) => (
                <button key={item} type="button" aria-label={item} className={cn("size-7 rounded-full", tone === item ? "ring-2 ring-[#222] ring-offset-2" : "", tap)} style={{ background: item }} onClick={() => setColor(item)} />
              ))}
            </div>
            <button type="button" className={cn("btn btn-primary mt-4", tap)} disabled={saving} onClick={() => void saveLook()}>
              {saving ? "Saving…" : "Save look"}
            </button>
          </div>
        ) : null}
      </section>
    </div>
  )
}
