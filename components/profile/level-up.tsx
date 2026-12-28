"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { Award, Gift, Sparkles } from "lucide-react"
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
  { x: "-72px", y: "-42px", delay: "0.04s", color: "#FF385C", size: "size-2.5", shape: "rounded-full" },
  { x: "74px", y: "-40px", delay: "0.1s", color: "#F5A524", size: "size-2", shape: "rounded-full" },
  { x: "-60px", y: "28px", delay: "0.16s", color: "#2F6FED", size: "size-2", shape: "rounded-sm" },
  { x: "62px", y: "26px", delay: "0.08s", color: "#1F9D55", size: "size-2.5", shape: "rounded-sm" },
  { x: "-24px", y: "-62px", delay: "0.18s", color: "#7C5CFF", size: "size-2", shape: "rounded-full" },
  { x: "28px", y: "-60px", delay: "0.12s", color: "#FF385C", size: "size-1.5", shape: "rounded-sm" },
  { x: "-84px", y: "-4px", delay: "0.22s", color: "#F6D365", size: "size-2", shape: "rounded-full" },
  { x: "84px", y: "-6px", delay: "0.14s", color: "#7C5CFF", size: "size-2", shape: "rounded-full" },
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
  const cardLabel = celebration.cards === 1 ? "a new collectable" : `${celebration.cards} new collectables`
  const cardPronoun = celebration.cards === 1 ? "it" : "them"
  const profileHref = `/people/${user.id}`

  const heading = reached !== null ? `Level ${reached}!` : "Congratulations!"
  const message =
    reached !== null && gotCards
      ? `Congratulations, ${firstName}! You’re now Level ${reached}${meta ? ` · ${meta.title}` : ""} and unlocked ${cardLabel}. Go to your profile to reveal ${cardPronoun}.`
      : gotCards
        ? `Awesome work, ${firstName}! You unlocked ${cardLabel} after ${celebration.count} reviews. Go to your profile to reveal ${cardPronoun}.`
        : `Congratulations, ${firstName}! You’re now Level ${reached}${meta ? ` · ${meta.title}` : ""}.`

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
        @keyframes level-pop { 0% { transform: scale(0.65) translateY(16px); opacity: 0; } 55% { transform: scale(1.06) translateY(-3px); opacity: 1; } 78% { transform: scale(0.98) translateY(1px); } 100% { transform: scale(1) translateY(0); opacity: 1; } }
        @keyframes level-burst { 0% { transform: translate(-50%, -50%) scale(0.65); opacity: 0.75; } 100% { transform: translate(-50%, -50%) scale(1.95); opacity: 0; } }
        @keyframes level-spark { 0% { transform: translate(-50%, -50%) scale(0); opacity: 0; } 25% { opacity: 1; } 100% { transform: translate(calc(-50% + var(--sx)), calc(-50% + var(--sy))) scale(1.1) rotate(160deg); opacity: 0; } }
        @keyframes level-bounce { 0%, 100% { transform: translateY(0) rotate(0deg); } 25% { transform: translateY(-6px) rotate(-6deg); } 50% { transform: translateY(0) rotate(0deg); } 75% { transform: translateY(-4px) rotate(6deg); } }
        .level-card { animation: level-pop 0.5s cubic-bezier(0.22, 1, 0.36, 1) both; }
        .level-burst { animation: level-burst 1.25s ease-out infinite; }
        .level-spark { animation: level-spark 1.15s cubic-bezier(0.16, 1, 0.3, 1) var(--sd) infinite; }
        .level-bounce { animation: level-bounce 1.8s ease-in-out infinite; }
        @media (prefers-reduced-motion: reduce) { .level-card, .level-burst, .level-spark, .level-bounce { animation: none; } }
      `}</style>
      <div className="level-card relative w-full max-w-[360px] overflow-hidden rounded-3xl bg-white px-6 py-8 text-center shadow-[0_16px_50px_rgba(0,0,0,0.16)]">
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
          <span className="level-bounce relative grid size-16 place-items-center rounded-2xl bg-[#FFF0F3] text-[#FF385C]">
            {reached !== null && gotCards ? (
              <Sparkles className="size-8" aria-hidden />
            ) : gotCards ? (
              <Gift className="size-8" aria-hidden />
            ) : (
              <Award className="size-8" aria-hidden />
            )}
          </span>
        </div>

        <h2 id="level-up-title" className="mt-5 text-[26px] font-semibold tracking-tight text-[#222]">
          {heading}
        </h2>
        <p className="mt-2 text-[14px] leading-6 text-[#717171]">{message}</p>

        <div className="mt-6 flex items-center justify-center gap-2">
          <button type="button" className={cn("btn", tap)} onClick={() => setCelebration(null)}>
            Close
          </button>
          <Link href={profileHref} className={cn("btn btn-primary", tap)} onClick={() => setCelebration(null)}>
            Go to profile
          </Link>
        </div>
      </div>
    </div>
  )
}
