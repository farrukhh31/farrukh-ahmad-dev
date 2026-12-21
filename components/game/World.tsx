"use client";

import { useSelection } from "./panels/selection";
import StationWorks from "./StationWorks";
import Patrol from "./Patrol";
import { protectSightLine } from "./SightLine";
import { useMemo, useRef, useLayoutEffect } from "react";
import { useFrame, type ThreeEvent } from "@react-three/fiber";
import { Billboard, Float, Text } from "@react-three/drei";
import * as THREE from "three";

import { motion } from "@/lib/game/atmosphere";
import { usePort } from "@/lib/game/port";
import Spaceport from "./Spaceport";
import { useGame } from "@/lib/game/store";
import { ZONES, Zone } from "@/lib/game/zones";
import ZoneBuilding from "./ZoneBuildings";
import { travelToZone } from "@/lib/game/travel";
import LaunchLights from "./LaunchLights";
import { FONT_BOLD, FONT_MED, glowColor } from "./Glow";

import { skills } from "@/components/Skills/skillsData";
const satellites = skills.filter((s) =>
  ["react", "unity", "python", "docker", "git", "sql"].includes(s.id),
);

function SkillOrbit() {
  const orbit = useRef<THREE.Group>(null);
  useFrame((state) => {
    if (orbit.current && !motion.reduced)
      orbit.current.rotation.z = 0.12 * Math.sin(state.clock.elapsedTime * 0.6);
  });
  return (
    <Billboard position={[0, 2.7, 0]}>
      <group ref={orbit}>
        {[1.3, 3.3].map((r, i) => (
          <mesh
            key={r}
            rotation={[i ? 0 : 1.1, 0, 0]}
            scale={[1, i ? 0.67 : 1, 1]}
          >
            <torusGeometry args={[r, 0.022, 5, 72]} />
            <meshBasicMaterial color="#5cebd7" />
          </mesh>
        ))}
      </group>
      {satellites.map((s, i) => {
        const a = (i * Math.PI) / 3;
        return (
          <Billboard
            key={s.id}
            position={[Math.cos(a) * 3.3, Math.sin(a) * 2.2, 0]}
          >
            <mesh>
              <boxGeometry args={[2.05, 0.72, 0.08]} />
              <meshBasicMaterial color="#102738" />
            </mesh>
            <Text
              position-z={0.05}
              font={FONT_MED}
              fontSize={0.31}
              color="#a8ffec"
              material-toneMapped={false}
            >
              {s.name}
            </Text>
          </Billboard>
        );
      })}
    </Billboard>
  );
}

