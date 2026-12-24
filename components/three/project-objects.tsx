"use client";

import { useFrame } from "@react-three/fiber";
import { useLayoutEffect, useMemo, useRef, type RefObject } from "react";
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { useStill } from "./scene";
import { seeded } from "./studio";

/** 0 at rest, 1 while the visitor points at the project. */
export type Excite = RefObject<number>;

function useAnimation(step: (time: number, dt: number) => void, start = 0) {
  const still = useStill();
  const time = useRef(start);
  const latest = useRef(step);
  useLayoutEffect(() => {
    latest.current = step;
  });
  useFrame((_, delta) => {
    const dt = still ? 0 : Math.min(delta, 0.05);
    time.current += dt;
    latest.current(time.current, dt);
  });
}

const metal = (color: string, roughness = 0.2) =>
  new THREE.MeshPhysicalMaterial({
    color,
    metalness: 1,
    roughness,
    iridescence: 0.4,
    clearcoat: 0.6,
    clearcoatRoughness: 0.2,
    envMapIntensity: 1.3,
  });

/** Isnad means chain of narration: light passes link to link, back to the source. */
export function Chain({ excite }: { excite: Excite }) {
  const COUNT = 7;
  const links = useRef<(THREE.Mesh | null)[]>([]);
  const geometry = useMemo(() => {
    class Stadium extends THREE.Curve<THREE.Vector3> {
      getPoint(t: number, target = new THREE.Vector3()) {
        const a = t * Math.PI * 2;
        const y = Math.sin(a) * 0.4;
        return target.set(Math.cos(a) * 0.4, y + Math.tanh(Math.sin(a) * 6) * 0.24, 0);
      }
    }
    return new THREE.TubeGeometry(new Stadium(), 90, 0.115, 18, true);
  }, []);
  const materials = useMemo(
    () =>
      Array.from({ length: COUNT }, () => {
        const m = metal("#bba6ff", 0.17);
        m.emissive.set("#6a2cff");
        return m;
      }),
    [],
  );
  useAnimation((t) => {
    const speed = 1 + excite.current * 1.6;
    links.current.forEach((link, i) => {
      if (!link) return;
      const k = i - (COUNT - 1) / 2;
      const sway = Math.sin(t * 0.7 + i * 0.55) * 0.1;
      link.position.set(Math.sin(k * 0.55) * 0.35 + sway, k * 0.86, Math.cos(k * 0.5 + t * 0.3) * 0.12);
      link.rotation.set(0, (i % 2) * (Math.PI / 2) + 0.5 + sway * 1.5, sway * 0.8);
      const pulse = Math.max(0, Math.sin(t * speed * 1.3 - i * 0.75));
      (link.material as THREE.MeshPhysicalMaterial).emissiveIntensity = 0.05 + Math.pow(pulse, 6) * (0.9 + excite.current);
    });
  }, 1.2);
  return (
    <group rotation={[0, 0, -0.42]} scale={0.98}>
      {materials.map((m, i) => (
        <mesh
          key={i}
          ref={(el) => {
            links.current[i] = el;
          }}
          geometry={geometry}
          material={m}
        />
      ))}
    </group>
  );
}

/** A codebase with one block out of place. It turns up, gets tested, and slots home. */
export function Patch({ excite }: { excite: Excite }) {
  const N = 4;
  const GAP = 0.66;
  const blocks = useRef<THREE.InstancedMesh>(null);
  const loose = useRef<THREE.Mesh>(null);
  const whole = useRef<THREE.Group>(null);
  const geometry = useMemo(() => new RoundedBoxGeometry(0.58, 0.58, 0.58, 3, 0.06), []);
  const body = useMemo(() => metal("#a7a9dc", 0.3), []);
  const patch = useMemo(() => {
    const m = metal("#1d2430", 0.35);
    m.metalness = 0.4;
    return m;
  }, []);
  const colors = useMemo(() => ({ bug: new THREE.Color("#ff4d6d"), fixed: new THREE.Color("#22d9ee") }), []);
  const home = useMemo(() => new THREE.Vector3(-1.5 * GAP, 0.5 * GAP, 1.5 * GAP), []);

  useLayoutEffect(() => {
    if (!blocks.current) return;
    const m = new THREE.Matrix4();
    let i = 0;
    for (let x = 0; x < N; x++)
      for (let y = 0; y < N; y++)
        for (let z = 0; z < N; z++) {
          if (x === 0 && y === 2 && z === 3) continue;
          blocks.current.setMatrixAt(i++, m.makeTranslation((x - 1.5) * GAP, (y - 1.5) * GAP, (z - 1.5) * GAP));
        }
    blocks.current.instanceMatrix.needsUpdate = true;
  }, []);

  const solved = useRef(0.2);
  useAnimation((t, dt) => {
    if (!loose.current || !whole.current) return;
    // Broken for half the cycle, fixed for the rest. Pointing at it fixes it now.
    const goal = excite.current > 0.5 || t % 8 > 4 ? 1 : 0;
    solved.current = dt === 0 ? goal : THREE.MathUtils.damp(solved.current, goal, 3.4, dt);
    const out = 1 - solved.current;
    loose.current.position.copy(home).addScaledVector(home, out * 0.75);
    loose.current.rotation.set(out * 0.9, out * 1.2, out * 0.4);
    patch.emissive.lerpColors(colors.bug, colors.fixed, solved.current);
    patch.emissiveIntensity = 1.1 + Math.sin(t * 3) * 0.2;
    whole.current.rotation.y = 0.62 + Math.sin(t * 0.3) * 0.3;
    whole.current.rotation.x = 0.48 + Math.cos(t * 0.25) * 0.08;
  }, 2);
  return (
    <group ref={whole}>
      <instancedMesh ref={blocks} args={[geometry, body, N ** 3 - 1]} />
      <mesh ref={loose} geometry={geometry} material={patch} />
    </group>
  );
}

