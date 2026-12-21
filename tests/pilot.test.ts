import fs from "node:fs";
import { expect, it } from "vitest";
import { AnimationMixer, LoopOnce } from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { pilotClips } from "@/lib/game/pilotClips";
it("animates the real pilot skeleton with finite in-place clips", async () => {
  globalThis.self ??= globalThis as typeof self;
  const buf = fs.readFileSync("public/models/avatar.glb");
  const { scene } = await new GLTFLoader().parseAsync(
    buf.buffer.slice(
      buf.byteOffset,
      buf.byteOffset + buf.length,
    ) as ArrayBuffer,
    "",
  );
  const clips = pilotClips(scene);
  expect(clips.map((c) => c.name)).toEqual(["Skate", "Cruise", "Dive", "Land"]);
  const mixer = new AnimationMixer(scene);
  for (const clip of clips) {
    expect(clip.validate()).toBe(true);
    expect(clip.tracks.length).toBeGreaterThanOrEqual(10);
    const action = mixer.clipAction(clip).setLoop(LoopOnce, 1).play();
    const foot = scene.getObjectByName("footL")!;
    const points = [];
    for (let i = 0; i < 12; i++) {
      mixer.update(clip.duration / 13);
      scene.updateMatrixWorld(true);
      points.push(foot.matrixWorld.elements[14]);
    }
    expect(Math.max(...points) - Math.min(...points)).toBeGreaterThan(0.0001);
    action.stop();
  }
});
