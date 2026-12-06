"use client"

import { useEffect, useState } from "react"
import { Plus, X } from "lucide-react"
import { toast } from "sonner"
import { ConfirmDialog, EmptyState, NativeSelect, RowMenu } from "@/components/common"
import { SettingsSection } from "@/components/settings/section"
import { Button } from "@/components/ui/button"
import { PRIORITIES } from "@/lib/constants"
import { tap } from "@/lib/presentation"
import {
  deleteCriterion,
  duplicateCriterion,
  reorderCriterion,
  saveCriterion,
  useWorkspace,
} from "@/lib/store"
import { cn } from "@/lib/utils"
import type { Criterion, CriterionDraft, Priority } from "@/lib/types"

const blank = (): CriterionDraft => ({
  name: "",
  category: "UX",
  description: "",
  guidance: "",
  priority: "medium",
  active: true,
})

export function CriteriaManager() {
  const { criteria, reviews, user } = useWorkspace()
  const [draft, setDraft] = useState<CriterionDraft | null>(null)
  const [saving, setSaving] = useState(false)
  const [removeId, setRemoveId] = useState<string | null>(null)
  if (!user) return null

  const shown = [...criteria].sort((a, b) => a.order - b.order)

  async function act(result: Promise<{ ok: boolean; message?: string }>) {
    const settled = await result
    if (!settled.message) return settled
    if (settled.ok) toast.success(settled.message)
    else toast.error(settled.message)
    return settled
  }

  function open(item?: Criterion) {
    setDraft(item ? {
      id: item.id,
      name: item.name,
      category: item.category,
      description: item.description,
      guidance: item.guidance,
      priority: item.priority,
      active: item.active,
    } : blank())
  }

  return (
    <>
      <SettingsSection
        title="Criteria"
        description="Reusable checks so a reviewer does not learn a new list for every project. Inactive criteria stay out of new reviews."
        action={<Button onClick={() => open()}><Plus /> New criterion</Button>}
      >
      {shown.length === 0 ? (
        <EmptyState />
      ) : (
        <ul className="divide-y divide-[#EBEBEB]">
          {shown.map((item, index) => {
            const used = reviews.filter((review) => review.criteriaIds.includes(item.id)).length
            return (
              <li key={item.id} className="flex items-start gap-4 px-6 py-3 transition-colors hover:bg-[#F7F7F7]">
                <span className="w-10 shrink-0 pt-1 text-[13px] text-[#717171]">{String(item.order).padStart(2, "0")}</span>
                <button type="button" onClick={() => open(item)} className={cn("min-w-0 flex-1 text-left", tap)}>
                  <span className="flex flex-wrap items-center gap-2">
                    <span className="font-medium">{item.name}</span>
                    {!item.active ? <span className="text-[12px] text-[#717171]">Inactive</span> : null}
                  </span>
                  <span className="mt-1 block text-[14px] leading-6 text-[#717171]">{item.description}</span>
                  <span className="mt-1 block text-[12px] text-[#717171]">Used by {used} review{used === 1 ? "" : "s"}</span>
                </button>
                <RowMenu
                  label={`Actions for ${item.name}`}
                  items={[
                    { label: "Move up", disabled: index === 0, onClick: () => act(reorderCriterion(item.id, -1)) },
                    { label: "Move down", disabled: index === shown.length - 1, onClick: () => act(reorderCriterion(item.id, 1)) },
                    { label: "Duplicate", onClick: () => act(duplicateCriterion(item.id)) },
                    { label: "Edit", onClick: () => open(item) },
                    { label: "Remove", destructive: true, onClick: () => setRemoveId(item.id) },
                  ]}
                />
              </li>
            )
          })}
        </ul>
      )}
      </SettingsSection>

      {draft ? (
        <CriterionDialog
          draft={draft}
          saving={saving}
          onChange={setDraft}
          onClose={() => { if (!saving) setDraft(null) }}
          onSave={() => {
            if (saving) return
            setSaving(true)
            void (async () => {
              try {
                const result = await act(saveCriterion(draft))
                if (result?.ok) setDraft(null)
              } finally {
                setSaving(false)
              }
            })()
          }}
        />
      ) : null}
      <ConfirmDialog
        open={removeId !== null}
        title="Remove this criterion?"
        body={shown.find((item) => item.id === removeId) ? `${shown.find((item) => item.id === removeId)?.name} will leave the list for new reviews.` : "This criterion will leave the list."}
        confirmLabel="Remove criterion"
        onClose={() => setRemoveId(null)}
        onConfirm={() => {
          const id = removeId
          if (!id) return
          void (async () => {
            const result = await act(deleteCriterion(id))
            if (result?.ok) {
              setRemoveId(null)
              if (draft?.id === id) setDraft(null)
            }
          })()
        }}
      />
    </>
  )
}

