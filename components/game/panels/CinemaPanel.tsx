"use client";
import { useState, useRef, useEffect } from "react";
import { duckMusic } from "@/lib/game/music";
import { Projects } from "@/components/Projects/Projects-s";
import { useSelection } from "./selection";
import { travelToZone } from "@/lib/game/travel";
export const PROMO_SRC = "/videos/promo.mp4?v=signal2";
const reels = [
  {
    title: "REDSHIFT Showreel",
    video: PROMO_SRC,
    image: "/videos/promo-poster.jpg?v=wide1",
    slug: "",
  },
  ...Projects.filter((p) => p.video),
];
export default function CinemaPanel() {
  const [auto, queue] = useState(false);
  const [index, pick] = useState(0),
    v = useRef<HTMLVideoElement>(null),
    [rate, set] = useState(1);
  const reel = reels[index];
  useEffect(() => () => duckMusic(false), []);
  return (
    <div className="spread cinema">
      <div>
        <div className="kicker">
          Now showing / {index + 1} of {reels.length}
        </div>
        <video
          key={index}
          ref={v}
          src={reel.video}
          poster={reel.image}
          controls
          playsInline
          preload="metadata"
          onLoadedMetadata={(e) => (e.currentTarget.playbackRate = rate)}
          onPlay={() => duckMusic(true, 0.08)}
          onPause={() => duckMusic(false)}
          onEnded={() => {
            duckMusic(true);
            if (auto && index + 1 < reels.length) pick(index + 1);
          }}
          autoPlay={auto && index > 0}
        />
        <div className="actions">
          <button
            onClick={() => {
              if (v.current) v.current.currentTime = 0;
            }}
          >
            Restart
          </button>
          {[0.75, 1, 1.25, 1.5].map((r) => (
            <button
              key={r}
              aria-pressed={rate === r}
              onClick={() => {
                set(r);
                if (v.current) v.current.playbackRate = r;
              }}
            >
              {r}×
            </button>
          ))}
        </div>
      </div>
      <div>
        <div className="actions">
          <button aria-pressed={auto} onClick={() => queue(!auto)}>
            Play next automatically · {auto ? "On" : "Off"}
          </button>
          <button
            onClick={() => {
              if (v.current)
                v.current.currentTime = Math.max(0, v.current.currentTime - 10);
            }}
          >
            −10 s
          </button>
          <button
            onClick={() => {
              if (v.current) v.current.currentTime += 10;
            }}
          >
            +10 s
          </button>
        </div>
        <h4>Screening queue</h4>
        {reels.map((r, i) => (
          <button
            key={r.slug}
            className="line"
            aria-pressed={index === i}
            onClick={() => {
              if (i !== index) {
                duckMusic(false);
                pick(i);
              }
            }}
          >
            0{i + 1} &nbsp; {r.title.split(" - ")[0]}
          </button>
        ))}
        {reel.slug && (
          <div className="actions">
            <button
              onClick={() => {
                useSelection.setState({ project: reel.slug });
                travelToZone("projects");
              }}
            >
              Open project ↗
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
