"use client"

import { useLayoutEffect, useSyncExternalStore } from "react"
import { hasSessionHint, readCachedWorkspace, saveCachedWorkspace, sessionHint } from "@/lib/local-workspace"
import type { AppState, Mutation, UserKnowledgeProgress } from "@/lib/types"
import { applyPatch, type PatchEntry } from "@/lib/workspace-patch"

type Snap =
  | { gate: "loading" }
  | { gate: "signed_out" }
  | { gate: "invite"; email: string }
  | { gate: "ready"; state: AppState; revision: number }

const LOADING: Snap = { gate: "loading" }
let snap: Snap = LOADING
let revision = 0
let started = false
let requestSeq = 0
let inflight: AbortController | null = null
let busy = 0
let queue: Promise<void> = Promise.resolve()
const listeners = new Set<() => void>()
const busyListeners = new Set<() => void>()

function accountEmail(state: AppState) {
  return state.users.find((user) => user.id === state.currentUserId)?.email.trim().toLowerCase() ?? ""
}

function publish(next: Snap) {
  snap = next
  if (next.gate === "ready") {
    revision = next.revision
    saveCachedWorkspace(next.state, next.revision)
    sessionHint(true)
  } else if (next.gate === "signed_out") sessionHint(false)
  listeners.forEach((listener) => listener())
}

export function leaveWorkspace() {
  if (snap.gate === "signed_out") return
  revision = 0
  publish({ gate: "signed_out" })
}

export function openFromCache(email?: string) {
  const normalized = email?.trim().toLowerCase() ?? ""
  const cached = readCachedWorkspace(normalized || undefined)
  if (!cached) {
    if (normalized && snap.gate === "ready" && accountEmail(snap.state) !== normalized) {
      revision = 0
      publish(LOADING)
    }
    return false
  }
  if (snap.gate === "ready" && accountEmail(snap.state) === accountEmail(cached.state) && revision >= cached.revision) return true
  publish({ gate: "ready", state: cached.state, revision: cached.revision })
  return true
}

export function readWorkspace() {
  return snap.gate === "ready" ? snap.state : null
}

function setBusy(delta: number) {
  busy = Math.max(0, busy + delta)
  busyListeners.forEach((listener) => listener())
}

export function useBusy() {
  return useSyncExternalStore(
    (listener) => {
      busyListeners.add(listener)
      return () => busyListeners.delete(listener)
    },
    () => busy > 0,
    () => false,
  )
}

async function pullWorkspace(options: { quiet?: boolean; full?: boolean }, controller: AbortController, seq: number) {
  const known = snap.gate === "ready" ? revision : 0
  const headers: HeadersInit = {}
  if (!options.full && known > 0) headers["x-workspace-revision"] = String(known)
  const response = await fetch("/api/workspace", {
    cache: "no-store",
    headers,
    signal: AbortSignal.any([controller.signal, AbortSignal.timeout(12000)]),
  })
  if (seq !== requestSeq) return
  if (response.status === 204) return
  if (response.status === 401) {
    publish({ gate: "signed_out" })
    return
  }
  const body = (await response.json().catch(() => null)) as { state?: AppState; revision?: number; patches?: PatchEntry[]; email?: string } | null
  if (seq !== requestSeq) return
  if (response.status === 403) {
    publish({ gate: "invite", email: body?.email ?? "" })
    return
  }
  if (!response.ok || typeof body?.revision !== "number") {
    if (!options.quiet) publish({ gate: "signed_out" })
    return
  }
  if (body.revision <= revision) return
  if (body.patches && snap.gate === "ready" && !options.full) {
    let next = snap.state
    let cursor = revision
    for (const entry of body.patches) {
      if (entry.revision !== cursor + 1) {
        await pullWorkspace({ quiet: true, full: true }, controller, seq)
        return
      }
      next = applyPatch(next, entry.patch)
      cursor = entry.revision
    }
    if (cursor !== body.revision) {
      await pullWorkspace({ quiet: true, full: true }, controller, seq)
      return
    }
    publish({ gate: "ready", state: next, revision: body.revision })
    return
  }
  if (!body.state) {
    if (!options.quiet) publish({ gate: "signed_out" })
    return
  }
  publish({ gate: "ready", state: body.state, revision: body.revision })
}

