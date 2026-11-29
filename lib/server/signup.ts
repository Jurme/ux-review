import { findMember, isState } from "@/lib/access"
import { sql } from "@/lib/db"
import { uid } from "@/lib/format"
import type { AppState } from "@/lib/types"

const ID = "main"

type Row = { document: string; revision: number | string }

async function readRow() {
  const rows = await sql<Row>("select document, revision from workspace_state where id = $1", [ID])
  const row = rows[0]
  if (!row) return null
  const parsed: unknown = JSON.parse(row.document)
  if (!isState(parsed)) return null
  return { state: parsed, revision: Number(row.revision) }
}

async function updateRow(state: AppState, revision: number) {
  const rows = await sql<{ revision: number | string }>(
    "update workspace_state set document = $1, revision = revision + 1, updated_at = now() where id = $2 and revision = $3 returning revision",
    [JSON.stringify(state), ID, revision],
  )
  return rows[0] ? Number(rows[0].revision) : null
}

export async function signInGate(email: string): Promise<"open" | "pending"> {
  const row = await readRow()
  if (!row) return "open"
  const found = findMember(row.state, email)
  return found.user || !found.pending ? "open" : "pending"
}

export async function noteSignup(profile: { email: string; name: string }): Promise<"open" | "pending"> {
  const email = profile.email.trim().toLowerCase()
  const name = profile.name.trim() || email
  for (let attempt = 0; attempt < 3; attempt += 1) {
    const row = await readRow()
    if (!row) return "open"
    const found = findMember(row.state, email)
    if (found.user) return "open"
    if (found.pending) return "pending"
    const next: AppState = {
      ...row.state,
      users: [
        ...row.state.users,
        { id: uid("user"), name, email, role: "member", title: "", accountStatus: "pending", theme: "light" },
      ],
    }
    const revision = await updateRow(next, row.revision)
    if (revision) return "pending"
  }
  const row = await readRow()
  if (!row) return "open"
  const found = findMember(row.state, email)
  if (found.pending && !found.user) return "pending"
  return "open"
}
