"use client";

import { Suspense, useEffect, useState } from "react";
import { Canvas } from "@react-three/fiber";
import {
  Environment,
  Lightformer,
  PerformanceMonitor,
  Sparkles,
} from "@react-three/drei";
import { Bloom, EffectComposer, Vignette } from "@react-three/postprocessing";

import { motion } from "@/lib/game/atmosphere";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { useMediaQuery } from "@/hooks/useMediaQuery";
import { useGame } from "@/lib/game/store";
import { FOLLOW_FOV } from "@/lib/game/view";
import Weather from "./Weather";
import World from "./World";
import Atmosphere from "./Atmosphere";
import Sky from "./Sky";
import NightStars from "./NightStars";
import SkillOrbs from "./SkillOrbs";
import Beacons from "./Beacons";
import FlightCamera from "./FlightCamera";
import IonDust from "./IonDust";
import JetWake from "./JetWake";
import Touchdown from "./Touchdown";
import Companion from "./Companion";
import Player from "./Player";
import CameraRig from "./CameraRig";

export default function Scene() {
  const reading = useGame((s) => !!s.openPanel || s.helpOpen || s.settingsOpen);
  const quality = useGame((s) => s.quality);
  const setQuality = useGame((s) => s.setQuality);
  const high = quality === "high";
  // render-resolution cap that backs off automatically when the frame rate drops
  // phones have 3x screens but small GPUs: render fewer pixels and fewer sparkles
  const coarse = useMediaQuery("(pointer: coarse)");
  const [dprMax, setDprMax] = useState(1.5);
  const dprCap = coarse ? Math.min(dprMax, 1.15) : dprMax;
  const systemReduced = useReducedMotion();
  const motionPref = useGame((s) => s.motionPref);
  const reduced = systemReduced || motionPref === "reduce";

  useEffect(() => {
    motion.reduced = reduced;
  }, [reduced]);

  return (
    <Canvas
      frameloop={reading ? "demand" : "always"}
      dpr={high ? [1, dprCap] : [1, 1]}
      camera={{ fov: FOLLOW_FOV, near: 0.5, far: 750, position: [0, 12, 26] }}
      gl={{ antialias: high && !coarse, powerPreference: "high-performance" }}
      aria-label="Interactive 3D portfolio world. Use the on-screen menu or Recruiter Mode for a non-game view."
    >
      <Atmosphere />

      {/* hand-built studio lighting: no HDRI download needed */}
      <Environment frames={1} resolution={high ? 128 : 32}>
        <Lightformer
          form="rect"
          intensity={2.2}
          color="#22d3ee"
          position={[-12, 6, -6]}
          scale={[24, 8, 1]}
          rotation-y={Math.PI / 2.5}
        />
        <Lightformer
          form="rect"
          intensity={2.2}
          color="#8b5cf6"
          position={[12, 5, 6]}
          scale={[24, 8, 1]}
          rotation-y={-Math.PI / 2.5}
        />
        <Lightformer
          form="rect"
          intensity={1.4}
          color="#ffffff"
          position={[0, 14, 0]}
          rotation-x={Math.PI / 2}
          scale={[30, 30, 1]}
        />
      </Environment>

      <PerformanceMonitor
        onChange={({ factor }) => setDprMax(1 + 0.5 * factor)}
        onDecline={() => setQuality("low")}
      />

      <Suspense fallback={null}>
        <Sky />
        <World />
        <Beacons />
        <SkillOrbs />
        <Player />
        <Companion still={reduced}/>
        <Touchdown />
        <JetWake />
        <IonDust />
        <IonDust ambient />
        <FlightCamera />
        <CameraRig />
        {!reduced&&<Weather low={coarse||!high}/>}
        <NightStars high={high} still={reduced} />
        {high && !reduced && (
          <>
            <Sparkles
              count={coarse ? 50 : 120}
              scale={[70, 14, 70]}
              size={3}
              speed={0.3}
              color="#67e8f9"
              position={[0, 6, 0]}
            />
            <Sparkles
              count={coarse ? 30 : 70}
              scale={[90, 20, 90]}
              size={5}
              speed={0.18}
              color="#fde68a"
              position={[0, 8, 0]}
            />
          </>
        )}
      </Suspense>

      {high && (
        <EffectComposer multisampling={0}>
          <Bloom
            intensity={0.38}
            luminanceThreshold={1}
            luminanceSmoothing={0.2}
            mipmapBlur
          />
          <Vignette offset={0.5} darkness={0.38} />
        </EffectComposer>
      )}
    </Canvas>
  );
}
