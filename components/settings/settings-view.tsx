"use client"

import { useEffect, useRef, useState, type ReactNode } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import { FolderOpen, ListChecks, Plus, Settings, Users } from "lucide-react"
import { toast } from "sonner"
import { CriteriaManager } from "@/components/criteria/criteria-manager"
import { PeopleManager } from "@/components/settings/people-manager"
import { SettingsSection } from "@/components/settings/section"
import { Avatar, ConfirmDialog, EmptyState, NativeSelect, RowMenu, pageWrap } from "@/components/common"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { REMINDER_OPTIONS, TIMEZONES, timezoneLabel } from "@/lib/constants"
import { tap } from "@/lib/presentation"
import { signOut } from "next-auth/react"
import { appearanceOf } from "@/lib/domain"
import { addProject, leaveWorkspace, removeProject, renameProject, resetDemo, setTheme, updateProfile, updateWorkspace, useWorkspace } from "@/lib/store"
import { cn } from "@/lib/utils"

const NAV = [
  { id: "general", label: "General", icon: Settings },
  { id: "people", label: "People", icon: Users },
  { id: "projects", label: "Projects", icon: FolderOpen },
  { id: "criteria", label: "Criteria", icon: ListChecks },
] as const

export function SettingsView() {
  const { user, workspace, reviews } = useWorkspace()
  const router = useRouter()
  const params = useSearchParams()
  const tab = NAV.some((item) => item.id === params.get("tab")) ? params.get("tab")! : "general"
  const [confirm, setConfirm] = useState(false)
  const [addingProject, setAddingProject] = useState(false)
  const [projectName, setProjectName] = useState("")
  const [savingProject, setSavingProject] = useState(false)
  const [editing, setEditing] = useState<string | null>(null)
  const [editName, setEditName] = useState("")
  const [savingEdit, setSavingEdit] = useState(false)
  const [pendingRemove, setPendingRemove] = useState<string | null>(null)
  useEffect(() => {
    if (!addingProject && !editing) return
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "Escape" || savingProject || savingEdit) return
      setAddingProject(false)
      setProjectName("")
      setEditing(null)
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [addingProject, editing, savingProject, savingEdit])
  if (!user || !workspace) return null

  function closeProject() {
    if (savingProject) return
    setProjectName("")
    setAddingProject(false)
  }

  function closeEdit() {
    if (savingEdit) return
    setEditing(null)
  }

  return (
    <div className={pageWrap()}>
      <div className="grid items-start gap-8 md:grid-cols-[200px_minmax(0,1fr)] md:gap-12">
        <nav aria-label="Settings">
          <p className="px-3 text-[12px] font-medium text-[#8A8A8A]">Workspace</p>
          <div className="mt-2 space-y-0.5">
            {NAV.map((item) => {
              const Icon = item.icon
              const active = tab === item.id
              return (
                <button
                  key={item.id}
                  type="button"
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "flex h-9 w-full items-center gap-2.5 rounded-lg px-3 text-left text-[14px]",
                    active ? "bg-[#F2F2F2] font-medium text-[#222]" : "text-[#222] hover:bg-[#F7F7F7]",
                    tap,
                  )}
                  onClick={() => router.replace(`/settings?tab=${item.id}`)}
                >
                  <Icon className="size-4 shrink-0" strokeWidth={1.75} />
                  {item.label}
                </button>
              )
            })}
          </div>
        </nav>
        <div className="min-w-0">
          <h1 className="text-[28px] font-semibold tracking-tight text-[#222] md:text-[30px]">Settings</h1>
      {tab === "projects" ? (
        <SettingsSection
          title="Projects"
          description="Projects you can choose when you send a design."
          action={
            <Button type="button" onClick={() => setAddingProject(true)}>
              <Plus />
              Add project
            </Button>
          }
        >
          {workspace.projects.length === 0 ? (
            <EmptyState />
          ) : (
            <ul className="divide-y divide-[var(--border)]">
              {workspace.projects.map((name) => {
                const count = reviews.filter((review) => review.project === name).length
                return (
                  <li key={name} className="flex flex-wrap items-center justify-between gap-3 px-4 py-3">
                    <span>
                      <span className="font-medium">{name}</span>
                      <span className="ml-2 text-[13px] text-[#717171]">{count} review{count === 1 ? "" : "s"}</span>
                    </span>
                    <RowMenu
                      label={`Actions for ${name}`}
                      items={[
                        { label: "Edit", onClick: () => { setEditing(name); setEditName(name) } },
                        { label: "Remove", destructive: true, onClick: () => setPendingRemove(name) },
                      ]}
                    />
                  </li>
                )
              })}
            </ul>
          )}
        </SettingsSection>
      ) : null}
      {addingProject ? (
        <div className="fixed inset-0 z-[70] grid place-items-end px-4 py-6 sm:place-items-center">
          <button type="button" className="absolute inset-0 bg-black/40" aria-label="Close" onClick={closeProject} />
          <form
            role="dialog"
            aria-modal="true"
            aria-labelledby="add-project-title"
            className="relative w-full max-w-[420px] rounded-2xl bg-white p-6 shadow-[0_12px_40px_rgba(0,0,0,0.18)]"
            onSubmit={(event) => {
              event.preventDefault()
              setSavingProject(true)
              void (async () => {
                const result = await addProject(projectName)
                setSavingProject(false)
                if (result.ok) {
                  toast.success(result.message)
                  setProjectName("")
                  setAddingProject(false)
                } else toast.error(result.message)
              })()
            }}
          >
            <h2 id="add-project-title" className="text-[18px] font-semibold tracking-tight text-[#222]">Add a project</h2>
            <p className="mt-2 text-[14px] leading-6 text-[#717171]">Give it the name you want to see when sending a design.</p>
            <Input value={projectName} onChange={(event) => setProjectName(event.target.value)} placeholder="Project name" aria-label="Project name" maxLength={80} className="mt-5" autoFocus />
            <div className="mt-6 flex flex-wrap justify-end gap-2">
              <Button type="button" variant="outline" onClick={closeProject}>Cancel</Button>
              <Button type="submit" disabled={savingProject}>{savingProject ? "Adding…" : "Add project"}</Button>
            </div>
          </form>
        </div>
      ) : null}
      {editing ? (
        <div className="fixed inset-0 z-[70] grid place-items-end px-4 py-6 sm:place-items-center">
          <button type="button" className="absolute inset-0 bg-black/40" aria-label="Close" onClick={closeEdit} />
          <form
            role="dialog"
            aria-modal="true"
            aria-labelledby="edit-project-title"
            className="relative w-full max-w-[420px] rounded-2xl bg-white p-6 shadow-[0_12px_40px_rgba(0,0,0,0.18)]"
            onSubmit={(event) => {
              event.preventDefault()
              const next = editName.trim()
              const current = editing
              if (!next || next === current) {
                setEditing(null)
                return
              }
              setSavingEdit(true)
              void (async () => {
                const result = await renameProject(current, next)
                setSavingEdit(false)
                if (result.ok) {
                  toast.success(result.message)
                  setEditing(null)
                } else toast.error(result.message)
              })()
            }}
          >
            <h2 id="edit-project-title" className="text-[18px] font-semibold tracking-tight text-[#222]">Rename project</h2>
            <Input value={editName} onChange={(event) => setEditName(event.target.value)} maxLength={80} aria-label="Project name" className="mt-5" autoFocus />
            <div className="mt-6 flex flex-wrap justify-end gap-2">
              <Button type="button" variant="outline" onClick={closeEdit}>Cancel</Button>
              <Button type="submit" disabled={savingEdit}>{savingEdit ? "Saving…" : "Save"}</Button>
            </div>
          </form>
        </div>
      ) : null}
      {tab === "projects" ? (
        <ConfirmDialog
            open={pendingRemove !== null}
            title="Remove this project?"
            body={pendingRemove ? `${pendingRemove} will leave the project list. Reviews already sent under that name stay as they are.` : ""}
            confirmLabel="Remove project"
            onClose={() => setPendingRemove(null)}
            onConfirm={() => {
              const name = pendingRemove
              if (!name) return
              void (async () => {
                const result = await removeProject(name)
                if (result.ok) toast.success(result.message)
                else toast.error(result.message)
                setPendingRemove(null)
              })()
            }}
          />
      ) : null}
      {tab === "people" ? <PeopleManager /> : null}
      {tab === "criteria" ? <CriteriaManager /> : null}
      {tab === "general" ? <General confirm={confirm} setConfirm={setConfirm} /> : null}
        </div>
      </div>
    </div>
  )
}

