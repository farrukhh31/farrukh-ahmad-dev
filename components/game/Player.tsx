"use client";

import { Suspense, useEffect, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

import { relativeMove } from "@/lib/game/view";
import {
  input,
  isRunning,
  playerState,
  readMoveVector,
} from "@/lib/game/input";
import { useGame } from "@/lib/game/store";
import { glide, makeDrive } from "@/lib/game/boots";
import { motion } from "@/lib/game/atmosphere";

import { impact, touchdown } from "./Touchdown";
import { atTime, travelToZone } from "@/lib/game/travel";
import { SPAWN, ZONES, ZoneId } from "@/lib/game/zones";
import { flight, newFlight, stepFlight, useFlight } from "@/lib/game/flight";
import { advanceRace, usePort } from "@/lib/game/port";
import Avatar from "./Avatar";
import AvatarPlaceholder from "./AvatarPlaceholder";

const shortestAngle = (from: number, to: number) => {
  let d = (to - from) % (Math.PI * 2);
  if (d > Math.PI) d -= Math.PI * 2;
  if (d < -Math.PI) d += Math.PI * 2;
  return d;
};

export default function Player() {
  const lift = useRef<THREE.Group>(null);
  const drive = useRef(makeDrive());
  const root = useRef<THREE.Group>(null);
  const body = useRef<THREE.Group>(null);
  const active = useRef<ZoneId | null>(null);
  const lastInteract = useRef(useGame.getState().interactTick);

  useEffect(() => {
    playerState.x = SPAWN[0];
    playerState.z = SPAWN[1];
    playerState.speed = playerState.surge = 0;
    playerState.moving = false;
    playerState.camYaw = 0;
    playerState.hasMoved = false;
    playerState.heading = Math.PI;
    playerState.teleportTo = null;
    return () => {
      Object.assign(flight, newFlight());
      usePort.setState({
        trip: null,
        precision: false,
        target: null,
        gate: -1,
        photo: false,
        result: 0,
        launch: 0,
      });
    };
  }, []);

  useFrame((_state, rawDelta) => {
    const dt = Math.min(rawDelta, 0.05);
    const game = useGame.getState();
    const locked = input.blocked || input.keys.has("KeyX");
    // fast travel
    if (playerState.teleportTo) {
      drive.current = makeDrive();
      [playerState.x, playerState.z] = playerState.teleportTo;
      Object.assign(flight, newFlight());
      playerState.teleportTo = null;
    }

    const mode = usePort.getState(),
      trip = mode.trip,
      d = drive.current;
    if (trip) {
      Object.assign(d, makeDrive());
      if (motion.reduced || trip.span < 0.4) trip.progress = 1;
      else if (trip.entrance && trip.delay < 1.05 && !trip.skipped)
        trip.delay += Math.min(0.12, rawDelta);
      else if (!document.hidden)
        trip.progress = Math.min(
          1,
          trip.progress + Math.min(rawDelta, 0.24) / trip.duration,
        );
      const point = atTime(trip, trip.progress);
      const lastX = playerState.x,
        lastZ = playerState.z;
      playerState.x = point.x;
      playerState.z = point.z;
      playerState.speed = point.speed;
      d.vx = trip.x - trip.sx;
      d.vz = trip.z - trip.sz;
      if (trip.entrance && trip.progress > 0) {
        d.vx = point.x - lastX;
        d.vz = point.z - lastZ;
      }
      Object.assign(flight, newFlight(), {
        height: point.height,
        burning: trip.entrance && point.height > 0,
      });
      if (trip.progress === 1) {
        if (trip.entrance) playerState.heading = Math.PI;
        if (!trip.touchdown && !trip.skipped) touchdown(trip.id);
        trip.touchdown += Math.min(rawDelta, 0.1);
        if (trip.skipped || motion.reduced || trip.touchdown >= 0.8) {
          usePort.setState({ trip: null });
          if (trip.entrance) {
            try {
              localStorage.setItem("redshift.arrived.v1", "1");
            } catch {}
            if (trip.next && trip.next !== "plaza")
              travelToZone(trip.next, trip.openNext);
            else if (trip.openNext) game.openZonePanel("plaza");
          }
        }
      }
    } else {
      if (locked) {
        flight.held = false;
        flight.queued = false;
      }
      stepFlight(flight, useFlight.getState().world, dt);

      // movement
      const intent = locked ? { x: 0, z: 0, touch: false } : readMoveVector();
      // rotate the input so "up" always means "away from the camera"
      const move = relativeMove(intent.x, intent.z, playerState.camYaw);

      if (locked) Object.assign(d, makeDrive());
      playerState.speed = glide(
        playerState,
        d,
        move,
        {
          touch: intent.touch,
          boost: isRunning(),
          precision: mode.precision,
          race: mode.gate >= 0,
        },
        dt,
      );
    }
    playerState.surge = d.surge;
    playerState.moving = playerState.speed > 0.1;
    if (playerState.moving) playerState.hasMoved = true;
    const turn = playerState.moving
      ? shortestAngle(playerState.heading, Math.atan2(d.vx, d.vz))
      : 0;
    playerState.heading += turn * (1 - Math.exp(-dt * 14));
    const power = Math.min(1, playerState.speed / 40);
    if (lift.current)
      lift.current.position.y =
        flight.height +
        0.59 +
        power * 0.16 +
        (motion.reduced ? 0 : Math.sin(_state.clock.elapsedTime * 3) * 0.037);
    if (body.current) {
      const rot = body.current.rotation;
      rot.x = THREE.MathUtils.damp(
        rot.x,
        power * (motion.reduced ? 0.04 : 0.13),
        10,
        dt,
      );
      rot.z = THREE.MathUtils.damp(
        rot.z,
        motion.reduced
          ? 0
          : trip?.entrance
            ? 0.18 * Math.sin(trip.progress * 2 * Math.PI)
            : -THREE.MathUtils.clamp(turn * power, -0.32, 0.32),
        9,
        dt,
      );
    }

    // A shallow knee dip and a bank on approach. Free gliding stays responsive.
    if (body.current && lift.current) {
      const t = Math.min(1, impact.time);
      const recoil = motion.reduced
        ? 0
        : Math.sin(Math.PI * Math.min(1, t * 2.6));
      lift.current.position.y -= recoil * 0.12;
      if (recoil > 0) body.current.rotation.x = 0.08 * recoil;
    }
    advanceRace(performance.now());
    // apply to scene
    if (root.current) {
      root.current.position.set(playerState.x, 0, playerState.z);
      root.current.rotation.y = playerState.heading;
    }
    if (trip && usePort.getState().trip) {
      if (active.current) {
        active.current = null;
        game.setActiveZone(null);
      }
      lastInteract.current = game.interactTick;
      return;
    }
    if (trip?.open) game.openZonePanel(trip.id);
    // nearest zone trigger
    let nearest: ZoneId | null = null;
    let best = Infinity;
    for (const zone of ZONES) {
      const d = Math.hypot(
        playerState.x - zone.position[0],
        playerState.z - zone.position[2],
      );
      if (d < zone.triggerRadius && d < best) {
        best = d;
        nearest = zone.id;
      }
    }
    if (usePort.getState().gate >= 0 || flight.height > 1.2) nearest = null;
    if (nearest && nearest === usePort.getState().target)
      usePort.setState({ target: null });
    if (nearest !== active.current) {
      active.current = nearest;
      game.setActiveZone(nearest);
      if (nearest) {
        if (!trip) touchdown(nearest);
        game.visitZone(nearest);
      }
    }

    // interact
    if (game.interactTick !== lastInteract.current) {
      lastInteract.current = game.interactTick;
      if (active.current && !locked) game.openZonePanel(active.current);
    }
  });

  return (
    <group ref={root}>
      {/* soft key light that travels with the player */}
      <pointLight
        position={[0, 3.2, 3]}
        intensity={25}
        distance={11}
        color="#dbeafe"
      />
      <mesh
        rotation-x={-Math.PI / 2}
        position-y={0.064}
        scale={[0.83, 0.51, 1]}
      >
        <circleGeometry args={[1, 20]} />
        <meshBasicMaterial
          color="#180e22"
          transparent
          opacity={0.27}
          depthWrite={false}
        />
      </mesh>
      <group ref={lift}>
        <group ref={body}>
          {/* capsule stand-in shows only while the GLB streams in */}
          <Suspense fallback={<AvatarPlaceholder />}>
            <Avatar />
          </Suspense>
        </group>
      </group>
    </group>
  );
}