export async function refreshWorkspace(options?: { quiet?: boolean; full?: boolean }) {
  if (options?.quiet && inflight) return
  inflight?.abort()
  const controller = new AbortController()
  inflight = controller
  const seq = ++requestSeq
  try {
    await pullWorkspace(options ?? {}, controller, seq)
  } catch {
    if (seq !== requestSeq || controller.signal.aborted) return
    if (!options?.quiet) publish({ gate: "signed_out" })
  } finally {
    if (inflight === controller) inflight = null
  }
}

function syncIfReady() {
  if (snap.gate !== "ready" || document.visibilityState !== "visible") return
  void refreshWorkspace({ quiet: true })
}

function bootClient() {
  if (started || typeof window === "undefined") return
  started = true
  const poll = () => {
    syncIfReady()
    window.setTimeout(poll, 8000 + Math.floor(Math.random() * 4000))
  }
  window.setTimeout(poll, 8000 + Math.floor(Math.random() * 4000))
  document.addEventListener("visibilitychange", syncIfReady)
  window.addEventListener("focus", syncIfReady)
  window.addEventListener("storage", (event) => {
    if (event.key !== "ux-review.workspace" || window.location.pathname === "/login" || snap.gate !== "ready") return
    openFromCache(accountEmail(snap.state))
  })
}

export function ensureWorkspace() {
  if (typeof window === "undefined") return
  bootClient()
  if (window.location.pathname === "/login") return
  if (snap.gate === "loading" && !inflight) {
    const warmed = hasSessionHint() && openFromCache()
    void refreshWorkspace({ quiet: warmed })
  }
}

function read(): Snap {
  return snap
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

export function useWorkspace() {
  const current = useSyncExternalStore(subscribe, read, () => LOADING)
  useLayoutEffect(() => {
    ensureWorkspace()
  }, [])
  const state = current.gate === "ready" ? current.state : null
  const user = state?.users.find((item) => item.id === state.currentUserId) ?? null
  return {
    ready: current.gate !== "loading",
    gate: current.gate,
    inviteEmail: current.gate === "invite" ? current.email : "",
    state,
    user,
    workspace: state?.workspace ?? null,
    users: state?.users ?? [],
    criteria: state?.criteria ?? [],
    templates: state?.templates ?? [],
    reviews: state?.reviews ?? [],
    feedback: state?.feedback ?? [],
    notifications: state?.notifications.filter((item) => item.userId === user?.id) ?? [],
    activities: state?.activities ?? [],
    provider: state?.provider ?? null,
    unread: state?.notifications.filter((item) => item.userId === user?.id && !item.read).length ?? 0,
  }
}

function pause(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

async function send(action: string, args: unknown[], attempt = 0): Promise<Mutation> {
  let response: Response
  try {
    response = await fetch("/api/mutate", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ action, args, revision }),
      signal: AbortSignal.timeout(25000),
    })
  } catch {
    if (attempt < 4) {
      await pause(150 * (attempt + 1))
      return send(action, args, attempt + 1)
    }
    return { state: fallbackState(), ok: false, message: "That change did not save. Try again." }
  }
  if (response.status === 401) {
    publish({ gate: "signed_out" })
    return { state: fallbackState(), ok: false, message: "Sign in again." }
  }
  if ((response.status === 503 || response.status === 409) && attempt < 4) {
    if (response.status === 409) await refreshWorkspace()
    await pause(150 * (attempt + 1))
    return send(action, args, attempt + 1)
  }
  const body = (await response.json().catch(() => null)) as { ok?: boolean; error?: string; message?: string; id?: string; state?: AppState; revision?: number; email?: string } | null
  if (response.status === 403) {
    if (body?.error === "invite_required" || body?.error === "approval_required") {
      publish({ gate: "invite", email: body.email ?? "" })
      return { state: fallbackState(), ok: false, message: "This workspace has not invited you." }
    }
    return { state: fallbackState(), ok: false, message: body?.message || "That request was blocked." }
  }
  if (body?.state && typeof body.revision === "number") {
    publish({ gate: "ready", state: body.state, revision: body.revision })
  }
  return {
    state: body?.state ?? fallbackState(),
    ok: Boolean(body?.ok),
    message: body?.message || (response.ok ? undefined : "That change did not save. Try again."),
    id: body?.id,
  }
}

