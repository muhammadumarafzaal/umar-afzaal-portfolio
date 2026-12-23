"use client";

import Lenis from "lenis";
import { useEffect } from "react";
import { useReducedMotion } from "@/components/three/scene";

export function SmoothScroll() {
  const reduced = useReducedMotion();
  useEffect(() => {
    if (reduced) return;
    const lenis = new Lenis({ autoRaf: true, lerp: 0.12, anchors: { offset: -72 } });
    return () => lenis.destroy();
  }, [reduced]);
  return null;
}
