"use client";

import { Canvas, useFrame } from "@react-three/fiber";
import { Environment, Lightformer } from "@react-three/drei";
import { useEffect, useMemo, useRef, type RefObject } from "react";
import * as THREE from "three";

type Props = {
  level: RefObject<number>;
  active: boolean;
  /** Colour of the light pool and beam. */
  beam?: string;
  accent?: string;
  className?: string;
};

function poolTexture(color: string) {
  const c = document.createElement("canvas");
  c.width = c.height = 256;
  const g = c.getContext("2d")!;
  // A stage light pool: bright centre falling off to nothing.
  const grad = g.createRadialGradient(128, 128, 0, 128, 128, 128);
  grad.addColorStop(0, color);
  grad.addColorStop(0.45, `${color}88`);
  grad.addColorStop(1, `${color}00`);
  g.fillStyle = grad;
  g.fillRect(0, 0, 256, 256);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

function Microphone({ level, accent }: { level: RefObject<number>; accent: string }) {
  const group = useRef<THREE.Group>(null);
  const head = useRef<THREE.Group>(null);
  const rings = useRef<THREE.Group>(null);
  const pointer = useRef({ x: 0, y: 0 });

  useFrame((state, dt) => {
    const g = group.current;
    if (!g) return;
    pointer.current.x += (state.pointer.x - pointer.current.x) * 0.06;
    pointer.current.y += (state.pointer.y - pointer.current.y) * 0.06;
    const t = state.clock.elapsedTime;
    const l = level.current ?? 0;
    g.rotation.y = pointer.current.x * 0.6 + Math.sin(t * 0.4) * 0.15;
    g.rotation.x = -pointer.current.y * 0.25 + 0.08;
    g.rotation.z = Math.sin(t * 0.7) * 0.04;
    if (head.current) {
      const s = 1 + l * 0.18;
      head.current.scale.setScalar(THREE.MathUtils.damp(head.current.scale.x, s, 12, dt));
    }
    if (rings.current) {
      rings.current.children.forEach((r, i) => {
        const phase = (t * 0.8 + i / 3) % 1;
        const s = 1 + phase * (1.2 + l * 2.5);
        r.scale.setScalar(s);
        const m = (r as THREE.Mesh).material as THREE.MeshBasicMaterial;
        m.opacity = (1 - phase) * (0.12 + l * 0.8);
      });
    }
  });

  return (
    <group ref={group} position={[0, -0.15, 0]}>
      <group ref={head} position={[0, 0.85, 0]}>
        {/* capsule head */}
        <mesh scale={[1, 1.18, 1]}>
          <sphereGeometry args={[0.55, 48, 48]} />
          <meshStandardMaterial color="#d8d4cc" metalness={0.95} roughness={0.28} />
        </mesh>
        {/* grille */}
        <mesh scale={[1.02, 1.2, 1.02]}>
          <sphereGeometry args={[0.55, 22, 16]} />
          <meshStandardMaterial color="#2b2522" wireframe metalness={0.6} roughness={0.5} />
        </mesh>
        {/* band */}
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.565, 0.05, 16, 64]} />
          <meshStandardMaterial color={accent} metalness={0.3} roughness={0.35} />
        </mesh>
        <group ref={rings}>
          {[0, 1, 2].map((i) => (
            <mesh key={i} rotation={[Math.PI / 2, 0, 0]}>
              <torusGeometry args={[0.75, 0.012, 8, 96]} />
              <meshBasicMaterial color={accent} transparent opacity={0} depthWrite={false} />
            </mesh>
          ))}
        </group>
      </group>
      {/* neck and handle */}
      <mesh position={[0, 0.12, 0]}>
        <cylinderGeometry args={[0.2, 0.14, 0.5, 32]} />
        <meshStandardMaterial color="#1b1714" metalness={0.5} roughness={0.35} />
      </mesh>
      <mesh position={[0, -0.6, 0]}>
        <cylinderGeometry args={[0.15, 0.11, 1.05, 32]} />
        <meshStandardMaterial color="#1b1714" metalness={0.55} roughness={0.32} />
      </mesh>
      <mesh position={[0, -0.25, 0]}>
        <cylinderGeometry args={[0.152, 0.152, 0.08, 32]} />
        <meshStandardMaterial color={accent} metalness={0.2} roughness={0.4} />
      </mesh>
      {/* stand */}
      <mesh position={[0, -1.6, 0]}>
        <cylinderGeometry args={[0.035, 0.035, 1.1, 16]} />
        <meshStandardMaterial color="#3a3330" metalness={0.8} roughness={0.3} />
      </mesh>
      <mesh position={[0, -2.15, 0]}>
        <cylinderGeometry args={[0.55, 0.6, 0.06, 48]} />
        <meshStandardMaterial color="#1b1714" metalness={0.7} roughness={0.35} />
      </mesh>
    </group>
  );
}

