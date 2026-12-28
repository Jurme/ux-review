import { isState } from "@/lib/access"
import { sql, transaction, type Query } from "@/lib/db"
import { recordsFromState, rootDocument, stateFromRecords, type StoredRecord } from "@/lib/record-state"
import type { Patch } from "@/lib/workspace-patch"
import { diffState } from "@/lib/workspace-patch"
import type { AppState } from "@/lib/types"

const ID = "main"
const PATCH_KEEP = 200

const LISTS = [
  ["user", "users"],
  ["criterion", "criteria"],
  ["template", "templates"],
  ["review", "reviews"],
  ["feedback", "feedback"],
  ["notification", "notifications"],
  ["activity", "activities"],
] as const

type Snapshot = { revision: number; document: string; records: StoredRecord[] }

function asRecords(value: unknown): StoredRecord[] {
  const parsed = typeof value === "string" ? JSON.parse(value) as unknown : value
  if (!Array.isArray(parsed)) return []
  const records: StoredRecord[] = []
  for (const row of parsed) {
    if (!row || typeof row !== "object") continue
    const item = row as { kind?: unknown; id?: unknown; document?: unknown; position?: unknown }
    if (typeof item.kind !== "string" || typeof item.id !== "string") continue
    records.push({
      kind: item.kind,
      id: item.id,
      document: typeof item.document === "string" ? item.document : JSON.stringify(item.document ?? null),
      position: Number(item.position) || 0,
    })
  }
  return records
}

async function readSnapshot(): Promise<Snapshot | null> {
  const rows = await sql<{ revision: number | string; document: string; records: unknown }>(
    `select s.revision, s.document,
      coalesce(
        json_agg(json_build_object('kind', r.kind, 'id', r.id, 'document', r.document, 'position', r.position) order by r.kind, r.position, r.id)
          filter (where r.id is not null),
        '[]'
      ) as records
    from workspace_state s
    left join workspace_records r on true
    where s.id = $1
    group by s.id, s.revision, s.document`,
    [ID],
  )
  const row = rows[0]
  if (!row) return null
  return { revision: Number(row.revision), document: String(row.document), records: asRecords(row.records) }
}

async function insertRecords(query: Query, records: StoredRecord[]) {
  for (let index = 0; index < records.length; index += 40) {
    const slice = records.slice(index, index + 40)
    const params: unknown[] = []
    const tuples = slice.map((record, offset) => {
      const base = offset * 4
      params.push(record.kind, record.id, record.document, record.position)
      return `($${base + 1}, $${base + 2}, $${base + 3}, $${base + 4})`
    })
    await query(
      `insert into workspace_records (kind, id, document, position) values ${tuples.join(", ")}
       on conflict (kind, id) do update set document = excluded.document, position = excluded.position`,
      params,
    )
  }
}

async function migrateBlob() {
  return transaction(async (query) => {
    const rows = await query<{ document: string; revision: number | string }>(
      "select document, revision from workspace_state where id = $1 for update",
      [ID],
    )
    const row = rows[0]
    if (!row) return null
    if (String(row.document) === "{}") {
      const stored = await query<StoredRecord>(
        "select kind, id, document, position from workspace_records order by kind, position, id",
      )
      const state = stateFromRecords(stored.map((item) => ({
        kind: String(item.kind),
        id: String(item.id),
        document: String(item.document),
        position: Number(item.position) || 0,
      })))
      if (!state) return null
      return { state, revision: Number(row.revision) }
    }
    let parsed: unknown
    try {
      parsed = JSON.parse(String(row.document)) as unknown
    } catch {
      return null
    }
    if (!isState(parsed)) return null
    const present = await query("select 1 as ok from workspace_records limit 1")
    if (present.length === 0) await insertRecords(query, recordsFromState(parsed))
    await query("update workspace_state set document = '{}' where id = $1", [ID])
    return { state: parsed, revision: Number(row.revision) }
  })
}

export async function loadState() {
  const snap = await readSnapshot()
  if (!snap) return null
  if (snap.document !== "{}") return migrateBlob()
  const state = stateFromRecords(snap.records)
  if (!state) return null
  return { state, revision: snap.revision }
}

