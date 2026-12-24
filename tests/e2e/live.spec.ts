import { expect, test } from "@playwright/test";
import { ask, freshIp } from "./helpers";

test.describe.configure({ mode: "serial" });
const base = "http://localhost:3101";

test("streams from Nemotron with the verified system prompt", async ({ request }) => {
  const r = await ask(request, base, "Who is Umar?");
  expect(r.mode).toBe("live");
  expect(r.text).toBe("Live answer.");
  const sent = await (await request.get("http://127.0.0.1:3199/last")).json();
  expect(sent.model).toBe("nvidia/nemotron-3.5-super-vl:free");
  expect(sent.messages[0].role).toBe("system");
  expect(sent.messages[0].content).toContain("only verified source");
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

test("reports a provider error in the middle of an answer without its details", async ({ request }) => {
  const r = await ask(request, base, "Who is Umar? [late error]");
  expect(r.events.some((e) => e.type === "error")).toBe(true);
  expect(r.body).not.toContain("secret-detail");
});

test("explains a refusal", async ({ request }) => {
  expect((await ask(request, base, "[refuse]")).text).toContain("I can't help with that one");
});

test("emails a contact message to Umar, with replies going to the visitor", async ({ request }) => {
  const res = await request.post(`${base}/api/contact`, {
    headers: { origin: base, "x-forwarded-for": freshIp() },
    data: { name: "Test Visitor", email: "visitor@example.com", message: "Hello, I saw your projects." },
  });
  expect(res.status()).toBe(200);
  const email = await (await request.get("http://127.0.0.1:3199/last-email")).json();
  expect(email).toMatchObject({
    authorization: "Bearer test-key",
    to: ["umarafzaal182@gmail.com"],
    reply_to: "visitor@example.com",
    subject: "Portfolio message from Test Visitor",
  });
  expect(email.text).toContain("Hello, I saw your projects.");
});
