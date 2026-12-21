"use client";
import { useState } from "react";
import {
  ArrowUpRight,
  Check,
  Download,
  Navigation,
  Rocket,
  Route,
} from "lucide-react";
import {
  ACHIEVEMENTS,
  TOTAL_SKILLS,
  TOTAL_ZONES,
} from "@/lib/game/achievements";
import { useGame, levelFromXp } from "@/lib/game/store";
import { checklist, usePort } from "@/lib/game/port";
import { travelToZone } from "@/lib/game/travel";
import { playerState } from "@/lib/game/input";
import { ZONE_BY_ID, ZONES, type ZoneId } from "@/lib/game/zones";
import { sfx } from "@/lib/game/audio";
import { socialLinks } from "@/components/SocialSidebar/Sociallinks";
import { useShelf } from "./shelf";

export default function PlazaPanel() {
  const {
    xp,
    skills,
    visited,
    achievements,
    opened,
    openZonePanel: open,
    activeZone,
  } = useGame();
  const saved = useShelf((s) => s.saved);
  const { target, gate, launch } = usePort();
  const [waypointMode, setWaypointMode] = useState(false);
  const [destination, preview] = useState<ZoneId>(
    target ??
      checklist.find((id) => !opened[id]) ??
      ZONES.find((z) => !visited[z.id])?.id ??
      "projects",
  );
  const [remaining, filter] = useState(false);
  const done = checklist.filter((id) => opened[id]).length;
  const current = ZONE_BY_ID[destination];
  const pending = ACHIEVEMENTS.filter((a) => !achievements[a.id]);
  return (
    <div className="pad">
      <div className="pad-hero">
        <div className="kicker">
          Karachi · Level {levelFromXp(xp)} · {xp} XP
        </div>
        <h3>
          Farrukh Ahmad<span>.</span>
        </h3>
        <p>
          I build games, web apps and tools for deploying software. Pick a
          station to explore my work.
        </p>
        <div className="actions">
          <button className="primary" onClick={() => travelToZone("projects")}>
            Projects {saved.length > 0 && " · " + saved.length + " saved"}
            <ArrowUpRight size={16} />
          </button>
          <a href="/Farrukh_Ahmad_Resume.pdf" download>
            <Download size={15} />
            Résumé
          </a>
          {ZONES.some((z) => z.id !== "plaza" && !opened[z.id]) && (
            <button
              onClick={() =>
                travelToZone(
                  ZONES.find((z) => z.id !== "plaza" && !opened[z.id])!.id,
                )
              }
            >
              Next unexplored →
            </button>
          )}
          <button onClick={() => travelToZone("oracle")}>Ask Redshift</button>
        </div>
      </div>
      <div className="pad-progress">
        {[
          [Object.keys(visited).length, TOTAL_ZONES, "Stations"],
          [Object.keys(skills).length, TOTAL_SKILLS, "Skill orbs"],
          [
            ACHIEVEMENTS.length - pending.length,
            ACHIEVEMENTS.length,
            "Achievements",
          ],
        ].map(([n, max, label]) => (
          <div key={label}>
            {label}
            <b>
              {n} / {max}
            </b>
            <progress
              aria-label={String(label)}
              value={Number(n)}
              max={Number(max)}
            />
          </div>
        ))}
      </div>
      <div className="pad-plan">
        <section>
          <h4>
            <Route size={17} />
            Flight plan
            <button
              type="button"
              style={{ marginLeft: "auto", fontSize: 12, color: "#90edf5" }}
              aria-pressed={waypointMode}
              onClick={() => setWaypointMode(!waypointMode)}
            >
              {waypointMode ? "Back to flights" : "Plan waypoint"}
            </button>
          </h4>
          <div className="pad-map" role="group" aria-label="Station radar">
            <svg viewBox="0 0 200 200" aria-hidden="true">
              {[32, 76, 96].map((r) => (
                <circle
                  key={r}
                  cx="100"
                  cy="100"
                  r={r}
                  strokeDasharray={r === 76 ? undefined : "2 4"}
                />
              ))}
              {ZONES.slice(1).map((z) => (
                <path
                  key={z.id}
                  d={
                    "M100 100l" +
                    (z.position[0] * 0.7).toFixed(2) +
                    " " +
                    (z.position[2] * 0.7).toFixed(2)
                  }
                  stroke={destination === z.id ? z.color : undefined}
                  strokeWidth={destination === z.id ? 2 : 0.55}
                />
              ))}
            </svg>
            {ZONES.map((z, i) => (
              <button
                type="button"
                aria-label={(waypointMode ? "Mark " : "Fly to ") + z.name}
                title={z.name}
                key={z.id}
                onClick={() =>
                  waypointMode ? preview(z.id) : travelToZone(z.id)
                }
                data-preview={destination === z.id}
                onPointerEnter={() => !waypointMode && preview(z.id)}
                onFocus={() => !waypointMode && preview(z.id)}
                style={{
                  left: (50 + z.position[0] * 0.35).toFixed(2) + "%",
                  top: (50 + z.position[2] * 0.35).toFixed(2) + "%",
                  borderColor: z.color,
                }}
              >
                {i === 0 ? <Rocket size={16} /> : String(i).padStart(2, "0")}
              </button>
            ))}
          </div>
          <select
            aria-label="Destination"
            value={waypointMode ? destination : ""}
            onChange={(e) =>
              (waypointMode ? preview : travelToZone)(e.target.value as ZoneId)
            }
          >
            <option value="" disabled>
              Fly to a station…
            </option>
            {ZONES.map((z) => (
              <option key={z.id} value={z.id}>
                {z.name} · {z.section}
              </option>
            ))}
          </select>
          <p>
            {current.name} ·{" "}
            {activeZone === destination
              ? "You’re here"
              : Math.round(
                  Math.hypot(
                    playerState.x - current.position[0],
                    playerState.z - current.position[2],
                  ),
                ) + " m away"}{" "}
            · {opened[destination] ? "Opened" : "Unopened"}
          </p>
          <div className="actions">
            <button
              className="primary"
              onClick={() => {
                open(null);
                travelToZone(destination);
              }}
            >
              Travel now
            </button>
            <button
              disabled={!!launch || gate >= 0 || activeZone === destination}
              onClick={() => {
                usePort.setState({ target: destination });
                open(null);
                sfx.click();
              }}
            >
              <Navigation size={14} />
              Set waypoint
            </button>
          </div>
          {gate >= 0 && <small>Fast travel ends the race.</small>}
        </section>
        <section>
          <h4>
            <Rocket size={17} />
            Shuttle · {done}/3
          </h4>
          <p>Open these exhibits to unlock liftoff.</p>
          <div className="pad-check">
            {checklist.map((id, i) => (
              <button key={id} onClick={() => travelToZone(id)}>
                <b>{opened[id] ? <Check size={15} /> : "0" + (i + 1)}</b>
                <span>
                  {ZONE_BY_ID[id].section}
                  <small>{ZONE_BY_ID[id].name}</small>
                </span>
                <ArrowUpRight size={15} />
              </button>
            ))}
          </div>
          <div className="actions">
            <button
              disabled={done < 3 || !!launch || gate >= 0}
              className="primary"
              onClick={() => {
                open(null);
                playerState.teleportTo = [0, 11];
                usePort.setState({
                  target: null,
                  precision: false,
                  launch: performance.now(),
                });
                sfx.launch();
              }}
            >
              <Rocket size={16} />
              {launch
                ? "In flight"
                : gate >= 0
                  ? "Race active"
                  : done < 3
                    ? "Launch locked"
                    : "Launch shuttle"}
            </button>
          </div>
        </section>
      </div>
      <div className="actions">
        {socialLinks.map((l) => (
          <a href={l.href} key={l.name} target="_blank" rel="noreferrer">
            {l.name}
            <ArrowUpRight size={13} />
          </a>
        ))}
        <button onClick={() => travelToZone("resume")}>View résumé</button>
      </div>
      <div className="tabs">
        <button aria-pressed={!remaining} onClick={() => filter(false)}>
          Achievements
        </button>
        <button aria-pressed={remaining} onClick={() => filter(true)}>
          Still to unlock ({pending.length})
        </button>
      </div>
      {(remaining ? pending : ACHIEVEMENTS).map((a) => (
        <div className="line" key={a.id}>
          {achievements[a.id] ? "✓" : "○"}{" "}
          <div>
            {a.title}
            <br />
            <small>{a.hint}</small>
          </div>
          <small>+{a.reward} XP</small>
        </div>
      ))}
      {remaining && !pending.length && <p>All achievements unlocked.</p>}
    </div>
  );
}
