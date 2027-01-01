import {
  assignedReviewers,
  assignmentFor,
  isManager,
  isSuperAdmin,
  reviewToDraft,
  superAdminId,
  validateFeedback,
  validateReview,
} from "@/lib/domain"
import { randomInt } from "crypto"
import { COLLECTABLE_IDS, COLLECTABLES, cardsEarned } from "@/lib/collectables"
import { knowledgeProgressEquals, mergeKnowledgeProgress, sanitizeKnowledgeProgress } from "@/lib/knowledge-progress"
import { boardColumn, peerReviewIds, PENDING_REMIND_MS, RESOLVE_ARCHIVE_DAYS } from "@/lib/progress"
import { addDaysISO, clip, dateInTimeZone, diffDays, formatDay, normalizeHttpUrl, timeInTimeZone, uid } from "@/lib/format"
import { PRIMARY_ADMIN_EMAIL } from "@/lib/admin"
import { REMINDER_OPTIONS, TIMEZONES } from "@/lib/constants"
import type {
  Activity,
  AppState,
  CriterionDraft,
  Feedback,
  FeedbackDraft,
  FeedbackStatus,
  Mutation,
  Notification,
  Provider,
  Review,
  ReviewDraft,
  ReviewerAssignment,
  ReviewerStatus,
  Role,
  Theme,
  User,
} from "@/lib/types"

function same(state: AppState, message: string): Mutation {
  return { state, ok: false, message }
}

function done(state: AppState, message?: string, id?: string): Mutation {
  return { state, ok: true, message, id }
}

function actor(state: AppState) {
  return state.users.find((user) => user.id === state.currentUserId) ?? null
}

function stamp() {
  return new Date().toISOString()
}

function withActivity(
  state: AppState,
  input: { type: Activity["type"]; message: string; reviewId?: string },
): AppState {
  if (!state.currentUserId) return state
  const activity: Activity = {
    id: uid("act"),
    type: input.type,
    message: input.message,
    reviewId: input.reviewId,
    actorId: state.currentUserId,
    createdAt: stamp(),
  }
  return { ...state, activities: [activity, ...state.activities].slice(0, 40) }
}

function withNotes(
  state: AppState,
  userIds: string[],
  note: { title: string; body: string; reviewId?: string; kind: Notification["kind"] },
): AppState {
  const createdAt = stamp()
  const seen = new Set<string>()
  const additions: Notification[] = []
  for (const userId of userIds) {
    if (!userId || userId === state.currentUserId || seen.has(userId)) continue
    seen.add(userId)
    additions.push({
      id: uid("ntf"),
      userId,
      title: note.title,
      body: note.body,
      reviewId: note.reviewId,
      kind: note.kind,
      read: false,
      createdAt,
    })
  }
  return { ...state, notifications: [...additions, ...state.notifications].slice(0, 40) }
}

function replaceReview(state: AppState, review: Review) {
  return { ...state, reviews: state.reviews.map((item) => (item.id === review.id ? review : item)) }
}

export function signIn(state: AppState, userId: string, provider: Provider): Mutation {
  const user = state.users.find((item) => item.id === userId)
  if (!user) return same(state, "That account is not in this workspace.")
  return done({
    ...state,
    currentUserId: user.id,
    provider,
    users: state.users.map((item) =>
      item.id === user.id ? { ...item, accountStatus: "active" } : item,
    ),
  })
}

export function signOut(state: AppState): Mutation {
  return done({ ...state, currentUserId: null, provider: null })
}

function reviewersFrom(
  state: AppState,
  draft: ReviewDraft,
  existing?: Review,
): ReviewerAssignment[] | string {
  const seen = new Set<string>()
  const reviewers: ReviewerAssignment[] = []
  const ownerId = draft.ownerId || existing?.ownerId
  for (const reviewer of draft.reviewers) {
    if (reviewer.userId === ownerId) continue
    if (seen.has(reviewer.userId)) continue
    const member = state.users.find((user) => user.id === reviewer.userId)
    if (!member) return "One of the reviewers is no longer in the workspace."
    const previous = existing?.reviewers.find((item) => item.userId === reviewer.userId)
    seen.add(reviewer.userId)
    reviewers.push({
      userId: reviewer.userId,
      focus: clip(reviewer.focus, 80),
      status: previous?.status ?? "pending",
    })
  }
  return reviewers
}

