import { expect, test } from "@playwright/test";
import { ask } from "./helpers";

test.describe.configure({ mode: "serial" });
const base = "http://localhost:3101";

test("streams from the model with a cached system prompt", async ({ request }) => {
  const r = await ask(request, base, "Who is Umar?");
  expect(r.mode).toBe("live");
  expect(r.text).toBe("Live answer.");
  const sent = await (await request.get("http://127.0.0.1:3199/last")).json();
  expect(sent.model).toBe("claude-opus-5-6");
  expect(sent.system[0].cache_control).toEqual({ type: "ephemeral" });
  expect(sent.system[0].text).toContain("only verified source");
  expect(sent.fallbacks).toBe("default");
});

test("falls back to the knowledge base when the provider fails", async ({ request }) => {
  const r = await ask(request, base, "Tell me about SafeHire [provider down]");
  expect(r.mode).toBe("demo");
  expect(r.text).toContain("SafeHire");
  expect(r.body).not.toContain("secret-detail");
});

test("reports an answer that is cut off", async ({ request }) => {
  const r = await ask(request, base, "Who is Umar? [cut off]");
  expect(r.events.some((e) => e.type === "error")).toBe(true);
});

test("explains a refusal", async ({ request }) => {
  expect((await ask(request, base, "[refuse]")).text).toContain("I can't help with that one");
});
