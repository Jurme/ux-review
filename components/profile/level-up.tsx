"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { Award, Gift, Sparkles } from "lucide-react"
import { toast } from "sonner"
import { cardsEarned } from "@/lib/collectables"
import { levelFor, LEVELS, peerReviewIds } from "@/lib/progress"
import { claimCollectables, useWorkspace } from "@/lib/store"
import { tap } from "@/lib/presentation"
import { cn } from "@/lib/utils"

type Celebration = {
  level: number | null
  cards: number
  count: number
}

const SPARKS = [
  { x: "-76px", y: "-46px", delay: "0.05s", color: "#FF385C", size: "size-2.5", shape: "rounded-full" },
  { x: "78px", y: "-44px", delay: "0.1s", color: "#F5A524", size: "size-2", shape: "rounded-full" },
  { x: "-64px", y: "30px", delay: "0.14s", color: "#2F6FED", size: "size-2", shape: "rounded-sm" },
  { x: "66px", y: "28px", delay: "0.08s", color: "#1F9D55", size: "size-2.5", shape: "rounded-sm" },
  { x: "-26px", y: "-68px", delay: "0.18s", color: "#7C5CFF", size: "size-2", shape: "rounded-full" },
  { x: "30px", y: "-66px", delay: "0.12s", color: "#FF385C", size: "size-1.5", shape: "rounded-sm" },
  { x: "-92px", y: "-6px", delay: "0.2s", color: "#F6D365", size: "size-2", shape: "rounded-full" },
  { x: "92px", y: "-8px", delay: "0.16s", color: "#7C5CFF", size: "size-2", shape: "rounded-full" },
] as const

