"use client";
import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import { useGame } from "@/lib/game/store";
import { frameStation, viewer } from "./stationView";
import { MathUtils, Vector3, PerspectiveCamera } from "three";
import { flight, useFlight } from "@/lib/game/flight";
import { gates, usePort } from "@/lib/game/port";
import { input, playerState as rider, readMoveVector } from "@/lib/game/input";
import { motion } from "@/lib/game/atmosphere";
import {
  angleDelta,
  cameraOffset,
  easeView,
  orbit,
  raceView,
  viewDefaults,
  ViewPointers,
} from "@/lib/game/view";
import { clearControls, editable, overlayOpen } from "./controlGate";

const { clamp, smoothstep } = MathUtils;
export default function CameraRig() {
  const invalidate = useThree((s) => s.invalidate);
  const reading = useGame((s) => !!s.openPanel);
  useEffect(() => {
    if (!reading) return;
    // Demand mode stops the world behind full-screen readers. Request frames
    // only while the live pane is mounted, capped at 30 fps.
    const timer = setInterval(() => {
      if (viewer.id && !document.hidden) invalidate();
    }, 1000 / 30);
    return () => clearInterval(timer);
  }, [reading, invalidate]);
  const dom = useThree((s) => s.gl.domElement);
  const wanted = useRef(viewDefaults()),
    actual = useRef(viewDefaults());
  const pointers = useRef(new ViewPointers());
  const locked = useRef(false),
    paused = useRef(false);

  const look = useMemo(() => new Vector3(), []);

  const launchLook = useMemo(() => new Vector3(), []);

  useEffect(() => {
    const contacts = pointers.current;
    let last: { x: number; y: number } | null = null;
    function clear() {
      contacts.clear();
      last = null;
      if (document.pointerLockElement === dom) document.exitPointerLock();
    }
    function reset() {
      const gate = gates[usePort.getState().gate];
      const yaw = gate
        ? raceView(rider.x, rider.z, gate)
        : rider.hasMoved
          ? rider.heading + Math.PI
          : 0;
      wanted.current = viewDefaults(yaw);
      last = null;
    }
    function changed() {
      locked.current = document.pointerLockElement === dom;
      dom.toggleAttribute("data-locked", locked.current);
      window.dispatchEvent(
        new CustomEvent("flight-lock", { detail: locked.current }),
      );
      contacts.clear();
      last = null;
    }
    function key(e: KeyboardEvent) {
      if (
        e.repeat ||
        editable(e.target) ||
        e.altKey ||
        e.ctrlKey ||
        e.metaKey ||
        overlayOpen()
      )
        return;
      if (e.code === "KeyC") reset();
      if (e.code === "KeyL") {
        if (locked.current) document.exitPointerLock();
        else if (dom.requestPointerLock) {
          try {
            dom
              .requestPointerLock()
              ?.catch(() =>
                window.dispatchEvent(new Event("flight-lock-error")),
              );
          } catch {
            window.dispatchEvent(new Event("flight-lock-error"));
          }
        } else window.dispatchEvent(new Event("flight-lock-error"));
      }
    }
    function down(e: PointerEvent) {
      if (locked.current || overlayOpen() || e.button !== 0) return;
      contacts.start(e.pointerId, e.clientX, e.clientY);
      last = null;
    }
    function up(e: PointerEvent) {
      contacts.end(e.pointerId);
      last = null;
    }
    function move(e: PointerEvent) {
      if (paused.current) return;
      const pref = useFlight.getState();
      if (locked.current) {
        orbit(
          wanted.current,
          e.movementX,
          e.movementY,
          0.003 * pref.sensitivity,
          pref.invert,
        );
        return;
      }
      if (contacts.active) {
        const step = contacts.move(e.pointerId, e.clientX, e.clientY);
        if (!step) return;
        const rate =
          e.pointerType === "touch"
            ? Math.PI / Math.max(360, dom.clientWidth)
            : 0.005;
        orbit(
          wanted.current,
          step.dx,
          step.dy,
          rate * pref.sensitivity,
          pref.invert,
        );
        return;
      }
      if (e.target !== dom || e.pointerType !== "mouse" || e.buttons) {
        last = null;
        return;
      }
      const previous = last;
      last = { x: e.clientX, y: e.clientY };
      if (
        !previous ||
        !pref.steer ||
        motion.reduced ||
        usePort.getState().photo
      )
        return;
      const stick = readMoveVector();
      if (stick.touch || Math.hypot(stick.x, stick.z) < 0.05) return;
      orbit(
        wanted.current,
        clamp(e.clientX - previous.x, -140, 140),
        0,
        0.004 * pref.sensitivity,
      );
    }
    function leave() {
      last = null;
    }
    function blur() {
      clearControls();
    }
    window.addEventListener("flight-clear", clear);
    window.addEventListener("flight-center", reset);
    window.addEventListener("keydown", key);
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
    window.addEventListener("pointercancel", up);
    window.addEventListener("blur", blur);
    document.addEventListener("pointerlockchange", changed);
    dom.addEventListener("pointerdown", down);
    dom.addEventListener("pointerleave", leave);
    return () => {
      clear();
      window.removeEventListener("flight-clear", clear);
      window.removeEventListener("flight-center", reset);
      window.removeEventListener("keydown", key);
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
      window.removeEventListener("pointercancel", up);
      window.removeEventListener("blur", blur);
      document.removeEventListener("pointerlockchange", changed);
      dom.removeEventListener("pointerdown", down);
      dom.removeEventListener("pointerleave", leave);
    };
  }, [dom]);

  // Resolve yaw before physics so movement and the rendered frame use the same axes.
  useFrame((_, seconds) => {
    const dt = Math.min(seconds, 0.05);
    const trip = usePort.getState().trip;
    const blocked = overlayOpen() || !!trip;
    if (blocked && !paused.current) {
      clearControls();
      wanted.current = { ...actual.current };
    }
    paused.current = blocked;
    input.blocked = blocked;
    if (rider.teleportTo) {
      const [x, z] = rider.teleportTo;
      const gate = gates[usePort.getState().gate];
      const yaw = gate
        ? raceView(x, z, gate)
        : Math.hypot(x, z) > 30
          ? Math.atan2(-x, -z)
          : 0;
      actual.current = viewDefaults(yaw);
      wanted.current = viewDefaults(yaw);
      rider.camYaw = yaw;
      rider.heading = yaw + Math.PI;
      rider.hasMoved = true;
      clearControls();
    }
    if (trip) {
      const end = trip.id === "plaza" ? 0 : Math.atan2(-trip.x, -trip.z);
      const u =
        motion.reduced || trip.span < 0.4
          ? 1
          : smoothstep(trip.progress, 0, 0.88);
      actual.current.yaw = trip.yaw + angleDelta(trip.yaw, end) * u;
      actual.current.pitch +=
        (0.35 - actual.current.pitch) * (1 - Math.exp(-dt * 7));
      rider.camYaw = actual.current.yaw;
      wanted.current = { ...actual.current };
    }
    if (blocked) return;
    const k = input.keys,
      t = wanted.current,
      a = actual.current;
    const axis = (p: string, n: string) => Number(k.has(p)) - Number(k.has(n));
    t.yaw += axis("ArrowLeft", "ArrowRight") * 2.2 * dt;
    t.pitch = clamp(
      t.pitch + axis("ArrowUp", "ArrowDown") * dt * 0.68,
      0.035,
      1.19,
    );
    easeView(a, t, dt);
    rider.camYaw = a.yaw;
  }, -2);

  const framed = useRef(false);
  useFrame(({ camera, size }, dt) => {
    if (camera instanceof PerspectiveCamera) {
      if (frameStation(camera, size.width, size.height, dt)) {
        framed.current = true;
        return;
      }
      if (framed.current) {
        camera.updateProjectionMatrix();
        framed.current = false;
      }
    }
    const { yaw, pitch } = actual.current;
    const delta = cameraOffset(yaw, pitch);
    look.set(rider.x, 1.94 + flight.height, rider.z);
    camera.position.set(look.x + delta.x, look.y + delta.y, look.z + delta.z);
    // Follow the departing shuttle by tilting the lens in place.
    const start = usePort.getState().launch;
    if (start && !motion.reduced) {
      const t = (performance.now() - start) / 1000;
      launchLook.set(0, 4.2 + Math.max(0, t - 1.25) ** 2 * 3.2, 0);
      look.lerp(
        launchLook,
        smoothstep(t, 0, 1) * (1 - smoothstep(t, 6.3, 8.8)),
      );
    }
    camera.lookAt(look);
  });
  return null;
}
