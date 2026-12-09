import { mkdir, readdir, readFile } from "node:fs/promises"
import path from "node:path"
import { PGlite } from "@electric-sql/pglite"
import postgres from "postgres"
import { finishQuery } from "@/lib/server/observe"

const localDir = process.env.UX_REVIEW_DATA_DIR
  ? path.join(process.env.UX_REVIEW_DATA_DIR, "pglite")
  : path.join(process.cwd(), ".data", "pglite")

type Remote = ReturnType<typeof postgres>

type Slot = { db: Remote; inflight: number; dead: boolean }

const holders = globalThis as unknown as {
  uxReviewPg?: Slot
  uxReviewLocal?: Promise<PGlite>
}

function readEnv(name: string) {
  let value = process.env[name]?.trim() ?? ""
  if ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'"))) {
    value = value.slice(1, -1).trim()
  }
  return value
}

function databaseCandidates() {
  const seen = new Set<string>()
  const urls: string[] = []
  for (const name of ["POSTGRES_URL", "POSTGRES_PRISMA_URL", "DATABASE_URL", "POSTGRES_URL_NON_POOLING", "DATABASE_URL_UNPOOLED"]) {
    const value = readEnv(name)
    if (!value || seen.has(value)) continue
    seen.add(value)
    urls.push(value)
  }
  return urls
}

function isPoolerUrl(url: string) {
  return /pooler\.supabase\.com|:6543(?:\/|\?|$)/i.test(url)
}

export function pooledDatabaseUrl() {
  const urls = databaseCandidates()
  return urls.find(isPoolerUrl) ?? urls[0] ?? ""
}

export function directDatabaseUrl() {
  return readEnv("POSTGRES_URL_NON_POOLING") || readEnv("DATABASE_URL_UNPOOLED") || pooledDatabaseUrl()
}

function needsSsl(url: string) {
  return /supabase\.(co|com)|pooler\.supabase|sslmode=(?:require|verify-ca|verify-full)/i.test(url)
}

function prepareDatabaseUrl(url: string) {
  if (/\[(?:YOUR-)?PASSWORD\]/i.test(url)) {
    throw new Error("POSTGRES_URL still contains [YOUR-PASSWORD]. In Supabase, replace that with the database password, paste the URI into Vercel, and redeploy.")
  }
  let parsed: URL
  try {
    parsed = new URL(url)
  } catch {
    throw new Error("POSTGRES_URL could not be read. In Supabase, copy the Transaction pooler URI again. If the database password contains symbols, reset it to letters and numbers, then update Vercel and redeploy.")
  }
  const sslMode = parsed.searchParams.get("sslmode")?.toLowerCase()
  const ca = readEnv("POSTGRES_CA_CERT").replace(/\\n/g, "\n")
  let ssl: false | "require" | { rejectUnauthorized: true; ca?: string } = false
  if (needsSsl(url)) {
    if (ca) ssl = { rejectUnauthorized: true, ca }
    else if (sslMode === "verify-ca" || sslMode === "verify-full") {
      throw new Error("POSTGRES_CA_CERT is required for sslmode=verify-ca or verify-full. Download the root certificate from Supabase Database Settings.")
    } else ssl = "require"
  }
  parsed.search = ""
  parsed.hash = ""
  return { href: parsed.toString(), ssl }
}

