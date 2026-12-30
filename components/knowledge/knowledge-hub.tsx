"use client"

import { useEffect, useMemo, useRef, useState } from "react"
import { useSearchParams } from "next/navigation"
import { Check } from "lucide-react"
import { EmptyState, PageHeader, pageWrap } from "@/components/common"
import { CardThumbnail } from "@/components/knowledge/card-visuals"
import {
  KnowledgeLessonModal,
} from "@/components/knowledge/knowledge-lesson-modal"
import {
  KNOWLEDGE_CARDS,
  KNOWLEDGE_CATEGORIES,
  KNOWLEDGE_CATEGORY_MAP,
  type KnowledgeCategoryId,
} from "@/lib/knowledge-cards"
import {
  EMPTY_KNOWLEDGE_PROGRESS,
  knowledgeProgressEquals,
  knowledgeStorageKey,
  mergeKnowledgeProgress,
  normalizeQuizResult,
  readKnowledgeProgress,
  writeKnowledgeProgress,
  type KnowledgeProgress,
} from "@/lib/knowledge-progress"
import { tap } from "@/lib/presentation"
import { saveKnowledgeProgress, useWorkspace } from "@/lib/store"
import { cn } from "@/lib/utils"

export function KnowledgeHub() {
  const { user } = useWorkspace()
  const searchParams = useSearchParams()
  const storageKey = user ? knowledgeStorageKey(user.id) : null
  const [localProgress, setLocalProgress] = useState<KnowledgeProgress>(EMPTY_KNOWLEDGE_PROGRESS)
  const [category, setCategory] = useState<KnowledgeCategoryId>(KNOWLEDGE_CATEGORIES[0].id)
  const [activeId, setActiveId] = useState<string | null>(null)
  const syncedUserRef = useRef<string | null>(null)
  const handledParamRef = useRef<string | null>(null)
  const serverKnowledge = user?.knowledge
  const serverKnowledgeRef = useRef(serverKnowledge)

  useEffect(() => {
    serverKnowledgeRef.current = serverKnowledge
  }, [serverKnowledge])

  const progress = useMemo(
    () => mergeKnowledgeProgress(localProgress, serverKnowledge),
    [localProgress, serverKnowledge],
  )

  const userId = user?.id ?? null

  useEffect(() => {
    if (!storageKey || !userId) return
    const id = window.setTimeout(() => {
      const local = readKnowledgeProgress(storageKey)
      const merged = mergeKnowledgeProgress(local, serverKnowledge)
      setLocalProgress(merged)
      if (!knowledgeProgressEquals(merged, local)) {
        writeKnowledgeProgress(storageKey, merged)
      }
      if (syncedUserRef.current !== userId) {
        syncedUserRef.current = userId
        if (!knowledgeProgressEquals(merged, serverKnowledge)) {
          void saveKnowledgeProgress(merged)
        }
      }
    }, 0)
    return () => window.clearTimeout(id)
  }, [storageKey, userId, serverKnowledge])

  function clearCardQueryParam() {
    if (typeof window === "undefined") return
    const url = new URL(window.location.href)
    if (!url.searchParams.has("card")) return
    url.searchParams.delete("card")
    window.history.replaceState(null, "", `${url.pathname}${url.search}${url.hash}`)
  }

  useEffect(() => {
    const param = searchParams.get("card")
    if (!param) {
      handledParamRef.current = null
      return
    }
    if (!storageKey || !userId) return
    if (handledParamRef.current === param) return
    const match = KNOWLEDGE_CARDS.find(
      (item) =>
        item.id === param ||
        item.code.toLowerCase() === param.toLowerCase() ||
        item.slug === param,
    )
    const id = window.setTimeout(() => {
      handledParamRef.current = param
      clearCardQueryParam()
      if (!match) return
      setCategory(match.category)
      setActiveId(match.id)
      const currentServer = serverKnowledgeRef.current
      const local = readKnowledgeProgress(storageKey)
      const base = mergeKnowledgeProgress(local, currentServer)
      if (!base.explored.includes(match.id)) {
        const next = mergeKnowledgeProgress(
          { ...base, explored: [...base.explored, match.id] },
          currentServer,
        )
        setLocalProgress(next)
        writeKnowledgeProgress(storageKey, next)
        void saveKnowledgeProgress(next)
      }
    }, 0)
    return () => window.clearTimeout(id)
  }, [searchParams, storageKey, userId])

  function persist(updater: (current: KnowledgeProgress) => KnowledgeProgress) {
    const next = mergeKnowledgeProgress(updater(progress), serverKnowledge)
    setLocalProgress(next)
    if (storageKey) writeKnowledgeProgress(storageKey, next)
    void saveKnowledgeProgress(next)
  }

  function openCard(cardId: string) {
    clearCardQueryParam()
    setActiveId(cardId)
    if (progress.explored.includes(cardId)) return
    persist((current) => ({ ...current, explored: [...current.explored, cardId] }))
  }

  function recordQuizResult(
    cardId: string,
    score: number,
    total: number,
    passed: boolean,
    answers: number[],
  ) {
    persist((current) => ({
      ...current,
      explored: current.explored.includes(cardId) ? current.explored : [...current.explored, cardId],
      quizzes: {
        ...current.quizzes,
        [cardId]: { correct: passed, score, total, answers },
      },
    }))
  }

  const exploredSet = useMemo(() => new Set(progress.explored), [progress.explored])

  const filtered = useMemo(
    () => KNOWLEDGE_CARDS.filter((card) => card.category === category),
    [category],
  )

  const activeCard = useMemo(
    () => (activeId ? KNOWLEDGE_CARDS.find((item) => item.id === activeId) ?? null : null),
    [activeId],
  )

  if (!user) return null

  return (
    <div className={pageWrap()}>
      <PageHeader title="Knowledge" />

      <div className="mt-6 flex flex-wrap items-center">
        <div className="flex flex-wrap items-center gap-1 rounded-xl bg-[#F7F7F7] p-1">
          {KNOWLEDGE_CATEGORIES.map((item) => (
            <FilterTab key={item.id} active={category === item.id} onClick={() => setCategory(item.id)}>
              {item.shortLabel}
            </FilterTab>
          ))}
        </div>
      </div>

      <section className="mt-8" aria-label="Explore principles">
        <div className="flex items-baseline justify-between gap-3">
          <h2 className="text-[18px] font-semibold tracking-tight text-[#222]">
            {KNOWLEDGE_CATEGORY_MAP[category].label}
          </h2>
          <span className="text-[13px] text-[#717171] tabular-nums">
            {filtered.length} card{filtered.length === 1 ? "" : "s"}
          </span>
        </div>

        {filtered.length === 0 ? (
          <EmptyState
            title="No principles in this category"
            body="Choose another category to keep exploring."
          />
        ) : (
          <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {filtered.map((card) => {
              const cat = KNOWLEDGE_CATEGORY_MAP[card.category]
              const explored = exploredSet.has(card.id)
              const result = normalizeQuizResult(progress.quizzes[card.id], card)
              const passed = Boolean(result?.correct)
              const score = result?.score ?? 0
              const total = card.quiz.length
              return (
                <article
                  key={card.id}
                  className="group relative flex flex-col rounded-2xl border border-[#EBEBEB] bg-white p-4 transition duration-150 hover:-translate-y-0.5 hover:shadow-[0_8px_20px_rgba(0,0,0,0.06)]"
                >
                  <button
                    type="button"
                    onClick={() => openCard(card.id)}
                    aria-label={`Open ${card.title}`}
                    className="absolute inset-0 z-0 rounded-2xl focus-visible:ring-2 focus-visible:ring-[#222] focus-visible:outline-none"
                  />
                  <CardThumbnail card={card} className="pointer-events-none h-[136px]" />
                  <div className="mt-4 flex flex-1 flex-col">
                    <p className="min-w-0 truncate text-[12px] text-[#717171]">
                      {cat.shortLabel} · {card.lessons.length}{" "}
                      {card.lessons.length === 1 ? "lesson" : "lessons"} · {card.readMinutes} min
                    </p>
                    <h3 className="mt-1 text-[16px] font-semibold tracking-tight text-[#222] group-hover:underline">
                      {card.title}
                    </h3>
                    <p className="mt-1.5 flex-1 text-[13px] leading-5 text-[#717171]">
                      {card.summary}
                    </p>
                    <div className="mt-4 flex items-center justify-between border-t border-[#EBEBEB] pt-3 text-[12px] text-[#717171]">
                      <span className="tabular-nums">{card.code}</span>
                      <span
                        className={cn(
                          "inline-flex items-center gap-1 font-medium tabular-nums",
                          passed ? "text-[#008A5B]" : result ? "text-[#C2410C]" : "",
                        )}
                      >
                        {passed ? (
                          <>
                            <Check className="size-3.5" aria-hidden />
                            Passed · {score}/{total}
                          </>
                        ) : result ? (
                          <>
                            {score}/{total} · Retry
                          </>
                        ) : explored ? (
                          <>Explored · 0/{total}</>
                        ) : (
                          <>0/{total} questions</>
                        )}
                      </span>
                    </div>
                  </div>
                </article>
              )
            })}
          </div>
        )}
      </section>

      {activeCard ? (
        <KnowledgeLessonModal
          key={activeCard.id}
          card={activeCard}
          quizState={normalizeQuizResult(progress.quizzes[activeCard.id], activeCard)}
          onCompleteQuiz={(score, total, passed, answers) =>
            recordQuizResult(activeCard.id, score, total, passed, answers)
          }
          onClose={() => setActiveId(null)}
        />
      ) : null}
    </div>
  )
}

function FilterTab({
  active,
  onClick,
  children,
}: {
  active: boolean
  onClick: () => void
  children: React.ReactNode
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "h-8 shrink-0 rounded-lg px-2.5 text-[13px] font-medium whitespace-nowrap transition-colors duration-150",
        active
          ? "bg-white text-[#222] shadow-[0_1px_2px_rgba(0,0,0,0.06)]"
          : "text-[#717171] hover:text-[#222]",
        tap,
      )}
    >
      {children}
    </button>
  )
}