export function saveReview(
  state: AppState,
  draft: ReviewDraft,
  mode: "draft" | "publish",
  id?: string,
): Mutation {
  const user = actor(state)
  if (!user) return same(state, "Sign in to save a review.")
  const existing = id ? state.reviews.find((review) => review.id === id) : undefined
  if (id && !existing) return same(state, "That review is no longer here.")
  if (existing && !isManager(user, existing)) return same(state, "Only the owner or an admin can edit this review.")
  if (existing && (existing.lifecycle === "completed" || existing.lifecycle === "archived")) {
    return same(state, "Reopen the review before editing it.")
  }
  const errors = validateReview(draft, mode === "publish" ? "publish" : "draft")
  if (errors.length) return same(state, errors[0])
  const reviewers = reviewersFrom(state, draft, existing)
  if (typeof reviewers === "string") return same(state, reviewers)
  const ownerId = user.role === "admin" ? draft.ownerId || user.id : (existing?.ownerId ?? user.id)
  if (!state.users.some((item) => item.id === ownerId)) return same(state, "Choose an owner who is in the workspace.")
  const now = stamp()
  const publishing = mode === "publish" && (!existing || existing.lifecycle === "draft")
  const sentOn = dateInTimeZone(state.workspace.timezone)
  const span = Math.max(draft.startDate && draft.deadline ? diffDays(draft.startDate, draft.deadline) : 0, 0)
  const review: Review = {
    id: existing?.id ?? id ?? uid("review"),
    title: clip(draft.title, 120),
    project: clip(draft.project, 80),
    feature: clip(draft.feature, 80),
    description: clip(draft.description, 2000),
    ownerId,
    figmaUrl: normalizeHttpUrl(draft.figmaUrl),
    designVersion: clip(draft.designVersion, 40),
    referenceUrls: draft.referenceUrls.map((url) => normalizeHttpUrl(url)).filter(Boolean),
    startDate: publishing ? sentOn : draft.startDate,
    deadline: publishing ? addDaysISO(sentOn, span) : draft.deadline,
    startTime: publishing ? timeInTimeZone(state.workspace.timezone) : draft.startTime,
    endTime: draft.endTime,
    timezone: draft.timezone || state.workspace.timezone,
    reminderHours: draft.reminderHours,
    lifecycle: publishing ? "open" : (existing?.lifecycle ?? "draft"),
    shareFeedback: true,
    criteriaIds: [...new Set(draft.criteriaIds)],
    reviewers,
    createdAt: existing?.createdAt ?? now,
    updatedAt: now,
    completedAt: existing?.completedAt,
    resolvedAt: existing?.resolvedAt,
    staleRemindedAt: existing?.staleRemindedAt,
  }
  let next: AppState = existing
    ? replaceReview(state, review)
    : { ...state, reviews: [review, ...state.reviews] }
  const previousIds = new Set(existing?.reviewers.map((reviewer) => reviewer.userId) ?? [])
  const added = review.reviewers.filter((reviewer) => !previousIds.has(reviewer.userId)).map((reviewer) => reviewer.userId)
  if (!existing && review.lifecycle === "draft") {
    next = withActivity(next, { type: "created", message: `${user.name} saved a draft, ${review.title}.`, reviewId: review.id })
  } else if (publishing) {
    next = withActivity(next, {
      type: "published",
      message: `${user.name} published ${review.title} and invited ${review.reviewers.length} reviewer${review.reviewers.length === 1 ? "" : "s"}.`,
      reviewId: review.id,
    })
    next = withNotes(next, review.reviewers.map((reviewer) => reviewer.userId), {
      kind: "invited",
      title: "You were invited to review",
      body: `${user.name} asked you to review ${review.title}. It is asynchronous — open it when you have time.`,
      reviewId: review.id,
    })
  } else if (existing) {
    const datesMoved = existing.startDate !== review.startDate || existing.deadline !== review.deadline
    if (datesMoved) {
      next = withActivity(next, {
        type: "rescheduled",
        message: `${user.name} rescheduled ${review.title}.`,
        reviewId: review.id,
      })
      if (review.lifecycle === "open") {
        next = withNotes(next, review.reviewers.map((reviewer) => reviewer.userId), {
          kind: "rescheduled",
          title: "Review rescheduled",
          body: `${review.title} now runs ${formatDay(review.startDate)} to ${formatDay(review.deadline)}.`,
          reviewId: review.id,
        })
      }
    }
    if (review.lifecycle === "open" && added.length) {
      next = withNotes(next, added, {
        kind: "invited",
        title: "You were invited to review",
        body: `${user.name} added you to ${review.title}.`,
        reviewId: review.id,
      })
      next = withActivity(next, {
        type: "invited",
        message: `${user.name} invited ${added.length} reviewer${added.length === 1 ? "" : "s"} to ${review.title}.`,
        reviewId: review.id,
      })
    }
    if (!datesMoved && added.length === 0) {
      next = withActivity(next, { type: "updated", message: `${user.name} updated ${review.title}.`, reviewId: review.id })
    }
  }
  const message = publishing
    ? reviewers.length
      ? "Sent. Reviewers have been invited."
      : "Sent. Share the review link so anyone on the team can respond."
    : existing
      ? "Changes saved."
      : "Draft saved."
  return done(next, message, review.id)
}

export function publishReview(state: AppState, id: string): Mutation {
  const review = state.reviews.find((item) => item.id === id)
  if (!review) return same(state, "That review is no longer here.")
  if (review.lifecycle !== "draft") return same(state, "This review is already published.")
  return saveReview(state, reviewToDraft(review), "publish", id)
}

export function deleteReview(state: AppState, id: string): Mutation {
  const user = actor(state)
  const review = state.reviews.find((item) => item.id === id)
  if (!user || !review) return same(state, "That review is no longer here.")
  if (review.lifecycle !== "archived") return same(state, "Archive a review before deleting it.")
  return done(
    {
      ...state,
      reviews: state.reviews.filter((item) => item.id !== id),
      feedback: state.feedback.filter((item) => item.reviewId !== id),
      notifications: state.notifications.filter((item) => item.reviewId !== id),
    },
    "Review deleted.",
  )
}

export function deleteDraft(state: AppState, id: string): Mutation {
  const user = actor(state)
  const review = state.reviews.find((item) => item.id === id)
  if (!user || !review) return same(state, "That review is no longer here.")
  if (!isManager(user, review)) return same(state, "Only the owner or an admin can delete this draft.")
  if (review.lifecycle !== "draft") return same(state, "Published reviews are archived rather than deleted.")
  return done(
    {
      ...state,
      reviews: state.reviews.filter((item) => item.id !== id),
      feedback: state.feedback.filter((item) => item.reviewId !== id),
    },
    "Draft deleted.",
  )
}