export function explainDatabaseError(error: unknown) {
  const message = error instanceof Error ? error.message : String(error)
  if (/POSTGRES_URL|Transaction pooler|\[YOUR-PASSWORD\]|could not be read/.test(message)) return message
  const nested = error instanceof AggregateError ? error.errors.map((item) => (item instanceof Error ? item.message : String(item))) : []
  const code = error && typeof error === "object" && "code" in error ? String((error as { code?: unknown }).code ?? "") : ""
  const text = [message, code, ...nested].join(" ")
  if (/password authentication failed|28P01/i.test(text)) {
    return "Supabase rejected the password in POSTGRES_URL. Copy the Transaction pooler URI again, replace [YOUR-PASSWORD] with the database password, update it in Vercel, and redeploy."
  }
  if (/tenant or user not found|tenant\/user/i.test(text)) {
    return "Supabase did not recognize the user in POSTGRES_URL. Copy the Transaction pooler URI again. The user looks like postgres.your-project-id."
  }
  if (/ENOTFOUND|ENETUNREACH|ECONNREFUSED|ETIMEDOUT|EAI_AGAIN|CONNECT_TIMEOUT|EHOSTUNREACH|AggregateError|getaddrinfo/i.test(text)) {
    return "Vercel could not reach Supabase. Set POSTGRES_URL to the Transaction pooler URI (host pooler.supabase.com, port 6543), then redeploy."
  }
  if (/certificate|self-signed|SSL/i.test(text)) {
    return "The database certificate could not be verified. Check the connection string and try again."
  }
  return "Could not create the account. Check that POSTGRES_URL is the Transaction pooler URI from Supabase, then redeploy."
}

async function migrationFiles() {
  return (await readdir("migrations").catch(() => [])).filter((file) => file.endsWith(".sql")).sort()
}

function retire(slot: Slot) {
  slot.dead = true
  if (holders.uxReviewPg === slot) holders.uxReviewPg = undefined
  if (slot.inflight <= 0) {
    slot.inflight = 0
    void slot.db.end({ timeout: 1 }).catch(() => undefined)
  }
}

async function connect() {
  const url = pooledDatabaseUrl()
  if (!url) return null
  if (readEnv("VERCEL") && !isPoolerUrl(url) && /supabase\.(co|com)/i.test(url)) {
    throw new Error("POSTGRES_URL is the direct Supabase string. In Supabase, open Connect, choose Transaction pooler, copy that URI into POSTGRES_URL, and redeploy.")
  }
  const current = holders.uxReviewPg
  if (current && !current.dead) return current
  const prepared = prepareDatabaseUrl(url)
  const slot: Slot = {
    db: postgres(prepared.href, {
      prepare: false,
      fetch_types: false,
      max: 1,
      idle_timeout: 20,
      max_lifetime: 60 * 5,
      connect_timeout: 4,
      ssl: prepared.ssl,
    }),
    inflight: 0,
    dead: false,
  }
  holders.uxReviewPg = slot
  return slot
}

async function remote() {
  return connect()
}

async function localRows<T>(text: string, params: unknown[]) {
  if (readEnv("VERCEL")) {
    throw new Error("Set POSTGRES_URL to the Supabase pooled connection string.")
  }
  holders.uxReviewLocal ??= startLocal().catch((error: unknown) => {
    holders.uxReviewLocal = undefined
    throw error
  })
  return (await (await holders.uxReviewLocal).query<T>(text, params)).rows
}

async function timedRows<T>(text: string, run: () => Promise<T[]>): Promise<T[]> {
  const started = performance.now()
  try {
    const rows = await run()
    finishQuery(started, text)
    return rows
  } catch (error) {
    finishQuery(started, text, error)
    throw error
  }
}

const QUERY_MS = 4000

function errorText(error: unknown) {
  const message = error instanceof Error ? error.message : String(error)
  const code = error && typeof error === "object" && "code" in error ? String((error as { code?: unknown }).code ?? "") : ""
  return `${message} ${code}`
}

function isTransient(error: unknown) {
  return /db_timeout|ECONNRESET|EPIPE|ETIMEDOUT|ECONNREFUSED|ECONNABORTED|EAI_AGAIN|ENOTFOUND|EHOSTUNREACH|CONNECT_TIMEOUT|CONNECTION_CLOSED|CONNECTION_ENDED|CONNECTION_DESTROYED|Connection terminated|Connection closed|not queryable|admin_shutdown|timeout exceeded when trying to connect|57P01|57P02|57P03|08000|08001|08003|08004|08006|53300|40001|40P01/i.test(errorText(error))
}

