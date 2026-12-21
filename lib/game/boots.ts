import { BRIDGES, isWalkable } from "./layout";
import { ZONES } from "./zones";
import { LIMIT } from "./port";

// The same strips drive the roadway markings and their physical trigger.
export const strips = BRIDGES.flatMap((b) =>
  (b.a.id === "plaza" ? [0.25, 0.7] : [0.5]).map((t) => ({
    x: b.sx + (b.ex - b.sx) * t,
    z: b.sz + (b.ez - b.sz) * t,
    a: b.rotY,
  })),
);
export const makeDrive = () => ({ vx: 0, vz: 0, surge: 0, onStrip: false });
type Point = { x: number; z: number };
type Mode = {
  touch: boolean;
  boost: boolean;
  precision: boolean;
  race: boolean;
};
export function glide(
  p: Point,
  d: ReturnType<typeof makeDrive>,
  move: Point,
  mode: Mode,
  seconds: number,
) {
  const dt = Math.min(0.05, Math.max(0, seconds));
  if (!dt) return 0;
  const input = Math.hypot(move.x, move.z);
  const accelerating = input > 0.05;
  const strip = strips.some(
    (s) => (p.x - s.x) ** 2 + (p.z - s.z) ** 2 < 2.5 ** 2,
  );
  d.surge = Math.max(0, d.surge - dt);
  if (strip && !d.onStrip && accelerating && !mode.precision && !mode.race)
    d.surge = 0.85;
  d.onStrip = strip;
  const approach =
    !mode.race &&
    ZONES.some(
      (z) =>
        Math.hypot(p.x - z.position[0], p.z - z.position[2]) <
        z.triggerRadius + 5,
    );
  if (approach || !accelerating || mode.precision || mode.race) d.surge = 0;
  const speed = mode.race
    ? mode.boost
      ? 57
      : 39
    : mode.precision
      ? 7
      : approach
        ? mode.boost
          ? 17
          : 9
        : d.surge
          ? 54
          : mode.boost
            ? 44
            : mode.touch
              ? 19
              : 25;
  const reverse = d.vx * move.x + d.vz * move.z < 0;
  const k =
    1 -
    Math.exp(-dt * (!accelerating ? 27 : reverse ? 23 : approach ? 16 : 12));
  const gain = accelerating ? speed / Math.max(1, input) : 0;
  d.vx += (move.x * gain - d.vx) * k;
  d.vz += (move.z * gain - d.vz) * k;
  if (!accelerating && Math.hypot(d.vx, d.vz) < 0.22) d.vx = d.vz = 0;
  const ox = p.x,
    oz = p.z;
  const n = Math.max(1, Math.ceil((Math.hypot(d.vx, d.vz) * dt) / 0.45));
  for (let i = 0; i < n; i++) {
    let x = p.x + (d.vx * dt) / n,
      z = p.z + (d.vz * dt) / n;
    for (const site of ZONES) {
      const dx = x - site.position[0],
        dz = z - site.position[2],
        min = site.blockRadius + 0.6;
      if (dx * dx + dz * dz < min * min) {
        const r = Math.hypot(dx, dz) || 1;
        x = site.position[0] + (dx / r) * min;
        z = site.position[2] + (dz / r) * min;
      }
    }
    const r = Math.hypot(x, z);
    if (r > LIMIT) {
      x *= (LIMIT - 0.001) / r;
      z *= (LIMIT - 0.001) / r;
    }
    if (isWalkable(x, z)) {
      p.x = x;
      p.z = z;
    } else if (isWalkable(x, p.z)) p.x = x;
    else if (isWalkable(p.x, z)) p.z = z;
  }
  d.vx = (p.x - ox) / dt;
  d.vz = (p.z - oz) / dt;
  return Math.hypot(d.vx, d.vz);
}
