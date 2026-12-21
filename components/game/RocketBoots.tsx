"use client";
import { useFrame } from "@react-three/fiber";
import { useRef, useMemo } from "react";
import * as T from "three";
import { playerState } from "@/lib/game/input";
import { flight } from "@/lib/game/flight";
import { motion } from "@/lib/game/atmosphere";

function Thruster({ side, model }: { side: number; model: T.Object3D }) {
  const boot = useRef<T.Group>(null);
  const foot = useMemo(
    () => model.getObjectByName(side === 1 ? "footL" : "footR"),
    [model, side],
  );
  const rest = useMemo(() => {
    const inv = new T.Matrix4(),
      bind = new T.Matrix4();
    if (foot) {
      model.updateWorldMatrix(true, true);
      inv.copy(foot.matrixWorld).invert();
      bind.makeTranslation(side * 0.21, 0, 0);
      bind.premultiply(model.matrixWorld).premultiply(inv);
    }
    return { bind, relative: new T.Matrix4() };
  }, [model, foot, side]);

  const exhaust = useRef<T.Group>(null);
  const outer = useRef<T.MeshBasicMaterial>(null);
  useFrame(({ clock }) => {
    const mount = boot.current;
    if (mount?.parent && foot) {
      foot.updateWorldMatrix(true, false);
      const transform = rest.relative
        .copy(mount.parent.matrixWorld)
        .invert()
        .multiply(foot.matrixWorld)
        .multiply(rest.bind);
      transform.decompose(mount.position, mount.quaternion, mount.scale);
    }
    const jet = exhaust.current;
    if (!jet || !outer.current) return;
    const speed = Math.min(1, playerState.speed / 43);
    const flicker = motion.reduced
      ? 1
      : 1 + 0.045 * Math.sin(clock.elapsedTime * 39 + side);
    const lift = flight.burning;
    jet.rotation.x = (lift ? 0.74 : 1.22) * Math.min(1, speed * 2);
    jet.scale.y = (lift ? 2.55 + speed : 0.42 + speed * 3.2) * flicker;
    outer.current.color.set(
      playerState.surge ? "#ffe545" : speed > 0.7 ? "#ff682d" : "#00c9ff",
    );
  });
  return (
    <group ref={boot} position={[0.21 * side, 0, 0]}>
      <mesh position={[0, 0.015, 0.068]}>
        <boxGeometry args={[0.37, 0.116, 0.61]} />
        <meshStandardMaterial color="#172033" metalness={0.45} />
      </mesh>
      <mesh position={[0, -0.045, 0.068]}>
        <boxGeometry args={[0.375, 0.038, 0.615]} />
        <meshBasicMaterial color="#68faff" toneMapped={false} />
      </mesh>
      <mesh position={[0, 0.11, -0.174]} rotation-x={0.44}>
        <cylinderGeometry args={[0.125, 0.17, 0.34, 10]} />
        <meshStandardMaterial color="#f66323" />
      </mesh>
      <mesh position={[0, -0.055, -0.093]}>
        <cylinderGeometry args={[0.126, 0.162, 0.14, 10]} />
        <meshStandardMaterial color="#34394a" />
      </mesh>
      <group ref={exhaust} position={[0, -0.119, -0.093]}>
        <mesh position-y={-0.5} rotation-x={Math.PI}>
          <coneGeometry args={[0.155, 1, 12]} />
          <meshBasicMaterial
            ref={outer}
            color="#00c9ff"
            transparent
            opacity={0.78}
            depthWrite={false}
            toneMapped={false}
          />
        </mesh>
        <mesh position-y={-0.34} rotation-x={Math.PI} renderOrder={1}>
          <coneGeometry args={[0.092, 0.68, 9]} />
          <meshBasicMaterial
            transparent
            color="#fff9db"
            opacity={0.96}
            depthWrite={false}
            toneMapped={false}
          />
        </mesh>
      </group>
    </group>
  );
}
export default function RocketBoots({ model }: { model: T.Object3D }) {
  return (
    <>
      <Thruster model={model} side={-1} />
      <Thruster model={model} side={1} />
      <pointLight
        color="#39dcff"
        intensity={3}
        distance={2.7}
        position={[0, -0.15, -0.2]}
      />
    </>
  );
}
