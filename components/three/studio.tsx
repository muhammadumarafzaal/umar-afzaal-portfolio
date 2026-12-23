"use client";

import { Environment, Lightformer } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import * as THREE from "three";
import { useStill } from "./scene";

/** A photo-studio rig: violet and cyan softboxes that only show up as reflections. */
export function Studio() {
  return (
    <Environment resolution={256} frames={1}>
      <color attach="background" args={["#04040c"]} />
      <Lightformer form="rect" intensity={6} color="#9458ff" position={[-5, 1, 2]} scale={[3, 9, 1]} target={[0, 0, 0]} />
      <Lightformer form="rect" intensity={5} color="#37e6f5" position={[6, -2, 1]} scale={[2, 8, 1]} target={[0, 0, 0]} />
      <Lightformer form="rect" intensity={6} color="#ffffff" position={[0, 6, 2]} scale={[8, 0.7, 1]} target={[0, 0, 0]} />
      <Lightformer form="rect" intensity={2.4} color="#cfc4ff" position={[1, -5, 4]} scale={[7, 1.4, 1]} target={[0, 0, 0]} />
      <Lightformer form="ring" intensity={3} color="#8f6bff" position={[2, 2, -6]} scale={5} target={[0, 0, 0]} />
    </Environment>
  );
}

const dustVertex = /* glsl */ `
  attribute float aSeed;
  uniform float uTime;
  uniform float uSize;
  varying float vSeed;
  varying float vFade;
  void main() {
    vSeed = aSeed;
    vec3 p = position;
    p.x += sin(uTime * 0.12 + aSeed * 40.0) * 0.35;
    p.y += cos(uTime * 0.10 + aSeed * 70.0) * 0.35;
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    vFade = 0.45 + 0.55 * sin(uTime * 0.6 + aSeed * 90.0);
    gl_PointSize = uSize * (0.4 + aSeed) / -mv.z;
    gl_Position = projectionMatrix * mv;
  }
`;
const dustFragment = /* glsl */ `
  uniform vec3 uA;
  uniform vec3 uB;
  varying float vSeed;
  varying float vFade;
  void main() {
    float d = length(gl_PointCoord - 0.5);
    float a = smoothstep(0.5, 0.0, d);
    gl_FragColor = vec4(mix(uA, uB, step(0.7, vSeed)), a * a * vFade * 0.6);
    #include <colorspace_fragment>
  }
`;

/** Small deterministic generator, so scenes look the same on every visit. */
export function seeded(seed: number) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

export function Dust({ count = 260, spread = [16, 10, 8], size = 90 }: { count?: number; spread?: [number, number, number]; size?: number }) {
  const still = useStill();
  const material = useRef<THREE.ShaderMaterial>(null);
  const [sx, sy, sz] = spread;
  const geometry = useMemo(() => {
    const random = seeded(77);
    const position = new Float32Array(count * 3);
    const seeds = new Float32Array(count);
    for (let i = 0; i < count; i++) {
      position.set([(random() - 0.5) * sx, (random() - 0.5) * sy, (random() - 0.5) * sz], i * 3);
      seeds[i] = random();
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(position, 3));
    g.setAttribute("aSeed", new THREE.BufferAttribute(seeds, 1));
    return g;
  }, [count, sx, sy, sz]);
  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uSize: { value: size },
      uA: { value: new THREE.Color("#a98bff") },
      uB: { value: new THREE.Color("#37e6f5") },
    }),
    [size],
  );
  useFrame((_, dt) => {
    if (!still && material.current) material.current.uniforms.uTime.value += Math.min(dt, 0.05);
  });
  return (
    <points geometry={geometry}>
      <shaderMaterial
        ref={material}
        uniforms={uniforms}
        vertexShader={dustVertex}
        fragmentShader={dustFragment}
        transparent
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </points>
  );
}

const glowFragment = /* glsl */ `
  uniform vec3 uColor;
  uniform float uOpacity;
  varying vec2 vUv;
  void main() {
    float a = smoothstep(0.5, 0.0, length(vUv - 0.5));
    gl_FragColor = vec4(uColor, a * a * uOpacity);
    #include <colorspace_fragment>
  }
`;

/** A soft pool of light behind an object. Far cheaper than a bloom pass. */
export function Glow({ color, scale, position = [0, 0, -2], opacity = 0.5 }: { color: string; scale: number; position?: [number, number, number]; opacity?: number }) {
  const uniforms = useMemo(
    () => ({ uColor: { value: new THREE.Color(color) }, uOpacity: { value: opacity } }),
    [color, opacity],
  );
  return (
    <mesh position={position} scale={scale} renderOrder={-1} raycast={() => null}>
      <planeGeometry />
      <shaderMaterial
        uniforms={uniforms}
        vertexShader="varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }"
        fragmentShader={glowFragment}
        transparent
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </mesh>
  );
}
