"use client"

import { useEffect, useMemo, useState, useSyncExternalStore } from "react"
import Link from "next/link"
import { useRouter, useSearchParams } from "next/navigation"
import { Plus, X } from "lucide-react"
import { toast } from "sonner"
import { Avatar, NativeSelect, Spinner } from "@/components/common"
import { DEFAULT_REMINDER_MINUTES, REMINDER_OPTIONS } from "@/lib/constants"
import { dateInTimeZone, formatDay } from "@/lib/format"
import { tap } from "@/lib/presentation"
import { readWorkspace, refreshWorkspace, saveReview, useWorkspace } from "@/lib/store"
import { cn } from "@/lib/utils"
import type { ReviewDraft } from "@/lib/types"

type SendRequest = { key: string; date: string }

let sendRequest: SendRequest | null = null
const sendListeners = new Set<() => void>()

export function openSendDesign(date?: string) {
  sendRequest = { key: crypto.randomUUID(), date: date ?? "" }
  sendListeners.forEach((listener) => listener())
}

export function closeSendDesign() {
  sendRequest = null
  sendListeners.forEach((listener) => listener())
}

function subscribeSend(listener: () => void) {
  sendListeners.add(listener)
  return () => sendListeners.delete(listener)
}

function useSendRequest() {
  return useSyncExternalStore(subscribeSend, () => sendRequest, () => null)
}

export function SendDesignHost() {
  const request = useSendRequest()
  if (!request) return null
  return <SendDialog formKey={request.key} requestedDate={request.date} onClose={closeSendDesign} />
}

export function CreateReview() {
  const params = useSearchParams()
  const router = useRouter()
  const fresh = params.get("new") ?? "page"
  const date = params.get("date") ?? ""
  return <SendDialog formKey={fresh} requestedDate={date} onClose={() => router.push("/reviews")} />
}

export function SendDesignLink({ className, children, date }: { className?: string; children?: React.ReactNode; date?: string }) {
  return (
    <button type="button" className={cn("appearance-none border-0 bg-transparent p-0 font-[inherit] text-inherit", className)} onClick={() => openSendDesign(date)}>
      {children}
    </button>
  )
}

function SendDialog({ formKey, requestedDate, onClose }: { formKey: string; requestedDate: string; onClose: () => void }) {
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return
      if (document.querySelector("[role=listbox]")) return
      onClose()
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [onClose])
  return (
    <div className="fixed inset-0 z-[80] overflow-y-auto px-4 py-6 sm:px-8">
      <button type="button" className="absolute inset-0 bg-black/40" aria-label="Close" onClick={onClose} />
      <div className="relative mx-auto flex min-h-full w-full max-w-[880px] items-center" onClick={(event) => { if (event.target === event.currentTarget) onClose() }}>
        <div role="dialog" aria-modal="true" aria-labelledby="send-design-title" className="relative max-h-[calc(100dvh-3rem)] w-full overflow-y-auto rounded-2xl bg-white p-6 shadow-[0_16px_48px_rgba(0,0,0,0.18)] sm:p-8 md:p-10">
          <button type="button" className={cn("absolute top-4 right-4 grid size-9 place-items-center rounded-full text-[#222] hover:bg-[#F7F7F7]", tap)} aria-label="Close" onClick={onClose}>
            <X className="size-5" />
          </button>
          <SendForm key={formKey} requestedDate={requestedDate} onClose={onClose} />
        </div>
      </div>
    </div>
  )
}

