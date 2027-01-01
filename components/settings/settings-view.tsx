"use client"

import { useEffect, useState, type ReactNode } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import { Building2, Palette, Plus, Shield, User } from "lucide-react"
import { toast } from "sonner"
import { CriteriaManager } from "@/components/criteria/criteria-manager"
import { PeopleManager } from "@/components/settings/people-manager"
import { SettingsSection } from "@/components/settings/section"
import { Avatar, ConfirmDialog, EmptyState, Field, NativeSelect, PageHeader, RowMenu, pageWrap } from "@/components/common"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { REMINDER_OPTIONS, TIMEZONES, timezoneLabel } from "@/lib/constants"
import { tap } from "@/lib/presentation"
import { signOut } from "next-auth/react"
import { appearanceOf, isSuperAdmin } from "@/lib/domain"
import { addProject, leaveWorkspace, removeProject, renameProject, resetDemo, setTheme, updateProfile, updateWorkspace, useWorkspace } from "@/lib/store"
import type { Theme, User as Member, Workspace } from "@/lib/types"
import { cn } from "@/lib/utils"

const TABS = [
  { id: "projects", label: "Projects" },
  { id: "people", label: "People" },
  { id: "criteria", label: "Criteria" },
  { id: "general", label: "General" },
] as const

const GENERAL_SECTIONS = [
  { id: "profile", label: "Profile", icon: User },
  { id: "workspace", label: "Workspace", icon: Building2 },
  { id: "appearance", label: "Appearance", icon: Palette },
  { id: "account", label: "Account", icon: Shield },
] as const

type GeneralSection = (typeof GENERAL_SECTIONS)[number]["id"]

