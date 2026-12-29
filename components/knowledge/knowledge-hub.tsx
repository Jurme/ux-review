"use client"

import { useEffect, useMemo, useState } from "react"
import { useSearchParams } from "next/navigation"
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Copy,
  X,
} from "lucide-react"
import { toast } from "sonner"
import { EmptyState, PageHeader, pageWrap } from "@/components/common"
import { CardThumbnail, ComparisonPair } from "@/components/knowledge/card-visuals"
import {
  featuredKnowledgeCard,
  KNOWLEDGE_CARDS,
  KNOWLEDGE_CATEGORIES,
  KNOWLEDGE_CATEGORY_MAP,
  type KnowledgeCard,
  type KnowledgeCategoryId,
} from "@/lib/knowledge-cards"
import { tap } from "@/lib/presentation"
import { useWorkspace } from "@/lib/store"
import { cn } from "@/lib/utils"

type KnowledgeProgress = {
  explored: string[]
  quizzes: Record<string, { selected: number; correct: boolean }>
}

const EMPTY_PROGRESS: KnowledgeProgress = {
  explored: [],
  quizzes: {},
}

function readProgress(key: string): KnowledgeProgress {
  try {
    const raw = window.localStorage.getItem(key)
    if (!raw) return EMPTY_PROGRESS
    const parsed = JSON.parse(raw) as Partial<KnowledgeProgress>
    return {
      explored: Array.isArray(parsed.explored) ? parsed.explored.filter((v): v is string => typeof v === "string") : [],
      quizzes: parsed.quizzes && typeof parsed.quizzes === "object" ? parsed.quizzes : {},
    }
  } catch {
    return EMPTY_PROGRESS
  }
}

function pickRecommendedIds(excludeId: string, explored: string[], count = 3): string[] {
  const seen = new Set(explored)
  const candidates = KNOWLEDGE_CARDS.filter((card) => card.id !== excludeId)
  const unseen = candidates.filter((card) => !seen.has(card.id))
  const pool = unseen.length >= count ? unseen : candidates
  const copy = [...pool]
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1))
    const tmp = copy[i]
    copy[i] = copy[j]
    copy[j] = tmp
  }
  return copy.slice(0, count).map((card) => card.id)
}

