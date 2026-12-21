import { expect, it } from "vitest";
import { newFlight, stepFlight, type World } from "@/lib/game/flight";

function airTime(world: World) {
  const f = newFlight();
  f.queued = true;
  for (let n = 1; n <= 600; n++) {
    stepFlight(f, world, 1 / 60);
    if (f.height === 0) return n / 60;
  }
  throw Error("Did not land");
}
it("changes airtime with surface gravity", () => {
  expect(airTime("Earth")).toBeCloseTo(0.96, 1);
  expect(airTime("Mars")).toBeCloseTo(2.54, 1);
  expect(airTime("Moon")).toBeCloseTo(5.8, 1);
});
it("limits thrust and replenishes charge after landing", () => {
  const f = newFlight();
  f.queued = f.held = true;
  for (let i = 0; i < 120; i++) {
    stepFlight(f, "Mars", 1 / 60);
    expect(f.height).toBeLessThanOrEqual(9);
    expect(f.charge).toBeGreaterThanOrEqual(0);
  }
  expect(f.charge).toBeLessThan(0.5);
  f.held = false;
  for (let i = 0; i < 720; i++) stepFlight(f, "Mars", 1 / 60);
  expect(f.charge).toBe(1);
  expect(f.height).toBe(0);
});
