"use client";

import dynamic from "next/dynamic";
import { ArrowRight, Download } from "lucide-react";
import { profile } from "@/lib/portfolio";
import { Still } from "@/components/three/still";
import { Roles } from "@/components/ui/roles";

const HeroScene = dynamic(() => import("@/components/three/hero-scene"), { ssr: false });

export function Hero() {
  return (
    <section id="top" aria-labelledby="hero-title" className="relative flex min-h-svh flex-col justify-end overflow-hidden landscape:justify-center">
      <HeroScene fallback={<Still name="hero" className="object-cover! object-[72%_50%]" />} />
      {/* In portrait the text sits under the loop; this keeps it readable where they meet. */}
      <div aria-hidden className="absolute inset-x-0 bottom-0 h-7/10 bg-linear-to-t from-void via-void/80 to-transparent landscape:hidden" />
      <div className="shell pointer-events-none relative pb-7 pt-24 md:pb-24 landscape:pb-20">
        <h1 id="hero-title" className="wide slide text-display">
          <span className="block landscape:max-w-[11.5em]">Building Intelligent Systems.</span>{" "}
          <span className="mt-[0.12em] block text-violet-lit landscape:max-w-[8em]">Engineering the Future.</span>
        </h1>
        <div className="rise mt-4 max-w-[34rem] text-2xl font-semibold text-cyan sm:text-3xl landscape:max-w-[min(34rem,40vw)] landscape:mt-8" style={{ animationDelay: "60ms", fontStretch: "112%" }}>
          <Roles roles={profile.roles} />
        </div>
        <p className="rise mt-2 max-w-[34rem] text-lead text-lavender landscape:max-w-[min(34rem,40vw)]" style={{ animationDelay: "120ms" }}>
          {profile.intro}
        </p>
        <div className="rise pointer-events-auto mt-6 flex flex-wrap gap-3 md:mt-8 landscape:mt-10" style={{ animationDelay: "220ms" }}>
          <a href="#work" className="btn btn-primary">
            Explore My Work <ArrowRight size={18} aria-hidden />
          </a>
          <a href="#contact" className="btn btn-quiet">
            Let&apos;s Connect
          </a>
          <a href={profile.cv} download className="btn btn-quiet">
            Download CV <Download size={18} aria-hidden />
          </a>
        </div>
      </div>
    </section>
  );
}