export function rescheduleReview(state: AppState, id: string, startDate: string): Mutation {
  const user = actor(state)
  const review = state.reviews.find((item) => item.id === id)
  if (!user || !review) return same(state, "That review is no longer here.")
  if (!isManager(user, review)) return same(state, "Only the owner or an admin can reschedule this review.")
  if (review.lifecycle === "completed" || review.lifecycle === "archived") {
    return same(state, "Reopen the review before moving it.")
  }
  if (!/^\d{4}-\d{2}-\d{2}$/.test(startDate)) return same(state, "Choose a valid date.")
  const deadline = startDate
  const nextStart = review.startDate > deadline ? deadline : review.startDate
  if (review.deadline === deadline && review.startDate === nextStart) return done(state)
  const draft = reviewToDraft({ ...review, startDate: nextStart, deadline })
  return saveReview(state, draft, review.lifecycle === "draft" ? "draft" : "publish", review.id)
}

export function setLifecycle(
  state: AppState,
  id: string,
  lifecycle: "completed" | "archived" | "open",
): Mutation {
  const user = actor(state)
  const review = state.reviews.find((item) => item.id === id)
  if (!user || !review) return same(state, "That review is no longer here.")
  if (!isManager(user, review)) return same(state, "Only the owner or an admin can change this review.")
  const now = stamp()
  if (lifecycle === "completed") {
    if (review.lifecycle !== "open") return same(state, "Only an open review can be closed.")
    let next = replaceReview(state, { ...review, lifecycle: "completed", completedAt: now, updatedAt: now })
    next = withActivity(next, { type: "completed", message: `${user.name} closed ${review.title}.`, reviewId: review.id })
    next = withNotes(next, review.reviewers.map((reviewer) => reviewer.userId), {
      kind: "completed",
      title: "Review closed",
      body: `${user.name} closed ${review.title}. The notes stay in the history.`,
      reviewId: review.id,
    })
    return done(next, "Review closed.")
  }
  if (lifecycle === "archived") {
    if (review.lifecycle === "draft") return same(state, "Delete a draft, or publish it first.")
    if (review.lifecycle === "archived") return same(state, "This review is already archived.")
    let next = replaceReview(state, { ...review, lifecycle: "archived", updatedAt: now })
    next = withActivity(next, { type: "archived", message: `${user.name} archived ${review.title}.`, reviewId: review.id })
    return done(next, "Review archived.")
  }
  if (review.lifecycle !== "completed" && review.lifecycle !== "archived") {
    return same(state, "This review is already open.")
  }
  let next = replaceReview(state, { ...review, lifecycle: "open", completedAt: undefined, updatedAt: now })
  next = withActivity(next, { type: "reopened", message: `${user.name} reopened ${review.title}.`, reviewId: review.id })
  next = withNotes(next, review.reviewers.map((reviewer) => reviewer.userId), {
    kind: "reopened",
    title: "Review reopened",
    body: `${user.name} reopened ${review.title}. You can add or edit feedback again.`,
    reviewId: review.id,
  })
  return done(next, "Review reopened.")
}

export function setResolved(state: AppState, id: string, resolved: boolean): Mutation {
  const user = actor(state)
  const review = state.reviews.find((item) => item.id === id)
  if (!user || !review) return same(state, "That review is no longer here.")
  if (user.id !== review.ownerId) return same(state, "Only the author can resolve this review.")
  if (review.lifecycle === "draft" || review.lifecycle === "archived") {
    return same(state, "Resolve an open review. Restore it from the archive first.")
  }
  const now = stamp()
  if (resolved) {
    if (review.resolvedAt || review.lifecycle === "completed") return done(state)
    if (boardColumn(review, state.feedback) !== "reviewed") {
      return same(state, "Resolve a review after three peer reviews are in.")
    }
    let next = replaceReview(state, { ...review, resolvedAt: now, updatedAt: now })
    next = withActivity(next, { type: "resolved", message: `${user.name} resolved ${review.title}.`, reviewId: review.id })
    return done(next, "Marked resolved.")
  }
  if (review.lifecycle === "completed") {
    let next = replaceReview(state, { ...review, lifecycle: "open", completedAt: undefined, resolvedAt: undefined, updatedAt: now })
    next = withActivity(next, { type: "reopened", message: `${user.name} moved ${review.title} back.`, reviewId: review.id })
    return done(next, "Moved back.")
  }
  if (!review.resolvedAt) return done(state)
  let next = replaceReview(state, { ...review, resolvedAt: undefined, updatedAt: now })
  next = withActivity(next, { type: "reopened", message: `${user.name} moved ${review.title} back.`, reviewId: review.id })
  return done(next, "Moved back.")
}

export function restoreReview(state: AppState, id: string): Mutation {
  const user = actor(state)
  const review = state.reviews.find((item) => item.id === id)
  if (!user || !review) return same(state, "That review is no longer here.")
  if (!isManager(user, review)) return same(state, "Only the author or an admin can restore this review.")
  if (review.lifecycle !== "archived") return same(state, "This review is not archived.")
  const now = stamp()
  let next = replaceReview(state, { ...review, lifecycle: "open", completedAt: undefined, updatedAt: now })
  next = withActivity(next, { type: "reopened", message: `${user.name} restored ${review.title} from the archive.`, reviewId: review.id })
  return done(next, "Review restored.")
}

