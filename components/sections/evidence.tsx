"use client";

import { motion } from "framer-motion";
import type { Evidence as EvidenceData } from "@/lib/portfolio";

const once = { once: true, amount: 0.6 } as const;
const ease = [0.16, 1, 0.3, 1] as const;

function Lift({ rows, accent }: { rows: { label: string; before: number; after: number }[]; accent: string }) {
  return (
    <div className="space-y-4">
      {rows.map((r) => (
        <div key={r.label}>
          <div className="flex items-baseline justify-between gap-4">
            <span className="font-medium">{r.label}</span>
            <span className="tabular-nums">
              <span className="text-soft">{r.before}</span>
              <span className="sr-only"> before, </span>
              <span aria-hidden className="mx-2 text-soft">
                to
              </span>
              <strong className="text-lg">{r.after}</strong>
              <span className="sr-only"> after</span>
            </span>
          </div>
          {/* Bars share a 0 to 1 scale, the full range of each metric. */}
          <div aria-hidden className="relative mt-1.5 h-2.5 overflow-hidden rounded-full bg-void">
            <motion.div
              className="absolute inset-y-0 left-0 w-full origin-left rounded-full"
              style={{ background: accent }}
              initial={{ scaleX: r.before }}
              whileInView={{ scaleX: r.after }}
              viewport={once}
              transition={{ duration: 1.3, ease, delay: 0.25 }}
            />
            <div className="absolute inset-y-0 left-0 bg-[#4b4f80]" style={{ width: `${r.before * 100}%` }} />
          </div>
        </div>
      ))}
    </div>
  );
}

function Runs({ total, unit, accent }: { total: number; unit: string; accent: string }) {
  return (
    <div>
      <p className="wide text-5xl tabular-nums">
        {total}/{total} <span className="text-xl text-soft">{unit}</span>
      </p>
      <div
        aria-hidden
        className={`mt-4 grid ${total > 20 ? "gap-[3px]" : "max-w-72 gap-1.5"}`}
        style={{ gridTemplateColumns: `repeat(${total}, minmax(0, 1fr))` }}
      >
        {Array.from({ length: total }, (_, i) => (
          <motion.span
            key={i}
            className={total > 20 ? "h-6 rounded-[2px]" : "h-7 rounded"}
            style={{ background: accent }}
            initial={{ opacity: 0.18 }}
            whileInView={{ opacity: 1 }}
            viewport={once}
            transition={{ duration: 0.2, delay: 0.2 + (i / total) * 0.9 }}
          />
        ))}
      </div>
    </div>
  );
}

function Dots({ count, columns, color }: { count: number; columns: number; color: string }) {
  const rows = Math.ceil(count / columns);
  return (
    <svg aria-hidden viewBox={`0 0 ${columns * 6} ${rows * 6}`} className="block w-full">
      {Array.from({ length: count }, (_, i) => (
        <rect key={i} x={(i % columns) * 6} y={Math.floor(i / columns) * 6} width="4" height="4" rx="1" fill={color} />
      ))}
    </svg>
  );
}

function Grading({ records, chunks, accent }: { records: number; chunks: number; accent: string }) {
  return (
    <div className="grid grid-cols-[1fr_3fr] gap-5">
      <div>
        <p className="wide text-xl tabular-nums sm:text-2xl">{records.toLocaleString("en-US")}</p>
        <p className="mb-3 text-soft">records</p>
        <Dots count={Math.round(records / 100)} columns={10} color="#666da8" />
      </div>
      <div>
        <p className="wide text-xl tabular-nums sm:text-2xl">{chunks.toLocaleString("en-US")}</p>
        <p className="mb-3 text-soft">chunks</p>
        <Dots count={Math.round(chunks / 100)} columns={32} color={accent} />
      </div>
    </div>
  );
}

function Stages({ steps, accent }: { steps: string[]; accent: string }) {
  return (
    <ol className="grid grid-cols-3 gap-2">
      {steps.map((s, i) => (
        <li key={s}>
          <motion.span
            aria-hidden
            className="block h-2.5 origin-left rounded-full"
            style={{ background: accent }}
            initial={{ opacity: 0.18 }}
            whileInView={{ opacity: 1 }}
            viewport={once}
            transition={{ duration: 0.35, delay: 0.3 + i * 0.45 }}
          />
          <span className="wide mt-3 block text-lg sm:text-xl">{s}</span>
        </li>
      ))}
    </ol>
  );
}

export function Evidence({ data, accent }: { data: EvidenceData; accent: string }) {
  return (
    <figure className="flex flex-col-reverse gap-4">
      <figcaption className="text-soft">
        {data.caption}
        {data.kind === "grading" && ". One square is about 100."}
      </figcaption>
      {data.kind === "lift" && <Lift rows={data.rows} accent={accent} />}
      {data.kind === "runs" && <Runs total={data.total} unit={data.unit} accent={accent} />}
      {data.kind === "grading" && <Grading records={data.records} chunks={data.chunks} accent={accent} />}
      {data.kind === "stages" && <Stages steps={data.steps} accent={accent} />}
    </figure>
  );
}