/** One heartbeat travelling round a ring of retrieved chunks. Dim bars were graded out. */
export function Pulse({ excite }: { excite: Excite }) {
  const COUNT = 108;
  const mesh = useRef<THREE.InstancedMesh>(null);
  const geometry = useMemo(() => new RoundedBoxGeometry(0.26, 1, 0.066, 2, 0.028), []);
  const material = useMemo(() => {
    const m = metal("#ffffff", 0.22);
    m.metalness = 0.75;
    return m;
  }, []);
  const tools = useMemo(
    () => ({
      m: new THREE.Matrix4(),
      q: new THREE.Quaternion(),
      p: new THREE.Vector3(),
      s: new THREE.Vector3(),
      c: new THREE.Color(),
      up: new THREE.Vector3(0, 1, 0),
      low: new THREE.Color("#27336b"),
      mid: new THREE.Color("#7fb4ff"),
      high: new THREE.Color("#7ff4ff").multiplyScalar(2.4),
    }),
    [],
  );
  useAnimation((t) => {
    const target = mesh.current;
    if (!target) return;
    const { m, q, p, s, c, up, low, mid, high } = tools;
    const bump = (x: number, at: number, w: number) => Math.exp(-((x - at) ** 2) / (2 * w * w));
    for (let i = 0; i < COUNT; i++) {
      const u = i / COUNT;
      const a = u * Math.PI * 2;
      // Two beats around the ring, each a P, QRS and T wave.
      const x = (((u * 2 - t * (0.13 + excite.current * 0.05)) % 1) + 1) % 1;
      const beat = 0.35 * bump(x, 0.3, 0.035) + 2.3 * bump(x, 0.45, 0.018) + 0.7 * bump(x, 0.51, 0.016) + 0.55 * bump(x, 0.7, 0.05);
      const kept = (i * 7919) % 5 !== 0;
      const h = 0.3 + (kept ? beat * (1 + excite.current * 0.25) : 0);
      q.setFromAxisAngle(up, -a);
      m.compose(p.set(Math.cos(a) * 1.95, 0, Math.sin(a) * 1.95), q, s.set(1, h, 1));
      target.setMatrixAt(i, m);
      c.copy(kept ? mid : low);
      if (kept) c.lerp(high, Math.min(beat * 0.7, 1));
      target.setColorAt(i, c);
    }
    target.instanceMatrix.needsUpdate = true;
    if (target.instanceColor) target.instanceColor.needsUpdate = true;
  }, 1.4);
  return (
    <group rotation={[0.52, 0, 0.2]}>
      <instancedMesh ref={mesh} args={[geometry, material, COUNT]} frustumCulled={false} />
    </group>
  );
}

