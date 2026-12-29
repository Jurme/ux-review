"use client"

import { useEffect, useMemo, useState } from "react"
import { useSearchParams } from "next/navigation"
import {
  ArrowLeft,
  ArrowRight,
  Bookmark,
  Check,
  Copy,
  Search,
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
  bookmarks: string[]
  quizzes: Record<string, { selected: number; correct: boolean }>
}

const EMPTY_PROGRESS: KnowledgeProgress = {
  explored: [],
  bookmarks: [],
  quizzes: {},
}

function readProgress(key: string): KnowledgeProgress {
  try {
    const raw = window.localStorage.getItem(key)
    if (!raw) return EMPTY_PROGRESS
    const parsed = JSON.parse(raw) as Partial<KnowledgeProgress>
    return {
      explored: Array.isArray(parsed.explored) ? parsed.explored.filter((v): v is string => typeof v === "string") : [],
      bookmarks: Array.isArray(parsed.bookmarks) ? parsed.bookmarks.filter((v): v is string => typeof v === "string") : [],
      quizzes: parsed.quizzes && typeof parsed.quizzes === "object" ? parsed.quizzes : {},
    }
  } catch {
    return EMPTY_PROGRESS
  }
}

export function KnowledgeHub() {
  const { user } = useWorkspace()
  const searchParams = useSearchParams()
  const storageKey = user ? `ux-review.knowledge.${user.id}` : null
  const [progress, setProgress] = useState<KnowledgeProgress>(EMPTY_PROGRESS)
  const [category, setCategory] = useState<"all" | "saved" | KnowledgeCategoryId>("all")
  const [query, setQuery] = useState("")
  const [activeId, setActiveId] = useState<string | null>(null)
  const featured = useMemo(() => featuredKnowledgeCard(), [])

  useEffect(() => {
    if (!storageKey) return
    const id = window.setTimeout(() => {
      setProgress(readProgress(storageKey))
    }, 0)
    return () => window.clearTimeout(id)
  }, [storageKey])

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

  function toggleBookmark(card: KnowledgeCard) {
    const alreadySaved = progress.bookmarks.includes(card.id)
    persist((current) => ({
      ...current,
      bookmarks: alreadySaved
        ? current.bookmarks.filter((id) => id !== card.id)
        : [...current.bookmarks, card.id],
    }))
    toast.success(alreadySaved ? "Removed from saved cards." : "Saved to your bookmarks.")
  }

  function recordQuiz(cardId: string, selected: number, correct: boolean) {
    persist((current) => ({
      ...current,
      explored: current.explored.includes(cardId) ? current.explored : [...current.explored, cardId],
      quizzes: { ...current.quizzes, [cardId]: { selected, correct } },
    }))
  }

  const exploredSet = useMemo(() => new Set(progress.explored), [progress.explored])
  const bookmarkSet = useMemo(() => new Set(progress.bookmarks), [progress.bookmarks])

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return KNOWLEDGE_CARDS.filter((card) => {
      if (category === "saved" && !bookmarkSet.has(card.id)) return false
      if (category !== "all" && category !== "saved" && card.category !== category) return false
      if (!q) return true
      const catLabel = KNOWLEDGE_CATEGORY_MAP[card.category].label.toLowerCase()
      return (
        card.title.toLowerCase().includes(q) ||
        card.summary.toLowerCase().includes(q) ||
        card.code.toLowerCase().includes(q) ||
        catLabel.includes(q)
      )
    })
  }, [category, query, bookmarkSet])

  const activeCard = useMemo(
    () => (activeId ? KNOWLEDGE_CARDS.find((item) => item.id === activeId) ?? null : null),
    [activeId],
  )

  const totalExplored = exploredSet.size
  const totalCards = KNOWLEDGE_CARDS.length
  const totalQuizzes = Object.values(progress.quizzes).filter((entry) => entry.correct).length

  if (!user) return null

  const showFeatured = category === "all" && query.trim() === ""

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
              {bookmarkSet.size} saved · {totalQuizzes} quiz{totalQuizzes === 1 ? "" : "zes"} passed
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

      <div className="mt-6 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="relative w-full lg:max-w-xs">
          <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-[#717171]" aria-hidden />
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search UX principles…"
            aria-label="Search UX principles"
            className="h-10 w-full rounded-xl border border-[#EBEBEB] bg-white pr-3 pl-9 text-[14px] text-[#222] placeholder:text-[#717171] focus:border-[#222] focus:outline-none"
          />
        </div>

        <div className="flex flex-wrap items-center gap-1 rounded-xl bg-[#F7F7F7] p-1">
          <FilterTab active={category === "all"} onClick={() => setCategory("all")}>
            All
          </FilterTab>
          <FilterTab active={category === "saved"} onClick={() => setCategory("saved")}>
            Saved ({bookmarkSet.size})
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
                <button
                  type="button"
                  aria-pressed={bookmarkSet.has(featured.id)}
                  className={cn("btn inline-flex items-center gap-2 whitespace-nowrap", tap)}
                  onClick={() => toggleBookmark(featured)}
                >
                  <Bookmark className={cn("size-4", bookmarkSet.has(featured.id) && "fill-[#FF385C] text-[#FF385C]")} aria-hidden />
                  {bookmarkSet.has(featured.id) ? "Saved" : "Save"}
                </button>
              </div>
            </div>
            <CardThumbnail card={featured} className="min-h-[180px]" />
          </div>
        </section>
      ) : null}

      <section className="mt-6" aria-label="Category progress">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {KNOWLEDGE_CATEGORIES.map((item) => {
            const catCards = KNOWLEDGE_CARDS.filter((card) => card.category === item.id)
            const done = catCards.filter((card) => exploredSet.has(card.id)).length
            const pct = Math.round((done / catCards.length) * 100)
            const active = category === item.id
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setCategory(active ? "all" : item.id)}
                className={cn(
                  "rounded-2xl border bg-white p-4 text-left transition-colors duration-150",
                  active ? "border-[#222]" : "border-[#EBEBEB] hover:bg-[#F7F7F7]",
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
              </button>
            )
          })}
        </div>
      </section>

      <section className="mt-8" aria-label="Explore principles">
        <div className="flex items-baseline justify-between gap-3">
          <h2 className="text-[18px] font-semibold tracking-tight text-[#222]">
            {category === "all"
              ? "All principles"
              : category === "saved"
                ? "Saved principles"
                : KNOWLEDGE_CATEGORY_MAP[category].label}
          </h2>
          <span className="text-[13px] text-[#717171] tabular-nums">
            {filtered.length} card{filtered.length === 1 ? "" : "s"}
          </span>
        </div>

        {filtered.length === 0 ? (
          <EmptyState
            title={category === "saved" ? "No saved cards yet" : "No matching principles"}
            body={
              category === "saved"
                ? "Bookmark any knowledge card to keep it handy for peer reviews."
                : "Try another search term or switch back to all categories."
            }
          />
        ) : (
          <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {filtered.map((card) => {
              const cat = KNOWLEDGE_CATEGORY_MAP[card.category]
              const saved = bookmarkSet.has(card.id)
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
                    <div className="flex items-center justify-between gap-2">
                      <p className="min-w-0 truncate text-[12px] text-[#717171]">
                        {cat.shortLabel} · {card.readMinutes} min
                      </p>
                      <button
                        type="button"
                        aria-label={saved ? `Remove bookmark for ${card.title}` : `Bookmark ${card.title}`}
                        aria-pressed={saved}
                        onClick={(event) => {
                          event.stopPropagation()
                          toggleBookmark(card)
                        }}
                        className={cn(
                          "relative z-10 grid size-8 shrink-0 place-items-center rounded-full text-[#717171] hover:bg-[#F7F7F7] hover:text-[#222]",
                          tap,
                        )}
                      >
                        <Bookmark className={cn("size-4", saved && "fill-[#FF385C] text-[#FF385C]")} aria-hidden />
                      </button>
                    </div>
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
          saved={bookmarkSet.has(activeCard.id)}
          quizState={progress.quizzes[activeCard.id]}
          onToggleBookmark={() => toggleBookmark(activeCard)}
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
  saved,
  quizState,
  onToggleBookmark,
  onAnswerQuiz,
  onClose,
  onNavigate,
}: {
  card: KnowledgeCard
  saved: boolean
  quizState?: { selected: number; correct: boolean }
  onToggleBookmark: () => void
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
          className="relative max-h-[calc(100dvh-3rem)] w-full overflow-y-auto rounded-2xl bg-white p-6 shadow-[0_16px_48px_rgba(0,0,0,0.18)] sm:p-8"
        >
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
            <div className="flex shrink-0 items-center gap-1.5">
              <button
                type="button"
                aria-label={saved ? "Remove bookmark" : "Bookmark card"}
                aria-pressed={saved}
                onClick={onToggleBookmark}
                className={cn("grid size-9 place-items-center rounded-full border border-[#EBEBEB] text-[#222] hover:bg-[#F7F7F7]", tap)}
              >
                <Bookmark className={cn("size-4", saved && "fill-[#FF385C] text-[#FF385C]")} aria-hidden />
              </button>
              <button
                type="button"
                aria-label="Close"
                onClick={onClose}
                className={cn("grid size-9 place-items-center rounded-full text-[#222] hover:bg-[#F7F7F7]", tap)}
              >
                <X className="size-5" aria-hidden />
              </button>
            </div>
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

          <div className="mt-6 flex items-center justify-between gap-3 border-t border-[#EBEBEB] pt-5">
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
