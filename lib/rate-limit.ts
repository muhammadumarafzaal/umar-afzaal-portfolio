/**
 * Fixed-window rate limiting. Uses Upstash Redis over REST when it is
 * configured, which holds across serverless instances. Otherwise it falls
 * back to memory, which only limits each running instance.
 */
const memory = new Map<string, { count: number; resets: number }>();

function hitMemory(key: string, windowSeconds: number, now: number) {
  if (memory.size > 5000) {
    for (const [k, v] of memory) if (v.resets <= now) memory.delete(k);
    if (memory.size > 5000) memory.clear();
  }
  const slot = memory.get(key);
  if (!slot || slot.resets <= now) {
    memory.set(key, { count: 1, resets: now + windowSeconds * 1000 });
    return 1;
  }
  return ++slot.count;
}

async function hitRedis(key: string, windowSeconds: number) {
  const url = process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN;
  if (!url || !token) return null;
  try {
    const res = await fetch(`${url}/pipeline`, {
      method: "POST",
      headers: { Authorization: `Bearer ${token}` },
      body: JSON.stringify([
        ["INCR", key],
        ["EXPIRE", key, windowSeconds, "NX"],
      ]),
      signal: AbortSignal.timeout(1500),
    });
    if (!res.ok) return null;
    const [incr] = (await res.json()) as { result: number }[];
    return typeof incr?.result === "number" ? incr.result : null;
  } catch {
    return null;
  }
}

export async function allow(key: string, limit: number, windowSeconds: number, now = Date.now()) {
  const count = (await hitRedis(`portfolio:${key}`, windowSeconds)) ?? hitMemory(key, windowSeconds, now);
  return count <= limit;
}

/** Vercel sets these headers itself, so a visitor cannot spoof them there. */
export function clientIp(headers: Headers) {
  return headers.get("x-real-ip") ?? headers.get("x-forwarded-for")?.split(",")[0].trim() ?? "local";
}

/** Browsers send Origin on every POST. Reject other sites using this API. */
export function sameOrigin(req: Request) {
  const origin = req.headers.get("origin");
  if (!origin) return false;
  try {
    return new URL(origin).host === req.headers.get("host");
  } catch {
    return false;
  }
}

/** Parses JSON without buffering more than `maxBytes`. */
export async function readJson(req: Request, maxBytes: number): Promise<unknown> {
  const reader = req.body?.getReader();
  if (!reader) return null;
  const chunks: Uint8Array[] = [];
  let size = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    size += value.byteLength;
    if (size > maxBytes) {
      await reader.cancel();
      return null;
    }
    chunks.push(value);
  }
  try {
    return JSON.parse(Buffer.concat(chunks).toString("utf8"));
  } catch {
    return null;
  }
}