function SettingGroup({ title, hint, action, children }: { title: string; hint?: string; action?: ReactNode; children: ReactNode }) {
  return (
    <section>
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="text-[15px] font-semibold text-[#222]">{title}</h2>
          {hint ? <p className="mt-1 text-[13px] leading-5 text-[#717171]">{hint}</p> : null}
        </div>
        {action}
      </div>
      <div className="mt-3 overflow-hidden rounded-xl border border-[#EBEBEB] bg-white">{children}</div>
    </section>
  )
}

function SettingRow({ label, hint, children }: { label: string; hint?: string; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-2 border-b border-[#EBEBEB] px-4 py-3.5 last:border-b-0 sm:flex-row sm:items-center sm:justify-between sm:gap-6">
      <div className="min-w-0">
        <p className="text-[14px] font-medium text-[#222]">{label}</p>
        {hint ? <p className="mt-0.5 max-w-[460px] text-[13px] leading-5 text-[#717171]">{hint}</p> : null}
      </div>
      <div className="min-w-0 sm:w-[260px] sm:text-right">{children}</div>
    </div>
  )
}

const rowInput = "h-10 w-full rounded-lg border border-[#E6E8EE] bg-white px-3 text-[14px] text-[#222] outline-none focus:border-[#222] sm:w-[240px]"

function General({ confirm, setConfirm }: { confirm: boolean; setConfirm: (value: boolean) => void }) {
  const { user, workspace, provider } = useWorkspace()
  const [name, setName] = useState(user?.name ?? "")
  const [title, setTitle] = useState(user?.title ?? "")
  const [workspaceName, setWorkspaceName] = useState(workspace?.name ?? "")
  const [savingProfile, setSavingProfile] = useState(false)
  const [savingWorkspace, setSavingWorkspace] = useState(false)
  const nameRef = useRef<HTMLInputElement>(null)
  const workspaceRef = useRef<HTMLInputElement>(null)
  if (!user || !workspace) return null
  const signedIn = provider === "microsoft" ? "Microsoft" : provider === "email" ? "Email" : "Google"
  const admin = user.role === "admin"
  const reminderValue = REMINDER_OPTIONS.some((item) => item.value === String(workspace.reminderHours)) ? String(workspace.reminderHours) : "20"

  async function saveProfile(nextName = name, nextTitle = title) {
    const trimmedName = nextName.trim()
    const trimmedTitle = nextTitle.trim()
    if (!trimmedName || (trimmedName === user!.name && trimmedTitle === user!.title)) {
      setName(user!.name)
      setTitle(user!.title)
      return
    }
    setSavingProfile(true)
    const result = await updateProfile({ name: trimmedName, title: trimmedTitle })
    setSavingProfile(false)
    if (result.ok) toast.success(result.message || "Profile saved.")
    else {
      toast.error(result.message)
      setName(user!.name)
      setTitle(user!.title)
    }
  }

  async function saveWorkspace(patch: { name?: string; timezone?: string; reminderHours?: number }) {
    if (!admin || !user || !workspace) return
    const next = {
      name: (patch.name ?? workspaceName).trim(),
      timezone: patch.timezone ?? workspace.timezone,
      reminderHours: patch.reminderHours ?? workspace.reminderHours,
    }
    if (!next.name || (next.name === workspace.name && next.timezone === workspace.timezone && next.reminderHours === workspace.reminderHours)) {
      setWorkspaceName(workspace.name)
      return
    }
    setSavingWorkspace(true)
    const result = await updateWorkspace(next)
    setSavingWorkspace(false)
    if (result.ok) toast.success(result.message || "Workspace saved.")
    else {
      toast.error(result.message)
      setWorkspaceName(workspace.name)
    }
  }

  return (
    <div className="mt-8 space-y-8">
      <SettingGroup
        title="Profile"
        action={
          <RowMenu
            label="Profile actions"
            items={[{ label: "Edit", onClick: () => nameRef.current?.focus() }]}
          />
        }
      >
        <SettingRow label="Avatar">
          <Avatar user={user} size={36} />
        </SettingRow>
        <SettingRow label="Name">
          <input
            className={rowInput}
            ref={nameRef}
            aria-label="Name"
            value={name}
            maxLength={80}
            disabled={savingProfile}
            onChange={(event) => setName(event.target.value)}
            onBlur={(event) => void saveProfile(event.target.value, title)}
          />
        </SettingRow>
        <SettingRow label="Title">
          <input
            className={rowInput}
            aria-label="Title"
            value={title}
            maxLength={80}
            placeholder="Role or title"
            disabled={savingProfile}
            onChange={(event) => setTitle(event.target.value)}
            onBlur={(event) => void saveProfile(name, event.target.value)}
          />
        </SettingRow>
        <SettingRow label="Email" hint="Used for invitations and sign-in. It can’t be changed here.">
          <p className="text-[14px] text-[#222] sm:text-right">{user.email}</p>
        </SettingRow>
        <SettingRow label="Sign-in">
          <p className="text-[14px] text-[#222] sm:text-right">{signedIn}</p>
        </SettingRow>
        <SettingRow label="Role">
          <p className="text-[14px] text-[#222] sm:text-right">{user.role === "admin" ? "Admin" : "Member"}</p>
        </SettingRow>
      </SettingGroup>

      <SettingGroup
        title="Workspace"
        hint={admin ? undefined : "Only an admin can change these. You can still read them."}
        action={admin ? (
          <RowMenu
            label="Workspace actions"
            items={[{ label: "Edit", onClick: () => workspaceRef.current?.focus() }]}
          />
        ) : null}
      >
        <SettingRow label="Name">
          {admin ? (
            <input
              className={rowInput}
              ref={workspaceRef}
              aria-label="Workspace name"
              value={workspaceName}
              maxLength={60}
              disabled={savingWorkspace}
              onChange={(event) => setWorkspaceName(event.target.value)}
              onBlur={(event) => void saveWorkspace({ name: event.target.value })}
            />
          ) : (
            <p className="text-[14px] text-[#222] sm:text-right">{workspace.name}</p>
          )}
        </SettingRow>
        <SettingRow label="Time zone">
          {admin ? (
            <NativeSelect
              compact
              className="w-full"
              aria-label="Time zone"
              value={workspace.timezone}
              disabled={savingWorkspace}
              onChange={(event) => void saveWorkspace({ timezone: event.target.value })}
            >
              {TIMEZONES.map((zone) => <option key={zone.value} value={zone.value}>{zone.label}</option>)}
            </NativeSelect>
          ) : (
            <p className="text-[14px] text-[#222] sm:text-right">{timezoneLabel(workspace.timezone)}</p>
          )}
        </SettingRow>
        <SettingRow label="Default reminder" hint="How early reviewers are reminded before a review starts.">
          {admin ? (
            <NativeSelect
              compact
              className="w-full"
              aria-label="Default reminder"
              value={reminderValue}
              disabled={savingWorkspace}
              onChange={(event) => void saveWorkspace({ reminderHours: Number(event.target.value) })}
            >
              {REMINDER_OPTIONS.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
            </NativeSelect>
          ) : (
            <p className="text-[14px] text-[#222] sm:text-right">{REMINDER_OPTIONS.find((item) => item.value === reminderValue)?.label}</p>
          )}
        </SettingRow>
      </SettingGroup>

      <SettingGroup title="Appearance">
        <SettingRow label="Theme" hint="Light or dark follows this account. Other people keep their own.">
          <div className="flex gap-2">
            {(["light", "dark"] as const).map((theme) => (
              <button key={theme} type="button" className={cn("chip capitalize", appearanceOf(user, workspace) === theme && "chip-on", tap)} onClick={() => setTheme(theme)}>
                {theme}
              </button>
            ))}
          </div>
        </SettingRow>
      </SettingGroup>

      <SettingGroup title="Account">
        <SettingRow label="Sample data" hint="Loading the sample fills in Sunrise Studio reviews and keeps you signed in as yourself.">
          {confirm ? (
            <div className="flex gap-2">
              <Button
                onClick={() => {
                  void (async () => {
                    const result = await resetDemo()
                    if (result.ok) toast.success(result.message)
                    else toast.error(result.message)
                    setConfirm(false)
                  })()
                }}
              >
                Load sample
              </Button>
              <Button variant="outline" onClick={() => setConfirm(false)}>Cancel</Button>
            </div>
          ) : (
            <Button variant="outline" onClick={() => setConfirm(true)}>Reset</Button>
          )}
        </SettingRow>
        <SettingRow label="Session">
          <Button variant="outline" onClick={() => { leaveWorkspace(); void signOut({ callbackUrl: "/login" }) }}>
            Log out
          </Button>
        </SettingRow>
      </SettingGroup>
    </div>
  )
}
