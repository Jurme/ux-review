"use client"

import {
  Accessibility,
  AlertTriangle,
  AlignLeft,
  ArrowLeft,
  AudioLines,
  Bell,
  Brain,
  Check,
  ChevronRight,
  Compass,
  Contrast,
  Eye,
  Gauge,
  GitBranch,
  HelpCircle,
  Inbox,
  Keyboard,
  Layers,
  LayoutGrid,
  LayoutTemplate,
  Lightbulb,
  ListChecks,
  ListTree,
  Loader2,
  Maximize2,
  Menu,
  MessageSquareText,
  MousePointerClick,
  PanelTopOpen,
  RefreshCw,
  Route,
  Scale,
  Search,
  Shapes,
  ShieldCheck,
  SlidersHorizontal,
  Target,
  TextCursorInput,
  Trash2,
  Undo2,
  Users,
  X,
} from "lucide-react"
import type { KnowledgeCard } from "@/lib/knowledge-cards"
import { cn } from "@/lib/utils"

type Kind = KnowledgeCard["comparison"]["kind"]

export function ComparisonPair({ card }: { card: KnowledgeCard }) {
  const { comparison } = card
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      <div className="flex flex-col rounded-2xl border border-[#EBEBEB] bg-[#F7F7F7] p-3">
        <div className="flex items-center gap-1.5 text-[12px] font-semibold text-[#C2410C]">
          <X className="size-3.5 shrink-0" aria-hidden />
          <span>Poor example</span>
        </div>
        <div className="mt-2.5 flex min-h-[124px] flex-1 items-center justify-center rounded-xl border border-[#EBEBEB] bg-white p-3">
          <ComparisonScene kind={comparison.kind} good={false} />
        </div>
        <p className="mt-2.5 text-[13px] font-semibold text-[#222]">{comparison.badTitle}</p>
        <p className="mt-0.5 text-[12px] leading-5 text-[#717171]">{comparison.badCaption}</p>
      </div>

      <div className="flex flex-col rounded-2xl border border-[#EBEBEB] bg-[#F7F7F7] p-3">
        <div className="flex items-center gap-1.5 text-[12px] font-semibold text-[#008A5B]">
          <Check className="size-3.5 shrink-0" aria-hidden />
          <span>Better example</span>
        </div>
        <div className="mt-2.5 flex min-h-[124px] flex-1 items-center justify-center rounded-xl border border-[#EBEBEB] bg-white p-3">
          <ComparisonScene kind={comparison.kind} good />
        </div>
        <p className="mt-2.5 text-[13px] font-semibold text-[#222]">{comparison.goodTitle}</p>
        <p className="mt-0.5 text-[12px] leading-5 text-[#717171]">{comparison.goodCaption}</p>
      </div>
    </div>
  )
}

export function CardThumbnail({ card, className }: { card: KnowledgeCard; className?: string }) {
  return (
    <div
      className={cn(
        "flex items-center justify-center rounded-xl border border-[#EBEBEB] bg-[#F7F7F7] p-4",
        className,
      )}
      aria-hidden
    >
      <div className="relative grid size-[72px] place-items-center">
        <span className="absolute inset-0 translate-x-1 translate-y-1 rounded-2xl border border-[#EBEBEB] bg-[var(--hover)]" />
        <span className="relative grid size-[64px] place-items-center rounded-2xl border-[1.5px] border-[#222]/85 bg-white text-[#222]">
          {renderCardIcon(card.id)}
        </span>
      </div>
    </div>
  )
}

