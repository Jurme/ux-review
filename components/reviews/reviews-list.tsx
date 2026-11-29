"use client"

import { SendDesignLink } from "@/components/reviews/create-review"
import { ReviewBoard } from "@/components/reviews/review-board"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { useEffect, useMemo, useState } from "react"
import { ChevronLeft, ChevronRight, Plus } from "lucide-react"
import { AvatarStack, NativeSelect, PageHeader, pageWrap } from "@/components/common"
import { buttonVariants } from "@/components/ui/button"
import { canSeeReview, completionOf, reviewBucket, reviewListStatus, type ReviewListStatus } from "@/lib/domain"
import { addDaysISO, dateInTimeZone, formatDay, formatWeekday, parseISODate } from "@/lib/format"
import { tap } from "@/lib/presentation"
import { boardColumn } from "@/lib/progress"
import { sweepBoard, useWorkspace } from "@/lib/store"
import { cn } from "@/lib/utils"
import type { Feedback, Review, User } from "@/lib/types"

const LIST_STATUS: Record<ReviewListStatus, { label: string; chip: string; dot: string }> = {
  pending: { label: "Pending review", chip: "bg-[#E8F1FB] text-[#1F4E8C]", dot: "bg-[#2B7FFF]" },
  in_progress: { label: "In progress", chip: "bg-[#FFF1D6] text-[#8A5A00]", dot: "bg-[#E08A00]" },
  completed: { label: "Completed", chip: "bg-[#DCF5EA] text-[#046B48]", dot: "bg-[#008A5B]" },
}