export function sweepBoard(state: AppState): Mutation {
  const nowMs = Date.now()
  const now = new Date(nowMs).toISOString()
  let next = state
  let changed = false
  for (const review of state.reviews) {
    if (review.lifecycle === "draft") continue
    if (review.lifecycle !== "archived" && (review.resolvedAt || (review.lifecycle === "completed" && review.completedAt))) {
      const settledAt = review.resolvedAt || review.completedAt
      const age = settledAt ? nowMs - Date.parse(settledAt) : 0
      if (settledAt && age >= RESOLVE_ARCHIVE_DAYS * 24 * 60 * 60 * 1000) {
        next = replaceReview(next, { ...review, lifecycle: "archived", updatedAt: now })
        next = withActivity(next, { type: "archived", message: `${review.title} was archived 5 days after it was resolved.`, reviewId: review.id })
        changed = true
        continue
      }
    }
    const current = next.reviews.find((item) => item.id === review.id) ?? review
    if (current.lifecycle !== "open" || current.resolvedAt || current.staleRemindedAt) continue
    if (boardColumn(current, next.feedback) !== "pending") continue
    if (nowMs - Date.parse(current.createdAt) < PENDING_REMIND_MS) continue
    const waiting = current.reviewers.filter((reviewer) => reviewer.userId !== current.ownerId && reviewer.status !== "completed").map((reviewer) => reviewer.userId)
    if (waiting.length === 0) continue
    const createdAt = now
    const seen = new Set<string>()
    const additions: Notification[] = []
    for (const userId of waiting) {
      if (seen.has(userId)) continue
      seen.add(userId)
      additions.push({
        id: uid("ntf"),
        userId,
        title: "Review still pending",
        body: `${current.title} has been waiting for a review for more than 48 hours.`,
        reviewId: current.id,
        kind: "reminder",
        read: false,
        createdAt,
      })
    }
    next = {
      ...next,
      notifications: [...additions, ...next.notifications].slice(0, 40),
      reviews: next.reviews.map((item) => (item.id === current.id ? { ...item, staleRemindedAt: now } : item)),
    }
    changed = true
  }
  return changed ? done(next) : done(state)
}

export function remindReviewer(state: AppState, reviewId: string, userId: string): Mutation {
  const user = actor(state)
  const review = state.reviews.find((item) => item.id === reviewId)
  const reviewer = review ? assignmentFor(review, userId) : undefined
  const person = state.users.find((item) => item.id === userId)
  if (!user || !review || !reviewer || !person) return same(state, "That reviewer is not on this review.")
  if (!isManager(user, review)) return same(state, "Only the owner or an admin can send a reminder.")
  if (review.lifecycle !== "open") return same(state, "Reminders go out while a review is open.")
  if (reviewer.status === "completed") return same(state, `${person.name} has already finished.`)
  let next = withNotes(state, [person.id], {
    kind: "reminder",
    title: "Reminder to review",
    body: `${user.name} is waiting on your notes for ${review.title}.`,
    reviewId: review.id,
  })
  next = withActivity(next, {
    type: "reminder",
    message: `${user.name} reminded ${person.name} about ${review.title}.`,
    reviewId: review.id,
  })
  return done(next, `Reminder is in ${person.name.split(" ")[0]}’s notifications.`)
}

export function setReviewerStatus(
  state: AppState,
  reviewId: string,
  userId: string,
  status: Extract<ReviewerStatus, "completed" | "in_progress">,
): Mutation {
  const user = actor(state)
  const review = state.reviews.find((item) => item.id === reviewId)
  if (!user || !review) return same(state, "That review is no longer here.")
  if (review.lifecycle !== "open") return same(state, "This review is closed.")
  const assignment = assignmentFor(review, userId)
  if (!assignment) return same(state, "That person is not a reviewer.")
  if (user.id !== userId && !isManager(user, review)) return same(state, "You can update your own review status.")
  const reviewers = review.reviewers.map((reviewer) =>
    reviewer.userId === userId ? { ...reviewer, status } : reviewer,
  )
  let next = replaceReview(state, { ...review, reviewers, updatedAt: stamp() })
  const person = state.users.find((item) => item.id === userId)
  if (status === "completed" && person) {
    next = withActivity(next, {
      type: "feedback",
      message: `${person.name} marked their review of ${review.title} complete.`,
      reviewId: review.id,
    })
    next = withNotes(next, [review.ownerId], {
      kind: "feedback",
      title: "Reviewer finished",
      body: `${person.name} marked ${review.title} complete.`,
      reviewId: review.id,
    })
  }
  const updated = next.reviews.find((item) => item.id === review.id)
  if (
    status === "completed" &&
    updated &&
    updated.lifecycle === "open" &&
    assignedReviewers(updated).length > 0 &&
    assignedReviewers(updated).every((reviewer) => reviewer.status === "completed")
  ) {
    const closedAt = stamp()
    next = replaceReview(next, { ...updated, lifecycle: "completed", completedAt: closedAt, updatedAt: closedAt })
    next = withActivity(next, {
      type: "completed",
      message: `${updated.title} is complete. Every assigned reviewer is done.`,
      reviewId: updated.id,
    })
    return done(next, "All reviewers done. Review completed.")
  }
  return done(next, status === "completed" ? "Marked as completed." : "Review marked in progress.")
}

