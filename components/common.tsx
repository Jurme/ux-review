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
import { avatarColor, PHASE_META, REVIEWER_META, SEVERITY_META, tap } from "@/lib/presentation"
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
}: {
  user: Pick<User, "name"> & Partial<Pick<User, "id" | "avatar" | "avatarColor">>
  size?: number
  link?: boolean
}) {
  const color = user.avatarColor || avatarColor(user.name)
  const face = (
    <span
      className="inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full font-medium text-white ring-2 ring-white"
      style={{ width: size, height: size }}
      title={user.name}
    >
      <Face id={user.avatar || "smile"} color={color} size={size} />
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
          style={{ width: size, height: size, fontSize: size < 28 ? 10 : 12 }}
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
}: {
  label: string
  items: { label: string; onClick: () => void; destructive?: boolean; disabled?: boolean }[]
}) {
  if (items.length === 0) return null
  return (
    <DropdownMenu>
      <DropdownMenuTrigger className={cn("grid size-8 place-items-center rounded-full text-[#717171] hover:bg-[#F7F7F7] hover:text-[#222]", tap)} aria-label={label}>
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

const bearMask = {
  WebkitMaskImage: "url(/empty-bear.png)",
  maskImage: "url(/empty-bear.png)",
  WebkitMaskRepeat: "no-repeat",
  maskRepeat: "no-repeat",
  WebkitMaskPosition: "center",
  maskPosition: "center",
  WebkitMaskSize: "contain",
  maskSize: "contain",
} as const

function BearLeg({ clip, origin, delay }: { clip: string; origin: string; delay?: string }) {
  return (
    <span
      className="absolute inset-0 animate-bear-step bg-[#D5DCE3] motion-reduce:animate-none"
      style={{ ...bearMask, clipPath: clip, transformOrigin: origin, animationDelay: delay }}
    />
  )
}

export function EmptyState({ action }: { title?: string; body?: string; action?: ReactNode }) {
  return (
    <div className="px-4 py-10 text-center">
      <div className="relative mx-auto size-[168px] overflow-hidden rounded-full bg-[#F3F5F7]">
        <div
          className="absolute top-1/2 left-0 h-[72px] w-[104px] animate-bear-cross motion-reduce:left-1/2 motion-reduce:-translate-x-1/2 motion-reduce:-translate-y-1/2 motion-reduce:animate-none"
          aria-hidden
        >
          <BearLeg clip="inset(74% 85% 2% 0)" origin="7% 76%" />
          <BearLeg clip="inset(74% 69% 8% 15%)" origin="22% 76%" delay="-0.23s" />
          <BearLeg clip="inset(72% 44% 6% 45%)" origin="50% 74%" delay="-0.23s" />
          <BearLeg clip="inset(72% 34% 6% 56%)" origin="61% 74%" />
          <span className="absolute inset-0 bg-[#D5DCE3]" style={{ ...bearMask, clipPath: "inset(0 0 18% 0)" }} />
        </div>
      </div>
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
