const WINDOW_MS = 60 * 60 * 1000
const MAX_PER_HOUR = 30

const sentAt = globalThis as unknown as { uxReviewMailStamps?: number[] }

export type InviteLetter = {
  to: string
  recipientName: string
  senderName: string
  workspaceName: string
  link: string
  reviewTitle?: string
}

export function signInLink(origin: string, email: string, mode: "sign-in" | "sign-up", next?: string) {
  const url = new URL("/login", origin)
  url.searchParams.set("email", email)
  url.searchParams.set("mode", mode)
  if (next && next.startsWith("/") && !next.startsWith("//")) url.searchParams.set("next", next)
  return url.toString()
}

export function requestOrigin(request: Request) {
  const url = new URL(request.url)
  const proto = request.headers.get("x-forwarded-proto")?.split(",")[0]?.trim() || url.protocol.replace(":", "")
  const host = request.headers.get("x-forwarded-host")?.split(",")[0]?.trim() || request.headers.get("host") || url.host
  return `${proto}://${host}`
}

function withinLimit() {
  const now = Date.now()
  const recent = (sentAt.uxReviewMailStamps ?? []).filter((stamp) => now - stamp < WINDOW_MS)
  if (recent.length >= MAX_PER_HOUR) {
    sentAt.uxReviewMailStamps = recent
    return false
  }
  recent.push(now)
  sentAt.uxReviewMailStamps = recent
  return true
}

export async function sendInvite(letter: InviteLetter): Promise<"sent" | "unconfigured" | "limited" | "failed"> {
  const key = process.env.RESEND_API_KEY?.trim() ?? ""
  const from = process.env.EMAIL_FROM?.trim() ?? ""
  if (!key || !from) return "unconfigured"
  if (!withinLimit()) return "limited"
  const subject = letter.reviewTitle
    ? `${letter.senderName} invited you to review ${letter.reviewTitle}`
    : `${letter.senderName} invited you to ${letter.workspaceName}`
  const text = [
    `Hi ${letter.recipientName},`,
    "",
    letter.reviewTitle
      ? `${letter.senderName} invited you to review “${letter.reviewTitle}” in ${letter.workspaceName}.`
      : `${letter.senderName} invited you to ${letter.workspaceName}.`,
    "",
    `Sign in with this email: ${letter.link}`,
  ].join("\n")
  try {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        authorization: `Bearer ${key}`,
        "content-type": "application/json",
      },
      body: JSON.stringify({
        from,
        to: [letter.to],
        subject,
        text,
      }),
    })
    return response.ok ? "sent" : "failed"
  } catch {
    return "failed"
  }
}
