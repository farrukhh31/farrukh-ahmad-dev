"use client";
import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as T from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { motion } from "@/lib/game/atmosphere";
import { type Zone } from "@/lib/game/zones";
import { useGame } from "@/lib/game/store";
import { viewer } from "./stationView";

// Build the architecture once. Separate moving and fixed parts, with luminous
// trim batched by material so individual bolts, fins and lights cost no draws.
function build({ id, color }: Zone) {
  const sets: T.BufferGeometry[][] = [[], [], [], []];
  const ink = "#18263e",
    shell = "#f3e7d2",
    steel = "#475b79",
    gold = "#ffa752",
    light = "#defbff";
  const tau = 2 * Math.PI;
  let moving = 0;
  function add(
    raw: T.BufferGeometry,
    c: string,
    x: number,
    y: number,
    z: number,
    rx = 0,
    ry = 0,
    rz = 0,
  ) {
    const g = raw.index ? raw.toNonIndexed() : raw;
    g.deleteAttribute("uv");
    g.rotateX(rx).rotateZ(rz).rotateY(ry).translate(x, y, z);
    const tint = new T.Color(c);
    const bright = c === color || c === light;
    if (bright) tint.multiplyScalar(1.45);
    const a = new T.BufferAttribute(
      new Float32Array(g.attributes.position.count * 3),
      3,
    );
    for (let i = 0; i < a.count; i++) a.setXYZ(i, tint.r, tint.g, tint.b);
    g.setAttribute("color", a);
    sets[moving + (bright ? 1 : 0)].push(g);
  }
  const box = (
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    c: string,
    ry = 0,
    rz = 0,
  ) => add(new T.BoxGeometry(w, h, d), c, x, y, z, 0, ry, rz);
  const disc = (
    x: number,
    y: number,
    z: number,
    r: number,
    h: number,
    c: string,
    top = r,
    n = 16,
  ) => add(new T.CylinderGeometry(top, r, h, n), c, x, y, z);
  const ring = (
    x: number,
    y: number,
    z: number,
    r: number,
    w: number,
    c: string,
    rx = Math.PI / 2,
    ry = 0,
    arc = tau,
  ) => add(new T.TorusGeometry(r, w, 6, 48, arc), c, x, y, z, rx, ry);
  const gem = (x: number, y: number, z: number, r: number, c: string) =>
    add(new T.OctahedronGeometry(r), c, x, y, z);
  function array(n: number, fn: (a: number, i: number) => void) {
    for (let i = 0; i < n; i++) fn((tau * i) / n, i);
  }
  function rim(r: number, h: number, n: number, c: string) {
    array(n, (a) =>
      box(r * Math.sin(a), h, r * Math.cos(a), (r * 3.3) / n, 0.07, 0.15, c, a),
    );
  }
  const both = [-1, 1];
  // Recessed runway approach, plus a station-specific perimeter pattern.
  const r = id === "plaza" ? 5 : 4.35;
  rim(r, 0.16, 36, color);
  for (const s of both) {
    for (let i = 0; i < 6; i++)
      box(
        s * 1.53,
        0.16,
        r + i * 0.62,
        0.14,
        0.055,
        0.38,
        i % 2 ? light : color,
      );
    box(s * 1.7, 0.145, r + 1.5, 0.04, 0.035, 4.3, ink);
  }
  switch (id) {
    case "plaza":
      for (const s of both) {
        box(s * 3.3, 3.6, -2, 0.68, 7.2, 0.8, ink);
        for (let i = 0; i < 7; i++) {
          box(s * 3.3, 0.65 + i, -2, 1, 0.77, 1.04, i % 3 ? steel : shell);
          box(s * 3.3, 0.78 + i, -1.46, 0.54, 0.12, 0.06, color);
          box(s * 3.3, 0.65 + i, -2.65, 0.18, 1.2, 0.18, gold, 0, s * 0.6);
        }
        box(s * 2.55, 6.7, -1.85, 2.2, 0.35, 0.6, shell);
      }
      ring(0, 5, -2.7, 4.15, 0.19, ink, 0);
      ring(0, 5, -2.45, 4.12, 0.045, color, 0);
      moving = 2;
      rim(2.85, 0.36, 16, light);
      ring(0, 0.32, 0, 2.88, 0.05, steel);
      break;
    case "about":
      array(6, (a) => {
        box(
          Math.sin(a) * 2.48,
          3.08,
          Math.cos(a) * 2.48,
          0.32,
          6,
          0.48,
          ink,
          a,
          -0.135,
        );
        box(
          Math.sin(a) * 2.75,
          3.18,
          Math.cos(a) * 2.75,
          0.085,
          5.65,
          0.11,
          color,
          a,
          -0.135,
        );
      });
      for (const y of [1.1, 4.4, 7.3]) {
        ring(0, y, 0, 2.8, 0.17, shell);
        ring(0, y + 0.17, 0, 2.81, 0.045, color);
      }
      moving = 2;
      ring(0, 7.6, 0, 3.68, 0.055, steel, 1.15);
      ring(0, 7.6, 0, 3.68, 0.035, light, 1.15, 0, 2.2);
      gem(3.68, 7.6, 0, 0.32, color);
      break;
    case "skills":
      disc(0, 0.4, 0, 2.55, 0.4, ink, 2.23, 8);
      array(8, (a, i) => {
        const x = Math.sin(a),
          z = Math.cos(a),
          h = i % 2 ? 2.2 : 1.42;
        box(x * 2, h * 0.48, z * 2, 0.35, h, 0.45, steel, a, -0.38);
        add(
          new T.OctahedronGeometry(1).scale(0.39, h * 0.64, 0.4),
          i % 2 ? color : light,
          x * 2.35,
          h,
          z * 2.35,
          0,
          a,
          -0.32,
        );
        disc(x * 2.34, 0.4, z * 2.34, 0.38, 0.6, ink, 0.23, 6);
      });
      moving = 2;
      for (let j = 0; j < 3; j++) {
        const a = (j * tau) / 3;
        ring(0, 2.8, 0, 2.72, 0.07, ink, 0.55, a);
        ring(0, 2.8, 0, 2.72, 0.045, color, 0.55, a, 2.6);
        gem(2.72 * Math.cos(a), 2.8, -2.72 * Math.sin(a), 0.23, light);
      }
      break;
    case "projects":
      for (const s of both) {
        box(s * 3.85, 2.62, -0.18, 0.64, 5.14, 4.2, ink);
        box(s * 3.85, 2.65, 1.99, 0.37, 4.85, 0.22, color);
        for (let j = 0; j < 9; j++)
          box(
            s * 4.2,
            0.55 + j * 0.48,
            -0.3,
            0.12,
            0.22,
            3.15,
            j % 3 ? steel : color,
          );
        box(s * 3.35, 4.98, 0, 1.6, 0.32, 4, steel, 0, -s * 0.19);
      }
      box(0, 2.6, -2.4, 7.5, 5, 0.35, ink);
      box(0, 5, -1.38, 7.3, 0.25, 2.45, ink);
      box(0, 5.15, -0.16, 7.26, 0.08, 0.12, color);
      moving = 2;
      for (let j = 0; j < 21; j++) {
        box((j - 10) * 0.33, 0.31, 2.05, 0.22, 0.24, 0.22, ink);
        box(
          (j - 10) * 0.33,
          0.45,
          2.05,
          0.21,
          0.055,
          0.22,
          j % 4 ? color : light,
        );
      }
      break;
    case "quest":
      for (let i = 0; i < 6; i++) {
        const x = (i - 2.5) * 1.3,
          h = 1.5 + i * 0.8;
        box(x, h / 2, -1.22, 1.16, h, 1.25, ink);
        box(x, h, -1.22, 1.16, 0.13, 1.27, color);
        for (let j = 0; j <= i; j++)
          box(x, 0.8 + j * 0.73, -0.58, 0.8, 0.16, 0.08, steel);
        gem(x, h + 0.44, -1.22, 0.24, light);
      }
      box(0, 4.06, -1.21, 7.7, 0.075, 0.075, color, 0, 0.552);
      moving = 2;
      gem(0, 0, 0, 0.34, color);
      ring(0, 0, 0, 0.5, 0.05, shell, 0);
      break;
    case "trophy":
      disc(0, 1.2, 0, 1.1, 2.4, ink, 0.76, 10);
      disc(0, 2.53, 0, 0.91, 0.25, gold);
      for (const s of both)
        for (let i = 0; i < 8; i++) {
          const a = i * 0.25 - 0.68;
          add(
            new T.OctahedronGeometry(1).scale(0.32, 0.69, 0.18),
            i % 3 ? gold : light,
            s * (1.35 + 1.65 * Math.cos(a)),
            3.28 + 2.35 * Math.sin(a),
            -0.91,
            0,
            0,
            s * (a - 0.7),
          );
        }
      moving = 2;
      disc(0, 3.15, 0, 0.55, 1.12, gold, 0.22);
      disc(0, 4.17, 0, 0.4, 1.22, gold, 1.08, 10);
      ring(0, 4.78, 0, 1.08, 0.085, color);
      for (const s of both) ring(s, 4.22, 0, 0.46, 0.097, gold, 0);
      gem(0, 5.32, 0, 0.35, light);
      break;
    case "resume":
      for (const s of both) {
        box(s * 3, 1.98, 0, 1, 4, 4.4, ink);
        for (let j = 0; j < 5; j++)
          box(
            s * 3,
            0.68 + j * 0.71,
            2.23,
            0.6,
            0.24,
            0.14,
            j === 4 ? color : steel,
          );
        box(s * 1.86, 4.65, -0.21, 3.88, 0.34, 4.17, shell, 0, -s * 0.36);
        box(s * 1.86, 4.65, 1.94, 3.92, 0.125, 0.11, color, 0, -s * 0.36);
      }
      moving = 2;
      box(0, 0, 1.81, 4.7, 0.055, 0.19, color);
      for (const s of both) box(2.35 * s, 0, 1.81, 0.37, 0.26, 0.42, ink);
      break;
    case "cinema":
      for (const s of both) {
        box(s * 4.45, 2.7, -0.21, 0.9, 5.4, 1.56, ink);
        for (let j = 0; j < 4; j++) {
          const y = 0.87 + j * 1.22;
          ring(s * 4.45, y, 0.61, 0.31, 0.053, j % 2 ? color : steel, 0);
          disc(s * 4.45, y, 0.61, 0.15, 0.19, steel);
        }
        box(s * 3.93, 2.67, 0.63, 0.08, 5.2, 0.1, light);
      }
      box(0, 5.48, 0, 10, 0.34, 1.66, ink);
      box(0, 5.41, 0.87, 9.5, 0.09, 0.09, color);
      moving = 2;
      for (let i = 0; i < 30; i++)
        box(
          (i - 14.5) * 0.31,
          5.69,
          0.89,
          0.18,
          0.19,
          0.13,
          i % 3 ? light : gold,
        );
      break;
    case "oracle":
      for (const a of [-0.56, 0.56]) ring(0, 3, -0.42, 2.8, 0.145, ink, 0, a);
      array(12, (a) => {
        disc(
          2.5 * Math.sin(a),
          0.68,
          2.5 * Math.cos(a),
          0.24,
          0.98,
          steel,
          0.13,
          6,
        );
        gem(2.5 * Math.sin(a), 1.27, 2.5 * Math.cos(a), 0.17, color);
      });
      moving = 2;
      for (const s of both) {
        ring(0, 3, 0, 2.23, 0.065, color, 0.76, s * 0.77);
        ring(0, 3, 0, 2.4, 0.035, light, 0.76, s * 0.77, 1.9);
      }
      array(8, (a) =>
        gem(
          Math.sin(a) * 2.23,
          3 + 0.8 * Math.cos(a),
          Math.cos(a) * 2.23,
          0.18,
          light,
        ),
      );
      break;
    case "hire":
      for (const s of both) {
        box(3.28 * s, 2.9, -1, 0.7, 5.8, 0.82, ink);
        box(3.28 * s, 2.99, -0.56, 0.16, 5.18, 0.1, color);
        box(2.63 * s, 5.42, -1.12, 2.4, 0.5, 0.96, shell, 0, -s * 0.34);
        for (let j = 0; j < 3; j++)
          box(
            3 * s,
            0.38,
            1.65 - j * 1.12,
            1.55,
            0.66,
            0.99,
            j % 2 ? steel : ink,
          );
      }
      moving = 2;
      disc(0, 3.5, 0.8, 0.43, 1.94, shell, 0.1, 8);
      for (const s of both) {
        box(s * 0.76, 3.5, 0.8, 1.45, 0.12, 0.73, steel, 0.3 * s);
        box(s * 1.45, 3.5, 0.8, 0.14, 0.2, 0.76, color);
      }
      break;
    case "comms":
      for (const s of both) {
        box(s * 1.55, 3, 0, 0.46, 6.2, 0.67, steel, 0, s * 0.35);
        box(s * 1.55, 3, 0.38, 0.14, 6.2, 0.1, color, 0, s * 0.35);
      }
      for (const y of [2, 4, 6]) {
        disc(0, y, 0, 2.87 - y * 0.25, 0.23, ink);
        ring(0, y + 0.13, 0, 2.87 - y * 0.25, 0.043, color);
      }
      moving = 2;
      ring(0, 7, 0, 2.07, 0.09, steel);
      ring(0, 7.1, 0, 2.07, 0.06, color, Math.PI / 2, 0, 3.8);
      for (const s of both) {
        box(s * 2.02, 7.23, 0, 0.65, 1, 0.49, shell);
        box(s * 2.02, 7.24, 0.26, 0.51, 0.29, 0.06, color);
      }
  }
  return sets.map((gs) => (gs.length ? mergeGeometries(gs) : null));
}
export default function StationWorks({
  zone,
  tour = false,
}: {
  zone: Zone;
  tour?: boolean;
}) {
  const parts = useMemo(() => build(zone), [zone]);
  const arm = useRef<T.Group>(null),
    glow = useRef<T.MeshBasicMaterial>(null);
  const phase = useRef(0);
  const { id } = zone;
  useFrame((_, dt) => {
    const g = arm.current;
    if (!g) return;
    const inspecting = !tour && viewer.id === id;
    const boost = inspecting && viewer.until > performance.now();
    const near = inspecting || useGame.getState().activeZone === id;
    if (!motion.reduced)
      phase.current += Math.min(dt, 0.1) * (boost ? 4.2 : near ? 1.15 : 0.48);
    const t = phase.current;
    if (glow.current)
      glow.current.color.setScalar(
        boost ? 2.35 : near ? 1.35 + 0.25 * Math.sin(t * 2) : 0.9,
      );
    switch (id) {
      case "projects":
        g.position.x = 0.22 * Math.sin(t * 3);
        break;
      case "quest": {
        const u =
          inspecting && !boost && viewer.milestone >= 0
            ? viewer.milestone
            : 0.5 - 0.5 * Math.cos(t);
        g.position.set(6.5 * u - 3.25, 2.3 + 4 * u, -1.22);
        break;
      }
      case "resume":
        g.position.y = 2.6 + 1.53 * Math.sin(t);
        break;
      case "cinema":
        g.position.x = 0.26 * Math.sin(t * 3);
        break;
      case "hire":
        g.position.set(
          0.84 * Math.cos(t),
          0.49 * Math.sin(t),
          0.36 * Math.sin(t),
        );
        g.rotation.z = 0.13 * Math.cos(t);
        break;
      default:
        g.rotation.y = t * 0.69;
    }
  });
  return (
    <group>
      {parts.slice(0, 2).map(
        (geo, i) =>
          geo && (
            <mesh key={i} geometry={geo}>
              {i ? (
                <meshBasicMaterial vertexColors toneMapped={false} />
              ) : (
                <meshStandardMaterial
                  vertexColors
                  roughness={0.45}
                  metalness={0.31}
                />
              )}
            </mesh>
          ),
      )}
      <group ref={arm}>
        {parts.slice(2).map(
          (geo, i) =>
            geo && (
              <mesh key={i} geometry={geo}>
                {i ? (
                  <meshBasicMaterial
                    ref={glow}
                    vertexColors
                    toneMapped={false}
                  />
                ) : (
                  <meshStandardMaterial
                    vertexColors
                    roughness={0.33}
                    metalness={0.38}
                  />
                )}
              </mesh>
            ),
        )}
      </group>
    </group>
  );
}
