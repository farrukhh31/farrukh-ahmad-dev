"use client";
import { experience } from "@/components/Experience/ExperiencedData";
import { selectMilestone } from "../stationView";
import { useEffect, useState } from "react";
import { travelToZone } from "@/lib/game/travel";
export default function QuestPanel() {
  const [view, set] = useState("All"),
    [id, pick] = useState("");
  const list = experience.filter(
    (e) => view === "All" || e.type === view.toLowerCase(),
  );
  const e = list.find((x) => x.id === id) ?? list[0];
  useEffect(() => selectMilestone(experience.indexOf(e), experience.length), [e]);
  return (
    <div>
      <div className="tabs">
        {["All", "Work", "Education"].map((v) => (
          <button key={v} aria-pressed={view === v} onClick={() => set(v)}>
            {v}
          </button>
        ))}
      </div>
      <div className="station-stats">
        <span>
          Milestone{" "}
          <strong>
            {list.indexOf(e) + 1} / {list.length}
          </strong>
        </span>
        <input
          aria-label="Explore milestones"
          type="range"
          min={1}
          max={list.length}
          value={list.indexOf(e) + 1}
          disabled={list.length < 2}
          style={{ accentColor: "var(--ink)", flex: 1 }}
          onChange={(ev) => pick(list[Number(ev.target.value) - 1].id)}
        />
      </div>
      <div className="spread timeline">
        <div className="track">
          {list.map((x) => (
            <button
              key={x.id}
              aria-pressed={x === e}
              onClick={() => pick(x.id)}
            >
              <small>{x.year}</small>
              {x.role}
            </button>
          ))}
        </div>
        <div key={e.id} className="inspect">
          <div className="kicker">
            {e.type} / {e.year}
          </div>
          <h3>{e.company}</h3>
          <strong>{e.role}</strong>
          <p className="mt-4">{e.description}</p>
          <h4>Focus areas</h4>
          <p>{e.technologies.join(" · ")}</p>
          <div className="actions">
            <button
              onClick={() => pick(list[(list.indexOf(e) + 1) % list.length].id)}
            >
              Next milestone →
            </button>
            <button onClick={() => travelToZone("resume")}>Résumé ↗</button>
          </div>
        </div>
      </div>
    </div>
  );
}
