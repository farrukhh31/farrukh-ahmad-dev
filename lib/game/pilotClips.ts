import {
  AnimationClip,
  Euler,
  Quaternion,
  QuaternionKeyframeTrack,
  VectorKeyframeTrack,
  type Object3D,
} from "three";
import imported from "./pilotOverrides.json";

type Angles = [number, number?, number?];
type Pose = Record<string, Angles>;
export type MotionName = "Skate" | "Cruise" | "Dive" | "Land";
const Q = Math.PI / 180;
// Offsets in the character's parent frames. Local +Y runs down each leg.
function pose(name: MotionName, u: number) {
  const phase = u * Math.PI * 2;
  const skate = name === "Skate",
    land = name === "Land",
    air = name === "Dive";
  const bend = land
    ? Math.sin(Math.PI * Math.min(1, Math.pow(u, 0.64))) ** 2
    : 0;
  const stride = skate ? Math.cos(phase) : 0;
  const sway = Math.sin(phase);
  const lean = skate ? 11 : air ? 19 : land ? 26 * bend : 15;
  const p: Pose = {
    hips: [0, skate ? 9 * stride : land ? 0 : 9, skate ? 4 * sway : 0],
    spine: [
      lean,
      skate ? -17 * stride : land ? -10 * bend : -12,
      skate ? -6 * sway : 0,
    ],
    head: [-0.78 * lean, skate ? 6 * stride : 0],
  };
  for (const s of [1, -1]) {
    const side = s === 1 ? "L" : "R";
    const swing = s * stride;
    const knee = skate
      ? 26 + 24 * Math.max(0, s * Math.sin(phase))
      : land
        ? 83 * bend
        : air
          ? 50 + 16 * s
          : 32 + 14 * s;
    const thigh = skate
      ? -17 - 33 * swing
      : land
        ? -44 * bend
        : air
          ? -20 - 22 * s + 3 * sway
          : -9 - 16 * s + 2 * sway;
    p["thigh" + side] = [
      thigh,
      0,
      s * (skate ? 5 + 10 * Math.max(0, -swing) : land ? 10 * bend : 7),
    ];
    p["shin" + side] = [knee];
    p["foot" + side] = [-(thigh + knee) * 0.84];
    p["upper_arm" + side] = [
      skate
        ? 4 + 39 * swing
        : land
          ? (10 + 28 * s) * bend
          : air
            ? 24 + 7 * s
            : 32 + s * 14,
      0,
      s * (land ? 32 * bend : air ? 52 + 5 * sway : skate ? 11 : 19 + 4 * sway),
    ];
    p["forearm" + side] = [
      skate ? -43 + 12 * swing : land ? -35 * bend : air ? -19 : -24,
    ];
  }
  return {
    p,
    offset: skate
      ? [0.068 * sway, -0.055 + 0.032 * Math.cos(2 * phase), 0]
      : [0, land ? -0.22 * bend : air ? -0.09 : -0.052, 0],
  };
}
export function pilotClips(model: Object3D) {
  const clips: AnimationClip[] = [];
  for (const name of ["Skate", "Cruise", "Dive", "Land"] as const) {
    const custom = (
      imported as Record<string, ReturnType<typeof AnimationClip.toJSON>>
    )[name];
    if (custom) {
      clips.push(AnimationClip.parse(custom));
      continue;
    }
    const duration = { Skate: 0.84, Cruise: 1.52, Dive: 1.9, Land: 0.76 }[name];
    const times = Array.from({ length: 33 }, (_, i) => (duration * i) / 32);
    const frames = times.map((t) => pose(name, t / duration));
    const tracks = [];
    for (const key of Object.keys(frames[0].p)) {
      const bone = model.getObjectByName(key);
      if (!bone) continue;
      const values = frames.flatMap(({ p }) => {
        const [x, y = 0, z = 0] = p[key];
        return new Quaternion()
          .setFromEuler(new Euler(x * Q, y * Q, z * Q, "YXZ"))
          .multiply(bone.quaternion)
          .toArray();
      });
      tracks.push(
        new QuaternionKeyframeTrack(key + ".quaternion", times, values),
      );
      if (key === "hips")
        tracks.push(
          new VectorKeyframeTrack(
            "hips.position",
            times,
            frames.flatMap(({ offset }) =>
              offset.map((v, i) => v + bone.position.getComponent(i)),
            ),
          ),
        );
    }
    if (tracks.length) clips.push(new AnimationClip(name, duration, tracks));
  }
  return clips;
}
