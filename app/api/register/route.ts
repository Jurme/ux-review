export async function POST(request: Request) {
  void request
  return Response.json({ ok: false, message: "Accounts can only be created from an administrator invitation." }, { status: 410 })
}
