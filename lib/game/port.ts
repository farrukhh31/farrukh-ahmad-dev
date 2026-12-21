import type { ZoneId } from "./zones";
import { create } from "zustand";
import { playerState } from "./input";
import { useGame } from "./store";
import { sfx } from "./audio";
export const RACE_RADIUS = 189,
  LIMIT = 222;
export const gates = Array.from({ length: 12 }, (_, i) => {
  const a = (Math.PI * (i + 1)) / 6;
  return { x: RACE_RADIUS * Math.sin(a), z: RACE_RADIUS * Math.cos(a), a };
});
export const facilities = [23, 45, 68, 85, 132, 160, 211].flatMap((r, ring) =>
  Array.from({ length: 10 }, (_, i) => {
    const a = ((i + 0.5) * Math.PI) / 5;

    return {
      x: Math.sin(a) * r,
      z: Math.cos(a) * r,
      kind: (i + ring * 3) % 7,
      radius: 4.5,
    };
  }),
);
export const checklist = ["projects", "skills", "quest"] as const;
export function insideGate(index: number, x: number, z: number) {
  const gate = gates[index];
  return !!gate && Math.hypot(gate.x - x, gate.z - z) < 5.4;
}
export const usePort = create<{
  trip: import("./travel").Trip | null;
  target: ZoneId | null;
  precision: boolean;
  gate: number;
  start: number;
  result: number;
  best: number;
  launch: number;
  photo: boolean;
}>(() => ({
  trip: null,
  target: null,
  precision: false,
  gate: -1,
  start: 0,
  result: 0,
  best: 0,
  launch: 0,
  photo: false,
}));
export function startRace() {
  useGame.getState().dismissIntro();
  playerState.teleportTo = [0, RACE_RADIUS];
  usePort.setState({
    trip: null,
    target: null,
    precision: false,
    start: 0,
    gate: 0,
    result: 0,
    launch: 0,
  });
}
export function finishRace(ms: number) {
  const best = Math.min(ms, usePort.getState().best || Infinity);
  usePort.setState({ gate: -1, result: ms, best });
  try {
    localStorage.setItem("redshift-rocket-189", String(best));
  } catch {}
  sfx.success();
}
export function advanceRace(now: number) {
  const { gate, start } = usePort.getState();
  if (gate < 0) return;
  if (!start) {
    if (playerState.moving) usePort.setState({ start: now });
    return;
  }
  if (!insideGate(gate, playerState.x, playerState.z)) return;
  if (gate === gates.length - 1) finishRace(now - start);
  else {
    usePort.setState({ gate: gate + 1 });
    sfx.click();
  }
}
