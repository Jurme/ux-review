"use client"

import { useEffect, useState, type ReactNode } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import { Bell, Building2, Clock3, Database, Info, KeyRound, LogOut, Mail, Plus, SunMedium, UserRound } from "lucide-react"
import { toast } from "sonner"
import { CriteriaManager } from "@/components/criteria/criteria-manager"
import { PeopleManager } from "@/components/settings/people-manager"
import { SettingsSection } from "@/components/settings/section"
import { ConfirmDialog, EmptyState, Field, NativeSelect, PageHeader, RowMenu, pageWrap } from "@/components/common"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { REMINDER_OPTIONS, TIMEZONES, timezoneLabel } from "@/lib/constants"
import { tap } from "@/lib/presentation"
import { signOut } from "next-auth/react"
import { appearanceOf } from "@/lib/domain"
import { addProject, leaveWorkspace, removeProject, renameProject, resetDemo, setTheme, updateProfile, updateWorkspace, useWorkspace } from "@/lib/store"
import { cn } from "@/lib/utils"

const TABS = [
  { id: "projects", label: "Projects" },
  { id: "people", label: "People" },
  { id: "criteria", label: "Criteria" },
  { id: "general", label: "General" },
] as const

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
      <PageHeader
        eyebrow="Workspace"
        title="Settings"
      />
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
  )
}

