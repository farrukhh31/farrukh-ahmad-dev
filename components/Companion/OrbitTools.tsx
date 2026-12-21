"use client";
import { useEffect } from "react";
import { Bot, Navigation, Radio } from "lucide-react";
import { Projects } from "@/components/Projects/Projects-s";
import { useGame } from "@/lib/game/store";
import { usePort } from "@/lib/game/port";
import { ZONE_BY_ID } from "@/lib/game/zones";
import { useCompanion } from "./state";
import { suggest } from "./guide";
import { navigate } from "./navigation";
import type { ChatController } from "@/components/chat/useChatController";

export default function OrbitTools({
  c,
  game,
}: {
  c: ChatController;
  game: boolean;
}) {
  const here = useGame((s) => s.activeZone);
  const opened = useGame((s) => s.opened);
  const selected = useCompanion((s) => s.project);
  const title =
    Projects.find((p) => p.slug === selected)?.title.split(" - ")[0] ??
    "Waypoint";
  const visible = useCompanion((s) => s.visible);
  const target = usePort((s) => s.target);
  const destination = suggest(opened, here);
  const ur = c.lang === "ur";
  const name = ZONE_BY_ID[destination].name;
  useEffect(() => {
    useCompanion.setState({ active: true, voice: c.orb });
    return () => {
      useCompanion.setState({ active: false, voice: "idle" });
    };
  }, [c.orb]);
  return (
    <div className="orbit-toolbox">
      {game && (
        <div className="orbit-route">
          <button
            title="Toggle companion drone"
            aria-pressed={visible}
            onClick={() => {
              useCompanion.setState({ visible: !visible });
              try {
                localStorage.setItem("orbit.drone", String(!visible));
              } catch {}
            }}
          >
            <Bot /> {visible ? "On" : "Off"}
          </button>
          <button
            title="Fast travel to the next recommended station"
            onClick={() => navigate({ zone: destination })}
          >
            <Navigation /> {ur ? "اگلا" : "Fly to"} {name}
          </button>
          <button
            title="Mark the route for manual flight"
            onClick={() => {
              usePort.setState({ target: target ? null : destination });
              window.dispatchEvent(new Event("orbit-close"));
            }}
          >
            {target ? "Clear pin" : "Pin"}
          </button>
        </div>
      )}
      <div className="orbit-prompt">
        <Radio />
        {c.speaker.supported && (
          <button
            aria-label={
              "Voice speed " + c.speaker.rate + "x. Change playback speed"
            }
            onClick={() =>
              c.speaker.setRate(
                c.speaker.rate === 1
                  ? 1.25
                  : c.speaker.rate === 1.25
                    ? 0.85
                    : 1,
              )
            }
          >
            {c.speaker.rate}×
          </button>
        )}
        {game && !ur && (
          <button disabled={c.busy} onClick={() => c.submit("Where am I?")}>
            Guide me
          </button>
        )}
        <button
          disabled={c.busy}
          onClick={() =>
            c.submit(ur ? "وضاحت کریں " + title : "Explain " + title)
          }
        >
          {ur ? "وضاحت کریں " + title : "Explain " + title}
        </button>
        <button
          disabled={c.busy}
          onClick={() => c.submit(ur ? "مہارتیں کھولو" : "Take me to skills")}
        >
          {ur ? "مہارتیں کھولو" : "Take me to skills"}
        </button>
      </div>
    </div>
  );
}