/** Eighty plates around a lit core. Approach it and the shell locks. */
export function Shell({ excite }: { excite: Excite }) {
  const whole = useRef<THREE.Group>(null);
  const core = useRef<THREE.Mesh>(null);
  const { geometry, material, uniforms } = useMemo(() => {
    const source = new THREE.IcosahedronGeometry(1.75, 1).getAttribute("position");
    const position: number[] = [];
    const out: number[] = [];
    const seed: number[] = [];
    const random = seeded(4242);
    for (let i = 0; i < source.count; i += 3) {
      const corners = [0, 1, 2].map((k) => new THREE.Vector3().fromBufferAttribute(source, i + k));
      const middle = corners.reduce((sum, c) => sum.add(c), new THREE.Vector3()).divideScalar(3);
      const normal = middle.clone().normalize();
      const top = corners.map((c) => c.clone().lerp(middle, 0.1));
      const bottom = top.map((c) => c.clone().multiplyScalar(0.93));
      const s = random();
      const push = (...points: THREE.Vector3[]) =>
        points.forEach((v) => {
          position.push(v.x, v.y, v.z);
          out.push(normal.x, normal.y, normal.z);
          seed.push(s);
        });
      push(top[0], top[1], top[2]);
      push(bottom[2], bottom[1], bottom[0]);
      for (let k = 0; k < 3; k++) {
        const n = (k + 1) % 3;
        push(top[k], bottom[k], top[n]);
        push(top[n], bottom[k], bottom[n]);
      }
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(position, 3));
    g.setAttribute("aOut", new THREE.Float32BufferAttribute(out, 3));
    g.setAttribute("aSeed", new THREE.Float32BufferAttribute(seed, 1));
    g.computeVertexNormals();
    const u = { uTime: { value: 0 }, uLock: { value: 0 } };
    const m = metal("#c3a4ee", 0.2);
    m.onBeforeCompile = (shader) => {
      Object.assign(shader.uniforms, u);
      shader.vertexShader = shader.vertexShader
        .replace("#include <common>", "#include <common>\nattribute vec3 aOut;\nattribute float aSeed;\nuniform float uTime;\nuniform float uLock;")
        .replace(
          "#include <begin_vertex>",
          /* glsl */ `#include <begin_vertex>
          float breathe = pow(0.5 + 0.5 * sin(uTime * 0.7 + aSeed * 6.283), 2.0);
          transformed += aOut * (0.1 + breathe * 0.55) * (1.0 - uLock);`,
        );
    };
    return { geometry: g, material: m, uniforms: u };
  }, []);
  useAnimation((t, dt) => {
    uniforms.uTime.value = t;
    uniforms.uLock.value = excite.current;
    if (whole.current) {
      whole.current.rotation.y += dt * 0.16;
      whole.current.rotation.x = 0.3 + Math.sin(t * 0.3) * 0.1;
    }
    core.current?.scale.setScalar(0.92 + Math.sin(t * 1.6) * 0.04);
  }, 2);
  return (
    <group ref={whole}>
      <mesh geometry={geometry} material={material} />
      <mesh ref={core}>
        <icosahedronGeometry args={[1.1, 4]} />
        <meshBasicMaterial color="#8a3dff" toneMapped={false} />
      </mesh>
    </group>
  );
}


/** Lines of code that turn into a voice waveform and back. The lit line is the one being discussed. */
export function Lines({ excite }: { excite: Excite }) {
  const COUNT = 15;
  const mesh = useRef<THREE.InstancedMesh>(null);
  const geometry = useMemo(() => new RoundedBoxGeometry(1, 0.17, 0.17, 3, 0.07), []);
  const material = useMemo(() => {
    const m = metal("#ffffff", 0.24);
    m.metalness = 0.75;
    return m;
  }, []);
  const rows = useMemo(() => {
    // Indents and lengths that read as a function body.
    const indent = [0, 1, 1, 2, 2, 3, 3, 2, 1, 1, 2, 2, 3, 1, 0];
    const length = [2.6, 1.7, 2.1, 1.5, 2, 1.3, 1.7, 0.7, 1.2, 2.3, 1.4, 1.8, 1.1, 1.6, 0.5];
    return indent.map((n, i) => ({ x: -1.6 + n * 0.36 + length[i] / 2, width: length[i] }));
  }, []);
  const tools = useMemo(
    () => ({
      m: new THREE.Matrix4(),
      c: new THREE.Color(),
      base: new THREE.Color("#93a8ff"),
      lit: new THREE.Color("#7ff4ff").multiplyScalar(2.2),
    }),
    [],
  );
  const speech = useRef(0.4);
  useAnimation((t, dt) => {
    const target = mesh.current;
    if (!target) return;
    const goal = excite.current > 0.5 || t % 9 > 4.5 ? 1 : 0;
    speech.current = dt === 0 ? goal : THREE.MathUtils.damp(speech.current, goal, 2.6, dt);
    const { m, c, base, lit } = tools;
    const cursor = (t * 2.2) % (COUNT + 3);
    rows.forEach((row, i) => {
      const k = i / (COUNT - 1);
      const envelope = Math.sin(k * Math.PI) ** 0.8;
      const wave = 0.3 + envelope * (1.5 + 1.3 * Math.sin(t * 3.1 + i * 1.7) * Math.cos(t * 1.9 + i * 0.6));
      const width = THREE.MathUtils.lerp(row.width, wave, speech.current);
      const x = THREE.MathUtils.lerp(row.x, 0, speech.current);
      m.makeScale(width, 1, 1).setPosition(x, (0.5 - k) * 4, 0);
      target.setMatrixAt(i, m);
      const near = Math.exp(-((i - cursor) ** 2) / 0.5) * (1 - speech.current) + speech.current * envelope * 0.45;
      target.setColorAt(i, c.copy(base).lerp(lit, near));
    });
    target.instanceMatrix.needsUpdate = true;
    if (target.instanceColor) target.instanceColor.needsUpdate = true;
  }, 1);
  return (
    <group rotation={[0.1, -0.5, 0.06]}>
      <instancedMesh ref={mesh} args={[geometry, material, COUNT]} frustumCulled={false} />
    </group>
  );
}

