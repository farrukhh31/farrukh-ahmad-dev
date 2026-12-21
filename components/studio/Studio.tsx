"use client";
import { useEffect, useState, useRef } from "react";
import {
  Terminal,
  GitBranch,
  AudioLines,
  ArrowUpRight,
} from "lucide-react";
import { Projects } from "@/components/Projects/Projects-s";
import { track } from "@/lib/analytics/client";
import Spectrum from "./Spectrum";
import "./studio.css";
const tabs = [
  { label: "Audio", icon: AudioLines },
  { label: "Terminal", icon: Terminal },
  { label: "GitHub", icon: GitBranch },
];
const commands = [
  "help",
  "whoami",
  "projects",
  "skills",
  "github",
  "audio",
  "play",
  "tour",
  "contact",
  "clear",
];
function Console({ go }: { go: (i: number) => void }) {
  const [cmd, set] = useState(""),
    [log, write] = useState<string[]>([
      "Orbit ready. Type help or search with find unity.",
    ]);
  const history = useRef<string[]>([]),
    idx = useRef(0),
    box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (box.current) box.current.scrollTop = box.current.scrollHeight;
  }, [log]);
  function run(raw: string) {
    const q = raw.trim().toLowerCase();
    if (!q) return;
    history.current.push(raw);
    idx.current = history.current.length;
    set("");
    const reply: Record<string, string> = {
      help: commands.join(" · ") + " · find <keyword>",
      whoami:
        "Farrukh Ahmad / CS at NED University, Karachi / Full stack, games and DevOps",
      skills: [...new Set(Projects.flatMap((p) => p.technologies))]
        .slice(0, 22)
        .join(" · "),
      projects: Projects.map((p) => p.title.split(" - ")[0]).join(" / "),
    };
    if (q === "clear") return write([]);
    if (q === "github" || q === "audio") return go(q === "github" ? 2 : 0);
    if (["play", "tour", "contact"].includes(q)) {
      location.assign(q === "contact" ? "#contact" : "/" + q);
      return;
    }
    const result = q.startsWith("find ")
      ? Projects.filter((p) =>
          [p.title, p.description, ...p.technologies]
            .join(" ")
            .toLowerCase()
            .includes(q.slice(5)),
        )
          .map((p) => p.title)
          .join("\n") || "No matching project."
      : Object.hasOwn(reply, q)
        ? reply[q]
        : "Unknown command. Try help.";
    write((l) => [...l.slice(-28), "› " + raw, result]);
  }
  return (
    <>
      <div className="rs-log" role="log" tabIndex={0} ref={box}>
        {log.map((s, i) => (
          <div key={i}>{s}</div>
        ))}
      </div>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          run(cmd);
        }}
      >
        <b>~/redshift $</b>
        <input
          autoComplete="off"
          spellCheck={false}
          aria-label="Portfolio command"
          maxLength={90}
          value={cmd}
          placeholder="help"
          onChange={(e) => set(e.target.value)}
          onKeyDown={(e) => {
            if (["ArrowDown", "ArrowUp"].includes(e.key)) {
              e.preventDefault();
              idx.current = Math.min(
                history.current.length,
                Math.max(0, idx.current + (e.key === "ArrowUp" ? -1 : 1)),
              );
              set(history.current[idx.current] || "");
            }
          }}
        />
        <button>Run ↵</button>
      </form>
      <div className="rs-row">
        {["projects", "find unity", "skills", "play", "contact"].map((c) => (
          <button key={c} onClick={() => run(c)}>
            {c}
          </button>
        ))}
      </div>
    </>
  );
}
type Feed = {
  repos: number;
  followers: number;
  at: number;
  recent: { name: string; language: string | null; stars: number }[];
};
function Git() {
  const [feed, show] = useState<Feed | null>(null),
    [error, fail] = useState(false),
    [attempt, retry] = useState(0);
  useEffect(() => {
    const c = new AbortController();
    fetch("/api/github", { signal: c.signal })
      .then((r) => {
        if (!r.ok) throw Error();
        return r.json();
      })
      .then(show)
      .catch(() => {
        if (!c.signal.aborted) fail(true);
      });
    return () => c.abort();
  }, [attempt]);
  const url = "https://github.com/farrukhh31";
  return (
    <>
      <div className="rs-row">
        <a href={url} target="_blank" rel="noreferrer">
          @farrukhh31 <ArrowUpRight />
        </a>
        <button
          onClick={() => {
            fail(false);
            show(null);
            retry(attempt + 1);
          }}
        >
          Refresh
        </button>
      </div>
      {error ? (
        <p role="alert">
          GitHub is unavailable. Open the profile above or retry later.
        </p>
      ) : !feed ? (
        <p role="status">Reading public activity…</p>
      ) : (
        <>
          <h3>
            {feed.repos} public repos · {feed.followers} followers
          </h3>
          <p>Recently pushed / fetched {new Date(feed.at).toLocaleString()}</p>
          {feed.recent.map((p) => (
            <a
              key={p.name}
              className="rs-repo"
              href={url + "/" + encodeURIComponent(p.name)}
              target="_blank"
              rel="noreferrer"
            >
              {p.name}
              <span>
                {p.language} · ★ {p.stars}
              </span>
            </a>
          ))}
        </>
      )}
    </>
  );
}
export default function Studio() {
  const [tab, select] = useState(0);
  function go(i: number) {
    select(i);
    track("studio", tabs[i].label.toLowerCase());
  }
  return (
    <section className="folio-block" id="studio" aria-label="Developer studio">
      <div className="rs-studio">
        <header>
          <strong>
            REDSHIFT <span>/</span> LAB
          </strong>
          <div className="rs-row">
            {tabs.map(({ icon: Icon, label }, i) => (
              <button key={i} aria-pressed={tab === i} onClick={() => go(i)}>
                <Icon />
                {label}
              </button>
            ))}
          </div>
        </header>
        {tab === 0 ? <Spectrum /> : tab === 1 ? <Console go={go} /> : <Git />}
      </div>
    </section>
  );
}
