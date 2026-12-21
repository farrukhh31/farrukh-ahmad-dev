"use client";
import { useMemo } from "react";
import * as T from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { BRIDGES, PLATFORMS } from "@/lib/game/layout";

// Bake the small scenery pieces into a single vertex-coloured mesh per scene.
function scenery(preview: boolean) {
  const parts: T.BufferGeometry[] = [];
  const pine = "#166858",
    wood = "#75442d",
    snow = "#fff3d4",
    red = "#f45128",
    ink = "#18384a",
    sun = "#ffbf3e";
  function add(
    shape: T.BufferGeometry,
    c: string,
    x: number,
    y: number,
    z: number,
    angle = 0,
    tilt = 0,
  ) {
    const g = shape.index ? shape.toNonIndexed() : shape;
    g.deleteAttribute("uv");
    g.rotateZ(tilt).rotateY(angle).translate(x, y, z);
    const rgb = new T.Color(c),
      colors = new Float32Array(g.attributes.position.count * 3);
    for (let i = 0; i < colors.length; i += 3) rgb.toArray(colors, i);
    g.setAttribute("color", new T.BufferAttribute(colors, 3));
    parts.push(g);
  }
  function cyl(
    c: string,
    x: number,
    y: number,
    z: number,
    top: number,
    bottom: number,
    h: number,
    n = 10,
  ) {
    add(new T.CylinderGeometry(top, bottom, h, n), c, x, y, z);
  }
  function box(
    c: string,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    a = 0,
    t = 0,
  ) {
    add(new T.BoxGeometry(w, h, d), c, x, y, z, a, t);
  }
  function stone(
    c: string,
    x: number,
    y: number,
    z: number,
    w: number,
    h = w,
    d = w,
  ) {
    add(new T.DodecahedronGeometry(1).scale(w, h, d), c, x, y, z, x * 3);
  }
  function tree(x: number, z: number, k: number) {
    stone("#64933f", x, 0.01, z, k * 0.77, 0.045, k * 0.61);
    cyl(wood, x, 0.49 * k, z, 0.095 * k, 0.16 * k, k, 6);
    for (let j = 0; j < 3; j++)
      cyl(
        [pine, "#25825a", "#51ab57"][j],
        x,
        k * (0.93 + j * 0.51),
        z,
        0.035 * k,
        (0.84 - j * 0.15) * k,
        1.24 * k,
        8,
      );
  }
  function tower(x: number, z: number, k: number) {
    for (let j = 0; j < 5; j++)
      cyl(
        j % 2 ? red : snow,
        x,
        (j + 0.5) * 0.62 * k,
        z,
        (0.84 - j * 0.07) * k,
        (0.91 - j * 0.07) * k,
        0.625 * k,
        12,
      );
    for (const [y, r, h, c] of [
      [0.12, 1, 0.24, ink],
      [3.14, 0.82, 0.16, ink],
      [3.55, 0.456, 0.71, sun],
      [3.94, 0.69, 0.1, ink],
      [4.44, 0.047, 0.72, ink],
    ] as const)
      cyl(c, x, y * k, z, r * k, r * k, h * k, 12);
    for (let i = 0; i < 8; i++)
      cyl(
        ink,
        x + Math.sin(i * 0.785) * k * 0.47,
        3.55 * k,
        z + Math.cos(i * 0.785) * k * 0.47,
        0.039 * k,
        0.039 * k,
        0.74 * k,
        6,
      );
    cyl(red, x, 4.18 * k, z, 0.12 * k, 0.83 * k, 0.5 * k, 12);
    box(red, x + 0.32 * k, 4.69 * k, z, 0.6 * k, 0.25 * k, 0.04 * k);
    box(ink, x, 0.41 * k, z + 0.86 * k, 0.45 * k, 0.82 * k, 0.13 * k);
    for (let j = 1; j < 3; j++)
      box(
        ink,
        x,
        1.25 * j * k,
        z + (0.92 - j * 0.14) * k,
        0.2 * k,
        0.31 * k,
        0.1 * k,
      );
  }
  function island(x: number, z: number, r: number) {
    cyl("#89be4c", x, -0.17, z, r * 0.98, r, 0.34, 32);
    cyl("#648c42", x, -0.43, z, r, r * 0.97, 0.19, 32);
    for (let j = 0; j < 4; j++)
      cyl(
        ["#c58a54", "#ab724c", "#88563f", "#6c4738"][j],
        x,
        -0.51 - r * (0.12 + j * 0.24),
        z,
        r * (0.978 - j * 0.21),
        r * (0.77 - j * 0.21),
        r * 0.244,
        14,
      );
    for (let j = 0; j < 18; j++) {
      const a = j * 2.4;
      stone(
        j % 2 ? "#b37950" : "#925e45",
        x + r * 0.754 * Math.sin(a),
        -0.51 - r * (0.18 + (j % 3) * 0.083),
        z + r * 0.754 * Math.cos(a),
        r * 0.21,
        r * 0.27,
        r * 0.21,
      );
    }
  }
  function garden(x: number, z: number, k: number) {
    for (let i = 0; i < 7; i++) {
      const a = 2.4 * i,
        xx = x + Math.cos(a) * k * 0.49,
        zz = z + Math.sin(a) * k * 0.4;
      stone(
        i % 2 ? "#4e9d47" : "#79ad36",
        xx,
        0.13 * k,
        zz,
        k * 0.3,
        k * 0.29,
        k * 0.28,
      );
      stone([snow, sun, red][i % 3], xx, 0.406 * k, zz, 0.086 * k);
    }
  }
  if (preview) {
    island(0, 0, 2.38);
    tower(1.04, -1.12, 0.666);
    tree(-1.47, -0.66, 0.92);
    tree(-1.85, 0.11, 0.59);
    tree(-0.82, -1.65, 0.72);
    tree(1.84, -0.05, 0.46);
    garden(1.47, 0.69, 0.86);
    garden(-1.38, 0.85, 0.79);
    garden(0.84, 1.71, 0.56);
    for (let i = 0; i < 5; i++)
      stone(
        "#edcd89",
        0.36 - i * 0.16,
        0.014,
        1.94 - i * 0.54,
        0.48,
        0.039,
        0.265,
      );
    for (let i = 0; i < 9; i++)
      stone(
        snow,
        Math.cos(i * 2.4) * 4.2,
        1 + (i % 4) * 0.54,
        -3.5 - (i % 3),
        1.14,
        0.35,
        0.54,
      );
  } else {
    for (const [index, p] of PLATFORMS.entries()) {
      const { x, z, r } = p;
      island(x, z, r);
      cyl("#d8b47e", x, 0.008, z, r * 0.515, r * 0.515, 0.03, 36);
      const paths = BRIDGES.filter((b) => b.a === p || b.b === p).map((b) =>
        b.a === p ? b.b : b.a,
      );
      for (const q of paths) {
        const a = Math.atan2(q.x - x, q.z - z);
        for (let i = 0; i < 7; i++) {
          const d = r * (0.51 + i * 0.074);
          box(
            i % 2 ? "#ebc990" : "#e7c186",
            x + d * Math.sin(a),
            0.016,
            z + d * Math.cos(a),
            2.55,
            0.045,
            r * 0.075,
            a,
          );
        }
      }
      for (let j = 0; j < 22; j++) {
        const a = ((j + 0.35) * Math.PI) / 11,
          dx = Math.sin(a) * r * 0.824,
          dz = Math.cos(a) * r * 0.824;
        if (
          paths.some((q) => {
            const u = q.x - x,
              v = q.z - z;
            return (
              dx * u + dz * v > 0 &&
              Math.abs(dx * v - dz * u) / Math.hypot(u, v) < 2.1
            );
          })
        )
          continue;
        const X = x + dx,
          Z = z + dz;
        if (
          !index &&
          Math.abs(Math.abs(X) - 6.6) < 1.65 &&
          Math.abs(Z - 4.78) < 1.4
        )
          continue;
        if (j % 3 === 0 || (!index && j % 2 === 0))
          tree(X, Z, 0.87 + ((j + index) % 4) * 0.24);
        else if (j % 3 === 1) garden(X, Z, 1.16);
        else {
          stone("#8d967c", X, 0.18, Z, 0.67, 0.52, 0.52);
          stone("#b5ad91", X + 0.45, 0.12, Z + 0.3, 0.38, 0.32, 0.34);
        }
      }
    }
    for (const b of BRIDGES) {
      const n = Math.ceil(b.length / 0.52),
        a = b.rotY;
      for (let i = 0; i < n; i++) {
        const d = (i + 0.5) / n - 0.5,
          x = b.cx + d * (b.ex - b.sx),
          z = b.cz + d * (b.ez - b.sz);
        box(
          ["#bb7646", "#ca8b57", "#da9861"][i % 3],
          x,
          -0.045,
          z,
          3,
          0.15,
          b.length / n - 0.016,
          a,
        );
        if (i % 4 === 0 || i === n - 1)
          for (const s of [-1, 1]) {
            const X = x + s * 1.4 * Math.cos(a),
              Z = z - s * 1.4 * Math.sin(a);
            cyl(wood, X, 0.32, Z, 0.098, 0.116, 1.1, 7);
            cyl(sun, X, 0.9, Z, 0.098, 0.098, 0.1, 7);
          }
      }
      for (const s of [-1, 1])
        box(
          wood,
          b.cx + s * 1.4 * Math.cos(a),
          0.68,
          b.cz - s * 1.4 * Math.sin(a),
          0.098,
          0.1,
          b.length,
          a,
        );
    }
    // Plaza market sits between the radial bridge approaches.
    tower(0, 0, 1.18);
    for (const sign of [-1, 1]) {
      const x = sign * 6.6,
        z = 4.78;
      const accent = sign === 1 ? red : pine;
      box(wood, x, 0.59, z, 2.55, 1.18, 1.31);
      for (let j = -4; j <= 4; j++) {
        const xx = x + j * 0.31,
          cloth = j % 2 ? snow : accent;
        box(cloth, xx, 2.78, z, 0.312, 0.16, 2.09);
        box(cloth, xx, 2.59, z + 1, 0.312, 0.31, 0.12);
        stone(cloth, xx, 2.45, z + 1, 0.165, 0.139, 0.069);
        box(
          j % 2 ? "#b77940" : "#d99757",
          xx,
          0.58,
          z + 0.663,
          0.293,
          1.1,
          0.085,
        );
        for (let row = 0; row < 3; row++)
          stone(
            [red, sun, "#9dbe43"][Math.floor((j + 4) / 3)],
            xx,
            1.39,
            z + 0.34 - row * 0.31,
            0.166,
          );
      }
      box(wood, x, 1.2, z, 2.88, 0.16, 1.55);
      for (const side of [-1, 1]) {
        cyl(wood, x + side * 1.18, 1.9, z, 0.075, 0.075, 1.7);
        garden(x + side * 1.12, z + 1.04, 0.88);
      }
      for (let j = 0; j < 7; j++) {
        const xx = x * (0.24 + j * 0.114);
        const y = 3.74 - j * 0.14 - 0.52 * Math.sin(j * 0.524);
        cyl(ink, xx, y, 3.51 + j * 0.15, 0.036, 0.036, 0.28, 6);
        stone(sun, xx, y - 0.2, 3.51 + j * 0.15, 0.124);
        if (j > 0) {
          const prev = 3.74 - (j - 1) * 0.14 - 0.52 * Math.sin((j - 1) * 0.524);
          box(
            wood,
            xx - x * 0.057,
            (prev + y) / 2 + 0.13,
            3.435 + j * 0.15,
            0.88,
            0.036,
            0.04,
            -sign * 0.196,
            sign * Math.atan((y - prev) / 0.77),
          );
        }
      }
      cyl(wood, sign * 1.59, 1.96, 3.51, 0.069, 0.088, 3.92, 8);
      garden(sign * 1.59, 3.51, 1.25);
      tree(sign * 4.98, -3.64, 1.98);
      garden(sign * 4.98, -2.58, 1.42);
    }
    for (let j = 0; j < 7; j++) {
      const a = j * 2.4,
        x = 56 * Math.sin(a),
        z = 56 * Math.cos(a);
      island(x, z, 4);
      tree(x - 2, z, 1.3);
      tower(x + 1, z, 1.5);
    }
  }
  return mergeGeometries(parts);
}
export default function Coast({ preview = false }: { preview?: boolean }) {
  const geo = useMemo(() => scenery(preview), [preview]);
  return (
    <mesh geometry={geo}>
      <meshStandardMaterial vertexColors roughness={0.92} flatShading />
    </mesh>
  );
}
