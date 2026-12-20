"use client"

import { useState } from "react"
import { toast } from "sonner"
import { COLLECTABLES } from "@/lib/collectables"
import { revealCollectable } from "@/lib/store"
import { tap } from "@/lib/presentation"
import { cn } from "@/lib/utils"

export function CollectableGrid({
  owned,
  mine,
  reviewCount,
}: {
  owned: { id: string; revealed?: boolean }[]
  mine: boolean
  reviewCount: number
}) {
  const [openId, setOpenId] = useState<string | null>(null)
  const held = new Map(owned.map((card) => [card.id, card]))
  const earned = owned.length
  const nextAt = earned >= COLLECTABLES.length ? null : (earned + 1) * 10
  const open = COLLECTABLES.find((card) => card.id === openId) ?? null
  const ordered = [...COLLECTABLES].sort((left, right) => {
    const leftRevealed = held.get(left.id)?.revealed ? 0 : 1
    const rightRevealed = held.get(right.id)?.revealed ? 0 : 1
    return leftRevealed - rightRevealed
  })

  async function reveal(cardId: string) {
    const result = await revealCollectable(cardId)
    if (!result.ok) {
      toast.error(result.message || "Could not reveal that card.")
      return
    }
    setOpenId(cardId)
  }

  return (
    <div className="mt-8 pb-10">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="text-[18px] font-semibold tracking-tight text-[#222]">Series 01</h2>
          <p className="mt-1 text-[13px] text-[#717171]">
            {earned} of {COLLECTABLES.length} collected
            {nextAt ? ` · ${Math.max(0, nextAt - reviewCount)} more review${nextAt - reviewCount === 1 ? "" : "s"} for the next card` : ""}
          </p>
        </div>
      </div>
      <ul className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
        {ordered.map((card) => {
          const mineCard = held.get(card.id)
          const revealed = Boolean(mineCard?.revealed)
          const canReveal = Boolean(mine && mineCard && !revealed)
          return (
            <li key={card.id}>
              {revealed ? (
                <button type="button" className={cn("block w-full overflow-hidden rounded-2xl", tap)} onClick={() => setOpenId(card.id)} aria-label={`View ${card.name}`}>
                  <img src={card.src} alt={card.name} className="aspect-[2/3] w-full object-cover" />
                </button>
              ) : (
                <button
                  type="button"
                  disabled={!canReveal}
                  className={cn(
                    "flex aspect-[2/3] w-full flex-col items-center justify-center rounded-2xl border border-[#2A2A2A] bg-[#161616] px-3 text-center text-white",
                    canReveal ? tap : "cursor-default opacity-70",
                  )}
                  onClick={() => { if (canReveal) void reveal(card.id) }}
                  aria-label={canReveal ? "Reveal collectable" : mineCard ? "Unrevealed collectable" : "Locked collectable"}
                >
                  <span className="text-[11px] font-semibold tracking-[0.16em] text-[#C8C8C8]">UX ARTIFACTS</span>
                  <span className="mt-3 text-[28px] font-semibold">{mineCard ? "?" : ""}</span>
                  <span className="mt-2 text-[12px] text-[#A3A3A3]">{canReveal ? "Tap to reveal" : mineCard ? "Not revealed" : "Locked"}</span>
                </button>
              )}
            </li>
          )
        })}
      </ul>
      {open ? (
        <div className="fixed inset-0 z-[70] grid place-items-center px-4 py-6">
          <button type="button" className="absolute inset-0 bg-black/70" aria-label="Close card" onClick={() => setOpenId(null)} />
          <img src={open.src} alt={open.name} className="relative max-h-[calc(100dvh-3rem)] w-auto max-w-[min(100%,360px)] rounded-2xl shadow-[0_16px_48px_rgba(0,0,0,0.4)]" />
        </div>
      ) : null}
    </div>
  )
}
