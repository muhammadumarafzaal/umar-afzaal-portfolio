"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useState } from "react";
import { useReducedMotion } from "@/components/three/scene";

/** Rolls through the titles. Screen readers and reduced motion get the full list at once. */
export function Roles({ roles }: { roles: readonly string[] }) {
  const reduced = useReducedMotion();
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (reduced) return;
    const timer = setInterval(() => {
      if (!document.hidden) setIndex((i) => (i + 1) % roles.length);
    }, 2400);
    return () => clearInterval(timer);
  }, [reduced, roles.length]);

  if (reduced) return <>{roles.join(", ")}</>;
  return (
    <>
      <span className="sr-only">{roles.join(", ")}</span>
      <span aria-hidden className="relative block h-[1.35em] overflow-hidden">
        <AnimatePresence initial={false}>
          <motion.span
            key={index}
            className="absolute inset-x-0 top-0 block whitespace-nowrap leading-[1.35]"
            initial={{ y: "110%" }}
            animate={{ y: 0 }}
            exit={{ y: "-110%" }}
            transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
          >
            {roles[index]}
          </motion.span>
        </AnimatePresence>
      </span>
    </>
  );
}
