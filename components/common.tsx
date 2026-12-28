"use client"

import { ChevronDown, MoreHorizontal } from "lucide-react"
import Link from "next/link"
import { Children, isValidElement, useEffect, useId, useRef, useState, type ChangeEvent, type ComponentProps, type ReactNode } from "react"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Face } from "@/components/profile/faces"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import { faceColor, PHASE_META, REVIEWER_META, SEVERITY_META, tap } from "@/lib/presentation"
import type { Phase, ReviewerStatus, Severity, User } from "@/lib/types"

export function Mark({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex size-8 shrink-0 items-center justify-center rounded-[10px] bg-[#FF385C] text-white",
        className,
      )}
      aria-hidden
    >
      <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
        <path
          d="M2.8 3.2h6.2c.9 0 1.6.7 1.6 1.6v1.4"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinecap="round"
        />
        <path
          d="M5.2 6.2h6.4c.9 0 1.6.7 1.6 1.6v1.7c0 .9-.7 1.6-1.6 1.6H7.1L4.6 13.2V11.1H5.2"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinejoin="round"
          strokeLinecap="round"
        />
      </svg>
    </span>
  )
}

export function Avatar({
  user,
  size = 32,
  link = false,
  float = true,
}: {
  user: Pick<User, "name"> & Partial<Pick<User, "id" | "avatar" | "avatarColor">>
  size?: number
  link?: boolean
  float?: boolean
}) {
  const color = faceColor(user)
  const face = (
    <span
      className="inline-flex shrink-0 items-center justify-center"
      style={{ width: size, height: size }}
      title={user.name}
    >
      <Face id={user.avatar || "smile"} color={color} size={size} float={float} />
    </span>
  )
  if (link && user.id) {
    return (
      <Link href={`/people/${user.id}`} className="inline-flex rounded-full" aria-label={`${user.name} profile`} onClick={(event) => event.stopPropagation()}>
        {face}
      </Link>
    )
  }
  return face
}

export function AvatarStack({ users, size = 28, link = false }: { users: (Pick<User, "name"> & Partial<Pick<User, "id" | "avatar" | "avatarColor">>)[]; size?: number; link?: boolean }) {
  const shown = users.slice(0, 4)
  const extra = users.length - shown.length
  return (
    <div className="flex items-center pl-0.5" aria-label={users.map((user) => user.name).join(", ")}>
      <div className="flex -space-x-2">
        {shown.map((user) => (
          <Avatar key={user.id || user.name} user={user} size={size} link={link} />
        ))}
      </div>
      {extra > 0 && (
        <span
          className="ml-1.5 inline-flex items-center justify-center rounded-full bg-[#ECECEC] font-medium text-[#717171]"
          style={{ width: Math.round(size * 0.9), height: Math.round(size * 0.9), fontSize: size < 28 ? 10 : 12 }}
        >
          +{extra}
        </span>
      )}
    </div>
  )
}

export function PhasePill({ phase }: { phase: Phase }) {
  const meta = PHASE_META[phase]
  return (
    <span className={cn("inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[12px] font-medium", meta.chip)}>
      <span className={cn("size-1.5 rounded-full", meta.dot)} />
      {meta.label}
    </span>
  )
}

export function SeverityPill({ severity }: { severity: Severity }) {
  const meta = SEVERITY_META[severity]
  return <span className={cn("rounded-full px-2 py-0.5 text-[12px] font-medium", meta.chip)}>{meta.label}</span>
}

export function ReviewerPill({ status }: { status: ReviewerStatus }) {
  const meta = REVIEWER_META[status]
  return <span className={cn("rounded-full px-2 py-0.5 text-[12px] font-medium", meta.chip)}>{meta.label}</span>
}

export function ProgressBar({ value }: { value: number }) {
  return (
    <div
      className="h-1.5 overflow-hidden rounded-full bg-[#F7F7F7]"
      role="meter"
      aria-valuenow={value}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-label={`${value}% complete`}
    >
      <div className="h-full rounded-full bg-[#222]" style={{ width: `${Math.max(0, Math.min(100, value))}%` }} />
    </div>
  )
}

