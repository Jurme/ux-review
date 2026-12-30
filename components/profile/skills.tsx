"use client"

import Link from "next/link"
import { useEffect, useMemo, useRef, useState } from "react"
import { Award, Tag } from "lucide-react"
import { EmptyState } from "@/components/common"
import { KNOWLEDGE_CARDS } from "@/lib/knowledge-cards"
import {
  EMPTY_KNOWLEDGE_PROGRESS,
  getPassedKnowledgeCardsFromProgress,
  knowledgeProgressEquals,
  knowledgeStorageKey,
  mergeKnowledgeProgress,
  readKnowledgeProgress,
  writeKnowledgeProgress,
  type KnowledgeProgress,
} from "@/lib/knowledge-progress"
import { tap } from "@/lib/presentation"
import { saveKnowledgeProgress } from "@/lib/store"
import type { Criterion, Feedback, Review, UserKnowledgeProgress } from "@/lib/types"
import { cn } from "@/lib/utils"

const DEFAULT_VISIBLE = 6

type CriteriaCount = {
  key: string
  name: string
  count: number
}

function aggregateCriteriaTags(
  personId: string,
  reviews: Review[],
  feedback: Feedback[],
  criteria: Criterion[],
): CriteriaCount[] {
  const reviewById = new Map(reviews.map((review) => [review.id, review]))
  const criterionById = new Map(criteria.map((item) => [item.id, item]))
  const totals = new Map<string, CriteriaCount>()

  for (const item of feedback) {
    if (item.status === "draft") continue
    const review = reviewById.get(item.reviewId)
    if (!review || review.ownerId !== personId) continue
    if (item.authorId === personId) continue

    const rawIds = item.criterionIds?.length ? item.criterionIds : [item.criterionId]
    const seenInItem = new Set<string>()

    for (const id of rawIds) {
      if (!id) continue
      const criterion = criterionById.get(id)
      const label = criterion?.name.trim()
      if (!label) continue
      const key = label.toLowerCase()
      if (seenInItem.has(key)) continue
      seenInItem.add(key)
      const existing = totals.get(key)
      if (existing) {
        existing.count += 1
      } else {
        totals.set(key, { key, name: label, count: 1 })
      }
    }
  }

  return [...totals.values()].sort(
    (a, b) => b.count - a.count || a.name.localeCompare(b.name),
  )
}

