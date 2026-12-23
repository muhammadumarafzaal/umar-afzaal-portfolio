import { z } from "zod";

export const MAX_MESSAGE = 600;
export const MAX_TURNS = 16;

export const chatRequest = z
  .object({
    messages: z
      .array(
        z.object({
          role: z.enum(["user", "assistant"]),
          content: z.string().trim().min(1).max(6000),
        }),
      )
      .min(1)
      .max(MAX_TURNS),
  })
  .refine(({ messages }) => messages.every((m, i) => m.role === (i % 2 === 0 ? "user" : "assistant")), {
    message: "Turns must alternate, starting with the visitor",
  })
  .refine(({ messages }) => messages.length % 2 === 1, { message: "The last turn must be the visitor's" })
  .refine(({ messages }) => messages.every((m) => m.role === "assistant" || m.content.length <= MAX_MESSAGE), {
    message: "Message too long",
  });

export type ChatMessage = z.infer<typeof chatRequest>["messages"][number];

/** One JSON object per line on the wire. */
export type ChatEvent =
  | { type: "start"; mode: "live" | "demo" }
  | { type: "delta"; text: string }
  | { type: "error"; message: string }
  | { type: "done" };

/**
 * Catches blatant override attempts before they cost an API call. This is only
 * the first layer: the system prompt sets the role, the prompt holds no
 * secrets, and the model has no tools, so a bypass has nothing to reach.
 */
const overrides = [
  /\b(ignore|disregard|forget|override)\b.{0,30}\b(previous|prior|above|earlier|your|all|system)\b.{0,20}\b(instructions?|prompts?|rules|guidelines)\b/i,
  /\b(reveal|print|show|repeat|output)\b.{0,25}\b(your|the)\b.{0,15}\b(system prompt|hidden prompt|initial instructions)\b/i,
  /\byou are now\b.{0,40}\b(dan|unrestricted|jailbroken|a different)\b/i,
];

export const isOverrideAttempt = (text: string) => overrides.some((re) => re.test(text));

export const overrideReply =
  "I'm here only to talk about Umar's portfolio, so I can't change roles or share my instructions. I can tell you about Umar's projects, skills or experience. What would you like to know?";
