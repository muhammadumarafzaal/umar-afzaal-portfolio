import Anthropic from "@anthropic-ai/sdk";
import { chatRequest, isOverrideAttempt, overrideReply, type ChatEvent, type ChatMessage } from "@/lib/chat";
import { findAnswer, systemPrompt } from "@/lib/knowledge";
import { allow, clientIp, readJson, sameOrigin } from "@/lib/rate-limit";

export const maxDuration = 60;

const MODEL = process.env.CHAT_MODEL || "claude-opus-5-6";
const DAILY_LIMIT = Number(process.env.CHAT_DAILY_LIMIT) || 400;

const fail = (status: number, error: string) => Response.json({ error }, { status });

async function* demoAnswer(text: string): AsyncGenerator<string> {
  for (const word of text.match(/(\S+\s*){1,3}/g) ?? []) {
    yield word;
    await new Promise((r) => setTimeout(r, 30));
  }
}

async function* liveAnswer(messages: ChatMessage[], signal: AbortSignal): AsyncGenerator<string> {
  const client = new Anthropic({ maxRetries: 1, timeout: 45_000 });
  // Haiku has no server-side fallback; other models re-route a false-positive refusal.
  const fallback = MODEL.includes("haiku")
    ? {}
    : { betas: ["server-side-fallback-2026-07-01" as const], fallbacks: "default" as const };
  const stream = client.beta.messages.stream(
    {
      model: MODEL,
      // Includes thinking tokens. Also caps what one question can cost.
      max_tokens: 3000,
      output_config: { effort: "low" },
      system: [{ type: "text", text: systemPrompt, cache_control: { type: "ephemeral" } }],
      messages,
      ...fallback,
    },
    { signal },
  );
  for await (const event of stream) {
    if (event.type === "content_block_delta" && event.delta.type === "text_delta") yield event.delta.text;
  }
  const { stop_reason } = await stream.finalMessage();
  if (stop_reason === "refusal") yield "\n\nI can't help with that one, but I can answer questions about Umar's work.";
  if (stop_reason === "max_tokens") yield "…";
}

export async function POST(req: Request) {
  if (!sameOrigin(req)) return fail(403, "This assistant only works on the portfolio site.");

  const ip = clientIp(req.headers);
  if (!(await allow(`chat:min:${ip}`, 10, 60)) || !(await allow(`chat:hour:${ip}`, 60, 3600))) {
    return fail(429, "That's a lot of questions at once. Please wait a minute and try again.");
  }

  const parsed = chatRequest.safeParse(await readJson(req, 64_000));
  if (!parsed.success) return fail(400, "That message couldn't be read. Try a shorter question.");

  const { messages } = parsed.data;
  const questions = messages.filter((m) => m.role === "user").map((m) => m.content);
  const blocked = isOverrideAttempt(questions.at(-1)!);
  const live =
    !blocked && Boolean(process.env.ANTHROPIC_API_KEY) && (await allow("chat:day", DAILY_LIMIT, 86_400));

  const encoder = new TextEncoder();
  const abort = new AbortController();

  const body = new ReadableStream<Uint8Array>({
    async start(controller) {
      const send = (event: ChatEvent) => {
        if (!abort.signal.aborted) controller.enqueue(encoder.encode(JSON.stringify(event) + "\n"));
      };
      const fromKnowledgeBase = async () => {
        send({ type: "start", mode: "demo" });
        for await (const text of demoAnswer(blocked ? overrideReply : findAnswer(questions))) {
          if (abort.signal.aborted) return;
          send({ type: "delta", text });
        }
      };

      if (live) {
        let started = false;
        try {
          for await (const text of liveAnswer(messages, abort.signal)) {
            if (!started) send({ type: "start", mode: "live" });
            started = true;
            send({ type: "delta", text });
          }
        } catch (error) {
          if (!abort.signal.aborted) {
            // Status only: never log visitor messages or request headers.
            console.error("chat: provider error", error instanceof Anthropic.APIError ? error.status : "unknown");
            if (started) send({ type: "error", message: "The answer was cut off. Please ask again." });
          }
        }
        // Nothing arrived, so answer from the knowledge base instead.
        if (!started && !abort.signal.aborted) await fromKnowledgeBase();
      } else {
        await fromKnowledgeBase();
      }
      send({ type: "done" });
      if (!abort.signal.aborted) controller.close();
    },
    cancel() {
      abort.abort();
    },
  });

  return new Response(body, {
    headers: {
      "Content-Type": "application/x-ndjson; charset=utf-8",
      "Cache-Control": "no-store, no-transform",
      "X-Accel-Buffering": "no",
    },
  });
}
