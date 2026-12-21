"use client";
import { useLayoutEffect, useRef, useState } from "react";
import { RotateCcw, Orbit, Pause, Zap } from "lucide-react";
import { viewer } from "./stationView";
import type { Zone } from "@/lib/game/zones";
import { motion } from "@/lib/game/atmosphere";
import { sfx } from "@/lib/game/audio";
const effects = {
  plaza: "Test gantry",
  about: "Spin satellite",
  skills: "Charge crystals",
  projects: "Pulse arcade",
  quest: "Trace path",
  trophy: "Spin trophy",
  resume: "Scan document",
  cinema: "Flash marquee",
  oracle: "Sync rings",
  hire: "Test flight",
  comms: "Send pulse",
};
export default function StationStage({
  zone,
  index,
}: {
  zone: Zone;
  index: number;
}) {
  const box = useRef<HTMLDivElement>(null);
  const grab = useRef<{ x: number; y: number } | null>(null);
  const [spin, setSpin] = useState(false);
  const [pulse, trigger] = useState(0);
  function reset() {
    viewer.angle = -0.38;
    viewer.pitch = 0.33;
    viewer.spin = false;
    setSpin(false);
  }
  useLayoutEffect(() => {
    const el = box.current!;
    function size() {
      const r = el.getBoundingClientRect();
      viewer.width = r.width;
      viewer.height = r.height;
      viewer.x = r.left + r.width / 2;
      viewer.y = r.top + r.height * 0.48;
    }
    viewer.id = zone.id;
    viewer.angle = -0.38;
    viewer.pitch = 0.33;
    viewer.spin = false;
    viewer.until = 0;
    const observer = new ResizeObserver(size);
    observer.observe(el);
    size();
    window.addEventListener("resize", size);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", size);
      viewer.id = null;
      viewer.width = 0;
    };
  }, [zone.id]);
  return (
    <div className="station-window" ref={box}>
      <div className="station-caption">
        <span>RS–{String(index + 1).padStart(2, "0")}</span>
        {zone.name}
      </div>
      <div
        className="station-drag"
        role="group"
        tabIndex={0}
        aria-label="Rotate station with drag or arrow keys"
        onKeyDown={(e) => {
          if (!e.key.startsWith("Arrow")) return;
          e.preventDefault();
          e.stopPropagation();
          viewer.angle +=
            e.key === "ArrowRight" ? 0.22 : e.key === "ArrowLeft" ? -0.22 : 0;
          viewer.pitch = Math.max(
            0.08,
            Math.min(
              1.14,
              viewer.pitch +
                (e.key === "ArrowUp" ? 0.1 : e.key === "ArrowDown" ? -0.1 : 0),
            ),
          );
        }}
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId);
          grab.current = { x: e.clientX, y: e.clientY };
          viewer.spin = false;
          setSpin(false);
        }}
        onLostPointerCapture={() => {
          grab.current = null;
        }}
        onPointerMove={(e) => {
          const p = grab.current;
          if (!p || !e.currentTarget.hasPointerCapture(e.pointerId)) return;
          viewer.angle -= (e.clientX - p.x) * 0.012;
          viewer.pitch = Math.max(
            0.08,
            Math.min(1.14, viewer.pitch + (e.clientY - p.y) * 0.008),
          );
          p.x = e.clientX;
          p.y = e.clientY;
        }}
      />
      {pulse !== 0 && <div className="station-wave" key={pulse} />}
      <div className="station-actions">
        <small>Drag to rotate</small>
        <div>
          <button
            aria-label="Reset 3D view"
            title="Reset 3D view"
            onClick={reset}
          >
            <RotateCcw size={16} />
          </button>
          <button
            className="stage-fire"
            onClick={() => {
              viewer.until = performance.now() + 2600;
              trigger((n) => n + 1);
              sfx.success();
            }}
          >
            <Zap size={15} />
            {effects[zone.id]}
          </button>
          <button
            aria-pressed={spin}
            aria-label="Orbit station"
            title="Orbit station"
            onClick={() => {
              if (motion.reduced) {
                viewer.angle += Math.PI / 4;
                return;
              }
              viewer.spin = !spin;
              setSpin(!spin);
            }}
          >
            {spin ? <Pause size={16} /> : <Orbit size={17} />}
          </button>
        </div>
      </div>
    </div>
  );
}
