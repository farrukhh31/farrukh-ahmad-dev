"use client";
import { useRef, useState } from "react";
import { recruiterData } from "@/components/RecruiterSnapshot/data";
import { story } from "@/components/About/StoryData";
import { socialLinks } from "@/components/SocialSidebar/Sociallinks";
export default function AboutPanel() {
  const [i, set] = useState(0),
    x = useRef(0),
    c = story[i];
  return (
    <div>
      <div className="tabs">
        {story.map((v, j) => (
          <button key={v.id} onClick={() => set(j)} aria-pressed={i === j}>
            {v.title}
          </button>
        ))}
      </div>
      <div
        className="spread story"
        onTouchStart={(e) => (x.current = e.touches[0].clientX)}
        onTouchEnd={(e) => {
          const dx = x.current - e.changedTouches[0].clientX;
          if (Math.abs(dx) > 64)
            set((i + Math.sign(dx) + story.length) % story.length);
        }}
      >
        <div className="inspect" key={i}>
          <div className="kicker">
            Chapter 0{i + 1} / 0{story.length}
          </div>
          <h3>{c.subtitle}</h3>
          <p>{c.description}</p>
          <div className="station-stats">
            <span>
              <strong>{recruiterData.cgpa.value}</strong> CGPA
            </span>
            <span>NED · Karachi</span>
          </div>
          <div className="actions">
            {c.tags.map((t) =>
              story.filter((ch) => ch.tags.includes(t)).length === 1 ? (
                <span className="chapter-tag" key={t}>
                  {t}
                </span>
              ) : (
                <button
                  key={t}
                  title={"Next chapter about " + t}
                  onClick={() => {
                    const next = story.findIndex(
                      (v, j) => j > i && v.tags.includes(t),
                    );
                    set(
                      next < 0
                        ? story.findIndex((v) => v.tags.includes(t))
                        : next,
                    );
                  }}
                >
                  {t}
                </button>
              ),
            )}
          </div>
          <div className="actions">
            <button
              aria-label="Previous chapter"
              onClick={() => set((i + story.length - 1) % story.length)}
            >
              ←
            </button>
            <button onClick={() => set((i + 1) % story.length)}>
              Next chapter →
            </button>
          </div>
        </div>
        <div>
          <div
            className="portrait profile"
            role="img"
            aria-label="Farrukh Ahmad"
          />
          <div className="actions justify-center">
            {socialLinks.slice(0, 2).map((l) => (
              <a key={l.name} href={l.href} target="_blank" rel="noreferrer">
                {l.name} ↗
              </a>
            ))}
          </div>
        </div>
      </div>
      <details>
        <summary>Explore chapters by topic</summary>
        <div className="actions">
          {Array.from(new Set(story.flatMap((s) => s.tags))).map((t) => (
            <button
              key={t}
              onClick={(e) => {
                set(story.findIndex((v) => v.tags.includes(t)));
                e.currentTarget.closest(".rs-content")?.scrollTo(0, 0);
              }}
            >
              {t}
            </button>
          ))}
        </div>
      </details>
    </div>
  );
}
