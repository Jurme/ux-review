"use client"

import Link from "next/link"
import { useEffect, useState } from "react"
import { Avatar, EmptyState, PageHeader, pageWrap } from "@/components/common"
import { crownAspect, crownMarkup } from "@/components/reviewers/crown-art"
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
      <div className="flex items-end justify-center gap-2 pt-20 sm:gap-10">
        {podium.map((row) => {
          const first = row.place === 1
          const anchor = faceAnchor(row.person.avatar || "smile", faceColor(row.person))
          return (
            <Link key={row.person.id} href={`/people/${row.person.id}`} className={cn("flex min-w-0 flex-1 flex-col items-center sm:w-[150px] sm:flex-none", first && "mb-4")}>
              <span className="relative">
                <span className="avatar-float relative inline-flex" style={{ animationDelay: anchor.delay }}>
                  <Crown place={row.place as 1 | 2 | 3} seat={anchor.top} eyes={anchor.eyes} faceWidth={anchor.width} />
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

function Crown({ place, seat, eyes, faceWidth }: { place: 1 | 2 | 3; seat: number; eyes: number; faceWidth: number }) {
  const size = 96
  const headWidth = Math.max(48, Math.round(faceWidth * size))
  const width = Math.round(headWidth * (place === 1 ? 0.86 : 0.74))
  const height = Math.round(width * crownAspect)
  const head = Math.round(seat * size)
  const aboveEyes = Math.round(eyes * size) - 4
  const bury = Math.min(Math.round(height * 0.18), Math.max(0, aboveEyes - head))
  const drop = 4
  return (
    <span
      aria-hidden
      className="pointer-events-none absolute left-1/2 -translate-x-1/2 [&_svg]:block [&_svg]:size-full"
      style={{ width, height, top: head + bury - height + drop }}
      dangerouslySetInnerHTML={{ __html: crownMarkup[place] }}
    />
  )
}