export function ReviewsList() {
  const { user, users, reviews, feedback, workspace } = useWorkspace()
  const [listStatus, setListStatus] = useState<ReviewListStatus | "all">("all")
  const [project, setProject] = useState("all")
  const [bucket, setBucket] = useState<"all" | "invited" | "sent">("all")
  const [day, setDay] = useState<string | null>(null)
  const [today, setToday] = useState<string | null>(null)
  const [allDays, setAllDays] = useState(false)
  const [view, setView] = useState<"list" | "board">("board")
  const zone = workspace?.timezone
  useEffect(() => {
    void sweepBoard()
  }, [])
  useEffect(() => {
    if (!zone) return
    const id = window.setTimeout(() => {
      const current = dateInTimeZone(zone)
      setToday(current)
      setDay((value) => value ?? current)
    }, 0)
    return () => window.clearTimeout(id)
  }, [zone])
  const people = useMemo(() => new Map(users.map((person) => [person.id, person])), [users])
  if (!user || !workspace) return null

  const projects = [...workspace.projects].sort((a, b) => a.localeCompare(b))
  const showingToday = !allDays && today !== null && day === today
  const waitingForDay = !allDays && day === null
  const filtered = reviews
    .filter((review) => canSeeReview(user, review))
    .filter((review) => review.lifecycle !== "archived" && review.lifecycle !== "draft")
    .filter((review) => (listStatus === "all" ? true : reviewListStatus(review.id, feedback, review.ownerId) === listStatus))
    .filter((review) => (project === "all" ? true : review.project === project))
    .filter((review) => view === "board" || allDays || (day !== null && review.deadline === day))
    .sort((a, b) => a.deadline.localeCompare(b.deadline) || a.title.localeCompare(b.title))

  const shown = filtered.filter((review) => bucket === "all" || reviewBucket(user.id, review) === bucket)
  const narrowed = Boolean(project !== "all" || listStatus !== "all" || bucket !== "all" || !allDays)
  const dayLabel = !day || !today || day === today ? (day ? `Today, ${formatDay(day)}` : "Today") : formatWeekday(parseISODate(day))

  return (
    <div className={pageWrap()}>
      <PageHeader
        eyebrow="Workspace"
        title="All reviews"
        description="The board is the default. Switch to the list for one day at a time, and filter by review type, project, and status."
      />

      <div className="mt-6 flex flex-wrap items-center gap-2">
          <Filter
            label="Type"
            value={bucket}
            onChange={(value) => setBucket(value as "all" | "invited" | "sent")}
            options={[
              { value: "invited", label: "Invited to review" },
              { value: "sent", label: "Sent for review" },
            ]}
          />
          <Filter label="Project" value={project} onChange={setProject} options={projects.map((item) => ({ value: item, label: item }))} />
          <Filter
            label="Status"
            value={listStatus}
            onChange={(value) => setListStatus(value as ReviewListStatus | "all")}
            options={(Object.keys(LIST_STATUS) as ReviewListStatus[]).map((item) => ({ value: item, label: LIST_STATUS[item].label }))}
          />
          <div className="ml-auto flex items-center gap-2">
            <div className="flex rounded-full bg-[#F7F7F7] p-1">
              {(["board", "list"] as const).map((item) => (
                <button
                  key={item}
                  type="button"
                  className={cn("h-8 rounded-full px-3 text-[13px] font-medium capitalize", view === item ? "bg-white text-[#222] shadow-[0_1px_2px_rgba(0,0,0,0.06)]" : "text-[#717171]", tap)}
                  onClick={() => setView(item)}
                >
                  {item === "list" ? "List" : "Board"}
                </button>
              ))}
            </div>
            <SendDesignLink className={cn(buttonVariants({ size: "lg" }), "h-10")}>
              <Plus />
              Send a design
            </SendDesignLink>
          </div>
      </div>
      {view === "list" ? (
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <button
            type="button"
            className={cn(buttonVariants({ variant: "outline" }), "h-10 rounded-xl", showingToday && "border-[#222]")}
            onClick={() => {
              const current = dateInTimeZone(workspace.timezone)
              setAllDays(false)
              setToday(current)
              setDay(current)
            }}
          >
            Today
          </button>
          <button
            type="button"
            className={cn(buttonVariants({ variant: "outline", size: "icon" }), "rounded-xl")}
            onClick={() => {
              setAllDays(false)
              setDay((current) => addDaysISO(current ?? dateInTimeZone(workspace.timezone), -1))
            }}
            aria-label="Previous day"
          >
            <ChevronLeft />
          </button>
          <button
            type="button"
            className={cn(buttonVariants({ variant: "outline", size: "icon" }), "rounded-xl")}
            onClick={() => {
              setAllDays(false)
              setDay((current) => addDaysISO(current ?? dateInTimeZone(workspace.timezone), 1))
            }}
            aria-label="Next day"
          >
            <ChevronRight />
          </button>
          <button
            type="button"
            className={cn("h-10 rounded-xl px-3 text-[13px] font-medium transition-colors duration-150", tap, allDays ? "bg-[#222] text-white hover:bg-black" : "text-[#717171] hover:bg-[#F7F7F7] hover:text-[#222]")}
            onClick={() => setAllDays(true)}
          >
            All days
          </button>
          <span className="px-1 text-[14px] font-medium">{allDays ? "All days" : dayLabel}</span>
        </div>
      ) : null}

      {view === "board" ? (
        <ReviewBoard
          reviews={shown.filter((review) => review.lifecycle !== "draft" && review.lifecycle !== "archived").filter((review) => {
            if (listStatus === "all") return true
            const column = boardColumn(review, feedback)
            if (listStatus === "pending") return column === "pending"
            if (listStatus === "in_progress") return column === "in_progress"
            return column === "reviewed" || column === "resolved"
          })}
          feedback={feedback}
          people={people}
          userId={user.id}
        />
      ) : (
      <ReviewGroup
        reviews={shown}
        people={people}
        feedback={feedback}
        empty={waitingForDay ? "" : listEmpty(bucket, narrowed, showingToday, allDays)}
      />
      )}
    </div>
  )
}

