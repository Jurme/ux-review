import type { AppState, Workspace } from "@/lib/types"

export type StoredRecord = {
  kind: string
  id: string
  document: string
  position: number
}

const LISTS = [
  ["user", "users"],
  ["criterion", "criteria"],
  ["template", "templates"],
  ["review", "reviews"],
  ["feedback", "feedback"],
  ["notification", "notifications"],
  ["activity", "activities"],
] as const

type ListKey = (typeof LISTS)[number][1]

export function rootDocument(state: AppState) {
  return JSON.stringify({
    version: state.version,
    currentUserId: state.currentUserId,
    provider: state.provider,
  })
}

export function recordsFromState(state: AppState): StoredRecord[] {
  const records: StoredRecord[] = [
    { kind: "root", id: "main", document: rootDocument(state), position: 0 },
    { kind: "workspace", id: "main", document: JSON.stringify(state.workspace), position: 0 },
  ]
  for (const [kind, key] of LISTS) {
    state[key].forEach((item, position) => {
      records.push({ kind, id: item.id, document: JSON.stringify(item), position })
    })
  }
  return records
}

function parseValue(document: string): unknown {
  try {
    return JSON.parse(document) as unknown
  } catch {
    return null
  }
}

export function stateFromRecords(rows: StoredRecord[]): AppState | null {
  const grouped = new Map<string, StoredRecord[]>()
  for (const row of [...rows].sort((a, b) => a.position - b.position || a.id.localeCompare(b.id))) {
    const list = grouped.get(row.kind)
    if (list) list.push(row)
    else grouped.set(row.kind, [row])
  }
  const rootRow = grouped.get("root")?.[0]
  const workspaceRow = grouped.get("workspace")?.[0]
  if (!rootRow || !workspaceRow) return null
  const root = parseValue(rootRow.document) as { version?: unknown; currentUserId?: unknown; provider?: unknown } | null
  const workspace = parseValue(workspaceRow.document) as Workspace | null
  if (!root || root.version !== 1 || !workspace || typeof workspace !== "object") return null
  const lists = {} as Record<ListKey, AppState[ListKey]>
  for (const [kind, key] of LISTS) {
    const items: AppState[ListKey][number][] = []
    for (const row of grouped.get(kind) ?? []) {
      const parsed = parseValue(row.document)
      if (parsed && typeof parsed === "object") items.push(parsed as AppState[ListKey][number])
    }
    lists[key] = items as AppState[ListKey]
  }
  return {
    version: 1,
    currentUserId: typeof root.currentUserId === "string" ? root.currentUserId : null,
    provider: root.provider === "email" || root.provider === "google" || root.provider === "microsoft" ? root.provider : null,
    workspace,
    users: lists.users as AppState["users"],
    criteria: lists.criteria as AppState["criteria"],
    templates: lists.templates as AppState["templates"],
    reviews: lists.reviews as AppState["reviews"],
    feedback: lists.feedback as AppState["feedback"],
    notifications: lists.notifications as AppState["notifications"],
    activities: lists.activities as AppState["activities"],
  }
}
