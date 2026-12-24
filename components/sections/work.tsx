"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef } from "react";
import { ArrowUpRight, Check } from "lucide-react";
import { Still } from "@/components/three/still";
import type { UniverseState } from "@/components/three/universe-scene";
import { TiltCard } from "@/components/ui/tilt-card";
import { projects, type Project } from "@/lib/portfolio";
import { Evidence } from "./evidence";

const UniverseScene = dynamic(() => import("@/components/three/universe-scene"), { ssr: false });

function Flow({ steps, accent }: { steps: string[]; accent: string }) {
  return (
    <ol aria-label="How it runs" className="flex flex-wrap items-center gap-y-1.5 text-[0.9375rem]">
      {steps.map((s, i) => (
        <li key={s} className="flex items-center">
          {s}
          {i < steps.length - 1 && <span aria-hidden className="mx-2 h-px w-4" style={{ background: accent }} />}
        </li>
      ))}
    </ol>
  );
}

function Chapter({ project: p, onHover }: { project: Project; onHover: (on: boolean) => void }) {
  return (
    <article
      data-chapter
      aria-labelledby={`${p.id}-name`}
      className="flex min-h-[125svh] flex-col justify-end pb-[8svh] pt-[48svh] split:min-h-[120svh] split:justify-center split:py-24"
    >
      <TiltCard accent={p.accent} onHover={onHover} className="pointer-events-auto bg-deep split:w-[35rem]">
        <div className="space-y-5 p-6 sm:p-7">
          <div>
            <h3 id={`${p.id}-name`} className="wide text-name">
              {p.name}
            </h3>
            <p className="mt-1.5 font-medium" style={{ color: p.accent }}>
              {p.kind}
            </p>
          </div>
          <p>{p.summary}</p>
          <Evidence data={p.evidence} accent={p.accent} />
          <ul className="space-y-1.5">
            {p.results.map((r) => (
              <li key={r} className="flex gap-3">
                <Check aria-hidden size={18} className="mt-1 shrink-0" style={{ color: p.accent }} />
                {r}
              </li>
            ))}
          </ul>
          <Flow steps={p.flow} accent={p.accent} />
          <div className="flex flex-wrap items-end justify-between gap-5 border-t border-line pt-5">
            <p className="max-w-[19rem] text-[0.9375rem] text-soft">
              <span className="sr-only">Built with </span>
              {p.stack.join(", ")}
            </p>
            <a href={p.repo} target="_blank" rel="noopener noreferrer" className="btn btn-quiet">
              View code
              <span className="sr-only"> for {p.name} on GitHub</span>
              <ArrowUpRight size={18} aria-hidden />
            </a>
          </div>
        </div>
      </TiltCard>
    </article>
  );
}

export function Work() {
  const list = useRef<HTMLDivElement>(null);
  const state = useRef<UniverseState>({ progress: 0, hovered: null });

  useEffect(() => {
    const chapters = Array.from(list.current!.querySelectorAll<HTMLElement>("[data-chapter]"));
    const update = () => {
      // Interpolate between chapter centres so the wheel tracks the scroll.
      const middle = window.innerHeight / 2;
      const centres = chapters.map((c) => {
        const b = c.getBoundingClientRect();
        return b.top + b.height / 2 - middle;
      });
      let progress = 0;
      for (let i = 0; i < centres.length - 1; i++) {
        progress += Math.min(Math.max(-centres[i] / (centres[i + 1] - centres[i]), 0), 1);
      }
      // Hold each project in place for a while instead of drifting constantly.
      const base = Math.floor(progress);
      const f = Math.min(Math.max((progress - base - 0.25) / 0.5, 0), 1);
      state.current.progress = base + f * f * (3 - 2 * f);
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, []);

  return (
    <section id="work" aria-labelledby="work-title" className="relative">
      <div className="shell relative z-10 pb-4 pt-24 md:pt-32">
        <h2 id="work-title" className="wide max-w-[14em] text-title">
          Six systems, up close
        </h2>
        <p className="mt-5 max-w-[36rem] text-lead text-soft">
          Agents, retrieval and full-stack products. Where a system has been tested or benchmarked, the figures are on its card.
        </p>
      </div>
      <div className="relative">
        <div className="sticky top-0 h-svh overflow-hidden">
          <UniverseScene state={state} fallback={<FallbackStills />} />
        </div>
        <div ref={list} className="shell pointer-events-none relative -mt-[100svh]">
          {projects.map((p) => (
            <Chapter
              key={p.id}
              project={p}
              onHover={(on) => {
                state.current.hovered = on ? p.id : null;
              }}
            />
          ))}
        </div>
      </div>
    </section>
  );
}

function FallbackStills() {
  return (
    <div className="absolute inset-0 grid grid-cols-2 grid-rows-3 opacity-60 split:left-1/2">
      {projects.map((p) => (
        <div key={p.id} className="relative">
          <Still name={p.id} />
        </div>
      ))}
    </div>
  );
}
