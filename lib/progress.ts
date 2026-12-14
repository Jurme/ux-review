import { reviewListStatus } from "@/lib/domain"
import { dateInTimeZone, timeInTimeZone } from "@/lib/format"
import type { Feedback, Review, User } from "@/lib/types"

export const LEVELS = [
  { level: 1, need: 0, title: "New" },
  { level: 2, need: 10, title: "Starter" },
  { level: 3, need: 25, title: "Contributor" },
  { level: 4, need: 50, title: "Reviewer" },
  { level: 5, need: 80, title: "Critic" },
  { level: 6, need: 120, title: "Mentor" },
  { level: 7, need: 170, title: "Guide" },
  { level: 8, need: 230, title: "Editor" },
  { level: 9, need: 300, title: "Director" },
  { level: 10, need: 400, title: "Master" },
] as const

const DAY = 24 * 60 * 60 * 1000
export const RESOLVE_ARCHIVE_DAYS = 5
export const PENDING_REMIND_MS = 48 * 60 * 60 * 1000

export type BoardColumn = "pending" | "in_progress" | "reviewed" | "resolved"

export function peerReviewIds(userId: string, reviews: Review[], feedback: Feedback[], sinceMs?: number) {
  const byId = new Map(reviews.map((review) => [review.id, review]))
  const ids = new Set<string>()
  for (const item of feedback) {
    if (item.authorId !== userId || item.status === "draft") continue
    if (sinceMs !== undefined && Date.parse(item.createdAt) < sinceMs) continue
    const review = byId.get(item.reviewId)
    if (!review || review.ownerId === userId) continue
    ids.add(review.id)
  }
  return [...ids]
}

export function levelFor(count: number) {
  let current: (typeof LEVELS)[number] = LEVELS[0]
  for (const step of LEVELS) {
    if (count >= step.need) current = step
  }
  const next = LEVELS.find((step) => step.level === current.level + 1) ?? null
  return { ...current, next, count }
}

export function peerCount(review: Review, feedback: Feedback[]) {
  return new Set(
    feedback
      .filter((item) => item.reviewId === review.id && item.status !== "draft" && item.authorId !== review.ownerId)
      .map((item) => item.authorId),
  ).size
}

export function boardColumn(review: Review, feedback: Feedback[]): BoardColumn | null {
  if (review.lifecycle === "draft" || review.lifecycle === "archived") return null
  if (review.resolvedAt || review.lifecycle === "completed") return "resolved"
  const status = reviewListStatus(review.id, feedback, review.ownerId)
  if (status === "completed") return "reviewed"
  if (status === "in_progress") return "in_progress"
  return "pending"
}

export function reviewAge(iso: string, now = Date.now()) {
  const minutes = Math.floor(Math.max(0, now - Date.parse(iso)) / 60_000)
  if (minutes < 1) return "Just now"
  if (minutes < 60) return minutes === 1 ? "1 min ago" : `${minutes} min ago`
  const hours = Math.floor(minutes / 60)
  if (hours < 24) return `${hours}h`
  const days = Math.floor(hours / 24)
  return days === 1 ? "1 day" : `${days} days`
}

export function archiveWarning(resolvedAt: string | undefined, now = Date.now()) {
  if (!resolvedAt) return null
  const left = Date.parse(resolvedAt) + RESOLVE_ARCHIVE_DAYS * DAY - now
  if (left <= 0) return "Archiving"
  const days = Math.ceil(left / DAY)
  if (days > 2) return null
  if (days <= 1) return "Archives tomorrow"
  return "Archives in 2 days"
}

export function weekStart(now = Date.now(), timeZone = "Asia/Thimphu") {
  const today = dateInTimeZone(timeZone, new Date(now))
  return zonedMidnight(timeZone, mondayISO(today))
}

function mondayISO(iso: string) {
  const [year, month, day] = iso.split("-").map(Number)
  const date = new Date(Date.UTC(year || 1970, (month || 1) - 1, day || 1))
  const weekday = date.getUTCDay()
  date.setUTCDate(date.getUTCDate() + (weekday === 0 ? -6 : 1 - weekday))
  const y = date.getUTCFullYear()
  const m = String(date.getUTCMonth() + 1).padStart(2, "0")
  const d = String(date.getUTCDate()).padStart(2, "0")
  return `${y}-${m}-${d}`
}

function zoneOffsetMs(timeZone: string, utcMs: number) {
  const date = dateInTimeZone(timeZone, new Date(utcMs))
  const time = timeInTimeZone(timeZone, new Date(utcMs))
  const [year, month, day] = date.split("-").map(Number)
  const [hour, minute] = time.split(":").map(Number)
  return Date.UTC(year || 1970, (month || 1) - 1, day || 1, hour || 0, minute || 0) - utcMs
}

function zonedMidnight(timeZone: string, iso: string) {
  const [year, month, day] = iso.split("-").map(Number)
  let utc = Date.UTC(year || 1970, (month || 1) - 1, day || 1)
  for (let pass = 0; pass < 3; pass += 1) {
    const next = Date.UTC(year || 1970, (month || 1) - 1, day || 1) - zoneOffsetMs(timeZone, utc)
    if (next === utc) break
    utc = next
  }
  return utc
}

export function rankPeople(users: User[], reviews: Review[], feedback: Feedback[], now: number, scope: "week" | "overall" = "week", timeZone = "Asia/Thimphu") {
  const since = weekStart(now, timeZone)
  return users
    .filter((person) => person.accountStatus === "active")
    .map((person) => ({
      person,
      week: peerReviewIds(person.id, reviews, feedback, since).length,
      total: peerReviewIds(person.id, reviews, feedback).length,
    }))
    .sort((a, b) => {
      const primary = scope === "overall" ? b.total - a.total : b.week - a.week
      const secondary = scope === "overall" ? b.week - a.week : b.total - a.total
      return primary || secondary || a.person.name.localeCompare(b.person.name)
    })
}
