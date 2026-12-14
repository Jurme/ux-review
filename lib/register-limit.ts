const WINDOW_MS = 60 * 60 * 1000
const MAX_PER_IP = 5
const MAX_GLOBAL = 20

const buckets = globalThis as unknown as {
  uxReviewRegisterIp?: Map<string, number[]>
  uxReviewRegisterAll?: number[]
}

function recent(stamps: number[], now: number) {
  return stamps.filter((stamp) => now - stamp < WINDOW_MS)
}

export function clientAddress(request: Request) {
  const forwarded = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim()
  return forwarded || request.headers.get("x-real-ip")?.trim() || "unknown"
}

const recoveryBuckets = globalThis as unknown as {
  uxReviewRecoveryIp?: Map<string, number[]>
  uxReviewRecoveryAll?: number[]
}

export function allowRecovery(address: string) {
  const now = Date.now()
  const byIp = (recoveryBuckets.uxReviewRecoveryIp ??= new Map())
  const all = recent(recoveryBuckets.uxReviewRecoveryAll ?? [], now)
  const mine = recent(byIp.get(address) ?? [], now)
  if (mine.length >= MAX_PER_IP || all.length >= 30) {
    byIp.set(address, mine)
    recoveryBuckets.uxReviewRecoveryAll = all
    return false
  }
  mine.push(now)
  all.push(now)
  byIp.set(address, mine)
  recoveryBuckets.uxReviewRecoveryAll = all
  return true
}

export function allowRegistration(address: string) {
  const now = Date.now()
  const byIp = (buckets.uxReviewRegisterIp ??= new Map())
  const all = recent(buckets.uxReviewRegisterAll ?? [], now)
  const mine = recent(byIp.get(address) ?? [], now)
  if (mine.length >= MAX_PER_IP || all.length >= MAX_GLOBAL) {
    byIp.set(address, mine)
    buckets.uxReviewRegisterAll = all
    return false
  }
  mine.push(now)
  all.push(now)
  byIp.set(address, mine)
  buckets.uxReviewRegisterAll = all
  return true
}
