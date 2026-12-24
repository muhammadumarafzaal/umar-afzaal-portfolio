import Image from "next/image";
import type { ProjectId } from "@/lib/portfolio";

/** A rendered frame of the scene, for browsers without WebGL. */
export function Still({ name, className = "" }: { name: "hero" | "network" | ProjectId; className?: string }) {
  return <Image src={`/stills/${name}.webp`} alt="" fill sizes="100vw" className={`object-contain ${className}`} />;
}
