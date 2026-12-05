import { readdir, readFile } from "node:fs/promises"
import postgres from "postgres"

function read(name) {
  return process.env[name]?.trim() ?? ""
}

const url = (
  read("POSTGRES_URL") ||
  read("POSTGRES_PRISMA_URL") ||
  read("DATABASE_URL") ||
  read("POSTGRES_URL_NON_POOLING") ||
  read("DATABASE_URL_UNPOOLED")
).replace(/([?&])pgbouncer=(?:true|false)&?/gi, "$1").replace(/[?&]$/, "")

const files = (await readdir("migrations").catch(() => [])).filter((file) => file.endsWith(".sql")).sort()
if (files.length === 0) {
  console.error("migrate: no migration files")
  process.exit(1)
}
if (url === "") {
  if (process.env.VERCEL) {
    console.error("migrate: POSTGRES_URL is not set")
    process.exit(1)
  }
  console.log("migrate: nothing to do")
  process.exit(0)
}

const sql = postgres(url, {
  prepare: false,
  fetch_types: false,
  max: 1,
  connect_timeout: 20,
  ssl: /supabase\.(co|com)|pooler\.supabase|sslmode=(?:require|verify-ca|verify-full)/i.test(url) ? "require" : false,
  onnotice: () => undefined,
})

try {
  const found = await sql.unsafe("select to_regclass('public.schema_migrations') as name")
  if (!found[0]?.name) {
    await sql.unsafe("create table schema_migrations (name text primary key, applied_at timestamptz not null default now())")
  }
  const done = new Set((await sql.unsafe("select name from schema_migrations")).map((row) => row.name))
  for (const file of files.filter((name) => !done.has(name))) {
    const source = await readFile(`migrations/${file}`, "utf8")
    const parts = source
      .split(";")
      .map((part) => part.trim())
      .filter((part) => part.length > 0 && !part.split("\n").every((line) => line.trim().startsWith("--") || line.trim() === ""))
    for (const statement of parts) await sql.unsafe(statement)
    await sql.unsafe("insert into schema_migrations (name) values ($1) on conflict (name) do nothing", [file])
    console.log(`migrate: applied ${file}`)
  }
} catch (error) {
  const message = error instanceof Error ? error.message : String(error)
  console.error(`migrate: ${message || error}`)
  process.exitCode = 1
} finally {
  await sql.end({ timeout: 5 }).catch(() => undefined)
}
