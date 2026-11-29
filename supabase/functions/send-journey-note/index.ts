const recipient = "info.lankaravanatours@gmail.com"
const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
}

function reply(status: number, sent = false) {
  return Response.json({ sent }, { status, headers: cors })
}

Deno.serve(async (request) => {
  if (request.method === "OPTIONS") return new Response(null, { status: 204, headers: cors })
  if (request.method !== "POST") return reply(405)

  const input: unknown = await request.json().catch(() => null)
  if (!input || typeof input !== "object") return reply(400)

  const fields = input as Record<string, unknown>
  const read = (key: string) => {
    const value = fields[key]
    return typeof value === "string" ? value.trim() : ""
  }
  const name = read("name")
  const email = read("email")
  const dates = read("dates")
  const travellers = read("travellers")
  const style = read("style")
  const message = read("message")
  const requestId = read("requestId")

  if (
    !name || name.length > 120 ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254 ||
    dates.length > 120 ||
    !travellers || travellers.length > 40 ||
    !style || style.length > 40 ||
    !message || message.length > 2000 ||
    !/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(requestId)
  ) return reply(400)

  const apiKey = Deno.env.get("RESEND_API_KEY")
  const from = Deno.env.get("JOURNEY_NOTE_FROM")
  if (!apiKey || !from) return reply(503)

  const text = [
    message,
    "",
    "Name: " + name,
    "Email: " + email,
    "Travel style: " + style,
    "Travel window: " + (dates || "Flexible"),
    "Travellers: " + travellers,
  ].join("\n")

  try {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: "Bearer " + apiKey,
        "Content-Type": "application/json",
        "Idempotency-Key": "journey-note/" + requestId,
      },
      body: JSON.stringify({
        from,
        to: [recipient],
        reply_to: email,
        subject: "Sri Lanka journey enquiry",
        text,
      }),
      signal: AbortSignal.timeout(15_000),
    })
    if (!response.ok) {
      console.error("Journey note email rejected", response.status)
      return reply(502)
    }

    const result = await response.json()
    return typeof result?.id === "string" && result.id ? reply(200, true) : reply(502)
  } catch {
    console.error("Journey note email request failed")
    return reply(502)
  }
})
