"use client";
import { useThree, useFrame } from "@react-three/fiber";
import { useRef, useEffect, useLayoutEffect } from "react";
import {
  Color,
  DynamicDrawUsage,
  InstancedMesh,
  Matrix4,
  Raycaster,
  Vector2,
  type Object3D,
} from "three";
import { advance, burst, sampleModel, type Beads } from "@/lib/game/scatter";
function restore(model: Object3D) { model.visible = true; }
export type Subject = "Avatar" | "Rocket" | "Planet";
export default function Scatter({
  subject,
  pulse,
  calm,
  select,
}: {
  select: (s: Subject | null) => void;
  subject: Subject | null;
  pulse: number;
  calm: boolean;
}) {
  const { gl, scene, camera } = useThree();
  const elapsed = useRef(0);
  const mesh = useRef<InstancedMesh>(null);
  const state = useRef<{ object: Object3D; field: Beads } | null>(
    null,
  );
  const pointer = useRef({
    active: false,
    pressed: false,
    uv: new Vector2(),
    caster: new Raycaster(),
    matrix: new Matrix4(),
    pulse,
  });
  useEffect(() => {
    const canvas = gl.domElement,
      pen = pointer.current;
    let x = 0,
      y = 0,
      click = false;
    const down = (e: PointerEvent) => {
      click = e.isPrimary && e.button === 0;
      x = e.clientX;
      y = e.clientY;
      move(e);
    };
    const move = (e: PointerEvent) => {
      if (Math.hypot(e.clientX - x, e.clientY - y) > 6) click = false;
      const r = canvas.getBoundingClientRect();
      pen.uv.set(
        (2 * (e.clientX - r.left)) / r.width - 1,
        1 - (2 * (e.clientY - r.top)) / r.height,
      );
      pen.active = true;
      pen.pressed = e.buttons !== 0;
    };
    const leave = () => {
      click = false;
      pen.active = pen.pressed = false;
    };
    const up = (e: PointerEvent) => {
      if (
        click &&
        !state.current &&
        Math.hypot(e.clientX - x, e.clientY - y) < 7
      ) {
        pen.caster.setFromCamera(pen.uv, camera);
        const objects = ["Avatar", "Rocket", "Planet"]
          .map((s) => scene.getObjectByName("scatter-" + s))
          .filter((o): o is Object3D => !!o);
        const hit = pen.caster
          .intersectObjects(objects, true)
          .find((h) => h.object.visible && h.object.parent?.visible);
        if (hit) {
          let root = hit.object;
          while (root.parent && !objects.includes(root)) root = root.parent;
          select(root.name.slice(8) as Subject);
        }
      }
      click = false;
      pen.pressed = false;
      if (e.pointerType !== "mouse") leave();
    };
    canvas.addEventListener("pointerdown", down);
    canvas.addEventListener("pointermove", move);
    canvas.addEventListener("pointerleave", leave);
    canvas.addEventListener("pointercancel", leave);
    window.addEventListener("pointerup", up);
    window.addEventListener("blur", leave);
    return () => {
      canvas.removeEventListener("pointerdown", down);
      canvas.removeEventListener("pointermove", move);
      canvas.removeEventListener("pointerleave", leave);
      canvas.removeEventListener("pointercancel", leave);
      window.removeEventListener("pointerup", up);
      window.removeEventListener("blur", leave);
    };
  }, [gl, scene, camera, select]);
  useLayoutEffect(() => {
    const cloud = mesh.current!;
    cloud.count = 0;
    cloud.instanceMatrix.setUsage(DynamicDrawUsage);
    return () => {
      if (state.current) state.current.object.visible = true;
      state.current = null;
    };
  }, []);
  useFrame((_, delta) => {
    const cloud = mesh.current!,
      pen = pointer.current;
    const target = subject ? scene.getObjectByName("scatter-" + subject) : null;
    let live = state.current;
    if (target && live?.object !== target) {
      if (live) live.object.visible = true;
      const count =
        (gl.domElement.clientWidth < 450 ? 1850 : 4100) *
        (subject === "Planet" ? 0.6 : 1);
      const field = sampleModel(target, Math.round(count));
      if (!field) return;
      live = state.current = { object: target, field };
      target.visible = false;
      cloud.count = field.radii.length;
      const color = new Color();
      for (let i = 0; i < cloud.count; i++)
        cloud.setColorAt(i, color.fromArray(field.colors, 3 * i));
      cloud.instanceColor!.needsUpdate = true;
      if (!calm) burst(field, 4.1);
      pen.pulse = pulse;
    }
    if (!live) return;
    const { object, field } = live;
    elapsed.current = subject ? 0 : elapsed.current + Math.min(0.1, delta);
    if (!subject && (calm || elapsed.current > 0.55)) {
      restore(object);
      cloud.count = 0;
      state.current = null;
      return;
    }
    if (pulse !== pen.pulse) {
      pen.pulse = pulse;
      burst(field, calm ? 2 : 8);
    }
    if (pen.active) pen.caster.setFromCamera(pen.uv, camera);
    advance(
      field,
      delta,
      pen.active ? pen.caster.ray : null,
      pen.pressed,
      !subject,
    );
    const m = pen.matrix,
      p = field.positions;
    for (let i = 0; i < cloud.count; i++) {
      const r = field.radii[i];
      m.makeScale(r, r, r).setPosition(p[3 * i], p[3 * i + 1], p[3 * i + 2]);
      cloud.setMatrixAt(i, m);
    }
    cloud.instanceMatrix.needsUpdate = true;
  });
  return (
    <instancedMesh
      ref={mesh}
      args={[undefined, undefined, 4100]}
      frustumCulled={false}
      raycast={() => {}}
    >
      <sphereGeometry args={[1, 8, 6]} />
      <meshStandardMaterial roughness={0.32} metalness={0.18} />
    </instancedMesh>
  );
}
