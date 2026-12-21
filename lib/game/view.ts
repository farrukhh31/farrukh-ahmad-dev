const bound = (n: number, lo: number, hi: number) =>
  Math.max(lo, Math.min(hi, n));
export const angleDelta = (a: number, b: number) =>
  Math.atan2(Math.sin(b - a), Math.cos(b - a));
export function viewDefaults(yaw = 0) {
  return { yaw, pitch: 0.31 };
}
export type View = ReturnType<typeof viewDefaults>;
export function orbit(
  view: View,
  dx: number,
  dy: number,
  sensitivity: number,
  invert = false,
) {
  // Forward is (-sin(yaw), -cos(yaw)), so a right turn decreases yaw.
  view.yaw -= dx * sensitivity;
  view.pitch = bound(
    view.pitch + dy * sensitivity * (invert ? -1 : 1),
    0.035,
    1.19,
  );
}
export function relativeMove(x: number, z: number, yaw: number) {
  const c = Math.cos(yaw),
    s = Math.sin(yaw);
  return { x: x * c + z * s, z: -x * s + z * c };
}
export function raceView(
  x: number,
  z: number,
  target: { x: number; z: number },
) {
  return Math.atan2(x - target.x, z - target.z);
}

// Every orbit lies on the same sphere. Velocity, obstacles and gestures
// cannot change the lens or distance.
export const FOLLOW_RADIUS = 12.6,
  FOLLOW_FOV = 52;
export function cameraOffset(yaw: number, pitch: number) {
  const flat = FOLLOW_RADIUS * Math.cos(pitch);
  return {
    x: flat * Math.sin(yaw),
    y: FOLLOW_RADIUS * Math.sin(pitch),
    z: flat * Math.cos(yaw),
  };
}
export function easeView(a: View, t: View, dt: number) {
  const alpha = 1 - Math.exp(-10 * dt);
  a.yaw += angleDelta(a.yaw, t.yaw) * alpha;
  a.pitch += (t.pitch - a.pitch) * alpha;
}
// Ignore two-finger gestures while tracking the remaining pointer.
export class ViewPointers {
  private fingers = new Map<number, { x: number; y: number }>();
  get active() {
    return this.fingers.size > 0;
  }
  start(id: number, x: number, y: number) {
    if (this.fingers.size < 2) this.fingers.set(id, { x, y });
  }
  end(id: number) {
    this.fingers.delete(id);
  }
  clear() {
    this.fingers.clear();
  }
  move(id: number, x: number, y: number) {
    const old = this.fingers.get(id);
    if (!old) return null;
    const dx = x - old.x,
      dy = y - old.y;
    old.x = x;
    old.y = y;
    return this.fingers.size === 1 ? { dx, dy } : null;
  }
}
