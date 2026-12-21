"use client";
import { useRef, useEffect } from "react";
import { ChevronsUp, Orbit, ScanLine } from "lucide-react";
import {
  flight,
  thrust,
  cycleGravity,
  useFlight,
  gravity,
  worlds,
} from "@/lib/game/flight";
import { input, playerState } from "@/lib/game/input";
import { useGame } from "@/lib/game/store";
import { usePort } from "@/lib/game/port";

export function FlightSettings() {
  const { world, steer, sensitivity, invert } = useFlight();
  return (
    <section className="rs-controls">
      <h3>Flight controls</h3>
      <div className="rs-options">
        {worlds.map((w) => (
          <button
            key={w}
            aria-pressed={world === w}
            onClick={() => useFlight.setState({ world: w })}
          >
            {w}
            <small>{(gravity[w] / 9.81).toFixed(2)} g</small>
          </button>
        ))}
      </div>
      <label>
        <input
          type="checkbox"
          checked={steer}
          onChange={(e) => useFlight.setState({ steer: e.target.checked })}
        />{" "}
        Mouse steering while moving
      </label>
      <label>
        Look sensitivity · {sensitivity.toFixed(1)}×
        <input
          type="range"
          min=".3"
          max="1.8"
          step=".1"
          value={sensitivity}

          onChange={(e) =>
            useFlight.setState({ sensitivity: Number(e.target.value) })
          }
        />
      </label>
      <label>
        <input
          type="checkbox"
          checked={invert}
          onChange={(e) => useFlight.setState({ invert: e.target.checked })}
        />{" "}
        Invert vertical look
      </label>
      <p>
        Drag to turn and tilt. Fixed-distance camera. C centers the camera. L
        captures the mouse for continuous look. Escape releases it. Reduced
        motion disables hands-free steering.
      </p>
    </section>
  );
}

export default function FlightDeck() {
  const world = useFlight((s) => s.world);
  const locked = useGame((s) => !!s.openPanel || s.settingsOpen || s.helpOpen);
  const busy = usePort((s) => s.gate >= 0 || !!s.launch);
  const status = useRef<HTMLSpanElement>(null);
  const height = useRef<HTMLSpanElement>(null),
    speed = useRef<HTMLSpanElement>(null),
    fuel = useRef<HTMLMeterElement>(null);
  useEffect(() => {
    const id = setInterval(() => {
      if (status.current) {
        const text = input.keys.has("KeyX")
          ? "BRAKE"
          : playerState.surge
            ? "SURGE"
            : usePort.getState().precision
              ? "FINE"
              : playerState.speed > 30
                ? "BOOST"
                : playerState.moving
                  ? "GLIDE"
                  : "HOVER";
        if (status.current.textContent !== text)
          status.current.textContent = text;
      }
      if (height.current) height.current.textContent = flight.height.toFixed(1);
      if (speed.current)
        speed.current.textContent = playerState.speed.toFixed(1);
      if (fuel.current) fuel.current.value = flight.charge;
    }, 80);
    return () => {
      clearInterval(id);
      thrust(false);
    };
  }, []);
  if (locked || busy) return null;
  return (
    <div className="rs-flight">
      <span className="boot-status" ref={status}>
        HOVER
      </span>
      <button
        onClick={cycleGravity}
        title="Cycle gravity (G)"
        aria-label={"Gravity " + world + ". Change gravity"}
      >
        <Orbit size={18} />
        <span>
          {world}
          <small>{(gravity[world] / 9.81).toFixed(2)} g</small>
        </span>
      </button>
      <div className="rs-instruments">
        <span>
          <span ref={height}>0.0</span> m ↑
        </span>
        <span>
          <span ref={speed}>0.0</span> m/s
        </span>
        <meter
          aria-label="Rocket boot lift charge"
          ref={fuel}
          min="0"
          max="1"
          defaultValue="1"
        />
      </div>
      <button
        className="rs-center"
        title="Center view (C)"
        aria-label="Center view"
        onClick={() => window.dispatchEvent(new Event("flight-center"))}
      >
        <ScanLine size={17} />
      </button>
      <button
        className="rs-jump"
        aria-label="Hold for vertical thrust"
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId);
          thrust(true);
        }}
        onLostPointerCapture={() => thrust(false)}
        onPointerUp={() => thrust(false)}
        onPointerCancel={() => thrust(false)}
        onClick={(e) => {
          if (e.detail === 0) flight.queued = true;
        }}
      >
        <ChevronsUp size={18} />
        Lift
      </button>
    </div>
  );
}
