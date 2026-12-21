import { PerspectiveCamera } from "three";
import { ZONE_BY_ID, type ZoneId } from "@/lib/game/zones";
import { motion } from "@/lib/game/atmosphere";

export const viewer = {
  id: null as ZoneId | null,
  skill: "",
  milestone: -1,
  angle: 0,
  pitch: 0.33,
  spin: false,
  until: 0,
  width: 0,
  height: 0,
  x: 0,
  y: 0,
};
// Position the existing world inside the transparent pane. No second WebGL
// context or controls acting on the player's orbit.
export function frameStation(
  camera: PerspectiveCamera,
  w: number,
  h: number,
  dt: number,
) {
  const v = viewer;
  if (!v.id || !v.width || !v.height) return false;
  const [x, , z] = ZONE_BY_ID[v.id].position;
  if (v.spin && !motion.reduced) v.angle += Math.min(0.1, dt) * 0.34;
  const yaw = (v.id === "plaza" ? 0 : Math.atan2(-x, -z)) + v.angle;
  const tall = ["about", "comms", "plaza"].includes(v.id);
  const center = tall ? 4 : 2.42;
  const radius = 21;
  const d = radius * Math.cos(v.pitch);
  camera.position.set(
    x + Math.sin(yaw) * d,
    center + Math.sin(v.pitch) * radius,
    z + Math.cos(yaw) * d,
  );
  camera.lookAt(x, center, z);
  const scale = Math.min(v.width / 13.8, v.height / (tall ? 16.5 : 13.8));
  const e = camera.projectionMatrix.elements;
  e[0] = (2 * scale * radius) / w;
  e[5] = (2 * scale * radius) / h;
  e[8] = 1 - (2 * v.x) / w;
  e[9] = (2 * v.y) / h - 1;
  camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();
  return true;
}

// The experience panel and the scene are rendered by separate React roots.
export function selectMilestone(index: number, count: number) {
  viewer.milestone = 1 - index / Math.max(1, count - 1);
  return () => { viewer.milestone = -1; };
}
