"use client";

import { useRef, useState, type CSSProperties } from "react";
import {
  Maximize2,
  Minimize2,
  ArrowLeft,
  ArrowRight,
  X,
  Link2,
  Check,
  Navigation,
  Rocket,
  Fingerprint,
  Boxes,
  Layers3,
  Route,
  Award,
  FileText,
  Film,
  MessagesSquare,
  BriefcaseBusiness,
  Radio,
} from "lucide-react";
import { useGame } from "@/lib/game/store";
import { ZONES, ZONE_BY_ID, ZoneId } from "@/lib/game/zones";
import { useDialogFocus } from "./useDialogFocus";

import StationStage from "./StationStage";
import PlazaPanel from "./panels/PlazaPanel";
import AboutPanel from "./panels/AboutPanel";
import SkillsPanel from "./panels/SkillsPanel";
import ProjectsPanel from "./panels/ProjectsPanel";
import QuestPanel from "./panels/QuestPanel";
import TrophyPanel from "./panels/TrophyPanel";
import CinemaPanel from "./panels/CinemaPanel";
import OraclePanel from "./panels/OraclePanel";
import CommsPanel from "./panels/CommsPanel";
import ResumePanel from "./panels/ResumePanel";
import HirePanel from "./panels/HirePanel";

import { travelToZone } from "@/lib/game/travel";
const icons = {
  plaza: Rocket,
  about: Fingerprint,
  skills: Boxes,
  projects: Layers3,
  quest: Route,
  trophy: Award,
  resume: FileText,
  cinema: Film,
  oracle: MessagesSquare,
  hire: BriefcaseBusiness,
  comms: Radio,
};
const titles = {
  plaza: "Launch pad",
  about: "About me",
  skills: "Skills",
  projects: "Projects",
  quest: "Experience",
  trophy: "Certificates",
  resume: "Résumé",
  cinema: "Screening room",
  oracle: "Ask Redshift",
  hire: "Work with me",
  comms: "Contact",
};
const BODY: Record<ZoneId, () => React.JSX.Element> = {
  plaza: PlazaPanel,
  about: AboutPanel,
  skills: SkillsPanel,
  projects: ProjectsPanel,
  quest: QuestPanel,
  trophy: TrophyPanel,
  cinema: CinemaPanel,
  oracle: OraclePanel,
  resume: ResumePanel,
  hire: HirePanel,
  comms: CommsPanel,
};

export default function ZonePanel() {
  const openPanel = useGame((s) => s.openPanel);
  const close = useGame((s) => s.openZonePanel);
  const opened = useGame((s) => s.opened);
  const dialogRef = useRef<HTMLDivElement>(null);
  const onKeyDown = useDialogFocus(openPanel !== null, dialogRef);
  const [copied, setCopied] = useState("");
  const [focus, expand] = useState(false);
  if (!openPanel) return null;
  const zone = ZONE_BY_ID[openPanel],
    Body = BODY[openPanel],
    index = ZONES.indexOf(zone);
  const adjacent = (step: number) =>
    ZONES[(index + step + ZONES.length) % ZONES.length];
  const Glyph = icons[zone.id];
  const share = async () => {
    const url = new URL("/play", location.origin);
    url.searchParams.set("zone", zone.id);
    url.searchParams.set("view", "panel");
    try {
      await navigator.clipboard.writeText(url.href);
      setCopied(zone.id);
      setTimeout(() => setCopied(""), 1800);
    } catch {
      window.prompt("Copy exhibit link", url.href);
    }
  };
  return (
    <div className="rs-scrim" onClick={() => close(null)}>
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="zone-title"
        className="rs-console studio panel-pop station-ui"
        data-focus={focus}
        data-zone={zone.id}
        onClick={(e) => e.stopPropagation()}
        onKeyDown={onKeyDown}
        style={{ "--signal": zone.color } as CSSProperties}
      >
        <aside>
          <div className="rs-brand">
            <span />
            REDSHIFT
          </div>
          <nav aria-label="Exhibit directory">
            {ZONES.map((z) => {
              const Icon = icons[z.id];
              return (
                <button
                  key={z.id}
                  title={titles[z.id]}
                  aria-label={titles[z.id]}
                  aria-current={openPanel === z.id ? "page" : undefined}
                  onClick={() => travelToZone(z.id)}
                >
                  <Icon size={16} />
                  <span>{titles[z.id]}</span>
                  {opened[z.id] && <Check size={13} aria-label="Opened" />}
                </button>
              );
            })}
          </nav>
          <div className="rs-read">
            <span>
              {Object.keys(opened).length} / {ZONES.length} explored
            </span>
            <progress value={Object.keys(opened).length} max={ZONES.length} />
          </div>
        </aside>
        {!focus && <StationStage key={zone.id} zone={zone} index={index} />}
        <div className="rs-main">
          <header>
            <div className="rs-icon">
              <Glyph size={23} />
            </div>
            <div>
              <small>
                {String(index + 1).padStart(2, "0")} · {zone.name}
              </small>
              <h2 id="zone-title">{titles[zone.id]}</h2>
            </div>
            <button
              aria-label={focus ? "Show 3D station" : "Expand content"}
              title={focus ? "Show 3D station" : "Expand content"}
              onClick={() => expand(!focus)}
            >
              {focus ? <Minimize2 /> : <Maximize2 />}
            </button>
            <button
              aria-label="Copy exhibit link"
              title="Copy exhibit link"
              onClick={share}
            >
              {copied === zone.id ? <Check /> : <Link2 />}
            </button>
            <button aria-label="Close panel" onClick={() => close(null)}>
              <X />
            </button>
          </header>
          <div
            key={zone.id}
            className="rs-content panel-scroll"
            data-page={zone.id}
          >
            <Body />
          </div>
          <footer>
            <button
              aria-label={"Previous zone: " + adjacent(-1).name}
              onClick={() => travelToZone(adjacent(-1).id)}
            >
              <ArrowLeft />
              {titles[adjacent(-1).id]}
            </button>
            <select
              aria-label="Choose exhibit"
              value={zone.id}
              onChange={(e) => travelToZone(e.target.value as ZoneId)}
            >
              {ZONES.map((z) => (
                <option key={z.id} value={z.id}>
                  {titles[z.id]}
                </option>
              ))}
            </select>
            <button
              onClick={() => {
                if (useGame.getState().activeZone !== zone.id)
                  travelToZone(zone.id, false);
                else close(null);
              }}
              aria-label="Back to flight"
            >
              <Navigation /> Back to flight
            </button>
            <button
              aria-label={"Next zone: " + adjacent(1).name}
              onClick={() => travelToZone(adjacent(1).id)}
            >
              {titles[adjacent(1).id]}
              <ArrowRight />
            </button>
          </footer>
        </div>
      </div>
    </div>
  );
}
