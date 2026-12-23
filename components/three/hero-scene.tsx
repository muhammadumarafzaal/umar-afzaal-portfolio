"use client";

import { useFrame, useThree } from "@react-three/fiber";
import { useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { pointer, Scene, useStill } from "./scene";
import { Dust, Glow, Studio } from "./studio";

const BLADES = 168;
const RADIUS = 2.25;

/**
 * The loop: polished blades arranged as a three-half-twist Möbius strip, with
 * pulses of light running round it. It stands for the retrieve, check, retry
 * cycle that Umar's agents share.
 */
function Loop() {
  const still = useStill();
  const mesh = useRef<THREE.InstancedMesh>(null);
  const time = useRef(3.2);

  const { geometry, material, uniforms } = useMemo(() => {
    const g = new RoundedBoxGeometry(1.75, 0.052, 0.2, 3, 0.024);
    const along = new Float32Array(BLADES).map((_, i) => i / BLADES);
    g.setAttribute("aAlong", new THREE.InstancedBufferAttribute(along, 1));
    const u = { uTime: { value: 0 } };
    const m = new THREE.MeshPhysicalMaterial({
      color: "#b7aef0",
      metalness: 1,
      roughness: 0.16,
      iridescence: 0.7,
      iridescenceIOR: 1.6,
      envMapIntensity: 1.25,
    });
    m.onBeforeCompile = (shader) => {
      shader.uniforms.uTime = u.uTime;
      shader.vertexShader = shader.vertexShader
        .replace("#include <common>", "#include <common>\nattribute float aAlong;\nvarying float vAlong;")
        .replace("#include <begin_vertex>", "#include <begin_vertex>\nvAlong = aAlong;");
      shader.fragmentShader = shader.fragmentShader
        .replace("#include <common>", "#include <common>\nuniform float uTime;\nvarying float vAlong;")
        .replace(
          "#include <emissivemap_fragment>",
          /* glsl */ `#include <emissivemap_fragment>
          float headA = fract(uTime * 0.11 - vAlong);
          float headB = fract(uTime * 0.11 - vAlong + 0.5);
          totalEmissiveRadiance += vec3(0.05, 0.8, 0.95) * pow(1.0 - headA, 16.0) * 1.5;
          totalEmissiveRadiance += vec3(0.42, 0.12, 1.0) * pow(1.0 - headB, 14.0) * 1.9;`,
        );
    };
    return { geometry: g, material: m, uniforms: u };
  }, []);

  const place = useMemo(() => {
    const matrix = new THREE.Matrix4();
    const radial = new THREE.Vector3();
    const tangent = new THREE.Vector3();
    const long = new THREE.Vector3();
    const flat = new THREE.Vector3();
    return (target: THREE.InstancedMesh, t: number) => {
      for (let i = 0; i < BLADES; i++) {
        const a = (i / BLADES) * Math.PI * 2;
        radial.set(Math.cos(a), Math.sin(a), 0);
        tangent.set(-Math.sin(a), Math.cos(a), 0);
        const twist = a * 1.5 + t * 0.22;
        long.copy(radial).multiplyScalar(Math.cos(twist)).setZ(Math.sin(twist));
        flat.crossVectors(long, tangent);
        matrix.makeBasis(long, tangent, flat);
        const r = RADIUS + Math.sin(a * 2 + t * 0.5) * 0.07;
        matrix.setPosition(radial.x * r, radial.y * r, 0);
        target.setMatrixAt(i, matrix);
      }
      target.instanceMatrix.needsUpdate = true;
    };
  }, []);

  useLayoutEffect(() => {
    if (mesh.current) place(mesh.current, time.current);
    uniforms.uTime.value = time.current;
  }, [place, uniforms]);

  useFrame((_, dt) => {
    if (still || !mesh.current) return;
    time.current += Math.min(dt, 0.05);
    uniforms.uTime.value = time.current;
    place(mesh.current, time.current);
  });

  return <instancedMesh ref={mesh} args={[geometry, material, BLADES]} frustumCulled={false} />;
}

function Rig() {
  const still = useStill();
  const lean = useRef<THREE.Group>(null);
  const spin = useRef<THREE.Group>(null);
  const { width, height } = useThree((s) => s.viewport);
  const stacked = width / height < 1;
  const camera = useThree((s) => s.camera);
  const age = useRef(0);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    if (!lean.current || !spin.current || still) return;
    age.current += dt;
    // The camera drifts in on load, then falls back as the visitor scrolls away.
    const arrive = 1 - Math.pow(1 - Math.min(age.current / 2.6, 1), 4);
    const left = Math.min(window.scrollY / window.innerHeight, 1);
    camera.position.z = 14.5 - arrive * 4.5 + left * 3;
    camera.position.x = THREE.MathUtils.damp(camera.position.x, pointer.x * 0.45, 2.5, dt);
    camera.position.y = THREE.MathUtils.damp(camera.position.y, pointer.y * 0.3 - left * 1.6, 2.5, dt);
    camera.lookAt(0, 0, 0);
    lean.current.rotation.x = THREE.MathUtils.damp(lean.current.rotation.x, -0.5 - pointer.y * 0.22, 3, dt);
    lean.current.rotation.y = THREE.MathUtils.damp(lean.current.rotation.y, -0.45 + pointer.x * 0.35, 3, dt);
    lean.current.position.y = (stacked ? height * 0.265 : 0.15) + Math.sin(age.current * 0.7) * 0.1;
    spin.current.rotation.z += dt * 0.09;
  });

  // Measured at the resting distance, so the opening move doesn't resize the loop.
  const scale = stacked ? Math.min(width / 7.6, height / 15.5) : Math.min(1.05, width / 13);
  return (
    <group position={[stacked ? 0 : width * 0.25, stacked ? height * 0.265 : 0.15, 0]} ref={lean} rotation={[-0.5, -0.45, 0]} scale={scale}>
      <group ref={spin}>
        <Loop />
      </group>
    </group>
  );
}

export default function HeroScene({ fallback }: { fallback: React.ReactNode }) {
  return (
    <Scene className="absolute inset-0" fallback={fallback}>
      <Studio />
      <Glow color="#5a24d6" scale={13} position={[2.6, 0, -4]} opacity={0.32} />
      <Rig />
      <Dust />
    </Scene>
  );
}
