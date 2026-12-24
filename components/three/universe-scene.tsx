"use client";

import { useFrame, useThree } from "@react-three/fiber";
import { useMemo, useRef, type RefObject } from "react";
import * as THREE from "three";
import { projects, type ProjectId } from "@/lib/portfolio";
import { Bubbles, Chain, Lines, Patch, Pulse, Shell, type Excite } from "./project-objects";
import { pointer, Scene, useStill } from "./scene";
import { Dust, Glow, Studio } from "./studio";

const objects: Record<ProjectId, (props: { excite: Excite }) => React.ReactNode> = {
  isnad: Chain,
  patchpilot: Patch,
  codemind: Lines,
  clinic: Pulse,
  chatverse: Bubbles,
  safehire: Shell,
};

export interface UniverseState {
  /** Which chapter is centred, as a continuous number from 0 to the last project. */
  progress: number;
  hovered: ProjectId | null;
}

function Body({ id, index, reach, view, state }: { id: ProjectId; index: number; reach: number; view: RefObject<number>; state: RefObject<UniverseState> }) {
  const still = useStill();
  const place = useRef<THREE.Group>(null);
  const lean = useRef<THREE.Group>(null);
  const excite = useRef(0);
  const over = useRef(false);
  const Shape = objects[id];

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    if (!place.current || !lean.current) return;
    // The projects ride a large wheel. Scrolling turns it, bringing the next one round.
    const angle = (index - view.current) * 1.05;
    place.current.visible = Math.abs(angle) < 1.5;
    place.current.position.set(Math.sin(angle) * 1.6, -Math.sin(angle) * reach, Math.cos(angle) * 7.5 - 7.5);
    place.current.rotation.set(-angle * 0.6, 0, angle * 0.25);
    const goal = over.current || state.current.hovered === id ? 1 : 0;
    excite.current = still ? goal : THREE.MathUtils.damp(excite.current, goal, 5, dt);
    if (!still) {
      lean.current.rotation.y = THREE.MathUtils.damp(lean.current.rotation.y, pointer.x * 0.35, 3, dt);
      lean.current.rotation.x = THREE.MathUtils.damp(lean.current.rotation.x, -pointer.y * 0.25, 3, dt);
    }
    lean.current.scale.setScalar(1 + excite.current * 0.05);
  });

  return (
    <group ref={place}>
      <Glow color={projects[index].accent} scale={9} position={[0, 0, -2.5]} opacity={0.15} />
      <group ref={lean} onPointerOver={() => (over.current = true)} onPointerOut={() => (over.current = false)}>
        <Shape excite={excite} />
      </group>
    </group>
  );
}

function Wheel({ state }: { state: RefObject<UniverseState> }) {
  const still = useStill();
  const { width, height } = useThree((s) => s.viewport);
  const view = useRef(0);
  useFrame((_, delta) => {
    const goal = state.current.progress;
    view.current = still ? goal : THREE.MathUtils.damp(view.current, goal, 5, Math.min(delta, 0.05));
  });
  const stacked = width / height < 1;
  const position = useMemo<[number, number, number]>(
    () => (stacked ? [0, height * 0.215, 0] : [width * 0.235, 0, 0]),
    [stacked, width, height],
  );
  return (
    <group position={position} scale={stacked ? Math.min(0.56, width / 6.2) : Math.min(1, width / 11.5)}>
      {projects.map((p, i) => (
        <Body key={p.id} id={p.id} index={i} reach={stacked ? 15 : 7.5} view={view} state={state} />
      ))}
    </group>
  );
}

export default function UniverseScene({ state, fallback }: { state: RefObject<UniverseState>; fallback: React.ReactNode }) {
  return (
    <Scene className="absolute inset-0" fallback={fallback}>
      <Studio />
      <Wheel state={state} />
      <Dust count={220} spread={[18, 11, 9]} />
    </Scene>
  );
}