export function SkillsSection({
  personId,
  mine,
  knowledge,
  reviews,
  feedback,
  criteria,
}: {
  personId: string
  mine: boolean
  knowledge?: UserKnowledgeProgress
  reviews: Review[]
  feedback: Feedback[]
  criteria: Criterion[]
}) {
  const [localProgress, setLocalProgress] = useState<KnowledgeProgress>(EMPTY_KNOWLEDGE_PROGRESS)
  const [showAllVetted, setShowAllVetted] = useState(false)
  const [showAllCriteria, setShowAllCriteria] = useState(false)
  const migratedPersonRef = useRef<string | null>(null)

  useEffect(() => {
    if (!mine) return
    const storageKey = knowledgeStorageKey(personId)
    const sync = () => {
      const local = readKnowledgeProgress(storageKey)
      const merged = mergeKnowledgeProgress(local, knowledge)
      setLocalProgress(merged)
      if (!knowledgeProgressEquals(merged, local)) {
        writeKnowledgeProgress(storageKey, merged)
      }
      if (migratedPersonRef.current !== personId) {
        migratedPersonRef.current = personId
        if (!knowledgeProgressEquals(merged, knowledge)) {
          void saveKnowledgeProgress(merged)
        }
      }
    }
    const id = window.setTimeout(sync, 0)
    const onStorage = (event: StorageEvent) => {
      if (!event.key || event.key === storageKey) sync()
    }
    window.addEventListener("storage", onStorage)
    return () => {
      window.clearTimeout(id)
      window.removeEventListener("storage", onStorage)
    }
  }, [mine, personId, knowledge])

  const vettedCards = useMemo(
    () =>
      getPassedKnowledgeCardsFromProgress(
        mine ? mergeKnowledgeProgress(localProgress, knowledge) : knowledge,
      ),
    [mine, localProgress, knowledge],
  )

  const taggedCriteria = useMemo(
    () => aggregateCriteriaTags(personId, reviews, feedback, criteria),
    [personId, reviews, feedback, criteria],
  )

  const visibleVetted = showAllVetted
    ? vettedCards
    : vettedCards.slice(0, DEFAULT_VISIBLE)
  const visibleCriteria = showAllCriteria
    ? taggedCriteria
    : taggedCriteria.slice(0, DEFAULT_VISIBLE)

  return (
    <div className="mt-8 space-y-10 pb-10">
      <section aria-labelledby="skills-vetted-heading">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <div>
            <h2
              id="skills-vetted-heading"
              className="text-[18px] font-semibold tracking-tight text-[#222]"
            >
              Skills vetted
            </h2>
            <p className="mt-1 text-[13px] text-[#717171]">
              UX principles and modules demonstrated by passing their quiz.
            </p>
          </div>
          {vettedCards.length > 0 ? (
            <span className="text-[12px] font-medium text-[#717171] tabular-nums">
              {vettedCards.length} of {KNOWLEDGE_CARDS.length} passed
            </span>
          ) : null}
        </div>

        {vettedCards.length === 0 ? (
          <EmptyState
            action={
              mine ? (
                <Link
                  href="/knowledge"
                  className={cn(
                    "inline-flex h-9 items-center rounded-xl border border-[#EBEBEB] bg-white px-4 text-[13px] font-medium text-[#222] transition-colors hover:bg-[var(--hover)]",
                    tap,
                  )}
                >
                  Explore Knowledge
                </Link>
              ) : undefined
            }
          />
        ) : (
          <>
            <ul className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
              {visibleVetted.map((card) => (
                <li key={card.id}>
                  <Link
                    href={`/knowledge?card=${encodeURIComponent(card.code)}`}
                    className={cn(
                      "flex items-center gap-3.5 rounded-xl border border-[#EBEBEB] bg-white px-3.5 py-3 transition-colors duration-150 hover:bg-[var(--hover)]",
                      tap,
                    )}
                  >
                    <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-[#F7F7F7] text-[#717171]">
                      <Award className="size-[18px]" strokeWidth={1.5} aria-hidden />
                    </span>
                    <span className="min-w-0 flex-1 truncate text-[14px] font-medium text-[#222] opacity-80">
                      {card.title}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
            {vettedCards.length > DEFAULT_VISIBLE ? (
              <button
                type="button"
                onClick={() => setShowAllVetted((prev) => !prev)}
                className={cn(
                  "mt-3 h-10 w-full rounded-xl bg-[#F7F7F7] text-[13px] font-medium text-[#222] opacity-85 transition-colors duration-150 hover:bg-[var(--hover)]",
                  tap,
                )}
              >
                {showAllVetted ? "Show less" : "View all"}
              </button>
            ) : null}
          </>
        )}
      </section>

      <section aria-labelledby="criteria-tagged-heading">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <div>
            <h2
              id="criteria-tagged-heading"
              className="text-[18px] font-semibold tracking-tight text-[#222]"
            >
              Peer review criteria tagged
            </h2>
            <p className="mt-1 text-[13px] text-[#717171]">
              {mine
                ? "UX criteria most frequently tagged by peers on your designs."
                : "UX criteria most frequently tagged by peers on their designs."}
            </p>
          </div>
          {taggedCriteria.length > 0 ? (
            <span className="text-[12px] font-medium text-[#717171] tabular-nums">
              {taggedCriteria.length}{" "}
              {taggedCriteria.length === 1 ? "criterion" : "criteria"}
            </span>
          ) : null}
        </div>

        {taggedCriteria.length === 0 ? (
          <div className="mt-5 rounded-xl border border-dashed border-[#EBEBEB] bg-[#F7F7F7] px-4 py-6 text-center">
            <p className="text-[14px] font-medium text-[#222]">
              No criteria tagged yet
            </p>
            <p className="mt-1 text-[13px] text-[#717171]">
              {mine
                ? "Criteria peers tag on your designs will appear here as areas to improve."
                : "Criteria peers tag on their designs will appear here."}
            </p>
          </div>
        ) : (
          <>
            <ul className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
              {visibleCriteria.map((item) => (
                <li key={item.key}>
                  <div className="flex items-center gap-3.5 rounded-xl border border-[#EBEBEB] bg-white px-3.5 py-3">
                    <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-[#F7F7F7] text-[#717171]">
                      <Tag className="size-[18px]" strokeWidth={1.5} aria-hidden />
                    </span>
                    <span className="min-w-0 flex-1 truncate text-[14px] font-medium text-[#222] opacity-80">
                      {item.name}
                    </span>
                    <span className="shrink-0 text-[13px] font-normal text-[#717171] opacity-80 tabular-nums">
                      ({item.count})
                    </span>
                  </div>
                </li>
              ))}
            </ul>
            {taggedCriteria.length > DEFAULT_VISIBLE ? (
              <button
                type="button"
                onClick={() => setShowAllCriteria((prev) => !prev)}
                className={cn(
                  "mt-3 h-10 w-full rounded-xl bg-[#F7F7F7] text-[13px] font-medium text-[#222] opacity-85 transition-colors duration-150 hover:bg-[var(--hover)]",
                  tap,
                )}
              >
                {showAllCriteria ? "Show less" : "View all"}
              </button>
            ) : null}
          </>
        )}
      </section>
    </div>
  )
}
