"use client";
import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as T from "three";
import { motion } from "@/lib/game/atmosphere";
import { flight } from "@/lib/game/flight";
import { playerState } from "@/lib/game/input";

const count = 24;
// World-space ribbon history keeps the old track in place while the rider turns.
export default function JetWake() {
  const mesh = useRef<T.Mesh<T.BufferGeometry, T.MeshBasicMaterial>>(null);
  const history = useRef(
    Array.from({ length: count }, () => ({
      x: 0,
      y: 0,
      z: 0,
      a: 0,
      time: -100,
    })),
  );
  const geometry = useMemo(() => {
    const geometry = new T.BufferGeometry();
    const vertex = new T.BufferAttribute(
      new Float32Array(count * 4 * 3),
      3,
    ).setUsage(T.DynamicDrawUsage);
    const indices: number[] = [];
    geometry.setAttribute("position", vertex);
    for (let i = 0; i < count - 1; i++)
      for (const offset of [0, 2]) {
        const j = i * 4 + offset;
        indices.push(j, j + 1, j + 4, j + 1, j + 5, j + 4);
      }
    geometry.setIndex(indices);
    return geometry;
  }, []);
  const time = useRef(0);
  useFrame((_, dt) => {
    const m = mesh.current;
    if (!m) return;
    const points = history.current;
    const vertex = m.geometry.getAttribute("position");
    const { x, z, heading, speed, surge } = playerState;
    time.current += Math.min(dt, 0.05);
    const now = time.current;
    const prev = points[0];
    if (motion.reduced || speed < 5 || Math.hypot(prev.x - x, prev.z - z) > 5) {
      for (const p of points) p.time = -100;
      m.visible = false;
      if (motion.reduced || speed < 5) return;
    }
    if (now - prev.time >= 0.012) {
      const first = points.pop()!;
      first.x = x;
      first.z = z;
      first.a = heading;
      first.y = flight.height + 0.44;
      first.time = now;
      points.unshift(first);
    }
    const opacity = Math.min(1, (speed - 5) / 30);
    m.visible = points[1].time > 0;
    m.material.opacity = opacity * 0.68;
    m.material.color.set(
      surge ? "#ffd56e" : speed > 30 ? "#ffab65" : "#54faff",
    );
    let p = points[0];
    for (let i = 0; i < count; i++) {
      if (points[i].time >= 0) p = points[i];
      const age = Math.min(1, (now - p.time) / 0.22);
      const width = 0.092 * (1 - age) ** 1.5;
      const c = Math.cos(p.a),
        s = Math.sin(p.a);
      for (let k = 0; k < 4; k++) {
        const side =
          (k < 2 ? -1 : 1) * (0.21 + 0.48 * age) + (k % 2 ? width : -width);
        vertex.setXYZ(
          i * 4 + k,
          p.x + c * side - s * 0.35,
          p.y - age * 0.24,
          p.z - s * side - c * 0.35,
        );
      }
    }
    vertex.needsUpdate = true;
  });
  return (
    <mesh ref={mesh} geometry={geometry} frustumCulled={false} visible={false}>
      <meshBasicMaterial
        transparent
        depthWrite={false}
        side={T.DoubleSide}
        toneMapped={false}
      />
    </mesh>
  );
}
