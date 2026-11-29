"use client"

import { useEffect, useState } from "react"
import { toast } from "sonner"
import { levelFor, LEVELS, peerReviewIds } from "@/lib/progress"
import { useWorkspace } from "@/lib/store"
import { tap } from "@/lib/presentation"
import { cn } from "@/lib/utils"

export function LevelUp() {
  const { user, reviews, feedback } = useWorkspace()
  const [reached, setReached] = useState<number | null>(null)
  const count = user ? peerReviewIds(user.id, reviews, feedback).length : 0
  const level = levelFor(count).level

  useEffect(() => {
    if (!user) return
    const key = `ux-review.level.${user.id}`
    const id = window.setTimeout(() => {
      const previous = window.localStorage.getItem(key)
      if (previous === null) {
        window.localStorage.setItem(key, String(level))
        return
      }
      const prior = Number(previous)
      if (Number.isFinite(prior) && level > prior) {
        setReached(level)
        window.localStorage.setItem(key, String(level))
      }
    }, 0)
    return () => window.clearTimeout(id)
  }, [user, level])

  if (!user || reached === null) return null
  const meta = LEVELS.find((step) => step.level === reached)
  const line = `${user.name.split(" ")[0]} reached Level ${reached}${meta ? `, ${meta.title}` : ""}, on UX Review.`

  async function share() {
    try {
      await navigator.clipboard.writeText(line)
      toast.success("Copied. Share it wherever you like.")
    } catch {
      toast.error("Could not copy that card.")
    }
  }

  return (
    <div className="fixed inset-0 z-[80] grid place-items-center bg-black/30 px-4" role="dialog" aria-modal="true" aria-labelledby="level-up-title">
      <style>{`
        @keyframes level-pop { 0% { transform: scale(0.6); opacity: 0; } 60% { transform: scale(1.08); opacity: 1; } 100% { transform: scale(1); opacity: 1; } }
        @keyframes level-burst { 0% { transform: scale(0.4); opacity: 0.7; } 100% { transform: scale(1.8); opacity: 0; } }
        .level-card { animation: level-pop 0.45s ease-out both; }
        .level-burst { animation: level-burst 1.1s ease-out infinite; }
        @media (prefers-reduced-motion: reduce) { .level-card, .level-burst { animation: none; } }
      `}</style>
      <div className="level-card relative w-full max-w-[380px] rounded-3xl bg-white px-6 py-8 text-center shadow-[0_16px_50px_rgba(0,0,0,0.16)]">
        <span className="level-burst pointer-events-none absolute top-16 left-1/2 size-24 -translate-x-1/2 rounded-full border border-[#FF385C]" />
        <p className="text-[13px] font-medium text-[#FF385C]">Level up</p>
        <h2 id="level-up-title" className="mt-2 text-[28px] font-semibold tracking-tight">You reached Level {reached}</h2>
        <p className="mt-2 text-[14px] text-[#717171]">{meta?.title}. {count} peer review{count === 1 ? "" : "s"} so far.</p>
        <div className="mt-6 flex justify-center gap-2">
          <button type="button" className={cn("btn", tap)} onClick={() => setReached(null)}>Close</button>
          <button type="button" className={cn("btn btn-primary", tap)} onClick={() => void share()}>Copy card</button>
        </div>
        <p className="mt-4 text-[12px] text-[#717171]">{line}</p>
      </div>
    </div>
  )
}