export function Ring({ value }: { value: number }) {
  const radius = 28
  const circumference = 2 * Math.PI * radius
  const offset = circumference - (Math.max(0, Math.min(100, value)) / 100) * circumference
  return (
    <svg width="76" height="76" viewBox="0 0 76 76" role="img" aria-label={`${value}% of reviewers finished`}>
      <circle cx="38" cy="38" r={radius} stroke="#F7F7F7" strokeWidth="6" fill="none" />
      <circle
        cx="38"
        cy="38"
        r={radius}
        stroke="#FF385C"
        strokeWidth="6"
        fill="none"
        strokeLinecap="round"
        strokeDasharray={circumference}
        strokeDashoffset={offset}
        transform="rotate(-90 38 38)"
      />
      <text x="38" y="42" textAnchor="middle" fontSize="14" fontWeight="600" fill="#222222">
        {value}%
      </text>
    </svg>
  )
}

export function PageHeader({
  eyebrow,
  title,
  description,
  action,
}: {
  eyebrow?: string
  title: string
  description?: string
  action?: ReactNode
}) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-4">
      <div className="max-w-2xl">
        {eyebrow ? <p className="text-[13px] text-[#717171]">{eyebrow}</p> : null}
        <h1 className="text-[28px] font-semibold tracking-tight text-[#222] md:text-[30px]">{title}</h1>
        {description ? <p className="mt-2 text-[15px] leading-6 text-[#717171]">{description}</p> : null}
      </div>
      {action}
    </div>
  )
}

export function Field({
  label,
  hint,
  children,
}: {
  label: string
  hint?: string
  children: ReactNode
}) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-[13px] font-medium text-[#222]">{label}</span>
      {children}
      {hint ? <span className="mt-1.5 block text-[12px] leading-5 text-[#717171]">{hint}</span> : null}
    </label>
  )
}

function optionList(children: ReactNode) {
  const options: { value: string; label: string }[] = []
  Children.forEach(children, (child) => {
    if (!isValidElement<{ value?: string; children?: ReactNode }>(child)) return
    const value = child.props.value ?? (typeof child.props.children === "string" ? child.props.children : "")
    const label = typeof child.props.children === "string" || typeof child.props.children === "number" ? String(child.props.children) : String(value)
    options.push({ value: String(value), label })
  })
  return options
}

