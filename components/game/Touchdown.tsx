"use client";
import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as T from "three";
import { motion } from "@/lib/game/atmosphere";
import { type ZoneId, ZONE_BY_ID } from "@/lib/game/zones";
import { sfx } from "@/lib/game/audio";
import { playerState } from "@/lib/game/input";

export const impact = { time: 2, id: "plaza" as ZoneId, x: 0, z: 0 };
export function touchdown(id: ZoneId) {
  if (motion.reduced) return;
  Object.assign(impact, { time: 0, id, x: playerState.x, z: playerState.z });
  sfx.dock();
}
export default function Touchdown() {
  const root = useRef<T.Group>(null),
    ring = useRef<T.Mesh>(null),
    sparks = useRef<T.InstancedMesh>(null),
    mat = useRef<T.MeshBasicMaterial>(null);
  const mark = useRef(new T.Object3D());
  useFrame((_, dt) => {
    const g = root.current;
    if (!g || !ring.current || !sparks.current || !mat.current) return;
    const t = impact.time;
    g.visible = !motion.reduced && t < 1;
    if (!g.visible) return;
    g.position.set(impact.x, 0.19, impact.z);
    const radius = 0.32 + 4.6 * (1 - (1 - t) ** 3);
    ring.current.scale.setScalar(radius);
    mat.current.color.set(ZONE_BY_ID[impact.id].color).multiplyScalar(1.8);
    mat.current.opacity = 0.95 * (1 - t) ** 1.4;
    const m = mark.current;
    for (let i = 0; i < 44; i++) {
      const a = i * 2.39996,
        r = (0.24 + radius) * (0.44 + (i % 8) * 0.095);
      m.position.set(
        r * Math.sin(a),
        0.08 + 4 * t * (1 - t) * (0.35 + (i % 5) * 0.27),
        r * Math.cos(a),
      );
      m.rotation.set(-0.45 + t * 1.7, a, 0, "YXZ");
      m.scale.set(0.046, 0.046, 0.38 * (1 - t) + 0.03);
      m.updateMatrix();
      sparks.current.setMatrixAt(i, m.matrix);
    }
    sparks.current.instanceMatrix.needsUpdate = true;
    impact.time += Math.min(dt, 0.1);
  });
  return (
    <group ref={root} visible={false}>
      <mesh ref={ring} rotation-x={-Math.PI / 2}>
        <ringGeometry args={[0.97, 1, 72]} />
        <meshBasicMaterial
          ref={mat}
          transparent
          depthWrite={false}
          toneMapped={false}
          side={T.DoubleSide}
        />
      </mesh>
      <instancedMesh
        ref={sparks}
        args={[undefined, undefined, 44]}
        frustumCulled={false}
      >
        <boxGeometry />
        <meshBasicMaterial color="#ffdda5" toneMapped={false} />
      </instancedMesh>
    </group>
  );
}
