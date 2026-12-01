export function appOrigin(request: Request) {
  const configured = process.env.APP_URL?.trim() || process.env.AUTH_URL?.trim() || process.env.NEXTAUTH_URL?.trim()
  if (configured) return new URL(configured).origin
  return new URL(request.url).origin
}