import * as THREE from "three";

/**
 * Night / Day palettes. `atmosphere.day` eases between 0 (night) and 1 (day)
 * and every environment component reads it each frame, so switching theme
 * is a smooth cross-fade instead of a pop.
 */
export const atmosphere = { day: 0 };

const c = (hex: string) => new THREE.Color(hex);

export const PAL = {
  bg: [c("#030712"), c("#bcd6dc")],
  fog: [c("#030712"), c("#ffb689")],
  skyTop: [c("#02040c"), c("#453460")],
  skyBottom: [c("#0b1230"), c("#ffc091")],
  hemiSky: [c("#6d8bff"), c("#fff1ec")],
  hemiGround: [c("#0a0f24"), c("#c3857f")],
  sun: [c("#c9dcff"), c("#fff4d6")],
  dirLight: [c("#a5b4fc"), c("#fff1d9")],
  groundBase: [c("#050b18"), c("#7ea6b0")],
  groundLine: [c("#22d3ee"), c("#eaf8fb")],
  rock: [c("#0e1630"), c("#9db4c4")],
  cloudTop: [c("#4b5d96"), c("#ffffff")],
  cloudShade: [c("#0f1633"), c("#b7d0e4")],
  lip: [c("#1d2c58"), c("#f1ecf7")],
} as const;

export const NUM = {
  hemiIntensity: [1.38, 1.85],
  dirIntensity: [1.4, 2.3],
  fogNear: [105, 95],
  fogFar: [345, 325],
  aurora: [1, 0],
  stars: [1, 0],
} as const;

export function blend(out: THREE.Color, pair: readonly THREE.Color[], d: number) {
  return out.lerpColors(pair[0], pair[1], d);
}

export function mixNum(pair: readonly number[], d: number) {
  return pair[0] + (pair[1] - pair[0]) * d;
}

// direction of the sun / moon in the sky (behind the Origin Tower, in view)
export const SUN_DIR = new THREE.Vector3(-0.35, 0.3, -0.89).normalize();

/** Mirrors prefers-reduced-motion so frame loops can calm themselves down. */
export const motion = { reduced: false };
