"use client";

import { OrbitControls } from "@react-three/drei";
import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef, useSyncExternalStore, type RefObject } from "react";
import * as THREE from "three";
import { fieldLinks, fields, type FieldId } from "@/lib/portfolio";
import { pointer, Scene, useStill } from "./scene";
import { Dust, Glow, seeded } from "./studio";

const violet = new THREE.Color("#7c3dff");
const cyan = new THREE.Color("#37e6f5");

const wireVertex = /* glsl */ `
  attribute float aT;
  attribute float aPhase;
  attribute vec2 aEnds;
  uniform float uActive;
  varying float vT;
  varying float vPhase;
  varying float vLit;
  void main() {
    vT = aT;
    vPhase = aPhase;
    vLit = step(abs(aEnds.x - uActive), 0.1) + step(abs(aEnds.y - uActive), 0.1);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;
const wireFragment = /* glsl */ `
  uniform float uTime;
  uniform vec3 uViolet;
  uniform vec3 uCyan;
  varying float vT;
  varying float vPhase;
  varying float vLit;
  void main() {
    float lit = clamp(vLit, 0.0, 1.0);
    float head = fract(uTime * (0.16 + lit * 0.12) + vPhase - vT);
    float pulse = pow(1.0 - head, 12.0);
    vec3 color = mix(uViolet * 1.25, uCyan, clamp(pulse + lit * 0.45, 0.0, 1.0));
    gl_FragColor = vec4(color, 0.24 + lit * 0.4 + pulse * (0.5 + lit * 0.5));
    #include <colorspace_fragment>
  }
`;
const nodeVertex = /* glsl */ `
  varying vec3 vNormal;
  varying vec3 vView;
  void main() {
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    vNormal = normalize(normalMatrix * normal);
    vView = normalize(-mv.xyz);
    gl_Position = projectionMatrix * mv;
  }
`;
/** A dark glass bead with a bright rim and a hot core. */
const nodeFragment = /* glsl */ `
  uniform vec3 uViolet;
  uniform vec3 uCyan;
  uniform float uLit;
  uniform float uTime;
  varying vec3 vNormal;
  varying vec3 vView;
  void main() {
    float facing = max(dot(vNormal, vView), 0.0);
    float rim = pow(1.0 - facing, 2.2);
    float core = pow(facing, 7.0) * (0.75 + 0.25 * sin(uTime * 2.0));
    vec3 edge = mix(uViolet * 1.5, uCyan, uLit * 0.9);
    vec3 color = vec3(0.008, 0.006, 0.03) + edge * rim * 1.5 + mix(uViolet, vec3(0.8, 0.98, 1.0), uLit) * core;
    gl_FragColor = vec4(color, 1.0);
    #include <colorspace_fragment>
  }