function CriterionDialog({
  draft,
  saving,
  onChange,
  onClose,
  onSave,
}: {
  draft: CriterionDraft
  saving: boolean
  onChange: (draft: CriterionDraft) => void
  onClose: () => void
  onSave: () => void
}) {
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !saving) onClose()
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [onClose, saving])

  return (
    <div className="fixed inset-0 z-[80] overflow-y-auto px-4 py-6 sm:px-8">
      <button type="button" className="absolute inset-0 bg-black/40" aria-label="Close" onClick={onClose} />
      <div className="relative mx-auto flex min-h-full w-full max-w-[640px] items-center" onClick={(event) => { if (event.target === event.currentTarget) onClose() }}>
        <div role="dialog" aria-modal="true" aria-labelledby="criterion-title" className="relative max-h-[calc(100dvh-3rem)] w-full overflow-y-auto rounded-2xl bg-white p-6 shadow-[0_16px_48px_rgba(0,0,0,0.18)] sm:p-8">
          <button type="button" className={cn("absolute top-4 right-4 grid size-9 place-items-center rounded-full text-[#222] hover:bg-[#F7F7F7]", tap)} aria-label="Close" onClick={onClose}>
            <X className="size-5" />
          </button>
          <h2 id="criterion-title" className="pr-10 text-[28px] font-semibold tracking-tight text-[#222]">{draft.id ? "Edit criterion" : "New criterion"}</h2>
          <p className="mt-1 text-[14px] text-[#717171]">Say what to evaluate, then give reviewers the questions to ask.</p>
          <form className="mt-6" autoComplete="off" onSubmit={(event) => { event.preventDefault(); onSave() }}>
            <label className="field-label mt-1" htmlFor="criterion-name">Name</label>
            <input id="criterion-name" className="field" maxLength={80} value={draft.name} onChange={(event) => onChange({ ...draft, name: event.target.value })} />
            <label className="field-label" htmlFor="criterion-description">Description</label>
            <textarea id="criterion-description" className="field min-h-[96px]" maxLength={400} value={draft.description} onChange={(event) => onChange({ ...draft, description: event.target.value })} />
            <label className="field-label" htmlFor="criterion-guidance">Review guidance</label>
            <textarea id="criterion-guidance" className="field min-h-[96px]" maxLength={1000} value={draft.guidance} onChange={(event) => onChange({ ...draft, guidance: event.target.value })} />
            <label className="field-label" htmlFor="criterion-priority">Default priority</label>
            <NativeSelect id="criterion-priority" className="mt-1" value={draft.priority ?? ""} onChange={(event) => onChange({ ...draft, priority: (event.target.value || null) as Priority | null })}>
              <option value="">None</option>
              {PRIORITIES.map((item) => <option key={item} value={item}>{item}</option>)}
            </NativeSelect>
            <label className="mt-4 flex items-center justify-between gap-4 text-[14px] font-semibold">
              Active
              <button type="button" role="switch" aria-checked={draft.active} onClick={() => onChange({ ...draft, active: !draft.active })} className={cn("relative h-6 w-11 shrink-0 rounded-full", tap, draft.active ? "bg-[#222]" : "bg-[#D6D6D6]")}>
                <span className={cn("absolute top-0.5 size-5 rounded-full bg-white", draft.active ? "left-5" : "left-0.5")} />
              </button>
            </label>
            <div className="mt-5 flex flex-wrap justify-end gap-2">
              <button type="button" className={cn("btn", tap)} disabled={saving} onClick={onClose}>Cancel</button>
              <button type="submit" className={cn("btn btn-primary", tap)} disabled={saving}>{saving ? "Saving…" : "Save"}</button>
            </div>
          </form>
        </div>
      </div>
    </div>
  )
}
