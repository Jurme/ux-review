"use client"

import Link from "next/link"
import { useEffect, useState } from "react"
import { ChevronRight, Pencil, X } from "lucide-react"
import { toast } from "sonner"
import { pageWrap } from "@/components/common"
import { Button } from "@/components/ui/button"
import { Calendar } from "@/components/ui/calendar"
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip"
import { FACE_COLORS, FACE_IDS, FACE_LABELS, Face, faceAnchor, resolveFace } from "@/components/profile/faces"
import { CollectableGrid } from "@/components/profile/collectables"
import { LevelMark, LevelPath } from "@/components/profile/level-path"
import { SkillsSection } from "@/components/profile/skills"
import { dateInTimeZone, formatDay, parseISODate, toISODate } from "@/lib/format"
import { levelFor, peerReviewIds } from "@/lib/progress"
import { claimCollectables, setAvailability, updateProfile, useWorkspace } from "@/lib/store"
import { cn } from "@/lib/utils"
import { faceColor, tap } from "@/lib/presentation"
import type { User } from "@/lib/types"

function spanLabel(from: string, until: string) {
  return from === until ? formatDay(from) : `${formatDay(from)} – ${formatDay(until)}`
}

function awayOn(person: User, today: string | null) {
  const from = person.unavailableFrom
  const until = person.unavailableUntil
  if (!from || !until || !today || today < from || today > until) return null
  return { from, until }
}

