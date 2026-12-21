import { create } from "zustand";
import { persist } from "zustand/middleware";

export const worlds = ["Earth", "Mars", "Moon"] as const;
export type World = (typeof worlds)[number];
export const gravity = { Earth: 9.81, Mars: 3.71, Moon: 1.62 };
export const useFlight = create<{
  world: World;
  steer: boolean;
  invert: boolean;
  sensitivity: number;
}>()(
  persist(
    () => ({
      world: "Mars" as World,
      steer: true as boolean,
      invert: false as boolean,
      sensitivity: 1,
    }),
    { name: "redshift-controls" },
  ),
);
export function cycleGravity() {
  const { world } = useFlight.getState();
  useFlight.setState({
    world: worlds[(worlds.indexOf(world) + 1) % worlds.length],
  });
}
export const newFlight = () => ({
  height: 0,
  velocity: 0,
  charge: 1,
  held: false,
  queued: false,
  burning: false,
  holdTime: 0,
});
export const flight = newFlight();
export function thrust(held: boolean) {
  if (held && !flight.held) flight.queued = true;
  flight.held = held;
}
export function stepFlight(
  f: ReturnType<typeof newFlight>,
  world: World,
  seconds: number,
) {
  const dt = Math.min(0.05, Math.max(seconds, 0));
  if (f.queued && f.height === 0) f.velocity = 4.7;
  f.queued = false;
  f.holdTime = f.held ? f.holdTime + dt : 0;
  f.burning =
    f.held &&
    f.holdTime > 0.17 &&
    f.charge > 0 &&
    f.height < 8.9 &&
    f.height > 0;
  const used = f.burning ? Math.min(f.charge, dt * 0.63) : 0;
  f.charge -= used;
  const speed = Math.min(7, f.velocity + used * 22 - gravity[world] * dt);
  f.height = Math.max(
    0,
    Math.min(9, f.height + (f.velocity + speed) * 0.5 * dt),
  );
  f.velocity = f.height <= 0 ? 0 : f.height >= 9 ? Math.min(0, speed) : speed;
  if (f.height === 0) f.charge = Math.min(1, f.charge + 0.43 * dt);
}
