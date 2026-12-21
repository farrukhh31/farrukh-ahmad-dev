"use client";
import { askProject } from "@/components/Companion/state";
import { useGame } from "@/lib/game/store";
import PlayDemo from "@/components/Arcade/PlayDemo";

import { useShelf } from "./shelf";
import { useEffect, useMemo, useState } from "react";
import { ArrowDown, ArrowUp, Search } from "lucide-react";
import { Projects, type Project } from "@/components/Projects/Projects-s";
import { useSelection } from "./selection";
import { SafeImg } from "./shared";

type Filter = "all" | Project["category"];
type Sort = "featured" | "az" | "custom";

const CATEGORY = {
  gamedev: { label: "Game Dev", color: "#f472b6" },
  webdev: { label: "Full-Stack", color: "#22d3ee" },
  ai: { label: "AI", color: "#f87171" },
  devops: { label: "DevOps", color: "#a78bfa" },
} as const;

function VideoBox({ src }: { src: string }) {
  const [failed, setFailed] = useState(false);
  if (failed) {
    return (
      <p className="mt-3 rounded-xl border border-dashed border-white/10 p-3 text-xs text-slate-500">
        Video file not found at {src}. Add it to /public/videos to enable
        playback.
      </p>
    );
  }
  return (
    <video
      src={src}
      controls
      preload="metadata"
      onError={() => setFailed(true)}
      className="mt-3 aspect-video w-full rounded-xl bg-black"
    />
  );
}

