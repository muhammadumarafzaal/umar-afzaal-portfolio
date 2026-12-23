"use client";

import dynamic from "next/dynamic";
import { ArrowRight } from "lucide-react";
import { profile } from "@/lib/portfolio";
import { Still } from "@/components/three/still";

const HeroScene = dynamic(() => import("@/components/three/hero-scene"), { ssr: false });

export function Hero() {
  return (
    <section id="top" aria-labelledby="hero-title" className="relative flex min-h-svh flex-col justify-end overflow-hidden landscape:justify-center">
      <HeroScene fallback={<Still name="hero" className="object-cover! object-[72%_50%]" />} />
      {/* In portrait the text sits under the loop; this keeps it readable where they meet. */}
      <div aria-hidden className="absolute inset-x-0 bottom-0 h-3/5 bg-linear-to-t from-void via-void/80 to-transparent landscape:hidden" />
      <div className="shell pointer-events-none relative pb-24 pt-24 landscape:pb-20">
        <h1 id="hero-title" className="wide slide text-display">
          <span className="block landscape:max-w-[11.5em]">Building Intelligent Systems.</span>{" "}
          <span className="mt-[0.12em] block text-violet-lit landscape:max-w-[8em]">Engineering the Future.</span>
        </h1>
        <p className="rise mt-6 max-w-[34rem] text-lead text-lavender landscape:max-w-[min(34rem,40vw)] landscape:mt-8" style={{ animationDelay: "120ms" }}>
          {profile.intro}
        </p>
        <div className="rise pointer-events-auto mt-8 flex flex-wrap gap-3 landscape:mt-10" style={{ animationDelay: "220ms" }}>
          <a href="#work" className="btn btn-primary">
            Explore My Work <ArrowRight size={18} aria-hidden />
          </a>
          <a href="#contact" className="btn btn-quiet">
            Let&apos;s Connect
          </a>
        </div>
      </div>
    </section>
  );
}
