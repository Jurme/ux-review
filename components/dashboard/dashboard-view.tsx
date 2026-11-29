"use client"

import Link from "next/link"
import { useEffect, useState } from "react"
import { SendDesignLink } from "@/components/reviews/create-review"
import { Plus } from "lucide-react"
import { Avatar, pageWrap } from "@/components/common"
import { LEVELS, levelFor, peerReviewIds } from "@/lib/progress"
import { ReviewSummary } from "@/components/reviews/review-summary"
import { buttonVariants } from "@/components/ui/button"
import { canSeeReview, completionOf, reviewBucket, reviewListStatus, type ReviewListStatus } from "@/lib/domain"
import { dateInTimeZone, formatDay, formatLongDate, greeting, timeAgo } from "@/lib/format"
import { useWorkspace } from "@/lib/store"
import { cn } from "@/lib/utils"
import type { Feedback, Review } from "@/lib/types"

const STATUS_ORDER: ReviewListStatus[] = ["pending", "in_progress", "completed"]
const STATUS_META: Record<ReviewListStatus, { label: string; dot: string }> = {
  pending: { label: "Pending review", dot: "bg-[#2B7FFF]" },
  in_progress: { label: "In progress", dot: "bg-[#E08A00]" },
  completed: { label: "Completed", dot: "bg-[#008A5B]" },
}