export function SettingsView() {
  const { user, workspace, reviews } = useWorkspace()
  const router = useRouter()
  const params = useSearchParams()
  const tab = TABS.some((item) => item.id === params.get("tab")) ? params.get("tab")! : "projects"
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
      <PageHeader title="Settings" />
      <div className="mt-6 flex flex-wrap gap-2">
        {TABS.map((item) => (
          <button
            key={item.id}
            type="button"
            className={cn("chip", tab === item.id && "chip-on", tap)}
            onClick={() => router.replace(`/settings?tab=${item.id}`)}
          >
            {item.label}
          </button>
        ))}
      </div>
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
            <div className="overflow-x-auto">
              <table className="w-full min-w-[520px] border-collapse text-left text-[13px]">
                <thead className="bg-[#F7F7F7] text-[12px] text-[#717171]">
                  <tr>
                    <th className="px-4 py-2.5 font-medium">Project</th>
                    <th className="px-3 py-2.5 font-medium">Reviews</th>
                    <th className="w-12 px-3 py-2.5"><span className="sr-only">Actions</span></th>
                  </tr>
                </thead>
                <tbody>
                  {workspace.projects.map((name) => {
                    const count = reviews.filter((review) => review.project === name).length
                    return (
                      <tr key={name} className="border-t border-[#EBEBEB]">
                        <td className="px-4 py-2.5 font-medium text-[#222]">{name}</td>
                        <td className="px-3 py-2.5 text-[#717171]">{count}</td>
                        <td className="px-3 py-2.5 text-right">
                          <RowMenu
                            label={`Actions for ${name}`}
                            items={[
                              { label: "Edit", onClick: () => { setEditing(name); setEditName(name) } },
                              { label: "Remove", destructive: true, onClick: () => setPendingRemove(name) },
                            ]}
                          />
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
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

function Value({ children }: { children: ReactNode }) {
  return <p className="text-[14px] text-[#222] sm:text-right">{children}</p>
}

function General({ confirm, setConfirm }: { confirm: boolean; setConfirm: (value: boolean) => void }) {
  const { user, users, workspace, provider } = useWorkspace()
  const [section, setSection] = useState<GeneralSection>("profile")
  const [editing, setEditing] = useState<"profile" | "workspace" | "appearance" | null>(null)
  if (!user || !workspace) return null
  const signedIn = provider === "microsoft" ? "Microsoft" : provider === "email" ? "Email" : "Google"
  const admin = user.role === "admin"
  const owner = isSuperAdmin(user, workspace, users)
  const reminderValue = REMINDER_OPTIONS.some((item) => item.value === String(workspace.reminderHours)) ? String(workspace.reminderHours) : "20"
  const theme = appearanceOf(user, workspace)

  return (
    <div className="mt-8 grid items-start gap-8 md:grid-cols-[200px_minmax(0,1fr)] md:gap-10">
      <nav aria-label="General">
        <p className="px-3 text-[12px] font-medium text-[#8A8A8A]">General</p>
        <div className="mt-2 space-y-0.5">
          {GENERAL_SECTIONS.map((item) => {
            const Icon = item.icon
            const active = section === item.id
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
                onClick={() => setSection(item.id)}
              >
                <Icon className="size-4 shrink-0" strokeWidth={1.75} />
                {item.label}
              </button>
            )
          })}
        </div>
      </nav>
      <div className="min-w-0">
        {section === "profile" ? (
          <SettingGroup
            title="Profile"
            action={<RowMenu label="Profile actions" items={[{ label: "Edit", onClick: () => setEditing("profile") }]} />}
          >
            <SettingRow label="Avatar"><Avatar user={user} size={44} /></SettingRow>
            <SettingRow label="Name"><Value>{user.name}</Value></SettingRow>
            <SettingRow label="Title"><Value>{user.title || "—"}</Value></SettingRow>
            <SettingRow label="Email" hint="Used for invitations and sign-in. It can’t be changed here.">
              <Value>{user.email}</Value>
            </SettingRow>
            <SettingRow label="Sign-in"><Value>{signedIn}</Value></SettingRow>
            <SettingRow label="Role"><Value>{user.role === "admin" ? "Admin" : "Member"}</Value></SettingRow>
          </SettingGroup>
        ) : null}
        {section === "workspace" ? (
          <SettingGroup
            title="Workspace"
            hint={admin ? undefined : "Only an admin can change these. You can still read them."}
            action={admin ? <RowMenu label="Workspace actions" items={[{ label: "Edit", onClick: () => setEditing("workspace") }]} /> : null}
          >
            <SettingRow label="Name"><Value>{workspace.name}</Value></SettingRow>
            <SettingRow label="Time zone"><Value>{timezoneLabel(workspace.timezone)}</Value></SettingRow>
            <SettingRow label="Default reminder" hint="How early reviewers are reminded before a review starts.">
              <Value>{REMINDER_OPTIONS.find((item) => item.value === reminderValue)?.label}</Value>
            </SettingRow>
          </SettingGroup>
        ) : null}
        {section === "appearance" ? (
          <SettingGroup
            title="Appearance"
            action={<RowMenu label="Appearance actions" items={[{ label: "Edit", onClick: () => setEditing("appearance") }]} />}
          >
            <SettingRow label="Theme" hint="Follows this account. Other people keep their own.">
              <Value>{theme === "dark" ? "Dark" : theme === "warm" ? "Warm" : "Light"}</Value>
            </SettingRow>
          </SettingGroup>
        ) : null}
        {section === "account" ? (
          <SettingGroup title="Account">
            {owner ? (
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
            ) : null}
            <SettingRow label="Session">
              <Button variant="outline" onClick={() => { leaveWorkspace(); void signOut({ callbackUrl: "/login" }) }}>
                Log out
              </Button>
            </SettingRow>
          </SettingGroup>
        ) : null}
      </div>
      {editing === "profile" ? <ProfileDialog user={user} onClose={() => setEditing(null)} /> : null}
      {editing === "workspace" ? <WorkspaceDialog workspace={workspace} onClose={() => setEditing(null)} /> : null}
      {editing === "appearance" ? <AppearanceDialog theme={theme} onClose={() => setEditing(null)} /> : null}
    </div>
  )
}

function EditDialog({ title, onClose, onSubmit, saving, children }: { title: string; onClose: () => void; onSubmit: () => void; saving: boolean; children: ReactNode }) {
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !saving) onClose()
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [onClose, saving])
  return (
    <div className="fixed inset-0 z-[70] grid place-items-end px-4 py-6 sm:place-items-center">
      <button type="button" className="absolute inset-0 bg-black/40" aria-label="Close" onClick={() => { if (!saving) onClose() }} />
      <form
        role="dialog"
        aria-modal="true"
        aria-labelledby="settings-edit-title"
        className="relative w-full max-w-[420px] rounded-2xl bg-white p-6 shadow-[0_12px_40px_rgba(0,0,0,0.18)]"
        onSubmit={(event) => {
          event.preventDefault()
          onSubmit()
        }}
      >
        <h2 id="settings-edit-title" className="text-[18px] font-semibold tracking-tight text-[#222]">{title}</h2>
        <div className="mt-5 space-y-4">{children}</div>
        <div className="mt-6 flex flex-wrap justify-end gap-2">
          <Button type="button" variant="outline" disabled={saving} onClick={onClose}>Cancel</Button>
          <Button type="submit" disabled={saving}>{saving ? "Saving…" : "Save"}</Button>
        </div>
      </form>
    </div>
  )
}

function ProfileDialog({ user, onClose }: { user: Member; onClose: () => void }) {
  const [name, setName] = useState(user.name)
  const [title, setTitle] = useState(user.title)
  const [saving, setSaving] = useState(false)
  return (
    <EditDialog
      title="Edit profile"
      saving={saving}
      onClose={onClose}
      onSubmit={() => {
        const nextName = name.trim()
        const nextTitle = title.trim()
        if (!nextName) {
          toast.error("Add a name.")
          return
        }
        if (nextName === user.name && nextTitle === user.title) {
          onClose()
          return
        }
        setSaving(true)
        void (async () => {
          const result = await updateProfile({ name: nextName, title: nextTitle })
          setSaving(false)
          if (result.ok) {
            toast.success(result.message || "Profile saved.")
            onClose()
          } else toast.error(result.message)
        })()
      }}
    >
      <Field label="Name">
        <Input value={name} onChange={(event) => setName(event.target.value)} maxLength={80} aria-label="Name" autoFocus />
      </Field>
      <Field label="Title">
        <Input value={title} onChange={(event) => setTitle(event.target.value)} maxLength={80} placeholder="Role or title" aria-label="Title" />
      </Field>
    </EditDialog>
  )
}

function WorkspaceDialog({ workspace, onClose }: { workspace: Workspace; onClose: () => void }) {
  const reminderValue = REMINDER_OPTIONS.some((item) => item.value === String(workspace.reminderHours)) ? String(workspace.reminderHours) : "20"
  const [name, setName] = useState(workspace.name)
  const [timezone, setTimezone] = useState(workspace.timezone)
  const [reminder, setReminder] = useState(reminderValue)
  const [saving, setSaving] = useState(false)
  return (
    <EditDialog
      title="Edit workspace"
      saving={saving}
      onClose={onClose}
      onSubmit={() => {
        const nextName = name.trim()
        const nextReminder = Number(reminder)
        if (!nextName) {
          toast.error("Add a workspace name.")
          return
        }
        if (nextName === workspace.name && timezone === workspace.timezone && nextReminder === workspace.reminderHours) {
          onClose()
          return
        }
        setSaving(true)
        void (async () => {
          const result = await updateWorkspace({ name: nextName, timezone, reminderHours: nextReminder })
          setSaving(false)
          if (result.ok) {
            toast.success(result.message || "Workspace saved.")
            onClose()
          } else toast.error(result.message)
        })()
      }}
    >
      <Field label="Name">
        <Input value={name} onChange={(event) => setName(event.target.value)} maxLength={60} aria-label="Workspace name" autoFocus />
      </Field>
      <Field label="Time zone">
        <NativeSelect aria-label="Time zone" value={timezone} onChange={(event) => setTimezone(event.target.value)}>
          {TIMEZONES.map((zone) => <option key={zone.value} value={zone.value}>{zone.label}</option>)}
        </NativeSelect>
      </Field>
      <Field label="Default reminder">
        <NativeSelect aria-label="Default reminder" value={reminder} onChange={(event) => setReminder(event.target.value)}>
          {REMINDER_OPTIONS.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
        </NativeSelect>
      </Field>
    </EditDialog>
  )
}

const THEME_OPTIONS: { id: Theme; label: string; bg: string; accent: string }[] = [
  { id: "light", label: "Light", bg: "#FFFFFF", accent: "#FF385C" },
  { id: "dark", label: "Dark", bg: "#171717", accent: "#FF385C" },
  { id: "warm", label: "Warm", bg: "#FFFDFB", accent: "#3E882A" },
]

function AppearanceDialog({ theme, onClose }: { theme: Theme; onClose: () => void }) {
  const [choice, setChoice] = useState<Theme>(theme)
  const [saving, setSaving] = useState(false)
  return (
    <EditDialog
      title="Edit appearance"
      saving={saving}
      onClose={onClose}
      onSubmit={() => {
        if (choice === theme) {
          onClose()
          return
        }
        setSaving(true)
        void (async () => {
          const result = await setTheme(choice)
          setSaving(false)
          if (result.ok) {
            toast.success(result.message || "Appearance saved.")
            onClose()
          } else toast.error(result.message)
        })()
      }}
    >
      <Field label="Theme" hint="Follows this account. Other people keep their own.">
        <div className="flex flex-wrap gap-2">
          {THEME_OPTIONS.map((item) => (
            <button
              key={item.id}
              type="button"
              className={cn("chip", choice === item.id && "chip-on", tap)}
              onClick={() => setChoice(item.id)}
            >
              <span
                className="relative inline-flex size-4 shrink-0 overflow-hidden rounded-full border border-black/15"
                style={{ backgroundColor: item.bg }}
                aria-hidden
              >
                <span
                  className="absolute inset-y-0 right-0 w-1/2"
                  style={{ backgroundColor: item.accent }}
                />
              </span>
              {item.label}
            </button>
          ))}
        </div>
      </Field>
    </EditDialog>
  )
}
