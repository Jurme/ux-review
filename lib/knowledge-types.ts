export type KnowledgeCategoryId =
  | "usability"
  | "visual"
  | "interaction"
  | "accessibility"
  | "ia"
  | "research"

export type KnowledgeCategory = {
  id: KnowledgeCategoryId
  label: string
  shortLabel: string
  description: string
  accent: string
  tint: string
}

export type ComparisonKind =
  | "target-size"
  | "choices"
  | "status"
  | "form-validation"
  | "empty-state"
  | "microcopy"
  | "error-prevention"
  | "undo"
  | "consistency"
  | "heuristics"
  | "gestalt"
  | "hierarchy"
  | "contrast"
  | "whitespace"
  | "alignment"
  | "balance"
  | "familiarity"
  | "affordance"
  | "feedback"
  | "wcag"
  | "keyboard"
  | "screen-reader"
  | "inclusive"
  | "miller"
  | "disclosure"
  | "cognitive-load"
  | "navigation"
  | "content-hierarchy"
  | "mental-model"
  | "journey"
  | "bias"
  | "ucd"
  | "design-thinking"

export type KnowledgeLesson = {
  title: string
  explanation: string
  whyItMatters: string
  realWorldExample: string
  goodExample: string
  badExample: string
  practicalApplication: string
}

export type KnowledgeQuizQuestion = {
  type: "concept" | "scenario" | "practical"
  question: string
  options: [string, string, string] | [string, string, string, string]
  correctIndex: number
  explanation: string
}

export type KnowledgeCard = {
  id: string
  code: string
  slug: string
  title: string
  category: KnowledgeCategoryId
  readMinutes: number
  summary: string
  definition: string
  whyItMatters: string
  example: string
  commonMistakes: string[]
  lessonGroupLabel: string
  lessons: KnowledgeLesson[]
  checklist: string[]
  takeaway: string
  comparison: {
    badTitle: string
    badCaption: string
    goodTitle: string
    goodCaption: string
    kind: ComparisonKind
  }
  quiz: KnowledgeQuizQuestion[]
}

export const KNOWLEDGE_CATEGORIES: KnowledgeCategory[] = [
  {
    id: "usability",
    label: "Usability Heuristics",
    shortLabel: "Usability",
    description: "Core rules for evaluating how clearly and reliably an interface works.",
    accent: "#2563EB",
    tint: "#EFF6FF",
  },
  {
    id: "visual",
    label: "Visual Design Principles",
    shortLabel: "Visual Design",
    description: "Hierarchy, spacing, grouping, and contrast that guide attention effortlessly.",
    accent: "#7C3AED",
    tint: "#F5F3FF",
  },
  {
    id: "interaction",
    label: "Interaction Design",
    shortLabel: "Interaction",
    description: "Laws that shape target sizing, choices, signifiers, and responsive feedback.",
    accent: "#FF385C",
    tint: "#FFF1F3",
  },
  {
    id: "accessibility",
    label: "Accessibility & Inclusion",
    shortLabel: "Accessibility",
    description: "Designing interfaces everyone can perceive, operate, and understand.",
    accent: "#059669",
    tint: "#ECFDF5",
  },
  {
    id: "ia",
    label: "Information Architecture",
    shortLabel: "Info Architecture",
    description: "Structuring content and flows so people find what they need with less effort.",
    accent: "#D97706",
    tint: "#FFFBEB",
  },
  {
    id: "research",
    label: "UX Research & Psychology",
    shortLabel: "Research",
    description: "How people think, decide, expect, and move through product journeys.",
    accent: "#0891B2",
    tint: "#ECFEFF",
  },
]

export const KNOWLEDGE_CATEGORY_MAP = Object.fromEntries(
  KNOWLEDGE_CATEGORIES.map((item) => [item.id, item]),
) as Record<KnowledgeCategoryId, KnowledgeCategory>