function renderCardIcon(id: string) {
  const cls = "size-8"
  const sw = 1.65
  switch (id) {
    // Usability Heuristics
    case "kc-001": return <ListChecks className={cls} strokeWidth={sw} />
    case "kc-002": return <Gauge className={cls} strokeWidth={sw} />
    case "kc-003": return <TextCursorInput className={cls} strokeWidth={sw} />
    case "kc-004": return <Inbox className={cls} strokeWidth={sw} />
    case "kc-005": return <MessageSquareText className={cls} strokeWidth={sw} />
    // Visual Design Principles
    case "kc-006": return <Shapes className={cls} strokeWidth={sw} />
    case "kc-007": return <Layers className={cls} strokeWidth={sw} />
    case "kc-008": return <Maximize2 className={cls} strokeWidth={sw} />
    case "kc-009": return <AlignLeft className={cls} strokeWidth={sw} />
    case "kc-010": return <Scale className={cls} strokeWidth={sw} />
    // Interaction Design
    case "kc-011": return <Target className={cls} strokeWidth={sw} />
    case "kc-012": return <GitBranch className={cls} strokeWidth={sw} />
    case "kc-013": return <LayoutTemplate className={cls} strokeWidth={sw} />
    case "kc-014": return <MousePointerClick className={cls} strokeWidth={sw} />
    case "kc-015": return <SlidersHorizontal className={cls} strokeWidth={sw} />
    // Accessibility & Inclusion
    case "kc-016": return <ShieldCheck className={cls} strokeWidth={sw} />
    case "kc-017": return <Contrast className={cls} strokeWidth={sw} />
    case "kc-018": return <Keyboard className={cls} strokeWidth={sw} />
    case "kc-019": return <AudioLines className={cls} strokeWidth={sw} />
    case "kc-020": return <Accessibility className={cls} strokeWidth={sw} />
    // Information Architecture
    case "kc-021": return <LayoutGrid className={cls} strokeWidth={sw} />
    case "kc-022": return <PanelTopOpen className={cls} strokeWidth={sw} />
    case "kc-023": return <Brain className={cls} strokeWidth={sw} />
    case "kc-024": return <Compass className={cls} strokeWidth={sw} />
    case "kc-025": return <ListTree className={cls} strokeWidth={sw} />
    // UX Research & Psychology
    case "kc-026": return <Lightbulb className={cls} strokeWidth={sw} />
    case "kc-027": return <Route className={cls} strokeWidth={sw} />
    case "kc-028": return <Eye className={cls} strokeWidth={sw} />
    case "kc-029": return <Users className={cls} strokeWidth={sw} />
    case "kc-030": return <RefreshCw className={cls} strokeWidth={sw} />
    default: return <Layers className={cls} strokeWidth={sw} />
  }
}

