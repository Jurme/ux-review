import { KNOWLEDGE_CARDS, type KnowledgeCard } from "@/lib/knowledge-cards"

export type SavedQuizResult = {
  selected?: number
  correct: boolean
  score?: number
  total?: number
  answers?: number[]
}

export type KnowledgeProgress = {
  explored: string[]
  quizzes: Record<string, SavedQuizResult>
}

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
  if (!entry) return undefined
  const total = card.quiz.length
  if (
    !Array.isArray(entry.answers) ||
    entry.answers.length !== total ||
    entry.total !== total
  ) {
    return undefined
  }
  const score = card.quiz.reduce(
    (sum, question, idx) =>
      sum + (entry.answers?.[idx] === question.correctIndex ? 1 : 0),
    0,
  )
  return {
    answers: entry.answers,
    score,
    total,
    correct: score >= passThreshold(total),
  }
}

export function readKnowledgeProgress(key: string): KnowledgeProgress {
  try {
    const raw = window.localStorage.getItem(key)
    if (!raw) return EMPTY_KNOWLEDGE_PROGRESS
    const parsed = JSON.parse(raw) as Partial<KnowledgeProgress>
    const rawQuizzes =
      parsed.quizzes && typeof parsed.quizzes === "object" ? parsed.quizzes : {}
    const quizzes: Record<string, SavedQuizResult> = {}
    for (const [cardId, entry] of Object.entries(rawQuizzes)) {
      const card = KNOWLEDGE_CARD_BY_ID.get(cardId)
      if (!card) continue
      const normalized = normalizeQuizResult(entry, card)
      if (normalized) quizzes[cardId] = normalized
    }
    return {
      explored: Array.isArray(parsed.explored)
        ? parsed.explored.filter((v): v is string => typeof v === "string")
        : [],
      quizzes,
    }
  } catch {
    return EMPTY_KNOWLEDGE_PROGRESS
  }
}

export function getPassedKnowledgeCards(userId: string): KnowledgeCard[] {
  const progress = readKnowledgeProgress(knowledgeStorageKey(userId))
  const seenTitles = new Set<string>()
  const passed: KnowledgeCard[] = []
  for (const card of KNOWLEDGE_CARDS) {
    const result = normalizeQuizResult(progress.quizzes[card.id], card)
    if (!result?.correct) continue
    const titleKey = card.title.trim().toLowerCase()
    if (seenTitles.has(titleKey)) continue
    seenTitles.add(titleKey)
    passed.push(card)
  }
  return passed
}