const card = "rounded-[28px] bg-white p-5 shadow-[0_10px_30px_rgba(17,17,17,0.05)]"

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
  const counts = Object.fromEntries(STATUS_ORDER.map((status) => [status, scoped.filter((review) => reviewListStatus(review.id, feedback, review.ownerId) === status).length])) as Record<ReviewListStatus, number>
  const todayCounts = Object.fromEntries(STATUS_ORDER.map((status) => [status, scoped.filter((review) => dueToday(review) && reviewListStatus(review.id, feedback, review.ownerId) === status).length])) as Record<ReviewListStatus, number>
  const stats = STATUS_ORDER.map((status) => ({ label: STATUS_META[status].label, value: todayCounts[status] }))
  const peerReviews = peerReviewIds(user.id, reviews, feedback).length
  const level = levelFor(peerReviews)
  const span = level.next ? level.next.need - level.need : 1
  const into = level.next ? peerReviews - level.need : span
  const days = now !== null && zone ? recentDays(zone, now) : []
  const activeDays = zone ? reviewDays(user.id, reviews, feedback, zone) : new Map<string, Set<string>>()
  const week = days.map((day) => activeDays.get(day)?.size ?? 0)
  const weekTotal = week.reduce((sum, count) => sum + count, 0)
  const streak = now !== null && zone ? streakOf(activeDays, zone, now) : 0

  return (
    <div className="min-h-full bg-[var(--canvas)]">
      <div className={pageWrap()}>
        <header className="flex flex-wrap items-start justify-between gap-6">
          <div className="min-w-0">
            <h1 className="max-w-[11ch] text-[40px] font-semibold leading-[1.02] tracking-tight text-[#222] md:text-[52px]">{greeting(user.name)}</h1>
            <p className="mt-3 text-[14px] text-[#717171]">{workspace.name} · {formatLongDate(new Date())}</p>
            <SendDesignLink className={cn(buttonVariants({ size: "lg" }), "mt-5")}>
              <Plus />
              Send a design
            </SendDesignLink>
          </div>
          <Link href={`/people/${user.id}`} className={cn(card, "flex items-center gap-4 transition duration-150 hover:-translate-y-0.5")}>
            <span className="min-w-0">
              <span className="block truncate text-[22px] font-semibold tracking-tight text-[#222]">{user.name}</span>
              <span className="mt-0.5 block truncate text-[13px] text-[#717171]">{user.email}</span>
              <span className="mt-3 flex flex-wrap gap-2">
                <span className="rounded-full bg-[#F3F4F6] px-2.5 py-1 text-[12px] font-semibold text-[#222]">Level {level.level}</span>
                <span className="rounded-full bg-[#F3F4F6] px-2.5 py-1 text-[12px] font-medium text-[#717171]">{level.title}</span>
              </span>
            </span>
            <Avatar user={user} size={84} />
          </Link>
        </header>

        {visible.length === 0 ? (
          <section className={cn(card, "mt-8")}>
            <h2 className="text-[16px] font-semibold text-[#222]">Set up this workspace</h2>
            <p className="mt-1 text-[14px] text-[#717171]">
              Add the projects you design, the people who review them, and the criteria you want checked. Then send a design.
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              <Link href="/settings?tab=projects" className="chip">{workspace.projects.length} project{workspace.projects.length === 1 ? "" : "s"}</Link>
              <Link href="/settings?tab=people" className="chip">{Math.max(users.length - 1, 0)} reviewer{users.length - 1 === 1 ? "" : "s"} invited</Link>
              <Link href="/settings?tab=criteria" className="chip">{criteria.filter((item) => item.active).length} active criteria</Link>
            </div>
          </section>
        ) : null}

        <div className="mt-8 grid items-stretch gap-4 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)]">
          <Link href={`/people/${user.id}`} className="flex min-h-[300px] flex-col justify-between rounded-[28px] bg-[#141414] p-6 text-white shadow-[0_16px_40px_rgba(17,17,17,0.16)] transition duration-150 hover:-translate-y-0.5">
            <span className="flex items-start justify-between gap-4">
              <span>
                <span className="block text-[13px] font-medium text-white/60">Your level</span>
                <span className="mt-2 block text-[72px] font-semibold leading-none tracking-tight">{level.level}</span>
                <span className="mt-2 block text-[18px] font-medium">{level.title}</span>
              </span>
              <Avatar user={user} size={92} />
            </span>
            <span>
              <LevelDots filled={into} total={span} />
              <span className="mt-3 block text-[14px] leading-6 text-white/70">
                {level.next
                  ? `${Math.max(span - into, 0)} more peer review${span - into === 1 ? "" : "s"} to reach Level ${level.next.level}, ${level.next.title}.`
                  : "Every level is done. Keep the week going."}
              </span>
              <span className="mt-1 block text-[12px] text-white/45">{peerReviews} peer review{peerReviews === 1 ? "" : "s"} so far · {LEVELS.length} levels</span>
            </span>
          </Link>

          <div className="grid gap-4">
            <section className={card}>
              <p className="text-[13px] font-medium text-[#717171]">Due today</p>
              <div className="mt-4 grid grid-cols-3 gap-3">
                {stats.map((stat) => (
                  <div key={stat.label}>
                    <p className="text-[12px] text-[#717171]">{stat.label}</p>
                    <p className="mt-2 text-[32px] font-semibold leading-none tracking-tight text-[#222]">{stat.value}</p>
                  </div>
                ))}
              </div>
            </section>
            <section className={card}>
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-[13px] font-medium text-[#717171]">This week</p>
                  <p className="mt-1 text-[32px] font-semibold leading-none tracking-tight text-[#222]">{now === null ? "—" : weekTotal}</p>
                  <p className="mt-1 text-[13px] text-[#717171]">peer reviews</p>
                </div>
                <div className="rounded-2xl bg-[#141414] px-4 py-3 text-right text-white">
                  <p className="text-[28px] font-semibold leading-none">{now === null ? "—" : streak}</p>
                  <p className="mt-1 text-[12px] text-white/65">day streak</p>
                </div>
              </div>
              <div className="mt-5 flex items-end justify-between gap-2">
                {(days.length > 0 ? days : Array.from({ length: 7 }, () => "")).map((day, index) => (
                  <WeekColumn key={day || index} count={week[index] ?? 0} label={day ? dayLabel(day) : ""} />
                ))}
              </div>
              <p className="mt-3 text-[13px] text-[#717171]">
                {streak > 0 ? `${streak} day${streak === 1 ? "" : "s"} in a row. One review keeps it.` : "Finish a peer review today to start a streak."}
              </p>
            </section>
          </div>
        </div>

        <div className="mt-4 grid items-start gap-4 lg:grid-cols-[minmax(0,1.4fr)_minmax(280px,0.8fr)]">
          <section className={card}>
            <div className="flex items-baseline justify-between gap-3">
              <h2 className="text-[18px] font-semibold tracking-tight text-[#222]">Upcoming reviews</h2>
              <Link href="/reviews" className="text-[13px] font-medium text-[#222] underline-offset-4 transition-colors hover:text-[#FF385C] hover:underline">
                All reviews
              </Link>
            </div>
            <p className="mt-1 text-[13px] text-[#717171]">Reviews you were invited to that are due today.</p>
            <ul className="mt-1 divide-y divide-[var(--border)]">
              {today !== null && coming.length === 0 ? (
                <ClearToday />
              ) : (
                coming.map((review) => {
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
                })
              )}
            </ul>
          </section>

          <div className="grid gap-4">
            <section className={card}>
              <h2 className="text-[18px] font-semibold tracking-tight text-[#222]">Review activity</h2>
              {activities.length === 0 ? (
                <p className="mt-4 text-[14px] text-[#717171]">Nothing has happened yet.</p>
              ) : (
                <ul className="mt-4 space-y-4">
                  {activities.slice(0, 6).map((activity) => {
                    const person = people.get(activity.actorId)
                    const href = activity.reviewId ? `/reviews/${activity.reviewId}` : "/reviews"
                    return (
                      <li key={activity.id} className="flex gap-3">
                        {person ? <Avatar user={person} size={32} link /> : <span className="size-8 shrink-0 rounded-full bg-[#F3F4F6]" />}
                        <span className="min-w-0">
                          <Link href={href} className="text-[14px] leading-5 text-[#222] underline-offset-4 transition-colors hover:text-[#FF385C] hover:underline">
                            {activity.message}
                          </Link>
                          <span className="mt-0.5 block text-[12px] text-[#717171]">
                            {person?.name} · {timeAgo(activity.createdAt)}
                          </span>
                        </span>
                      </li>
                    )
                  })}
                </ul>
              )}
            </section>
            <section className={card}>
              <h2 className="text-[18px] font-semibold tracking-tight text-[#222]">Completion</h2>
              <p className="mt-1 text-[13px] text-[#717171]">
                {scoped.length} invited review{scoped.length === 1 ? "" : "s"}. Pending until someone responds. In progress after the first response. Completed after three.
              </p>
              <div className="mt-4 flex h-2 overflow-hidden rounded-full bg-[#F3F4F6]">
                {STATUS_ORDER.map((status) => {
                  if (!counts[status] || scoped.length === 0) return null
                  return (
                    <div
                      key={status}
                      className={STATUS_META[status].dot}
                      style={{ width: `${(counts[status] / scoped.length) * 100}%` }}
                    />
                  )
                })}
              </div>
              <ul className="mt-4 space-y-2">
                {STATUS_ORDER.map((status) => (
                  <li key={status} className="flex items-center justify-between text-[13px]">
                    <span className="flex items-center gap-2 text-[#222]">
                      <span className={cn("size-2 rounded-full", STATUS_META[status].dot)} />
                      {STATUS_META[status].label}
                    </span>
                    <span className="text-[#717171]">{counts[status]}</span>
                  </li>
                ))}
              </ul>
            </section>
          </div>
        </div>
      </div>
    </div>
  )
}