export function saveFeedback(state: AppState, draft: FeedbackDraft, mode: "draft" | "submit"): Mutation {
  const user = actor(state)
  if (!user) return same(state, "Sign in to leave feedback.")
  const review = state.reviews.find((item) => item.id === draft.reviewId)
  if (!review) return same(state, "That review is no longer here.")
  if (review.lifecycle !== "open") return same(state, "This review is closed.")
  if (user.id === review.ownerId) return same(state, "You can comment on your own design, not review it.")
  if (user.accountStatus !== "active" && user.accountStatus !== "invited") return same(state, "Sign in to leave feedback.")
  const existing = draft.id ? state.feedback.find((item) => item.id === draft.id) : undefined
  if (draft.id && !existing) return same(state, "That note is no longer here.")
  if (existing && existing.authorId !== user.id) return same(state, "You can edit your own notes.")
  if (existing && existing.reviewId !== review.id) return same(state, "That note belongs to another review.")
  const activeCriteria = state.criteria.filter((item) => item.active)
  if (!activeCriteria.length && !existing) return same(state, "Add a criterion in Settings before leaving feedback.")
  const retainedCriterionIds = existing?.criterionIds?.length ? existing.criterionIds : existing ? [existing.criterionId] : []
  const allowedCriterionIds = new Set([...activeCriteria.map((item) => item.id), ...retainedCriterionIds])
  const requestedCriterionIds = [...new Set(draft.criterionIds?.length ? draft.criterionIds : [draft.criterionId])]
  if (requestedCriterionIds.some((id) => !allowedCriterionIds.has(id))) return same(state, "Choose active criteria.")
  const criterionIds = requestedCriterionIds
  if (!criterionIds.length || !criterionIds.includes(draft.criterionId)) {
    return same(state, "Choose a criterion.")
  }
  const errors = validateFeedback(draft, mode)
  if (errors.length) return same(state, errors[0])
  const now = stamp()
  const record: Feedback = {
    id: existing?.id ?? uid("fb"),
    reviewId: review.id,
    criterionId: draft.criterionId,
    criterionIds,
    authorId: user.id,
    observation: clip(draft.observation, 800),
    feedback: clip(draft.feedback, 1200),
    recommendation: clip(draft.recommendation, 800),
    severity: draft.severity,
    figmaLink: draft.figmaLink.trim() ? normalizeHttpUrl(draft.figmaLink) : "",
    status: existing && existing.status !== "draft" && mode === "submit" ? existing.status : mode === "draft" ? "draft" : "open",
    ownerResponse: existing?.ownerResponse ?? "",
    ownerResponseAt: existing?.ownerResponseAt,
    createdAt: existing?.createdAt ?? now,
    updatedAt: now,
  }
  const feedback = existing
    ? state.feedback.map((item) => (item.id === record.id ? record : item))
    : [record, ...state.feedback]
  const known = review.reviewers.some((reviewer) => reviewer.userId === user.id)
  const reviewed = mode === "submit"
  const reviewers = known
    ? review.reviewers.map((reviewer) => {
        if (reviewer.userId !== user.id) return reviewer
        if (reviewed) return { ...reviewer, status: "completed" as const }
        if (reviewer.status === "pending") return { ...reviewer, status: "in_progress" as const }
        return reviewer
      })
    : [...review.reviewers, { userId: user.id, focus: "General", status: reviewed ? "completed" as const : "in_progress" as const }]
  const today = dateInTimeZone(state.workspace.timezone)
  const startDate = review.startDate > today ? today : review.startDate
  let next: AppState = {
    ...replaceReview({ ...state, feedback }, { ...review, reviewers, startDate, updatedAt: now }),
  }
  if (mode === "submit" && (!existing || existing.status === "draft")) {
    next = withNotes(next, [review.ownerId], {
      kind: "feedback",
      title: "Feedback submitted",
      body: `${user.name} left notes on ${review.title}.`,
      reviewId: review.id,
    })
    next = withActivity(next, {
      type: "feedback",
      message: `${user.name} submitted feedback on ${review.title}.`,
      reviewId: review.id,
    })
  }
  const message = mode === "draft" ? "Draft saved." : existing && existing.status !== "draft" ? "Feedback updated." : "Feedback submitted."
  return done(next, message, record.id)
}

export function deleteFeedback(state: AppState, id: string): Mutation {
  const user = actor(state)
  const item = state.feedback.find((entry) => entry.id === id)
  if (!user || !item) return same(state, "That note is no longer here.")
  const review = state.reviews.find((entry) => entry.id === item.reviewId)
  if (!review || review.lifecycle !== "open") return same(state, "Notes can be removed while the review is open.")
  if (item.authorId !== user.id && !isManager(user, review)) return same(state, "You can remove your own notes.")
  const feedback = state.feedback.filter((entry) => entry.id !== id)
  const still = feedback.some((entry) => entry.reviewId === review.id && entry.authorId === item.authorId && entry.status !== "draft")
  const reviewers = review.reviewers.map((reviewer) => {
    if (reviewer.userId === item.authorId && !still) return { ...reviewer, status: "pending" as const }
    return reviewer
  })
  return done(replaceReview({ ...state, feedback }, { ...review, reviewers, updatedAt: stamp() }), "Note removed.")
}

export function setFeedbackStatus(state: AppState, id: string, status: Exclude<FeedbackStatus, "draft">): Mutation {
  const user = actor(state)
  const item = state.feedback.find((entry) => entry.id === id)
  if (!user || !item) return same(state, "That note is no longer here.")
  if (item.status === "draft") return same(state, "Draft notes are not visible to the owner yet.")
  const review = state.reviews.find((entry) => entry.id === item.reviewId)
  if (!review) return same(state, "That review is no longer here.")
  if (!isManager(user, review)) return same(state, "Only the owner or an admin can update note status.")
  const feedback = state.feedback.map((entry) =>
    entry.id === id ? { ...entry, status, updatedAt: stamp() } : entry,
  )
  return done({ ...state, feedback }, status === "resolved" ? "Marked resolved." : status === "acknowledged" ? "Acknowledged." : "Reopened.")
}