export function NativeSelect({
  className,
  children,
  value,
  defaultValue,
  onChange,
  name,
  disabled,
  prefix,
  compact,
  id,
  "aria-label": ariaLabel,
}: ComponentProps<"select"> & { prefix?: string; compact?: boolean }) {
  const generatedId = useId()
  const fieldId = id ?? generatedId
  const options = optionList(children)
  const controlled = value !== undefined
  const [inner, setInner] = useState(String(defaultValue ?? ""))
  const current = controlled ? String(value ?? "") : inner
  const selected = options.find((option) => option.value === current)
  const [open, setOpen] = useState(false)
  const root = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!open) return
    function onPointer(event: MouseEvent) {
      if (!root.current?.contains(event.target as Node)) setOpen(false)
    }
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") setOpen(false)
    }
    window.addEventListener("mousedown", onPointer)
    window.addEventListener("keydown", onKey)
    return () => {
      window.removeEventListener("mousedown", onPointer)
      window.removeEventListener("keydown", onKey)
    }
  }, [open])

  function pick(next: string) {
    if (!controlled) setInner(next)
    onChange?.({ target: { value: next } } as ChangeEvent<HTMLSelectElement>)
    setOpen(false)
  }

  return (
    <div ref={root} className={cn("relative", compact ? "w-auto" : "w-full", className)}>
      {name ? <input type="hidden" name={name} value={current} /> : null}
      <button
        id={fieldId}
        type="button"
        aria-label={ariaLabel}
        aria-haspopup="listbox"
        aria-expanded={open}
        disabled={disabled}
        onClick={() => setOpen((value) => !value)}
        className={cn(
          "flex w-full items-center justify-between gap-3 rounded-xl border border-[#EBEBEB] bg-white text-left text-[#222] outline-none focus:border-[#222] disabled:opacity-60",
          compact ? "h-10 px-3 text-[13px]" : "h-12 px-3.5 text-[15px]",
        )}
      >
        <span className={cn("flex items-center gap-2", compact ? "whitespace-nowrap" : "min-w-0")}>
          {prefix ? <span className="shrink-0 text-[#717171]">{prefix}</span> : null}
          <span className={compact ? "whitespace-nowrap" : "truncate"}>{selected?.label || "Choose"}</span>
        </span>
        <ChevronDown className={cn("size-4 shrink-0 text-[#717171] transition-transform", open && "rotate-180")} />
      </button>
      {open ? (
        <ul id={`${fieldId}-list`} role="listbox" className="absolute top-full left-0 z-40 mt-1 max-h-60 w-max min-w-full overflow-auto rounded-xl border border-[#EBEBEB] bg-white py-1 shadow-[0_8px_24px_rgba(0,0,0,0.08)]">
          {options.map((option) => (
            <li key={option.value}>
              <button
                type="button"
                role="option"
                aria-selected={option.value === current}
                className={cn("flex w-full items-center whitespace-nowrap px-3.5 py-2 text-left text-[14px] hover:bg-[#F7F7F7]", option.value === current ? "font-medium text-[#222]" : "text-[#222]")}
                onClick={() => pick(option.value)}
              >
                {option.label}
              </button>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  )
}

export function RowMenu({
  label,
  items,
  className,
}: {
  label: string
  items: { label: string; onClick: () => void; destructive?: boolean; disabled?: boolean }[]
  className?: string
}) {
  if (items.length === 0) return null
  return (
    <DropdownMenu>
      <DropdownMenuTrigger className={cn("grid size-8 place-items-center rounded-full text-[#717171] hover:bg-[#F7F7F7] hover:text-[#222] data-[popup-open]:opacity-100", tap, className)} aria-label={label}>
        <MoreHorizontal className="size-4" />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" side="bottom" sideOffset={4} className="min-w-[168px] rounded-xl p-1">
        {items.map((item) => (
          <DropdownMenuItem
            key={item.label}
            disabled={item.disabled}
            variant={item.destructive ? "destructive" : "default"}
            className="cursor-pointer rounded-lg px-2.5 py-2 text-[13px]"
            onClick={item.onClick}
          >
            {item.label}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

function clamp(value: number, min: number, max: number) {
  return Math.max(min, Math.min(max, value))
}

type Pt = { x: number; y: number }

function solveIK(hip: Pt, foot: Pt, l1: number, l2: number, bend: 1 | -1): Pt {
  const dx = foot.x - hip.x
  const dy = foot.y - hip.y
  const raw = Math.hypot(dx, dy)
  const dist = clamp(raw, Math.abs(l1 - l2) + 0.4, l1 + l2 - 0.35)
  const base = Math.atan2(dy, dx)
  const cosA = clamp((l1 * l1 + dist * dist - l2 * l2) / (2 * l1 * dist), -1, 1)
  const angle = base + bend * Math.acos(cosA)
  return { x: hip.x + Math.cos(angle) * l1, y: hip.y + Math.sin(angle) * l1 }
}

function perp(a: Pt, b: Pt): Pt {
  const dx = b.x - a.x
  const dy = b.y - a.y
  const len = Math.hypot(dx, dy) || 1
  return { x: -dy / len, y: dx / len }
}

function legPath(hip: Pt, joint: Pt, ankle: Pt, pawTilt: number, isRear: boolean): string {
  // Perpendicular unit vectors pointing left/back and right/forward
  const n1 = perp(hip, joint)
  const n2 = perp(joint, ankle)
  const s1 = n1.x >= 0 ? 1 : -1
  const s2 = n2.x >= 0 ? 1 : -1
  const f1x = n1.x * s1
  const f1y = n1.y * s1
  const f2x = n2.x * s2
  const f2y = n2.y * s2

  const hipF = isRear ? 10.5 : 8.8
  const hipB = isRear ? 10.2 : 8.2
  const jointF = isRear ? 6.6 : 5.8
  const jointB = isRear ? 6.4 : 5.8
  const ankleF = isRear ? 4.4 : 4.8
  const ankleB = isRear ? 4.6 : 4.4

  const hF = { x: hip.x + f1x * hipF, y: hip.y + f1y * hipF }
  const hB = { x: hip.x - f1x * hipB, y: hip.y - f1y * hipB }
  const jF = { x: joint.x + f2x * jointF, y: joint.y + f2y * jointF }
  const jB = { x: joint.x - f2x * jointB, y: joint.y - f2y * jointB }
  const aF = { x: ankle.x + f2x * ankleF, y: ankle.y + f2y * ankleF }
  const aB = { x: ankle.x - f2x * ankleB, y: ankle.y - f2y * ankleB }

  // Broad polar bear paw with slight natural tilt during swing phase
  const c = Math.cos(pawTilt)
  const s = Math.sin(pawTilt)
  const rot = (dx: number, dy: number): Pt => ({
    x: ankle.x + dx * c - dy * s,
    y: ankle.y + dx * s + dy * c,
  })
  const toeTop = rot(isRear ? 8.2 : 9.0, 0.8)
  const toeTip = rot(isRear ? 9.6 : 10.4, 3.8)
  const toeBot = rot(isRear ? 7.4 : 8.2, 5.2)
  const heelBot = rot(-5.2, 5.2)
  const heelBack = rot(-6.4, 2.6)

  const midF = { x: (hF.x + jF.x) / 2 + (isRear ? 1.8 : 0.8), y: (hF.y + jF.y) / 2 }
  const midB = { x: (hB.x + jB.x) / 2 - (isRear ? 2.2 : 1.0), y: (hB.y + jB.y) / 2 }
  const shinF = { x: (jF.x + aF.x) / 2 + (isRear ? 0.6 : 0.4), y: (jF.y + aF.y) / 2 }
  const shinB = { x: (jB.x + aB.x) / 2 - (isRear ? 1.6 : 0.8), y: (jB.y + aB.y) / 2 }

  const f = (n: number) => n.toFixed(1)
  return [
    `M ${f(hB.x)} ${f(hB.y)}`,
    `Q ${f(midB.x)} ${f(midB.y)} ${f(jB.x)} ${f(jB.y)}`,
    `Q ${f(shinB.x)} ${f(shinB.y)} ${f(aB.x)} ${f(aB.y)}`,
    `Q ${f(heelBack.x)} ${f(heelBack.y)} ${f(heelBot.x)} ${f(heelBot.y)}`,
    `L ${f(toeBot.x)} ${f(toeBot.y)}`,
    `Q ${f(toeTip.x)} ${f(toeTip.y)} ${f(toeTop.x)} ${f(toeTop.y)}`,
    `Q ${f(aF.x + 1.2)} ${f(aF.y + 0.4)} ${f(aF.x)} ${f(aF.y)}`,
    `Q ${f(shinF.x)} ${f(shinF.y)} ${f(jF.x)} ${f(jF.y)}`,
    `Q ${f(midF.x)} ${f(midF.y)} ${f(hF.x)} ${f(hF.y)}`,
    "Z",
  ].join(" ")
}

function legCrease(joint: Pt, ankle: Pt, isRear: boolean): string {
  const f = (n: number) => n.toFixed(1)
  const ox = isRear ? -5.8 : -5.0
  return `M ${f(joint.x + ox * 0.6)} ${f(joint.y - 10)} Q ${f(joint.x + ox)} ${f(joint.y)} ${f(ankle.x + ox * 0.7)} ${f(ankle.y - 4)}`
}

const BEAR_CIRCLE = 168
const BEAR_SVG_W = 140
const BEAR_SVG_H = 90
const BEAR_W = 126
const BEAR_H = 81
const BEAR_SCALE = BEAR_W / BEAR_SVG_W
const BEAR_START_X = -BEAR_W - 8
const BEAR_END_X = BEAR_CIRCLE + 8
const BEAR_TRAVEL_PX = BEAR_END_X - BEAR_START_X
const BEAR_DUTY = 0.6
const BEAR_STRIDES = 10
const BEAR_STRIDE_MS = 1250
const BEAR_CROSS_MS = BEAR_STRIDES * BEAR_STRIDE_MS
const BEAR_ADVANCE_SVG = BEAR_TRAVEL_PX / BEAR_STRIDES / BEAR_SCALE
const BEAR_SWEEP_HALF = (BEAR_ADVANCE_SVG * BEAR_DUTY) / 2
const BEAR_GROUND_Y = 74.5
const BEAR_ANKLE_Y = BEAR_GROUND_Y - 5.2

function footSample(phase: number, neutralX: number, liftHeight: number) {
  const p = ((phase % 1) + 1) % 1
  if (p < BEAR_DUTY) {
    // Stance phase: foot sweeps linearly backward at exact body speed (zero slip)
    const u = p / BEAR_DUTY
    const x = neutralX + BEAR_SWEEP_HALF * (1 - 2 * u)
    // Tiny heel-to-toe roll only at very beginning/end of stance
    const tilt = u < 0.14 ? -0.14 * (1 - u / 0.14) : u > 0.84 ? 0.22 * ((u - 0.84) / 0.16) : 0
    return { x, y: BEAR_ANKLE_Y, tilt, planted: true }
  }
  // Swing phase: smooth arc lifting foot off ground and swinging forward
  const v = (p - BEAR_DUTY) / (1 - BEAR_DUTY)
  const ease = v * v * (3 - 2 * v)
  const x = neutralX - BEAR_SWEEP_HALF + ease * (BEAR_SWEEP_HALF * 2)
  const lift = Math.sin(v * Math.PI) ** 1.15 * liftHeight
  const tilt = v < 0.45 ? 0.28 * Math.sin((v / 0.45) * Math.PI * 0.5) : 0.28 * Math.cos(((v - 0.45) / 0.55) * Math.PI) - 0.08 * Math.sin(((v - 0.45) / 0.55) * Math.PI)
  return { x, y: BEAR_ANKLE_Y - lift, tilt, planted: false }
}

const BEAR_TORSO =
  "M 23.5 40.5 C 21.5 34.0, 24.0 24.5, 34.0 19.8 C 44.5 15.0, 58.0 16.5, 70.0 18.8 C 77.5 15.8, 86.0 15.0, 94.0 17.6 C 101.0 19.8, 105.0 23.0, 105.5 29.0 C 106.0 37.5, 101.0 46.5, 92.0 50.0 C 80.0 53.0, 62.0 52.8, 49.0 52.0 C 37.0 51.2, 26.5 49.0, 23.5 40.5 Z"

const BEAR_TAIL = "M 24.8 33.5 C 20.8 35.0, 20.0 40.8, 22.8 43.2 C 25.0 44.8, 27.2 42.0, 26.8 37.5 Z"

const BEAR_HEAD =
  "M 93.0 22.0 C 99.0 19.2, 108.0 19.0, 114.2 21.4 C 115.0 18.6, 117.8 18.6, 118.2 21.4 C 121.0 22.4, 123.5 24.4, 125.0 27.2 L 130.6 31.8 C 132.0 33.0, 131.6 35.4, 129.6 36.4 C 126.8 38.0, 122.4 39.2, 117.8 39.0 C 112.0 41.2, 103.5 42.6, 95.5 39.8 C 91.5 38.2, 89.5 31.5, 93.0 22.0 Z"

function WalkingBear() {
  const wrapRef = useRef<HTMLDivElement>(null)
  const bodyRef = useRef<SVGGElement>(null)
  const headRef = useRef<SVGGElement>(null)
  const shadowRef = useRef<SVGEllipseElement>(null)
  const farRearRef = useRef<SVGPathElement>(null)
  const farFrontRef = useRef<SVGPathElement>(null)
  const nearRearRef = useRef<SVGPathElement>(null)
  const nearFrontRef = useRef<SVGPathElement>(null)
  const rearCreaseRef = useRef<SVGPathElement>(null)
  const frontCreaseRef = useRef<SVGPathElement>(null)

  useEffect(() => {
    const reduce = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches

    function render(stridePhase: number, xPos: number) {
      // Polar bear lateral-sequence ambling gait
      const bob = -Math.cos(stridePhase * Math.PI * 4) * 1.45
      const pitch = Math.sin(stridePhase * Math.PI * 4 - 0.5) * 1.15
      const headNod = Math.sin(stridePhase * Math.PI * 4 - 1.35) * 2.2
      const headDrop = Math.cos(stridePhase * Math.PI * 4 - 1.0) * 1.0

      if (wrapRef.current) {
        wrapRef.current.style.transform = `translate3d(${xPos.toFixed(2)}px, 0, 0)`
      }
      if (bodyRef.current) {
        bodyRef.current.setAttribute("transform", `translate(0, ${bob.toFixed(2)}) rotate(${pitch.toFixed(2)} 66 36)`)
      }
      if (headRef.current) {
        headRef.current.setAttribute("transform", `translate(0, ${headDrop.toFixed(2)}) rotate(${headNod.toFixed(2)} 97 29)`)
      }
      if (shadowRef.current) {
        shadowRef.current.setAttribute("rx", (46 - bob * 1.1).toFixed(1))
        shadowRef.current.setAttribute("opacity", (0.18 + bob * 0.015).toFixed(3))
      }

      const rearHipY = 40.5 + bob - pitch * 0.3
      const frontHipY = 41.5 + bob + pitch * 0.3

      const farRearFoot = footSample(stridePhase + 0.0, 39.5, 6.2)
      const farFrontFoot = footSample(stridePhase + 0.24, 86.5, 6.8)
      const nearRearFoot = footSample(stridePhase + 0.5, 42.5, 6.8)
      const nearFrontFoot = footSample(stridePhase + 0.74, 89.5, 7.2)

      const farRearHip = { x: 39.5, y: rearHipY - 0.5 }
      const farFrontHip = { x: 86.5, y: frontHipY - 0.5 }
      const nearRearHip = { x: 42.5, y: rearHipY }
      const nearFrontHip = { x: 89.5, y: frontHipY }

      // Backward bend (+1 in +x right / +y down SVG coords) matches polar bear hock & elbow silhouette
      const frj = solveIK(farRearHip, farRearFoot, 18.8, 18.2, 1)
      const ffj = solveIK(farFrontHip, farFrontFoot, 18.0, 17.5, 1)
      const nrj = solveIK(nearRearHip, nearRearFoot, 19.2, 18.5, 1)
      const nfj = solveIK(nearFrontHip, nearFrontFoot, 18.5, 17.8, 1)

      farRearRef.current?.setAttribute("d", legPath(farRearHip, frj, farRearFoot, farRearFoot.tilt, true))
      farFrontRef.current?.setAttribute("d", legPath(farFrontHip, ffj, farFrontFoot, farFrontFoot.tilt, false))
      nearRearRef.current?.setAttribute("d", legPath(nearRearHip, nrj, nearRearFoot, nearRearFoot.tilt, true))
      nearFrontRef.current?.setAttribute("d", legPath(nearFrontHip, nfj, nearFrontFoot, nearFrontFoot.tilt, false))
      rearCreaseRef.current?.setAttribute("d", legCrease(nrj, nearRearFoot, true))
      frontCreaseRef.current?.setAttribute("d", legCrease(nfj, nearFrontFoot, false))
    }

    if (reduce) {
      render(0.18, (BEAR_CIRCLE - BEAR_W) / 2)
      return
    }

    let raf = 0
    // Start mid-circle so the bear is immediately visible on mount
    const initialOffset = 0.42 * BEAR_CROSS_MS
    const start = performance.now() - initialOffset

    const tick = (now: number) => {
      const elapsed = now - start
      const crossProgress = ((elapsed % BEAR_CROSS_MS) + BEAR_CROSS_MS) % BEAR_CROSS_MS / BEAR_CROSS_MS
      const stridePhase = (elapsed / BEAR_STRIDE_MS) % 1
      const xPos = BEAR_START_X + crossProgress * BEAR_TRAVEL_PX
      render(stridePhase, xPos)
      raf = window.requestAnimationFrame(tick)
    }

    raf = window.requestAnimationFrame(tick)
    return () => window.cancelAnimationFrame(raf)
  }, [])

  return (
    <div className="bear-sky relative mx-auto size-[168px] overflow-hidden rounded-full bg-[#F3F5F7]" aria-hidden>
      {/* Subtle snowy ground horizon aligned with paw contact at y = 118px */}
      <div className="bear-ground absolute inset-x-0 bottom-0 h-[53px] bg-[#E8EDF1]" />
      <div
        ref={wrapRef}
        className="absolute bottom-[36px] left-0 will-change-transform"
        style={{ width: BEAR_W, height: BEAR_H }}
      >
        <svg viewBox={`0 0 ${BEAR_SVG_W} ${BEAR_SVG_H}`} width={BEAR_W} height={BEAR_H} className="overflow-visible">
          <ellipse ref={shadowRef} cx="65" cy="74.8" rx="46" ry="2.8" fill="#8C9AA8" opacity="0.18" />
          <path ref={farRearRef} fill="#B8C4CF" />
          <path ref={farFrontRef} fill="#B8C4CF" />
          <g ref={bodyRef}>
            <path d={BEAR_TAIL} fill="#CBD5DF" />
            <path d={BEAR_TORSO} fill="#CBD5DF" />
            <g ref={headRef}>
              <path d={BEAR_HEAD} fill="#CBD5DF" />
            </g>
          </g>
          <path ref={nearRearRef} fill="#CFD9E2" />
          <path ref={rearCreaseRef} fill="none" stroke="#B4C0CC" strokeWidth="1.2" strokeLinecap="round" opacity="0.55" />
          <path ref={nearFrontRef} fill="#CFD9E2" />
          <path ref={frontCreaseRef} fill="none" stroke="#B4C0CC" strokeWidth="1.2" strokeLinecap="round" opacity="0.55" />
        </svg>
      </div>
    </div>
  )
}

export function EmptyState({ action }: { title?: string; body?: string; action?: ReactNode }) {
  return (
    <div className="px-4 py-10 text-center">
      <WalkingBear />
      <p className="mt-6 text-[18px] font-medium tracking-tight text-[#222]">Nothing here yet</p>
      <p className="mx-auto mt-2 max-w-[360px] text-[14px] leading-6 text-[#8A8A8A]">There is nothing to show here yet.</p>
      {action ? <div className="mt-4">{action}</div> : null}
    </div>
  )
}

export function TextButton({
  className,
  ...props
}: ComponentProps<"button">) {
  return (
    <button
      {...props}
      className={cn("text-[13px] font-medium text-[#222] underline-offset-4 hover:underline", tap, className)}
    />
  )
}

export function ConfirmDialog({
  open,
  title,
  body,
  confirmLabel,
  onConfirm,
  onClose,
}: {
  open: boolean
  title: string
  body: string
  confirmLabel: string
  onConfirm: () => void
  onClose: () => void
}) {
  useEffect(() => {
    if (!open) return
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose()
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [open, onClose])

  if (!open) return null
  return (
    <div className="fixed inset-0 z-[70] grid place-items-end px-4 py-6 sm:place-items-center">
      <button type="button" className="absolute inset-0 bg-black/40" aria-label="Close" onClick={onClose} />
      <div role="dialog" aria-modal="true" aria-labelledby="confirm-title" className="relative w-full max-w-[420px] rounded-2xl bg-white p-6 shadow-[0_12px_40px_rgba(0,0,0,0.18)]">
        <h2 id="confirm-title" className="text-[18px] font-semibold tracking-tight text-[#222]">{title}</h2>
        <p className="mt-2 text-[14px] leading-6 text-[#717171]">{body}</p>
        <div className="mt-6 flex flex-wrap justify-end gap-2">
          <Button type="button" variant="outline" onClick={onClose}>Cancel</Button>
          <Button type="button" onClick={onConfirm}>{confirmLabel}</Button>
        </div>
      </div>
    </div>
  )
}

export function pageWrap(className?: string) {
  return cn("mx-auto w-full max-w-[1180px] px-5 py-8 md:px-10 md:py-10", className)
}

export function Bone({ className }: { className?: string }) {
  return <div className={cn("animate-pulse rounded-md bg-[var(--border)]", className)} />
}

export function Spinner({ className }: { className?: string }) {
  return <span className={cn("inline-block size-4 animate-spin rounded-full border-2 border-current/30 border-t-current", className)} aria-hidden />
}

export function Boot({ label = "Opening workspace" }: { label?: string }) {
  return (
    <div className="flex h-dvh gap-3 bg-[var(--canvas)] p-3" role="status" aria-live="polite">
      <aside className="hidden w-[232px] shrink-0 flex-col gap-3 py-4 md:flex">
        <div className="flex items-center gap-2 px-3">
          <Mark className="size-8" />
          <Bone className="h-4 w-24" />
        </div>
        <div className="mt-4 space-y-2 px-3">
          <Bone className="h-9 w-full rounded-xl" />
          <Bone className="h-9 w-full rounded-xl" />
          <Bone className="h-9 w-4/5 rounded-xl" />
          <Bone className="h-9 w-full rounded-xl" />
        </div>
      </aside>
      <div className="flex min-w-0 flex-1 flex-col overflow-hidden rounded-[24px] border border-[var(--border)] bg-[var(--background)]">
        <div className="flex items-center gap-2 border-b border-[var(--border)] px-5 py-4 text-[14px] text-[#717171]">
          <Spinner />
          {label}
        </div>
        <div className="mx-auto w-full max-w-[1180px] px-5 py-8 md:px-10">
          <Bone className="h-4 w-28" />
          <Bone className="mt-4 h-9 w-64" />
          <Bone className="mt-3 h-4 w-80 max-w-full" />
          <div className="mt-8 grid gap-3 sm:grid-cols-3">
            <Bone className="h-24 rounded-2xl" />
            <Bone className="h-24 rounded-2xl" />
            <Bone className="h-24 rounded-2xl" />
          </div>
          <div className="mt-8 space-y-3">
            <Bone className="h-16 rounded-2xl" />
            <Bone className="h-16 rounded-2xl" />
            <Bone className="h-16 w-4/5 rounded-2xl" />
          </div>
        </div>
      </div>
    </div>
  )
}
