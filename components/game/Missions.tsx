"use client";
import { looks, useLens } from "./conditions";
import { track } from "@/lib/analytics/client";
import { useState, useEffect, useRef } from "react";
import {
  ArrowUp,
  ScanLine,
  Camera,
  Flag,
  Rocket,
  Check,
  Orbit,
  X,
  Navigation,
  Download,
} from "lucide-react";
import { useGame } from "@/lib/game/store";
import { playerState, input } from "@/lib/game/input";
import { sfx } from "@/lib/game/audio";
import { ZONE_BY_ID } from "@/lib/game/zones";
import { travelToZone } from "@/lib/game/travel";
import { checklist, gates, startRace, usePort } from "@/lib/game/port";
import "./missions.css";

function RaceBar() {
  const { gate, start } = usePort();
  const arrow = useRef<HTMLSpanElement>(null);
  const timer = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const update = () => {
      const target = gates[gate];
      if (!target || !arrow.current || !timer.current) return;
      const dx = target.x - playerState.x,
        dz = target.z - playerState.z;
      arrow.current.style.transform =
        "rotate(" + (Math.atan2(dx, -dz) + playerState.camYaw) + "rad)";
      timer.current.textContent = start
        ? ((performance.now() - start) / 1000).toFixed(1) +
          "s · " +
          Math.round(Math.hypot(dx, dz)) +
          " m"
        : "Move to start";
    };
    update();
    const interval = setInterval(update, 65);
    return () => clearInterval(interval);
  }, [gate, start]);
  return (
    <div className="flight-bar">
      <span ref={arrow}>
        <ArrowUp />
      </span>
      <div>
        Gate {gate + 1} / 12
        <br />
        <span ref={timer} />
      </div>
      <button
        aria-label="Aim at next gate"
        title="Aim at next gate (C)"
        onClick={() => window.dispatchEvent(new Event("flight-center"))}
      >
        <ScanLine size={17} />
      </button>
      <button
        onClick={() => {
          usePort.setState({ gate: -1, precision: false });
          travelToZone("plaza");
        }}
      >
        Exit race
      </button>
    </div>
  );
}
export default function Missions() {
  const dialog = useRef<HTMLDialogElement>(null);
  const { precision, gate, launch, photo, result, best } = usePort();
  const opened = useGame((s) => s.opened);
  const panel = useGame((s) => !!s.openPanel || s.helpOpen || s.settingsOpen);
  const count = checklist.filter((id) => opened[id]).length;
  const lens = useLens();
  const [error, setError] = useState(false);
  useEffect(() => {
    try {
      const saved = Number(localStorage.getItem("redshift-rocket-189"));
      if (saved > 0 && Number.isFinite(saved))
        usePort.setState({ best: saved });
    } catch {}
    const exit = (e: KeyboardEvent) => {
      if (e.key === "Escape") usePort.setState({ photo: false });
    };
    const fail = () => setError(true);
    window.addEventListener("keydown", exit);
    window.addEventListener("port-failed", fail);
    return () => {
      window.removeEventListener("keydown", exit);
      window.removeEventListener("port-failed", fail);
    };
  }, []);
  function close() {
    dialog.current?.close();
  }
  if (photo)
    return (
      <div className="flight-bar">
        <select
          aria-label="Color grade"
          value={lens.look}
          onChange={(e) =>
            useLens.setState({ look: e.target.value as keyof typeof looks })
          }
        >
          {Object.keys(looks).map((l) => (
            <option key={l}>{l}</option>
          ))}
        </select>
        <button
          aria-pressed={lens.wide}
          onClick={() => useLens.setState({ wide: !lens.wide })}
        >
          {lens.wide ? "2.39:1" : "Full frame"}
        </button>
        <button
          aria-pressed={lens.grid}
          onClick={() => useLens.setState({ grid: !lens.grid })}
        >
          Grid
        </button>
        <button
          onClick={() => {
            setError(false);
            track("studio", "photo");
            window.dispatchEvent(new Event("port-save"));
          }}
        >
          <Download size={16} />
          {error ? "Retry PNG" : "Save PNG"}
        </button>
        <button onClick={() => usePort.setState({ photo: false })}>
          Exit photo
        </button>
      </div>
    );
  if (panel) return null;
  if (gate >= 0) return <RaceBar />;
  return (
    <>
      <button
        className="flight-toggle"
        onClick={() => {
          input.keys.clear();
          useGame.getState().dismissIntro();
          dialog.current?.showModal();
        }}
      >
        <Orbit size={18} />
        Missions <b>{count}/3</b>
      </button>
      {!!launch && (
        <div className="flight-bar" role="status">
          <Rocket /> Launch sequence active{" "}
          <button onClick={() => usePort.setState({ launch: 0 })}>Skip</button>
        </div>
      )}
      {!!result && (
        <div className="flight-bar">
          <Flag />
          Lap {(result / 1000).toFixed(2)}s · Best {(best / 1000).toFixed(2)}s
          <button onClick={() => usePort.setState({ result: 0 })}>OK</button>
        </div>
      )}
      <dialog
        className="flight-menu"
        aria-label="Mission control"
        ref={dialog}
        onKeyDown={(e) => e.stopPropagation()}
      >
        <header>
          <div>
            <small>REDSHIFT</small>
            <h2>Mission control</h2>
          </div>
          <button aria-label="Close missions" onClick={close}>
            <X />
          </button>
        </header>
        <section>
          <h3>
            <Rocket /> Launch the shuttle
          </h3>
          <p>
            Open all three exhibits to unlock liftoff. Pick a destination, then
            press E or tap Enter.
          </p>
          {checklist.map((id) => (
            <button
              key={id}
              onClick={() => {
                close();
                travelToZone(id);
                sfx.whoosh();
              }}
            >
              {opened[id] ? <Check /> : <Navigation />}
              {ZONE_BY_ID[id].section}
              <span>{opened[id] ? "Visited" : "Travel ↗"}</span>
            </button>
          ))}
          <button
            className="burn"
            disabled={count !== 3 || !!launch}
            onClick={() => {
              close();
              playerState.teleportTo = [0, 11];

              usePort.setState({
                target: null,
                launch: performance.now(),
                precision: false,
              });
              sfx.launch();
            }}
          >
            {launch
              ? "In flight"
              : count === 3
                ? "Launch shuttle"
                : "Launch locked · " + count + "/3"}
          </button>
        </section>
        <section>
          <h3>
            <Flag /> Rocket circuit
          </h3>
          <p>
            Fly your rocket boots through 12 gates in order. Follow the
            turquoise arrow with WASD or the joystick. Timing starts when you
            move. Fast travel ends the lap.
          </p>
          <button
            onClick={() => {
              close();
              startRace();
            }}
          >
            Start race
            <span>
              {best ? "Best " + (best / 1000).toFixed(2) + "s" : "12 gates"}
            </span>
          </button>
        </section>
        <footer>
          <button
            aria-pressed={precision}
            onClick={() => {
              usePort.setState({ precision: !precision });
              close();
            }}
          >
            <Orbit />
            {precision ? "Precision on" : "Precision off"}
          </button>
          <button
            onClick={() => {
              close();
              setError(false);
              usePort.setState({ photo: true });
            }}
          >
            <Camera />
            Photo mode
          </button>
        </footer>
      </dialog>
    </>
  );
}