export function respondToFeedback(state: AppState, id: string, response: string): Mutation {
  const user = actor(state)
  const item = state.feedback.find((entry) => entry.id === id)
  if (!user || !item) return same(state, "That note is no longer here.")
  const review = state.reviews.find((entry) => entry.id === item.reviewId)
  if (!review) return same(state, "That review is no longer here.")
  if (!isManager(user, review)) return same(state, "Only the owner or an admin can respond.")
  if (item.status === "draft") return same(state, "Wait until the note is submitted.")
  const text = clip(response, 800)
  if (!text) return same(state, "Write a response first.")
  const now = stamp()
  const feedback = state.feedback.map((entry) =>
    entry.id === id
      ? {
          ...entry,
          ownerResponse: text,
          ownerResponseAt: now,
          status: entry.status === "open" ? "acknowledged" as const : entry.status,
          updatedAt: now,
        }
      : entry,
  )
  let next: AppState = { ...state, feedback }
  next = withNotes(next, [item.authorId], {
    kind: "response",
    title: "Owner responded",
    body: `${user.name} responded on ${review.title}.`,
    reviewId: review.id,
  })
  return done(next, "Response saved.")
}

export function saveCriterion(state: AppState, draft: CriterionDraft): Mutation {
  if (!actor(state)) return same(state, "Sign in to edit criteria.")
  const name = clip(draft.name, 80)
  if (!name) return same(state, "Name the criterion.")
  if (!clip(draft.description, 400)) return same(state, "Add a short description.")
  const nowOrder = state.criteria.reduce((max, item) => Math.max(max, item.order), 0) + 1
  const existing = draft.id ? state.criteria.find((item) => item.id === draft.id) : undefined
  const record = {
    id: existing?.id ?? uid("crit"),
    name,
    category: draft.category,
    description: clip(draft.description, 400),
    guidance: clip(draft.guidance, 1000),
    priority: draft.priority,
    active: draft.active,
    order: existing?.order ?? nowOrder,
  }
  const criteria = existing
    ? state.criteria.map((item) => (item.id === record.id ? record : item))
    : [...state.criteria, record]
  return done({ ...state, criteria }, existing ? "Criterion updated." : "Criterion added.", record.id)
}

export function duplicateCriterion(state: AppState, id: string): Mutation {
  const source = state.criteria.find((item) => item.id === id)
  if (!source) return same(state, "That criterion is no longer here.")
  return saveCriterion(state, {
    name: `${source.name} copy`.slice(0, 80),
    category: source.category,
    description: source.description,
    guidance: source.guidance,
    priority: source.priority,
    active: source.active,
  })
}

export function deleteCriterion(state: AppState, id: string): Mutation {
  if (!state.criteria.some((item) => item.id === id)) return same(state, "That criterion is no longer here.")
  return done({
    ...state,
    criteria: state.criteria.filter((item) => item.id !== id),
    reviews: state.reviews.map((review) => ({
      ...review,
      criteriaIds: review.criteriaIds.filter((item) => item !== id),
    })),
    templates: state.templates.map((template) => ({
      ...template,
      criteriaIds: template.criteriaIds.filter((item) => item !== id),
    })),
  }, "Criterion removed.")
}

export function reorderCriterion(state: AppState, id: string, direction: -1 | 1): Mutation {
  const list = [...state.criteria].sort((a, b) => a.order - b.order)
  const index = list.findIndex((item) => item.id === id)
  const target = index + direction
  if (index < 0 || target < 0 || target >= list.length) return same(state, "That criterion cannot move further.")
  const current = list[index]
  const swap = list[target]
  const criteria = state.criteria.map((item) => {
    if (item.id === current.id) return { ...item, order: swap.order }
    if (item.id === swap.id) return { ...item, order: current.order }
    return item
  })
  return done({ ...state, criteria })
}

export function saveTemplate(state: AppState, name: string, criteriaIds: string[]): Mutation {
  const title = clip(name, 80)
  if (!title) return same(state, "Name the template.")
  if (criteriaIds.length === 0) return same(state, "Select at least one criterion.")
  const template = { id: uid("tpl"), name: title, criteriaIds: [...new Set(criteriaIds)] }
  return done({ ...state, templates: [...state.templates, template] }, "Template saved.", template.id)
}

export function deleteTemplate(state: AppState, id: string): Mutation {
  return done({ ...state, templates: state.templates.filter((item) => item.id !== id) }, "Template removed.")
}

export function updateMember(
  state: AppState,
  id: string,
  patch: { role?: Role; title?: string },
): Mutation {
  const user = actor(state)
  if (!user || user.role !== "admin") return same(state, "Only an admin can change roles.")
  if (patch.role !== undefined && patch.role !== "admin" && patch.role !== "member") return same(state, "That role is not valid.")
  const target = state.users.find((item) => item.id === id)
  if (!target) return same(state, "That person is no longer here.")
  if (patch.role === "admin" && target.email.toLowerCase() !== PRIMARY_ADMIN_EMAIL) return same(state, "Only the primary administrator can hold the admin role.")
  if (patch.role === "member" && target.email.toLowerCase() === PRIMARY_ADMIN_EMAIL) return same(state, "The primary administrator must remain an admin.")
  if (patch.role && patch.role !== "admin" && target.role === "admin") {
    if (isSuperAdmin(target, state.workspace, state.users)) return same(state, "The workspace owner stays an admin.")
    const admins = state.users.filter((item) => item.role === "admin")
    if (admins.length === 1) return same(state, "The workspace needs at least one admin.")
  }
  return done({
    ...state,
    users: state.users.map((item) =>
      item.id === id
        ? { ...item, role: patch.role ?? item.role, title: patch.title !== undefined ? clip(patch.title, 80) : item.title }
        : item,
    ),
  }, "Member updated.")
}

