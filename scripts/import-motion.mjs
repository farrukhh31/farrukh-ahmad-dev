// Convert animation-only Mixamo FBX tracks into local rotations for avatar.glb.
// Run from project root. The FBX is never copied into public/.
import fs from "node:fs";
import * as T from "three";
import { FBXLoader } from "three/examples/jsm/loaders/FBXLoader.js";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
const [, , slot, file] = process.argv;
if (!["Skate", "Land", "Cruise", "Dive"].includes(slot) || !file)
  throw Error('Use node scripts/import-motion.mjs Skate "Running.fbx"');
const output = "lib/game/pilotOverrides.json";
const data = JSON.parse(fs.readFileSync(output, "utf8"));
if (file === "reset") {
  delete data[slot];
  fs.writeFileSync(output, JSON.stringify(data));
  process.exit(0);
}
const bytes = (path) => {
  const b = fs.readFileSync(path);
  return b.buffer.slice(b.byteOffset, b.byteOffset + b.length);
};
globalThis.self = globalThis;
const sourceBytes = bytes(file);
if (!/mixamorig/i.test(Buffer.from(sourceBytes).toString("latin1")))
  throw Error(
    "Use a Mixamo FBX animation export without skin. No mixamorig bones were found.",
  );
let source;
try {
  source = new FBXLoader().parse(sourceBytes, "");
} catch (error) {
  throw Error(
    "Unable to parse animation. Export FBX without skin or textures.",
    { cause: error },
  );
}
const clip = source.animations[0];
if (!clip || !(clip.duration > 0)) throw Error("No animation found in FBX");
const { scene: target } = await new GLTFLoader().parseAsync(
  bytes("public/models/avatar.glb"),
  "",
);
const names = new Map();
source.traverse((o) =>
  names.set(o.name.replace(/^.*mixamorig\d*[:_]?/i, ""), o),
);
const pairs = [
  ["hips", "Hips", "Spine"],
  ["spine", "Spine", "Neck"],
  ["head", "Head", "HeadTop_End"],
];
for (const side of ["Left", "Right"]) {
  const s = side[0];
  for (const [dest, from, to] of [
    ["upper_arm", "Arm", "ForeArm"],
    ["forearm", "ForeArm", "Hand"],
    ["thigh", "UpLeg", "Leg"],
    ["shin", "Leg", "Foot"],
    ["foot", "Foot", "ToeBase"],
  ])
    pairs.push([dest + s, side + from, side + to]);
}
const joints = pairs
  .map(([name, a, b]) => ({
    node: target.getObjectByName(name),
    a: names.get(a),
    b: names.get(b),
    values: [],
  }))
  .filter((j) => j.node && j.a && j.b);
if (joints.length < 10)
  throw Error(
    "Expected Mixamo humanoid names including arms, legs and hips. Use FBX without skin.",
  );
const mixer = new T.AnimationMixer(source);
mixer.clipAction(clip).setLoop(T.LoopOnce, 1).play().clampWhenFinished = true;
const frames = Math.max(2, Math.ceil(clip.duration * 30));
const times = [],
  v = () => new T.Vector3(),
  up = new T.Vector3(0, 1, 0);
const pos = (o) => o.getWorldPosition(v());
const rest = joints.map((j) => j.node.quaternion.clone());
for (let i = 0; i <= frames; i++) {
  const t = (clip.duration * i) / frames;
  times.push(slot === "Land" ? (0.76 * i) / frames : t);
  mixer.setTime(t);
  source.updateMatrixWorld(true);
  for (const [k, { a, b, node, values }] of joints.entries()) {
    const direction = pos(b)
      .sub(pos(a))
      .normalize()
      .applyQuaternion(
        node.parent.getWorldQuaternion(new T.Quaternion()).invert(),
      );
    const delta = new T.Quaternion().setFromUnitVectors(
      up.clone().applyQuaternion(rest[k]),
      direction,
    );
    node.quaternion.copy(delta).multiply(rest[k]);
    values.push(...node.quaternion.toArray());
  }
}
const tracks = joints.map(
  (j) =>
    new T.QuaternionKeyframeTrack(j.node.name + ".quaternion", times, j.values),
);
data[slot] = T.AnimationClip.toJSON(new T.AnimationClip(slot, -1, tracks));
fs.writeFileSync(output, JSON.stringify(data));
console.log("Imported", slot, joints.length, "bones", frames, "frames");
