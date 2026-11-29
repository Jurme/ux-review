"use client"

import { usePathname } from "next/navigation"
import { useEffect, useState } from "react"
import { useBusy } from "@/lib/store"

const SHOW_AFTER_MS = 300

export function RouteProgress() {
  const pathname = usePathname()
  const busy = useBusy()
  const [pendingPath, setPendingPath] = useState<string | null>(null)
  const [phase, setPhase] = useState<"idle" | "wait" | "show">("idle")
  const navigating = pendingPath !== null && pendingPath !== pathname
  const active = navigating || busy
  const [tracked, setTracked] = useState(active)
  if (active !== tracked) {
    setTracked(active)
    setPhase(active ? "wait" : "idle")
  }
  const visible = active && phase === "show"

  useEffect(() => {
    if (!navigating) return
    const id = window.setTimeout(() => setPendingPath(null), 8000)
    return () => window.clearTimeout(id)
  }, [navigating])

  useEffect(() => {
    if (phase !== "wait") return
    const id = window.setTimeout(() => setPhase("show"), SHOW_AFTER_MS)
    return () => window.clearTimeout(id)
  }, [phase])

  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return
      const link = (event.target as Element | null)?.closest("a")
      if (!link || link.target === "_blank") return
      const href = link.getAttribute("href")
      if (!href || href.startsWith("http") || href.startsWith("#")) return
      const next = href.split("?")[0]
      if (!next || next === pathname) return
      setPendingPath(next)
    }
    document.addEventListener("click", onClick)
    return () => document.removeEventListener("click", onClick)
  }, [pathname])

  if (!visible) return null
  return (
    <div className="pointer-events-none fixed inset-x-0 top-0 z-[80] h-1 overflow-hidden bg-[#E8E8E8]" role="progressbar" aria-label="Loading">
      <div className="h-full w-1/3 animate-pulse bg-[#222]" />
    </div>
  )
}
