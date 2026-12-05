"use client"

import Link from "next/link"
import { useState } from "react"
import { Pencil } from "lucide-react"
import { toast } from "sonner"
import { pageWrap } from "@/components/common"
import { Button } from "@/components/ui/button"
import { FACE_COLORS, FACE_IDS, FACE_LABELS, Face, faceAnchor, resolveFace } from "@/components/profile/faces"
import { LevelPath } from "@/components/profile/level-path"
import { levelFor, peerReviewIds } from "@/lib/progress"
import { updateProfile, useWorkspace } from "@/lib/store"
import { cn } from "@/lib/utils"
import { faceColor, tap } from "@/lib/presentation"

export function ProfileView({ personId }: { personId: string }) {
  const { user, users, reviews, feedback } = useWorkspace()
  const person = users.find((item) => item.id === personId)
  const [avatar, setAvatar] = useState<string | null>(null)
  const [color, setColor] = useState<string | null>(null)
  const [lookOpen, setLookOpen] = useState(false)
  const [saving, setSaving] = useState(false)
  if (!user) return null
  if (!person) {
    return (
      <div className={pageWrap()}>
        <h1 className="text-[28px] font-semibold tracking-tight">This person is not in the workspace</h1>
        <Link href="/teams" className="mt-3 inline-block text-[14px] font-medium text-[#FF385C]">Back to Leaderboard</Link>
      </div>
    )
  }

  const profile = person
  const total = peerReviewIds(profile.id, reviews, feedback).length
  const progress = levelFor(total)
  const mine = profile.id === user.id
  const face = resolveFace(avatar ?? profile.avatar)
  const tone = faceColor({ name: profile.name, avatarColor: color ?? profile.avatarColor }).toUpperCase()
  const anchor = faceAnchor(face, tone)

  function closeLook() {
    setAvatar(null)
    setColor(null)
    setLookOpen(false)
  }

  async function saveLook() {
    setSaving(true)
    const result = await updateProfile({ name: profile.name, title: profile.title, avatar: face, avatarColor: tone })
    setSaving(false)
    if (result.ok) {
      toast.success("Look saved.")
      setAvatar(null)
      setColor(null)
      setLookOpen(false)
    } else toast.error(result.message || "Could not save that look.")
  }

  return (
    <div className={pageWrap()}>
      <div className="flex flex-wrap items-center gap-4">
        <div className="avatar-float relative inline-flex" style={{ animationDelay: anchor.delay }}>
          <Face id={face} color={tone} size={128} float={false} />
          {mine ? (
            <button
              type="button"
              aria-label="Edit avatar"
              className={cn("absolute grid size-8 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border border-[#EBEBEB] bg-white text-[#222] shadow-[0_1px_4px_rgba(0,0,0,0.08)]", tap)}
              style={{ left: `${anchor.x}%`, top: `${anchor.y}%` }}
              onClick={() => setLookOpen(true)}
            >
              <Pencil className="size-3.5" />
            </button>
          ) : null}
        </div>
        <div>
          <p className="text-[13px] text-[#717171]">Level {progress.level} · {progress.title}</p>
          <h1 className="text-[28px] font-semibold tracking-tight text-[#222]">{profile.name}</h1>
          <p className="mt-1 text-[14px] text-[#717171]">{profile.title || "Reviewer"} · {total} peer review{total === 1 ? "" : "s"}</p>
        </div>
      </div>

      <section className="mt-8">
        <p className="text-center text-[14px] font-medium text-[#717171]">
          {progress.next ? `${progress.next.need - total} more peer review${progress.next.need - total === 1 ? "" : "s"} to reach Level ${progress.next.level}, ${progress.next.title}.` : "Every level on the path is done."}
        </p>
        <LevelPath total={total} level={progress.level} face={face} color={tone} />
      </section>
      {lookOpen ? (
        <div className="fixed inset-0 z-[70] grid place-items-end px-4 py-6 sm:place-items-center">
          <button type="button" className="absolute inset-0 bg-black/40" aria-label="Close" onClick={closeLook} />
          <div role="dialog" aria-modal="true" aria-labelledby="look-title" className="relative max-h-[calc(100dvh-3rem)] w-full max-w-[440px] overflow-y-auto rounded-2xl bg-white p-6 shadow-[0_12px_40px_rgba(0,0,0,0.18)]">
            <h2 id="look-title" className="text-[18px] font-semibold tracking-tight text-[#222]">Change avatar</h2>
            <p className="mt-2 text-[14px] leading-6 text-[#717171]">Pick a shape and a color. It shows wherever your name does.</p>
            <div className="mt-5 flex justify-center">
              <Face id={face} color={tone} size={128} />
            </div>
            <p className="mt-5 text-center text-[13px] font-medium text-[#717171]">Shape</p>
            <div className="mt-2 grid grid-cols-5 justify-items-center gap-1">
              {FACE_IDS.map((id) => (
                <button key={id} type="button" aria-label={FACE_LABELS[id]} aria-pressed={face === id} className={cn("rounded-2xl p-1", face === id ? "ring-2 ring-[#222]" : "", tap)} onClick={() => setAvatar(id)}>
                  <Face id={id} color={tone} size={44} />
                </button>
              ))}
            </div>
            <p className="mt-4 text-center text-[13px] font-medium text-[#717171]">Color</p>
            <div className="mt-3 flex flex-wrap justify-center gap-2">
              {FACE_COLORS.map((item) => (
                <button key={item} type="button" aria-label={item} className={cn("size-7 rounded-full", tone === item ? "ring-2 ring-[#222] ring-offset-2" : "", tap)} style={{ background: item }} onClick={() => setColor(item)} />
              ))}
            </div>
            <div className="mt-6 flex flex-wrap justify-end gap-2">
              <Button type="button" variant="outline" onClick={closeLook}>Cancel</Button>
              <Button type="button" disabled={saving} onClick={() => void saveLook()}>{saving ? "Saving…" : "Save"}</Button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  )
}
