import { describe, it, expect } from "vitest";
import {
  gates,
  facilities,
  insideGate,
  LIMIT,
  RACE_RADIUS,
} from "@/lib/game/port";
import { isWalkable } from "@/lib/game/layout";
describe("Redshift perimeter", () => {
  it("has a complete walkable circuit and a solid exterior boundary", () => {
    for (let i = 0; i < 360; i++) {
      const a = (i * Math.PI) / 180;
      for (const r of [RACE_RADIUS - 5, RACE_RADIUS, RACE_RADIUS + 5])
        expect(isWalkable(Math.sin(a) * r, Math.cos(a) * r)).toBe(true);
      expect(
        isWalkable(Math.sin(a) * (LIMIT + 1), Math.cos(a) * (LIMIT + 1)),
      ).toBe(false);
    }
  });
  it("blocks service installations", () => {
    for (const p of facilities) expect(isWalkable(p.x, p.z)).toBe(false);
  });
  it("only counts the current gate", () => {
    expect(gates).toHaveLength(12);
    gates.forEach((g, i) => {
      expect(insideGate(i, g.x, g.z)).toBe(true);
      expect(insideGate((i + 1) % 12, g.x, g.z)).toBe(false);
    });
  });
});

import { advanceRace, usePort } from "@/lib/game/port";
import { playerState } from "@/lib/game/input";
import { travelToZone } from "@/lib/game/travel";

describe("Timed laps", () => {
  it("waits for movement, skips out-of-order triggers, and records the fastest complete run", () => {
    const before = { ...playerState };
    const initial = usePort.getState();
    try {
      usePort.setState({ gate: 0, start: 0, result: 0, best: 0 });
      playerState.moving = false;
      advanceRace(500);
      expect(usePort.getState().start).toBe(0);
      playerState.moving = true;
      advanceRace(1000);
      Object.assign(playerState, { x: gates[2].x, z: gates[2].z });
      advanceRace(1800);
      expect(usePort.getState().gate).toBe(0);
      gates.forEach(({ x, z }, i) => {
        Object.assign(playerState, { x, z });
        advanceRace(3000 + i * 2000);
      });
      expect(usePort.getState()).toMatchObject({
        gate: -1,
        best: 24000,
        result: 24000,
      });
      usePort.setState({ gate: 11, start: 1000 });
      advanceRace(29000);
      expect(usePort.getState()).toMatchObject({ best: 24000, result: 28000 });
    } finally {
      Object.assign(playerState, before);
      usePort.setState(initial);
    }
  });
  it("cancels the timer on fast travel", () => {
    const initial = usePort.getState();
    const target = playerState.teleportTo;
    try {
      usePort.setState({ gate: 5, start: 1000 });
      travelToZone("skills");
      expect(usePort.getState().gate).toBe(-1);
    } finally {
      usePort.setState(initial);
      playerState.teleportTo = target;
    }
  });
});
