import { AsyncLocalStorage } from "node:async_hooks"

type Bucket = { queryMs: number; queryCount: number }

const bucket = new AsyncLocalStorage<Bucket>()

const SLOW_QUERY_MS = 250
const SLOW_ROUTE_MS = 1000

function queryLabel(text: string) {
  return text.replace(/\s+/g, " ").trim().slice(0, 96)
}

function publicError(error: unknown) {
  const message = (error instanceof Error ? error.message : String(error)).replace(/postgres(?:ql)?:\/\/\S+/gi, "postgres://[redacted]")
  const code = error && typeof error === "object" && "code" in error ? String((error as { code?: unknown }).code ?? "") : ""
  return { code, message: message.slice(0, 300) }
}

export function finishQuery(started: number, text: string, error?: unknown) {
  const ms = Math.round(performance.now() - started)
  const current = bucket.getStore()
  if (current) {
    current.queryMs += ms
    current.queryCount += 1
  }
  if (error) {
    const detail = publicError(error)
    console.error(JSON.stringify({ kind: "db_error", ms, query: queryLabel(text), ...detail }))
    return
  }
  if (ms >= SLOW_QUERY_MS) {
    console.warn(JSON.stringify({ kind: "slow_query", ms, query: queryLabel(text) }))
  }
}

function logRoute(route: string, status: number, started: number, current: Bucket) {
  const ms = Math.round(performance.now() - started)
  const line = {
    kind: ms >= SLOW_ROUTE_MS ? "slow_request" : "request",
    route,
    status,
    ms,
    queryMs: Math.round(current.queryMs),
    queryCount: current.queryCount,
  }
  if (line.kind === "slow_request") console.warn(JSON.stringify(line))
  else console.info(JSON.stringify(line))
}

function clientWentAway(error: unknown, request?: Request) {
  if (request?.signal.aborted) return true
  const name = error && typeof error === "object" && "name" in error ? String(error.name) : ""
  const message = error instanceof Error ? error.message : ""
  return name === "AbortError" || /aborted|This operation was aborted/i.test(message)
}

function isConnectionDrop(error: unknown) {
  const message = error instanceof Error ? error.message : String(error)
  const code = error && typeof error === "object" && "code" in error ? String((error as { code?: unknown }).code ?? "") : ""
  return /CONNECTION_DESTROYED|CONNECTION_CLOSED|CONNECTION_ENDED|ECONNRESET|EPIPE|ETIMEDOUT|CONNECT_TIMEOUT|db_timeout/i.test(`${message} ${code}`)
}

export function observeRoute(route: string, run: () => Promise<Response>, request?: Request) {
  const current: Bucket = { queryMs: 0, queryCount: 0 }
  const started = performance.now()
  return bucket.run(current, async () => {
    try {
      const response = await run()
      logRoute(route, response.status, started, current)
      return response
    } catch (error) {
      if (clientWentAway(error, request)) {
        return new Response(null, { status: 204, headers: { "cache-control": "private, no-store" } })
      }
      logRoute(route, 500, started, current)
      if (isConnectionDrop(error)) {
        return Response.json({ error: "unavailable" }, { status: 503, headers: { "cache-control": "private, no-store" } })
      }
      throw error
    }
  })
}
