"use client";

import { Canvas, useThree } from "@react-three/fiber";
import { PerformanceMonitor } from "@react-three/drei";
import {
  Component,
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from "react";

const query = "(prefers-reduced-motion: reduce)";

export function useReducedMotion() {
  return useSyncExternalStore(
    (notify) => {
      const m = window.matchMedia(query);
      m.addEventListener("change", notify);
      return () => m.removeEventListener("change", notify);
    },
    () => window.matchMedia(query).matches,
    () => false,
  );
}

const StillContext = createContext(false);
/** True when the scene should hold still: visitors who ask for reduced motion. */
export const useStill = () => useContext(StillContext);

let webgl: boolean | undefined;
function hasWebGL() {
  if (webgl === undefined) {
    try {
      const gl = document.createElement("canvas").getContext("webgl2");
      webgl = Boolean(gl);
      gl?.getExtension("WEBGL_lose_context")?.loseContext();
    } catch {
      webgl = false;
    }
  }
  return webgl;
}

/** Pointer position across the window, from -1 to 1. Shared by every scene. */
export const pointer = { x: 0, y: 0 };
if (typeof window !== "undefined") {
  window.addEventListener(
    "pointermove",
    (e) => {
      if (e.pointerType === "touch") return;
      pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointer.y = -((e.clientY / window.innerHeight) * 2 - 1);
    },
    { passive: true },
  );
}

class SceneBoundary extends Component<{ fallback: ReactNode; children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}

/** Reduced motion renders on demand, so scroll-linked scenes need a nudge. */
function RenderOnScroll() {
  const invalidate = useThree((s) => s.invalidate);
  useEffect(() => {
    const nudge = () => invalidate();
    window.addEventListener("scroll", nudge, { passive: true });
    return () => window.removeEventListener("scroll", nudge);
  }, [invalidate]);
  return null;
}

interface SceneProps {
  children: ReactNode;
  /** Shown when WebGL is missing or the scene throws. */
  fallback: ReactNode;
  fov?: number;
  z?: number;
  className?: string;
}

/**
 * Creates a canvas the first time it comes near the viewport, and stops
 * rendering whenever it is off screen.
 */
export function Scene({ children, fallback, fov = 35, z = 10, className = "" }: SceneProps) {
  const box = useRef<HTMLDivElement>(null);
  const still = useReducedMotion();
  const [near, setNear] = useState(false);
  const [visible, setVisible] = useState(false);
  const [supported, setSupported] = useState(true);
  const [dpr, setDpr] = useState(1.5);

  useEffect(() => {
    const el = box.current!;
    const nearby = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        setSupported(hasWebGL());
        setNear(true);
        nearby.disconnect();
      },
      { rootMargin: "60% 0px" },
    );
    const onScreen = new IntersectionObserver(([e]) => setVisible(e.isIntersecting));
    nearby.observe(el);
    onScreen.observe(el);
    return () => {
      nearby.disconnect();
      onScreen.disconnect();
    };
  }, []);

  return (
    <div ref={box} className={className} aria-hidden="true" data-scene={supported ? "webgl" : "fallback"}>
      {!supported
        ? fallback
        : near && (
            <SceneBoundary fallback={fallback}>
              <Canvas
                className="scene-in"
                dpr={[1, dpr]}
                camera={{ fov, position: [0, 0, z], near: 0.1, far: 60 }}
                gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
                frameloop={!visible ? "never" : still ? "demand" : "always"}
                style={{ touchAction: "pan-y" }}
              >
                <StillContext.Provider value={still}>
                  {still && <RenderOnScroll />}
                  <PerformanceMonitor onDecline={() => setDpr(1)} />
                  {children}
                </StillContext.Provider>
              </Canvas>
            </SceneBoundary>
          )}
    </div>
  );
}
