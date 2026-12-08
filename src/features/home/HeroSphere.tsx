"use client";

import { Canvas, useFrame } from "@react-three/fiber";
import { useEffect, useMemo, useRef, useState, type RefObject } from "react";
import type { BufferGeometry, Group, PointsMaterial } from "three";

const easeOut = (x: number) => 1 - Math.pow(1 - x, 4);
const easeInOut = (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);

type Shared = { t0: number; nx: number; ny: number };

function Particles({ count, mobile, shared }: { count: number; mobile: boolean; shared: Shared }) {
  const geo = useRef<BufferGeometry>(null);
  const grp = useRef<Group>(null);
  const mat = useRef<PointsMaterial>(null);
  const motion = useRef({ spin: 0, sx: 0, sy: 0 });

  // Golden-spiral sphere targets plus a random burst direction per point; ~14% accent.
  const { pos, col, tgt, dir, ph } = useMemo(() => {
    const pos = new Float32Array(count * 3);
    const col = new Float32Array(count * 3);
    const tgt = new Float32Array(count * 3);
    const dir = new Float32Array(count * 3);
    const ph = new Float32Array(count);
    const ga = Math.PI * (3 - Math.sqrt(5));
    for (let i = 0; i < count; i++) {
      const k = i * 3;
      const y = 1 - (i / (count - 1)) * 2;
      const rad = Math.sqrt(1 - y * y);
      const th = ga * i;
      const R = 2 * (0.9 + Math.random() * 0.2);
      tgt[k] = Math.cos(th) * rad * R;
      tgt[k + 1] = y * R;
      tgt[k + 2] = Math.sin(th) * rad * R;
      const u = Math.random() * 2 - 1;
      const a = Math.random() * Math.PI * 2;
      const s = Math.sqrt(1 - u * u);
      const d = 3 + Math.random() * 7;
      dir[k] = s * Math.cos(a) * d;
      dir[k + 1] = u * d;
      dir[k + 2] = s * Math.sin(a) * d;
      ph[i] = Math.random() * 6.28;
      const accent = Math.random() < 0.14;
      col[k] = accent ? 0.894 : 0.96;
      col[k + 1] = accent ? 0.357 : 0.945;
      col[k + 2] = accent ? 0.271 : 0.914;
    }
    return { pos, col, tgt, dir, ph };
  }, [count]);

  useFrame(({ gl }) => {
    const g = geo.current;
    const group = grp.current;
    if (!g || !group || !mat.current) return;
    const t = (performance.now() - shared.t0) / 1000;
    for (let i = 0; i < count; i++) {
      const k = i * 3;
      if (t < 1.1) {
        const e = easeOut(Math.min(1, t / 1.1));
        pos[k] = dir[k] * e;
        pos[k + 1] = dir[k + 1] * e;
        pos[k + 2] = dir[k + 2] * e;
      } else {
        const e = easeInOut(Math.min(1, Math.max(0, (t - 1.25) / 2.2)));
        const b = 1 + 0.03 * Math.sin(t * 1.4 + ph[i]);
        for (let j = 0; j < 3; j++) pos[k + j] = dir[k + j] + (tgt[k + j] * b - dir[k + j]) * e;
      }
    }
    g.attributes.position.needsUpdate = true;
    const m = motion.current;
    m.spin += 0.0022;
    m.sx += (shared.nx - m.sx) * 0.05;
    m.sy += (shared.ny - m.sy) * 0.05;
    group.rotation.y = m.spin + m.sx * 0.6;
    group.rotation.x = m.sy * 0.35;
    // Grow and fade as the hero scrolls away.
    const rect = gl.domElement.getBoundingClientRect();
    const out = Math.max(0, -rect.top / rect.height);
    group.scale.setScalar(1 + out * 0.8);
    mat.current.opacity = 1 - out * 0.9;
  });

  return (
    <group ref={grp} position={[mobile ? 0 : 2.1, mobile ? 1.3 : 0.35, 0]}>
      <points>
        <bufferGeometry ref={geo}>
          <bufferAttribute attach="attributes-position" args={[pos, 3]} />
          <bufferAttribute attach="attributes-color" args={[col, 3]} />
        </bufferGeometry>
        <pointsMaterial
          ref={mat}
          size={mobile ? 0.05 : 0.038}
          vertexColors
          transparent
          depthWrite={false}
          sizeAttenuation
        />
      </points>
    </group>
  );
}

/** Three.js particle sphere: bursts in, forms a sphere, follows the pointer; a click rebuilds it. */
export default function HeroSphere({ onFail }: { onFail: () => void }) {
  const wrap: RefObject<HTMLDivElement | null> = useRef(null);
  const shared = useRef<Shared>({ t0: performance.now(), nx: 0, ny: 0 }).current;
  const [visible, setVisible] = useState(true);
  const [mobile, setMobile] = useState(() => window.innerWidth < 768);

  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      shared.nx = (e.clientX / window.innerWidth) * 2 - 1;
      shared.ny = (e.clientY / window.innerHeight) * 2 - 1;
    };
    const onResize = () => setMobile(window.innerWidth < 768);
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting));
    if (wrap.current) io.observe(wrap.current);
    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("resize", onResize);
    return () => {
      io.disconnect();
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("resize", onResize);
    };
  }, [shared]);

  return (
    <div
      ref={wrap}
      aria-hidden="true"
      className="absolute inset-0 cursor-pointer"
      onClick={() => {
        if (!String(window.getSelection() ?? "")) shared.t0 = performance.now();
      }}
    >
      <Canvas
        frameloop={visible ? "always" : "never"}
        dpr={[1, 2]}
        camera={{ fov: 45, position: [0, 0, 7.5], near: 0.1, far: 100 }}
        gl={{ alpha: true, antialias: false }}
        onCreated={({ gl }) =>
          gl.domElement.addEventListener("webglcontextlost", (e) => {
            e.preventDefault();
            onFail();
          })
        }
      >
        <Particles
          key={String(mobile)}
          count={mobile ? 1200 : 2800}
          mobile={mobile}
          shared={shared}
        />
      </Canvas>
    </div>
  );
}