function Beam({ level, color }: { level: RefObject<number>; color: string }) {
  const cone = useRef<THREE.Mesh>(null);
  const pool = useRef<THREE.Mesh>(null);
  const light = useRef<THREE.SpotLight>(null);
  const tex = useMemo(() => poolTexture(color), [color]);
  useFrame(() => {
    const l = level.current ?? 0;
    if (cone.current) (cone.current.material as THREE.MeshBasicMaterial).opacity = 0.07 + l * 0.3;
    if (pool.current) {
      (pool.current.material as THREE.MeshBasicMaterial).opacity = 0.55 + l * 0.45;
      pool.current.scale.setScalar(1 + l * 0.35);
    }
    if (light.current) light.current.intensity = 30 + l * 160;
  });
  return (
    <>
      <spotLight ref={light} position={[0, 5, 1.5]} angle={0.45} penumbra={0.6} intensity={30} color={color} distance={14} decay={1.2} />
      <mesh ref={cone} position={[0, 1.6, 0]}>
        <coneGeometry args={[1.7, 5.2, 64, 1, true]} />
        <meshBasicMaterial color={color} transparent opacity={0.08} side={THREE.DoubleSide} depthWrite={false} blending={THREE.AdditiveBlending} />
      </mesh>
      <mesh ref={pool} rotation={[-Math.PI / 2, 0, 0]} position={[0, -2.36, 0]}>
        <planeGeometry args={[4.6, 4.6]} />
        <meshBasicMaterial map={tex} transparent depthWrite={false} />
      </mesh>
    </>
  );
}

export default function MicScene({ level, active, beam = "#fff1c1", accent = "#e3242b", className }: Props) {
  // R3F sizes the canvas from a ResizeObserver; when the chunk loads after layout has settled,
  // that first measurement can be missed. One synthetic resize makes it measure reliably.
  useEffect(() => {
    const timers = [60, 400, 1200, 2400].map((ms) => setTimeout(() => window.dispatchEvent(new Event("resize")), ms));
    return () => timers.forEach(clearTimeout);
  }, []);
  return (
    <div className={className}>
      <Canvas
        frameloop={active ? "always" : "never"}
        dpr={[1, 1.75]}
        camera={{ position: [0, 0.2, 6.4], fov: 34 }}
        gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
        aria-hidden
      >
        <ambientLight intensity={0.6} />
        <directionalLight position={[3, 4, 5]} intensity={1.4} />
        <Environment resolution={128}>
          <Lightformer form="rect" intensity={3} position={[0, 4, 2]} scale={[6, 1, 1]} color="#ffffff" />
          <Lightformer form="rect" intensity={2} position={[-4, 0, 1]} scale={[1, 4, 1]} color={beam} />
          <Lightformer form="rect" intensity={1.5} position={[4, 1, -1]} scale={[1, 4, 1]} color={accent} />
        </Environment>
        <Beam level={level} color={beam} />
        <Microphone level={level} accent={accent} />
      </Canvas>
    </div>
  );
}
