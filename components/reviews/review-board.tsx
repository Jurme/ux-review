"use client"

import Link from "next/link"
import { useEffect, useState } from "react"
import { toast } from "sonner"
import { AvatarStack } from "@/components/common"
import { archiveWarning, boardColumn, peerCount, reviewAge, type BoardColumn } from "@/lib/progress"
import { setResolved } from "@/lib/store"
import { cn } from "@/lib/utils"
import { tap } from "@/lib/presentation"
import type { Feedback, Review, User } from "@/lib/types"


const COLUMNS: { id: BoardColumn; label: string; hint: string }[] = [
  { id: "pending", label: "Pending", hint: "Waiting for the first review" },
  { id: "in_progress", label: "In progress", hint: "A peer review has started" },
  { id: "reviewed", label: "Reviewed", hint: "Three peer reviews are in" },
  { id: "resolved", label: "Resolved", hint: "The author resolves a completed review" },
]

export function ReviewBoard({
  reviews,
  feedback,
  people,
  userId,
}: {
  reviews: Review[]
  feedback: Feedback[]
  people: Map<string, User>
  userId: string
}) {
  const [dragging, setDragging] = useState<string | null>(null)
  const [over, setOver] = useState<BoardColumn | null>(null)
  const [now, setNow] = useState(() => Date.now())

  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 30_000)
    return () => window.clearInterval(timer)
  }, [])

  const grouped = Object.fromEntries(COLUMNS.map((column) => [column.id, [] as Review[]])) as Record<BoardColumn, Review[]>
  for (const review of reviews) {
    const column = boardColumn(review, feedback)
    if (column) grouped[column].push(review)
  }

  async function drop(column: BoardColumn) {
    const id = dragging
    setDragging(null)
    setOver(null)
    if (!id) return
    const review = reviews.find((item) => item.id === id)
    if (!review) return
    const current = boardColumn(review, feedback)
    if (!current || current === column) return
    if (review.ownerId !== userId) {
      toast.error("Only the author can resolve this review.")
      return
    }
    if (column === "resolved" && current !== "reviewed") {
      toast.error("Resolve a review after three peer reviews are in.")
      return
    }
    if (column !== "resolved" && current !== "resolved") return
    const result = await setResolved(review.id, column === "resolved")
    if (result.message) {
      if (result.ok) toast.success(result.message)
      else toast.error(result.message)
    }
  }

  return (
    <div className="mt-4 grid min-h-0 flex-1 gap-3 sm:grid-cols-2 md:auto-rows-fr xl:grid-cols-4">
      {COLUMNS.map((column) => (
        <section
          key={column.id}
          className={cn("flex min-w-0 flex-col rounded-2xl bg-[#F7F7F7] p-3 md:min-h-0 md:overflow-hidden", over === column.id && dragging && "ring-2 ring-[#222]")}
          onDragOver={(event) => {
            if (!dragging) return
            const review = reviews.find((item) => item.id === dragging)
            if (!review || review.ownerId !== userId) return
            const current = boardColumn(review, feedback)
            if (column.id === "resolved" && current !== "reviewed") return
            if (column.id !== "resolved" && current !== "resolved") return
            event.preventDefault()
            setOver(column.id)
          }}
          onDragLeave={() => setOver((value) => (value === column.id ? null : value))}
          onDrop={(event) => {
            event.preventDefault()
            void drop(column.id)
          }}
        >
          <header className="shrink-0 px-1">
            <div className="flex items-baseline justify-between">
              <h2 className="text-[14px] font-semibold">{column.label}</h2>
              <span className="text-[12px] text-[#717171]">{grouped[column.id].length}</span>
            </div>
            <p className="mt-0.5 text-[12px] text-[#717171]">{column.hint}</p>
          </header>
          <ul className="board-scroll mt-3 space-y-2 md:min-h-0 md:flex-1 md:overflow-y-auto md:overscroll-contain">
            {grouped[column.id].map((review) => {
              const reviewers = review.reviewers
                .map((item) => people.get(item.userId))
                .filter((item): item is User => item !== undefined && item.id !== review.ownerId)
              const count = peerCount(review, feedback)
              const settledAt = review.resolvedAt || review.completedAt
              const warning = column.id === "resolved" ? archiveWarning(settledAt, now) : null
              const author = review.ownerId === userId
              const movable = author && (column.id === "reviewed" || column.id === "resolved")
              return (
                <li
                  key={review.id}
                  draggable={movable}
                  onDragStart={(event) => {
                    if (!movable) return
                    event.dataTransfer.setData("text/plain", review.id)
                    event.dataTransfer.effectAllowed = "move"
                    setDragging(review.id)
                  }}
                  onDragEnd={() => { setDragging(null); setOver(null) }}
                  className={cn(
                    "group relative rounded-xl bg-white p-3 shadow-[0_1px_2px_rgba(0,0,0,0.04)] transition duration-150 hover:-translate-y-0.5 hover:shadow-[0_8px_20px_rgba(0,0,0,0.08)]",
                    movable && "cursor-grab",
                  )}
                >
                  <Link href={`/reviews/${review.id}`} aria-label={review.title} className="absolute inset-0 z-0 rounded-xl" />
                  <div className="pointer-events-none relative z-10">
                    <p className="text-[14px] font-semibold tracking-tight text-[#222] group-hover:underline">{review.title}</p>
                    {review.project ? <p className="mt-1 text-[12px] text-[#717171]">{review.project}</p> : null}
                    <div className="pointer-events-auto mt-3 flex items-center justify-between gap-2">
                      <AvatarStack users={reviewers} size={28} link />
                      <span className="pointer-events-none text-[12px] font-medium text-[#222] tabular-nums">{Math.min(count, 3)}/3</span>
                    </div>
                    <div className="mt-2 flex items-center justify-between gap-2 text-[12px] text-[#717171]">
                      <span>{reviewAge(column.id === "resolved" && settledAt ? settledAt : review.createdAt, now)}</span>
                      {warning ? <span className="font-medium text-[#C2410C]">{warning}</span> : null}
                    </div>
                    {author && column.id === "reviewed" ? (
                      <button type="button" className={cn("pointer-events-auto mt-2 text-[12px] font-medium text-[#222]", tap)} onClick={() => void dropDirect(review.id, true)}>Resolve</button>
                    ) : null}
                    {author && column.id === "resolved" ? (
                      <button type="button" className={cn("pointer-events-auto mt-2 text-[12px] font-medium text-[#222]", tap)} onClick={() => void dropDirect(review.id, false)}>Move back</button>
                    ) : null}
                  </div>
                </li>
              )
            })}
          </ul>
        </section>
      ))}
    </div>
  )
}

async function dropDirect(id: string, resolved: boolean) {
  const result = await setResolved(id, resolved)
  if (result.message) {
    if (result.ok) toast.success(result.message)
    else toast.error(result.message)
  }
}