function ZoneSite({ zone, tour }: { zone: Zone; tour: boolean }) {
  const dial = useRef<THREE.Mesh>(null);
  const radius = zone.triggerRadius - 0.55;
  // Combine the illuminated scale into one mesh per station.
  const scale = useMemo(() => {
    const v: number[] = [];
    for (let i = 0; i < 48; i++) {
      const a = (i * Math.PI) / 24,
        w = i % 4 === 0 ? 0.024 : 0.009,
        r = radius + (i % 4 === 0 ? 0.46 : 0.21);
      for (const [t, d] of [
        [a - w, radius],
        [a + w, radius],
        [a + w, r],
        [a - w, radius],
        [a + w, r],
        [a - w, r],
      ])
        v.push(Math.cos(t) * d, 0, Math.sin(t) * d);
    }
    return new Float32Array(v);
  }, [radius]);
  const active = useGame((s) => s.activeZone === zone.id);
  const inspecting = useGame((s) => !tour && s.openPanel === zone.id);
  const visited = useGame((s) => !!s.visited[zone.id]);
  const ringMat = useRef<THREE.MeshBasicMaterial>(null);
  const color = useMemo(() => glowColor(zone.color, 2), [zone.color]);

  const [x, , z] = zone.position;
  // rotate so the building's local +Z faces the plaza
  const faceCenter = Math.atan2(-x, -z);

  useFrame((s, dt) => {
    if (dial.current && active && !motion.reduced)
      dial.current.rotation.y += Math.min(dt, 0.05) * 0.18;
    if (ringMat.current) {
      const pulse =
        active && !motion.reduced
          ? 0.7 + Math.sin(s.clock.elapsedTime * 5) * 0.3
          : visited
            ? 0.45
            : 0.25;
      ringMat.current.opacity = pulse;
    }
  });

  function visit(e: ThreeEvent<MouseEvent>) {
    const game = useGame.getState(),
      port = usePort.getState();
    if (
      document.pointerLockElement ||
      e.delta > 5 ||
      e.button !== 0 ||
      game.openPanel ||
      game.helpOpen ||
      game.settingsOpen ||
      port.trip ||
      port.photo ||
      port.launch ||
      port.gate >= 0 ||
      document.querySelector(".flight-menu[open]")
    )
      return;
    e.stopPropagation();
    if (zone.id === "projects") {
      let node: THREE.Object3D | null = e.object;
      while (node && !node.userData.project) node = node.parent;
      if (node) useSelection.setState({ project: node.userData.project });
    }
    travelToZone(zone.id);
  }
  const labelY =
    zone.id === "plaza"
      ? 8
      : zone.id === "comms"
        ? 11.5
        : zone.id === "about"
          ? 12.5
          : !tour && (zone.id === "skills" || zone.id === "projects")
            ? 7.46
            : 7.5;

  return (
    <group position={[x, 0, z]} onClick={tour ? undefined : visit}>
      <mesh ref={dial} position={[0, 0.11, 0]}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[scale, 3]} />
        </bufferGeometry>
        <meshBasicMaterial
          side={THREE.DoubleSide}
          color={visited ? "#79f6d9" : color}
          toneMapped={false}
        />
      </mesh>
      {/* trigger ring on the ground */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.09, 0]}>
        <ringGeometry
          args={[zone.triggerRadius - 0.9, zone.triggerRadius - 0.75, 96]}
        />
        <meshBasicMaterial
          ref={ringMat}
          color={color}
          transparent
          opacity={0.3}
          toneMapped={false}
          depthWrite={false}
        />
      </mesh>

      <group rotation={[0, faceCenter, 0]}>
        {tour && zone.id === "skills" && <SkillOrbit />}
        <ZoneBuilding id={zone.id} color={zone.color} />
        <StationWorks zone={zone} tour={tour} />
      </group>

      <Float
        visible={!inspecting}
        speed={1.5}
        floatIntensity={0.4}
        rotationIntensity={0}
      >
        <Billboard position={[0, labelY, 0]}>
          <mesh position={[0, -0.22, -0.05]}>
            <boxGeometry
              args={[
                Math.max(zone.name.length * 0.56, zone.section.length * 0.23) +
                  0.8,
                1.6,
                0.09,
              ]}
            />
            <meshBasicMaterial
              color={active ? "#293c50" : "#101929"}
              toneMapped={false}
            />
          </mesh>
          <mesh position={[0, -0.979, 0.004]}>
            <boxGeometry
              args={[
                Math.max(zone.name.length * 0.56, zone.section.length * 0.23) +
                  0.8,
                0.075,
                0.099,
              ]}
            />
            <meshBasicMaterial
              color={visited ? "#80e9e2" : zone.color}
              toneMapped={false}
            />
          </mesh>
          <Text
            font={FONT_BOLD}
            fontSize={0.7}
            letterSpacing={0.06}
            color={color}
            anchorX="center"
            anchorY="middle"
            material-toneMapped={false}
          >
            {zone.name.toUpperCase()}
          </Text>
          <Text
            font={FONT_MED}
            fontSize={0.28}
            letterSpacing={0.12}
            position={[0, -0.6, 0]}
            color="#ffe7c3"
            anchorX="center"
            anchorY="middle"
          >
            {zone.section.toUpperCase()}
          </Text>
        </Billboard>
      </Float>
    </group>
  );
}

/** One light that glides to the active platform instead of a light per platform (much cheaper on phones). */
function ZoneLight() {
  const light = useRef<THREE.PointLight>(null);
  useFrame((_, rawDt) => {
    const l = light.current;
    if (!l) return;
    const k = 1 - Math.exp(-Math.min(rawDt, 0.05) * 6);
    const id = useGame.getState().activeZone;
    const z = id ? ZONES.find((q) => q.id === id) : null;
    l.position.x += ((z ? z.position[0] : 0) - l.position.x) * k;
    l.position.z += ((z ? z.position[2] : 0) - l.position.z) * k;
    l.intensity += ((z ? 110 : 0) - l.intensity) * k;
    if (z) l.color.set(z.color);
  });
  return (
    <pointLight ref={light} intensity={0} distance={20} position={[0, 4, 0]} />
  );
}

export default function World({ tour = false }: { tour?: boolean }) {
  const scenery = useRef<THREE.Group>(null);
  useLayoutEffect(() => {
    if (!tour && scenery.current) protectSightLine(scenery.current);
  }, [tour]);
  return (
    <group ref={scenery}>
      <Patrol />
      <Spaceport tour={tour} />
      <StationWorks zone={ZONES[0]} tour={tour} />
      <ZoneLight />
      <LaunchLights />
      {ZONES.filter((z) => z.id !== "plaza").map((zone) => (
        <ZoneSite key={zone.id} zone={zone} tour={tour} />
      ))}
    </group>
  );
}
