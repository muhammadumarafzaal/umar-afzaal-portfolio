import { z } from "zod";
import { profile } from "@/lib/portfolio";
import { allow, clientIp, readJson, sameOrigin } from "@/lib/rate-limit";

const contactRequest = z.object({
  name: z.string().trim().min(1).max(100).regex(/^[^\r\n]+$/),
  email: z.email().max(200),
  message: z.string().trim().min(10).max(4000),
  /** Honeypot: people never see this field, so only bots fill it in. */
  website: z.string().max(200).optional(),
});

const fail = (status: number, code: string) => Response.json({ code }, { status });

export async function POST(req: Request) {
  if (!sameOrigin(req)) return fail(403, "forbidden");
  if (!(await allow(`contact:${clientIp(req.headers)}`, 5, 3600))) return fail(429, "rate_limited");

  const parsed = contactRequest.safeParse(await readJson(req, 16_000));
  if (!parsed.success) return fail(400, "invalid");
  const { name, email, message, website } = parsed.data;
  if (website) return Response.json({ ok: true });

  const key = process.env.RESEND_API_KEY;
  if (!key) return fail(503, "unconfigured");

  try {
    const res = await fetch(`${process.env.RESEND_BASE_URL || "https://api.resend.com"}/emails`, {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from: process.env.CONTACT_FROM || "Portfolio <onboarding@resend.dev>",
        to: [process.env.CONTACT_TO || profile.email],
        reply_to: email,
        subject: `Portfolio message from ${name}`,
        text: `${message}\n\n${name}\n${email}`,
      }),
      signal: AbortSignal.timeout(10_000),
    });
    if (!res.ok) {
      console.error("contact: provider error", res.status);
      return fail(502, "send_failed");
    }
  } catch {
    return fail(502, "send_failed");
  }
  return Response.json({ ok: true });
}