function LevelDots({ filled, total }: { filled: number; total: number }) {
  const count = Math.min(Math.max(total, 1), 18)
  const on = Math.round((Math.min(filled, total) / Math.max(total, 1)) * count)
  return (
    <span className="flex flex-wrap gap-1.5" aria-hidden>
      {Array.from({ length: count }, (_, index) => (
        <span key={index} className={cn("size-2 rounded-full", index < on ? "bg-[#FF385C]" : "bg-white/25")} />
      ))}
    </span>
  )
}

function WeekColumn({ count, label }: { count: number; label: string }) {
  const dots = Math.max(count, 1)
  const shown = Math.min(dots, 6)
  return (
    <div className="flex min-w-0 flex-1 flex-col items-center gap-2">
      <div className="flex h-[72px] flex-col-reverse justify-start gap-1">
        {Array.from({ length: shown }, (_, index) => (
          <span key={index} className={cn("size-2 rounded-full", count === 0 ? "bg-[#E6E6E6]" : "bg-[#FF385C]")} />
        ))}
      </div>
      <span className="text-[11px] text-[#717171]">{label}</span>
    </div>
  )
}

function ClearToday() {
  return (
    <li className="flex items-center gap-4 py-8">
      <style>{`
        .clear-day { position: relative; display: grid; width: 36px; height: 36px; flex-shrink: 0; place-items: center; }
        .clear-day-dot { width: 8px; height: 8px; border-radius: 999px; background: #f3c3cd; }
        .clear-day-ring { position: absolute; inset: 6px; border-radius: 999px; border: 1px solid #f0d5db; animation: day-breathe 2.8s ease-out infinite; }
        @keyframes day-breathe { 0% { transform: scale(0.7); opacity: 0.75; } 75% { transform: scale(1.45); opacity: 0; } 100% { opacity: 0; } }
        @media (prefers-reduced-motion: reduce) { .clear-day-ring { animation: none; opacity: 0.7; } }
        :root[data-theme="dark"] .clear-day-dot { background: #8a4d5a; }
        :root[data-theme="dark"] .clear-day-ring { border-color: #5c3a42; }
      `}</style>
      <span className="clear-day" aria-hidden>
        <span className="clear-day-ring" />
        <span className="clear-day-dot" />
      </span>
      <span>
        <span className="block text-[15px] font-medium text-[#222]">No reviews waiting today</span>
        <span className="mt-0.5 block text-[13px] text-[#717171]">The day is clear. Anything due today will show up here.</span>
      </span>
    </li>
  )
}

function recentDays(zone: string, now: number) {
  const days: string[] = []
  for (let offset = 6; offset >= 0; offset -= 1) days.push(dateInTimeZone(zone, new Date(now - offset * 24 * 60 * 60 * 1000)))
  return days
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

function streakOf(days: Map<string, Set<string>>, zone: string, now: number) {
  const today = dateInTimeZone(zone, new Date(now))
  let cursor = days.has(today) ? now : now - 24 * 60 * 60 * 1000
  if (!days.has(dateInTimeZone(zone, new Date(cursor)))) return 0
  let count = 0
  for (let step = 0; step < 60; step += 1) {
    if (!days.has(dateInTimeZone(zone, new Date(cursor)))) break
    count += 1
    cursor -= 24 * 60 * 60 * 1000
  }
  return count
}

function dayLabel(iso: string) {
  return new Date(`${iso}T12:00:00`).toLocaleDateString("en", { weekday: "narrow" })
}