export async function createWorkspace(seed: AppState) {
  await transaction(async (query) => {
    await query(
      "insert into workspace_state (id, document, revision) values ($1, '{}', 1) on conflict (id) do nothing",
      [ID],
    )
    const rows = await query<{ document: string }>("select document from workspace_state where id = $1 for update", [ID])
    const row = rows[0]
    if (!row || String(row.document) !== "{}") return
    const present = await query("select 1 as ok from workspace_records limit 1")
    if (present.length > 0) return
    await insertRecords(query, recordsFromState(seed))
  })
  const loaded = await loadState()
  if (loaded) return loaded
  const migrated = await migrateBlob()
  if (migrated) return migrated
  throw Object.assign(new Error("workspace_missing"), { code: "workspace_missing" })
}

async function upsertDocument(query: Query, kind: string, id: string, document: string) {
  await query(
    `insert into workspace_records (kind, id, document, position) values ($1, $2, $3, 0)
     on conflict (kind, id) do update set document = excluded.document`,
    [kind, id, document],
  )
}

async function deleteIds(query: Query, kind: string, ids: string[]) {
  if (ids.length === 0) return
  const params: unknown[] = [kind, ...ids]
  const list = ids.map((_, index) => `$${index + 2}`).join(", ")
  await query(`delete from workspace_records where kind = $1 and id in (${list})`, params)
}

async function writeOrder(query: Query, kind: string, order: string[]) {
  if (order.length === 0) return
  for (let start = 0; start < order.length; start += 100) {
    const slice = order.slice(start, start + 100)
    const params: unknown[] = [kind]
    const tuples = slice.map((id, offset) => {
      const base = offset * 2 + 2
      params.push(id, start + offset)
      return `($${base}::text, $${base + 1}::integer)`
    })
    await query(
      `update workspace_records as r set position = v.position
       from (values ${tuples.join(", ")}) as v(id, position)
       where r.kind = $1 and r.id = v.id and r.position is distinct from v.position`,
      params,
    )
  }
}

async function applyPatchRecords(query: Query, patch: Patch) {
  if (patch.workspace) await upsertDocument(query, "workspace", "main", JSON.stringify(patch.workspace))
  for (const [kind, key] of LISTS) {
    const list = patch[key]
    if (!list) continue
    await deleteIds(query, kind, list.remove ?? [])
    for (const item of list.upsert ?? []) {
      if (!item?.id) continue
      await upsertDocument(query, kind, item.id, JSON.stringify(item))
    }
    if (list.order) await writeOrder(query, kind, list.order)
  }
}

function gaveUpTheLock(error: unknown) {
  const message = error instanceof Error ? error.message : String(error)
  const code = error && typeof error === "object" && "code" in error ? String((error as { code?: unknown }).code ?? "") : ""
  return /55P03|57014|lock timeout|canceling statement due to statement timeout/i.test(`${message} ${code}`)
}

export async function commitIfCurrent(previous: { state: AppState; revision: number }, next: AppState) {
  const patch = diffState(previous.state, next)
  const nextRoot = rootDocument(next)
  const rootChanged = rootDocument(previous.state) !== nextRoot
  if (!rootChanged && Object.keys(patch).length === 0) return previous.revision
  try {
    return await transaction(async (query) => {
      await query("select set_config('lock_timeout', '500ms', true)")
      const updated = await query<{ revision: number | string }>(
        "update workspace_state set revision = revision + 1, updated_at = now() where id = $1 and revision = $2 and document = '{}' returning revision",
        [ID, previous.revision],
      )
      if (!updated[0]) return null
      if (rootChanged) await upsertDocument(query, "root", "main", nextRoot)
      await applyPatchRecords(query, patch)
      const revision = Number(updated[0].revision)
      await query(
        "insert into workspace_patches (revision, patch) values ($1, $2) on conflict (revision) do update set patch = excluded.patch",
        [revision, JSON.stringify(patch)],
      )
      await query("delete from workspace_patches where revision <= $1", [revision - PATCH_KEEP])
      return revision
    })
  } catch (error) {
    if (gaveUpTheLock(error)) return null
    throw error
  }
}
