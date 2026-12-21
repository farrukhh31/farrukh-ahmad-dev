"use client";
import { useState } from "react";
import { travelToZone } from "@/lib/game/travel";
import { useShelf } from "./shelf";
import { useSelection } from "./selection";
const options = [
  [
    "Web application",
    "React, Next.js and APIs",
    "What should your users be able to do?",
  ],
  [
    "Game development",
    "Unity, C# and 3D interaction",
    "What platform and gameplay do you have in mind?",
  ],
  [
    "DevOps",
    "Docker, Jenkins and CI/CD",
    "How are you deploying your application today?",
  ],
  [
    "Internship",
    "Software engineering and games",
    "What role and team are you hiring for?",
  ],
];
export default function HirePanel() {
  const interest = useShelf((s) => s.interest);
  const [role, tools, prompt] =
    options.find((v) => v[0] === interest) ?? options[0];
  const [mode, choose] = useState("Discuss later");
  const [when, set] = useState("Flexible"),
    [note, write] = useState("");
  return (
    <div className="spread hire">
      <div>
        <div className="kicker">01 / Choose a focus</div>
        <h3>What are you planning?</h3>
        {options.map(([v], i) => (
          <button
            className="line"
            key={v}
            aria-pressed={role === v}
            onClick={() => {
              useSelection.setState({ brief: "" });
              useShelf.setState({ interest: v });
            }}
          >
            0{i + 1} &nbsp; {v}
            <small>{v === role ? "✓" : "→"}</small>
          </button>
        ))}
      </div>
      <div>
        <div className="kicker">02 / Prepare a message</div>
        <h4>{tools}</h4>
        <p>{prompt}</p>
        <textarea
          aria-label="Project notes"
          placeholder="Add a few details (optional)"
          maxLength={900}
          rows={4}
          value={note}
          onChange={(e) => write(e.target.value)}
        />
        <h4>Work arrangement</h4>
        <div className="actions">
          {["Remote", "Karachi", "Hybrid", "Discuss later"].map((m) => (
            <button key={m} onClick={() => choose(m)} aria-pressed={mode === m}>
              {m}
            </button>
          ))}
        </div>
        <h4>Preferred start</h4>
        <div className="actions">
          {["Flexible", "This month", "Next month"].map((v) => (
            <button key={v} aria-pressed={when === v} onClick={() => set(v)}>
              {v}
            </button>
          ))}
        </div>
        <div className="actions">
          <button
            className="primary"
            onClick={() => {
              useShelf.setState({ interest: role });
              useSelection.setState({
                brief: [
                  "Hi Farrukh,",
                  "I’d like to discuss " +
                    (role === "Internship"
                      ? "an internship"
                      : role.toLowerCase()) +
                    ".",
                  note.trim(),
                  mode === "Discuss later" ? "" : "Work arrangement — " + mode,
                  "Preferred start — " + when,
                ]
                  .filter(Boolean)
                  .join("\n\n"),
              });
              travelToZone("comms");
            }}
          >
            Review message →
          </button>
        </div>
      </div>
    </div>
  );
}
