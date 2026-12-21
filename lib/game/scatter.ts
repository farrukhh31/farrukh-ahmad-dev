import {
  Color,
  Mesh,
  Object3D,
  Triangle,
  Vector3,
  type MeshStandardMaterial,
} from "three";

// Bake the current skinned pose once, then sample in proportion to world-space
// triangle area. This avoids bunching beads on finely tessellated features.
export function sampleModel(
  root: Object3D,
  count: number,
  random = Math.random,
) {
  root.updateWorldMatrix(true, true);
  const vertices: Vector3[] = [],
    faces: number[] = [],
    areas: number[] = [],
    paints: Color[] = [];
  let area = 0;
  const tri = new Triangle();
  root.traverseVisible((node) => {
    if (!(node instanceof Mesh)) return;
    const geo: import("three").BufferGeometry = node.geometry,
      idx = geo.index,
      offset = vertices.length;
    const n = geo.attributes.position.count;
    for (let i = 0; i < n; i++)
      vertices.push(
        node.getVertexPosition(i, new Vector3()).applyMatrix4(node.matrixWorld),
      );
    const end = idx?.count ?? n;
    const vertex = (j: number) => offset + (idx ? idx.getX(j) : j);
    for (let j = 0; j + 2 < end; j += 3) {
      const a = vertex(j),
        b = vertex(j + 1),
        c = vertex(j + 2);
      const size = tri.set(vertices[a], vertices[b], vertices[c]).getArea();
      if (!(size > 0)) continue;
      const mat: MeshStandardMaterial = Array.isArray(node.material)
        ? node.material[
            geo.groups.find((g) => j >= g.start && j < g.start + g.count)
              ?.materialIndex ?? 0
          ]
        : node.material;
      area += size;
      areas.push(area);
      faces.push(a, b, c);
      paints.push(mat.color);
    }
  });
  if (!area) return null;
  const home = new Float32Array(count * 3),
    colors = new Float32Array(count * 3),
    radii = new Float32Array(count);
  const radius = Math.max(
    0.022,
    Math.min(0.065, 0.62 * Math.sqrt(area / count)),
  );
  const pt = new Vector3(),
    paint = new Color();
  let face = 0;
  for (let i = 0; i < count; i++) {
    const mark = (area * (i + random())) / count;
    while (face < areas.length - 1 && areas[face] < mark) face++;
    const a = vertices[faces[3 * face]],
      b = vertices[faces[3 * face + 1]],
      c = vertices[faces[3 * face + 2]];
    const u = Math.sqrt(random()),
      v = random();
    pt.copy(a)
      .multiplyScalar(1 - u)
      .addScaledVector(b, u * (1 - v))
      .addScaledVector(c, u * v)
      .toArray(home, i * 3);
    paint
      .copy(paints[face])
      .multiplyScalar(1.18)
      .addScalar(0.009)
      .toArray(colors, i * 3);
    radii[i] = radius * (0.66 + 0.55 * random());
  }
  return {
    home,
    colors,
    radii,
    positions: home.slice(),
    velocities: new Float32Array(count * 3),
  };
}
export type Beads = NonNullable<ReturnType<typeof sampleModel>>;
export function burst(field: Beads, force: number) {
  const v = field.velocities;
  for (let i = 0; i < v.length; i += 3) {
    const a = Math.random() * Math.PI * 2,
      k = force * (0.25 + Math.random() * 0.9);
    v[i] = Math.cos(a) * k;
    v[i + 1] = Math.sin(a) * k + 0.35;
    v[i + 2] = (Math.random() - 0.5) * k;
  }
}
export function advance(
  field: Beads,
  delta: number,
  ray: { origin: Vector3; direction: Vector3 } | null,
  pressed: boolean,
  returning: boolean,
) {
  const { home, positions: p, velocities: v } = field;
  const steps = Math.max(1, Math.ceil(Math.min(delta, 0.1) * 90)),
    dt = Math.min(delta, 0.1) / steps;
  const decay = Math.exp(-(returning ? 17 : 4.15) * dt),
    spring = returning ? 115 : 11;
  const radius = pressed ? 1.23 : 0.82;
  for (let step = 0; step < steps; step++)
    for (let i = 0; i < p.length; i += 3) {
      if (ray && !returning) {
        const d = ray.direction,
          x = p[i] - ray.origin.x,
          y = p[i + 1] - ray.origin.y,
          z = p[i + 2] - ray.origin.z;
        const along = x * d.x + y * d.y + z * d.z;
        const dx = x - d.x * along,
          dy = y - d.y * along,
          dz = z - d.z * along;
        const dist = Math.sqrt(dx * dx + dy * dy + dz * dz);
        if (dist < radius) {
          const push =
            (dt * (pressed ? 163 : 86) * (1 - dist / radius) ** 2) /
            Math.max(0.012, dist);
          v[i] += dx * push;
          v[i + 1] += dy * push;
          v[i + 2] += dz * push;
        }
      }
      for (let j = i; j < i + 3; j++) {
        v[j] = (v[j] + (home[j] - p[j]) * spring * dt) * decay;
        p[j] += v[j] * dt;
      }
    }
}
