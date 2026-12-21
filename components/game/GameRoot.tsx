"use client";

import {useSky,skies} from "./conditions";
import dynamic from "next/dynamic";
import Link from "next/link";
import { useSelection } from "./panels/selection";
import { startArrival, isZoneId, travelToZone } from "@/lib/game/travel";
import { useWebglSupport } from "@/hooks/useWebglSupport";
import { useEffect, useState } from "react";
import { useTheme } from "next-themes";
import { useGame } from "@/lib/game/store";
import { useGameKeyboard } from "./useGameKeyboard";
import { useGameAudio } from "./useGameAudio";
import Hud from "./Hud";
import StartScreen from "./StartScreen";
import startStyles from "./startScreen.module.css";
import GameAnalytics from "@/components/analytics/GameAnalytics";

// three.js must never run on the server
const Scene = dynamic(() => import("./Scene"), { ssr: false });

export default function GameRoot() {
  const webgl = useWebglSupport();

  useGameAudio();
  useEffect(()=>{try{const saved=localStorage.getItem("rs.sky");useSky.setState({mode:skies.find(x=>x===saved)??"Cycle"})}catch{}},[]);
  const [started, setStarted] = useState(false); // true once the player pressed Start

  useGameKeyboard(started);
  // accessibility preferences become classes on <html> (see globals.css)
  const motionPref = useGame((s) => s.motionPref);
  const highContrast = useGame((s) => s.highContrast);
  const largeText = useGame((s) => s.largeText);
  useEffect(() => {
    const el = document.documentElement;
    el.classList.toggle("a11y-reduce-motion", motionPref === "reduce");
    el.classList.toggle("a11y-high-contrast", highContrast);
    el.classList.toggle("a11y-large-text", largeText);
    return () =>
      el.classList.remove(
        "a11y-reduce-motion",
        "a11y-high-contrast",
        "a11y-large-text",
      );
  }, [motionPref, highContrast, largeText]);

  // first visit: start in the bright daytime archipelago (the player can still switch to night)
  const { setTheme } = useTheme();
  useEffect(() => {
    try {
      const lighting = new URLSearchParams(location.search).get("light");
      if (lighting === "night" || lighting === "day") {
        setTheme(lighting === "night" ? "dark" : "light");
        localStorage.setItem("farrukh-day-default", "1");
      } else if (!localStorage.getItem("farrukh-day-default")) {
        localStorage.setItem("farrukh-day-default", "1");
        setTheme("light");
      }
    } catch {
      /* storage blocked: keep whatever theme is active */
    }
  }, [setTheme]);

  // stop pull-to-refresh / rubber-banding from fighting the game on phones
  useEffect(() => {
    const el = document.documentElement;
    const prev = el.style.overscrollBehavior;
    el.style.overscrollBehavior = "none";
    return () => {
      el.style.overscrollBehavior = prev;
    };
  }, []);

  if (!webgl) {
    return (
      <div className="grid min-h-dvh place-items-center p-6 text-center">
        <div>
          <h1 className="text-xl font-semibold text-white">
            3D isn&apos;t available on this device
          </h1>
          <p className="mt-2 text-slate-400">
            Your browser couldn&apos;t start WebGL, so the playable world
            can&apos;t run.
          </p>
          <Link
            href="/#home"
            className="mt-5 inline-block rounded-xl bg-cyan-400/20 px-5 py-2.5 text-cyan-200 hover:bg-cyan-400/30"
          >
            Open the regular portfolio
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 overflow-hidden bg-[#030712]">
      <Link href="/#home" className="skip-link">
        Skip the game: open the regular portfolio
      </Link>
      <div className="absolute inset-0 touch-none">
        <Scene />
      </div>
      <div
        className={`pointer-events-none absolute inset-0 ${started ? startStyles.hudEnter : ""}`}
      >
        <Hud />
      </div>
      <StartScreen
        onStart={() => {
          setStarted(true);
          const q = new URLSearchParams(location.search),
            id = q.get("zone");
          if (id === "projects" && q.has("project"))
            useSelection.setState({ project: q.get("project") || "" });
          let first = true;
          try {
            first = !localStorage.getItem("redshift.arrived.v1");
          } catch {}
          if (
            (first || q.get("arrival") === "replay") &&
            motionPref !== "reduce" &&
            !window.matchMedia("(prefers-reduced-motion: reduce)").matches
          ) {
            startArrival(
              id && isZoneId(id) ? id : undefined,
              q.get("view") === "panel",
            );
          } else if (id && isZoneId(id)) {
            useGame.getState().dismissIntro();
            travelToZone(id, q.get("view") === "panel");
          }
        }}
      />
      <GameAnalytics />
    </div>
  );
}