export default function ProjectsPanel() {
  const { saved, toggle } = useShelf();
  const [only, setOnly] = useState(false);
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<Filter>("all");
  const [sort, setSort] = useState<Sort>("featured");
  const [order, setOrder] = useState<string[]>(() =>
    Projects.map((p) => p.slug),
  );
  const [playing, setPlaying] = useState<string | null>(null);

  const categories = useMemo(
    () => Array.from(new Set(Projects.map((p) => p.category))),
    [],
  );

  const list = useMemo(() => {
    const q = query.trim().toLowerCase();
    let out = Projects.filter(
      (p) =>
        (!only || saved.includes(p.slug)) &&
        (filter === "all" || p.category === filter) &&
        (!q ||
          [p.title, p.description, ...p.technologies]
            .join(" ")
            .toLowerCase()
            .includes(q)),
    );
    if (sort === "az")
      out = [...out].sort((a, b) => a.title.localeCompare(b.title));
    else if (sort === "featured")
      out = [...out].sort(
        (a, b) => Number(!!b.featured) - Number(!!a.featured),
      );
    else
      out = [...out].sort(
        (a, b) => order.indexOf(a.slug) - order.indexOf(b.slug),
      );
    return out;
  }, [query, filter, sort, order, only, saved]);

  const selected = useSelection((s) => s.project),
    p = list.find((x) => x.slug === selected) ?? list[0];
  const [alt, showAlt] = useState(false);
  const index = list.indexOf(p);
  useEffect(() => {
    if (p && selected !== p.slug) useSelection.setState({ project: p.slug });
  }, [p, selected]);
  function select(slug: string) {
    useSelection.setState({ project: slug });
    setPlaying(null);
    showAlt(false);
  }
  return (
    <div>
      <div className="tools">
        <label className="lookup">
          <Search size={16} />
          <input
            type="search"
            aria-label="Search projects"
            placeholder="Search projects or tech"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </label>
        <select
          aria-label="Order projects"
          value={sort}
          onChange={(e) => setSort(e.target.value as Sort)}
        >
          <option value="featured">Featured first</option>
          <option value="az">A to Z</option>
          <option value="custom">Custom order</option>
        </select>
        <button aria-pressed={only} onClick={() => setOnly(!only)}>
          ★ Saved ({saved.length})
        </button>
      </div>
      <div className="tabs">
        {(["all", ...categories] as Filter[]).map((c) => (
          <button
            key={c}
            aria-pressed={filter === c}
            onClick={() => setFilter(c)}
          >
            {c === "all" ? "All projects" : CATEGORY[c].label}
          </button>
        ))}
      </div>
      {only && saved.length > 0 && (
        <div className="rs-strip">
          <button
            onClick={() => {
              const projects = Projects.filter((p) =>
                saved.includes(p.slug),
              ).map((p) =>
                [
                  p.title,
                  p.technologies.join(" · "),
                  p.demo || p.github || location.origin + "/#" + p.slug,
                ].join("\n"),
              );
              const url = URL.createObjectURL(
                new Blob([projects.join("\n\n")], { type: "text/plain" }),
              );
              const a = document.createElement("a");
              a.href = url;
              a.download = "Farrukh-shortlist.txt";
              a.click();
              setTimeout(() => URL.revokeObjectURL(url), 3000);
            }}
          >
            Export saved list ↓
          </button>
        </div>
      )}
      {list.length === 0 && (
        <p className="mt-8 text-center text-sm text-slate-500">
          No projects match that search.
        </p>
      )}

      {p && (
        <>
          <div
            className="station-strip"
            role="group"
            aria-label="Project previews"
          >
            {list.map((item, i) => (
              <button
                key={item.slug}
                aria-pressed={item === p}
                title={item.title}
                onClick={() => select(item.slug)}
              >
                <SafeImg src={item.image} alt="" />
                <span>
                  {String(i + 1).padStart(2, "0")} ·{" "}
                  {item.title.split(" - ")[0]}
                </span>
              </button>
            ))}
          </div>
          <div className="spread showcase" key={p.slug}>
            <div>
              {playing === p.slug && p.video ? (
                <VideoBox src={p.video} />
              ) : (
                <SafeImg
                  key={p.slug + alt}
                  className="feature"
                  src={alt && p.hoverImage ? p.hoverImage : p.image}
                  alt={p.title}
                />
              )}
              <div className="actions">
                <button
                  aria-label="Previous project"
                  onClick={() =>
                    select(list[(index + list.length - 1) % list.length].slug)
                  }
                >
                  ←
                </button>
                <small>
                  {index + 1} / {list.length}
                </small>
                <button
                  aria-label="Next project"
                  onClick={() => select(list[(index + 1) % list.length].slug)}
                >
                  →
                </button>
                {p.hoverImage && playing !== p.slug && (
                  <button onClick={() => showAlt(!alt)}>
                    {alt ? "Cover" : "Second view"}
                  </button>
                )}
                {p.video && (
                  <button
                    onClick={() =>
                      setPlaying(playing === p.slug ? null : p.slug)
                    }
                  >
                    {playing === p.slug ? "Close video" : "Watch demo"}
                  </button>
                )}
              </div>
            </div>
            <div className="inspect">
              <div className="kicker">{CATEGORY[p.category].label}</div>
              <h3>{p.title.split(" - ")[0]}</h3>
              <p>{p.description}</p>
              <h4>Technology</h4>
              <p>{p.technologies.join(" · ")}</p>
              {p.highlight && (
                <details>
                  <summary>Development notes</summary>
                  <p>{p.highlight}</p>
                </details>
              )}
              <div className="actions">
                <button onClick={()=>{useGame.getState().openZonePanel(null);askProject(p.slug)}}>Ask Orbit</button>
                <PlayDemo slug={p.slug} onOpen={()=>setPlaying(null)}/>
                <button
                  className="primary"
                  aria-pressed={saved.includes(p.slug)}
                  onClick={() => toggle(p.slug)}
                >
                  {saved.includes(p.slug) ? "★ Saved" : "☆ Save"}
                </button>
                {p.github && (
                  <a href={p.github} target="_blank" rel="noreferrer">
                    Source ↗
                  </a>
                )}
                {p.demo && (
                  <a href={p.demo} target="_blank" rel="noreferrer">
                    Live demo ↗
                  </a>
                )}
              </div>
            </div>
          </div>
          {list.map((item, i) => (
            <div className="project-row" key={item.slug}>
              <button
                className="line"
                aria-pressed={item === p}
                onClick={(e) => {
                  select(item.slug);
                  e.currentTarget.closest(".rs-content")?.scrollTo(0, 0);
                }}
              >
                {String(i + 1).padStart(2, "0")} &nbsp; {item.title}
                <small>↗</small>
              </button>
              {sort === "custom" && (
                <>
                  {([-1, 1] as const).map((d) => (
                    <button
                      key={d}
                      aria-label={
                        "Move " + item.title + (d === 1 ? " down" : " up")
                      }
                      disabled={!list[i + d]}
                      onClick={() => {
                        const target = list[i + d].slug;
                        setOrder((o) =>
                          o.map((x) =>
                            x === item.slug
                              ? target
                              : x === target
                                ? item.slug
                                : x,
                          ),
                        );
                      }}
                    >
                      {d === 1 ? (
                        <ArrowDown size={16} />
                      ) : (
                        <ArrowUp size={16} />
                      )}
                    </button>
                  ))}
                </>
              )}
            </div>
          ))}
        </>
      )}
    </div>
  );
}