export function ProfileView({ personId }: { personId: string }) {
  const { user, users, reviews, feedback, criteria, workspace } = useWorkspace()
  const person = users.find((item) => item.id === personId)
  const [avatar, setAvatar] = useState<string | null>(null)
  const [color, setColor] = useState<string | null>(null)
  const [lookOpen, setLookOpen] = useState(false)
  const [saving, setSaving] = useState(false)
  const [today, setToday] = useState<string | null>(null)
  const [availabilityOpen, setAvailabilityOpen] = useState(false)
  const [away, setAway] = useState(false)
  const [span, setSpan] = useState<"day" | "range">("day")
  const [from, setFrom] = useState("")
  const [until, setUntil] = useState("")
  const [savingAway, setSavingAway] = useState(false)
  const [tab, setTab] = useState<"level" | "collectables" | "skills">("level")
  useEffect(() => {
    if (!workspace) return
    const id = window.setTimeout(() => setToday(dateInTimeZone(workspace.timezone)), 0)
    return () => window.clearTimeout(id)
  }, [workspace])
  const reviewCount = peerReviewIds(personId, reviews, feedback).length
  useEffect(() => {
    if (!user) return
    void claimCollectables(personId)
  }, [personId, user?.id, reviewCount])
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
  const awayNow = awayOn(profile, today)
  const upcoming = mine && profile.unavailableFrom && profile.unavailableUntil && today && today < profile.unavailableFrom
    ? { from: profile.unavailableFrom, until: profile.unavailableUntil }
    : null
  const face = resolveFace(avatar ?? profile.avatar)
  const tone = faceColor({ name: profile.name, avatarColor: color ?? profile.avatarColor }).toUpperCase()
  const anchor = faceAnchor(face, tone)

  function closeLook() {
    setAvatar(null)
    setColor(null)
    setLookOpen(false)
  }

  function openAvailability() {
    const start = profile.unavailableFrom ?? ""
    const end = profile.unavailableUntil ?? ""
    const scheduled = Boolean(start && end && (!today || end >= today))
    setAway(scheduled)
    setSpan(start && end && start !== end ? "range" : "day")
    setFrom(start || today || "")
    setUntil(end || start || today || "")
    setAvailabilityOpen(true)
  }

  async function saveAvailability() {
    if (away && !from) {
      toast.error("Choose a date.")
      return
    }
    if (away && span === "range" && !until) {
      toast.error("Choose a start and end date.")
      return
    }
    setSavingAway(true)
    const result = await setAvailability(away ? { from, until: span === "day" ? from : until } : null)
    setSavingAway(false)
    if (result.ok) {
      toast.success(away ? "You are unavailable for those dates." : "You are available.")
      setAvailabilityOpen(false)
    } else toast.error(result.message || "Could not save availability.")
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

  const statusLabel = awayNow ? "Unavailable" : "Available"
  const statusDot = awayNow ? "bg-[#C2410C]" : "bg-[#008A5B]"
  const awayText = awayNow
    ? awayNow.from === awayNow.until
      ? (today === awayNow.from ? "Today" : formatDay(awayNow.from))
      : `${formatDay(awayNow.from)} - ${formatDay(awayNow.until)}`
    : ""
  const availability = (
    <>
      <span className={cn("size-2 shrink-0 rounded-full", statusDot)} />
      <span className="min-w-0 truncate">
        {statusLabel}
        {awayNow ? <span className="font-medium opacity-60">{awayNow.from === awayNow.until ? ` ${awayText}` : ` - ${awayText}`}</span> : null}
      </span>
      {mine ? <ChevronRight className="size-3.5 shrink-0" /> : null}
    </>
  )

  const statusButton = cn(
    "inline-flex h-9 max-w-full items-center gap-2 rounded-xl border border-[#EBEBEB] bg-white px-3 text-[14px] font-normal shadow-[0_1px_2px_rgba(0,0,0,0.04)]",
    awayNow ? "text-[#C2410C]" : "text-[#008A5B]",
    mine ? tap : "",
  )

  return (
    <>
    <div className={pageWrap("!pb-0 shrink-0")}>
      <div className="relative">
        <div
          className="h-[148px] w-full rounded-[20px] md:h-[188px]"
          style={{
            backgroundColor: `color-mix(in srgb, ${tone} 14%, var(--background))`,
            backgroundImage: `radial-gradient(circle, color-mix(in srgb, ${tone} 38%, transparent) 1.15px, transparent 1.25px)`,
            backgroundSize: "18px 18px",
          }}
        />
        {mine ? (
          <button type="button" className={cn(statusButton, "absolute top-4 right-4 max-w-[calc(100%-2rem)] md:top-5 md:right-5")} onClick={openAvailability}>
            {availability}
          </button>
        ) : (
          <span className={cn(statusButton, "absolute top-4 right-4 max-w-[calc(100%-2rem)] md:top-5 md:right-5")}>{availability}</span>
        )}
      </div>
      <div className="relative z-10 -mt-10 flex flex-col items-center text-center md:-mt-14">
        <div className="avatar-float relative inline-flex" style={{ animationDelay: anchor.delay }}>
          <Face id={face} color={tone} size={120} float={false} />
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
        <h1 className="mt-4 inline-flex flex-wrap items-center justify-center gap-2.5 text-[32px] font-bold tracking-tight text-[#222]">
          <span>{profile.name}</span>
          <TooltipProvider delay={100}>
            <Tooltip>
              <TooltipTrigger
                render={
                  <span
                    tabIndex={0}
                    role="img"
                    aria-label={`Level ${progress.level} · ${progress.title}`}
                    className="inline-flex cursor-default rounded-full outline-none focus-visible:ring-2 focus-visible:ring-[#FF4B9A] focus-visible:ring-offset-2"
                  />
                }
              >
                <LevelMark level={progress.level} size={28} />
              </TooltipTrigger>
              <TooltipContent side="top" sideOffset={8}>
                Level {progress.level} · {progress.title}
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
        </h1>
        <p className="mt-1 text-[16px] font-medium text-[#6B6B6B]">{profile.title || "Reviewer"}</p>
        {upcoming ? <p className="mt-2 text-[13px] text-[#717171]">Unavailable {spanLabel(upcoming.from, upcoming.until)}</p> : null}
      </div>
    </div>
    <div className={pageWrap("!pt-2 shrink-0")}>
      <section className="mt-6">
        <div className="flex justify-center">
          <div className="inline-grid grid-cols-3 rounded-xl bg-[#F7F7F7] p-1" role="tablist" aria-label="Profile">
            {([
              ["level", "Level"],
              ["collectables", "Collectables"],
              ["skills", "Skills"],
            ] as const).map(([id, label]) => (
              <button
                key={id}
                type="button"
                role="tab"
                aria-selected={tab === id}
                className={cn(
                  "h-8 rounded-lg px-3 text-[13px] font-medium whitespace-nowrap",
                  tap,
                  tab === id ? "bg-white text-[#222] shadow-sm" : "text-[#717171]",
                )}
                onClick={() => setTab(id)}
              >
                {label}
              </button>
            ))}
          </div>
        </div>
        {tab === "level" ? (
          <LevelPath total={total} level={progress.level} face={face} color={tone} />
        ) : tab === "collectables" ? (
          <CollectableGrid owned={profile.collectables ?? []} mine={mine} reviewCount={total} />
        ) : (
          <SkillsSection
            personId={profile.id}
            mine={mine}
            knowledge={profile.knowledge}
            reviews={reviews}
            feedback={feedback}
            criteria={criteria}
          />
        )}
      </section>
      {lookOpen ? (
        <div className="fixed inset-0 z-[70] grid place-items-end px-4 py-6 sm:place-items-center">
          <button type="button" className="absolute inset-0 bg-black/40" aria-label="Close" onClick={closeLook} />
          <div role="dialog" aria-modal="true" aria-labelledby="look-title" className="relative max-h-[calc(100dvh-3rem)] w-full max-w-[520px] overflow-y-auto rounded-2xl bg-white p-6 shadow-[0_12px_40px_rgba(0,0,0,0.18)]">
            <h2 id="look-title" className="text-[18px] font-semibold tracking-tight text-[#222]">Change avatar</h2>
            <p className="mt-2 text-[14px] leading-6 text-[#717171]">Pick a shape and a color. It shows wherever your name does.</p>
            <div className="mt-5 flex justify-center">
              <Face id={face} color={tone} size={128} />
            </div>
            <p className="mt-5 text-center text-[13px] font-medium text-[#717171]">Shape</p>
            <div className="mt-2 grid grid-cols-6 justify-items-center gap-2">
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
      {availabilityOpen ? (
        <div className="fixed inset-0 z-[70] grid place-items-end px-4 py-6 sm:place-items-center">
          <button type="button" className="absolute inset-0 bg-black/40" aria-label="Close" onClick={() => setAvailabilityOpen(false)} />
          <div role="dialog" aria-modal="true" aria-labelledby="availability-title" className="relative max-h-[calc(100dvh-3rem)] w-full max-w-[440px] overflow-y-auto rounded-2xl bg-white p-6 shadow-[0_12px_40px_rgba(0,0,0,0.18)]">
            <button type="button" className={cn("absolute top-4 right-4 grid size-8 place-items-center rounded-full text-[#222] hover:bg-[#F7F7F7]", tap)} aria-label="Close" onClick={() => setAvailabilityOpen(false)}>
              <X className="size-4" />
            </button>
            <h2 id="availability-title" className="pr-10 text-[18px] font-semibold tracking-tight text-[#222]">Availability</h2>
            <p className="mt-2 text-[14px] leading-6 text-[#717171]">Stay available, or mark yourself unavailable for a day or a range of dates.</p>
            <div className="mt-5 grid grid-cols-2 gap-2">
              <button type="button" aria-pressed={!away} className={cn("h-11 rounded-xl border text-[14px] font-medium", !away ? "border-[#222] bg-[#222] text-white" : "border-[#EBEBEB] text-[#222]", tap)} onClick={() => setAway(false)}>Available</button>
              <button type="button" aria-pressed={away} className={cn("h-11 rounded-xl border text-[14px] font-medium", away ? "border-[#222] bg-[#222] text-white" : "border-[#EBEBEB] text-[#222]", tap)} onClick={() => setAway(true)}>Unavailable</button>
            </div>
            {away ? (
              <div className="mt-4">
                <div className="grid grid-cols-2 gap-2">
                  <button type="button" aria-pressed={span === "day"} className={cn("h-10 rounded-xl border text-[13px] font-medium", span === "day" ? "border-[#222] text-[#222]" : "border-[#EBEBEB] text-[#717171]", tap)} onClick={() => setSpan("day")}>One day</button>
                  <button type="button" aria-pressed={span === "range"} className={cn("h-10 rounded-xl border text-[13px] font-medium", span === "range" ? "border-[#222] text-[#222]" : "border-[#EBEBEB] text-[#717171]", tap)} onClick={() => { setSpan("range"); if (from && until === from) setUntil("") }}>Date range</button>
                </div>
                <div className="mt-4 flex justify-center rounded-2xl border border-[#EBEBEB]">
                  {span === "day" ? (
                    <Calendar
                      mode="single"
                      className="[--cell-size:2.25rem]"
                      selected={from ? parseISODate(from) : undefined}
                      defaultMonth={from ? parseISODate(from) : undefined}
                      onSelect={(day) => {
                        if (!day) return
                        const iso = toISODate(day)
                        setFrom(iso)
                        setUntil(iso)
                      }}
                    />
                  ) : (
                    <Calendar
                      mode="range"
                      className="[--cell-size:2.25rem]"
                      selected={{ from: from ? parseISODate(from) : undefined, to: until ? parseISODate(until) : undefined }}
                      defaultMonth={from ? parseISODate(from) : undefined}
                      onSelect={(range, trigger) => {
                        const start = range?.from ? toISODate(range.from) : ""
                        const end = range?.to ? toISODate(range.to) : ""
                        const clicked = toISODate(trigger)
                        if (from && until && until !== from) {
                          setFrom(clicked)
                          setUntil("")
                          return
                        }
                        if (from && !until && clicked === from) {
                          setUntil(from)
                          return
                        }
                        if (start && (!end || start === end)) {
                          setFrom(start)
                          setUntil("")
                          return
                        }
                        setFrom(start)
                        setUntil(end)
                      }}
                    />
                  )}
                </div>
                <p className="mt-3 text-center text-[14px] font-medium text-[#222]">
                  {span === "day"
                    ? (from ? formatDay(from) : "Pick a date")
                    : from && until
                      ? spanLabel(from, until)
                      : from
                        ? `${formatDay(from)} – pick an end date`
                        : "Pick a start and end date"}
                </p>
                <p className="mt-1 text-center text-[13px] leading-5 text-[#717171]">You show as available again the day after this ends.</p>
              </div>
            ) : null}
            <div className="mt-6 flex flex-wrap justify-end gap-2">
              <Button type="button" variant="outline" onClick={() => setAvailabilityOpen(false)}>Cancel</Button>
              <Button type="button" disabled={savingAway} onClick={() => void saveAvailability()}>{savingAway ? "Saving…" : "Save"}</Button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
    </>
  )
}
