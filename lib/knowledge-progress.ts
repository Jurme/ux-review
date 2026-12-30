import { KNOWLEDGE_CARDS, type KnowledgeCard } from "@/lib/knowledge-cards"
import type { KnowledgeQuizResult, UserKnowledgeProgress } from "@/lib/types"

export type SavedQuizResult = KnowledgeQuizResult
export type KnowledgeProgress = UserKnowledgeProgress

export const EMPTY_KNOWLEDGE_PROGRESS: KnowledgeProgress = {
  explored: [],
  quizzes: {},
}

export const KNOWLEDGE_CARD_BY_ID = new Map(
  KNOWLEDGE_CARDS.map((card) => [card.id, card]),
)

export function knowledgeStorageKey(userId: string) {
  return `ux-review.knowledge.${userId}`
}

export function passThreshold(total: number) {
  return Math.max(1, Math.ceil(total * 0.75))
}

export function normalizeQuizResult(
  entry: SavedQuizResult | undefined,
  card: KnowledgeCard,
): SavedQuizResult | undefined {
  if (!entry || typeof entry !== "object") return undefined
  const total = card.quiz.length
  if (
    !Array.isArray(entry.answers) ||
    entry.answers.length !== total ||
    entry.total !== total
  ) {
    return undefined
  }
  const answers: number[] = []
  for (let idx = 0; idx < total; idx += 1) {
    const answer = entry.answers[idx]
    const optionsLength = card.quiz[idx].options.length
    if (
      typeof answer !== "number" ||
      !Number.isInteger(answer) ||
      answer < 0 ||
      answer >= optionsLength
    ) {
      return undefined
    }
    answers.push(answer)
  }
  const score = card.quiz.reduce(
    (sum, question, idx) => sum + (answers[idx] === question.correctIndex ? 1 : 0),
    0,
  )
  return {
    answers,
    score,
    total,
    correct: score >= passThreshold(total),
  }
}

export function sanitizeKnowledgeProgress(input: unknown): KnowledgeProgress {
  if (!input || typeof input !== "object" || Array.isArray(input)) {
    return EMPTY_KNOWLEDGE_PROGRESS
  }
  const raw = input as { explored?: unknown; quizzes?: unknown }
  const seenExplored = new Set<string>()
  const explored: string[] = []
  if (Array.isArray(raw.explored)) {
    for (const value of raw.explored) {
      if (typeof value !== "string") continue
      if (!KNOWLEDGE_CARD_BY_ID.has(value) || seenExplored.has(value)) continue
      seenExplored.add(value)
      explored.push(value)
    }
  }
  const quizzes: Record<string, SavedQuizResult> = {}
  if (raw.quizzes && typeof raw.quizzes === "object" && !Array.isArray(raw.quizzes)) {
    for (const [cardId, entry] of Object.entries(raw.quizzes as Record<string, unknown>)) {
      const card = KNOWLEDGE_CARD_BY_ID.get(cardId)
      if (!card) continue
      const normalized = normalizeQuizResult(entry as SavedQuizResult | undefined, card)
      if (!normalized) continue
      quizzes[cardId] = normalized
      if (!seenExplored.has(cardId)) {
        seenExplored.add(cardId)
        explored.push(cardId)
      }
    }
  }
  return { explored, quizzes }
}

function pickBetterQuizResult(
  primary: SavedQuizResult | undefined,
  secondary: SavedQuizResult | undefined,
): SavedQuizResult | undefined {
  if (!primary) return secondary
  if (!secondary) return primary
  if (primary.correct !== secondary.correct) return primary.correct ? primary : secondary
  const primaryScore = primary.score ?? 0
  const secondaryScore = secondary.score ?? 0
  if (primaryScore !== secondaryScore) return primaryScore > secondaryScore ? primary : secondary
  return primary
}

export function mergeKnowledgeProgress(
  primary?: KnowledgeProgress | null,
  secondary?: KnowledgeProgress | null,
): KnowledgeProgress {
  const first = sanitizeKnowledgeProgress(primary)
  const second = sanitizeKnowledgeProgress(secondary)
  const seenExplored = new Set<string>()
  const explored: string[] = []
  for (const id of [...first.explored, ...second.explored]) {
    if (seenExplored.has(id)) continue
    seenExplored.add(id)
    explored.push(id)
  }
  const quizzes: Record<string, SavedQuizResult> = {}
  const cardIds = new Set([...Object.keys(first.quizzes), ...Object.keys(second.quizzes)])
  for (const cardId of cardIds) {
    const chosen = pickBetterQuizResult(first.quizzes[cardId], second.quizzes[cardId])
    if (chosen) quizzes[cardId] = chosen
  }
  return { explored, quizzes }
}

export function knowledgeProgressEquals(
  a?: KnowledgeProgress | null,
  b?: KnowledgeProgress | null,
): boolean {
  const first = sanitizeKnowledgeProgress(a)
  const second = sanitizeKnowledgeProgress(b)
  if (first.explored.length !== second.explored.length) return false
  const firstExplored = new Set(first.explored)
  for (const id of second.explored) {
    if (!firstExplored.has(id)) return false
  }
  const firstKeys = Object.keys(first.quizzes)
  const secondKeys = Object.keys(second.quizzes)
  if (firstKeys.length !== secondKeys.length) return false
  for (const key of firstKeys) {
    const qa = first.quizzes[key]
    const qb = second.quizzes[key]
    if (!qb) return false
    if (qa.correct !== qb.correct || qa.score !== qb.score || qa.total !== qb.total) return false
    const aa = qa.answers ?? []
    const ab = qb.answers ?? []
    if (aa.length !== ab.length) return false
    for (let i = 0; i < aa.length; i += 1) {
      if (aa[i] !== ab[i]) return false
    }
  }
  return true
}

export function readKnowledgeProgress(key: string): KnowledgeProgress {
  if (typeof window === "undefined") return EMPTY_KNOWLEDGE_PROGRESS
  try {
    const raw = window.localStorage.getItem(key)
    if (!raw) return EMPTY_KNOWLEDGE_PROGRESS
    return sanitizeKnowledgeProgress(JSON.parse(raw))
  } catch {
    return EMPTY_KNOWLEDGE_PROGRESS
  }
}

export function writeKnowledgeProgress(key: string, progress: KnowledgeProgress) {
  if (typeof window === "undefined") return
  try {
    window.localStorage.setItem(key, JSON.stringify(sanitizeKnowledgeProgress(progress)))
  } catch {
    // ignore storage errors
  }
}

export function getPassedKnowledgeCardsFromProgress(
  progress?: KnowledgeProgress | null,
): KnowledgeCard[] {
  const sanitized = sanitizeKnowledgeProgress(progress)
  const seenTitles = new Set<string>()
  const passed: KnowledgeCard[] = []
  for (const card of KNOWLEDGE_CARDS) {
    const result = sanitized.quizzes[card.id]
    if (!result?.correct) continue
    const titleKey = card.title.trim().toLowerCase()
    if (seenTitles.has(titleKey)) continue
    seenTitles.add(titleKey)
    passed.push(card)
  }
  return passed
}

export function getPassedKnowledgeCards(userId: string): KnowledgeCard[] {
  return getPassedKnowledgeCardsFromProgress(readKnowledgeProgress(knowledgeStorageKey(userId)))
}
