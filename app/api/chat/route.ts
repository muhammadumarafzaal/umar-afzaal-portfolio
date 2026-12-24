import Anthropic from "@anthropic-ai/sdk";
import { chatRequest, isOverrideAttempt, overrideReply, type ChatEvent } from "@/lib/chat";
import { findAnswer } from "@/lib/knowledge";
import { pickProvider, ProviderError } from "@/lib/providers";
import { allow, clientIp, readJson, sameOrigin } from "@/lib/rate-limit";

export const maxDuration = 60;

const DAILY_LIMIT = Number(process.env.CHAT_DAILY_LIMIT) || 400;

const fail = (status: number, error: string) => Response.json({ error }, { status });

async function* demoAnswer(text: string): AsyncGenerator<string> {
  for (const word of text.match(/(\S+\s*){1,3}/g) ?? []) {
    yield word;
    await new Promise((r) => setTimeout(r, 30));
  }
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
  const provider = blocked ? undefined : pickProvider();
  const live = provider && (await allow("chat:day", DAILY_LIMIT, 86_400)) ? provider : undefined;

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
          for await (const text of live(messages, abort.signal)) {
            if (!started) send({ type: "start", mode: "live" });
            started = true;
            send({ type: "delta", text });
          }
        } catch (error) {
          if (!abort.signal.aborted) {
            // Status only: never log visitor messages or request headers.
            const known = error instanceof ProviderError || error instanceof Anthropic.APIError;
            console.error("chat: provider error", known ? error.status : "unknown");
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