function ComparisonScene({ kind, good }: { kind: Kind; good: boolean }) {
  switch (kind) {
    case "target-size":
      return good ? (
        <div className="flex w-full flex-col gap-2.5">
          <div className="h-2 w-24 rounded-full bg-[var(--border)]" />
          <div className="h-2 w-40 rounded-full bg-[var(--hover)]" />
          <div className="mt-1 flex items-center gap-2">
            <span className="inline-flex h-10 flex-1 items-center justify-center rounded-lg bg-[#FF385C] px-4 text-[12px] font-semibold text-white">
              Submit review
            </span>
            <span className="inline-flex h-10 items-center justify-center rounded-lg border border-[#EBEBEB] px-3 text-[12px] font-medium text-[#222]">
              Cancel
            </span>
          </div>
        </div>
      ) : (
        <div className="flex h-[96px] w-full flex-col justify-between">
          <div className="space-y-1.5">
            <div className="h-2 w-24 rounded-full bg-[var(--border)]" />
            <div className="h-2 w-40 rounded-full bg-[var(--hover)]" />
          </div>
          <div className="flex items-center justify-end gap-1">
            <span className="rounded px-1 py-0.5 text-[9px] text-[#717171]">cancel</span>
            <span className="rounded bg-[#FF385C] px-1.5 py-0.5 text-[9px] font-medium text-white">go</span>
          </div>
        </div>
      )

    case "choices":
      return good ? (
        <div className="flex w-full flex-col items-start gap-2.5">
          <div className="h-2.5 w-28 rounded-full bg-[var(--border)]" />
          <div className="flex w-full items-center gap-2">
            <span className="inline-flex h-9 items-center justify-center rounded-lg bg-[#FF385C] px-4 text-[12px] font-semibold text-white">
              Continue
            </span>
            <span className="inline-flex h-9 items-center justify-center rounded-lg border border-[#EBEBEB] px-3 text-[12px] text-[#717171]">
              More options
            </span>
          </div>
        </div>
      ) : (
        <div className="grid w-full grid-cols-3 gap-1.5">
          {["Edit", "Move", "Copy", "Share", "Pin", "Export", "Tag", "Hide", "More"].map((item) => (
            <span key={item} className="truncate rounded-md border border-[#EBEBEB] bg-[#F7F7F7] px-1.5 py-1 text-center text-[10px] text-[#222]">
              {item}
            </span>
          ))}
        </div>
      )

    case "status":
      return good ? (
        <div className="flex w-full flex-col gap-2">
          <div className="flex items-center justify-between text-[11px]">
            <span className="inline-flex items-center gap-1.5 font-medium text-[#222]">
              <Loader2 className="size-3.5 animate-spin text-[#2563EB]" />
              Uploading screens…
            </span>
            <span className="font-medium text-[#717171] tabular-nums">72%</span>
          </div>
          <div className="h-2 w-full overflow-hidden rounded-full bg-[#F7F7F7]">
            <div className="h-full w-[72%] rounded-full bg-[#2563EB]" />
          </div>
        </div>
      ) : (
        <div className="flex w-full flex-col items-center gap-2">
          <div className="h-9 w-28 rounded-lg bg-[#F7F7F7]" />
          <span className="text-[11px] text-[#717171]">No response…</span>
        </div>
      )

    case "error-prevention":
      return good ? (
        <div className="w-full space-y-2 rounded-lg border border-[#EBEBEB] p-2.5">
          <div className="flex items-center gap-1.5 text-[11px] font-semibold text-[#222]">
            <AlertTriangle className="size-3.5 text-[#D97706]" />
            Delete this draft?
          </div>
          <div className="flex gap-1.5">
            <span className="rounded-md border border-[#EBEBEB] px-2.5 py-1 text-[10px] font-medium text-[#222]">Cancel</span>
            <span className="rounded-md bg-[#D93B3B] px-2.5 py-1 text-[10px] font-medium text-white">Delete</span>
          </div>
        </div>
      ) : (
        <div className="flex w-full items-center justify-between rounded-lg border border-[#EBEBEB] px-3 py-2">
          <span className="text-[11px] text-[#222]">Q4 Onboarding</span>
          <span className="inline-flex items-center gap-1 rounded-md bg-[#D93B3B] px-2 py-1 text-[10px] font-medium text-white">
            <Trash2 className="size-3" />
          </span>
        </div>
      )

    case "undo":
      return good ? (
        <div className="flex w-full items-center justify-between rounded-lg border border-[#EBEBEB] bg-[#F7F7F7] px-3 py-2">
          <span className="text-[11px] font-medium text-[#222]">Review archived</span>
          <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#2563EB]">
            <Undo2 className="size-3" />
            Undo
          </span>
        </div>
      ) : (
        <div className="w-full space-y-2 rounded-lg border border-[#EBEBEB] p-3">
          <span className="block text-[11px] font-medium text-[#222]">Edit settings</span>
          <div className="h-2 w-full rounded-full bg-[var(--border)]" />
          <div className="flex justify-end">
            <span className="rounded-md bg-[#222] px-2.5 py-1 text-[10px] font-medium text-white">Confirm</span>
          </div>
        </div>
      )

    case "heuristics":
      return good ? (
        <div className="grid w-full grid-cols-5 gap-1.5">
          {Array.from({ length: 10 }, (_, idx) => (
            <span
              key={idx}
              className="grid h-7 place-items-center rounded-md border border-[#EBEBEB] bg-white text-[10px] font-semibold text-[#222] tabular-nums"
            >
              {idx + 1}
            </span>
          ))}
        </div>
      ) : (
        <div className="w-full space-y-1.5 rounded-lg border border-[#EBEBEB] p-2.5">
          <p className="font-mono text-[10px] font-semibold text-[#D93B3B]">ERR_VAL_402</p>
          <p className="text-[10px] text-[#717171]">Invalid payload syntax detected.</p>
        </div>
      )

    case "form-validation":
      return good ? (
        <div className="w-full space-y-1">
          <span className="block text-[10px] font-semibold text-[#222]">Work email</span>
          <div className="rounded-md border border-[#D93B3B] px-2.5 py-1 text-[10px] text-[#222]">alex@team</div>
          <span className="block text-[10px] text-[#D93B3B]">Enter a full email like alex@team.com</span>
        </div>
      ) : (
        <div className="w-full space-y-1.5">
          <div className="rounded-md bg-[#FBEAE9] px-2 py-1 text-[10px] text-[#D93B3B]">Please fix errors above</div>
          <div className="rounded-md border border-[#EBEBEB] px-2.5 py-1 text-[10px] text-[#717171]">Email</div>
        </div>
      )

    case "empty-state":
      return good ? (
        <div className="flex w-full flex-col items-center rounded-lg border border-dashed border-[#EBEBEB] px-3 py-3 text-center">
          <p className="text-[11px] font-semibold text-[#222]">No reviews yet</p>
          <span className="mt-2 rounded-full bg-[#FF385C] px-2.5 py-1 text-[10px] font-medium text-white">
            Send a design
          </span>
        </div>
      ) : (
        <div className="flex h-16 w-full items-center justify-center rounded-lg border border-[#EBEBEB]">
          <span className="font-mono text-[10px] text-[#717171]">0 rows</span>
        </div>
      )

    case "microcopy":
      return good ? (
        <div className="flex w-full items-center justify-end gap-1.5 rounded-lg border border-[#EBEBEB] px-2.5 py-2">
          <span className="rounded-full border border-[#EBEBEB] px-2.5 py-1 text-[10px] text-[#222]">Keep draft</span>
          <span className="rounded-full bg-[#D93B3B] px-2.5 py-1 text-[10px] font-medium text-white">Delete draft</span>
        </div>
      ) : (
        <div className="flex w-full items-center justify-end gap-1.5 rounded-lg border border-[#EBEBEB] px-2.5 py-2">
          <span className="rounded-full border border-[#EBEBEB] px-2.5 py-1 text-[10px] text-[#717171]">Cancel</span>
          <span className="rounded-full bg-[#222] px-2.5 py-1 text-[10px] font-medium text-white">OK</span>
        </div>
      )

    case "consistency":
      return good ? (
        <div className="w-full space-y-2">
          <div className="flex items-center justify-between rounded-lg border border-[#EBEBEB] px-2.5 py-1.5">
            <span className="text-[10px] text-[#717171]">Modal A</span>
            <span className="rounded-md bg-[#FF385C] px-2.5 py-0.5 text-[10px] font-medium text-white">Save</span>
          </div>
          <div className="flex items-center justify-between rounded-lg border border-[#EBEBEB] px-2.5 py-1.5">
            <span className="text-[10px] text-[#717171]">Modal B</span>
            <span className="rounded-md bg-[#FF385C] px-2.5 py-0.5 text-[10px] font-medium text-white">Save</span>
          </div>
        </div>
      ) : (
        <div className="w-full space-y-2">
          <div className="flex items-center justify-between rounded-lg border border-[#EBEBEB] px-2.5 py-1.5">
            <span className="rounded bg-[#2563EB] px-2 py-0.5 text-[10px] text-white">Store</span>
            <span className="text-[10px] text-[#717171]">Modal A</span>
          </div>
          <div className="flex items-center justify-between rounded-lg border border-[#EBEBEB] px-2.5 py-1.5">
            <span className="text-[10px] text-[#717171]">Modal B</span>
            <span className="rounded-full border border-[#059669] px-2 py-0.5 text-[10px] text-[#059669]">Done!</span>
          </div>
        </div>
      )

    case "gestalt":
      return good ? (
        <div className="w-full space-y-3">
          <div className="space-y-1">
            <span className="block text-[10px] font-semibold text-[#222]">Project name</span>
            <div className="h-6 rounded-md border border-[#EBEBEB] bg-[#F7F7F7]" />
          </div>
          <div className="space-y-1">
            <span className="block text-[10px] font-semibold text-[#222]">Figma URL</span>
            <div className="h-6 rounded-md border border-[#EBEBEB] bg-[#F7F7F7]" />
          </div>
        </div>
      ) : (
        <div className="w-full space-y-2">
          <span className="block text-[10px] font-semibold text-[#222]">Project name</span>
          <div className="h-5 rounded-md border border-[#EBEBEB] bg-[#F7F7F7]" />
          <span className="block text-[10px] font-semibold text-[#222]">Figma URL</span>
          <div className="h-5 rounded-md border border-[#EBEBEB] bg-[#F7F7F7]" />
        </div>
      )

    case "hierarchy":
      return good ? (
        <div className="w-full space-y-1.5">
          <div className="text-[15px] font-semibold leading-tight text-[#222]">Checkout flow</div>
          <div className="text-[11px] text-[#717171]">Interaction · Due Friday</div>
          <span className="mt-2 inline-flex rounded-md bg-[#FF385C] px-3 py-1 text-[10px] font-semibold text-white">
            Open review
          </span>
        </div>
      ) : (
        <div className="w-full space-y-1">
          <div className="text-[12px] text-[#222]">Checkout flow</div>
          <div className="text-[12px] text-[#222]">Interaction · Due Friday</div>
          <div className="text-[12px] text-[#222]">Open review</div>
        </div>
      )

    case "contrast":
      return good ? (
        <div className="w-full space-y-2">
          <p className="text-[13px] font-semibold text-[#222]">Readable body text</p>
          <p className="text-[11px] leading-4 text-[#717171]">Crisp contrast stays comfortable on every screen.</p>
          <span className="text-[10px] font-semibold text-[#008A5B] tabular-nums">7.2:1 · AA Pass</span>
        </div>
      ) : (
        <div className="w-full space-y-2">
          <p className="text-[13px] font-semibold text-[#C8C8C8]">Hard to read text</p>
          <p className="text-[11px] leading-4 text-[#D6D6D6]">Pale foreground blends into the card surface.</p>
          <span className="text-[10px] font-medium text-[#C2410C] tabular-nums">1.8:1 · Fail</span>
        </div>
      )

    case "whitespace":
      return good ? (
        <div className="w-full rounded-lg border border-[#EBEBEB] p-3">
          <div className="h-2.5 w-20 rounded-full bg-[var(--foreground)]/75" />
          <div className="mt-2 h-2 w-full rounded-full bg-[var(--border)]" />
          <div className="mt-4 inline-block h-5 w-16 rounded-md bg-[#7C3AED]" />
        </div>
      ) : (
        <div className="w-full space-y-1 rounded-lg border border-[#EBEBEB] p-1">
          <div className="h-2.5 w-20 rounded-full bg-[var(--foreground)]/75" />
          <div className="h-2 w-full rounded-full bg-[var(--border)]" />
          <div className="h-px w-full bg-[#EBEBEB]" />
          <div className="h-2 w-full rounded-full bg-[var(--border)]" />
          <div className="h-px w-full bg-[#EBEBEB]" />
          <div className="h-5 w-16 rounded-md bg-[#7C3AED]" />
        </div>
      )

    case "alignment":
      return good ? (
        <div className="w-full space-y-1.5 border-l border-dashed border-[#2563EB]/40 pl-2.5">
          <div className="h-2.5 w-24 rounded-full bg-[var(--foreground)]/75" />
          <div className="h-2 w-36 rounded-full bg-[var(--border)]" />
          <div className="h-2 w-28 rounded-full bg-[var(--border)]" />
          <div className="mt-2 h-6 w-20 rounded-md bg-[#2563EB]" />
        </div>
      ) : (
        <div className="w-full space-y-1.5">
          <div className="ml-4 h-2.5 w-24 rounded-full bg-[var(--foreground)]/75" />
          <div className="h-2 w-36 rounded-full bg-[var(--border)]" />
          <div className="ml-7 h-2 w-28 rounded-full bg-[var(--border)]" />
          <div className="mt-2 ml-2 h-6 w-20 rounded-md bg-[#2563EB]" />
        </div>
      )

    case "balance":
      return good ? (
        <div className="grid w-full grid-cols-2 gap-2.5 p-1">
          <div className="h-16 rounded-lg bg-[#F7F7F7] p-2.5">
            <div className="h-2 w-10 rounded-full bg-[var(--border)]" />
            <div className="mt-2 h-2 w-16 rounded-full bg-[var(--border)]" />
          </div>
          <div className="h-16 rounded-lg bg-[#F7F7F7] p-2.5">
            <div className="h-2 w-12 rounded-full bg-[var(--border)]" />
            <div className="mt-2 h-2 w-14 rounded-full bg-[var(--border)]" />
          </div>
        </div>
      ) : (
        <div className="grid w-full grid-cols-[3fr_1fr] gap-1">
          <div className="h-16 rounded-md bg-[var(--border)] p-1">
            <div className="h-full rounded bg-[#F7F7F7]" />
          </div>
          <div className="h-16 rounded-md border border-[#EBEBEB]" />
        </div>
      )

    case "familiarity":
      return good ? (
        <div className="flex w-full items-center justify-between rounded-lg border border-[#EBEBEB] px-3 py-2">
          <Menu className="size-4 text-[#222]" />
          <span className="inline-flex items-center gap-1 rounded-md bg-[#F7F7F7] px-2.5 py-1 text-[10px] text-[#717171]">
            <Search className="size-3" /> Search
          </span>
          <Bell className="size-4 text-[#222]" />
        </div>
      ) : (
        <div className="flex w-full items-center justify-between rounded-lg border border-[#EBEBEB] px-3 py-2">
          <HelpCircle className="size-4 text-[#222]" />
          <span className="text-[10px] text-[#717171]">Go?</span>
          <X className="size-4 text-[#222]" />
        </div>
      )

    case "affordance":
      return good ? (
        <div className="flex w-full flex-col gap-2">
          <span className="text-[11px] text-[#717171]">Static metadata · 3 min</span>
          <span className="inline-flex h-8 w-fit items-center rounded-lg bg-[#222] px-3 text-[11px] font-medium text-white">
            Open card
          </span>
        </div>
      ) : (
        <div className="flex w-full flex-col gap-2">
          <span className="w-fit rounded-full border border-[#EBEBEB] bg-[#F7F7F7] px-2.5 py-0.5 text-[10px] text-[#717171]">
            3 min read
          </span>
          <span className="text-[11px] text-[#717171]">Open card</span>
        </div>
      )

    case "feedback":
      return good ? (
        <div className="flex w-full items-center justify-between gap-2">
          <span className="rounded-lg border border-[#EBEBEB] px-2.5 py-1.5 text-[10px] text-[#717171]">Rest</span>
          <span className="rounded-lg border border-[#222] bg-[#F7F7F7] px-2.5 py-1.5 text-[10px] font-medium text-[#222]">Hover</span>
          <span className="rounded-lg bg-[#FF385C] px-2.5 py-1.5 text-[10px] font-medium text-white ring-2 ring-[#FF385C]/30 ring-offset-2">
            Focus
          </span>
        </div>
      ) : (
        <div className="flex w-full items-center justify-between gap-2">
          <span className="rounded-lg border border-[#EBEBEB] px-2.5 py-1.5 text-[10px] text-[#717171]">Rest</span>
          <span className="rounded-lg border border-[#EBEBEB] px-2.5 py-1.5 text-[10px] text-[#717171]">Hover</span>
          <span className="rounded-lg border border-[#EBEBEB] px-2.5 py-1.5 text-[10px] text-[#717171]">Focus</span>
        </div>
      )

    case "wcag":
      return good ? (
        <div className="grid w-full grid-cols-2 gap-1.5">
          {[
            ["P", "Perceivable"],
            ["O", "Operable"],
            ["U", "Understandable"],
            ["R", "Robust"],
          ].map(([letter, label]) => (
            <div
              key={letter}
              className="flex items-center gap-1.5 rounded-md border border-[#EBEBEB] bg-white px-2 py-1"
            >
              <span className="text-[10px] font-semibold text-[#059669]">{letter}</span>
              <span className="truncate text-[10px] text-[#222]">{label}</span>
            </div>
          ))}
        </div>
      ) : (
        <div className="flex w-full items-center justify-center gap-4">
          <span className="size-4 rounded-full bg-[#008A5B]" />
          <span className="size-4 rounded-full bg-[#D93B3B]" />
        </div>
      )

    case "keyboard":
      return good ? (
        <div className="flex w-full items-center gap-2">
          <span className="rounded-lg border border-[#EBEBEB] px-2.5 py-1.5 text-[10px] text-[#717171]">Back</span>
          <span className="rounded-lg bg-[#222] px-3 py-1.5 text-[10px] font-medium text-white ring-2 ring-[#2563EB] ring-offset-2">
            Next
          </span>
          <span className="ml-auto rounded border border-[#EBEBEB] bg-[#F7F7F7] px-1.5 py-0.5 font-mono text-[9px] text-[#717171]">
            Tab
          </span>
        </div>
      ) : (
        <div className="flex w-full items-center gap-2">
          <span className="rounded-lg border border-[#EBEBEB] px-2.5 py-1.5 text-[10px] text-[#717171]">Back</span>
          <span className="rounded-lg bg-[#222] px-3 py-1.5 text-[10px] font-medium text-white">Next</span>
        </div>
      )

    case "screen-reader":
      return good ? (
        <div className="flex w-full items-center gap-2.5">
          <span className="grid size-8 shrink-0 place-items-center rounded-lg border border-[#EBEBEB] bg-[#F7F7F7] text-[#222]">
            <X className="size-4" />
          </span>
          <span className="text-[11px] leading-4 text-[#222]">“Close dialog, button”</span>
        </div>
      ) : (
        <div className="flex w-full items-center gap-2.5">
          <span className="grid size-8 shrink-0 place-items-center rounded-lg border border-[#EBEBEB] bg-[#F7F7F7] text-[#222]">
            <X className="size-4" />
          </span>
          <span className="text-[11px] leading-4 text-[#717171]">“button”</span>
        </div>
      )

    case "inclusive":
      return good ? (
        <div className="flex w-full items-center justify-between gap-2 rounded-lg border border-[#EBEBEB] px-3 py-2">
          <span className="min-w-0 truncate text-[11px] font-medium text-[#222]">Save preferences</span>
          <span className="shrink-0 rounded-md bg-[#222] px-2.5 py-1 text-[10px] font-medium text-white">Save</span>
        </div>
      ) : (
        <div className="flex w-full items-center gap-1 overflow-hidden rounded-lg border border-[#EBEBEB] px-2 py-2">
          <span className="whitespace-nowrap text-[11px] font-medium text-[#222]">Enregistrer les préfér</span>
          <span className="shrink-0 text-[10px] text-[#D93B3B]">!</span>
        </div>
      )

    case "miller":
      return good ? (
        <div className="grid w-full grid-cols-2 gap-2">
          <div className="space-y-1 rounded-lg bg-[#F7F7F7] p-2">
            <span className="block text-[9px] font-semibold text-[#717171]">Basics</span>
            <div className="h-1.5 w-full rounded bg-[var(--border)]" />
            <div className="h-1.5 w-2/3 rounded bg-[var(--border)]" />
          </div>
          <div className="space-y-1 rounded-lg bg-[#F7F7F7] p-2">
            <span className="block text-[9px] font-semibold text-[#717171]">Reviewers</span>
            <div className="h-1.5 w-full rounded bg-[var(--border)]" />
            <div className="h-1.5 w-4/5 rounded bg-[var(--border)]" />
          </div>
        </div>
      ) : (
        <div className="w-full space-y-1">
          {[1, 2, 3, 4, 5].map((row) => (
            <div key={row} className="h-1.5 w-full rounded bg-[var(--border)]" />
          ))}
        </div>
      )

    case "disclosure":
      return good ? (
        <div className="w-full space-y-2">
          <div className="h-7 rounded-md border border-[#EBEBEB] bg-[#F7F7F7] px-2.5 text-[10px] leading-7 text-[#222]">
            Review title
          </div>
          <span className="inline-flex items-center gap-1 text-[10px] font-medium text-[#2563EB]">
            Advanced options <ChevronRight className="size-3" />
          </span>
        </div>
      ) : (
        <div className="grid w-full grid-cols-2 gap-1.5">
          {[1, 2, 3, 4, 5, 6].map((item) => (
            <div key={item} className="h-4 rounded bg-[#F7F7F7]" />
          ))}
        </div>
      )

    case "cognitive-load":
      return good ? (
        <div className="w-full space-y-1.5">
          <div className="text-[13px] font-semibold text-[#222]">Fitts’s Law</div>
          <div className="text-[11px] text-[#717171]">Interaction · 3 min read</div>
        </div>
      ) : (
        <div className="flex w-full flex-wrap gap-1">
          {["NEW", "UX", "HOT", "UI", "TOP", "3 MIN", "PRO", "LAW"].map((label) => (
            <span key={label} className="rounded-full border border-[#EBEBEB] bg-[#F7F7F7] px-2 py-0.5 text-[9px] text-[#717171]">
              {label}
            </span>
          ))}
        </div>
      )

    case "navigation":
      return good ? (
        <div className="w-full space-y-1">
          {["Dashboard", "All reviews", "Knowledge"].map((item, idx) => (
            <div
              key={item}
              className={cn(
                "rounded-md px-2.5 py-1 text-[11px] font-medium",
                idx === 2 ? "bg-[#F7F7F7] text-[#222]" : "text-[#717171]",
              )}
            >
              {item}
            </div>
          ))}
        </div>
      ) : (
        <div className="flex w-full items-center gap-1 overflow-hidden">
          {["Home/Main", "Review Hub List", "More Stuff"].map((item) => (
            <span key={item} className="whitespace-nowrap px-1 text-[10px] text-[#717171]">
              {item}
            </span>
          ))}
        </div>
      )

    case "content-hierarchy":
      return good ? (
        <div className="w-full space-y-1.5">
          <div className="text-[12px] font-semibold text-[#222]">Key takeaway first</div>
          <div className="h-1.5 w-full rounded-full bg-[var(--border)]" />
          <div className="h-1.5 w-4/5 rounded-full bg-[var(--border)]" />
        </div>
      ) : (
        <div className="w-full space-y-1">
          {[1, 2, 3, 4].map((line) => (
            <div key={line} className="h-1.5 w-full rounded-full bg-[var(--border)]" />
          ))}
        </div>
      )

    case "mental-model":
      return good ? (
        <div className="flex w-full items-center justify-between gap-2 text-[11px] font-medium text-[#222]">
          <span className="rounded-lg bg-[#F7F7F7] px-2.5 py-1.5">Active</span>
          <span className="rounded-lg bg-[#F7F7F7] px-2.5 py-1.5">Archive</span>
        </div>
      ) : (
        <div className="flex w-full items-center justify-between gap-2 font-mono text-[10px] text-[#717171]">
          <span className="rounded-lg border border-[#EBEBEB] px-2 py-1">state=1</span>
          <span className="rounded-lg border border-[#EBEBEB] px-2 py-1">flag_arc</span>
        </div>
      )

    case "journey":
      return good ? (
        <div className="flex w-full items-center justify-between text-[10px] font-medium text-[#222]">
          <span>Invite</span>
          <ChevronRight className="size-3 text-[#717171]" />
          <span>Review</span>
          <ChevronRight className="size-3 text-[#717171]" />
          <span className="text-[#008A5B]">Saved</span>
        </div>
      ) : (
        <div className="flex w-full items-center justify-between text-[10px] text-[#717171]">
          <span>Invite</span>
          <span className="text-[#D93B3B]">?</span>
          <span>Screen</span>
        </div>
      )

    case "bias":
      return good ? (
        <div className="w-full rounded-lg border border-[#EBEBEB] p-2.5 text-[11px] leading-4 text-[#222]">
          “Where did you hesitate while completing this task?”
        </div>
      ) : (
        <div className="w-full rounded-lg border border-[#EBEBEB] p-2.5 text-[11px] leading-4 text-[#717171]">
          “Isn’t this new layout way cleaner and easier?”
        </div>
      )

    case "ucd":
      return good ? (
        <div className="w-full space-y-1.5">
          <span className="text-[10px] font-semibold text-[#008A5B]">User goal</span>
          <p className="text-[11px] leading-4 text-[#222]">Help reviewers spot target size issues faster.</p>
        </div>
      ) : (
        <div className="w-full space-y-1.5">
          <span className="text-[10px] font-semibold text-[#717171]">Extra feature</span>
          <p className="text-[11px] leading-4 text-[#717171]">Add 12 toggles nobody requested yet.</p>
        </div>
      )

    case "design-thinking":
      return good ? (
        <div className="flex w-full items-center justify-between text-[10px] font-medium text-[#222]">
          <span className="rounded bg-[#F7F7F7] px-2 py-1">Sketch</span>
          <ArrowLeft className="size-3 rotate-180 text-[#717171]" />
          <span className="rounded bg-[#F7F7F7] px-2 py-1">Test</span>
          <ArrowLeft className="size-3 rotate-180 text-[#717171]" />
          <span className="rounded bg-[#222] px-2 py-1 text-white">Polish</span>
        </div>
      ) : (
        <div className="flex w-full items-center justify-center">
          <span className="rounded-lg bg-[#222] px-3 py-1.5 text-[10px] font-medium text-white">
            Polish v1 (untested)
          </span>
        </div>
      )
  }
}