`;

const satellites = fields.flatMap((field, f) => {
  const random = seeded(311 + f * 97);
  return field.tools.map((name, i) => {
    // Spread around the hub, pushed away from the middle of the network.
    const angle = (i / field.tools.length) * Math.PI * 2 + random() * 0.5;
    const r = 0.72 + random() * 0.28;
    const at = new THREE.Vector3(...field.position).add(
      new THREE.Vector3(Math.cos(angle) * r, Math.sin(angle) * r, (random() - 0.5) * 1.1),
    );
    return { name, field: field.id, f, at };
  });
});

function buildWires() {
  const position: number[] = [];
  const t: number[] = [];
  const phase: number[] = [];
  const ends: number[] = [];
  const random = seeded(1234);
  const wire = (a: THREE.Vector3, b: THREE.Vector3, ea: number, eb: number, bend: number, steps: number) => {
    const middle = a.clone().lerp(b, 0.5).add(new THREE.Vector3((random() - 0.5) * bend, (random() - 0.5) * bend, (random() - 0.5) * bend));
    const points = new THREE.QuadraticBezierCurve3(a, middle, b).getPoints(steps);
    const p = random();
    for (let i = 0; i < steps; i++) {
      position.push(...points[i].toArray(), ...points[i + 1].toArray());
      t.push(i / steps, (i + 1) / steps);
      phase.push(p, p);
      ends.push(ea, eb, ea, eb);
    }
  };
  const index = (id: FieldId) => fields.findIndex((f) => f.id === id);
  const at = (i: number) => new THREE.Vector3(...fields[i].position);
  for (const [a, b] of fieldLinks) {
    // Three strands per link, so a connection reads as a bundle.
    for (let k = 0; k < 3; k++) wire(at(index(a)), at(index(b)), index(a), index(b), 0.35 + k * 0.5, 28);
  }
  for (const s of satellites) wire(at(s.f), s.at, s.f, s.f, 0.15, 8);
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(position, 3));
  g.setAttribute("aT", new THREE.Float32BufferAttribute(t, 1));
  g.setAttribute("aPhase", new THREE.Float32BufferAttribute(phase, 1));
  g.setAttribute("aEnds", new THREE.Float32BufferAttribute(ends, 2));
  return g;
}

function Node({ index, active, onSelect }: { index: number; active: boolean; onSelect: (id: FieldId) => void }) {
  const field = fields[index];
  const still = useStill();
  const bead = useRef<THREE.Mesh>(null);
  const uniforms = useMemo(
    () => ({ uViolet: { value: violet }, uCyan: { value: cyan }, uLit: { value: 0 }, uTime: { value: index } }),
    [index],
  );
  const base = field.id === "llms" ? 0.34 : 0.25;
  useFrame((_, delta) => {
    if (!bead.current) return;
    const dt = Math.min(delta, 0.05);
    const u = (bead.current.material as THREE.ShaderMaterial).uniforms;
    const goal = active ? 1 : 0;
    u.uLit.value = still ? goal : THREE.MathUtils.damp(u.uLit.value, goal, 6, dt);
    if (!still) u.uTime.value += dt;
    bead.current.scale.setScalar(base * (1 + u.uLit.value * 0.35));
  });
  return (
    <group position={field.position}>
      <mesh ref={bead} scale={base} raycast={() => null}>
        <icosahedronGeometry args={[1, 5]} />
        <shaderMaterial uniforms={uniforms} vertexShader={nodeVertex} fragmentShader={nodeFragment} />
      </mesh>
      {/* A generous invisible target makes small nodes easy to hit. */}
      <mesh
        onPointerOver={(e) => {
          e.stopPropagation();
          onSelect(field.id);
          document.body.style.cursor = "pointer";
        }}
        onPointerOut={() => (document.body.style.cursor = "")}
        onClick={() => onSelect(field.id)}
      >
        <sphereGeometry args={[0.62, 10, 10]} />
        <meshBasicMaterial transparent opacity={0} depthWrite={false} />
      </mesh>
    </group>
  );
}

type Labels = RefObject<(HTMLSpanElement | null)[]>;

/** Keeps the HTML labels, which live outside the canvas, over their nodes. */
function LabelTracker({ labels, group }: { labels: Labels; group: RefObject<THREE.Group | null> }) {
  const at = useMemo(() => new THREE.Vector3(), []);
  useFrame(({ camera, size }) => {
    if (!group.current) return;
    group.current.updateWorldMatrix(true, false);
    fields.forEach((f, i) => {
      const label = labels.current[i];
      if (!label) return;
      at.set(f.position[0], f.position[1] + (f.id === "llms" ? 0.66 : 0.56), f.position[2]);
      at.applyMatrix4(group.current!.matrixWorld).project(camera);
      const x = (at.x * 0.5 + 0.5) * size.width;
      const y = (0.5 - at.y * 0.5) * size.height;
      label.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) translate(-50%, -50%)`;
      label.style.opacity = "1";
    });
  });
  return null;
}

const coarse = "(pointer: coarse)";
const useTouch = () =>
  useSyncExternalStore(
    () => () => {},
    () => window.matchMedia(coarse).matches,
    () => true,
  );