export function isRetryableDatabaseError(error: unknown) {
  return isTransient(error) || /55P03|57014|lock timeout|canceling statement due to statement timeout|could not obtain lock/i.test(errorText(error))
}

export type Query = <T = Record<string, unknown>>(text: string, params?: unknown[]) => Promise<T[]>

async function once<T>(text: string, params: unknown[]): Promise<T[]> {
  const slot = await remote()
  if (!slot) return localRows<T>(text, params)
  slot.inflight += 1
  let timer: ReturnType<typeof setTimeout> | undefined
  const query = slot.db.unsafe(text, params as never[]) as unknown as Promise<T[]>
  void query.catch(() => undefined)
  try {
    return await Promise.race([
      query,
      new Promise<T[]>((_, reject) => {
        timer = setTimeout(() => reject(Object.assign(new Error("db_timeout"), { code: "db_timeout" })), QUERY_MS)
      }),
    ])
  } catch (error) {
    if (isTransient(error)) retire(slot)
    throw error
  } finally {
    if (timer) clearTimeout(timer)
    slot.inflight = Math.max(0, slot.inflight - 1)
    if (slot.dead && slot.inflight === 0) void slot.db.end({ timeout: 1 }).catch(() => undefined)
  }
}

export async function sql<T = Record<string, unknown>>(text: string, params: unknown[] = []): Promise<T[]> {
  return timedRows(text, async () => {
    let last: unknown
    for (let attempt = 0; attempt < 3; attempt += 1) {
      try {
        return await once<T>(text, params)
      } catch (error) {
        last = error
        if (!isTransient(error) || attempt === 2) throw error
        await new Promise((resolve) => setTimeout(resolve, 50))
      }
    }
    throw last
  })
}

export async function sqlConnected<T = Record<string, unknown>>(text: string, params: unknown[] = []): Promise<T[]> {
  return sql<T>(text, params)
}

async function runTransaction<T>(fn: (query: Query) => Promise<T>): Promise<T> {
  const slot = await remote()
  if (!slot) {
    holders.uxReviewLocal ??= startLocal().catch((error: unknown) => {
      holders.uxReviewLocal = undefined
      throw error
    })
    const db = await holders.uxReviewLocal
    return db.transaction(async (tx) => {
      const query = (async (text: string, params: unknown[] = []) => (await tx.query(text, params)).rows) as Query
      return fn(query)
    })
  }
  slot.inflight += 1
  try {
    return await slot.db.begin(async (tx) => {
      const query = (async (text: string, params: unknown[] = []) => await tx.unsafe(text, params as never[])) as Query
      await query("select set_config('lock_timeout', '15000', true)")
      await query("select set_config('statement_timeout', '20000', true)")
      return fn(query)
    })
  } catch (error) {
    if (isTransient(error)) retire(slot)
    throw error
  } finally {
    slot.inflight = Math.max(0, slot.inflight - 1)
    if (slot.dead && slot.inflight === 0) void slot.db.end({ timeout: 1 }).catch(() => undefined)
  }
}

export async function transaction<T>(fn: (query: Query) => Promise<T>): Promise<T> {
  const started = performance.now()
  try {
    const result = await runTransaction(fn)
    finishQuery(started, "begin")
    return result
  } catch (error) {
    finishQuery(started, "begin", error)
    throw error
  }
}

async function startLocal(): Promise<PGlite> {
  await mkdir(localDir, { recursive: true })
  const db = new PGlite(localDir)
  await db.waitReady
  await db.exec("create table if not exists schema_migrations (name text primary key, applied_at timestamptz not null default now())")
  const done = new Set((await db.query<{ name: string }>("select name from schema_migrations")).rows.map((row) => row.name))
  for (const file of await migrationFiles()) {
    if (done.has(file)) continue
    await db.exec(await readFile(`migrations/${file}`, "utf8"))
    await db.query("insert into schema_migrations (name) values ($1) on conflict (name) do nothing", [file])
  }
  return db
}