function SendForm({ requestedDate, onClose }: { requestedDate: string; onClose: () => void }) {
  const router = useRouter()
  const { user, users, reviews, workspace } = useWorkspace()
  const [title, setTitle] = useState("")
  const [project, setProject] = useState("")
  const [figmaLinks, setFigmaLinks] = useState<string[]>([""])
  const [note, setNote] = useState("")
  const [reviewerIds, setReviewerIds] = useState<string[] | null>(null)
  const [query, setQuery] = useState("")
  const [sending, setSending] = useState(false)
  const [reminder, setReminder] = useState(() => {
    const current = String(workspace?.reminderHours ?? "")
    return REMINDER_OPTIONS.some((item) => item.value === current) ? Number(current) : DEFAULT_REMINDER_MINUTES
  })

  useEffect(() => {
    void refreshWorkspace({ quiet: true })
  }, [])

  const projects = useMemo(() => {
    const fromReviews = reviews.map((review) => review.project)
    return [...new Set([...(workspace?.projects ?? []), ...fromReviews])].filter(Boolean).sort()
  }, [reviews, workspace?.projects])

  if (!user || !workspace) return null
  const today = dateInTimeZone(workspace.timezone)
  const due = /^\d{4}-\d{2}-\d{2}$/.test(requestedDate) && requestedDate >= today ? requestedDate : today
  const signedIn = users.filter((person) => person.accountStatus === "active" && person.id !== user.id)
  const selectedIds = reviewerIds ?? signedIn.map((person) => person.id)
  const selected = selectedIds.map((id) => signedIn.find((person) => person.id === id)).filter((person) => person !== undefined)
  const suggestions = query.trim()
    ? signedIn.filter((person) => !selectedIds.includes(person.id) && `${person.name} ${person.email}`.toLowerCase().includes(query.trim().toLowerCase())).slice(0, 6)
    : signedIn.filter((person) => !selectedIds.includes(person.id))

  function removeReviewer(id: string) {
    setReviewerIds((current) => (current ?? signedIn.map((person) => person.id)).filter((item) => item !== id))
  }

  function addReviewer(id: string) {
    setReviewerIds((current) => {
      const base = current ?? signedIn.map((person) => person.id)
      return base.includes(id) ? base : [...base, id]
    })
    setQuery("")
  }

  function updateLink(index: number, value: string) {
    setFigmaLinks((current) => current.map((item, itemIndex) => (itemIndex === index ? value : item)))
  }

  async function submit() {
    if (sending) return
    setSending(true)
    try {
    let ids = selectedIds
    if (reviewerIds === null) {
      await refreshWorkspace({ quiet: true })
      const latest = readWorkspace()
      if (latest && user) {
        ids = latest.users
          .filter((person) => person.accountStatus === "active" && person.id !== user.id)
          .map((person) => person.id)
      }
    }
    const links = figmaLinks.map((item) => item.trim()).filter(Boolean)
    const draft: ReviewDraft = {
      title,
      project,
      feature: "",
      description: note,
      ownerId: user!.id,
      figmaUrl: links[0] ?? "",
      designVersion: "",
      referenceUrls: links.slice(1),
      startDate: today,
      deadline: due,
      startTime: "",
      endTime: "",
      timezone: workspace!.timezone,
      reminderHours: reminder,
      shareFeedback: true,
      criteriaIds: [],
      reviewers: ids.map((userId) => ({ userId, focus: "General" })),
    }
    const result = await saveReview(draft, "publish")
    if (!result.ok) {
      toast.error(result.message)
      return
    }
    toast.success(result.message)
    onClose()
    if (result.id) router.push(`/reviews/${result.id}`)
    else router.push("/reviews")
    } finally {
      setSending(false)
    }
  }

  return (
    <div>
      <h1 id="send-design-title" className="pr-10 text-[28px] font-semibold tracking-tight text-[#222]">Send a design for review</h1>
      <p className="mt-1 text-[14px] text-[#717171]">
        {due === today
          ? "The review is due today, stamped with the time you send it."
          : `Due ${formatDay(due)}. It is sent today and stays open until that day.`}
      </p>
      <form className="mt-6" autoComplete="off" onSubmit={(event) => event.preventDefault()}>
        <label className="mt-1 block text-[13px] font-semibold">Project</label>
        <NativeSelect className="mt-1" name="ux-review-project" aria-label="Project" value={project} onChange={(event) => setProject(event.target.value)}>
          <option value="">Choose a project</option>
          {projects.map((item) => (
            <option key={item} value={item}>{item}</option>
          ))}
        </NativeSelect>
        {projects.length === 0 ? (
          <p className="mt-2 text-[13px] text-[#717171]">
            Add a project in <Link href="/settings?tab=projects" className="font-medium text-[#222] underline">Settings</Link> before sending.
          </p>
        ) : null}
        <label className="field-label">Review title</label>
        <input className="field" name="ux-review-title" autoComplete="off" value={title} onChange={(event) => setTitle(event.target.value)} placeholder="Access management flow" />
        <div className="mt-3.5 flex items-center justify-between gap-3">
          <label className="text-[13px] font-semibold">Figma links</label>
          <button
            type="button"
            className={cn("inline-flex items-center gap-1 text-[13px] font-medium", tap)}
            onClick={() => setFigmaLinks((current) => [...current, ""])}
          >
            <Plus className="size-3.5" />
            Add link
          </button>
        </div>
        <div className="mt-1 space-y-2">
          {figmaLinks.map((link, index) => (
            <div key={index} className="flex items-center gap-2">
              <input
                className="field mt-0 min-w-0 flex-1"
                name={`ux-review-figma-${index}`}
                autoComplete="off"
                value={link}
                onChange={(event) => updateLink(index, event.target.value)}
                placeholder="https://figma.com/design/…"
                aria-label={`Figma link ${index + 1}`}
              />
              {figmaLinks.length > 1 ? (
                <button type="button" className={cn("grid size-9 shrink-0 place-items-center rounded-full text-[#717171] hover:bg-[#F7F7F7]", tap)} aria-label={`Remove Figma link ${index + 1}`} onClick={() => setFigmaLinks((current) => current.filter((_, itemIndex) => itemIndex !== index))}>
                  <X className="size-4" />
                </button>
              ) : null}
            </div>
          ))}
        </div>
        <label className="field-label">Remind reviewers</label>
        <NativeSelect className="mt-1" aria-label="Remind reviewers" value={String(reminder)} onChange={(event) => setReminder(Number(event.target.value))}>
          {REMINDER_OPTIONS.map((item) => (
            <option key={item.value} value={item.value}>{item.label}</option>
          ))}
        </NativeSelect>
        <label className="field-label">Reviewers</label>
        <p className="text-[13px] text-[#717171]">Everyone who has signed in is included. Remove anyone who should sit this one out, then add them back from the field.</p>
        {signedIn.length === 0 ? (
          <p className="mt-3 text-[13px] text-[#717171]">No one else has signed in yet.</p>
        ) : (
          <>
            <div className="mt-2 flex flex-wrap items-center gap-1.5 rounded-[12px] border border-[#EBEBEB] bg-white px-2 py-2">
              {selected.map((person) => (
                <span key={person.id} className="inline-flex max-w-full items-center gap-1 rounded-full bg-[#F1F3F4] py-0.5 pr-1 pl-1 text-[13px] font-medium text-[#222]">
                  <Avatar user={person} size={26} />
                  <span className="truncate px-0.5">{person.name}</span>
                  <button type="button" className={cn("grid size-5 shrink-0 place-items-center rounded-full text-[#5F6368] hover:bg-[#E0E0E0]", tap)} aria-label={`Remove ${person.name}`} onClick={() => removeReviewer(person.id)}>
                    <X className="size-3" />
                  </button>
                </span>
              ))}
              <input
                className="min-w-[160px] flex-1 bg-transparent px-2 py-1 text-[14px] outline-none"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === "Enter" && suggestions[0]) {
                    event.preventDefault()
                    addReviewer(suggestions[0].id)
                  }
                  if (event.key === "Backspace" && !query && selected.length) removeReviewer(selected[selected.length - 1].id)
                }}
                placeholder={selected.length ? "" : "Add a reviewer"}
                aria-label="Add a reviewer"
              />
            </div>
            {suggestions.length ? (
              <ul className="mt-1 overflow-hidden rounded-[12px] border border-[#EBEBEB]">
                {suggestions.map((person) => (
                  <li key={person.id}>
                    <button type="button" className={cn("flex w-full items-center gap-2 px-3 py-2 text-left hover:bg-[#F7F7F7]", tap)} onClick={() => addReviewer(person.id)}>
                      <Avatar user={person} size={32} />
                      <span className="min-w-0">
                        <span className="block truncate text-[14px]">{person.name}</span>
                        <span className="block truncate text-[12px] text-[#717171]">{person.email}</span>
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            ) : null}
          </>
        )}
        <label className="field-label">Note to reviewers (optional)</label>
        <textarea className="field min-h-[76px]" name="ux-review-note" autoComplete="off" value={note} onChange={(event) => setNote(event.target.value)} />
        <p className="mt-4 text-[13px] text-[#717171]">
          {selected.length} reviewer{selected.length === 1 ? "" : "s"} will be invited
        </p>
        <div className="mt-5 flex flex-wrap justify-end gap-2">
          <button type="button" className={cn("btn", tap)} onClick={onClose}>Cancel</button>
          <button type="button" className={cn("btn btn-primary inline-flex items-center gap-2", tap)} disabled={sending} onClick={() => void submit()}>
            {sending ? <Spinner /> : null}
            {sending ? "Sending…" : "Send to reviewers"}
          </button>
        </div>
      </form>
    </div>
  )
}
