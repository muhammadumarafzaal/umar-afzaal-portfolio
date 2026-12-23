"use client";

import dynamic from "next/dynamic";
import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Still } from "@/components/three/still";
import { fields, type FieldId } from "@/lib/portfolio";

const NetworkScene = dynamic(() => import("@/components/three/network-scene"), { ssr: false });

export function Systems() {
  const [active, setActive] = useState<FieldId>("rag");
  const field = fields.find((f) => f.id === active)!;

  return (
    <section id="systems" aria-labelledby="systems-title" className="relative py-24 md:py-32">
      <div className="shell grid gap-x-12 gap-y-8 lg:grid-cols-[minmax(0,27rem)_minmax(0,1fr)] lg:items-center">
        <div>
          <h2 id="systems-title" className="wide text-title">
            One connected system
          </h2>
          <p className="mt-5 text-lead text-soft">
            Models, retrieval, agents and evaluation only work when they work together. Pick a node to see where Umar has used it.
          </p>
          <div className="mt-8 flex flex-wrap gap-2" role="group" aria-label="Areas of work">
            {fields.map((f) => (
              <button
                key={f.id}
                type="button"
                aria-pressed={f.id === active}
                onClick={() => setActive(f.id)}
                className={`min-h-11 rounded-full border px-4 font-medium transition-colors duration-200 ${
                  f.id === active ? "border-cyan bg-cyan text-void" : "border-[#454b7c] text-soft hover:border-violet-lit hover:text-text"
                }`}
              >
                {f.name}
              </button>
            ))}
          </div>
          <div aria-live="polite" className="mt-8 min-h-52 sm:min-h-40 lg:min-h-64">
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={field.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.22 }}
              >
                <h3 className="wide text-2xl">{field.name}</h3>
                <p className="mt-3 max-w-[38rem] text-lead">{field.text}</p>
                <p className="mt-3 text-soft">{field.tools.join(", ")}</p>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
        <div className="relative -mx-[clamp(1.25rem,4.5vw,4.5rem)] h-[26rem] sm:h-[34rem] lg:mx-0 lg:-mr-[clamp(1.25rem,4.5vw,4.5rem)] lg:h-[44rem]">
          <NetworkScene active={active} onSelect={setActive} fallback={<Still name="network" />} />
        </div>
      </div>
    </section>
  );
}
