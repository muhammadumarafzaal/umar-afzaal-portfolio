import Image from "next/image";

/** A rendered frame of the scene, for browsers without WebGL. */
export function Still({ name, className = "" }: { name: "hero" | "network" | "isnad" | "patchpilot" | "clinic" | "safehire"; className?: string }) {
  return <Image src={`/stills/${name}.webp`} alt="" fill sizes="100vw" className={`object-contain ${className}`} />;
}