export function KnowledgeHub() {
  const { user } = useWorkspace()
  const searchParams = useSearchParams()
  const storageKey = user ? `ux-review.knowledge.${user.id}` : null
  const [progress, setProgress] = useState<KnowledgeProgress>(EMPTY_PROGRESS)
  const [category, setCategory] = useState<"all" | KnowledgeCategoryId>("all")
  const [activeId, setActiveId] = useState<string | null>(null)
  const [recommendedIds, setRecommendedIds] = useState<string[] | null>(null)
  const featured = useMemo(() => featuredKnowledgeCard(), [])

  useEffect(() => {
    if (!storageKey) return
    const id = window.setTimeout(() => {
      const loaded = readProgress(storageKey)
      setProgress(loaded)
      setRecommendedIds((current) => current ?? pickRecommendedIds(featured.id, loaded.explored))
    }, 0)
    return () => window.clearTimeout(id)
  }, [storageKey, featured.id])

  useEffect(() => {
    const param = searchParams.get("card")
    if (!param) return
    const match = KNOWLEDGE_CARDS.find(
      (item) => item.id === param || item.code.toLowerCase() === param.toLowerCase() || item.slug === param,
    )
    if (!match) return
    const id = window.setTimeout(() => {
      setActiveId(match.id)
      if (storageKey) {
        setProgress((current) => {
          if (current.explored.includes(match.id)) return current
          const next = { ...current, explored: [...current.explored, match.id] }
          try {
            window.localStorage.setItem(storageKey, JSON.stringify(next))
          } catch {
            // ignore storage errors
          }
          return next
        })
      }
    }, 0)
    return () => window.clearTimeout(id)
  }, [searchParams, storageKey])

  function persist(updater: (current: KnowledgeProgress) => KnowledgeProgress) {
    setProgress((current) => {
      const next = updater(current)
      if (storageKey) {
        try {
          window.localStorage.setItem(storageKey, JSON.stringify(next))
        } catch {
          // ignore storage errors
        }
      }
      return next
    })
  }

  function openCard(cardId: string) {
    setActiveId(cardId)
    persist((current) =>
      current.explored.includes(cardId)
        ? current
        : { ...current, explored: [...current.explored, cardId] },
    )
  }

  function recordQuiz(cardId: string, selected: number, correct: boolean) {
    persist((current) => ({
      ...current,
      explored: current.explored.includes(cardId) ? current.explored : [...current.explored, cardId],
      quizzes: { ...current.quizzes, [cardId]: { selected, correct } },
    }))
  }

  const exploredSet = useMemo(() => new Set(progress.explored), [progress.explored])

  const filtered = useMemo(() => {
    if (category === "all") return KNOWLEDGE_CARDS
    return KNOWLEDGE_CARDS.filter((card) => card.category === category)
  }, [category])

  const nextLearning = useMemo(() => {
    const byId = new Map(KNOWLEDGE_CARDS.map((card) => [card.id, card]))
    if (recommendedIds) {
      const picked = recommendedIds
        .map((id) => byId.get(id))
        .filter((item): item is KnowledgeCard => item !== undefined)
      if (picked.length > 0) return picked
    }
    return KNOWLEDGE_CARDS.filter((card) => card.id !== featured.id).slice(0, 3)
  }, [recommendedIds, featured.id])

  const activeCard = useMemo(
    () => (activeId ? KNOWLEDGE_CARDS.find((item) => item.id === activeId) ?? null : null),
    [activeId],
  )

  const totalExplored = exploredSet.size
  const totalCards = KNOWLEDGE_CARDS.length
  const totalQuizzes = Object.values(progress.quizzes).filter((entry) => entry.correct).length

  if (!user) return null

  const showFeatured = category === "all"

  return (
    <div className={pageWrap()}>
      <PageHeader
        title="Knowledge cards"
        description="Bite-sized UX principles, visual examples, and quick checks to apply during peer reviews."
        action={
          <div className="shrink-0 text-right">
            <p className="text-[13px] font-medium text-[#222] tabular-nums">
              {totalExplored} of {totalCards} explored
            </p>
            <p className="mt-0.5 text-[12px] text-[#717171] tabular-nums">
              {totalQuizzes} quiz{totalQuizzes === 1 ? "" : "zes"} passed
            </p>
            <div className="mt-2 h-1.5 w-44 overflow-hidden rounded-full bg-[#F7F7F7]">
              <div
                className="h-full rounded-full bg-[#FF385C] transition-[width] duration-300"
                style={{ width: `${Math.round((totalExplored / totalCards) * 100)}%` }}
              />
            </div>
          </div>
        }
      />

      <div className="mt-6 flex flex-wrap items-center">
        <div className="flex flex-wrap items-center gap-1 rounded-xl bg-[#F7F7F7] p-1">
          <FilterTab active={category === "all"} onClick={() => setCategory("all")}>
            Overview
          </FilterTab>
          {KNOWLEDGE_CATEGORIES.map((item) => (
            <FilterTab key={item.id} active={category === item.id} onClick={() => setCategory(item.id)}>
              {item.shortLabel}
            </FilterTab>
          ))}
        </div>
      </div>

      {showFeatured ? (
        <section className="mt-6 rounded-3xl border border-[#EBEBEB] bg-white p-5 sm:p-6">
          <div className="grid items-stretch gap-6 lg:grid-cols-[minmax(0,1fr)_360px]">
            <div className="flex flex-col justify-between">
              <div>
                <p className="text-[12px] text-[#717171]">
                  Featured principle · {KNOWLEDGE_CATEGORY_MAP[featured.category].label} · {featured.readMinutes} min read
                </p>
                <h2 className="mt-2 text-[24px] font-semibold tracking-tight text-[#222] sm:text-[26px]">
                  {featured.title}
                </h2>
                <p className="mt-2 max-w-xl text-[15px] leading-6 text-[#717171]">
                  {featured.definition}
                </p>
                <p className="mt-3 text-[13px] font-medium text-[#222]">
                  Review takeaway: <span className="font-normal text-[#717171]">{featured.takeaway}</span>
                </p>
              </div>
              <div className="mt-5 flex flex-wrap items-center gap-2">
                <button type="button" className={cn("btn btn-primary whitespace-nowrap", tap)} onClick={() => openCard(featured.id)}>
                  Explore principle
                </button>
              </div>
            </div>
            <CardThumbnail card={featured} className="min-h-[180px]" />
          </div>
        </section>
      ) : null}

      {category === "all" ? (
        <section className="mt-6" aria-label="Category progress">
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {KNOWLEDGE_CATEGORIES.map((item) => {
              const catCards = KNOWLEDGE_CARDS.filter((card) => card.category === item.id)
              const done = catCards.filter((card) => exploredSet.has(card.id)).length
              const quizzesPassed = catCards.filter((card) => Boolean(progress.quizzes[card.id]?.correct)).length
              const pct = Math.round((done / catCards.length) * 100)
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setCategory(item.id)}
                  className={cn(
                    "rounded-2xl border border-[#EBEBEB] bg-white p-4 text-left transition-colors duration-150 hover:bg-[#F7F7F7]",
                    tap,
                  )}
                >
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="truncate text-[14px] font-semibold text-[#222]">{item.label}</span>
                    <span className="shrink-0 text-[12px] text-[#717171] tabular-nums">
                      {done}/{catCards.length}
                    </span>
                  </div>
                  <p className="mt-1 line-clamp-1 text-[12px] text-[#717171]">{item.description}</p>
                  <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-[#F7F7F7]">
                    <div
                      className="h-full rounded-full"
                      style={{ width: `${pct}%`, backgroundColor: item.accent }}
                    />
                  </div>
                  <p className="mt-2 text-[12px] text-[#717171] tabular-nums">
                    {quizzesPassed}/{catCards.length} {quizzesPassed === 1 ? "quiz" : "quizzes"} passed
                  </p>
                </button>
              )
            })}
          </div>
        </section>
      ) : null}

      <section className="mt-8" aria-label={category === "all" ? "Your next learning" : "Explore principles"}>
        <div className="flex items-baseline justify-between gap-3">
          <h2 className="text-[18px] font-semibold tracking-tight text-[#222]">
            {category === "all" ? "Your next learning" : KNOWLEDGE_CATEGORY_MAP[category].label}
          </h2>
          {category === "all" ? (
            <button
              type="button"
              onClick={() => setRecommendedIds(pickRecommendedIds(featured.id, progress.explored))}
              className="text-[13px] font-medium text-[#717171] underline-offset-4 hover:text-[#222] hover:underline"
            >
              Shuffle
            </button>
          ) : (
            <span className="text-[13px] text-[#717171] tabular-nums">
              {filtered.length} card{filtered.length === 1 ? "" : "s"}
            </span>
          )}
        </div>

        {(category === "all" ? nextLearning : filtered).length === 0 ? (
          <EmptyState
            title="No principles in this category"
            body="Switch back to overview to keep exploring."
          />
        ) : (
          <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {(category === "all" ? nextLearning : filtered).map((card) => {
              const cat = KNOWLEDGE_CATEGORY_MAP[card.category]
              const explored = exploredSet.has(card.id)
              const passed = Boolean(progress.quizzes[card.id]?.correct)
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
                      {cat.shortLabel} · {card.readMinutes} min
                    </p>
                    <h3 className="mt-1 text-[16px] font-semibold tracking-tight text-[#222] group-hover:underline">
                      {card.title}
                    </h3>
                    <p className="mt-1.5 flex-1 text-[13px] leading-5 text-[#717171]">
                      {card.summary}
                    </p>
                    <div className="mt-4 flex items-center justify-between border-t border-[#EBEBEB] pt-3 text-[12px] text-[#717171]">
                      <span className="tabular-nums">{card.code}</span>
                      <span className={cn("inline-flex items-center gap-1 font-medium", explored && "text-[#008A5B]")}>
                        {passed ? (
                          <>
                            <Check className="size-3.5" aria-hidden />
                            Quiz passed
                          </>
                        ) : explored ? (
                          <>
                            <Check className="size-3.5" aria-hidden />
                            Explored
                          </>
                        ) : (
                          "Read card"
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
        <KnowledgeCardModal
          key={activeCard.id}
          card={activeCard}
          quizState={progress.quizzes[activeCard.id]}
          onAnswerQuiz={(selected, correct) => recordQuiz(activeCard.id, selected, correct)}
          onClose={() => setActiveId(null)}
          onNavigate={(direction) => {
            const list = filtered.some((item) => item.id === activeCard.id) ? filtered : KNOWLEDGE_CARDS
            const idx = list.findIndex((item) => item.id === activeCard.id)
            if (idx === -1) return
            const next = list[(idx + direction + list.length) % list.length]
            if (next) openCard(next.id)
          }}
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
        active ? "bg-white text-[#222] shadow-[0_1px_2px_rgba(0,0,0,0.06)]" : "text-[#717171] hover:text-[#222]",
        tap,
      )}
    >
      {children}
    </button>
  )
}

function KnowledgeCardModal({
  card,
  quizState,
  onAnswerQuiz,
  onClose,
  onNavigate,
}: {
  card: KnowledgeCard
  quizState?: { selected: number; correct: boolean }
  onAnswerQuiz: (selected: number, correct: boolean) => void
  onClose: () => void
  onNavigate: (direction: -1 | 1) => void
}) {
  const [selected, setSelected] = useState<number | null>(quizState?.selected ?? null)
  const [checked, setChecked] = useState<boolean>(Boolean(quizState))

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose()
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [onClose])

  const cat = KNOWLEDGE_CATEGORY_MAP[card.category]
  const isCorrect = checked && selected === card.quiz.correctIndex

  async function copyTakeaway() {
    try {
      await navigator.clipboard.writeText(`${card.title}: ${card.takeaway}`)
      toast.success("Takeaway copied.")
    } catch {
      toast.error("Could not copy the takeaway.")
    }
  }

  function submitQuiz() {
    if (selected === null) return
    setChecked(true)
    onAnswerQuiz(selected, selected === card.quiz.correctIndex)
  }

  return (
    <div className="fixed inset-0 z-[80] overflow-y-auto px-4 py-6 sm:px-8">
      <button type="button" className="absolute inset-0 bg-black/40" aria-label="Close" onClick={onClose} />
      <div
        className="relative mx-auto flex min-h-full w-full max-w-[760px] items-center"
        onClick={(event) => {
          if (event.target === event.currentTarget) onClose()
        }}
      >
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="knowledge-card-title"
          className="relative flex max-h-[calc(100dvh-3rem)] w-full flex-col overflow-hidden rounded-2xl bg-white shadow-[0_16px_48px_rgba(0,0,0,0.18)]"
        >
          <div className="workspace-scroll min-h-0 flex-1 overflow-y-auto p-6 sm:p-8">
          <div className="flex items-start justify-between gap-4">
            <div className="min-w-0">
              <p className="text-[12px] text-[#717171]">
                {cat.label} · {card.code} · {card.readMinutes} min read
              </p>
              <h2 id="knowledge-card-title" className="mt-1.5 text-[26px] font-semibold tracking-tight text-[#222] sm:text-[28px]">
                {card.title}
              </h2>
              <p className="mt-1.5 text-[15px] leading-6 text-[#717171]">{card.summary}</p>
            </div>
            <button
              type="button"
              aria-label="Close"
              onClick={onClose}
              className={cn("grid size-9 shrink-0 place-items-center rounded-full text-[#222] hover:bg-[#F7F7F7]", tap)}
            >
              <X className="size-5" aria-hidden />
            </button>
          </div>

          <div className="mt-6 grid gap-6 border-t border-[#EBEBEB] pt-6 sm:grid-cols-2">
            <div>
              <h3 className="text-[14px] font-semibold text-[#222]">What is it?</h3>
              <p className="mt-1.5 text-[14px] leading-6 text-[#717171]">{card.definition}</p>
            </div>
            <div>
              <h3 className="text-[14px] font-semibold text-[#222]">UX example</h3>
              <p className="mt-1.5 text-[14px] leading-6 text-[#717171]">{card.example}</p>
            </div>
          </div>

          <div className="mt-6 border-t border-[#EBEBEB] pt-6">
            <h3 className="text-[14px] font-semibold text-[#222]">Good vs. bad design</h3>
            <div className="mt-3">
              <ComparisonPair card={card} />
            </div>
          </div>

          <div className="mt-6 border-t border-[#EBEBEB] pt-6">
            <h3 className="text-[14px] font-semibold text-[#222]">What to look for during a review</h3>
            <ul className="mt-2.5 space-y-2 text-[14px] leading-6 text-[#222]">
              {card.checklist.map((item) => (
                <li key={item} className="flex items-start gap-2.5">
                  <Check className="mt-1 size-4 shrink-0 text-[#008A5B]" aria-hidden />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
            <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl bg-[#F7F7F7] px-4 py-3">
              <div className="min-w-0 flex-1">
                <p className="text-[12px] font-medium text-[#717171]">Review takeaway</p>
                <p className="mt-0.5 text-[14px] font-medium text-[#222]">{card.takeaway}</p>
              </div>
              <button
                type="button"
                onClick={() => void copyTakeaway()}
                className={cn("btn btn-sm inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap", tap)}
              >
                <Copy className="size-3.5" aria-hidden />
                Copy takeaway
              </button>
            </div>
          </div>

          <div className="mt-6 border-t border-[#EBEBEB] pt-6">
            <p className="text-[12px] text-[#717171]">Knowledge check · {card.title}</p>
            <h3 className="mt-1 text-[15px] font-semibold text-[#222]">{card.quiz.question}</h3>
            <div className="mt-3 space-y-2" role="radiogroup" aria-label={card.quiz.question}>
              {card.quiz.options.map((option, index) => {
                const picked = selected === index
                const rightChoice = checked && index === card.quiz.correctIndex
                const wrongChoice = checked && picked && index !== card.quiz.correctIndex
                return (
                  <button
                    key={option}
                    type="button"
                    role="radio"
                    aria-checked={picked}
                    onClick={() => {
                      if (checked && isCorrect) return
                      setSelected(index)
                      setChecked(false)
                    }}
                    className={cn(
                      "flex w-full items-center justify-between gap-3 rounded-xl border px-3.5 py-2.5 text-left text-[14px] transition-colors duration-150",
                      rightChoice
                        ? "quiz-correct"
                        : wrongChoice
                          ? "quiz-wrong"
                          : picked
                            ? "border-[#222] bg-[#F7F7F7] font-medium text-[#222]"
                            : "border-[#EBEBEB] bg-white text-[#222] hover:bg-[#F7F7F7]",
                      tap,
                    )}
                  >
                    <span>{option}</span>
                    {rightChoice ? <Check className="size-4 shrink-0" aria-hidden /> : null}
                    {wrongChoice ? <X className="size-4 shrink-0" aria-hidden /> : null}
                  </button>
                )
              })}
            </div>

            {checked ? (
              <p className={cn("mt-3 text-[13px] leading-5", isCorrect ? "text-[#008A5B]" : "text-[#D93B3B]")}>
                {isCorrect ? "Spot on — " : "Not quite — "}
                {card.quiz.explanation}
              </p>
            ) : null}

            <div className="mt-4 flex flex-wrap items-center gap-2">
              {!checked || !isCorrect ? (
                <button
                  type="button"
                  disabled={selected === null}
                  onClick={submitQuiz}
                  className={cn("btn btn-primary whitespace-nowrap", tap)}
                >
                  Check answer
                </button>
              ) : null}
              {checked && !isCorrect ? (
                <button
                  type="button"
                  onClick={() => {
                    setSelected(null)
                    setChecked(false)
                  }}
                  className={cn("btn whitespace-nowrap", tap)}
                >
                  Try again
                </button>
              ) : null}
            </div>
          </div>
          </div>

          <div className="flex shrink-0 items-center justify-between gap-3 border-t border-[#EBEBEB] bg-white px-6 py-4 sm:px-8">
            <button
              type="button"
              onClick={() => onNavigate(-1)}
              className={cn("btn btn-sm inline-flex items-center gap-1.5 whitespace-nowrap", tap)}
            >
              <ArrowLeft className="size-3.5" aria-hidden />
              Previous
            </button>
            <button
              type="button"
              onClick={() => onNavigate(1)}
              className={cn("btn btn-sm inline-flex items-center gap-1.5 whitespace-nowrap", tap)}
            >
              Next
              <ArrowRight className="size-3.5" aria-hidden />
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
