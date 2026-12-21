import { it, expect, describe } from "vitest";
import { makeDrive, glide, strips } from "@/lib/game/boots";
import { BRIDGES, isWalkable } from "@/lib/game/layout";
import { LIMIT, RACE_RADIUS, facilities } from "@/lib/game/port";
import { RING_RADIUS, ZONES } from "@/lib/game/zones";
const normal = { boost: false, touch: false, race: false, precision: false };
describe("rocket boot traversal", () => {
  it("triples the world in both axes and keeps each roadway accessible", () => {
    expect([LIMIT, RACE_RADIUS, RING_RADIUS]).toEqual([222, 189, 108]);
    expect(facilities).toHaveLength(70);
    expect(strips).toHaveLength(30);
    for (const b of BRIDGES) {
      for (const reverse of [false, true]) {
        const p = { x: reverse ? b.ex : b.sx, z: reverse ? b.ez : b.sz };
        const target = reverse ? b.a : b.b;
        const d = makeDrive();
        let triggered = false;
        for (let i = 0; i < 400; i++) {
          const x = target.x - p.x,
            z = target.z - p.z,
            r = Math.hypot(x, z);
          if (r < 6.8) break;
          glide(p, d, { x: x / r, z: z / r }, normal, 1 / 60);
          if (d.surge > 0) triggered = true;
        }
        expect(triggered, b.a.id + " to " + b.b.id).toBe(true);
        expect(Math.hypot(target.x - p.x, target.z - p.z)).toBeLessThan(6.8);
      }
    }
  });
  it("boosts, brakes and stays outside buildings even at low frame rates", () => {
    const p = { x: 0, z: 157 },
      d = makeDrive();
    for (let i = 0; i < 32; i++) {
      glide(p, d, { x: 0, z: -1 }, { ...normal, boost: true }, 0.05);
      expect(isWalkable(p.x, p.z)).toBe(true);
      if (i === 10) expect(-d.vz).toBeGreaterThan(40);
    }
    const site = ZONES.find((z) => z.position[2] === RING_RADIUS)!;
    expect(p.z).toBeGreaterThanOrEqual(RING_RADIUS + site.blockRadius + 0.59);
    for (let i = 0; i < 15; i++) glide(p, d, { x: 0, z: 0 }, normal, 0.05);
    expect(d.vz).toBe(0);
  });
  it("caps precision mode and ignores boost strips", () => {
    const p = { x: strips[0].x, z: strips[0].z },
      d = makeDrive();
    for (let i = 0; i < 50; i++)
      glide(
        p,
        d,
        { x: 0, z: -1 },
        { ...normal, precision: true, boost: true },
        1 / 60,
      );
    expect(d.surge).toBe(0);
    expect(-d.vz).toBeCloseTo(7, 1);
  });
  it("makes progress at a consistent rate across frame rates and bounds the outer edge", () => {
    const sim = (fps: number) => {
      const p = { x: 0, z: 150 },
        d = makeDrive();
      for (let n = 0; n < fps; n++)
        glide(p, d, { x: 0, z: 1 }, normal, 1 / fps);
      const first = p.z;
      for (let n = 0; n < fps * 4; n++)
        glide(p, d, { x: 0, z: 1 }, normal, 1 / fps);
      expect(p.z).toBeCloseTo(LIMIT, 1);
      return first;
    };
    expect(Math.abs(sim(30) - sim(120))).toBeLessThan(0.4);
  });
});
