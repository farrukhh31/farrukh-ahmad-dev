"use client";
import { ParticleTools, useParticles } from "@/components/Launch/ParticleTools";
import dynamic from "next/dynamic";
import Link from "next/link";
import { useEffect, useState } from "react";
import {
  ArrowUpRight,
  ArrowRight,
  Download,
  Gamepad2,
  MapPin,
  Mail,
  Sun,
  Moon,
  Hand,
  Compass,
  RotateCcw,
  ChevronsUp,
  ChevronDown,
  Orbit,
  MoveHorizontal,
} from "lucide-react";
import { ZONES } from "@/lib/game/zones";
import { useGame } from "@/lib/game/store";
import Horizon from "./Horizon";
const AvatarPreview = dynamic(() => import("./AvatarPreview"), { ssr: false });

function LocalTime() {
  const [time, set] = useState("");
  useEffect(() => {
    const fmt = new Intl.DateTimeFormat("en-GB", {
      timeZone: "Asia/Karachi",
      hour: "2-digit",
      minute: "2-digit",
    });
    const sync = () => set(fmt.format(new Date()));
    sync();
    const id = setInterval(sync, 15000);
    return () => clearInterval(id);
  }, []);
  return (
    <span className="port-time">
      <MapPin size={14} />
      Karachi, PK <time>{time}</time>
    </span>
  );
}

export default function LaunchCard({ onEnter }: { onEnter: () => void }) {
  const particles = useParticles();
  const [night, setNight] = useState(false);
  const [wave, setWave] = useState(0),
    [boost, setBoost] = useState(0),
    [reset, setReset] = useState(0);
  const [zone, setZone] = useState(ZONES[0]);
  const [ready, setReady] = useState(false);
  const visited = useGame((s) => s.visited);
  const reduced = useGame((s) => s.motionPref === "reduce");
  const [lighting, changeLighting] = useState(false);
  const params = new URLSearchParams();
  if (zone.id !== "plaza") {
    params.set("zone", zone.id);
    params.set("view", "panel");
  }
  if (lighting) params.set("light", night ? "night" : "day");
  const href = "/play" + (params.size ? "?" + params : "");
  const count = ZONES.filter((z) => visited[z.id]).length;
  return (
    <div
      className="island-shell"
      onPointerMove={(e) => {
        if (
          e.pointerType !== "mouse" ||
          reduced ||
          e.buttons ||
          matchMedia("(prefers-reduced-motion: reduce)").matches
        )
          return;
        const el = e.currentTarget,
          r = el.getBoundingClientRect();
        el.style.setProperty(
          "--pitch",
          (0.5 - (e.clientY - r.top) / r.height) * 3 + "deg",
        );
        el.style.setProperty(
          "--yaw",
          ((e.clientX - r.left) / r.width - 0.5) * 4 + "deg",
        );
      }}
      onPointerLeave={(e) => {
        e.currentTarget.style.removeProperty("--pitch");
        e.currentTarget.style.removeProperty("--yaw");
      }}
    >
      <article className="island-pass" data-night={night} data-calm={reduced}>
        <header className="port-bar">
          <strong>
            <i aria-hidden />
            REDSHIFT
          </strong>
          <div>
            <LocalTime />
            <button
              aria-label={night ? "Show daytime" : "Show nighttime"}
              title="Change lighting"
              onClick={() => {
                setNight(!night);
                changeLighting(true);
              }}
            >
              {night ? <Sun /> : <Moon />}
            </button>
          </div>
        </header>
        <div className="port-window">
          <Horizon />
          <div className="port-copy">
            <div className="port-kicker">
              Full stack <i /> Game dev <i /> DevOps
            </div>
            <h1 tabIndex={-1}>
              Farrukh <br />
              Ahmad<span>.</span>
            </h1>
            <p>Explore my work on rocket boots, or let me show you around.</p>
            <label className="port-pick">
              <Orbit size={17} />
              <span>Start at</span>
              <b>{zone.name}</b>
              <ChevronDown size={15} />
              <select
                aria-label="Starting station"
                value={zone.id}
                onChange={(e) =>
                  setZone(
                    ZONES.find((z) => z.id === e.target.value) ?? ZONES[0],
                  )
                }
              >
                {ZONES.map((z) => (
                  <option key={z.id} value={z.id}>
                    {z.name} · {z.section}
                    {visited[z.id] ? " ✓" : ""}
                  </option>
                ))}
              </select>
            </label>
            <div className="port-paths">
              <Link prefetch={false} href={href}>
                <Gamepad2 />
                Enter spaceport
                <ArrowRight />
              </Link>
              <Link
                prefetch={false}
                href={
                  lighting
                    ? "/tour?light=" + (night ? "night" : "day")
                    : "/tour"
                }
              >
                <Compass />
                Guided tour
              </Link>
            </div>
          </div>
          <div className="port-view" data-ready={ready}>
            <AvatarPreview
              night={night}
              wave={wave}
              boost={boost}
              reset={reset}
              subject={particles.subject}
              pulse={particles.pulse}
              select={particles.select}
              onReady={setReady}
              calm={reduced}
            />
            {ready && (
              <div className="port-tools" data-active={!!particles.subject}>
                {particles.subject && (
                  <small className="bead-hint">
                    Sweep to scatter · Hold for more
                  </small>
                )}
                {!particles.subject && (
                  <>
                    <span>
                      <MoveHorizontal />
                      Drag to rotate
                    </span>
                    <button
                      aria-label="Wave"
                      title="Wave"
                      onClick={() => setWave((n) => n + 1)}
                    >
                      <Hand />
                    </button>
                    <button
                      aria-label="Test rocket boots"
                      title="Test rocket boots"
                      onClick={() => setBoost((n) => n + 1)}
                    >
                      <ChevronsUp />
                    </button>
                    <button
                      aria-label="Reset 3D view"
                      title="Reset 3D view"
                      onClick={() => setReset((n) => n + 1)}
                    >
                      <RotateCcw />
                    </button>
                  </>
                )}
                <ParticleTools tools={particles} />
              </div>
            )}
          </div>
        </div>
        <footer className="port-foot">
          <button onClick={onEnter}>
            Standard portfolio <ArrowUpRight />
          </button>
          <a href="#Recruiter" onClick={onEnter}>
            Recruiter <ArrowUpRight />
          </a>
          {count > 0 && (
            <span className="port-progress">
              {count} / {ZONES.length} visited
            </span>
          )}
          <a href="/Farrukh_Ahmad_Resume.pdf" download>
            <Download />
            Résumé
          </a>
          <a href="mailto:afarrukh553@gmail.com">
            <Mail />
            Email
          </a>
        </footer>
      </article>
    </div>
  );
}
