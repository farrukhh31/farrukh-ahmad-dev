"use client";
import { useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import {
  BoxGeometry,
  BufferAttribute,
  Color,
  InstancedMesh,
  Object3D,
} from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { motion } from "@/lib/game/atmosphere";
import { PLATFORMS } from "@/lib/game/layout";

// One instanced draw for all inspection drones, with twin outboard thrusters.
function hull() {
  const parts: BoxGeometry[] = [];
  function block(
    hex: string,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
  ) {
    const g = new BoxGeometry(w, h, d).translate(x, y, z);
    const rgb = new Color(hex),
      buf = new Float32Array(g.attributes.position.count * 3);
    for (let i = 0; i < buf.length; i += 3) rgb.toArray(buf, i);
    g.setAttribute("color", new BufferAttribute(buf, 3));
    parts.push(g);
  }
  block("#fff2d4", 0, 0, 0, 1.12, 0.48, 1.25);
  block("#172943", 0, 0.02, 0.6, 1.15, 0.33, 0.31);
  block("#88efff", 0, 0.05, 0.766, 0.81, 0.11, 0.02);
  block("#e76332", 0, -0.28, 0, 0.75, 0.19, 0.89);
  for (const k of [-1, 1]) {
    block("#172132", k * 0.79, 0, 0, 0.61, 0.14, 0.51);
    block("#ff753e", k * 1.08, 0, 0, 0.41, 0.36, 1.42);
    block("#222939", k * 1.08, -0.18, -0.02, 0.46, 0.17, 1.07);
    block("#97f4ff", k * 1.08, -0.32, -0.14, 0.28, 0.16, 0.66);
    block("#fff2d4", k * 1.08, 0.1, 0.46, 0.43, 0.21, 0.18);
  }
  return mergeGeometries(parts);
}
export default function Patrol() {
  const drones = useRef<InstancedMesh>(null),
    time = useRef(0);
  const geo = useMemo(() => hull(), []),
    pose = useMemo(() => new Object3D(), []);
  useFrame((_, dt) => {
    const mesh = drones.current;
    if (!mesh) return;
    if (!motion.reduced) time.current += Math.min(dt, 0.08);
    const t = time.current;
    PLATFORMS.forEach((p, i) => {
      const a = t * 0.23 + i * 2.43,
        r = p.r + 3.6;
      pose.position.set(
        p.x + r * Math.sin(a),
        7.7 + Math.sin(a * 3) * 0.8,
        p.z + r * Math.cos(a),
      );
      pose.rotation.set(0.08, a + Math.PI / 2, -0.16, "YXZ");
      pose.scale.setScalar(0.68);
      pose.updateMatrix();
      mesh.setMatrixAt(i, pose.matrix);
    });
    mesh.instanceMatrix.needsUpdate = true;
  });
  return (
    <instancedMesh
      args={[geo, undefined, PLATFORMS.length]}
      ref={drones}
      frustumCulled={false}
    >
      <meshStandardMaterial vertexColors roughness={0.58} />
    </instancedMesh>
  );
}
