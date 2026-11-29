"use client"

import Link from "next/link"
import { useEffect, useState } from "react"
import { SendDesignLink } from "@/components/reviews/create-review"
import { Flame, Plus } from "lucide-react"
import { Avatar, EmptyState, pageWrap } from "@/components/common"
import { boardColumn, levelFor, peerReviewIds, type BoardColumn } from "@/lib/progress"
import { ReviewSummary } from "@/components/reviews/review-summary"
import { buttonVariants } from "@/components/ui/button"
import { canSeeReview, completionOf, reviewBucket, reviewListStatus, type ReviewListStatus } from "@/lib/domain"
import { dateInTimeZone, formatDay, formatLongDate, greeting, timeAgo } from "@/lib/format"
import { useWorkspace } from "@/lib/store"
import { cn } from "@/lib/utils"
import type { Feedback, Review, User } from "@/lib/types"

const STATUS_ORDER: ReviewListStatus[] = ["pending", "in_progress", "completed"]
const STATUS_META: Record<ReviewListStatus, { label: string; dot: string }> = {
  pending: { label: "Pending review", dot: "bg-[#2B7FFF]" },
  in_progress: { label: "In progress", dot: "bg-[#E08A00]" },
  completed: { label: "Completed", dot: "bg-[#008A5B]" },
}
const COMPLETION: { id: BoardColumn; label: string; dot: string }[] = [
  { id: "pending", label: "Pending review", dot: "bg-[#2B7FFF]" },
  { id: "in_progress", label: "In progress", dot: "bg-[#E08A00]" },
  { id: "reviewed", label: "Reviewed", dot: "bg-[#008A5B]" },
  { id: "resolved", label: "Resolved", dot: "bg-[#7C5CFF]" },
]
const WEEK_GOAL = 4
const WEEKDAY = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]
const card = "rounded-3xl border border-[#EBEBEB] bg-white p-5"

