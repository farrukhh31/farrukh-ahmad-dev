"use client";
import { useEffect, useState } from "react";
import { Sparkles, Undo2, Orbit } from "lucide-react";
import type { Subject } from "./Scatter";
export function useParticles() {
  const [subject, select] = useState<Subject | null>(null);
  const [pulse, fire] = useState(0);
  useEffect(() => {
    if (!subject) return;
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        select(null);
      }
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [subject]);
  return { subject, select, pulse, fire };
}
export function ParticleTools({
  tools,
}: {
  tools: ReturnType<typeof useParticles>;
}) {
  const { subject, select, fire } = tools;
  if (!subject)
    return (
      <button
        className="bead-tool"
        aria-label="Scatter avatar"
        title="Scatter avatar or tap the rocket or planet"
        onClick={() => select("Avatar")}
      >
        <Sparkles />
        Scatter
      </button>
    );
  return (
    <>
      <button
        className="bead-tool"
        title="Switch model"
        aria-label={"Switch model, current " + subject}
        onClick={() =>
          select(
            subject === "Avatar"
              ? "Rocket"
              : subject === "Rocket"
                ? "Planet"
                : "Avatar",
          )
        }
      >
        <Orbit />
        {subject}
      </button>
      <button
        className="bead-tool"
        title="Push all particles outward"
        onClick={() => fire((n) => n + 1)}
      >
        <Sparkles />
        Burst
      </button>
      <button
        className="bead-tool"
        title="Restore solid model"
        onClick={() => select(null)}
      >
        <Undo2 />
        Reform
      </button>
    </>
  );
}