export function LevelUp() {
  const { user, reviews, feedback } = useWorkspace()
  const [celebration, setCelebration] = useState<Celebration | null>(null)
  const count = user ? peerReviewIds(user.id, reviews, feedback).length : 0
  const level = levelFor(count).level
  const earned = cardsEarned(count)

  useEffect(() => {
    if (!user) return
    const levelKey = `ux-review.level.${user.id}`
    const cardKey = `ux-review.collectables.${user.id}`
    const id = window.setTimeout(() => {
      const previousLevel = window.localStorage.getItem(levelKey)
      const previousCards = window.localStorage.getItem(cardKey)
      let leveledTo: number | null = null
      let gainedCards = 0

      if (previousLevel === null) {
        window.localStorage.setItem(levelKey, String(level))
      } else {
        const priorLevel = Number(previousLevel)
        if (Number.isFinite(priorLevel) && level > priorLevel) {
          leveledTo = level
          window.localStorage.setItem(levelKey, String(level))
        }
      }

      if (previousCards === null) {
        window.localStorage.setItem(cardKey, String(earned))
      } else {
        const priorCards = Number(previousCards)
        if (Number.isFinite(priorCards) && earned > priorCards) {
          gainedCards = earned - priorCards
          window.localStorage.setItem(cardKey, String(earned))
        }
      }

      if (leveledTo !== null || gainedCards > 0) {
        if (gainedCards > 0) void claimCollectables(user.id)
        setCelebration({ level: leveledTo, cards: gainedCards, count })
      }
    }, 0)
    return () => window.clearTimeout(id)
  }, [user, level, earned, count])

  useEffect(() => {
    if (!celebration) return
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setCelebration(null)
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [celebration])

  if (!user || !celebration) return null

  const firstName = user.name.split(" ")[0]
  const reached = celebration.level
  const meta = reached !== null ? LEVELS.find((step) => step.level === reached) : null
  const gotCards = celebration.cards > 0
  const cardNoun = celebration.cards === 1 ? "collectable" : "collectables"
  const profileHref = `/people/${user.id}`

  const eyebrow =
    reached !== null && gotCards
      ? "Congratulations"
      : gotCards
        ? "New collectable unlocked"
        : "Congratulations"

  const heading =
    reached !== null
      ? `You are now Level ${reached}`
      : celebration.cards === 1
        ? "You earned a collectable!"
        : `You earned ${celebration.cards} collectables!`

  const subtitle =
    reached !== null
      ? `Awesome work, ${firstName}! You reached Level ${reached}${meta ? ` — ${meta.title}` : ""} after completing ${celebration.count} peer review${celebration.count === 1 ? "" : "s"}.`
      : `Amazing milestone, ${firstName}! You completed ${celebration.count} peer reviews and earned ${celebration.cards === 1 ? "a new mystery card" : `${celebration.cards} new mystery cards`}.`

  const line =
    reached !== null && gotCards
      ? `${firstName} reached Level ${reached}${meta ? `, ${meta.title}` : ""}, and unlocked ${celebration.cards === 1 ? "a new collectable" : `${celebration.cards} new collectables`} on UX Review.`
      : reached !== null
        ? `${firstName} reached Level ${reached}${meta ? `, ${meta.title}` : ""}, on UX Review.`
        : `${firstName} unlocked ${celebration.cards === 1 ? "a new collectable" : `${celebration.cards} new collectables`} after ${celebration.count} peer reviews on UX Review.`

  async function share() {
    try {
      await navigator.clipboard.writeText(line)
      toast.success("Copied. Share it wherever you like.")
    } catch {
      toast.error("Could not copy that card.")
    }
  }

  return (
    <div
      className="fixed inset-0 z-[80] grid place-items-center bg-black/30 px-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="level-up-title"
      onClick={(event) => {
        if (event.target === event.currentTarget) setCelebration(null)
      }}
    >
      <style>{`
        @keyframes level-pop { 0% { transform: scale(0.6) translateY(14px); opacity: 0; } 60% { transform: scale(1.05) translateY(-2px); opacity: 1; } 100% { transform: scale(1) translateY(0); opacity: 1; } }
        @keyframes level-burst { 0% { transform: translate(-50%, -50%) scale(0.65); opacity: 0.75; } 100% { transform: translate(-50%, -50%) scale(1.9); opacity: 0; } }
        @keyframes level-spark { 0% { transform: translate(-50%, -50%) scale(0); opacity: 0; } 25% { opacity: 1; } 100% { transform: translate(calc(-50% + var(--sx)), calc(-50% + var(--sy))) scale(1) rotate(140deg); opacity: 0; } }
        @keyframes level-float { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(-4px); } }
        .level-card { animation: level-pop 0.45s cubic-bezier(0.22, 1, 0.36, 1) both; }
        .level-burst { animation: level-burst 1.3s ease-out infinite; }
        .level-spark { animation: level-spark 1.2s cubic-bezier(0.16, 1, 0.3, 1) var(--sd) infinite; }
        .level-float { animation: level-float 2.4s ease-in-out infinite; }
        @media (prefers-reduced-motion: reduce) { .level-card, .level-burst, .level-spark, .level-float { animation: none; } }
      `}</style>
      <div className="level-card relative w-full max-w-[400px] overflow-hidden rounded-3xl bg-white px-6 py-8 text-center shadow-[0_16px_50px_rgba(0,0,0,0.16)]">
        <div className="relative mx-auto flex size-20 items-center justify-center">
          <span className="level-burst pointer-events-none absolute top-1/2 left-1/2 size-20 rounded-full border border-[#FF385C]" />
          {SPARKS.map((spark, index) => (
            <span
              key={index}
              aria-hidden
              className={cn("level-spark pointer-events-none absolute top-1/2 left-1/2", spark.size, spark.shape)}
              style={{
                backgroundColor: spark.color,
                "--sx": spark.x,
                "--sy": spark.y,
                "--sd": spark.delay,
              } as React.CSSProperties}
            />
          ))}
          <span className="level-float relative grid size-16 place-items-center rounded-2xl bg-[#FFF0F3] text-[#FF385C]">
            {reached !== null && gotCards ? (
              <Sparkles className="size-8" aria-hidden />
            ) : gotCards ? (
              <Gift className="size-8" aria-hidden />
            ) : (
              <Award className="size-8" aria-hidden />
            )}
          </span>
        </div>

        <p className="mt-4 text-[13px] font-semibold text-[#FF385C]">{eyebrow}</p>
        <h2 id="level-up-title" className="mt-1.5 text-[28px] font-semibold tracking-tight text-[#222]">
          {heading}
        </h2>
        <p className="mt-2 text-[14px] leading-6 text-[#717171]">{subtitle}</p>

        {gotCards ? (
          <div className="mt-4 rounded-2xl border border-[#EBEBEB] bg-[#F7F7F7] px-4 py-3 text-left">
            <p className="flex items-center gap-2 text-[13px] font-semibold text-[#222]">
              <Gift className="size-4 shrink-0 text-[#FF385C]" aria-hidden />
              {celebration.cards === 1 ? "1 new collectable card waiting" : `${celebration.cards} new collectable cards waiting`}
            </p>
            <p className="mt-1 text-[13px] leading-5 text-[#717171]">
              Go to your profile to reveal your new {cardNoun} yourself and see who you unlocked!
            </p>
          </div>
        ) : null}

        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <button type="button" className={cn("btn", tap)} onClick={() => setCelebration(null)}>Close</button>
          {gotCards ? (
            <Link href={profileHref} className={cn("btn btn-primary", tap)} onClick={() => setCelebration(null)}>
              Go to profile
            </Link>
          ) : (
            <button type="button" className={cn("btn btn-primary", tap)} onClick={() => void share()}>
              Copy card
            </button>
          )}
        </div>

        {gotCards ? (
          <button type="button" className={cn("mt-3 text-[12px] font-medium text-[#717171] underline underline-offset-2", tap)} onClick={() => void share()}>
            Copy celebration card
          </button>
        ) : null}
        <p className="mt-3 text-[12px] text-[#717171]">{line}</p>
      </div>
    </div>
  )
}