export function DashboardView() {
  const { user, users, reviews, feedback, activities, workspace, criteria } = useWorkspace()
  const [now, setNow] = useState<number | null>(null)
  const zone = workspace?.timezone
  useEffect(() => {
    if (!zone) return
    const id = window.setTimeout(() => setNow(Date.now()), 0)
    return () => window.clearTimeout(id)
  }, [zone])
  if (!user || !workspace) return null
  const today = now !== null && zone ? dateInTimeZone(zone, new Date(now)) : null
  const people = new Map(users.map((person) => [person.id, person]))
  const visible = reviews.filter((review) => canSeeReview(user, review) && review.lifecycle !== "draft" && review.lifecycle !== "archived")
  const dueToday = (review: { deadline: string }) => today !== null && review.deadline === today
  const stillOpen = (review: { id: string; ownerId: string }) => reviewListStatus(review.id, feedback, review.ownerId) !== "completed"
  const scoped = visible.filter((review) => reviewBucket(user.id, review) === "invited")
  const coming = scoped
    .filter((review) => dueToday(review) && stillOpen(review))
    .sort((a, b) => a.title.localeCompare(b.title))
  const counts = Object.fromEntries(COMPLETION.map((status) => [status.id, scoped.filter((review) => boardColumn(review, feedback) === status.id).length])) as Record<BoardColumn, number>
  const todayCounts = Object.fromEntries(STATUS_ORDER.map((status) => [status, scoped.filter((review) => dueToday(review) && reviewListStatus(review.id, feedback, review.ownerId) === status).length])) as Record<ReviewListStatus, number>
  const stats = STATUS_ORDER.map((status) => ({ label: STATUS_META[status].label, value: todayCounts[status] }))
  const peerReviews = peerReviewIds(user.id, reviews, feedback).length
  const level = levelFor(peerReviews)
  const span = level.next ? level.next.need - level.need : 1
  const into = level.next ? peerReviews - level.need : span
  const activeDays = zone ? reviewDays(user.id, reviews, feedback, zone) : new Map<string, Set<string>>()
  const weekStart = today ? mondayOf(today) : null
  const week = weekStart ? weekDates(weekStart).map((day) => ({ day, count: activeDays.get(day)?.size ?? 0 })) : WEEKDAY.map((label) => ({ day: label, count: 0 }))
  const daysHit = week.filter((item) => item.count > 0).length
  const weekWon = daysHit >= WEEK_GOAL
  const streak = today ? weeklyStreak(activeDays, today) : 0
  const faces = uniquePeople(coming.flatMap((review) => review.reviewers.map((item) => people.get(item.userId))))

  return (
    <div className={pageWrap()}>
        <header className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="text-[32px] font-semibold tracking-tight text-[#222] md:text-[40px]">{greeting(user.name)}</h1>
            <p className="mt-1 text-[14px] text-[#717171]">{workspace.name} · {formatLongDate(new Date())}</p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <Link href={`/people/${user.id}`} className="inline-flex items-center gap-2 rounded-full border border-[#EBEBEB] bg-white py-1 pr-3 pl-1">
              <Avatar user={user} size={32} />
              <span className="text-[14px] font-medium text-[#222]">Level {level.level}</span>
            </Link>
            <SendDesignLink className={cn(buttonVariants({ size: "lg" }))}>
              <Plus />
              Send a design
            </SendDesignLink>
          </div>
        </header>

        {visible.length === 0 ? (
          <section className={cn(card, "mt-6")}>
            <h2 className="text-[16px] font-semibold text-[#222]">Set up this workspace</h2>
            <p className="mt-1 text-[14px] text-[#717171]">Add the projects you design, the people who review them, and the criteria you want checked. Then send a design.</p>
            <div className="mt-4 flex flex-wrap gap-2">
              <Link href="/settings?tab=projects" className="chip">{workspace.projects.length} project{workspace.projects.length === 1 ? "" : "s"}</Link>
              <Link href="/settings?tab=people" className="chip">{Math.max(users.length - 1, 0)} reviewer{users.length - 1 === 1 ? "" : "s"} invited</Link>
              <Link href="/settings?tab=criteria" className="chip">{criteria.filter((item) => item.active).length} active criteria</Link>
            </div>
          </section>
        ) : null}

        <section className={cn(card, "mt-6")}>
          <div className="grid items-start gap-6 md:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)]">
            <div>
              <p className="text-[13px] text-[#717171]">Level {level.level}</p>
              <p className="mt-1 text-[28px] font-semibold tracking-tight text-[#222]">{level.title}</p>
              <p className="mt-1 text-[13px] text-[#717171]">{peerReviews} peer review{peerReviews === 1 ? "" : "s"}</p>
            </div>
            <div className="text-center">
              <p className="text-[13px] text-[#717171]">Weekly streak</p>
              <p className="mt-1 text-[64px] font-semibold leading-none tracking-tight text-[#222] md:text-[80px]">{today === null ? "—" : streak}</p>
              <p className={cn("mx-auto mt-3 inline-flex rounded-full px-3 py-1 text-[13px] font-medium", weekWon ? "bg-[#222] text-white" : "bg-[#F3F3F3] text-[#222]")}>
                {today === null ? "This week" : `${Math.min(daysHit, WEEK_GOAL)} of ${WEEK_GOAL} days this week`}
              </p>
            </div>
            <div className="md:text-right">
              <p className="text-[13px] text-[#717171]">Due today</p>
              <ul className="mt-2 space-y-1">
                {stats.map((stat) => (
                  <li key={stat.label} className="flex items-baseline justify-between gap-6 md:justify-end">
                    <span className="text-[13px] text-[#717171]">{stat.label}</span>
                    <span className="text-[20px] font-semibold tabular-nums text-[#222]">{stat.value}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
          <WeekMarks week={week} today={today} />
          <p className="mt-4 text-center text-[14px] text-[#717171]">{streakLine(streak, daysHit, weekWon, today !== null)}</p>
        </section>

        <div className="mt-4 grid items-stretch gap-4 lg:grid-cols-2">
          <section className={cn(card, "h-full")}>
            <div className="flex items-center justify-between gap-3">
              <h2 className="text-[18px] font-semibold tracking-tight text-[#222]">Upcoming reviews</h2>
              <Link href="/reviews" className="text-[13px] font-medium text-[#222] underline-offset-4 hover:underline">All</Link>
            </div>
            <p className="mt-1 text-[13px] text-[#717171]">Invited reviews due today.</p>
            {faces.length > 0 ? (
              <div className="mt-4 flex items-center">
                {faces.slice(0, 5).map((person) => (
                  <span key={person.id ?? person.name} className="-ml-2 first:ml-0">
                    <Avatar user={person} size={36} link />
                  </span>
                ))}
              </div>
            ) : null}
            {today !== null && coming.length === 0 ? <EmptyState /> : (
            <ul className="mt-2 divide-y divide-[var(--border)]">
              {coming.map((review) => {
                const owner = people.get(review.ownerId)
                const reviewers = review.reviewers.map((item) => people.get(item.userId)).filter((item) => item !== undefined)
                const done = review.reviewers.filter((item) => item.status === "completed").length
                return (
                  <li key={review.id}>
                    <ReviewSummary
                      href={`/reviews/${review.id}`}
                      title={review.title}
                      project={review.project}
                      sent={formatDay(review.startDate)}
                      done={done}
                      total={review.reviewers.length}
                      progress={completionOf(review)}
                      owner={owner?.name || "Unknown"}
                      users={reviewers}
                      status={reviewListStatus(review.id, feedback, review.ownerId)}
                    />
                  </li>
                )
              })}
            </ul>
            )}
          </section>

          <section className={cn(card, "h-full")}>
            <h2 className="text-[18px] font-semibold tracking-tight text-[#222]">Review activity</h2>
            {activities.length === 0 ? (
              <EmptyState />
            ) : (
              <ul className="mt-4 space-y-4">
                {activities.slice(0, 6).map((activity) => {
                  const person = people.get(activity.actorId)
                  const href = activity.reviewId ? `/reviews/${activity.reviewId}` : "/reviews"
                  return (
                    <li key={activity.id} className="flex gap-3">
                      {person ? <Avatar user={person} size={32} link /> : <span className="size-8 shrink-0 rounded-full bg-[#F3F3F3]" />}
                      <span className="min-w-0">
                        <Link href={href} className="text-[14px] leading-5 text-[#222] underline-offset-4 hover:underline">{activity.message}</Link>
                        <span className="mt-0.5 block text-[12px] text-[#717171]">{person?.name} · {timeAgo(activity.createdAt)}</span>
                      </span>
                    </li>
                  )
                })}
              </ul>
            )}
          </section>
        </div>

        <div className="mt-4 grid items-stretch gap-4 lg:grid-cols-2">
          <Link href={`/people/${user.id}`} className={cn(card, "block h-full")}>
            <div className="flex items-end justify-between gap-3">
              <div>
                <p className="text-[13px] text-[#717171]">Level</p>
                <p className="mt-1 text-[28px] font-semibold tracking-tight text-[#222]">Level {level.level}</p>
                <p className="text-[14px] text-[#717171]">{level.title}</p>
              </div>
              <p className="text-[13px] font-medium text-[#222]">{level.next ? `${into} / ${span}` : "Done"}</p>
            </div>
            <div className="mt-4 h-2 overflow-hidden rounded-full bg-[#F3F3F3]">
              <div className="h-full rounded-full bg-[#222]" style={{ width: `${Math.round((into / span) * 100)}%` }} />
            </div>
            <p className="mt-3 text-[13px] text-[#717171]">
              {level.next ? `${Math.max(span - into, 0)} more peer review${span - into === 1 ? "" : "s"} to reach Level ${level.next.level}, ${level.next.title}.` : "Every level is done."}
            </p>
          </Link>
          <section className={cn(card, "h-full")}>
            <h2 className="text-[18px] font-semibold tracking-tight text-[#222]">Completion</h2>
            <p className="mt-1 text-[13px] text-[#717171]">{scoped.length} invited review{scoped.length === 1 ? "" : "s"}. Reviewed after three peer reviews.</p>
            <div className="mt-4 flex h-2 overflow-hidden rounded-full bg-[#F3F3F3]">
              {COMPLETION.map((status) => {
                if (!counts[status.id] || scoped.length === 0) return null
                return <div key={status.id} className={status.dot} style={{ width: `${(counts[status.id] / scoped.length) * 100}%` }} />
              })}
            </div>
            <ul className="mt-4 space-y-2">
              {COMPLETION.map((status) => (
                <li key={status.id} className="flex items-center justify-between text-[13px]">
                  <span className="flex items-center gap-2 text-[#222]">
                    <span className={cn("size-2 rounded-full", status.dot)} />
                    {status.label}
                  </span>
                  <span className="text-[#717171]">{counts[status.id]}</span>
                </li>
              ))}
            </ul>
          </section>
        </div>
    </div>
  )
}

const DAY_MARK = ["M", "T", "W", "T", "F", "S", "S"]

function WeekMarks({ week, today }: { week: { day: string; count: number }[]; today: string | null }) {
  return (
    <div className="mt-8 flex items-end justify-between gap-1 sm:justify-center sm:gap-5">
      {week.map((item, index) => {
        const hit = item.count > 0
        const isToday = today !== null && item.day === today
        const ahead = today !== null && item.day > today
        return (
          <div key={`${item.day}-${index}`} className="flex w-11 flex-col items-center">
            <span className="mb-1 flex h-3 items-end justify-center">
              {isToday && !hit ? <span className="block size-0 border-x-[6px] border-t-[7px] border-x-transparent border-t-[#FF385C]" /> : null}
            </span>
            <span
              className={cn(
                "grid size-11 place-items-center rounded-full",
                hit && "bg-[#FF385C] text-white",
                !hit && isToday && "border-2 border-dashed border-[#FF385C] bg-white",
                !hit && !isToday && ahead && "border border-[#E5E5E5] bg-white",
                !hit && !isToday && !ahead && "bg-[#F3F3F3]",
              )}
              aria-label={`${WEEKDAY[index]}${hit ? ", reviewed" : isToday ? ", today" : ""}`}
            >
              {hit ? <Flame className="size-5 fill-white" /> : null}
            </span>
            <span className={cn("mt-2 text-[12px] font-semibold", isToday ? "text-[#FF385C]" : "text-[#717171]")}>{DAY_MARK[index]}</span>
          </div>
        )
      })}
    </div>
  )
}

function streakLine(streak: number, daysHit: number, weekWon: boolean, ready: boolean) {
  if (!ready) return "A week counts after peer reviews on 4 different days."
  if (weekWon && streak === 1) return "This week is in. Review on 4 days next week to keep it."
  if (weekWon) return `${streak} weeks in a row. This week is already in.`
  const left = WEEK_GOAL - daysHit
  if (streak === 0) return `${daysHit} of ${WEEK_GOAL} days so far. ${left} more ${left === 1 ? "day" : "days"} starts the streak.`
  return `${streak} week${streak === 1 ? "" : "s"} so far. ${left} more ${left === 1 ? "day" : "days"} this week keeps it.`
}

function reviewDays(userId: string, reviews: Review[], feedback: Feedback[], zone: string) {
  const byId = new Map(reviews.map((review) => [review.id, review]))
  const days = new Map<string, Set<string>>()
  for (const item of feedback) {
    if (item.authorId !== userId || item.status === "draft") continue
    const review = byId.get(item.reviewId)
    if (!review || review.ownerId === userId) continue
    const day = dateInTimeZone(zone, new Date(item.createdAt))
    const set = days.get(day) ?? new Set<string>()
    set.add(review.id)
    days.set(day, set)
  }
  return days
}

function mondayOf(iso: string) {
  const date = utcDate(iso)
  const weekday = date.getUTCDay()
  const diff = weekday === 0 ? -6 : 1 - weekday
  date.setUTCDate(date.getUTCDate() + diff)
  return isoOf(date)
}

function shiftIso(iso: string, days: number) {
  const date = utcDate(iso)
  date.setUTCDate(date.getUTCDate() + days)
  return isoOf(date)
}

function weekDates(monday: string) {
  return Array.from({ length: 7 }, (_, index) => shiftIso(monday, index))
}

function daysInWeek(days: Map<string, Set<string>>, monday: string) {
  return weekDates(monday).filter((day) => (days.get(day)?.size ?? 0) > 0).length
}

function weeklyStreak(days: Map<string, Set<string>>, today: string) {
  let cursor = mondayOf(today)
  if (daysInWeek(days, cursor) < WEEK_GOAL) cursor = shiftIso(cursor, -7)
  let count = 0
  while (daysInWeek(days, cursor) >= WEEK_GOAL && count < 104) {
    count += 1
    cursor = shiftIso(cursor, -7)
  }
  return count
}

function utcDate(iso: string) {
  const [year, month, day] = iso.split("-").map(Number)
  return new Date(Date.UTC(year, month - 1, day))
}

function isoOf(date: Date) {
  const year = date.getUTCFullYear()
  const month = String(date.getUTCMonth() + 1).padStart(2, "0")
  const day = String(date.getUTCDate()).padStart(2, "0")
  return `${year}-${month}-${day}`
}

function uniquePeople(people: (User | undefined)[]) {
  const seen = new Set<string>()
  const list: User[] = []
  for (const person of people) {
    if (!person || seen.has(person.id)) continue
    seen.add(person.id)
    list.push(person)
  }
  return list
}
