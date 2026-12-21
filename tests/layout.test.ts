import { describe, expect, it } from "vitest";
import {
  BRIDGES,
  PLATFORMS,
  PLATFORM_BY_ID,
  isWalkable,
} from "@/lib/game/layout";
import { landing } from "@/lib/game/travel";
import { ISLAND_RADIUS, SPAWN, ZONES } from "@/lib/game/zones";

describe("spaceport layout", () => {
  it("gives every zone its own platform, with real gaps between platforms", () => {
    expect(PLATFORMS).toHaveLength(ZONES.length);
    for (let i = 0; i < PLATFORMS.length; i++) {
      for (let j = i + 1; j < PLATFORMS.length; j++) {
        const a = PLATFORMS[i];
        const b = PLATFORMS[j];
        expect(Math.hypot(a.x - b.x, a.z - b.z) - a.r - b.r).toBeGreaterThan(3);
      }
    }
  });

  it("keeps everything inside the minimap", () => {
    for (const p of PLATFORMS)
      expect(Math.hypot(p.x, p.z) + p.r).toBeLessThanOrEqual(
        ISLAND_RADIUS + 0.001,
      );
  });

  it("connects every platform to the plaza and to its neighbours", () => {
    expect(BRIDGES).toHaveLength(20);
    for (const b of BRIDGES)
      expect(isWalkable((b.sx + b.ex) / 2, (b.sz + b.ez) / 2)).toBe(true);
  });

  it("allows travel between roads and blocks the perimeter", () => {
    expect(isWalkable(SPAWN[0], SPAWN[1])).toBe(true);
    expect(isWalkable(0, ISLAND_RADIUS)).toBe(false);
    const p = PLATFORM_BY_ID.about;
    expect(isWalkable(p.x + p.r + 1, p.z)).toBe(true); // open ground beyond the pad
  });

  it("fast travel always lands on the destination platform", () => {
    for (const z of ZONES) {
      const { x, z: depth } = landing(z.id);
      const t = [x, depth];
      expect(isWalkable(t[0], t[1])).toBe(true);
      expect(
        Math.hypot(t[0] - z.position[0], t[1] - z.position[2]),
      ).toBeGreaterThan(z.blockRadius);
    }
  });
});

import { bays } from "@/lib/game/layout";
it("keeps both service bays solid and the collectible area clear", () => {
  expect(bays.length).toBe(2 * ZONES.length);
  for (const b of bays) {
    expect(isWalkable(b.x, b.z)).toBe(false);
    const p = PLATFORM_BY_ID.skills;
    expect(Math.hypot(b.x - p.x, b.z - p.z) - b.r - 0.26).toBeGreaterThan(8.1);
  }
});
import { planTrip, atTime } from "@/lib/game/travel";
it("flies a smooth arc and stops on each landing point", () => {
  for (const z of ZONES) {
    const trip = planTrip(z.id, true);
    const start = atTime(trip, 0),
      end = atTime(trip, 1);
    expect(start.speed).toBe(0);
    expect(end.speed).toBe(0);
    expect(end.x).toBeCloseTo(trip.x);
    expect(end.z).toBeCloseTo(trip.z);
    expect(end.height).toBeCloseTo(0);
    expect(atTime(trip, 0.5).height).toBeGreaterThan(0);
  }
});
