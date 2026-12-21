"use client";
import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { motion } from "@/lib/game/atmosphere";
import { strips } from "@/lib/game/boots";
import Transit from "./Transit";
import {
  facilities,
  gates,
  usePort,
  LIMIT,
  RACE_RADIUS,
} from "@/lib/game/port";
import * as T from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { BRIDGES, PLATFORMS, bayOffset } from "@/lib/game/layout";

// Bake the small scenery pieces into a single vertex-coloured mesh per scene.
function scenery(preview: boolean) {
  const parts: T.BufferGeometry[] = [];
  const grey = "#707584",
    wood = "#a84429",
    snow = "#ece5d8",
    red = "#f45128",
    ink = "#202338",
    sun = "#ffc641";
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
  const light = "#8deaff";
  function band(
    x: number,
    z: number,
    r: number,
    width: number,
    c: string,
    y = 0.048,
    n = 64,
  ) {
    add(new T.RingGeometry(r - width, r, n).rotateX(-Math.PI / 2), c, x, y, z);
  }
  function crate(x: number, z: number, k: number, c: string) {
    box(ink, x, 0.49 * k, z, 1.52 * k, 0.97 * k, k);
    box(c, x, 0.51 * k, z, 1.44 * k, 0.86 * k, 1.035 * k);
    for (const s of [-1, 1])
      box(grey, x + s * 0.54 * k, 0.51 * k, z, 0.093 * k, 1.02 * k, 1.08 * k);
    box(
      snow,
      x - 0.22 * k,
      0.64 * k,
      z + 0.529 * k,
      0.32 * k,
      0.16 * k,
      0.02 * k,
    );
  }
  function antenna(x: number, z: number, k: number) {
    cyl(ink, x, k * 1.6, z, 0.055 * k, 0.1 * k, k * 3.2);
    for (let j = 0; j < 3; j++)
      cyl(
        j % 2 ? snow : red,
        x,
        k * (2 + j * 0.37),
        z,
        0.1 * k,
        0.1 * k,
        0.38 * k,
      );
    stone(sun, x, k * 3.22, z, 0.145 * k);
  }
  function solar(x: number, z: number, k: number) {
    cyl(grey, x, 0.87 * k, z, 0.094 * k, 0.19 * k, 1.72 * k);
    box(ink, x, 1.77 * k, z, 3.86 * k, 0.15 * k, 2.52 * k, 0, 0.32);
    for (let i = -2; i <= 2; i++)
      for (let j = -1; j <= 1; j++)
        box(
          i % 2 ? "#4871ab" : "#364676",
          x + (i * 0.709 - 0.04) * k,
          (1.87 + i * 0.236) * k,
          z + j * 0.815 * k,
          0.701 * k,
          0.095 * k,
          0.77 * k,
          0,
          0.32,
        );
  }
  function rover(x: number, z: number, k: number) {
    box(grey, x, 0.52 * k, z, 2.64 * k, 0.54 * k, 1.36 * k);
    box(snow, x, 0.94 * k, z, 1.84 * k, 0.46 * k, 1.29 * k);
    box(ink, x + 0.12 * k, 1.39 * k, z, 1.18 * k, 0.49 * k, 1.15 * k);
    box(red, x + 0.12 * k, 1.68 * k, z, 1.36 * k, 0.12 * k, 1.26 * k);
    for (const s of [-1, 1]) {
      for (let j = -1; j <= 1; j++) {
        const tire = new T.CylinderGeometry(
          0.388 * k,
          0.388 * k,
          0.345 * k,
          10,
        ).rotateX(Math.PI / 2);
        add(tire, ink, x + j * 0.96 * k, 0.415 * k, z + s * 0.827 * k);
        add(
          new T.CylinderGeometry(0.211 * k, 0.211 * k, 0.36 * k, 8).rotateX(
            Math.PI / 2,
          ),
          sun,
          x + j * 0.96 * k,
          0.415 * k,
          z + s * 0.827 * k,
        );
      }
      box(
        light,
        x + 1.32 * k,
        0.58 * k,
        z + s * 0.43 * k,
        0.08 * k,
        0.16 * k,
        0.35 * k,
      );
    }
    antenna(x - 1.09 * k, z, k * 0.69);
  }
  function tanks(x: number, z: number, k: number) {
    for (let j = -1; j <= 1; j++) {
      const X = x + j * 1.56 * k;
      cyl(snow, X, 1.53 * k, z, 0.697 * k, 0.697 * k, 3 * k, 12);
      stone(grey, X, 3.01 * k, z, 0.72 * k, 0.48 * k, 0.72 * k);
      for (let o = 0; o < 4; o++)
        cyl(
          o === 2 ? red : ink,
          X,
          (0.28 + o * 0.84) * k,
          z,
          0.723 * k,
          0.723 * k,
          (o === 2 ? 0.52 : 0.1) * k,
          12,
        );
    }
  }
  if (preview) {
    cyl(ink, 0, -0.35, 0, 2.42, 2.05, 0.7, 12);
    cyl(grey, 0, -0.74, 0, 2.08, 1.38, 0.38, 12);
    cyl(red, 0, -0.51, 0, 2.28, 2.23, 0.12, 12);
    band(0, 0, 2.21, 0.095, snow, 0.017, 12);
    band(0, 0, 1.65, 0.04, sun, 0.018, 32);
    solar(-1.29, -0.83, 0.57);
    antenna(-1.69, -1.08, 1);
    rover(1.45, 0.63, 0.44);
    crate(-1.53, 0.89, 0.53, red);
    crate(-1.16, 1.44, 0.378, sun);
    for (let i = 0; i < 36; i++) {
      const a = (i * Math.PI) / 18;
      box(
        i % 3 === 0 ? light : ink,
        2.32 * Math.sin(a),
        -0.263,
        2.32 * Math.cos(a),
        0.185,
        0.115,
        0.076,
        a,
      );
    }
  } else {
    cyl("#c97755", 0, -0.49, 0, 420, 420, 0.84, 128);
    cyl("#bc6344", 0, -0.034, 0, LIMIT + 1, LIMIT + 1, 0.064, 128);
    for (let i = 0; i < 164; i++) {
      const a = i * 2.4,
        r = 245 + (i % 4) * 15,
        h = 9 + (i % 9) * 4.7,
        x = Math.sin(a) * r,
        z = Math.cos(a) * r;
      cyl(i % 3 ? "#ae503d" : "#873e35", x, h * 0.41, z, 4 + (i % 6), 14, h, 7);
      cyl("#de8660", x, h * 0.92, z, 3.7 + (i % 6), 4.4 + (i % 6), 0.87, 7);
      stone(
        "#8a4539",
        Math.sin(a) * 230,
        0.75,
        Math.cos(a) * 230,
        3,
        1 + (i % 5),
        2.9,
      );
    }
    for (let i = 0; i < 780; i++) {
      const a = i * 2.4,
        r = 15 + ((i * 43.237) % 202);
      stone(
        i % 2 ? "#ae503c" : "#db855e",
        Math.sin(a) * r,
        -0.02,
        Math.cos(a) * r,
        0.25 + (i % 4) * 0.2,
        0.06,
        0.23 + (i % 3) * 0.192,
      );
    }
    for (const p of PLATFORMS) {
      const { x, z, r } = p;
      cyl(ink, x, -0.12, z, r, r, 0.302, 32);
      band(x, z, r - 0.35, 0.15, snow, 0.044, 32);
      band(x, z, r - 0.66, 0.22, red, 0.043, 32);
      band(x, z, r - 1.26, 0.036, grey, 0.041, 32);
      for (let j = 0; j < 48; j++) {
        const a = (j * Math.PI) / 24;
        box(
          j % 4 ? grey : sun,
          x + Math.sin(a) * (r - 1),
          0.041,
          z + Math.cos(a) * (r - 1),
          0.066,
          0.012,
          j % 4 ? 0.18 : 0.42,
          a,
        );
      }
    }
    // Each service bay sits diagonally behind its exhibit, outside the three approaches.
    // Bake the bays into the main spaceport mesh instead of adding per-prop draw calls.
    for (const p of PLATFORMS) {
      const base = p.id === "plaza",
        yaw = base ? 0 : Math.atan2(-p.x, -p.z),
        c = Math.cos(yaw),
        s = Math.sin(yaw);
      const X = (u: number, v: number) => p.x + c * u + s * v;
      const Z = (u: number, v: number) => p.z - s * u + c * v;
      const tile = (
        color: string,
        u: number,
        y: number,
        v: number,
        w: number,
        h: number,
        d: number,
        tilt = 0,
      ) => box(color, X(u, v), y, Z(u, v), w, h, d, yaw, tilt);
      const drum = (
        color: string,
        u: number,
        y: number,
        v: number,
        r: number,
        h: number,
        top = r,
      ) => cyl(color, X(u, v), y, Z(u, v), top, r, h, 12);
      const tone = base ? red : p.color;
      const arc = (
        radius: number,
        start: number,
        sweep: number,
        width: number,
        color: string,
        y: number,
      ) =>
        add(
          new T.RingGeometry(
            radius - width,
            radius,
            24,
            1,
            start,
            sweep,
          ).rotateX(-Math.PI / 2),
          color,
          p.x,
          y,
          p.z,
          yaw,
        );
      for (let j = 0; j < 12; j++) {
        const a = (j * Math.PI) / 6;
        arc(p.r - 1.54, a + 0.035, 0.45, 0.36, j % 3 ? "#393c51" : tone, 0.054);
        arc(p.r - 2.04, a, 0.48, 0.04, light, 0.056);
        arc(p.r - 0.16, a + 0.02, 0.17, 0.07, tone, 0.052);
      }
      // Recessed hatches, radial fasteners, contrasting runway thresholds.
      for (let i = 0; i < 16; i++) {
        const a = (i * Math.PI) / 8;
        arc(
          p.r - 2.21,
          a + 0.016,
          0.36,
          0.73,
          i % 2 ? "#30384a" : "#252d41",
          0.059,
        );
        arc(p.r - 2.39, a + 0.036, 0.056, 0.14, i % 4 ? grey : tone, 0.061);
      }
      for (const side of [-1, 1]) {
        for (let j = 0; j < 4; j++) {
          tile(
            j === 0 ? tone : light,
            side * 1.58,
            0.081,
            p.r - 1.63 - j * 0.39,
            0.41,
            0.023,
            0.133,
          );
        }
        for (const k of [-1, 1]) {
          const x = side * (p.r - 2.55),
            z = k * 0.94;
          tile(ink, x, 0.079, z, 1.26, 0.026, 1.54);
          for (let j = 0; j < 6; j++)
            tile(
              j === 0 ? tone : grey,
              x,
              0.099,
              z - 0.53 + 0.209 * j,
              0.98,
              0.019,
              0.071,
            );
        }
      }
      if (base) {
        // Paired approach lines converge on the launch cradle.
        for (const side of [-1, 1]) {
          tile(ink, side * 1.75, 0.087, 6.42, 0.32, 0.018, 4.42);
          for (let j = 0; j < 9; j++)
            tile(
              j % 3 ? light : red,
              side * 1.75,
              0.106,
              4.51 + j * 0.48,
              0.12,
              0.024,
              0.34,
            );
          const x = side * 6.05;
          for (let j = 0; j < 3; j++) {
            tile(ink, x, 1.25 + j * 0.55, -3.43, 1.1, 0.37, 0.13);
            tile(
              j === 2 ? light : sun,
              x,
              1.25 + j * 0.55,
              -3.35,
              0.79,
              0.082,
              0.045,
            );
          }
          for (const k of [-1, 1]) {
            tile(grey, x + k * 0.73, 2.16, -4.01, 0.09, 4.18, 0.11);
            tile(red, x + k * 0.73, 4.31, -4.01, 0.14, 0.32, 0.15);
          }
        }
        // Service cradle, radial rails and a pair of insulated propellant tanks.
        drum(ink, 0, 0.09, 0, 2.45, 0.19);
        band(0, 0, 2.32, 0.12, light, 0.193);
        for (let j = 0; j < 16; j++) {
          const a = (j * Math.PI) / 8;
          box(
            j % 2 ? red : snow,
            Math.sin(a) * 2.85,
            0.071,
            Math.cos(a) * 2.85,
            0.24,
            0.036,
            0.59,
            a,
          );
        }
        for (const k of [-1, 1]) {
          const { u: offset, v } = bayOffset(p),
            u = k * offset;
          drum(ink, u, 0.17, v, 1.28, 0.34);
          drum(snow, u, 1.77, v, 0.91, 3);
          drum(grey, u, 3.44, v, 0.92, 0.37, 0.46);
          drum(red, u, 3.79, v, 0.37, 0.4);
          for (const y of [0.53, 1.17, 2.69, 3.12])
            drum(
              y === 2.69 ? red : ink,
              u,
              y,
              v,
              0.94,
              y === 2.69 ? 0.52 : 0.12,
            );
          tile(ink, u - k * 0.99, 1.5, v, 0.15, 3, 0.2);
          tile(light, u, 1.88, v + 0.917, 0.22, 0.78, 0.05);
          for (const h of [0.24, 0.54])
            tile(h > 0.3 ? grey : red, u, h, v + 1.27, 2.39, 0.18, 0.17);
          for (let i = 0; i < 5; i++)
            tile(
              i % 2 ? red : snow,
              k * (2.22 + i * 0.19),
              0.06,
              4.88,
              0.106,
              0.02,
              1.12,
            );
        }
        continue;
      }
      const { u, v } = bayOffset(p);
      for (const k of [-1, 1]) {
        const x = u * k;
        drum(ink, x, 0.12, v, 1.8, 0.28);
        drum(grey, x, 0.29, v, 1.59, 0.14);
        drum(ink, x, 0.39, v, 1.55, 0.08);
        drum(tone, x, 0.455, v, 1.34, 0.07);
        drum(ink, x, 0.51, v, 1.26, 0.05);
        tile(ink, x, 0.73, v + 1.21, 1.87, 0.58, 0.27);
        tile(light, x, 0.83, v + 1.36, 1.43, 0.09, 0.038);
        // Perimeter identification lights and inset deck markings.
        for (let i = 0; i < 3; i++)
          tile(
            i === 1 ? tone : snow,
            k * (2.16 + i * 0.25),
            0.061,
            3.34,
            0.13,
            0.016,
            0.72,
          );
        // Equipment housings sit inside each bay's existing collision envelope.
        for (const side of [-1, 1]) {
          tile(grey, x + side * 1.13, 0.92, v + 0.62, 0.18, 1.01, 0.19);
          tile(tone, x + side * 1.13, 1.48, v + 0.62, 0.19, 0.16, 0.2);
        }
        for (let j = 0; j < 6; j++)
          tile(
            j % 3 ? snow : tone,
            x - 0.61 + j * 0.25,
            0.62,
            v + 1.363,
            0.14,
            0.09,
            0.039,
          );
        switch (p.id) {
          case "about": // twin observatory domes
            drum(snow, x, 1.25, v, 1.11, 1.46);
            drum(ink, x, 1.62, v, 1.13, 0.51);
            drum(light, x, 1.57, v, 1.15, 0.09);
            add(
              new T.SphereGeometry(1.08, 12, 5, 0, Math.PI * 2, 0, Math.PI / 2),
              tone,
              X(x, v),
              2,
              Z(x, v),
            );
            drum(ink, x, 3.24, v, 0.065, 0.71);
            drum(sun, x, 3.63, v, 0.11, 0.14);
            break;
          case "skills": // crystal nurseries
            for (let i = -1; i <= 1; i++) {
              const h = i === 0 ? 3.6 : 1.85;
              drum(grey, x + i * 0.68, 0.8, v, 0.41, 0.55);
              drum(
                i ? light : tone,
                x + i * 0.68,
                1.06 + h / 2,
                v,
                0.4,
                h,
                0.14,
              );
              drum(snow, x + i * 0.68, 1.21 + h, v, 0.14, 0.32, 0);
            }
            break;
          case "projects": // arcade towers and pixel glyph
            tile(ink, x, 2.25, v, 2.36, 3.55, 1.3);
            for (const i of [-1, 1])
              tile(tone, x + i * 1.13, 2.28, v + 0.66, 0.11, 3.6, 0.13);
            for (let j = 0; j < 5; j++)
              for (let i = -2; i <= 2; i++)
                if (
                  ["01010", "11111", "10101", "11111", "10001"][j][i + 2] ===
                  "1"
                )
                  tile(
                    j === 2 ? light : tone,
                    x + i * 0.34,
                    3.41 - j * 0.35,
                    v + 0.67,
                    0.31,
                    0.32,
                    0.09,
                  );
            tile(grey, x, 1.28, v + 0.82, 1.91, 0.2, 0.56);
            drum(red, x - 0.48, 1.56, v + 0.92, 0.11, 0.32);
            break;
          case "quest": // stepped milestones
            for (let i = -1; i <= 1; i++) {
              const h = 2 + i * 0.94;
              tile(grey, x + i * 0.72 * k, 0.55 + h / 2, v, 0.64, h, 1.32);
              tile(tone, x + i * 0.72 * k, h + 0.61, v, 0.67, 0.16, 1.35);
              tile(ink, x + i * 0.72 * k, h + 0.31, v + 0.67, 0.38, 0.22, 0.06);
            }
            drum(ink, x + 0.73 * k, 4.28, v, 0.042, 1.73);
            tile(tone, x + 1.16 * k, 4.83, v, 0.85, 0.49, 0.08);
            break;
          case "trophy": // freestanding gold medals
            drum(snow, x, 1.07, v, 0.78, 1.16, 0.48);
            drum(ink, x, 1.78, v, 0.91, 0.3);
            add(
              new T.TorusGeometry(0.93, 0.14, 6, 24),
              sun,
              X(x, v),
              2.99,
              Z(x, v),
              yaw,
            );
            add(new T.OctahedronGeometry(0.65), tone, X(x, v), 3, Z(x, v), yaw);
            break;
          case "resume": // flight archive
            tile(ink, x, 2.03, v, 2.02, 3, 1.36);
            for (let j = 0; j < 5; j++) {
              tile(
                j === 3 ? tone : snow,
                x,
                1 + j * 0.54,
                v + 0.18,
                1.84,
                0.46,
                1.27,
              );
              tile(ink, x, 1 + j * 0.54, v + 0.83, 0.56, 0.085, 0.08);
            }
            tile(tone, x, 3.65, v, 2.18, 0.17, 1.54);
            break;
          case "cinema": // speaker stacks
            tile(ink, x, 2.52, v, 1.83, 4.08, 1.28);
            for (let j = 0; j < 2; j++)
              for (const r of [0.77, 0.61, 0.3])
                add(
                  new T.CylinderGeometry(r, r, 0.09, 16).rotateX(Math.PI / 2),
                  r === 0.77 ? tone : r === 0.61 ? "#41465a" : ink,
                  X(x, v + 0.68 + (0.8 - r) * 0.23),
                  1.72 + j * 1.82,
                  Z(x, v + 0.68 + (0.8 - r) * 0.23),
                  yaw,
                );
            break;
          case "oracle": // data racks
            tile(ink, x, 2.66, v, 2.03, 4.3, 1.55);
            for (let j = 0; j < 10; j++) {
              tile(grey, x, 1.06 + j * 0.36, v + 0.8, 1.79, 0.27, 0.08);
              tile(
                j % 3 ? tone : light,
                x - 0.51,
                1.06 + j * 0.36,
                v + 0.86,
                0.49,
                0.075,
                0.08,
              );
              tile(ink, x + 0.42, 1.06 + j * 0.36, v + 0.86, 0.65, 0.1, 0.08);
            }
            break;
          case "hire": // loading derricks
            tile(tone, x, 2.62, v, 0.39, 4.19, 0.53);
            tile(ink, x - 0.69 * k, 4.61, v, 2.42, 0.34, 0.5);
            tile(sun, x - 0.58 * k, 4.79, v, 2.61, 0.11, 0.52);
            tile(grey, x - 1.6 * k, 3.81, v, 0.055, 1.46, 0.06);
            tile(snow, x - 1.6 * k, 2.74, v, 0.84, 0.87, 0.87);
            tile(red, x - 1.6 * k, 2.74, v, 0.21, 0.9, 0.91);
            break;
          case "comms": // relay masts
            drum(snow, x, 2.38, v, 0.45, 3.78, 0.18);
            for (let j = 0; j < 4; j++)
              drum(
                j % 2 ? tone : ink,
                x,
                3.12 + j * 0.49,
                v,
                1.03 - j * 0.18,
                0.17,
              );
            drum(snow, x, 5.05, v, 0.065, 1.1);
            drum(red, x, 5.68, v, 0.14, 0.21);
            break;
        }
      }
    }
    // Pairs of low approach lights on the radial and circular runways.
    for (const b of BRIDGES)
      for (const k of [-1, 1]) {
        const c = Math.cos(b.rotY),
          s = Math.sin(b.rotY);
        for (let d = 5; d < b.length - 2; d += 10) {
          const x = b.sx + s * d + k * 2.38 * c,
            z = b.sz + c * d - k * 2.38 * s;
          box(ink, x, 0.17, z, 0.33, 0.34, 1.5, b.rotY);
          box(
            d < b.length / 2 ? light : b.b.color,
            x,
            0.37,
            z,
            0.24,
            0.105,
            1.24,
            b.rotY,
          );
        }
      }
    for (const b of BRIDGES) {
      box("#4b4651", b.cx, -0.04, b.cz, 4.5, 0.105, b.length, b.rotY);
      for (let s = -1; s <= 1; s++) {
        const x = b.cx + s * 2 * Math.cos(b.rotY),
          z = b.cz - s * 2 * Math.sin(b.rotY);
        if (s) box(snow, x, 0.019, z, 0.097, 0.01, b.length, b.rotY);
        else
          for (let j = 0; j < b.length - 1; j += 2.5) {
            const d = j + 1 - b.length / 2;
            box(
              sun,
              x + d * Math.sin(b.rotY),
              0.023,
              z + d * Math.cos(b.rotY),
              0.115,
              0.012,
              1.19,
              b.rotY,
            );
          }
      }
    }
    for (let i = 0; i < 10; i++) {
      const a = (i * Math.PI) / 5;
      box(
        "#615461",
        Math.sin(a) * 150,
        -0.03,
        Math.cos(a) * 150,
        4,
        0.079,
        71,
        a,
      );
      for (let d = 115; d < 185; d += 2)
        box(snow, Math.sin(a) * d, 0.016, Math.cos(a) * d, 0.14, 0.02, 1, a);
    }
    band(0, 0, RACE_RADIUS + 9, 18, "#373340", 0.023, 144);
    for (const r of [RACE_RADIUS - 8.6, RACE_RADIUS + 8.6, LIMIT])
      band(0, 0, r, 0.23, r === LIMIT ? ink : sun, 0.038, 144);
    for (let j = 0; j < 300; j++) {
      const a = (j * Math.PI) / 150;
      box(
        snow,
        RACE_RADIUS * Math.sin(a),
        0.04,
        RACE_RADIUS * Math.cos(a),
        1.65,
        0.02,
        0.117,
        a,
      );
      box(
        j % 2 ? red : snow,
        (LIMIT + 0.6) * Math.sin(a),
        0.42,
        (LIMIT + 0.6) * Math.cos(a),
        4.65,
        0.87,
        0.54,
        a,
      );
      if (j % 10 === 0)
        antenna((LIMIT + 1) * Math.sin(a), (LIMIT + 1) * Math.cos(a), 0.88);
    }
    // Cyan speed markings on both directions of every spoke and connecting road.
    for (const { x, z, a } of strips) {
      box(ink, x, 0.025, z, 4, 0.016, 5, a);
      for (const side of [-1, 1]) {
        for (const d of [-1.5, 0, 1.5]) {
          box(
            light,
            x + Math.cos(a) * side * 0.79 + Math.sin(a) * d,
            0.04,
            z - Math.sin(a) * side * 0.79 + Math.cos(a) * d,
            1.86,
            0.015,
            0.35,
            a + side * 0.44,
          );
        }
      }
    }
    // Guideway and underside running lights. The top of a full lift stays below the rail.
    for (const y of [15.7, 16.05, 16.4]) {
      add(
        new T.TorusGeometry(68, y === 16.05 ? 0.44 : 0.24, 6, 160).rotateX(
          Math.PI / 2,
        ),
        y === 16.05 ? ink : light,
        0,
        y,
        0,
      );
    }
    for (const { x, z, kind } of facilities) {
      if (Math.abs(Math.hypot(x, z) - 68) < 0.1) {
        cyl(ink, x, 8, z, 0.53, 0.81, 16);
        for (const y of [7, 12, 15.1]) cyl(sun, x, y, z, 0.83, 0.83, 0.49);
        cyl(grey, x, 15.12, z, 1.8, 0.9, 1.1);
        continue;
      }
      if (kind === 5) {
        // Glass growing stations with raised planting beds.
        cyl(ink, x, 0.46, z, 3.68, 3.89, 0.94, 16);
        for (let j = -1; j <= 1; j++) {
          box(wood, x, 1, z + j * 1.55, 4.35, 0.43, 1.12);
          for (let m = -2; m <= 2; m++) {
            cyl(
              "#367259",
              x + m * 0.84,
              1.64,
              z + 1.55 * j,
              0.06,
              0.5,
              1.14,
              6,
            );
            cyl("#8adfa2", x + m * 0.84, 2.04, z + 1.55 * j, 0, 0.39, 0.9, 6);
          }
        }
        for (let j = 0; j < 4; j++)
          add(
            new T.TorusGeometry(3.48, 0.103, 5, 22, Math.PI),
            snow,
            x,
            0.9,
            z,
            (j * Math.PI) / 4,
          );
        cyl(light, x, 4.4, z, 0.65, 0.65, 0.23);
      }
      if (kind === 6) {
        // Wind power station with battery cabinets
        cyl(snow, x, 5, z, 0.26, 0.67, 10);
        cyl(red, x, 2, z, 0.69, 0.7, 0.9);
        for (const dx of [-2, 2]) {
          box(ink, x + dx, 1, z, 1.45, 2, 2);
          for (let j = 0; j < 4; j++)
            box(light, x + dx, 0.43 + j * 0.36, z, 1.48, 0.14, 2.02);
        }
      }
      cyl(grey, x, 0.058, z, 4, 4, 0.12, 12);
      if (kind === 0) {
        solar(x, z, 1.46);
        crate(x - 1.6, z + 2.17, 0.9, sun);
      }
      if (kind === 1) {
        tanks(x, z, 1.23);
        antenna(x + 2, z - 1.1, 2.4);
      }
      if (kind === 2) {
        rover(x, z, 1.56);
        crate(x + 1.74, z + 1.98, 0.83, red);
      }
      if (kind === 3) {
        cyl(snow, x, 1.01, z, 3.3, 3.4, 2, 16);
        cyl(ink, x, 1.54, z, 3.43, 3.43, 0.64, 16);
        add(
          new T.IcosahedronGeometry(3.14, 1).scale(1, 0.79, 1),
          "#7691c6",
          x,
          1.76,
          z,
        );
        antenna(x + 2.7, z + 1.7, 1.8);
      }
      if (kind === 4) {
        cyl(ink, x, 2, z, 0.37, 1.33, 4);
        add(
          new T.CylinderGeometry(2.94, 0.36, 1.4, 16, 1, true).rotateX(0.82),
          snow,
          x,
          4.66,
          z,
        );
        add(
          new T.CylinderGeometry(0.084, 0.084, 3).rotateX(0.82),
          red,
          x,
          5.1,
          z + 0.83,
        );
      }
    }
    for (const s of [-1, 1]) {
      const x = s * 6.6,
        z = 4.78;
      if (s === 1) rover(x, z, 1.23);
      else {
        crate(x, z, 1.59, red);
        crate(x, z - 1.38, 1.32, snow);
        crate(x, z + 1.45, 0.89, sun);
        antenna(x - 1.36, z - 1.44, 1.64);
      }
      cyl(ink, s * 1.72, 0.95, 0, 0.22, 0.3, 1.9);
      cyl(red, s * 1.72, 2.13, 0, 0.21, 0.21, 0.54);
    }
    // Access gantry, service stripes and ground contact shading.
    for (const x of [-1.99, -1.43]) {
      box(grey, x, 3.67, -1.1, 0.14, 7.34, 0.2);
    }
    for (let i = 0; i < 10; i++) {
      box(
        i % 3 === 0 ? red : snow,
        -1.71,
        0.45 + i * 0.71,
        -1.08,
        0.9,
        0.085,
        0.29,
        0,
        i % 2 ? 0.87 : -0.87,
      );
    }
    for (const y of [2, 4.4, 6.8]) {
      box(red, -1.67, y, -0.79, 1.22, 0.16, 1.31);
      for (let j = 0; j < 3; j++)
        box(ink, -2.15 + j * 0.47, y + 0.23, -0.14, 0.053, 0.42, 0.053);
      box(snow, -1.69, y + 0.42, -0.14, 1.05, 0.052, 0.074);
    }
    antenna(-1.72, -1.12, 2.57);
    band(0, 0, 3.56, 0.095, snow, 0.049);
    band(0, 0, 3.3, 0.19, red, 0.05);
    for (let i = 0; i < 36; i++) {
      const a = (i * Math.PI) / 18;
      box(
        i % 3 ? grey : sun,
        Math.sin(a) * 3.89,
        0.041,
        Math.cos(a) * 3.89,
        0.31,
        0.013,
        0.49,
        a,
        0.0,
      );
    }
    for (const sign of [-1, 1]) {
      for (let j = 0; j < 6; j++) {
        box("#414054", sign * 1.51, 0.038, 4.52 + j * 0.77, 0.06, 0.01, 0.59);
        box(snow, sign * 1.67, 0.042, 4.52 + j * 0.77, 0.12, 0.012, 0.38);
      }
      add(
        new T.CircleGeometry(1, 24).scale(2.22, 1.32, 1).rotateX(-Math.PI / 2),
        "#151329",
        sign * 6.38,
        0.045,
        4.63,
      );
    }
    for (let i = 0; i < 18; i++) {
      const a = i * 2.399,
        d = 237 + (i % 3) * 5,
        x = Math.sin(a) * d,
        z = Math.cos(a) * d;
      for (let j = -1; j <= 1; j++) {
        const h = 11 + ((i * j + 10) % 7) * 3;
        box(ink, x + j * 3, h / 2, z, 2.84, h, 3.2);
        for (let y = 3; y < h; y += 2)
          cyl(j % 2 ? light : sun, x + j * 3, y, z, 2.22, 2.22, 0.294, 8);
      }
    }
  }
  const merged = mergeGeometries(parts);
  for (const part of parts) part.dispose();
  return merged;
}
function Shuttle({ preview }: { preview: boolean }) {
  const group = useRef<T.Group>(null),
    flame = useRef<T.Group>(null);
  useFrame(() => {
    if (preview || !group.current || !flame.current) return;
    const launch = usePort.getState().launch;
    const t = launch ? (performance.now() - launch) / 1000 : 0;
    const running = t > 0 && t < 9;
    group.current.position.y = running
      ? Math.pow(Math.max(0, t - 1.25), 2) * 3.2
      : 0;
    flame.current.visible = running;
    flame.current.scale.y = motion.reduced ? 1 : 1 + 0.18 * Math.sin(t * 37);
    if (t >= 9) usePort.setState({ launch: 0 });
  });
  return (
    <group
      ref={group}
      name={preview?"scatter-Rocket":undefined}
      position={preview ? [1.04, 0, -0.94] : [0, 0, 0]}
      scale={preview ? 0.41 : 1}
    >
      <mesh position-y={3.75}>
        <cylinderGeometry args={[0.876, 1.05, 5.94, 16]} />
        <meshStandardMaterial color="#fff2d9" />
      </mesh>
      <mesh position-y={7.67}>
        <coneGeometry args={[0.9, 2, 16]} />
        <meshStandardMaterial color="#ff4f18" />
      </mesh>
      <mesh position={[0, 5.47, 0.85]} rotation-x={Math.PI / 2}>
        <cylinderGeometry args={[0.47, 0.47, 0.23, 24]} />
        <meshStandardMaterial color="#232132" />
      </mesh>
      <mesh position={[0, 5.47, 1]}>
        <circleGeometry args={[0.345, 20]} />
        <meshBasicMaterial color="#73daee" />
      </mesh>
      {[1.2, 3.35, 6.48].map((y) => (
        <mesh key={y} position-y={y}>
          <cylinderGeometry
            args={[
              1.07 - y * 0.027,
              1.08 - y * 0.027,
              y === 3.35 ? 0.66 : 0.24,
              16,
            ]}
          />
          <meshStandardMaterial color={y === 3.35 ? "#ff5b1b" : "#211f33"} />
        </mesh>
      ))}
      {[-1, 1].map((s) => (
        <group key={s} position-x={s * 1.07}>
          <mesh position-y={1.61}>
            <cylinderGeometry args={[0.29, 0.39, 2.84, 12]} />
            <meshStandardMaterial color="#ee5121" />
          </mesh>
          <mesh position-y={3.36}>
            <coneGeometry args={[0.29, 0.68, 12]} />
            <meshStandardMaterial color="#fff3e7" />
          </mesh>
          <mesh position-y={0.31}>
            <cylinderGeometry args={[0.28, 0.45, 0.54, 12]} />
            <meshStandardMaterial color="#1c1e31" />
          </mesh>
        </group>
      ))}
      <mesh position-y={0.5}>
        <cylinderGeometry args={[0.57, 0.76, 0.84, 12]} />
        <meshStandardMaterial color="#383545" />
      </mesh>
      <group ref={flame} visible={false}>
        {[-1, 0, 1].map((s) => (
          <mesh key={s} position={[s * 1.07, -1.62, 0]} rotation-z={Math.PI}>
            <coneGeometry args={[s ? 0.35 : 0.73, 4.4, 12]} />
            <meshBasicMaterial color="#ffbf42" toneMapped={false} />
          </mesh>
        ))}
        <pointLight
          color="#ff6c1e"
          intensity={110}
          distance={14}
          position-y={1}
        />
      </group>
    </group>
  );
}
function Traffic() {
  const orbit = useRef<T.Group>(null);
  useFrame((_, dt) => {
    if (orbit.current && !motion.reduced)
      orbit.current.rotation.y += Math.min(0.06, dt) * 0.19;
  });
  return (
    <group ref={orbit}>
      {[0, 1, 2].map((i) => (
        <group key={i} rotation-y={i * 2.094}>
          <group position={[0, 21 + i * 4, 30 + i * 55]}>
            <mesh scale={[3.32, 0.65, 0.95]}>
              <octahedronGeometry />
              <meshStandardMaterial color="#f1ddd0" />
            </mesh>
            <mesh position-x={-0.54} scale={[1.27, 0.16, 3.8]}>
              <octahedronGeometry />
              <meshStandardMaterial color="#fa5728" />
            </mesh>
            <mesh position={[-2.36, 0.48, 0]} rotation-z={0.5}>
              <boxGeometry args={[0.76, 1.3, 0.21]} />
              <meshStandardMaterial color="#28334a" />
            </mesh>
            <mesh position-x={-4.6} rotation-z={Math.PI / 2}>
              <coneGeometry args={[0.16, 4.5, 6]} />
              <meshBasicMaterial color="#84ebff" />
            </mesh>
          </group>
        </group>
      ))}
    </group>
  );
}
function Circuit() {
  const gate = usePort((s) => s.gate);
  return (
    <>
      {gates.map(({ x, z, a }, i) => (
        <group key={i} position={[x, 1.5, z]} rotation-y={a + Math.PI / 2}>
          <mesh>
            <torusGeometry args={[5.7, 0.24, 6, 32]} />
            <meshStandardMaterial color="#271f32" />
          </mesh>
          <mesh>
            <torusGeometry args={[5.45, 0.128, 6, 32]} />
            <meshBasicMaterial
              color={i === gate ? "#54ffeb" : i < gate ? "#80ba7a" : "#ff7838"}
              toneMapped={false}
            />
          </mesh>
          {i === gate && (
            <mesh position-y={7.8} rotation-z={Math.PI}>
              <coneGeometry args={[1.24, 2.06, 5]} />
              <meshBasicMaterial color="#39ffe6" />
            </mesh>
          )}
        </group>
      ))}
    </>
  );
}
export default function Spaceport({
  preview = false,
  tour = false,
}: {
  preview?: boolean;
  tour?: boolean;
}) {
  const geo = useMemo(() => scenery(preview), [preview]);
  return (
    <>
      <mesh geometry={geo}>
        <meshStandardMaterial
          vertexColors
          flatShading
          side={T.DoubleSide}
          roughness={0.79}
        />
      </mesh>
      <Shuttle preview={preview} />
      {!preview && (
        <>
          <Traffic />
          <Transit />
          {!tour && <Circuit />}
        </>
      )}
      <group
        name={preview?"scatter-Planet":undefined}
        position={preview ? [-2.78, 2.87, -2.32] : [-145, 84, -333]}
        rotation-z={-0.31}
        scale={preview ? 0.59 : 49}
      >
        <mesh>
          <sphereGeometry args={[1, 36, 24]} />
          <meshStandardMaterial color="#db896e" fog={false} />
        </mesh>
        {[1.48, 1.72, 1.83].map((r, i) => (
          <mesh key={r} rotation-x={1.29}>
            <ringGeometry args={[r, r + (i ? 0.065 : 0.18), 72]} />
            <meshBasicMaterial
              color="#ffdab1"
              fog={false}
              side={T.DoubleSide}
              transparent
              opacity={0.75}
            />
          </mesh>
        ))}
      </group>
    </>
  );
}