function InfoSection({ title, action, children }: { title: string; action?: ReactNode; children: ReactNode }) {
  return (
    <section>
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-[16px] font-semibold text-[#222]">{title}</h2>
        {action}
      </div>
      <div className="mt-3 divide-y divide-[#EBEBEB] border-t border-[#EBEBEB]">{children}</div>
    </section>
  )
}

function InfoLine({ icon: Icon, label, children }: { icon: typeof UserRound; label: string; children: ReactNode }) {
  return (
    <div className="grid gap-2 py-5 sm:grid-cols-[260px_minmax(0,1fr)] sm:items-start sm:gap-10">
      <div className="flex items-center gap-3 text-[14px] text-[#222]">
        <Icon className="size-4 shrink-0 text-[#8A8A8A]" strokeWidth={1.75} />
        <span>{label}</span>
      </div>
      <div className="min-w-0 text-[14px] leading-6 text-[#222]">{children}</div>
    </div>
  )
}

function InfoNote({ children }: { children: ReactNode }) {
  return (
    <p className="mt-2 flex items-start gap-2 rounded-md bg-[#F4F5F6] px-3 py-2.5 text-[13px] leading-5 text-[#5F6368]">
      <Info className="mt-0.5 size-4 shrink-0" strokeWidth={1.75} />
      <span>{children}</span>
    </p>
  )
}

function General({ confirm, setConfirm }: { confirm: boolean; setConfirm: (value: boolean) => void }) {
  const { user, workspace, provider } = useWorkspace()
  const [editingProfile, setEditingProfile] = useState(false)
  const [editingWorkspace, setEditingWorkspace] = useState(false)
  const [savingProfile, setSavingProfile] = useState(false)
  const [savingWorkspace, setSavingWorkspace] = useState(false)
  useEffect(() => {
    if (!editingProfile && !editingWorkspace) return
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "Escape" || savingProfile || savingWorkspace) return
      setEditingProfile(false)
      setEditingWorkspace(false)
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [editingProfile, editingWorkspace, savingProfile, savingWorkspace])
  if (!user || !workspace) return null
  const signedIn = provider === "microsoft" ? "Microsoft" : provider === "email" ? "email" : "Google"
  const reminder = REMINDER_OPTIONS.find((item) => item.value === String(workspace.reminderHours))?.label ?? `${workspace.reminderHours} minutes before`
  return (
    <div className="mt-8 space-y-10">
      <InfoSection
        title="Profile"
        action={
          <RowMenu
            label="Profile actions"
            items={[{ label: "Edit", onClick: () => setEditingProfile(true) }]}
          />
        }
      >
        <InfoLine icon={UserRound} label="Identification">
          <p>Name: {user.name}</p>
          <p>Title: {user.title || "—"}</p>
        </InfoLine>
        <InfoLine icon={Mail} label="Email">
          <p>{user.email}</p>
          <InfoNote>Email is the link between an invitation and a sign-in. It isn’t editable here.</InfoNote>
        </InfoLine>
        <InfoLine icon={KeyRound} label="Sign-in">
          <p>Signed in with {signedIn}</p>
          <p>Role: {user.role === "admin" ? "Admin" : "Member"}</p>
        </InfoLine>
      </InfoSection>
      {editingProfile ? (
        <div className="fixed inset-0 z-[70] grid place-items-end px-4 py-6 sm:place-items-center">
          <button type="button" className="absolute inset-0 bg-black/40" aria-label="Close" onClick={() => { if (!savingProfile) setEditingProfile(false) }} />
          <form
            role="dialog"
            aria-modal="true"
            aria-labelledby="edit-profile-title"
            className="relative w-full max-w-[420px] rounded-2xl bg-white p-6 shadow-[0_12px_40px_rgba(0,0,0,0.18)]"
            onSubmit={(event) => {
              event.preventDefault()
              const data = new FormData(event.currentTarget)
              setSavingProfile(true)
              void (async () => {
                const result = await updateProfile({
                  name: String(data.get("name") ?? ""),
                  title: String(data.get("title") ?? ""),
                })
                setSavingProfile(false)
                if (result.ok) {
                  toast.success(result.message)
                  setEditingProfile(false)
                } else toast.error(result.message)
              })()
            }}
          >
            <h2 id="edit-profile-title" className="text-[18px] font-semibold tracking-tight text-[#222]">Edit profile</h2>
            <div className="mt-5 space-y-4">
              <Field label="Name">
                <Input name="name" defaultValue={user.name} maxLength={80} autoFocus />
              </Field>
              <Field label="Title">
                <Input name="title" defaultValue={user.title} maxLength={80} />
              </Field>
              <div>
                <p className="text-[13px] font-medium text-[#222]">Email</p>
                <p className="mt-1 text-[15px] text-[#222]">{user.email}</p>
                <p className="mt-1 text-[13px] leading-5 text-[#717171]">Email is the link between an invitation and a sign-in. It isn’t editable here.</p>
              </div>
            </div>
            <div className="mt-6 flex flex-wrap justify-end gap-2">
              <Button type="button" variant="outline" onClick={() => setEditingProfile(false)} disabled={savingProfile}>Cancel</Button>
              <Button type="submit" disabled={savingProfile}>{savingProfile ? "Saving…" : "Save profile"}</Button>
            </div>
          </form>
        </div>
      ) : null}

      <InfoSection
        title="Workspace"
        action={user.role === "admin" ? (
          <RowMenu
            label="Workspace actions"
            items={[{ label: "Edit", onClick: () => setEditingWorkspace(true) }]}
          />
        ) : null}
      >
        <InfoLine icon={Building2} label="Workspace name">
          <p>{workspace.name}</p>
          {user.role !== "admin" ? <InfoNote>Only an admin can change these. You can still read them.</InfoNote> : null}
        </InfoLine>
        <InfoLine icon={Clock3} label="Time zone">
          <p>{timezoneLabel(workspace.timezone)}</p>
        </InfoLine>
        <InfoLine icon={Bell} label="Default reminder">
          <p>{reminder}</p>
        </InfoLine>
      </InfoSection>
      <InfoSection title="Appearance">
        <InfoLine icon={SunMedium} label="Theme">
          <div className="flex gap-2">
            {(["light", "dark"] as const).map((theme) => (
              <button key={theme} type="button" className={cn("chip capitalize", appearanceOf(user, workspace) === theme && "chip-on", tap)} onClick={() => setTheme(theme)}>
                {theme}
              </button>
            ))}
          </div>
          <p className="mt-2 text-[13px] leading-5 text-[#717171]">Light or dark follows this account. Other people keep their own.</p>
        </InfoLine>
      </InfoSection>
      {editingWorkspace ? (
        <div className="fixed inset-0 z-[70] grid place-items-end px-4 py-6 sm:place-items-center">
          <button type="button" className="absolute inset-0 bg-black/40" aria-label="Close" onClick={() => { if (!savingWorkspace) setEditingWorkspace(false) }} />
          <form
            role="dialog"
            aria-modal="true"
            aria-labelledby="edit-workspace-title"
            className="relative w-full max-w-[420px] rounded-2xl bg-white p-6 shadow-[0_12px_40px_rgba(0,0,0,0.18)]"
            onSubmit={(event) => {
              event.preventDefault()
              const data = new FormData(event.currentTarget)
              setSavingWorkspace(true)
              void (async () => {
                const result = await updateWorkspace({
                  name: String(data.get("workspace") ?? ""),
                  timezone: String(data.get("timezone") ?? workspace.timezone),
                  reminderHours: Number(String(data.get("reminder") ?? "20")),
                })
                setSavingWorkspace(false)
                if (result.ok) {
                  toast.success(result.message)
                  setEditingWorkspace(false)
                } else toast.error(result.message)
              })()
            }}
          >
            <h2 id="edit-workspace-title" className="text-[18px] font-semibold tracking-tight text-[#222]">Edit workspace</h2>
            <div className="mt-5 space-y-4">
              <Field label="Workspace name">
                <Input name="workspace" defaultValue={workspace.name} maxLength={60} autoFocus />
              </Field>
              <Field label="Time zone">
                <NativeSelect name="timezone" defaultValue={workspace.timezone}>
                  {TIMEZONES.map((zone) => <option key={zone.value} value={zone.value}>{zone.label}</option>)}
                </NativeSelect>
              </Field>
              <Field label="Default reminder">
                <NativeSelect name="reminder" defaultValue={REMINDER_OPTIONS.some((item) => item.value === String(workspace.reminderHours)) ? String(workspace.reminderHours) : "20"}>
                  {REMINDER_OPTIONS.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
                </NativeSelect>
              </Field>
            </div>
            <div className="mt-6 flex flex-wrap justify-end gap-2">
              <Button type="button" variant="outline" onClick={() => setEditingWorkspace(false)} disabled={savingWorkspace}>Cancel</Button>
              <Button type="submit" disabled={savingWorkspace}>{savingWorkspace ? "Saving…" : "Save workspace"}</Button>
            </div>
          </form>
        </div>
      ) : null}

      <InfoSection title="Data">
        <InfoLine icon={Database} label="Sample data">
          <p className="text-[#717171]">Loading the sample fills in Sunrise Studio reviews and keeps you signed in as yourself.</p>
          {confirm ? (
            <div className="mt-3 flex gap-2">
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
                Load sample workspace
              </Button>
              <Button variant="ghost" onClick={() => setConfirm(false)}>Cancel</Button>
            </div>
          ) : (
            <Button className="mt-3" variant="outline" onClick={() => setConfirm(true)}>Reset sample data</Button>
          )}
        </InfoLine>
        <InfoLine icon={LogOut} label="Session">
          <Button variant="outline" onClick={() => { leaveWorkspace(); void signOut({ callbackUrl: "/login" }) }}>
            Log out
          </Button>
        </InfoLine>
      </InfoSection>
    </div>
  )
}