export function removeMember(state: AppState, id: string): Mutation {
  const user = actor(state)
  if (!user || user.role !== "admin") return same(state, "Only an admin can remove a member.")
  if (user.id === id) return same(state, "You cannot remove yourself.")
  const owns = state.reviews.some((review) => review.ownerId === id && review.lifecycle !== "archived")
  const assigned = state.reviews.some((review) => review.reviewers.some((reviewer) => reviewer.userId === id) && review.lifecycle !== "archived")
  if (owns || assigned) return same(state, "Remove them from open reviews before removing them from the workspace.")
  return done({
    ...state,
    users: state.users.map((item) => item.id === id ? { ...item, role: "member", accountStatus: "disabled" } : item),
  }, "Access removed. Review history is retained.")
}

const AVATAR_IDS = new Set([
  "blob", "cloud", "gem", "clover", "bloom", "heart", "scallop", "drop", "bean", "peak", "shield", "burst", "hex",
  "smile", "wink", "calm", "grin", "star", "spark",
])
const AVATAR_COLORS = new Set(["#FF385C", "#7C5CFF", "#008A5B", "#E08A00", "#2B7FFF", "#C2410C", "#222222", "#E15615", "#5DC19C", "#9B1D64", "#542725"])

export function updateProfile(state: AppState, patch: { name: string; title: string; avatar?: string; avatarColor?: string }): Mutation {
  const user = actor(state)
  if (!user) return same(state, "Sign in to edit your profile.")
  const name = clip(patch.name, 80)
  if (!name) return same(state, "Your name cannot be empty.")
  const avatar = patch.avatar && AVATAR_IDS.has(patch.avatar) ? patch.avatar : user.avatar
  const avatarColor = patch.avatarColor && AVATAR_COLORS.has(patch.avatarColor.toUpperCase()) ? patch.avatarColor.toUpperCase() : patch.avatarColor && AVATAR_COLORS.has(patch.avatarColor) ? patch.avatarColor : user.avatarColor
  return done({
    ...state,
    users: state.users.map((item) =>
      item.id === user.id ? { ...item, name, title: clip(patch.title, 80), avatar, avatarColor } : item,
    ),
  }, "Profile saved.")
}

function ownedCards(user: User) {
  const seen = new Set<string>()
  const cards: { id: string; revealed?: boolean }[] = []
  for (const card of user.collectables ?? []) {
    if (!card || !COLLECTABLE_IDS.has(card.id) || seen.has(card.id)) continue
    seen.add(card.id)
    cards.push({ id: card.id, revealed: Boolean(card.revealed) })
  }
  return cards
}

export function claimCollectables(state: AppState, userId: string): Mutation {
  const actorUser = actor(state)
  if (!actorUser) return same(state, "Sign in to collect a card.")
  const person = state.users.find((user) => user.id === userId)
  if (!person) return same(state, "That person is no longer here.")
  const owned = ownedCards(person)
  const entitled = cardsEarned(peerReviewIds(person.id, state.reviews, state.feedback).length)
  if (owned.length >= entitled) return done(state, "Collection is up to date.")
  const held = new Set(owned.map((card) => card.id))
  const next = [...owned]
  while (next.length < entitled) {
    const pool = COLLECTABLES.filter((card) => !held.has(card.id))
    if (!pool.length) break
    const card = pool[randomInt(pool.length)]
    held.add(card.id)
    next.push({ id: card.id, revealed: false })
  }
  return done({
    ...state,
    users: state.users.map((user) => user.id === person.id ? { ...user, collectables: next } : user),
  }, next.length === owned.length + 1 ? "A new card is ready to reveal." : "New cards are ready to reveal.")
}

export function revealCollectable(state: AppState, cardId: string): Mutation {
  const user = actor(state)
  if (!user) return same(state, "Sign in to reveal a card.")
  if (!COLLECTABLE_IDS.has(cardId)) return same(state, "That card is not in this series.")
  const owned = ownedCards(user)
  const card = owned.find((item) => item.id === cardId)
  if (!card) return same(state, "Finish more reviews to earn this card.")
  if (card.revealed) return done(state, "Already revealed.")
  return done({
    ...state,
    users: state.users.map((item) =>
      item.id === user.id
        ? { ...item, collectables: owned.map((entry) => entry.id === cardId ? { ...entry, revealed: true } : entry) }
        : item,
    ),
  }, "Card revealed.")
}

export function saveKnowledgeProgress(state: AppState, progress: unknown): Mutation {
  const user = actor(state)
  if (!user) return same(state, "Sign in to save your progress.")
  const current = sanitizeKnowledgeProgress(user.knowledge)
  const incoming = sanitizeKnowledgeProgress(progress)
  const next = mergeKnowledgeProgress(incoming, current)
  if (knowledgeProgressEquals(current, next)) return done(state, "Progress is up to date.")
  return done({
    ...state,
    users: state.users.map((item) =>
      item.id === user.id ? { ...item, knowledge: next } : item,
    ),
  }, "Progress saved.")
}

export function setAvailability(state: AppState, range: { from: string; until: string } | null): Mutation {
  const user = actor(state)
  if (!user) return same(state, "Sign in to set your availability.")
  const clear = (item: User) => {
    const next = { ...item }
    delete next.unavailableFrom
    delete next.unavailableUntil
    return next
  }
  if (!range) {
    return done({
      ...state,
      users: state.users.map((item) => item.id === user.id ? clear(item) : item),
    }, "You are available.")
  }
  if (typeof range.from !== "string") return same(state, "Choose a valid date.")
  const from = range.from.trim()
  const until = (typeof range.until === "string" ? range.until : range.from).trim()
  if (!/^\d{4}-\d{2}-\d{2}$/.test(from) || !/^\d{4}-\d{2}-\d{2}$/.test(until)) {
    return same(state, "Choose a valid date.")
  }
  if (until < from) return same(state, "The end date has to be on or after the start date.")
  return done({
    ...state,
    users: state.users.map((item) => item.id === user.id ? { ...item, unavailableFrom: from, unavailableUntil: until } : item),
  }, "Availability saved.")
}

