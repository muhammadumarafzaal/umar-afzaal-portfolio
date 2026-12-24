/**
 * Renders the frames used when WebGL is unavailable, plus the social preview.
 * Run `npm run dev`, then `npm run stills`. Uses your installed Chrome.
 */
import { chromium } from "@playwright/test";
import sharp from "sharp";

const url = process.env.URL ?? "http://localhost:3000";
const browser = await chromium.launch({ channel: "chrome", args: ["--ignore-gpu-blocklist"] });
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
await page.goto(url);
await page.waitForTimeout(3500);

const hide = await page.addStyleTag({
  content: "header, body > *:not(main), [data-chapter], h1, h2, .shell > div:first-child, main p, main .btn, nextjs-portal, button { visibility: hidden !important }",
});
const save = async (name, clip) =>
  sharp(await page.screenshot({ clip })).webp({ quality: 82 }).toFile(`public/stills/${name}.webp`);

await save("hero");
await page.evaluate(() => {
  const el = document.querySelector("#systems [data-scene]");
  scrollTo({ top: scrollY + el.getBoundingClientRect().top - 90, behavior: "instant" });
});
await page.waitForTimeout(2500);
await save("network", await page.locator("#systems [data-scene]").boundingBox());

for (const [i, name] of ["isnad", "patchpilot", "codemind", "clinic", "chatverse", "safehire"].entries()) {
  await page.evaluate((n) => {
    const r = document.querySelectorAll("[data-chapter]")[n].getBoundingClientRect();
    scrollTo({ top: scrollY + r.top + r.height / 2 - innerHeight / 2, behavior: "instant" });
  }, i);
  await page.waitForTimeout(2200);
  await save(name, { x: 700, y: 90, width: 720, height: 720 });
}

await hide.evaluate((el) => el.remove());
await page.setViewportSize({ width: 1200, height: 630 });
await page.addStyleTag({ content: "header, button, nextjs-portal, .btn { display: none !important }" });
await page.evaluate(() => scrollTo({ top: 0, behavior: "instant" }));
await page.waitForTimeout(2500);
await page.screenshot({ path: "app/opengraph-image.png" });
await browser.close();
