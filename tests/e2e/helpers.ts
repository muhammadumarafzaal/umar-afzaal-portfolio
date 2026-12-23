import type { APIRequestContext } from "@playwright/test";
import type { ChatEvent } from "../../lib/chat";

/** Each test gets its own address, so rate limits don't leak between them. */
export const freshIp = () => `10.${[0, 0, 0].map(() => Math.floor(Math.random() * 255)).join(".")}`;

export async function ask(request: APIRequestContext, base: string, content: string, ip = freshIp()) {
  const res = await request.post(`${base}/api/chat`, {
    headers: { origin: base, "x-forwarded-for": ip },
    data: { messages: [{ role: "user", content }] },
  });
  const body = await res.text();
  const events = res.ok() ? body.trim().split("\n").map((l) => JSON.parse(l) as ChatEvent) : [];
  const text = events.map((e) => (e.type === "delta" ? e.text : "")).join("");
  const start = events.find((e) => e.type === "start");
  return { status: res.status(), body, events, text, mode: start?.type === "start" ? start.mode : undefined };
}