export function updateWorkspace(
  state: AppState,
  patch: { name: string; timezone: string; reminderHours: number | null },
): Mutation {
  const user = actor(state)
  if (!user || user.role !== "admin") return same(state, "Only an admin can change workspace settings.")
  const name = clip(patch.name, 60)
  if (!name) return same(state, "The workspace needs a name.")
  const zones = new Set(TIMEZONES.map((zone) => zone.value))
  if (typeof patch.timezone !== "string" || (!zones.has(patch.timezone) && patch.timezone !== state.workspace.timezone)) {
    return same(state, "Choose a time zone from the list.")
  }
  const reminders = new Set(REMINDER_OPTIONS.map((item) => Number(item.value)))
  if (patch.reminderHours !== null && (typeof patch.reminderHours !== "number" || !reminders.has(patch.reminderHours))) {
    return same(state, "Choose a reminder from the list.")
  }
  return done({
    ...state,
    workspace: { ...state.workspace, name, timezone: patch.timezone, reminderHours: patch.reminderHours },
  }, "Workspace saved.")
}

export function addProject(state: AppState, name: string): Mutation {
  const user = actor(state)
  if (!user) return same(state, "Sign in to add a project.")
  const project = clip(name, 80)
  if (!project) return same(state, "Enter a project name.")
  if (state.workspace.projects.some((item) => item.toLowerCase() === project.toLowerCase())) {
    return same(state, "That project already exists.")
  }
  return done({ ...state, workspace: { ...state.workspace, projects: [...state.workspace.projects, project] } }, "Project added.")
}

export function renameProject(state: AppState, from: string, to: string): Mutation {
  const user = actor(state)
  if (!user) return same(state, "Sign in to edit a project.")
  const nextName = clip(to, 80)
  if (!nextName) return same(state, "Enter a project name.")
  if (!state.workspace.projects.includes(from)) return same(state, "That project is no longer here.")
  if (state.workspace.projects.some((item) => item !== from && item.toLowerCase() === nextName.toLowerCase())) {
    return same(state, "That project already exists.")
  }
  return done({
    ...state,
    workspace: { ...state.workspace, projects: state.workspace.projects.map((item) => (item === from ? nextName : item)) },
    reviews: state.reviews.map((review) => (review.project === from ? { ...review, project: nextName } : review)),
  }, "Project updated.")
}

export function removeProject(state: AppState, name: string): Mutation {
  const user = actor(state)
  if (!user) return same(state, "Sign in to remove a project.")
  if (!state.workspace.projects.includes(name)) return same(state, "That project is no longer here.")
  return done({
    ...state,
    workspace: { ...state.workspace, projects: state.workspace.projects.filter((item) => item !== name) },
  }, "Project removed.")
}

const THEMES = new Set<Theme>(["light", "dark", "warm"])

export function setTheme(state: AppState, theme: Theme): Mutation {
  const user = actor(state)
  if (!user) return same(state, "Sign in to change the appearance.")
  if (!THEMES.has(theme)) return same(state, "Choose a valid theme.")
  const message =
    theme === "dark"
      ? "Dark mode is on for you."
      : theme === "warm"
        ? "Warm theme is on for you."
        : "Light mode is on for you."
  return done(
    {
      ...state,
      users: state.users.map((item) => (item.id === user.id ? { ...item, theme } : item)),
    },
    message,
  )
}

export function markRead(state: AppState, id: string): Mutation {
  return done({
    ...state,
    notifications: state.notifications.map((item) =>
      item.id === id && item.userId === state.currentUserId ? { ...item, read: true } : item,
    ),
  })
}

export async function loadSample(state: AppState): Promise<Mutation> {
  const me = actor(state)
  if (!me) return same(state, "Sign in first.")
  if (!isSuperAdmin(me, state.workspace, state.users)) return same(state, "Only the workspace owner can load sample data.")
  const { createSeed } = await import("@/lib/seed")
  const fresh = createSeed()
  const swap = (id: string) => (id === "user_tashi" ? me.id : id)
  const users = [
    { ...me, role: "admin" as const, theme: me.theme ?? state.workspace.theme },
    ...fresh.users.filter((user) => user.id !== "user_tashi" && user.email.toLowerCase() !== me.email.toLowerCase()),
  ]
  return done(
    {
      ...fresh,
      currentUserId: me.id,
      provider: state.provider,
      workspace: {
        ...fresh.workspace,
        theme: state.workspace.theme,
        name: state.workspace.name || fresh.workspace.name,
        ownerId: superAdminId(state.workspace, state.users) ?? me.id,
      },
      users,
      reviews: fresh.reviews.map((review) => ({
        ...review,
        ownerId: swap(review.ownerId),
        reviewers: review.reviewers.map((reviewer) => ({ ...reviewer, userId: swap(reviewer.userId) })),
      })),
      feedback: fresh.feedback.map((item) => ({ ...item, authorId: swap(item.authorId) })),
      notifications: fresh.notifications
        .map((item) => ({ ...item, userId: swap(item.userId) }))
        .filter((item) => users.some((user) => user.id === item.userId)),
      activities: fresh.activities.map((item) => ({ ...item, actorId: swap(item.actorId) })),
    },
    "Sample workspace loaded. You stay signed in as yourself.",
  )
}

export function markAllRead(state: AppState): Mutation {
  return done({
    ...state,
    notifications: state.notifications.map((item) =>
      item.userId === state.currentUserId ? { ...item, read: true } : item,
    ),
  }, "Notifications marked read.")
}
