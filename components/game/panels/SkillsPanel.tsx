"use client";
import { viewer } from "../stationView";
import { useEffect, useState, type CSSProperties } from "react";
import {
  List,
  Orbit,
  Search,
  Code2,
  Check,
  ArrowUpRight,
  Cloud,
  BrainCircuit,
} from "lucide-react";
import { skills } from "@/components/Skills/skillsData";
import { iconMap } from "@/components/Skills/iconMap";
import {
  categoryColor,
  CATEGORY_ORDER,
} from "@/components/Skills/categoryTheme";
import type { Skill } from "@/components/Skills/types";
import { travelToZone } from "@/lib/game/travel";
import { useGame } from "@/lib/game/store";
import { Projects } from "@/components/Projects/Projects-s";
import { useSelection } from "./selection";

function Logo({ skill, size = 23 }: { skill: Skill; size?: number }) {
  const Icon =
    skill.icon === "aws"
      ? Cloud
      : skill.icon === "openai"
        ? BrainCircuit
        : (iconMap[skill.icon as keyof typeof iconMap] ?? Code2);
  return <Icon size={size} aria-hidden />;
}
export default function SkillsPanel() {
  const items = useGame((s) => s.skills),
    open = travelToZone;
  const [id, pick] = useState(skills[0].id),
    [query, search] = useState(""),
    [missing, filter] = useState(false),
    [list, toggle] = useState(false);
  const hits = skills.filter(
    (s) =>
      (!missing || !items[s.id]) &&
      [s.name, s.category, ...s.projects]
        .join(" ")
        .toLowerCase()
        .includes(query.trim().toLowerCase()),
  );
  const chosen = hits.find((s) => s.id === id) ?? hits[0];
  useEffect(() => {
    viewer.skill = chosen?.id ?? "";
    return () => {
      viewer.skill = "";
    };
  }, [chosen]);
  const group = hits.filter((s) => s.category === chosen?.category);
  const color = chosen ? categoryColor(chosen.category) : "#74e2ff";
  const refs = skills.filter((s) => chosen?.related.includes(s.id));
  const showList = list || !!query.trim();
  const choose = (s: Skill) => {
    pick(s.id);
    search("");
    filter(false);
  };
  return (
    <div className="lab" style={{ "--ink": color } as CSSProperties}>
      <div className="tools">
        <label className="lookup">
          <Search size={16} />
          <input
            type="search"
            placeholder="Find a skill or project"
            aria-label="Find a skill or project"
            value={query}
            onChange={(e) => search(e.target.value)}
          />
        </label>
        <button aria-pressed={missing} onClick={() => filter(!missing)}>
          {missing ? "✓ " : ""}Uncollected
        </button>
        <button
          onClick={() => {
            search("");
            toggle(!showList);
          }}
        >
          {showList ? (
            <>
              <Orbit size={16} />
              Orbit
            </>
          ) : (
            <>
              <List size={16} />
              List
            </>
          )}
        </button>
      </div>
      <div className="tabs">
        {CATEGORY_ORDER.map((c) => (
          <button
            key={c}
            aria-pressed={chosen?.category === c}
            onClick={() => {
              choose(skills.find((s) => s.category === c)!);
              toggle(false);
            }}
          >
            {c === "Game Development" ? "Game dev" : c}
          </button>
        ))}
      </div>
      {!chosen ? (
        <div className="empty">
          No matches.{" "}
          <button onClick={() => choose(skills[0])}>Show all skills</button>
        </div>
      ) : (
        <div className="lab-split">
          {showList ? (
            <div className="roster">
              {hits.map((s) => (
                <button
                  key={s.id}
                  aria-pressed={chosen.id === s.id}
                  onClick={() => pick(s.id)}
                >
                  <Logo skill={s} size={18} />
                  {s.name}
                  <small>
                    {items[s.id] ? "✓ " : ""}
                    {s.category}
                  </small>
                </button>
              ))}
            </div>
          ) : (
            <div className="observatory">
              <div className="orbit-field" key={chosen.category}>
                <svg viewBox="0 0 400 400" aria-hidden="true">
                  {Array.from({ length: 150 }, (_, i) => (
                    <circle
                      key={i}
                      cx={(i * 137.25) % 400}
                      cy={(i * i * 15.47) % 400}
                      r={i % 11 === 0 ? 1.4 : 0.65}
                      fill="white"
                      opacity={0.12 + (i % 5) * 0.1}
                    />
                  ))}
                  <g fill="none" stroke="currentColor">
                    <circle
                      cx="200"
                      cy="200"
                      r="180"
                      opacity=".16"
                      strokeDasharray="1 6"
                      strokeWidth="3"
                    />
                    <circle cx="200" cy="200" r="146" opacity=".4" />
                    <circle
                      cx="200"
                      cy="200"
                      r="105"
                      opacity=".2"
                      strokeDasharray="3 6"
                    />
                    <ellipse
                      cx="200"
                      cy="200"
                      rx="194"
                      ry="69"
                      transform="rotate(-28 200 200)"
                      opacity=".24"
                    />
                    {group.map((s, i) => {
                      const a = (i * Math.PI * 2) / group.length;
                      return (
                        <line
                          key={s.id}
                          x1="200"
                          y1="200"
                          x2={200 + 146 * Math.sin(a)}
                          y2={200 - 146 * Math.cos(a)}
                          opacity={chosen.id === s.id ? 0.95 : 0.18}
                          strokeDasharray={chosen.id === s.id ? "" : "2 5"}
                        />
                      );
                    })}
                  </g>
                </svg>
                <div className="nucleus" key={chosen.id}>
                  <Logo skill={chosen} size={47} />
                </div>
                {group.map((s, i) => {
                  const a = (i * Math.PI * 2) / group.length;
                  return (
                    <button
                      className="moon"
                      key={s.id}
                      style={{
                        left: 50 + 36.5 * Math.sin(a) + "%",
                        top: 50 - 36.5 * Math.cos(a) + "%",
                      }}
                      aria-pressed={chosen.id === s.id}
                      onClick={() => pick(s.id)}
                    >
                      <Logo skill={s} />
                      <span>{s.name}</span>
                      {items[s.id] && <Check size={13} />}
                    </button>
                  );
                })}
              </div>
              <small>
                {Object.keys(items).length} / {skills.length} orbs collected in
                the grove
              </small>
            </div>
          )}
          <div className="inspect" key={chosen.id} aria-live="polite">
            <div className="kicker">
              {chosen.category} &nbsp; / &nbsp;{" "}
              {items[chosen.id] ? "Collected" : "In the grove"}
            </div>
            <h3>{chosen.name}</h3>
            <div className="actions">
              <button
                aria-label="Previous skill"
                onClick={() =>
                  pick(
                    group[
                      (group.indexOf(chosen) + group.length - 1) % group.length
                    ].id,
                  )
                }
              >
                ←
              </button>
              <span>
                {group.indexOf(chosen) + 1} / {group.length}
              </span>
              <button
                aria-label="Next skill"
                onClick={() =>
                  pick(group[(group.indexOf(chosen) + 1) % group.length].id)
                }
              >
                →
              </button>
            </div>
            <p>{chosen.description}</p>
            <div className="metrics">
              <strong>{chosen.level}</strong>
              <span>{chosen.experience}</span>
            </div>
            <div
              className="ticks"
              aria-label={"Self rating " + chosen.proficiency + " percent"}
              role="img"
            >
              <i style={{ width: chosen.proficiency + "%" }} />
            </div>
            <h4>Used in</h4>
            {chosen.projects.map((title) => {
              const p = Projects.find(
                (p) =>
                  p.title.toLowerCase().startsWith(title.toLowerCase()) ||
                  (title === "Portfolio" && p.slug === "developer-portfolio"),
              );
              return p ? (
                <button
                  key={title}
                  className="jump-link"
                  onClick={() => {
                    useSelection.setState({ project: p.slug });
                    open("projects");
                  }}
                >
                  {title}
                  <ArrowUpRight size={15} />
                </button>
              ) : (
                <div className="evidence" key={title}>
                  {title}
                </div>
              );
            })}
            {!!refs.length && (
              <>
                <h4>Related skills</h4>
                <div className="actions">
                  {refs.map((s) => (
                    <button key={s.id} onClick={() => choose(s)}>
                      <Logo skill={s} size={15} />
                      {s.name}
                    </button>
                  ))}
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
