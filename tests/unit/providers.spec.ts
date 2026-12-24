import { expect, test } from "@playwright/test";
import { claudeAnswer, openRouterAnswer, pickProvider } from "../../lib/providers";

const mock = "http://127.0.0.1:3199";
const keys = ["OPENROUTER_API_KEY", "ANTHROPIC_API_KEY", "ANTHROPIC_BASE_URL"] as const;
test.beforeEach(() => keys.forEach((k) => delete process.env[k]));
test.afterAll(() => keys.forEach((k) => delete process.env[k]));

test("OpenRouter comes first, then Claude, then the knowledge base", () => {
  expect(pickProvider()).toBeUndefined();
  process.env.ANTHROPIC_API_KEY = "test-key";
  expect(pickProvider()).toBe(claudeAnswer);
  process.env.OPENROUTER_API_KEY = "test-key";
  expect(pickProvider()).toBe(openRouterAnswer);
});

test("streams from Claude", async () => {
  process.env.ANTHROPIC_API_KEY = "test-key";
  process.env.ANTHROPIC_BASE_URL = mock;
  let text = "";
  for await (const part of claudeAnswer([{ role: "user", content: "Who is Umar?" }], new AbortController().signal)) text += part;
  expect(text).toBe("Live answer.");
});
