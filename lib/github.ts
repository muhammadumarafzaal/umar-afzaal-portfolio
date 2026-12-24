import { moreBuilds, profile, projects, research } from "./portfolio";
import snapshot from "./repos.json";

export interface Repo {
  name: string;
  text: string;
  language: string;
  url: string;
  live?: string;
  /** Last push, as an ISO date. */
  updated: string;
}

interface ApiRepo {
  name: string;
  description: string | null;
  language: string | null;
  html_url: string;
  homepage: string | null;
  pushed_at: string;
  fork: boolean;
  private: boolean;
}

const user = profile.github.split("/").at(-1)!;
const LIMIT = 170;

/** Repositories this site already describes keep that wording. */
const written = new Map(
  [
    ...projects.map((p) => [p.repo, `${p.kind}. ${shorten(p.summary)}`]),
    ...moreBuilds.flatMap((g) => g.items.map((b) => [b.repo, b.text])),
    ...research.map((r) => [r.repo, shorten(r.text)]),
  ].map(([url, text]) => [url?.split("/").at(-1), text!]),
);

function shorten(text: string) {
  const sentence = text.match(/^.{20,}?[.!?](?=\s|$)/)?.[0] ?? text.replace(/:$/, ".");
  return sentence.length <= LIMIT ? sentence : `${sentence.slice(0, LIMIT).replace(/[\s,;:–—-]+\S*$/, "")}…`;
}

/** Greetings, setup notes and personal details that make poor descriptions. */
const filler = /^(https?:|by\b|author|roll|instructions|currently|the following|this template)|@/i;

/** The first real sentence of a README, for repositories without a description. */
export function summarize(readme: string): string {
  const plain = readme
    .replace(/```[\s\S]*?(```|$)/g, "\n\n")
    .replace(/<!--[\s\S]*?-->/g, "")
    .replace(/<h\d[^>]*>[\s\S]*?<\/h\d>/gi, "\n\n")
    .replace(/<\/(p|div)>/gi, "\n\n")
    .replace(/<[^>]+>/g, "")
    .replace(/!\[[^\]]*\]\([^)]*\)/g, "")
    .replace(/\[([^\]]*)\]\([^)]*\)/g, "$1");
  for (const block of plain.split(/\r?\n\s*\r?\n/)) {
    const lines = block.split(/\r?\n/).filter((l) => !/^\s*(#|={3}|-{3}|\*{3})/.test(l));
    if (!lines.length || /^\s*([-*+>|]|\d+[.)])\s/.test(lines[0]) || lines[0].trim().startsWith("|")) continue;
    let text = lines
      .join(" ")
      .replace(/[*_`~]+/g, "")
      .replace(/\p{Extended_Pictographic}|\uFE0F|\u200D/gu, "")
      .replace(/\s+/g, " ")
      .trim();
    if (text.length < 40 || !/[.!?:]$|[.!?]\s/.test(text) || filler.test(text)) continue;
    text = text.replace(/^welcome to[^.!?]*[.!?]\s*/i, "");
    if (text.length >= 40) return shorten(text);
  }
  return "";
}

async function readmeSummary(repo: string): Promise<string> {
  try {
    const res = await fetch(`https://raw.githubusercontent.com/${user}/${repo}/HEAD/README.md`, {
      next: { revalidate: 86_400 },
      signal: AbortSignal.timeout(8000),
    });
    return res.ok ? summarize(await res.text()) : "";
  } catch {
    return "";
  }
}

export async function fetchRepos(): Promise<Repo[]> {
  const token = process.env.GITHUB_TOKEN;
  const all: ApiRepo[] = [];
  for (let page = 1; page <= 10; page++) {
    const res = await fetch(`https://api.github.com/users/${user}/repos?per_page=100&sort=pushed&page=${page}`, {
      headers: { Accept: "application/vnd.github+json", ...(token && { Authorization: `Bearer ${token}` }) },
      next: { revalidate: 600 },
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) throw new Error(`GitHub answered ${res.status}`);
    const batch = (await res.json()) as ApiRepo[];
    all.push(...batch);
    if (batch.length < 100) break;
  }
  return Promise.all(
    all
      .filter((r) => !r.fork && !r.private)
      .map(async (r) => ({
        name: r.name,
        text: written.get(r.name) || r.description || (await readmeSummary(r.name)),
        language: r.language ?? "Other",
        url: r.html_url,
        live: r.homepage?.startsWith("https://") ? r.homepage : undefined,
        updated: r.pushed_at.slice(0, 10),
      })),
  );
}

/** Every public repository, newest work first. New ones appear within about ten minutes. */
export async function getRepos(): Promise<Repo[]> {
  try {
    return await fetchRepos();
  } catch (e) {
    // On a live site, failing the refresh makes Next.js keep the last good page.
    // Builds and local development have no earlier page, so they use the saved copy.
    if (process.env.NODE_ENV === "production" && process.env.NEXT_PHASE !== "phase-production-build") throw e;
    console.warn("github: using the saved repository list.", e);
    return snapshot;
  }
}
