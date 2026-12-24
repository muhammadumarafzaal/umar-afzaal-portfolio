"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, ArrowUpRight } from "lucide-react";
import { useReducedMotion } from "@/components/three/scene";
import type { Repo } from "@/lib/github";

const month = new Intl.DateTimeFormat("en", { month: "short", year: "numeric", timeZone: "UTC" });
const FILTERS = 5;

export function RepoSlider({ repos }: { repos: Repo[] }) {
  const reduced = useReducedMotion();
  const track = useRef<HTMLUListElement>(null);
  const [language, setLanguage] = useState("All");
  const [edge, setEdge] = useState({ start: true, end: false });

  const languages = useMemo(() => {
    const counts = new Map<string, number>();
    for (const r of repos) if (r.language !== "Other") counts.set(r.language, (counts.get(r.language) ?? 0) + 1);
    return ["All", ...[...counts].sort((a, b) => b[1] - a[1]).slice(0, FILTERS).map(([l]) => l)];
  }, [repos]);
  const shown = language === "All" ? repos : repos.filter((r) => r.language === language);

  useEffect(() => {
    const el = track.current!;
    const update = () => setEdge({ start: el.scrollLeft < 8, end: el.scrollLeft + el.clientWidth > el.scrollWidth - 8 });
    update();
    el.addEventListener("scroll", update, { passive: true });
    const size = new ResizeObserver(update);
    size.observe(el);
    return () => {
      el.removeEventListener("scroll", update);
      size.disconnect();
    };
  }, [language]);

  const slide = (direction: 1 | -1) => {
    const el = track.current!;
    const step = el.querySelector("li")!.getBoundingClientRect().width + 20;
    // Move by as many whole cards as fit, so none is skipped.
    const cards = Math.max(1, Math.floor((el.clientWidth * 0.9) / step));
    el.scrollBy({ left: direction * cards * step, behavior: reduced ? "instant" : "smooth" });
  };

  return (
    <div className="mt-10 md:mt-12">
      <div className="shell flex flex-wrap items-center justify-between gap-5">
        <div role="group" aria-label="Filter by language" className="flex flex-wrap gap-2">
          {languages.map((l) => (
            <button
              key={l}
              type="button"
              aria-pressed={l === language}
              onClick={() => {
                setLanguage(l);
                track.current?.scrollTo({ left: 0, behavior: "instant" });
              }}
              className={`min-h-11 rounded-full border px-4 font-medium transition-colors ${
                l === language ? "border-violet bg-violet text-white" : "border-line text-soft hover:border-[#666da8] hover:text-text"
              }`}
            >
              {l === "Jupyter Notebook" ? "Notebooks" : l}
            </button>
          ))}
        </div>
        <div className="flex gap-2">
          {(
            [
              [-1, "Previous repositories", ArrowLeft, edge.start],
              [1, "Next repositories", ArrowRight, edge.end],
            ] as const
          ).map(([direction, label, Icon, stop]) => (
            <button
              key={label}
              type="button"
              aria-label={label}
              // aria-disabled keeps keyboard focus on the button at either end.
              aria-disabled={stop}
              onClick={() => !stop && slide(direction)}
              className="grid size-12 place-items-center rounded-full border border-[#454b7c] transition-colors hover:border-cyan aria-disabled:cursor-default aria-disabled:border-line aria-disabled:text-[#666da8]"
            >
              <Icon size={20} aria-hidden />
            </button>
          ))}
        </div>
      </div>
      <ul
        ref={track}
        tabIndex={0}
        aria-label="Repositories"
        className="repo-track mt-8 flex snap-x snap-mandatory gap-5 overflow-x-auto pb-6"
      >
        {shown.map((r) => (
          <li
            key={r.name}
            className="flex w-[min(20rem,82vw)] shrink-0 snap-start flex-col rounded-panel border border-line bg-deep p-6 transition-colors hover:border-[#666da8]"
          >
            <h3 className="text-lg font-semibold leading-snug [overflow-wrap:anywhere]">{r.name}</h3>
            <p className="mt-1 text-[0.9375rem] text-violet-lit">
              {r.language === "Other" ? "Updated" : `${r.language}, updated`} {month.format(new Date(r.updated))}
            </p>
            {r.text && <p className="mt-4 text-soft">{r.text}</p>}
            <p className="mt-auto flex flex-wrap gap-x-6 pt-4">
              <a href={r.url} target="_blank" rel="noopener noreferrer" className="link inline-flex min-h-11 items-center gap-1">
                Repository<span className="sr-only"> {r.name}</span> <ArrowUpRight size={17} aria-hidden />
              </a>
              {r.live && (
                <a href={r.live} target="_blank" rel="noopener noreferrer" className="link inline-flex min-h-11 items-center gap-1">
                  Live site<span className="sr-only"> for {r.name}</span> <ArrowUpRight size={17} aria-hidden />
                </a>
              )}
            </p>
          </li>
        ))}
      </ul>
    </div>
  );
}
