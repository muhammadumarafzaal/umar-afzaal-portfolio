import AxeBuilder from "@axe-core/playwright";
import { chromium, expect, test, type Page } from "@playwright/test";
import { freshIp } from "./helpers";

const links = ["isnad-ai", "PatchPilot", "codemind-ai", "ClinicAI-CRAG", "chatverse-realtime-chat", "safehire-secdev"].map((r) => `https://github.com/muhammadumarafzaal/${r}`);
let problems: string[] = [];

test.beforeEach(async ({ page }) => {
  problems = [];
  await page.setExtraHTTPHeaders({ "x-forwarded-for": freshIp() });
  page.on("pageerror", (e) => problems.push(e.message));
  page.on("console", (m) => m.type() === "error" && problems.push(m.text()));
});

const overflow = (page: Page) => page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);

test("renders every section without errors or sideways scroll", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Building Intelligent Systems. Engineering the Future.");
  for (const id of ["systems", "work", "builds", "research", "github", "experience", "contact"]) {
    await page.locator(`#${id}`).scrollIntoViewIfNeeded();
    await expect(page.locator(`#${id} h2`).first()).toBeVisible();
  }
  await page.locator("[data-chapter]").last().scrollIntoViewIfNeeded();
  await expect(page.locator("canvas")).toHaveCount(3);
  await page.waitForTimeout(1500);
  expect(await overflow(page)).toBeLessThanOrEqual(0);
  expect(problems).toEqual([]);
});

test("hero buttons and navigation go to their sections", async ({ page, isMobile }) => {
  await page.goto("/");
  await page.getByRole("link", { name: "Explore My Work" }).click();
  await expect(page.getByRole("heading", { name: "Six systems, up close" })).toBeInViewport({ timeout: 8000 });
  if (isMobile) await page.getByRole("button", { name: "Open menu" }).click();
  await page.getByRole("navigation").getByRole("link", { name: "Contact" }).click();
  await expect(page.getByRole("heading", { name: /build something/ })).toBeInViewport({ timeout: 8000 });
});

test("project links point to the repositories", async ({ page }) => {
  await page.goto("/");
  const hrefs = await page.getByRole("link", { name: /View code/ }).evaluateAll((els) => els.map((e) => (e as HTMLAnchorElement).href));
  expect(hrefs).toEqual(links);
});

test("hero titles change over time", async ({ page }) => {
  await page.goto("/");
  const titles = page.locator("#top .rise [aria-hidden]").first();
  await expect(titles).toContainText("Software Engineer");
  // Without a GPU the animation runs slowly, so only the change itself is checked.
  await expect(titles).toContainText("AI Engineer", { timeout: 30_000 });
});

test("repository slider moves and filters", async ({ page }) => {
  await page.goto("/");
  const section = page.locator("#github");
  await section.scrollIntoViewIfNeeded();
  const cards = section.getByRole("listitem");
  const all = await cards.count();
  expect(all).toBeGreaterThan(40);
  const next = section.getByRole("button", { name: "Next repositories" });
  const previous = section.getByRole("button", { name: "Previous repositories" });
  await expect(previous).toHaveAttribute("aria-disabled", "true");
  await expect(cards.first()).toBeInViewport({ ratio: 0.5 });
  await next.click();
  await expect(cards.first()).not.toBeInViewport();
  await previous.click();
  await expect(cards.first()).toBeInViewport({ ratio: 0.5 });
  await section.getByRole("button", { name: "JavaScript" }).click();
  await expect.poll(() => cards.count()).toBeLessThan(all);
  for (const line of await cards.locator("h3 + p").allTextContents()) expect(line).toContain("JavaScript");
});

test("choosing a node shows its explanation", async ({ page }) => {
  await page.goto("/");
  const button = page.locator("#systems").getByRole("button", { name: "MCP" });
  await button.click();
  await expect(button).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator("#systems h3")).toHaveText("MCP");
});

test("assistant answers, keeps context and closes with Escape", async ({ page }) => {
  await page.goto("/");
  const launcher = page.getByRole("button", { name: "Ask Umar's AI Assistant" });
  await launcher.click();
  const chat = page.getByRole("dialog", { name: "Ask Umar's AI Assistant" });
  await chat.getByRole("button", { name: "Tell me about PatchPilot" }).click();
  await expect(chat.getByRole("log")).toContainText("View the code on GitHub");
  await expect(chat.locator(".answer strong").first()).toHaveText("PatchPilot");
  await chat.getByLabel("Your question").fill("What technologies does it use?");
  await page.keyboard.press("Enter");
  await expect(chat.getByRole("log")).toContainText("PatchPilot uses Python, LangGraph");
  await expect(chat.getByRole("button", { name: "Send question" })).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(chat).toBeHidden();
  await expect(launcher).toBeFocused();
  expect(problems).toEqual([]);
});

test("assistant recovers from a network failure", async ({ page }) => {
  await page.goto("/");
  await page.route("**/api/chat", (r) => r.abort(), { times: 1 });
  await page.getByRole("button", { name: "Ask Umar's AI Assistant" }).click();
  await page.getByRole("button", { name: "What is Corrective RAG?" }).click();
  await expect(page.getByRole("dialog").getByRole("alert")).toContainText("offline");
  await page.getByRole("button", { name: "Try again" }).click();
  await expect(page.getByRole("log")).toContainText("adds a check between retrieval and generation");
});

test("contact form validates, then offers a ready email", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Send message" }).click();
  await expect(page.getByText("Enter your name.")).toBeVisible();
  await expect(page.getByLabel("Name")).toBeFocused();
  await page.getByLabel("Name").fill("Test Visitor");
  await page.getByLabel("Email").fill("visitor@example.com");
  await page.getByLabel("Message").fill("Hello, I saw your projects.");
  await page.getByRole("button", { name: "Send message" }).click();
  await expect(page.getByRole("link", { name: "Send it from your email app" })).toHaveAttribute("href", /^mailto:umarafzaal182@gmail\.com.*Hello/);
});

test("keyboard users can skip to the content", async ({ page, isMobile }) => {
  test.skip(isMobile, "No keyboard");
  await page.goto("/");
  await page.keyboard.press("Tab");
  await expect(page.getByRole("link", { name: "Skip to content" })).toBeFocused();
  await expect(page.getByRole("link", { name: "Skip to content" })).toBeInViewport();
});

test("has no detectable accessibility violations", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  const check = async () => {
    const { violations } = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"]).analyze();
    return violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(" | ")}`);
  };
  expect(await check()).toEqual([]);
  await page.getByRole("button", { name: "Ask Umar's AI Assistant" }).click();
  await page.getByRole("button", { name: "How can I contact him?" }).click();
  await expect(page.getByRole("log")).toContainText("contact form at the bottom");
  expect(await check()).toEqual([]);
});

test("holds scenes still for reduced motion", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await expect(page.locator("#top canvas")).toBeVisible();
  await page.waitForTimeout(2000);
  const first = await page.screenshot();
  await page.waitForTimeout(700);
  expect(first.equals(await page.screenshot())).toBe(true);
});

test("shows stills when WebGL is unavailable", async ({ baseURL, viewport }, info) => {
  test.skip(info.project.name !== "desktop", "Same code path at every size");
  const browser = await chromium.launch({ channel: process.env.CI ? undefined : "chrome", args: ["--disable-3d-apis"] });
  const page = await browser.newPage({ viewport });
  await page.goto(baseURL!);
  await expect(page.locator("#top [data-scene=fallback] img")).toBeVisible();
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  await browser.close();
});
