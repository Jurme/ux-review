"use client"

import Link from "next/link"
import { useEffect, useState } from "react"
import { Avatar, EmptyState, PageHeader, pageWrap } from "@/components/common"
import { faceAnchor } from "@/components/profile/faces"
import { levelFor, rankPeople } from "@/lib/progress"
import { faceColor, tap } from "@/lib/presentation"
import { useWorkspace } from "@/lib/store"
import { cn } from "@/lib/utils"

export function ReviewerDirectory() {
  const { user, users, reviews, feedback, workspace } = useWorkspace()
  const [scope, setScope] = useState<"week" | "overall">("week")
  const [now, setNow] = useState<number | null>(null)
  useEffect(() => {
    const id = window.setTimeout(() => setNow(Date.now()), 0)
    return () => window.clearTimeout(id)
  }, [])
  if (!user) return null

  const rows = now === null ? null : rankPeople(users, reviews, feedback, now, scope, workspace?.timezone)

  return (
    <div className={pageWrap()}>
      <PageHeader
        title="Leaderboard"
        description={scope === "week" ? "Peer reviews finished this week." : "Every peer review finished so far."}
      />
      <div className="mt-6 flex flex-wrap gap-2">
        <button type="button" className={cn("chip", scope === "week" && "chip-on", tap)} onClick={() => setScope("week")}>This week</button>
        <button type="button" className={cn("chip", scope === "overall" && "chip-on", tap)} onClick={() => setScope("overall")}>Overall</button>
      </div>
      {rows !== null && rows.length === 0 ? (
        <div className="mt-6">
          <EmptyState title="No one to rank yet" body="People appear here after they sign in." />
        </div>
      ) : (
        <WeekBoard rows={rows} you={user.id} scope={scope} />
      )}
    </div>
  )
}

function WeekBoard({
  rows,
  you,
  scope,
}: {
  rows: ReturnType<typeof rankPeople> | null
  you: string
  scope: "week" | "overall"
}) {
  const ranked = (rows ?? []).map((row, index) => ({ ...row, place: index + 1, score: scope === "overall" ? row.total : row.week, level: levelFor(row.total) }))
  const top = ranked.slice(0, 3)
  const rest = ranked.slice(3)
  const podium = [top[1], top[0], top[2]].filter((row) => row !== undefined)
  if (rows === null || ranked.length === 0) return null
  return (
    <section className="mt-8">
      <div className="flex items-end justify-center gap-2 pt-6 sm:gap-10">
        {podium.map((row) => {
          const first = row.place === 1
          const anchor = faceAnchor(row.person.avatar || "smile", faceColor(row.person))
          return (
            <Link key={row.person.id} href={`/people/${row.person.id}`} className={cn("flex min-w-0 flex-1 flex-col items-center sm:w-[150px] sm:flex-none", first && "mb-4")}>
              <span className="relative">
                <span className="avatar-float relative inline-flex" style={{ animationDelay: anchor.delay }}>
                  <Crown place={row.place as 1 | 2 | 3} />
                  <Avatar user={row.person} size={96} float={false} />
                </span>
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
              <span className="text-[13px] font-medium text-[#717171]">Level {row.level.level}</span>
              <span className="text-[13px] text-[#717171]">{row.score} {row.score === 1 ? "review" : "reviews"}</span>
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
                <Avatar user={row.person} size={48} />
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-[15px]">{row.person.name}</span>
                  <span className="block text-[13px] font-medium text-[#717171]">Level {row.level.level} · {row.level.title}</span>
                </span>
                <span className="text-[14px] font-bold text-[#717171]">{row.score} {row.score === 1 ? "review" : "reviews"}</span>
              </Link>
            </li>
          ))}
        </ol>
      ) : null}
    </section>
  )
}

function Crown({ place }: { place: 1 | 2 | 3 }) {
  const metal =
    place === 1
      ? { id: "crown-gold", light: "#FFF1B8", mid: "#E6B325", deep: "#B8860B", edge: "#8A6412" }
      : place === 2
        ? { id: "crown-silver", light: "#FFFFFF", mid: "#D5DDE6", deep: "#8E9BAA", edge: "#667484" }
        : { id: "crown-bronze", light: "#F6D2AE", mid: "#C4844A", deep: "#8A4E24", edge: "#6B3A18" }
  const size = place === 1 ? 42 : 34
  return (
    <svg
      width={size}
      height={Math.round(size * 0.72)}
      viewBox="0 0 36 26"
      aria-hidden
      className="pointer-events-none absolute left-1/2 z-10 -translate-x-1/2"
      style={{ top: place === 1 ? -8 : -4 }}
    >
      <defs>
        <linearGradient id={metal.id} x1="18" y1="1" x2="18" y2="25" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor={metal.light} />
          <stop offset="0.42" stopColor={metal.mid} />
          <stop offset="1" stopColor={metal.deep} />
        </linearGradient>
      </defs>
      <path fill={`url(#${metal.id})`} stroke={metal.edge} strokeWidth="0.7" strokeLinejoin="round" d="M3.5 21 6 8.4l6.4 5.4L18 3.2l5.6 10.6L30 8.4 32.5 21Z" />
      <path fill={`url(#${metal.id})`} stroke={metal.edge} strokeWidth="0.7" d="M4 21.2h28v2.6a1.4 1.4 0 0 1-1.4 1.4H5.4A1.4 1.4 0 0 1 4 23.8Z" />
      <circle cx="6" cy="7.6" r="2.2" fill={metal.light} stroke={metal.edge} strokeWidth="0.6" />
      <circle cx="18" cy="3.2" r="2.2" fill={metal.light} stroke={metal.edge} strokeWidth="0.6" />
      <circle cx="30" cy="7.6" r="2.2" fill={metal.light} stroke={metal.edge} strokeWidth="0.6" />
    </svg>
  )
}
