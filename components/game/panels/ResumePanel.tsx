"use client";
import { useState } from "react";
import { RESUME_URL, RESUME_FILE } from "../PlayerCard";
import { travelToZone } from "@/lib/game/travel";
export default function ResumePanel() {
  const [copied, mark] = useState(false);
  const [zoom, set] = useState(false),
    open = travelToZone;
  return (
    <div className="spread reader">
      <button
        className="paper"
        aria-label="Zoom résumé"
        aria-pressed={zoom}
        onClick={() => set(!zoom)}
      >
        <img src="/resume-sheet-1.jpg" alt="Farrukh Ahmad résumé preview" />
      </button>
      <div>
        <div className="kicker">Résumé / PDF</div>
        <h3>Farrukh Ahmad</h3>
        <p>
          Full-stack development, games and DevOps. Select the page to zoom or
          open the original PDF for selectable text.
        </p>
        <div className="actions">
          <button
            onClick={async () => {
              const url = new URL(RESUME_URL, location.origin).href;
              try {
                await navigator.clipboard.writeText(url);
                mark(true);
                setTimeout(() => mark(false), 2200);
              } catch {
                window.prompt("Résumé link", url);
              }
            }}
          >
            {copied ? "Copied ✓" : "Copy PDF link"}
          </button>
          <a className="primary" href={RESUME_URL} download={RESUME_FILE}>
            Download PDF ↓
          </a>
          <a href={RESUME_URL} target="_blank" rel="noreferrer">
            Open PDF ↗
          </a>
        </div>
        <h4>Explore further</h4>
        <button className="line" onClick={() => open("quest")}>
          Work and education <small>→</small>
        </button>
        <button className="line" onClick={() => open("hire")}>
          Discuss a role <small>→</small>
        </button>
      </div>
    </div>
  );
}
