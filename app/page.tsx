import { MotionConfig } from "framer-motion";
import { Assistant } from "@/components/chat/assistant";
import { Builds } from "@/components/sections/builds";
import { Contact } from "@/components/sections/contact";
import { Experience } from "@/components/sections/experience";
import { Header } from "@/components/sections/header";
import { Hero } from "@/components/sections/hero";
import { Repositories } from "@/components/sections/repositories";
import { Research } from "@/components/sections/research";
import { Systems } from "@/components/sections/systems";
import { Work } from "@/components/sections/work";
import { SmoothScroll } from "@/components/ui/smooth-scroll";
import { profile } from "@/lib/portfolio";

export default function Home() {
  return (
    <MotionConfig reducedMotion="user">
      <SmoothScroll />
      <a href="#main" className="btn btn-primary fixed left-4 top-3 z-50 -translate-y-24 focus:translate-y-0">
        Skip to content
      </a>
      <Header />
      <main id="main" tabIndex={-1} className="outline-none">
        <Hero />
        <Systems />
        <Work />
        <Builds />
        <Research />
        <Repositories />
        <Experience />
        <Contact />
      </main>
      <footer className="border-t border-line">
        <div className="shell flex flex-wrap justify-between gap-x-8 gap-y-2 pb-24 pt-8 text-soft sm:pb-8 sm:pr-56">
          <p>{profile.name}</p>
          <p>Built with Next.js, Three.js and Claude</p>
        </div>
      </footer>
      <Assistant />
    </MotionConfig>
  );
}
