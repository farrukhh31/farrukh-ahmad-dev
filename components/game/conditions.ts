import { create } from "zustand";
export const skies = ["Cycle", "Clear", "Rain", "Meteors"] as const;
export type SkyMode = (typeof skies)[number];
export const useSky = create<{ mode: SkyMode }>(() => ({ mode: "Cycle" }));
export const weather = { rain: 0 };
export function phase(mode: SkyMode, t: number) {
  if (mode !== "Cycle") return mode;
  return t % 95 < 28
    ? "Meteors"
    : t % 95 < 55
      ? "Clear"
      : t % 95 < 82
        ? "Rain"
        : "Clear";
}
export const looks = {
  Natural: "none",
  Ember: "sepia(.38) saturate(1.45) contrast(1.1)",
  Noir: "grayscale(1) contrast(1.25)",
  Glacier: "hue-rotate(20deg) saturate(.72) contrast(1.18)",
};
export const useLens = create<{
  look: keyof typeof looks;
  wide: boolean;
  grid: boolean;
}>(() => ({ look: "Natural", wide: false, grid: false }));