function ReviewGroup({
  reviews,
  people,
  feedback,
  empty,
}: {
  reviews: Review[]
  people: Map<string, User>
  feedback: Feedback[]
  empty: string
}) {
  const router = useRouter()
  return (
    <section className="mt-4">
      {reviews.length === 0 ? (
        <p className="mt-4 text-[14px] text-[#717171]">{empty}</p>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-[#EBEBEB] bg-white">
          <table className="w-full min-w-[860px] border-collapse text-left text-[13px]">
            <thead className="bg-[#F7F7F7] text-[12px] text-[#717171]">
              <tr>
                <th className="px-4 py-2.5 font-medium">Design</th>
                <th className="px-3 py-2.5 font-medium">Project</th>
                <th className="px-3 py-2.5 font-medium">Sent</th>
                <th className="px-3 py-2.5 font-medium">Due</th>
                <th className="px-3 py-2.5 font-medium">Status</th>
                <th className="px-3 py-2.5 font-medium">Progress</th>
                <th className="px-3 py-2.5 font-medium">Requested by</th>
                <th className="px-4 py-2.5 font-medium">Reviewers</th>
              </tr>
            </thead>
            <tbody>
              {reviews.map((review) => {
                const owner = people.get(review.ownerId)
                const reviewers = review.reviewers.map((item) => people.get(item.userId)).filter((item) => item !== undefined)
                const done = review.reviewers.filter((item) => item.status === "completed").length
                const progress = completionOf(review)
                const status = reviewListStatus(review.id, feedback, review.ownerId)
                const meta = LIST_STATUS[status]
                return (
                  <tr
                    key={review.id}
                    className="cursor-pointer border-t border-[#EBEBEB] transition-colors duration-150 hover:bg-[var(--hover)]"
                    onClick={() => router.push(`/reviews/${review.id}`)}
                  >
                    <td className="px-4 py-2.5">
                      <Link href={`/reviews/${review.id}`} className="font-medium text-[#222]" onClick={(event) => event.stopPropagation()}>
                        {review.title}
                      </Link>
                    </td>
                    <td className="px-3 py-2.5 text-[#717171]">{review.project || "—"}</td>
                    <td className="px-3 py-2.5 whitespace-nowrap text-[#717171]">{formatDay(review.startDate)}</td>
                    <td className="px-3 py-2.5 whitespace-nowrap text-[#222]">{formatDay(review.deadline)}</td>
                    <td className="px-3 py-2.5 whitespace-nowrap">
                      <span className={cn("inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-medium", meta.chip)}>
                        <span className={cn("size-1.5 rounded-full", meta.dot)} />
                        {review.resolvedAt || review.lifecycle === "completed" ? "Resolved" : meta.label}
                      </span>
                    </td>
                    <td className="px-3 py-2.5">
                      <span className="flex items-center gap-2">
                        <span className="review-track block h-1 w-16 overflow-hidden rounded-full" role="meter" aria-valuenow={progress} aria-valuemin={0} aria-valuemax={100} aria-label={`${progress}% complete`}>
                          <span className="review-fill block h-full rounded-full" style={{ width: `${progress}%` }} />
                        </span>
                        <span className="text-[12px] text-[#717171] tabular-nums">{review.reviewers.length === 0 ? "—" : `${done}/${review.reviewers.length}`}</span>
                        <span className="w-8 text-[12px] font-medium text-[#222] tabular-nums">{progress}%</span>
                      </span>
                    </td>
                    <td className="px-3 py-2.5 text-[#222]">{owner?.name || "Unknown"}</td>
                    <td className="px-4 py-2.5">
                      <AvatarStack users={reviewers} size={22} link />
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}
    </section>
  )
}

function listEmpty(bucket: "all" | "invited" | "sent", narrowed: boolean, showingToday: boolean, allDays: boolean) {
  if (bucket === "sent") {
    if (showingToday) return "Nothing you sent is due today."
    if (!allDays) return "Nothing you sent is due on this day."
    if (narrowed) return "None of the reviews you sent match these filters."
    return "You have not sent a design yet."
  }
  if (bucket === "invited") {
    if (showingToday) return "Nobody invited you to a review due today."
    if (!allDays) return "Nobody invited you to a review due on this day."
    if (narrowed) return "No invitation matches these filters."
    return "Nobody has invited you to a review yet."
  }
  if (showingToday) return "Nothing is due today."
  if (!allDays) return "Nothing is due on this day."
  if (narrowed) return "No review matches these filters."
  return "No reviews yet."
}

function Filter({
  label,
  value,
  onChange,
  options,
}: {
  label: string
  value: string
  onChange: (value: string) => void
  options: { value: string; label: string }[]
}) {
  return (
    <NativeSelect compact prefix={label} aria-label={label} value={value} onChange={(event) => onChange(event.target.value)}>
      <option value="all">All</option>
      {options.map((option) => (
        <option key={option.value} value={option.value}>{option.label}</option>
      ))}
    </NativeSelect>
  )
}

