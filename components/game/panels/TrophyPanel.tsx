"use client";
import { useState } from "react";
import { Search, Award } from "lucide-react";
import { certificates } from "@/components/certificates/certificatesData";
const archive = [...certificates].sort(
  (a, b) => Number(!!b.pdf && b.pdf !== "#") - Number(!!a.pdf && a.pdf !== "#"),
);
export default function TrophyPanel() {
  const [q, search] = useState(""),
    [done, filter] = useState(false),
    [id, pick] = useState(""),
    [zoom, setZoom] = useState(false);
  const list = archive.filter(
    (c) =>
      (!done || c.status === "completed") &&
      [c.title, c.issuer, c.year, ...c.skills]
        .join(" ")
        .toLowerCase()
        .includes(q.toLowerCase().trim()),
  );
  const c = list.find((v) => v.id === id) ?? list[0];
  const file = c?.pdf && c.pdf !== "#" ? c.pdf : null;
  return (
    <div>
      <div className="tools">
        <label className="lookup">
          <Search size={16} />
          <input
            type="search"
            value={q}
            aria-label="Search credentials"
            onChange={(e) => search(e.target.value)}
            placeholder="Issuer, skill or year"
          />
        </label>
        <button aria-pressed={done} onClick={() => filter(!done)}>
          Completed only
        </button>
      </div>
      {c ? (
        <>
          <div className="station-stats">
            <strong>
              {list.indexOf(c) + 1} / {list.length}
            </strong>{" "}
            credentials
            <button
              onClick={() => {
                pick(
                  list[(list.indexOf(c) - 1 + list.length) % list.length].id,
                );
                setZoom(false);
              }}
            >
              ← Previous
            </button>
            <button
              onClick={() => {
                pick(list[(list.indexOf(c) + 1) % list.length].id);
                setZoom(false);
              }}
            >
              Next →
            </button>
          </div>
          <div className="spread showcase" key={c.id}>
            <div>
              {file ? (
                <button
                  className="paper"
                  aria-label="Toggle certificate zoom"
                  aria-pressed={zoom}
                  onClick={() => setZoom(!zoom)}
                >
                  <img src={file} alt={c.title} />
                </button>
              ) : (
                <Award size={130} className="mx-auto opacity-50" />
              )}
            </div>
            <div className="inspect">
              <div className="kicker">
                {c.year} · {c.status.replace("-", " ")}
              </div>
              <h3>{c.title}</h3>
              <strong>{c.issuer}</strong>
              <p className="mt-4">{c.description}</p>
              <h4>Skills</h4>
              <div className="actions">
                {c.skills.map((skill) => (
                  <button
                    title={"Filter by " + skill}
                    key={skill}
                    onClick={() => search(q === skill ? "" : skill)}
                    aria-pressed={q === skill}
                  >
                    {skill}
                  </button>
                ))}
              </div>
              <div className="actions">
                <button
                  onClick={() => {
                    pick(list[(list.indexOf(c) + 1) % list.length].id);
                    setZoom(false);
                  }}
                >
                  Next credential →
                </button>
                {file && (
                  <a href={file} target="_blank" rel="noreferrer">
                    Open original ↗
                  </a>
                )}
              </div>
            </div>
          </div>
          {list.map((v) => (
            <button
              className="line"
              key={v.id}
              aria-pressed={v === c}
              onClick={(e) => {
                pick(v.id);
                setZoom(false);
                e.currentTarget.closest(".rs-content")?.scrollTo(0, 0);
              }}
            >
              {v.title}
              <small>{v.year}</small>
            </button>
          ))}
        </>
      ) : (
        <p className="empty">No matching credentials.</p>
      )}
    </div>
  );
}
