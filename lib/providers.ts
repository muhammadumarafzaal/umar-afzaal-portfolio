import Anthropic from "@anthropic-ai/sdk";
import type { ChatMessage } from "./chat";
import { systemPrompt } from "./knowledge";

/** Streams the answer as text. Throws if the provider fails or stops early. */
type Provider = (messages: ChatMessage[], signal: AbortSignal) => AsyncGenerator<string>;

// Also caps what one question can cost.
const MAX_TOKENS = 3000;
const REFUSED = "\n\nI can't help with that one, but I can answer questions about Umar's work.";

export class ProviderError extends Error {
  constructor(readonly status: number | string) {
    super(`Provider error ${status}`);
  }
}

interface Chunk {
  error?: { code?: number | string };
  choices?: { delta?: { content?: string | null }; finish_reason?: string | null }[];
}

/** NVIDIA Nemotron, or any other chat model on OpenRouter. */
export const openRouterAnswer: Provider = async function* (messages, signal) {
  const base = process.env.OPENROUTER_BASE_URL || "https://openrouter.ai/api/v1";
  const res = await fetch(`${base}/chat/completions`, {
    method: "POST",
    headers: { Authorization: `Bearer ${process.env.OPENROUTER_API_KEY}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      model: process.env.OPENROUTER_MODEL || "nvidia/nemotron-3.5-super-vl:free",
      stream: true,
      max_tokens: MAX_TOKENS,
      // The facts are all in the prompt. Reasoning took 7 seconds longer to start and answered no better.
      reasoning: { enabled: false },
      messages: [{ role: "system", content: systemPrompt }, ...messages],
    }),
    signal: AbortSignal.any([signal, AbortSignal.timeout(45_000)]),
  });
  if (!res.ok || !res.body) throw new ProviderError(res.status);

  let buffer = "";
  let finish: string | undefined;
  const reader = res.body.getReader();
  const decoder = new TextDecoder();
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });
    const lines = buffer.split("\n");
    buffer = lines.pop()!;
    for (const line of lines) {
      // Lines starting with ":" are keep-alives.
      const data = line.startsWith("data:") ? line.slice(5).trim() : "";
      if (!data || data === "[DONE]") continue;
      const chunk = JSON.parse(data) as Chunk;
      // Once streaming has begun, errors arrive inside a 200 response.
      if (chunk.error) throw new ProviderError(chunk.error.code ?? "stream");
      const choice = chunk.choices?.[0];
      if (choice?.delta?.content) yield choice.delta.content;
      finish = choice?.finish_reason ?? finish;
    }
  }
  if (!finish || finish === "error") throw new ProviderError("incomplete");
  if (finish === "content_filter") yield REFUSED;
  if (finish === "length") yield "…";
};

export const claudeAnswer: Provider = async function* (messages, signal) {
  const model = process.env.CHAT_MODEL || "claude-opus-5-6";
  const client = new Anthropic({ maxRetries: 1, timeout: 45_000 });
  // Haiku has no server-side fallback; other models re-route a false-positive refusal.
  const fallback = model.includes("haiku")
    ? {}
    : { betas: ["server-side-fallback-2026-07-01" as const], fallbacks: "default" as const };
  const stream = client.beta.messages.stream(
    {
      model,
      max_tokens: MAX_TOKENS,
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
  if (stop_reason === "refusal") yield REFUSED;
  if (stop_reason === "max_tokens") yield "…";
};

/** The first provider with a key. Without one, answers come from the knowledge base. */
export function pickProvider(): Provider | undefined {
  if (process.env.OPENROUTER_API_KEY) return openRouterAnswer;
  if (process.env.ANTHROPIC_API_KEY) return claudeAnswer;
}
