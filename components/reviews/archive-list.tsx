"use client"

import Link from "next/link"
import { useRouter } from "next/navigation"
import { useEffect, useState } from "react"
import { ChevronLeft, ChevronRight } from "lucide-react"
import { toast } from "sonner"
import { AvatarStack, ConfirmDialog, EmptyState, PageHeader, RowMenu, pageWrap } from "@/components/common"
import { formatDay } from "@/lib/format"
import { tap } from "@/lib/presentation"
import { deleteReview, sweepBoard, useWorkspace } from "@/lib/store"
import { cn } from "@/lib/utils"
import type { Review } from "@/lib/types"

const PAGE_SIZE = 10

export function ArchiveList() {
  const { user, users, reviews } = useWorkspace()
  const router = useRouter()
  const [pending, setPending] = useState<Review | null>(null)
  const [removing, setRemoving] = useState(false)
  const [page, setPage] = useState(1)
  useEffect(() => {
    void sweepBoard()
  }, [])
  const archived = reviews
    .filter((review) => review.lifecycle === "archived")
    .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt) || a.title.localeCompare(b.title))
  const pageCount = Math.max(1, Math.ceil(archived.length / PAGE_SIZE))
  const current = Math.min(page, pageCount)
  if (!user) return null

  const people = new Map(users.map((person) => [person.id, person]))
  const start = (current - 1) * PAGE_SIZE
  const shown = archived.slice(start, start + PAGE_SIZE)

  function go(next: number) {
    setPage(next)
    document.querySelector(".overflow-y-auto")?.scrollTo({ top: 0 })
  }

  async function remove() {
    if (!pending) return
    setRemoving(true)
    const result = await deleteReview(pending.id)
    setRemoving(false)
    if (result.ok) {
      toast.success(result.message || "Review deleted.")
      setPending(null)
    } else {
      toast.error(result.message)
    }
  }

  return (
    <div className={pageWrap()}>
      <PageHeader
        title="Archive"
        description="Resolved reviews land here five days after they are resolved."
      />

      {archived.length === 0 ? (
        <EmptyState />
      ) : (
        <div className="mt-6 overflow-x-auto rounded-xl border border-[#EBEBEB] bg-white">
          <table className="w-full min-w-[760px] border-collapse text-left text-[13px]">
            <thead className="bg-[#F7F7F7] text-[12px] text-[#717171]">
              <tr>
                <th className="px-4 py-2.5 font-medium">Design</th>
                <th className="px-3 py-2.5 font-medium">Project</th>
                <th className="px-3 py-2.5 font-medium">Requested by</th>
                <th className="px-3 py-2.5 font-medium">Reviewers</th>
                <th className="px-3 py-2.5 font-medium">Archived</th>
                <th className="w-12 px-3 py-2.5"><span className="sr-only">Actions</span></th>
              </tr>
            </thead>
            <tbody>
              {shown.map((review) => {
                const owner = people.get(review.ownerId)
                const reviewers = review.reviewers.map((item) => people.get(item.userId)).filter((item) => item !== undefined)
                return (
                  <tr
                    key={review.id}
                    className="cursor-pointer border-t border-[#EBEBEB] transition-colors duration-150 hover:bg-[var(--hover)]"
                    onClick={() => router.push(`/reviews/${review.id}`)}
                  >
                    <td className="px-4 py-2.5">
                      <Link href={`/reviews/${review.id}`} title={review.title} className="line-clamp-2 break-words font-medium text-[#222]" onClick={(event) => event.stopPropagation()}>
                        {review.title}
                      </Link>
                    </td>
                    <td className="px-3 py-2.5 text-[#717171]">{review.project || "—"}</td>
                    <td className="px-3 py-2.5 text-[#222]">{owner?.name || "Unknown"}</td>
                    <td className="px-3 py-2.5" onClick={(event) => event.stopPropagation()}>
                      <AvatarStack users={reviewers} size={28} link />
                    </td>
                    <td className="px-3 py-2.5 whitespace-nowrap text-[#717171]">{formatDay(review.updatedAt.slice(0, 10))}</td>
                    <td className="px-3 py-2.5" onClick={(event) => event.stopPropagation()}>
                      <RowMenu
                        label={`Actions for ${review.title}`}
                        items={[{ label: "Delete", destructive: true, onClick: () => setPending(review) }]}
                      />
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}
      {archived.length > 0 ? (
        <ArchivePager
          page={current}
          pageCount={pageCount}
          from={start + 1}
          to={start + shown.length}
          total={archived.length}
          onPage={go}
        />
      ) : null}

      <ConfirmDialog
        open={pending !== null}
        title={pending ? `Delete ${pending.title}?` : "Delete this review?"}
        body="This removes the design and its notes for everyone in the workspace."
        confirmLabel={removing ? "Deleting…" : "Delete"}
        onConfirm={() => void remove()}
        onClose={() => { if (!removing) setPending(null) }}
      />
    </div>
  )
}

function ArchivePager({
  page,
  pageCount,
  from,
  to,
  total,
  onPage,
}: {
  page: number
  pageCount: number
  from: number
  to: number
  total: number
  onPage: (page: number) => void
}) {
  const numbers = pageNumbers(page, pageCount)
  return (
    <nav className="mt-6 flex flex-wrap items-center justify-between gap-3" aria-label="Archive pages">
      <p className="text-[13px] text-[#717171]">{from}–{to} of {total}</p>
      <div className="flex items-center gap-1">
        <button
          type="button"
          className={cn("grid size-8 place-items-center rounded-full text-[#222] hover:bg-[#F7F7F7] disabled:pointer-events-none disabled:text-[#C2C2C2]", tap)}
          aria-label="Previous page"
          disabled={page <= 1}
          onClick={() => onPage(page - 1)}
        >
          <ChevronLeft className="size-4" />
        </button>
        {numbers.map((item, index) => item === "gap" ? (
          <span key={`gap-${index}`} className="px-1 text-[13px] text-[#717171]">…</span>
        ) : (
          <button
            key={item}
            type="button"
            aria-label={`Page ${item}`}
            aria-current={item === page ? "page" : undefined}
            className={cn(
              "grid size-8 place-items-center rounded-full text-[13px] font-medium",
              item === page ? "bg-[#222] text-white" : "text-[#222] hover:bg-[#F7F7F7]",
              tap,
            )}
            onClick={() => onPage(item)}
          >
            {item}
          </button>
        ))}
        <button
          type="button"
          className={cn("grid size-8 place-items-center rounded-full text-[#222] hover:bg-[#F7F7F7] disabled:pointer-events-none disabled:text-[#C2C2C2]", tap)}
          aria-label="Next page"
          disabled={page >= pageCount}
          onClick={() => onPage(page + 1)}
        >
          <ChevronRight className="size-4" />
        </button>
      </div>
    </nav>
  )
}

function pageNumbers(page: number, pageCount: number): (number | "gap")[] {
  if (pageCount <= 7) return Array.from({ length: pageCount }, (_, index) => index + 1)
  const pages = new Set([1, pageCount, page - 1, page, page + 1])
  const sorted = [...pages].filter((item) => item >= 1 && item <= pageCount).sort((a, b) => a - b)
  const list: (number | "gap")[] = []
  for (const item of sorted) {
    const previous = list[list.length - 1]
    if (typeof previous === "number" && item - previous > 1) list.push("gap")
    list.push(item)
  }
  return list
}
