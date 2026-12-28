"use client"

import { useEffect, useMemo, useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { toast } from "sonner"
import { ArrowLeft, Check, ExternalLink, Plus, X } from "lucide-react"
import { Avatar, EmptyState, NativeSelect, PhasePill, RowMenu, SeverityPill, Spinner, pageWrap } from "@/components/common"
import { DEFAULT_REMINDER_MINUTES, REMINDER_OPTIONS } from "@/lib/constants"
import { assignedReviewers, isManager, phaseOf, reviewProgress, reviewToDraft, visibleFeedback } from "@/lib/domain"
import { windowLabel } from "@/lib/format"
import { SEVERITY_META, tap } from "@/lib/presentation"
import {
  publishReview,
  deleteFeedback,
  refreshWorkspace,
  respondToFeedback,
  saveFeedback,
  saveReview,
  setLifecycle,
  useWorkspace,
} from "@/lib/store"
import { cn } from "@/lib/utils"
import type { Feedback, Review, Severity } from "@/lib/types"

export function ReviewWorkspace({ id }: { id: string }) {
  const router = useRouter()
  const { user, users, reviews, criteria, feedback } = useWorkspace()
  const [editingDetails, setEditingDetails] = useState(false)
  const review = reviews.find((item) => item.id === id)
  if (!user || !review) {
    return (
      <div className={pageWrap()}>
        <p className="text-[15px]">That review is no longer here.</p>
        <Link href="/reviews" className="mt-3 inline-block text-[14px] font-semibold underline">Back to reviews</Link>
      </div>
    )
  }
  const phase = phaseOf(review)
  const owner = users.find((person) => person.id === review.ownerId)
  const manager = isManager(user, review)
  const notes = visibleFeedback(review, user, feedback).filter((item) => item.status !== "draft")
  const displayNotes = groupFeedbackNotes(notes, criteria)
  const activeCriteria = criteria.filter((item) => item.active).sort((a, b) => a.order - b.order)
  const assigned = assignedReviewers(review)
  const progress = reviewProgress(review)
  const ownsDesign = user.id === review.ownerId
  const links = [review.figmaUrl, ...review.referenceUrls].filter(Boolean)

  async function act(result: Promise<{ ok: boolean; message?: string }>) {
    const settled = await result
    if (settled.ok) toast.success(settled.message || "Saved.")
    else toast.error(settled.message)
    return settled
  }

  async function copyLink() {
    const url = `${window.location.origin}/reviews/${review!.id}`
    try {
      await navigator.clipboard.writeText(url)
      toast.success("Review link copied.")
    } catch {
      toast.error("Could not copy the link.")
    }
  }

  return (
    <div className={pageWrap("max-w-[1120px]")}>
      <button type="button" className={cn("mb-5 inline-flex items-center gap-1 text-[13px] font-medium text-[#717171]", tap)} onClick={() => router.push("/reviews")}>
        <ArrowLeft className="size-4" /> All reviews
      </button>

      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0 flex-1">
          <h1 className="text-[28px] font-semibold tracking-tight break-words text-[#222] md:text-[30px]">{review.title}</h1>
          <p className="mt-2 text-[14px] text-[#717171]">
            {[review.project, review.feature, owner?.name, windowLabel(review.startDate, review.deadline)].filter(Boolean).join(" · ")}
          </p>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          {manager && review.lifecycle === "draft" ? (
            <button type="button" className={cn(solidBtn, tap)} onClick={() => act(publishReview(review.id))}>Publish</button>
          ) : null}
          {manager && review.lifecycle === "open" ? (
            <button type="button" className={cn(solidBtn, tap)} onClick={() => act(setLifecycle(review.id, "completed"))}>Close review</button>
          ) : null}
          {manager && (review.lifecycle === "completed" || review.lifecycle === "archived") ? (
            <button type="button" className={cn(solidBtn, tap)} onClick={() => act(setLifecycle(review.id, "open"))}>Reopen</button>
          ) : null}
          <RowMenu
            label="Review actions"
            items={[
              ...(ownsDesign && review.lifecycle === "open"
                ? [{ label: "Edit Details", onClick: () => setEditingDetails(true) }]
                : []),
              { label: "Copy Link", onClick: () => { void copyLink() } },
              ...(manager && review.lifecycle !== "draft" && review.lifecycle !== "archived"
                ? [{ label: "Archive", onClick: () => { void act(setLifecycle(review.id, "archived")) } }]
                : []),
            ]}
          />
        </div>
      </div>

      {editingDetails ? <EditSentDetails review={review} onClose={() => setEditingDetails(false)} /> : null}

      <div className="mt-4 flex flex-wrap items-center gap-2">
        <PhasePill phase={phase} />
        {links.map((link, index) => (
          <a key={`${link}-${index}`} href={link} target="_blank" rel="noreferrer" className={cn(linkPill, tap)}>
            {links.length > 1 ? `Open design ${index + 1} in Figma` : "Open in Figma"}
            <ExternalLink className="size-3.5" />
          </a>
        ))}
      </div>

      {links.length === 0 ? <p className="mt-4 text-[14px] text-[#717171]">No Figma link yet.</p> : null}
      {review.description ? <p className="mt-5 max-w-[68ch] text-[15px] leading-7 text-[#3C3C3C]">{review.description}</p> : null}

      <div className="mt-8 grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_300px]">
        <section className="min-w-0">
          <h2 className="text-[18px] font-semibold">{displayNotes.length > 0 ? `Feedback(${displayNotes.length})` : "Feedback"}</h2>
          <ul className="mt-2">
            {displayNotes.length === 0 ? <li><EmptyState /></li> : null}
            {displayNotes.map(({ item, groupedItems, criteriaNames }) => (
              <Note
                key={item.id}
                item={item}
                groupedItems={groupedItems}
                canEdit={review.lifecycle === "open" && item.authorId === user.id && !ownsDesign}
                canComment={review.lifecycle === "open" && ownsDesign}
                criteriaNames={criteriaNames}
                author={users.find((person) => person.id === item.authorId)?.name ?? "Someone"}
                criteria={criteria
                  .filter((entry) => entry.active || groupedItems.some((groupedItem) => groupedItem.criterionId === entry.id || groupedItem.criterionIds?.includes(entry.id)))
                  .sort((a, b) => a.order - b.order)
                  .map((entry) => ({ id: entry.id, name: entry.name }))}
              />
            ))}
          </ul>
          {review.lifecycle === "open" && !ownsDesign ? (
            <PointForm reviewId={review.id} criteria={activeCriteria.map((item) => ({ id: item.id, name: item.name }))} />
          ) : null}
          {review.lifecycle === "open" && ownsDesign ? (
            <p className="mt-4 text-[13px] text-[#717171]">You sent this design. Comment on the feedback instead of reviewing it.</p>
          ) : null}
        </section>

        <aside className="rounded-3xl bg-[#F6F7F8] p-5 lg:sticky lg:top-6">
          <div className="flex items-end justify-between gap-3">
            <h2 className="text-[15px] font-semibold">Progress</h2>
            <p className="text-[28px] font-semibold leading-none tracking-tight">{progress.percent}%</p>
          </div>
          <div className="mt-4 h-2 overflow-hidden rounded-full bg-white" role="meter" aria-valuenow={progress.percent} aria-valuemin={0} aria-valuemax={100} aria-label={`${progress.percent}% complete`}>
            <div
              className="h-full rounded-full"
              style={{
                width: `${Math.max(0, Math.min(100, progress.percent))}%`,
                background: progress.percent >= 100 ? "#1F9D55" : "linear-gradient(90deg, #F6D365, #F5A524)",
              }}
            />
          </div>
          <p className="mt-2 text-[12px] text-[#717171]">
            {`${progress.done} of ${progress.total} reviewers completed`}
          </p>
          {assigned.length > 0 ? (
            <ul className="mt-4 space-y-3">
              {assigned.map((assignment) => {
                const person = users.find((entry) => entry.id === assignment.userId)
                const count = notes.filter((item) => item.authorId === assignment.userId).length
                const reviewed = assignment.status === "completed"
                return (
                  <li key={assignment.userId} className="flex items-center gap-3">
                    {person ? <Avatar user={person} size={44} link /> : null}
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[14px] font-medium">{person?.name ?? "Reviewer"}</p>
                      <p className="text-[12px] leading-4">
                        <span className={reviewed ? "text-[#1F9D55]" : "text-[#8A8A8A]"}>{reviewed ? "Reviewed" : "Pending review"}</span>
                        {count > 0 ? <span className="text-[#717171]">{` - ${count} feedback`}</span> : null}
                      </p>
                    </div>
                  </li>
                )
              })}
            </ul>
          ) : null}
        </aside>
      </div>
    </div>
  )
}

const quietBtn = "inline-flex h-9 items-center gap-1.5 rounded-full border border-[#E6E6E6] bg-white px-3.5 text-[13px] font-medium text-[#222]"
const solidBtn = "inline-flex h-9 items-center rounded-full bg-[#111] px-4 text-[13px] font-semibold text-white"
const linkPill = "inline-flex h-7 items-center gap-1 rounded-full border border-[#D5E4FF] bg-[#F3F7FF] px-2.5 text-[12px] font-medium text-[#2F6FED]"

function EditSentDetails({ review, onClose }: { review: Review; onClose: () => void }) {
  const { users, reviews, workspace } = useWorkspace()
  const [project, setProject] = useState(review.project)
  const [title, setTitle] = useState(review.title)
  const [figmaLinks, setFigmaLinks] = useState(() => {
    const links = [review.figmaUrl, ...review.referenceUrls].map((item) => item.trim()).filter(Boolean)
    return links.length ? links : [""]
  })
  const [reminder, setReminder] = useState(() => {
    const current = String(review.reminderHours ?? "")
    return REMINDER_OPTIONS.some((item) => item.value === current) ? Number(current) : DEFAULT_REMINDER_MINUTES
  })
  const [reviewerIds, setReviewerIds] = useState<string[]>(() =>
    review.reviewers.map((item) => item.userId).filter((id) => id !== review.ownerId),
  )
  const [query, setQuery] = useState("")
  const [note, setNote] = useState(review.description)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    void refreshWorkspace({ quiet: true })
  }, [])

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "Escape" || saving) return
      if (document.querySelector("[role=listbox]")) return
      onClose()
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [onClose, saving])

  const projects = useMemo(() => {
    const fromReviews = reviews.map((item) => item.project)
    return [...new Set([...(workspace?.projects ?? []), ...fromReviews, review.project])].filter(Boolean).sort()
  }, [reviews, workspace?.projects, review.project])

  const eligibleUsers = users.filter(
    (person) => person.id !== review.ownerId && (person.accountStatus === "active" || reviewerIds.includes(person.id)),
  )
  const selected = reviewerIds
    .map((id) => eligibleUsers.find((person) => person.id === id))
    .filter((person) => person !== undefined)
  const trimmedQuery = query.trim().toLowerCase()
  const suggestions = trimmedQuery
    ? eligibleUsers
        .filter((person) => !reviewerIds.includes(person.id) && `${person.name} ${person.email}`.toLowerCase().includes(trimmedQuery))
        .slice(0, 6)
    : eligibleUsers.filter((person) => !reviewerIds.includes(person.id))

  function removeReviewer(id: string) {
    setReviewerIds((current) => current.filter((item) => item !== id))
  }

  function addReviewer(id: string) {
    setReviewerIds((current) => (current.includes(id) ? current : [...current, id]))
    setQuery("")
  }

  function updateLink(index: number, value: string) {
    setFigmaLinks((current) => current.map((item, itemIndex) => (itemIndex === index ? value : item)))
  }

  async function save() {
    if (saving) return
    setSaving(true)
    const links = figmaLinks.map((item) => item.trim()).filter(Boolean)
    const existingFocus = new Map(review.reviewers.map((item) => [item.userId, item.focus]))
    const draft = reviewToDraft(review)
    draft.project = project
    draft.title = title
    draft.figmaUrl = links[0] ?? ""
    draft.referenceUrls = links.slice(1)
    draft.reminderHours = reminder
    draft.reviewers = reviewerIds.map((userId) => ({
      userId,
      focus: existingFocus.get(userId) ?? "General",
    }))
    draft.description = note
    const result = await saveReview(draft, "publish", review.id)
    setSaving(false)
    if (result.ok) {
      toast.success(result.message || "Changes saved.")
      onClose()
    } else toast.error(result.message || "Could not save those changes.")
  }

  return (
    <div className="fixed inset-0 z-[80] overflow-y-auto px-4 py-6 sm:px-8">
      <button type="button" className="absolute inset-0 bg-black/40" aria-label="Close" onClick={() => { if (!saving) onClose() }} />
      <div className="relative mx-auto flex min-h-full w-full max-w-[880px] items-center" onClick={(event) => { if (event.target === event.currentTarget && !saving) onClose() }}>
        <div role="dialog" aria-modal="true" aria-labelledby="edit-sent-title" className="relative max-h-[calc(100dvh-3rem)] w-full overflow-y-auto rounded-2xl bg-white p-6 shadow-[0_16px_48px_rgba(0,0,0,0.18)] sm:p-8 md:p-10">
          <button type="button" className={cn("absolute top-4 right-4 grid size-9 place-items-center rounded-full text-[#222] hover:bg-[#F7F7F7]", tap)} aria-label="Close" onClick={() => { if (!saving) onClose() }}>
            <X className="size-5" />
          </button>
          <h2 id="edit-sent-title" className="pr-10 text-[28px] font-semibold tracking-tight text-[#222]">Edit review details</h2>
          <p className="mt-1 text-[14px] text-[#717171]">Update the project, title, Figma links, reminders, reviewers, or note.</p>
          <form className="mt-6" autoComplete="off" onSubmit={(event) => { event.preventDefault(); void save() }}>
            <label className="mt-1 block text-[13px] font-semibold">Project</label>
            <NativeSelect className="mt-1" name="ux-review-project" aria-label="Project" value={project} onChange={(event) => setProject(event.target.value)}>
              <option value="">Choose a project</option>
              {projects.map((item) => (
                <option key={item} value={item}>{item}</option>
              ))}
            </NativeSelect>
            <label className="field-label" htmlFor="edit-review-title">Review title</label>
            <input id="edit-review-title" className="field" name="ux-review-title" autoComplete="off" value={title} onChange={(event) => setTitle(event.target.value)} placeholder="Access management flow" />
            <div className="mt-3.5 flex items-center justify-between gap-3">
              <label className="text-[13px] font-semibold">Figma links</label>
              <button type="button" className={cn("inline-flex items-center gap-1 text-[13px] font-medium", tap)} onClick={() => setFigmaLinks((current) => [...current, ""])}>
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
            <p className="text-[13px] text-[#717171]">Remove anyone who should sit this one out, or add people back from the field.</p>
            {eligibleUsers.length === 0 ? (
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
            <label className="field-label" htmlFor="edit-review-note">Note to reviewers (optional)</label>
            <textarea id="edit-review-note" className="field min-h-[76px]" name="ux-review-note" autoComplete="off" value={note} onChange={(event) => setNote(event.target.value)} />
            <p className="mt-4 text-[13px] text-[#717171]">
              {selected.length} reviewer{selected.length === 1 ? "" : "s"} invited
            </p>
            <div className="mt-5 flex flex-wrap justify-end gap-2">
              <button type="button" className={cn("btn", tap)} disabled={saving} onClick={onClose}>Cancel</button>
              <button type="submit" className={cn("btn btn-primary inline-flex items-center gap-2", tap)} disabled={saving}>
                {saving ? <Spinner /> : null}
                {saving ? "Saving…" : "Save changes"}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  )
}

function groupFeedbackNotes(notes: Feedback[], criteria: { id: string; name: string; order: number }[]) {
  const groups: { item: Feedback; groupedItems: Feedback[] }[] = []
  const signatures = new Map<string, number[]>()
  for (const item of notes) {
    if (item.criterionIds?.length) {
      groups.push({ item, groupedItems: [item] })
      continue
    }
    const signature = JSON.stringify([
      item.reviewId,
      item.authorId,
      item.observation,
      item.feedback,
      item.recommendation,
      item.severity,
      item.figmaLink,
      item.status,
      item.ownerResponse,
      item.ownerResponseAt ?? "",
    ])
    const timestamp = Date.parse(item.createdAt)
    const matchingGroups = signatures.get(signature) ?? []
    const matchIndex = matchingGroups.find((index) => {
      const group = groups[index]
      const groupTimestamp = Date.parse(group.item.createdAt)
      return Number.isFinite(timestamp) && Number.isFinite(groupTimestamp) &&
        Math.abs(timestamp - groupTimestamp) <= 60_000 &&
        !group.groupedItems.some((entry) => entry.criterionId === item.criterionId)
    })
    if (matchIndex === undefined) {
      const index = groups.push({ item, groupedItems: [item] }) - 1
      signatures.set(signature, [...matchingGroups, index])
    } else {
      groups[matchIndex].groupedItems.push(item)
    }
  }
  return groups.map((group) => ({
    ...group,
    criteriaNames: [...new Set(group.groupedItems.flatMap((item) => item.criterionIds?.length ? item.criterionIds : [item.criterionId]))]
      .sort((left, right) => (criteria.find((item) => item.id === left)?.order ?? 0) - (criteria.find((item) => item.id === right)?.order ?? 0))
      .map((id) => criteria.find((item) => item.id === id)?.name ?? "Criterion"),
  }))
}

function Note({
  item,
  groupedItems,
  canEdit,
  canComment,
  criteriaNames,
  author,
  criteria,
}: {
  item: Feedback
  groupedItems: Feedback[]
  canEdit: boolean
  canComment: boolean
  criteriaNames: string[]
  author: string
  criteria: { id: string; name: string }[]
}) {
  const [editing, setEditing] = useState(false)
  const [criterionIds, setCriterionIds] = useState(() => [...new Set(groupedItems.flatMap((entry) => entry.criterionIds?.length ? entry.criterionIds : [entry.criterionId]))])
  const [observation, setObservation] = useState(item.observation)
  const [recommendation, setRecommendation] = useState(item.recommendation)
  const [severity, setSeverity] = useState<Severity>(item.severity)
  const [figmaLink, setFigmaLink] = useState(item.figmaLink)

  function startEdit() {
    setCriterionIds([...new Set(groupedItems.flatMap((entry) => entry.criterionIds?.length ? entry.criterionIds : [entry.criterionId]))])
    setObservation(item.observation)
    setRecommendation(item.recommendation)
    setSeverity(item.severity)
    setFigmaLink(item.figmaLink)
    setEditing(true)
  }

  async function save() {
    if (!criterionIds.length) {
      toast.error("Choose at least one criterion.")
      return
    }
    const result = await saveFeedback(
      {
        id: item.id,
        reviewId: item.reviewId,
        criterionId: criterionIds[0],
        criterionIds,
        observation,
        feedback: item.feedback,
        recommendation,
        severity,
        figmaLink,
      },
      "submit",
    )
    if (!result.ok) {
      toast.error(result.message)
      return
    }
    for (const duplicate of groupedItems) {
      if (duplicate.id === item.id) continue
      const removed = await deleteFeedback(duplicate.id)
      if (!removed.ok) {
        toast.error(removed.message || "The feedback was updated, but duplicate cleanup did not finish.")
        return
      }
    }
    toast.success(result.message || "Feedback updated.")
    setEditing(false)
  }

  async function remove() {
    for (const entry of groupedItems) {
      const removed = await deleteFeedback(entry.id)
      if (!removed.ok) {
        toast.error(removed.message || "Could not delete that feedback.")
        return
      }
    }
    toast.success("Feedback deleted.")
  }

  return (
    <li className="group/note border-b border-[#EFEFEF] py-6">
      {editing ? (
        <div>
          <CriteriaTags criteria={criteria} selected={criterionIds} onChange={setCriterionIds} />
          <label className="field-label">What you noticed</label>
          <textarea className="field min-h-[72px]" value={observation} onChange={(event) => setObservation(event.target.value)} />
          <label className="field-label">Recommendation</label>
          <textarea className="field min-h-[64px]" value={recommendation} onChange={(event) => setRecommendation(event.target.value)} />
          <label className="field-label">Severity</label>
          <div className="mt-1 flex flex-wrap gap-2">
            {(Object.keys(SEVERITY_META) as Severity[]).map((level) => (
              <button key={level} type="button" className={cn("chip", severity === level && "chip-on", tap)} onClick={() => setSeverity(level)}>
                {SEVERITY_META[level].label}
              </button>
            ))}
          </div>
          <label className="field-label">Figma comment link (optional)</label>
          <input className="field" value={figmaLink} onChange={(event) => setFigmaLink(event.target.value)} placeholder="https://" />
          <div className="mt-4 flex justify-end gap-2">
            <button type="button" className={cn(quietBtn, tap)} onClick={() => setEditing(false)}>Cancel</button>
            <button type="button" className={cn(solidBtn, tap)} onClick={() => void save()}>Save</button>
          </div>
        </div>
      ) : (
        <>
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <p className="text-[15px] font-medium leading-6 text-[#222]">{item.observation}</p>
              <p className="mt-1 text-[13px] text-[#717171]">{author} · {criteriaNames.join(", ")}</p>
            </div>
            {canEdit ? (
              <RowMenu
                label="Feedback actions"
                className="shrink-0 text-[#222] focus-visible:opacity-100 [@media(hover:hover)]:opacity-0 [@media(hover:hover)]:group-hover/note:opacity-100"
                items={[
                  { label: "Edit", onClick: startEdit },
                  { label: "Delete", destructive: true, onClick: () => { void remove() } },
                ]}
              />
            ) : null}
          </div>
          {item.recommendation ? <p className="mt-3 max-w-[68ch] text-[14px] leading-6 text-[#3C3C3C]">{item.recommendation}</p> : null}
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <SeverityPill severity={item.severity} />
            {item.figmaLink ? (
              <a href={item.figmaLink} target="_blank" rel="noreferrer" className={cn(linkPill, tap)}>Figma comment</a>
            ) : null}
          </div>
          <OwnerComment item={item} canComment={canComment} />
        </>
      )}
    </li>
  )
}

function OwnerComment({ item, canComment }: { item: Feedback; canComment: boolean }) {
  const [open, setOpen] = useState(false)
  const [text, setText] = useState(item.ownerResponse)

  async function save() {
    const result = await respondToFeedback(item.id, text)
    if (!result.ok) {
      toast.error(result.message)
      return
    }
    toast.success(result.message || "Comment saved.")
    setOpen(false)
  }

  if (!item.ownerResponse && !canComment) return null

  return (
    <div className="mt-4 rounded-2xl bg-[#F6F7F8] px-4 py-3">
      {item.ownerResponse && !open ? (
        <p className="text-[14px] leading-5"><span className="font-medium">Comment. </span>{item.ownerResponse}</p>
      ) : null}
      {canComment && !open ? (
        <button type="button" className={cn("flex min-h-10 w-full items-center text-left text-[13px] font-semibold leading-5", tap)} onClick={() => { setText(item.ownerResponse); setOpen(true) }}>
          {item.ownerResponse ? "Edit comment" : "Leave a comment"}
        </button>
      ) : null}
      {open ? (
        <div>
          <label className="field-label mt-0">Comment</label>
          <textarea className="field min-h-[64px]" value={text} onChange={(event) => setText(event.target.value)} />
          <div className="mt-3 flex justify-end gap-2">
            <button type="button" className={cn("btn", tap)} onClick={() => setOpen(false)}>Cancel</button>
            <button type="button" className={cn("btn btn-primary", tap)} onClick={() => void save()}>Save comment</button>
          </div>
        </div>
      ) : null}
    </div>
  )
}

function CriteriaTags({
  criteria,
  selected,
  onChange,
}: {
  criteria: { id: string; name: string }[]
  selected: string[]
  onChange: (ids: string[]) => void
}) {
  return (
    <div>
      <p className="field-label mt-0">Criteria</p>
      <p className="text-[13px] leading-5 text-[#717171]">Select all that apply.</p>
      {criteria.length === 0 ? <p className="mt-2 text-[13px] text-[#717171]">No active criteria yet. Add them in Settings.</p> : null}
      <div className="mt-2 flex flex-wrap gap-2" role="group" aria-label="Criteria, select all that apply">
        {criteria.map((item) => {
          const on = selected.includes(item.id)
          return (
            <button
              key={item.id}
              type="button"
              aria-pressed={on}
              className={cn("chip", on && "chip-selected", tap)}
              onClick={() => onChange(on ? selected.filter((id) => id !== item.id) : [...selected, item.id])}
            >
              {on ? <Check className="size-3.5" aria-hidden /> : null}
              {item.name}
            </button>
          )
        })}
      </div>
    </div>
  )
}

function PointForm({ reviewId, criteria }: { reviewId: string; criteria: { id: string; name: string }[] }) {
  const [open, setOpen] = useState(false)
  const [criterionIds, setCriterionIds] = useState<string[]>([])
  const [observation, setObservation] = useState("")
  const [recommendation, setRecommendation] = useState("")
  const [severity, setSeverity] = useState<Severity>("major")
  const [figmaLink, setFigmaLink] = useState("")

  async function submit() {
    const selectedCriterionIds = criterionIds.filter((id) => criteria.some((item) => item.id === id))
    if (!selectedCriterionIds.length) {
      toast.error(criteria.length ? "Choose at least one criterion." : "Add a criterion in Settings before leaving feedback.")
      return
    }
    const result = await saveFeedback(
      {
        reviewId,
        criterionId: selectedCriterionIds[0],
        criterionIds: selectedCriterionIds,
        observation,
        feedback: "",
        recommendation,
        severity,
        figmaLink,
      },
      "submit",
    )
    if (!result.ok) {
      toast.error(result.message)
      return
    }
    toast.success(result.message || "Feedback submitted.")
    setCriterionIds([])
    setObservation("")
    setRecommendation("")
    setFigmaLink("")
    setOpen(false)
  }

  if (!open) {
    return (
      <button type="button" className={cn(solidBtn, "mt-2", tap)} onClick={() => setOpen(true)}>Add feedback</button>
    )
  }

  return (
    <div className="mt-2 rounded-3xl bg-[#F6F7F8] p-5">
      <CriteriaTags criteria={criteria} selected={criterionIds} onChange={setCriterionIds} />
      <label className="field-label">What you noticed</label>
      <textarea className="field min-h-[72px]" value={observation} onChange={(event) => setObservation(event.target.value)} />
      <label className="field-label">Recommendation</label>
      <textarea className="field min-h-[64px]" value={recommendation} onChange={(event) => setRecommendation(event.target.value)} />
      <label className="field-label">Severity</label>
      <div className="mt-1 flex flex-wrap gap-2">
        {(Object.keys(SEVERITY_META) as Severity[]).map((level) => (
          <button key={level} type="button" className={cn("chip", severity === level && "chip-on", tap)} onClick={() => setSeverity(level)}>
            {SEVERITY_META[level].label}
          </button>
        ))}
      </div>
      <label className="field-label">Figma comment link (optional)</label>
      <input className="field" value={figmaLink} onChange={(event) => setFigmaLink(event.target.value)} placeholder="https://" />
      <div className="mt-4 flex justify-end gap-2">
        <button type="button" className={cn("btn", tap)} onClick={() => setOpen(false)}>Cancel</button>
        <button type="button" className={cn("btn btn-primary", tap)} onClick={submit}>Submit point</button>
      </div>
    </div>
  )
}
