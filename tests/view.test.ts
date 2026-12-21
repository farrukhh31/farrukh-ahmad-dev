import { describe, it, expect } from "vitest";
import {
  relativeMove,
  orbit,
  cameraOffset,
  easeView,
  FOLLOW_RADIUS,
  FOLLOW_FOV,
  viewDefaults,
  raceView,
  ViewPointers,
  angleDelta,
} from "@/lib/game/view";
import { gates, RACE_RADIUS } from "@/lib/game/port";
import { glide, makeDrive } from "@/lib/game/boots";
import { SPAWN } from "@/lib/game/zones";
describe("view and rocket controls", () => {
  it("turns right for rightward input and keeps forward aligned", () => {
    const v = viewDefaults();
    orbit(v, 100, 0, Math.PI / 200);
    expect(relativeMove(0, -1, v.yaw).x).toBeCloseTo(1);
    expect(relativeMove(1, 0, v.yaw).z).toBeCloseTo(1);
    expect(angleDelta(Math.PI - 0.1, -Math.PI + 0.1)).toBeCloseTo(0.2);
  });
  it("bounds tilt without changing framing", () => {
    const v = viewDefaults();
    orbit(v, 0, 45, 0.004);
    orbit(v, 0, 45, 0.004, true);
    expect(v.pitch).toBeCloseTo(0.31);
    orbit(v, 0, 1500, 0.02);
    expect(v.pitch).toBeLessThan(Math.PI / 2);
  });
  it("ignores the stick during camera drags and continues smoothly after pinch", () => {
    const contacts = new ViewPointers();
    contacts.start(1, 0, 0);
    expect(contacts.move(44, 340, 560)).toBeNull();
    expect(contacts.move(1, 6, 3)).toEqual({ dx: 6, dy: 3 });
    contacts.start(2, 106, 3);
    expect(contacts.move(2, 206, 3)).toBeNull();
    contacts.end(2);
    expect(contacts.move(1, 7, 2)).toEqual({ dx: 1, dy: -1 });
    contacts.clear();
    expect(contacts.move(1, 8, 2)).toBeNull();
  });
  it("centers on each remaining gate", () => {
    let p = { x: 0, z: RACE_RADIUS };
    for (const gate of gates) {
      const aim = relativeMove(0, -1, raceView(p.x, p.z, gate));
      const distance = Math.hypot(gate.x - p.x, gate.z - p.z);
      expect(p.x + aim.x * distance).toBeCloseTo(gate.x);
      expect(p.z + aim.z * distance).toBeCloseTo(gate.z);
      p = gate;
    }
  });
  it("holds the lens and boom steady throughout an orbit", () => {
    expect(FOLLOW_FOV).toBe(52);
    expect(FOLLOW_RADIUS).toBe(12.6);
    for (let i = 0; i < 360; i++) {
      const { x, y, z } = cameraOffset(i * 0.05, 0.035 + (i % 115) / 100);
      expect(Math.hypot(x, y, z)).toBeCloseTo(12.6, 9);
    }
  });
  it("damps rotation consistently at 30, 60 and 120 fps", () => {
    for (const hz of [30, 60, 120]) {
      const v = viewDefaults();
      for (let i = 0; i < hz / 2; i++) easeView(v, viewDefaults(1), 1 / hz);
      expect(v.yaw).toBeCloseTo(1 - Math.exp(-5), 8);
    }
  });
  it("allows forward movement through launch without hitting the shuttle", () => {
    const p = { x: SPAWN[0], z: SPAWN[1] },
      d = makeDrive();
    for (let i = 0; i < 150; i++)
      glide(
        p,
        d,
        { x: 0, z: -1 },
        { touch: false, race: false, precision: false, boost: false },
        1 / 60,
      );
    expect(p.z).toBeLessThan(-8);
  });
});
