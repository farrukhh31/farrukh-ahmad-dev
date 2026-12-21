import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { BufferAttribute, LineSegments, MathUtils } from "three";
import { phase, useSky, weather } from "./conditions";
import { skySound } from "@/lib/game/audio";
import { playerState } from "@/lib/game/input";

function Streaks({ rain, count }: { rain: boolean; count: number }) {
  const lines = useRef<LineSegments>(null);
  const attribute = useMemo(
    () => new BufferAttribute(new Float32Array(count * 6), 3),
    [count],
  );
  const colors = useMemo(() => {
    const rgba = new Float32Array(count * 8);
    for (let i = 0; i < count; i++)
      rgba.set(
        rain
          ? [1, 1, 1, 1, 1, 1, 1, 0.15]
          : [1, 0.84, 0.63, 1, 1, 0.21, 0.05, 0],
        i * 8,
      );
    return new BufferAttribute(rgba, 4);
  }, [count, rain]);
  const elapsed = useRef(0),
    last = useRef(-1);
  useFrame(({ camera }, dt) => {
    const obj = lines.current;
    if (!obj) return;
    const t = (elapsed.current += Math.min(dt, 0.08));
    const current = phase(useSky.getState().mode, t);
    if (rain)
      weather.rain = MathUtils.damp(
        weather.rain,
        current === "Rain" ? 1 : 0,
        1.3,
        Math.min(dt, 0.08),
      );
    obj.visible = rain ? weather.rain > 0.04 : current === "Meteors";
    if (!obj.visible) return;
    if (rain) obj.position.set(playerState.x, 0, playerState.z);
    else {
      obj.position.copy(camera.position);
      obj.rotation.y = playerState.camYaw;
    }
    const beat = Math.floor(t / (rain ? 3 : 7));
    if (last.current !== beat) {
      last.current = beat;
      skySound(rain);
    }
    const points = obj.geometry.getAttribute("position");
    for (let i = 0; i < count; i++) {
      const a = (t * (rain ? 1.04 : 0.29) + i * 0.618034) % 1;
      const x = rain
        ? ((i * 19.177) % 40) - 20 - a * 2
        : ((i * 25.91) % 120) - 78 + 52 * a;
      const y = rain ? 26 - 31 * a : 16 + (i % 5) * 5 - 26 * a;
      const z = rain ? ((i * 7.73) % 40) - 20 : -45 - (i % 4) * 10;
      points.setXYZ(i * 2, x, y, z);
      points.setXYZ(
        i * 2 + 1,
        x - (rain ? -0.04 : 9),
        y + (rain ? 0.55 : 4.5),
        z,
      );
    }
    points.needsUpdate = true;
  });
  return (
    <lineSegments ref={lines} frustumCulled={false}>
      <bufferGeometry>
        <primitive attach="attributes-color" object={colors} />
        <primitive attach="attributes-position" object={attribute} />
      </bufferGeometry>
      <lineBasicMaterial
        vertexColors
        transparent
        opacity={rain ? 0.45 : 0.94}
        color={rain ? "#a8dfff" : "#ffb582"}
        toneMapped={false}
        fog={rain}
        depthWrite={false}
      />
    </lineSegments>
  );
}
export default function Weather({ low }: { low: boolean }) {
  useEffect(
    () => () => {
      weather.rain = 0;
    },
    [],
  );
  return (
    <>
      <Streaks rain count={low ? 330 : 1050} />
      <Streaks rain={false} count={low ? 6 : 12} />
    </>
  );
}
