import { describe, it, expect, afterEach } from "vitest";
import { PerspectiveCamera, Vector3 } from "three";
import { frameStation, viewer } from "@/components/game/stationView";
import { ZONES } from "@/lib/game/zones";
describe("Live station camera", () => {
  afterEach(() => {
    viewer.id = null;
    viewer.width = 0;
    viewer.angle = 0;
  });
  it("leaves normal flight alone", () => {
    expect(frameStation(new PerspectiveCamera(), 1280, 810, 0.01)).toBe(false);
  });
  for (const z of ZONES)
    it("frames " + z.name + " on desktop and mobile", () => {
      for (const [w, h, x, y, width, height] of [
        [1280, 810, 283, 388, 435, 810],
        [390, 810, 195, 110, 390, 235],
      ]) {
        Object.assign(viewer, { id: z.id, x, y, width, height });
        const c = new PerspectiveCamera(52, w / h, 0.5, 750);
        for (const angle of [0, 2, 4]) {
          viewer.angle = angle;
          expect(frameStation(c, w, h, 0.016)).toBe(true);
          c.updateMatrixWorld();
          const subject = new Vector3(
            z.position[0],
            ["plaza", "about", "comms"].includes(z.id) ? 4 : 2.42,
            z.position[2],
          );
          expect(subject.distanceTo(c.position)).toBeCloseTo(21);
          subject.project(c);
          expect(((subject.x + 1) * w) / 2).toBeCloseTo(x);
          expect(((1 - subject.y) * h) / 2).toBeCloseTo(y);
        }
      }
    });
});
