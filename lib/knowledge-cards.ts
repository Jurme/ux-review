export type {
  ComparisonKind,
  KnowledgeCard,
  KnowledgeCategory,
  KnowledgeCategoryId,
  KnowledgeLesson,
  KnowledgeQuizQuestion,
} from "@/lib/knowledge-types"
export { KNOWLEDGE_CATEGORIES, KNOWLEDGE_CATEGORY_MAP } from "@/lib/knowledge-types"

import { USABILITY_CARDS } from "@/lib/knowledge-data/usability"
import { VISUAL_CARDS } from "@/lib/knowledge-data/visual"
import { INTERACTION_CARDS } from "@/lib/knowledge-data/interaction"
import { ACCESSIBILITY_CARDS } from "@/lib/knowledge-data/accessibility"
import { IA_CARDS } from "@/lib/knowledge-data/ia"
import { RESEARCH_CARDS } from "@/lib/knowledge-data/research"
import type { KnowledgeCard } from "@/lib/knowledge-types"

export const KNOWLEDGE_CARDS: KnowledgeCard[] = [
  ...USABILITY_CARDS,
  ...VISUAL_CARDS,
  ...INTERACTION_CARDS,
  ...ACCESSIBILITY_CARDS,
  ...IA_CARDS,
  ...RESEARCH_CARDS,
]

export function featuredKnowledgeCard(date = new Date()): KnowledgeCard {
  const start = new Date(date.getFullYear(), 0, 0)
  const day = Math.floor((date.getTime() - start.getTime()) / 86_400_000)
  const index = (day + 10) % KNOWLEDGE_CARDS.length
  return KNOWLEDGE_CARDS[index] ?? KNOWLEDGE_CARDS[10]
}
