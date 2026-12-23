"use client";

import { useRef, type CSSProperties, type ReactNode } from "react";

interface Props {
  children: ReactNode;
  accent: string;
  className?: string;
  onHover?: (hovering: boolean) => void;
}

/** Leans toward the pointer and moves its edge light with it. Mouse only. */
export function TiltCard({ children, accent, className = "", onHover }: Props) {
  const card = useRef<HTMLDivElement>(null);
  return (
    <div
      ref={card}
      className={`tilt relative rounded-panel ${className}`}
      style={{ "--accent": accent } as CSSProperties}
      onPointerEnter={() => onHover?.(true)}
      onPointerMove={(e) => {
        if (e.pointerType !== "mouse" || !card.current) return;
        const box = card.current.getBoundingClientRect();
        const x = (e.clientX - box.left) / box.width;
        const y = (e.clientY - box.top) / box.height;
        const { style } = card.current;
        style.setProperty("--ry", `${(x - 0.5) * 5}deg`);
        style.setProperty("--rx", `${(0.5 - y) * 4}deg`);
        style.setProperty("--mx", `${x * 100}%`);
        style.setProperty("--my", `${y * 100}%`);
      }}
      onPointerLeave={() => {
        card.current?.style.setProperty("--rx", "0deg");
        card.current?.style.setProperty("--ry", "0deg");
        onHover?.(false);
      }}
    >
      {children}
    </div>
  );
}
