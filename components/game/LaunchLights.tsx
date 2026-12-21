"use client";
import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { InstancedMesh, Object3D, Color } from "three";
import { motion } from "@/lib/game/atmosphere";
import { checklist, usePort } from "@/lib/game/port";
import { useGame } from "@/lib/game/store";

// The three sectors on the pad reflect the actual preflight checklist.
export default function LaunchLights() {
  const lights = useRef<InstancedMesh>(null),
    vapor = useRef<InstancedMesh>(null);
  const dummy = useMemo(() => new Object3D(), []);
  const palette = useMemo(
    () => [new Color("#ff723f"), new Color("#72efff"), new Color("#ffd6a5")],
    [],
  );
  const opened = useGame((s) => s.opened);
  const time = useRef(0);
  useFrame((_, dt) => {
    if (!lights.current || !vapor.current) return;
    if (!motion.reduced) time.current += Math.min(0.06, dt);
    const t = time.current,
      start = usePort.getState().launch;
    for (let i = 0; i < 36; i++) {
      const a = (i * Math.PI) / 18,
        bright = (Math.floor(t * 6) + i) % 12 === 0;
      dummy.position.set(Math.sin(a) * 3.91, 0.105, Math.cos(a) * 3.91);
      dummy.rotation.set(0, a, 0);
      dummy.scale.set(0.43, 0.048, bright ? 0.31 : 0.105);
      dummy.updateMatrix();
      lights.current.setMatrixAt(i, dummy.matrix);
      lights.current.setColorAt(
        i,
        palette[opened[checklist[Math.floor(i / 12)]] ? 1 : bright ? 2 : 0],
      );
    }
    lights.current.instanceMatrix.needsUpdate = true;
    if (lights.current.instanceColor)
      lights.current.instanceColor.needsUpdate = true;
    const burn = start ? (performance.now() - start) / 1000 : 0;
    vapor.current.visible = !!start && burn < 5 && !motion.reduced;
    if (!vapor.current.visible) return;
    for (let i = 0; i < 46; i++) {
      const p = (i * 0.174 + burn * 0.63) % 1,
        r = 1 + p * 5,
        a = i * 2.4;
      dummy.position.set(Math.sin(a) * r, 0.25 + p * p * 1.89, Math.cos(a) * r);
      dummy.scale.setScalar(
        0.05 + Math.sin(p * Math.PI) * Math.min(1, burn, 5 - burn),
      );
      dummy.updateMatrix();
      vapor.current.setMatrixAt(i, dummy.matrix);
    }
    vapor.current.instanceMatrix.needsUpdate = true;
  });
  return (
    <>
      <instancedMesh
        ref={lights}
        args={[undefined, undefined, 36]}
        frustumCulled={false}
      >
        <boxGeometry />
        <meshBasicMaterial toneMapped={false} />
      </instancedMesh>
      <instancedMesh
        ref={vapor}
        args={[undefined, undefined, 46]}
        frustumCulled={false}
      >
        <icosahedronGeometry args={[1, 0]} />
        <meshBasicMaterial
          transparent
          opacity={0.34}
          depthWrite={false}
          color="#ffd9ba"
        />
      </instancedMesh>
    </>
  );
}