function Network({ active, onSelect, labels }: { active: FieldId; onSelect: (id: FieldId) => void; labels: Labels }) {
  const still = useStill();
  const touch = useTouch();
  const group = useRef<THREE.Group>(null);
  const wires = useRef<THREE.ShaderMaterial>(null);
  const dots = useRef<THREE.InstancedMesh>(null);
  const { width, height } = useThree((s) => s.viewport);
  const invalidate = useThree((s) => s.invalidate);
  const geometry = useMemo(() => buildWires(), []);
  const activeIndex = fields.findIndex((f) => f.id === active);
  const uniforms = useMemo(
    () => ({ uTime: { value: 0 }, uActive: { value: 0 }, uViolet: { value: violet }, uCyan: { value: cyan } }),
    [],
  );

  useEffect(() => {
    const mesh = dots.current;
    if (!mesh) return;
    const m = new THREE.Matrix4();
    satellites.forEach((s, i) => {
      const on = s.field === active;
      mesh.setMatrixAt(i, m.makeScale(on ? 0.062 : 0.04, on ? 0.062 : 0.04, on ? 0.062 : 0.04).setPosition(s.at));
      mesh.setColorAt(i, on ? cyan : violet);
    });
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    if (wires.current) wires.current.uniforms.uActive.value = activeIndex;
    invalidate();
  }, [active, activeIndex, invalidate]);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    const g = group.current;
    if (!g) return;
    if (!still && wires.current) wires.current.uniforms.uTime.value += dt;
    // Turn the network so the chosen node comes forward.
    const [x, y] = fields[activeIndex].position;
    const goalY = -x * 0.11 + (still ? 0 : pointer.x * 0.12);
    const goalX = y * 0.09 - (still ? 0 : pointer.y * 0.08);
    g.rotation.y = still ? goalY : THREE.MathUtils.damp(g.rotation.y, goalY, 2.2, dt);
    g.rotation.x = still ? goalX : THREE.MathUtils.damp(g.rotation.x, goalX, 2.2, dt);
  });

  return (
    <>
      <group ref={group} scale={Math.min(1.12, width / 8.6, height / 7.2)}>
        <lineSegments geometry={geometry} raycast={() => null}>
          <shaderMaterial
            ref={wires}
            uniforms={uniforms}
            vertexShader={wireVertex}
            fragmentShader={wireFragment}
            transparent
            depthWrite={false}
            blending={THREE.AdditiveBlending}
          />
        </lineSegments>
        <instancedMesh ref={dots} args={[undefined, undefined, satellites.length]} raycast={() => null} frustumCulled={false}>
          <sphereGeometry args={[1, 12, 12]} />
          <meshBasicMaterial toneMapped={false} />
        </instancedMesh>
        {fields.map((f, i) => (
          <Node key={f.id} index={i} active={f.id === active} onSelect={onSelect} />
        ))}
      </group>
      <LabelTracker labels={labels} group={group} />
      {!touch && (
        <OrbitControls
          enableZoom={false}
          enablePan={false}
          minPolarAngle={Math.PI / 2 - 0.5}
          maxPolarAngle={Math.PI / 2 + 0.5}
          minAzimuthAngle={-0.8}
          maxAzimuthAngle={0.8}
          rotateSpeed={0.5}
        />
      )}
    </>
  );
}

export default function NetworkScene(props: { active: FieldId; onSelect: (id: FieldId) => void; fallback: React.ReactNode }) {
  const labels = useRef<(HTMLSpanElement | null)[]>([]);
  return (
    <>
      <Scene className="absolute inset-0" fallback={props.fallback} z={11}>
        <Glow color="#3d1aa8" scale={15} position={[0, 0, -4]} opacity={0.28} />
        <Network active={props.active} onSelect={props.onSelect} labels={labels} />
        <Dust count={200} spread={[14, 9, 6]} size={70} />
      </Scene>
      <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
        {fields.map((f, i) => (
          <span
            key={f.id}
            ref={(el) => {
              labels.current[i] = el;
            }}
            style={{ opacity: 0 }}
            className={`absolute left-0 top-0 whitespace-nowrap rounded-full px-2.5 py-0.5 text-sm font-semibold transition-colors duration-300 ${
              f.id === props.active ? "z-1 bg-cyan text-void" : "bg-void/75"
            }`}
          >
            {f.name}
          </span>
        ))}
      </div>
    </>
  );
}
