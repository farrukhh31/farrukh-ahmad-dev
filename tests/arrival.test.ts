import { describe, it, expect, afterEach } from "vitest";
import {
  arrivalPath,
  atTime,
  planTrip,
  skipFlight,
  startArrival,
  landing,
} from "@/lib/game/travel";
import { usePort } from "@/lib/game/port";
describe("Spaceport arrivals", () => {
  afterEach(() => {
    usePort.setState({ trip: null });
  });
  it("settles on the plaza with zero speed", () => {
    expect(arrivalPath(0)).toMatchObject({ height: 14, speed: 0 });
    expect(arrivalPath(1).x).toBeCloseTo(landing("plaza").x);
    expect(arrivalPath(1)).toMatchObject({
      z: landing("plaza").z,
      height: 0,
      speed: 0,
    });
  });
  it("follows a descending S curve", () => {
    expect(arrivalPath(0.25).x * arrivalPath(0.75).x).toBeLessThan(0);
    for (let i = 1; i <= 100; i++)
      expect(arrivalPath(i / 100).height).toBeLessThan(
        arrivalPath((i - 1) / 100).height,
      );
  });
  it("retains the requested station after a skip", () => {
    startArrival("skills", true);
    skipFlight();
    expect(usePort.getState().trip).toMatchObject({
      next: "skills",
      openNext: true,
      progress: 1,
      skipped: true,
    });
  });
  it("lands at the station before opening its panel", () => {
    const trip = planTrip("skills", true);
    const end = atTime(trip, 1);
    expect(end.x).toBeCloseTo(trip.x);
    expect(end.z).toBeCloseTo(trip.z);
    expect(end.height).toBeCloseTo(0);
  });
});