function fallbackState(): AppState {
  if (snap.gate === "ready") return snap.state
  return {
    version: 1,
    currentUserId: null,
    provider: null,
    workspace: { name: "UX Review", timezone: "Asia/Thimphu", reminderHours: 20, projects: [], theme: "light" },
    users: [],
    criteria: [],
    templates: [],
    reviews: [],
    feedback: [],
    notifications: [],
    activities: [],
  }
}

function run(action: string, args: unknown[], options?: { quiet?: boolean }): Promise<Mutation> {
  if (snap.gate !== "ready") return Promise.resolve({ state: fallbackState(), ok: false, message: "The workspace is still opening." })
  if (!options?.quiet) setBusy(1)
  const job = queue.then(() => send(action, args)).finally(() => {
    if (!options?.quiet) setBusy(-1)
  })
  queue = job.then(() => undefined, () => undefined)
  return job
}

export function saveReview(...args: unknown[]) {
  return run("saveReview", args)
}

export function publishReview(id: string) {
  return run("publishReview", [id])
}

export function deleteDraft(id: string) {
  return run("deleteDraft", [id])
}

export function deleteReview(id: string) {
  return run("deleteReview", [id])
}

export function rescheduleReview(id: string, startDate: string) {
  return run("rescheduleReview", [id, startDate])
}

export function setLifecycle(...args: unknown[]) {
  return run("setLifecycle", args)
}

export function setResolved(id: string, resolved: boolean) {
  return run("setResolved", [id, resolved])
}

export function restoreReview(id: string) {
  return run("restoreReview", [id])
}

export function sweepBoard() {
  return run("sweepBoard", [], { quiet: true })
}

export function remindReviewer(reviewId: string, userId: string) {
  return run("remindReviewer", [reviewId, userId])
}

export function setReviewerStatus(...args: unknown[]) {
  return run("setReviewerStatus", args)
}

export function saveFeedback(...args: unknown[]) {
  return run("saveFeedback", args)
}

export function deleteFeedback(id: string) {
  return run("deleteFeedback", [id])
}

export function setFeedbackStatus(...args: unknown[]) {
  return run("setFeedbackStatus", args)
}

export function respondToFeedback(id: string, response: string) {
  return run("respondToFeedback", [id, response])
}

export function saveCriterion(...args: unknown[]) {
  return run("saveCriterion", args)
}

export function duplicateCriterion(id: string) {
  return run("duplicateCriterion", [id])
}

export function deleteCriterion(id: string) {
  return run("deleteCriterion", [id])
}

export function reorderCriterion(id: string, direction: -1 | 1) {
  return run("reorderCriterion", [id, direction])
}

export function saveTemplate(name: string, criteriaIds: string[]) {
  return run("saveTemplate", [name, criteriaIds])
}

export function deleteTemplate(id: string) {
  return run("deleteTemplate", [id])
}

export function updateMember(...args: unknown[]) {
  return run("updateMember", args)
}

export function removeMember(id: string) {
  return run("removeMember", [id])
}

export function updateProfile(patch: { name: string; title: string; avatar?: string; avatarColor?: string }) {
  return run("updateProfile", [patch])
}

export function claimCollectables(userId: string) {
  return run("claimCollectables", [userId], { quiet: true })
}

export function revealCollectable(cardId: string) {
  return run("revealCollectable", [cardId])
}

export function saveKnowledgeProgress(progress: UserKnowledgeProgress) {
  return run("saveKnowledgeProgress", [progress], { quiet: true })
}

export function setAvailability(range: { from: string; until: string } | null) {
  return run("setAvailability", [range])
}

export function updateWorkspace(patch: { name: string; timezone: string; reminderHours: number | null }) {
  return run("updateWorkspace", [patch])
}

export function addProject(name: string) {
  return run("addProject", [name])
}

export function renameProject(from: string, to: string) {
  return run("renameProject", [from, to])
}

export function removeProject(name: string) {
  return run("removeProject", [name])
}

export function setTheme(theme: "light" | "dark") {
  return run("setTheme", [theme])
}

export function markRead(id: string) {
  return run("markRead", [id])
}

export function markAllRead() {
  return run("markAllRead", [])
}

export function resetDemo() {
  return run("resetDemo", [])
}
