import { useGame } from "./store";
import { usePort } from "./port";
import { flight } from "./flight";
import { playerState } from "./input";
import { PLATFORM_BY_ID } from "./layout";
import { ZONE_BY_ID, type ZoneId } from "./zones";

export function landing(id: ZoneId) {
  if (id === "plaza") return { x: 0, z: 5.6 };
  const site = ZONE_BY_ID[id],
    [x, , z] = site.position;
  const back = Math.min(site.blockRadius + 3.2, PLATFORM_BY_ID[id].r - 1.2);
  const k = 1 - back / Math.hypot(x, z);
  return { x: x * k, z: z * k };
}
export function planTrip(id: ZoneId, open: boolean) {
  const { x, z } = landing(id),
    { x: sx, z: sz, camYaw: yaw } = playerState;
  const span = Math.hypot(x - sx, z - sz);
  return {
    id,
    x,
    z,
    sx,
    sz,
    yaw,
    open,
    span,
    height: flight.height,
    duration: Math.min(4.8, 0.75 + span / 48),
    progress: 0,
    touchdown: 0,
    entrance: false,
    skipped: false,
    next: undefined as ZoneId | undefined,
    openNext: false,
    delay: 0,
  };
}
export type Trip = ReturnType<typeof planTrip>;
export function atTime(trip: Trip, t: number) {
  if (trip.entrance) return arrivalPath(t);
  const u = t * t * (3 - 2 * t);
  return {
    x: trip.sx + (trip.x - trip.sx) * u,
    z: trip.sz + (trip.z - trip.sz) * u,
    height:
      trip.height * (1 - u) +
      Math.sin(Math.PI * t) ** 2 * Math.min(23, trip.span * 0.38),
    speed: (6 * t * (1 - t) * trip.span) / trip.duration,
  };
}
export function travelToZone(id: ZoneId, open = true) {
  if (!isZoneId(id)) return;
  const game = useGame.getState();
  game.dismissIntro();
  game.openZonePanel(null);
  playerState.teleportTo = null;
  usePort.setState({
    target: null,
    gate: -1,
    launch: 0,
    result: 0,
    trip: planTrip(id, open),
  });
}
export const isZoneId = (v: string): v is ZoneId =>
  Object.hasOwn(ZONE_BY_ID, v);

// The approach follows an S-bend down the home runway. The player camera
// tracks the boots throughout, with its gameplay lens and orbit unchanged.
export function arrivalPath(t: number) {
  const u = t * t * (3 - 2 * t);
  return {
    x: 4.8 * Math.sin(2 * Math.PI * u) * (1 - u),
    z: 5.6 + 37 * (1 - u),
    height: 14 * (1 - u) ** 1.45,
    speed: (222 * t * (1 - t)) / 3.3,
  };
}
export function startArrival(next?: ZoneId, open = false) {
  const trip = planTrip("plaza", false);
  Object.assign(trip, {
    entrance: true,
    sx: 0,
    sz: 42.6,
    span: 37,
    height: 14,
    yaw: 0,
    duration: 3.3,
    next,
    openNext: open,
  });
  usePort.setState({ trip, gate: -1, target: null, launch: 0, result: 0 });
}
export function skipFlight() {
  const t = usePort.getState().trip;
  if (t) {
    t.skipped = true;
    t.progress = 1;
  }
}
