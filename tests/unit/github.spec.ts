import { expect, test } from "@playwright/test";
import { summarize } from "../../lib/github";

const cases: [string, string, string][] = [
  ["skips headings, badges and lists", "# Title\n\n![badge](https://x.y/z.svg)\n\n- first item in a long list of things\n\nA **real** description of the [project](https://x.y) goes here.", "A real description of the project goes here."],
  ["drops greetings", "# Hi\n\nWelcome to my repository! It holds a full set of exercises from the course.", "It holds a full set of exercises from the course."],
  ["never shows contact details", "# Hi\n\nWritten by someone at person@example.com for a class project.\n\nPredicts the weather from yesterday's measurements.", "Predicts the weather from yesterday's measurements."],
  ["ignores code blocks and HTML", '<div align="center"><h1>App</h1></div>\n\n```bash\nnpm install and then run everything.\n```\n\nTracks spending and shows where the money goes.', "Tracks spending and shows where the money goes."],
  ["returns nothing when there is nothing useful", "# Assembly\n\n- a\n- b", ""],
];
for (const [name, readme, expected] of cases) test(`README summary ${name}`, () => expect(summarize(readme)).toBe(expected));

test("README summary is cut at a word", () => {
  const text = summarize(`${"lengthy ".repeat(60)}end.`);
  expect(text.length).toBeLessThanOrEqual(171);
  expect(text).toMatch(/lengthy…$/);
});