function bubble(width: number, height: number, tail: 1 | -1) {
  const w = width / 2;
  const h = height / 2;
  const r = h * 0.62;
  const s = new THREE.Shape();
  s.moveTo(-w + r, h);
  s.lineTo(w - r, h);
  s.quadraticCurveTo(w, h, w, h - r);
  s.lineTo(w, -h + r);
  if (tail === 1) {
    s.lineTo(w + 0.12, -h - 0.38);
    s.lineTo(w - r, -h);
  } else {
    s.quadraticCurveTo(w, -h, w - r, -h);
  }
  s.lineTo(-w + r, -h);
  if (tail === -1) {
    s.lineTo(-w - 0.12, -h - 0.38);
    s.lineTo(-w, -h + r);
  } else {
    s.quadraticCurveTo(-w, -h, -w, -h + r);
  }
  s.lineTo(-w, h - r);
  s.quadraticCurveTo(-w, h, -w + r, h);
  const g = new THREE.ExtrudeGeometry(s, { depth: 0.3, bevelEnabled: true, bevelSize: 0.09, bevelThickness: 0.09, bevelSegments: 5, curveSegments: 20 });
  g.translate(0, 0, -0.15);
  return g;
}

/** Two people talking. The dots in front are the reply being typed. */
export function Bubbles({ excite }: { excite: Excite }) {
  const front = useRef<THREE.Group>(null);
  const back = useRef<THREE.Group>(null);
  const dots = useRef<(THREE.Mesh | null)[]>([]);
  const { near, far, nearMetal, farMetal } = useMemo(() => {
    const nearMetal = metal("#a274f0", 0.22);
    // Flat faces can reflect nothing but the dark, so the far one carries its own colour.
    const farMetal = metal("#37c4dc", 0.34);
    farMetal.metalness = 0.55;
    farMetal.emissive.set("#0f6f8c");
    farMetal.emissiveIntensity = 0.4;
    nearMetal.emissive.set("#5a1fd0");
    nearMetal.emissiveIntensity = 0.45;
    return { near: bubble(2.9, 1.65, -1), far: bubble(2.3, 1.3, 1), nearMetal, farMetal };
  }, []);
  useAnimation((t) => {
    const lift = excite.current;
    front.current?.position.set(-0.45 - lift * 0.1, -0.6 + Math.sin(t * 0.9) * 0.08, 0.55 + lift * 0.25);
    front.current?.rotation.set(0.05, 0.38 + Math.sin(t * 0.5) * 0.12, 0.04);
    back.current?.position.set(0.7 + lift * 0.1, 1.15 + Math.sin(t * 0.9 + 1.6) * 0.09, -0.55);
    back.current?.rotation.set(-0.05, -0.32 + Math.sin(t * 0.45 + 1) * 0.12, -0.05);
    dots.current.forEach((dot, i) => {
      const hop = Math.max(0, Math.sin(t * (3.4 + lift * 1.6) - i * 0.8));
      dot?.position.set((i - 1) * 0.62, hop * 0.24 - 0.04, 0.36);
    });
  }, 0.6);
  return (
    <group>
      <group ref={back}>
        <mesh geometry={far} material={farMetal} />
      </group>
      <group ref={front}>
        <mesh geometry={near} material={nearMetal} />
        {[0, 1, 2].map((i) => (
          <mesh
            key={i}
            ref={(el) => {
              dots.current[i] = el;
            }}
          >
            <sphereGeometry args={[0.17, 24, 18]} />
            <meshBasicMaterial color="#d9fbff" toneMapped={false} />
          </mesh>
        ))}
      </group>
    </group>
  );
}
