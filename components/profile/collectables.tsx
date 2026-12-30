"use client"

import { useEffect, useRef, useState } from "react"
import { X } from "lucide-react"
import { toast } from "sonner"
import { COLLECTABLES } from "@/lib/collectables"
import { revealCollectable } from "@/lib/store"
import { tap } from "@/lib/presentation"
import { cn } from "@/lib/utils"

type Rgb = [number, number, number]

const DEFAULT_GLOW: Rgb = [38, 42, 46]

function extractMainColor(img: HTMLImageElement): Rgb | null {
  try {
    const size = 40
    const canvas = document.createElement("canvas")
    canvas.width = size
    canvas.height = size
    const ctx = canvas.getContext("2d", { willReadFrequently: true })
    if (!ctx) return null
    ctx.drawImage(img, 0, 0, size, size)
    const { data } = ctx.getImageData(0, 0, size, size)

    // Quantize vibrant mid-tone pixels into hue/color buckets so the card's
    // main accent wins over dark shadows and neutral white text/highlights.
    const buckets = new Map<string, { weight: number; r: number; g: number; b: number }>()
    let fallbackWeight = 0
    let fallbackR = 0
    let fallbackG = 0
    let fallbackB = 0

    for (let i = 0; i < data.length; i += 4) {
      const a = data[i + 3]
      if (a < 180) continue
      const r = data[i]
      const g = data[i + 1]
      const b = data[i + 2]
      const max = Math.max(r, g, b)
      const min = Math.min(r, g, b)
      const lum = (max + min) / 510
      const sat = max === min ? 0 : (max - min) / (lum > 0.5 ? 510 - max - min : max + min)

      if (lum > 0.08 && lum < 0.92) {
        const fw = 0.25 + sat
        fallbackWeight += fw
        fallbackR += r * fw
        fallbackG += g * fw
        fallbackB += b * fw
      }

      if (lum < 0.14 || lum > 0.88 || sat < 0.22) continue

      const lumBoost = 1 - Math.abs(lum - 0.45) * 1.4
      const weight = sat * sat * Math.max(0.2, lumBoost)
      const key = `${r >> 5}-${g >> 5}-${b >> 5}`
      const existing = buckets.get(key)
      if (existing) {
        existing.weight += weight
        existing.r += r * weight
        existing.g += g * weight
        existing.b += b * weight
      } else {
        buckets.set(key, { weight, r: r * weight, g: g * weight, b: b * weight })
      }
    }

    let best: { weight: number; r: number; g: number; b: number } | null = null
    for (const bucket of buckets.values()) {
      if (!best || bucket.weight > best.weight) best = bucket
    }

    if (best && best.weight > 0) {
      return [
        Math.round(best.r / best.weight),
        Math.round(best.g / best.weight),
        Math.round(best.b / best.weight),
      ]
    }
    if (fallbackWeight > 0) {
      return [
        Math.round(fallbackR / fallbackWeight),
        Math.round(fallbackG / fallbackWeight),
        Math.round(fallbackB / fallbackWeight),
      ]
    }
    return null
  } catch {
    return null
  }
}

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
  const [glows, setGlows] = useState<Record<string, Rgb>>({})
  const openImgRef = useRef<HTMLImageElement>(null)
  const held = new Map(owned.map((card) => [card.id, card]))
  const earned = owned.length
  const nextAt = earned >= COLLECTABLES.length ? null : (earned + 1) * 10
  const open = COLLECTABLES.find((card) => card.id === openId) ?? null
  const activeGlow: Rgb = open ? (glows[open.id] ?? DEFAULT_GLOW) : DEFAULT_GLOW
  const [gr, gg, gb] = activeGlow
  const deepR = Math.round(gr * 0.28)
  const deepG = Math.round(gg * 0.28)
  const deepB = Math.round(gb * 0.28)
  const edgeR = Math.round(gr * 0.08)
  const edgeG = Math.round(gg * 0.08)
  const edgeB = Math.round(gb * 0.08)

  useEffect(() => {
    if (!openId) return
    const img = openImgRef.current
    if (img && img.complete && img.naturalWidth > 0) {
      const color = extractMainColor(img)
      if (color) {
        const id = window.setTimeout(() => {
          setGlows((current) => (current[openId] ? current : { ...current, [openId]: color }))
        }, 0)
        const onKey = (event: KeyboardEvent) => {
          if (event.key === "Escape") setOpenId(null)
        }
        window.addEventListener("keydown", onKey)
        return () => {
          window.clearTimeout(id)
          window.removeEventListener("keydown", onKey)
        }
      }
    }
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpenId(null)
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [openId])

  const ordered = [...COLLECTABLES].sort((left, right) => {
    const leftRevealed = held.get(left.id)?.revealed ? 0 : 1
    const rightRevealed = held.get(right.id)?.revealed ? 0 : 1
    return leftRevealed - rightRevealed
  })

  function captureColor(cardId: string, img: HTMLImageElement) {
    if (glows[cardId]) return
    const color = extractMainColor(img)
    if (!color) return
    setGlows((current) => (current[cardId] ? current : { ...current, [cardId]: color }))
  }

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
                  <img src={card.src} alt={card.name} className="aspect-[2/3] w-full object-cover" onLoad={(event) => captureColor(card.id, event.currentTarget)} />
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
        <div
          role="dialog"
          aria-modal="true"
          aria-label={open.name}
          className="fixed inset-0 z-[70] grid place-items-center overflow-hidden px-4 py-6"
        >
          <button
            type="button"
            className="absolute inset-0 cursor-pointer transition-colors duration-300"
            style={{
              background: `radial-gradient(ellipse 85% 85% at 48% 45%, rgba(${gr}, ${gg}, ${gb}, 0.72) 0%, rgba(${deepR}, ${deepG}, ${deepB}, 0.94) 55%, rgba(${edgeR}, ${edgeG}, ${edgeB}, 0.98) 100%)`,
            }}
            aria-label="Close card"
            onClick={() => setOpenId(null)}
          />
          <div
            aria-hidden
            className="pointer-events-none absolute top-1/2 left-1/2 h-[min(120vh,920px)] w-[min(120vw,920px)] -translate-x-1/2 -translate-y-1/2 rounded-full bg-cover bg-center opacity-35 blur-[100px] saturate-150"
            style={{ backgroundImage: `url("${open.src}")` }}
          />
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0"
            style={{
              background: `radial-gradient(ellipse 72% 72% at 50% 48%, rgba(${gr}, ${gg}, ${gb}, 0.08) 0%, rgba(${edgeR}, ${edgeG}, ${edgeB}, 0.42) 68%, rgba(4, 6, 6, 0.76) 100%)`,
            }}
          />
          <button
            type="button"
            onClick={() => setOpenId(null)}
            aria-label="Close card"
            className={cn(
              "fixed top-5 right-5 z-10 grid size-10 place-items-center rounded-full border border-white/15 bg-white/10 text-white/90 backdrop-blur-md transition-colors duration-150 hover:bg-white/20 hover:text-white",
              tap,
            )}
          >
            <X className="size-5" aria-hidden />
          </button>
          <img
            ref={openImgRef}
            src={open.src}
            alt={open.name}
            onLoad={(event) => captureColor(open.id, event.currentTarget)}
            className="relative max-h-[calc(100dvh-3rem)] w-auto max-w-[min(100%,360px)] rounded-2xl transition-shadow duration-300"
            style={{
              boxShadow: `0 28px 90px rgba(${gr}, ${gg}, ${gb}, 0.36), 0 16px 44px rgba(0, 0, 0, 0.52)`,
            }}
          />
        </div>
      ) : null}
    </div>
  )
}
