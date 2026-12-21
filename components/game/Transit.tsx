"use client";
import { useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import * as T from "three";
import { motion } from "@/lib/game/atmosphere";
import { BRIDGES } from "@/lib/game/layout";
import { facilities } from "@/lib/game/port";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";

const turbines = facilities.filter(
  (f) => f.kind === 6 && Math.abs(Math.hypot(f.x, f.z) - 68) > 0.1,
);
function train() {
  const pieces: T.BufferGeometry[] = [];
  for (let j = 0; j < 5; j++) {
    const a = j * 0.101;
    function box(
      color: string,
      r: number,
      y: number,
      w: number,
      h: number,
      d: number,
      offset = 0,
    ) {
      const geo = new T.BoxGeometry(w, h, d).translate(offset, y, r).rotateY(a);
      const shade = new T.Color(color);
      const rgb = new Float32Array(geo.attributes.position.count * 3);
      for (let i = 0; i < rgb.length; i += 3) shade.toArray(rgb, i);
      geo.setAttribute("color", new T.BufferAttribute(rgb, 3));
      pieces.push(geo);
    }
    box("#292638", 68, 0.28, 5.8, 0.65, 1.62);
    box("#faead0", 68, 1.23, 6.46, 1.95, 2.38);
    box("#ff552b", 68, 2.22, 6.15, 0.22, 2.42);
    box("#143451", 68, 1.42, 6.49, 0.87, 2.42);
    box("#83eaff", 68, 0.86, 6.5, 0.11, 2.44);
    for (let i = -2; i <= 2; i++)
      box("#fce8bf", 68, 1.44, 0.087, 0.92, 2.46, i * 1.13);
    if (j === 4) box("#ffed98", 68, 0.95, 0.36, 0.34, 2.28, 3.23);
  }
  return mergeGeometries(pieces);
}

export default function Transit() {
  const guides = useRef<T.InstancedMesh>(null);
  const convoy = useMemo(() => train(), []);
  const rail = useRef<T.Group>(null),
    blades = useRef<T.InstancedMesh>(null);
  const elapsed = useRef(0);
  const matrix = useMemo(() => new T.Object3D(), []);
  useFrame((_, delta) => {
    if (!motion.reduced) elapsed.current += Math.min(delta, 0.05);
    const t = elapsed.current;
    if (rail.current) rail.current.rotation.y = t * 0.24;
    if (guides.current) {
      // Pair of opposite-running edge lights per road.
      BRIDGES.forEach((b, i) => {
        for (let lane = 0; lane < 2; lane++) {
          const u = ((t * 12) / b.length + i * 0.23) % 1;
          const f = lane ? u : 1 - u,
            offset = lane ? 1.9 : -1.9;
          matrix.position.set(
            b.sx + (b.ex - b.sx) * f + Math.cos(b.rotY) * offset,
            0.09,
            b.sz + (b.ez - b.sz) * f - Math.sin(b.rotY) * offset,
          );
          matrix.rotation.set(0, b.rotY, 0);
          matrix.updateMatrix();
          guides.current!.setMatrixAt(i * 2 + lane, matrix.matrix);
        }
      });
      guides.current.instanceMatrix.needsUpdate = true;
    }
    if (!blades.current) return;
    turbines.forEach(({ x, z }, i) => {
      for (let k = 0; k < 3; k++) {
        const a = t * (0.76 + i * 0.055) + (k * Math.PI * 2) / 3 + i;
        matrix.position.set(
          x - Math.sin(a) * 2.14,
          10 + Math.cos(a) * 2.14,
          z + 0.58,
        );
        matrix.rotation.set(0, 0, a);
        matrix.updateMatrix();
        blades.current!.setMatrixAt(i * 3 + k, matrix.matrix);
      }
    });
    blades.current.instanceMatrix.needsUpdate = true;
  });
  return (
    <>
      <instancedMesh
        ref={guides}
        args={[undefined, undefined, BRIDGES.length * 2]}
        frustumCulled={false}
      >
        <boxGeometry args={[0.18, 0.065, 1.83]} />
        <meshBasicMaterial color="#57ffff" toneMapped={false} />
      </instancedMesh>
      <group ref={rail} position-y={16.55}>
        <mesh geometry={convoy}>
          <meshStandardMaterial vertexColors />
        </mesh>
        <mesh geometry={convoy} rotation-y={Math.PI}>
          <meshStandardMaterial vertexColors />
        </mesh>
      </group>
      <instancedMesh
        ref={blades}
        args={[undefined, undefined, 3 * turbines.length]}
        frustumCulled={false}
      >
        <coneGeometry args={[0.37, 4.37, 5]} />
        <meshStandardMaterial color="#fff1d7" />
      </instancedMesh>
      {turbines.map(({ x, z }) => (
        <mesh
          key={x + ":" + z}
          position={[x, 10, z + 0.36]}
          rotation-x={Math.PI / 2}
        >
          <cylinderGeometry args={[0.42, 0.45, 1.37, 10]} />
          <meshStandardMaterial color="#fc5d21" />
        </mesh>
      ))}
    </>
  );
}
