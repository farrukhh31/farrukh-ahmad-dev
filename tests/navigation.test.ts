import {it,expect} from "vitest";
import {magnetOffset,pageFraction} from "@/app/(site)/navigation";
it("keeps page progress valid with overscroll and resizing",()=>{
  expect(pageFraction(600,2000,800)).toBe(.5);
  expect(pageFraction(-4,2000,800)).toBe(0);
  expect(pageFraction(5000,2000,800)).toBe(1);
  expect(pageFraction(0,800,800)).toBe(0);
});
it("limits magnetic movement in either direction",()=>{
  expect(magnetOffset(0)).toBe(0);
  expect(magnetOffset(100)).toBe(4);
  expect(magnetOffset(-100)).toBe(-4);
  expect(magnetOffset(10)).toBeCloseTo(1.9);
});
