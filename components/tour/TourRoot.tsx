"use client";
import {
  Component,
  useCallback,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import dynamic from "next/dynamic";
import ModeLink from "@/components/PlayCTA/ModeLink";
import { useTheme } from "next-themes";
import { useMounted } from "@/hooks/useMounted";
import {
  Bookmark,
  Check,
  Crosshair,
  Headphones,
  Search,
  ArrowRight,
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  Gamepad2,
  LayoutList,
  Moon,
  Music,
  Sun,
  VolumeX,
  Play,
  Pause,
  Route,
  X,
  RotateCcw,
  Mouse,
  Download,
  Map as MapIcon,
  Box,
} from "lucide-react";
import { useWebglSupport } from "@/hooks/useWebglSupport";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { useGameAudio } from "@/components/game/useGameAudio";
import { useMusicPref } from "@/components/game/useMusicPref";
import { initAudio, sfx } from "@/lib/game/audio";
import { setMusicOn } from "@/lib/game/music";
import { useGame } from "@/lib/game/store";
import { TOUR_STOPS as stops } from "@/lib/tour/stops";
import { ZONES, RING_RADIUS } from "@/lib/game/zones";
import "./tour.css";

const Scene = dynamic(() => import("./TourScene"), { ssr: false });
const last = stops.length - 1;
const num = (i: number) => String(i).padStart(2, "0");
class Boundary extends Component<{ children: ReactNode; fail: () => void }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch() {
    this.props.fail();
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}

const coord = (v: number) => Number(((v * 39) / RING_RADIUS).toFixed(3));
function Chart({
  active,
  jump,
}: {
  active: number;
  jump: (i: number) => void;
}) {
  return (
    <div className="rt-chart" aria-label="Station map">
      <svg
        viewBox="0 0 100 100"
        aria-hidden="true"
        fill="none"
        stroke="#bceaff65"
        strokeWidth=".3"
      >
        {[14, 26, 39, 48].map((r) => (
          <circle
            key={r}
            cx="50"
            cy="50"
            r={r}
            strokeDasharray={r === 39 ? "none" : "1 1"}
          />
        ))}
        {ZONES.slice(1).map((z) => (
          <path
            key={z.id}
            d={`M50 50l${coord(z.position[0])} ${coord(z.position[2])}`}
          />
        ))}
      </svg>
      {ZONES.map((z, i) => (
        <button
          key={z.id}
          aria-label={z.name}
          title={z.name}
          aria-current={active === i + 1}
          style={{
            left: 50 + coord(z.position[0]) + "%",
            top: 50 + coord(z.position[2]) + "%",
            borderColor: z.color,
          }}
          onClick={() => jump(i + 1)}
        >
          {num(i + 1)}
        </button>
      ))}
    </div>
  );
}

export default function TourRoot() {
  useGameAudio();
  const music = useMusicPref(),
    webgl = useWebglSupport(),
    mounted = useMounted();
  const { resolvedTheme, setTheme } = useTheme();
  const light = mounted && resolvedTheme === "light";
  const pref = useGame((s) => s.motionPref),
    system = useReducedMotion(),
    calm = system || pref === "reduce";
  const setZone = useGame((s) => s.setActiveZone);
  const rail = useRef<HTMLDivElement>(null),
    menu = useRef<HTMLDialogElement>(null),
    progress = useRef(0);
  const [active, setActive] = useState(0),
    [auto, play] = useState(false),
    [speed, pace] = useState(1),
    [ready, loaded] = useState(false),
    [failed, fail] = useState(false),
    [map, showMap] = useState(false);
  const [route, routeTo] = useState("All stops");
  const [pins, pin] = useState<string[]>([]);
  const [query, search] = useState("");
  const [resume, remember] = useState(0);
  const routes: Record<string, string[]> = {
    "All stops": stops.map((s) => s.id),
    Recruiter: ["about", "projects", "skills", "quest", "resume", "comms"],
    Games: ["projects", "skills", "cinema", "trophy", "hire"],
    Saved: pins,
  };
  const itinerary = routes[route]
    .map((id) => stops.findIndex((s) => s.id === id))
    .filter((i) => i >= 0);
  const following = itinerary[itinerary.indexOf(active) + 1] ?? last;
  const [speaking, speak] = useState(false);
  const [voiceError, voiceFail] = useState(false);
  const narration = useRef<SpeechSynthesisUtterance | null>(null);
  const stopVoice = useCallback(() => {
    if (narration.current) {
      narration.current = null;
      window.speechSynthesis.cancel();
      speak(false);
    }
  }, []);
  useEffect(() => () => stopVoice(), [active, stopVoice]);
  function listen() {
    if (narration.current) {
      stopVoice();
      return;
    }
    play(false);
    const text = new SpeechSynthesisUtterance(
      [stop.title, stop.body, stop.fact].filter(Boolean).join(". "),
    );
    text.lang = "en-US";
    text.onend = text.onerror = (e: Event) => {
      if (narration.current !== text) return;
      narration.current = null;
      speak(false);
      voiceFail(e.type === "error");
    };
    narration.current = text;
    speak(true);
    voiceFail(false);
    window.speechSynthesis.speak(text);
  }
  useEffect(() => {
    const f = requestAnimationFrame(() => {
      try {
        const id = localStorage.getItem("redshift.tour.resume");
        remember(
          Math.max(
            0,
            stops.findIndex((x) => x.id === id),
          ),
        );
      } catch {}
    });
    return () => cancelAnimationFrame(f);
  }, []);
  useEffect(() => {
    if (!active) return;
    const timer = setTimeout(() => {
      try {
        if (active === last) localStorage.removeItem("redshift.tour.resume");
        else localStorage.setItem("redshift.tour.resume", stops[active].id);
      } catch {}
      remember(active === last ? 0 : active);
    }, 850);
    return () => clearTimeout(timer);
  }, [active]);
  const flat = !webgl || failed || map;
  const stop = stops[active];
  const go = useCallback(
    (i: number, instant = false) => {
      const el = rail.current;
      if (!el) return;
      const index = Math.min(last, Math.max(0, i));
      const direct =
        instant ||
        calm ||
        flat ||
        Math.abs(index - progress.current * last) > 1.6;
      el.scrollTo({
        top: el.clientHeight * index,
        behavior: direct ? "instant" : "smooth",
      });
      if (direct) {
        progress.current = index / last;
        setActive(index);
      }
    },
    [calm, flat],
  );
  const jump = useCallback(
    (i: number) => {
      play(false);
      routeTo("All stops");
      menu.current?.close();
      go(i);
    },
    [go],
  );
  useEffect(() => {
    const q = new URLSearchParams(location.search);
    if (q.get("light") === "night") setTheme("dark");
    if (q.get("light") === "day") setTheme("light");
  }, [setTheme]);
  useEffect(() => {
    const restore = () => {
      const index = stops.findIndex((s) => s.id === location.hash.slice(1));
      if (index >= 0) go(index, true);
    };
    const resize = () => go(Math.round(progress.current * last), true);
    const pause = () => play(false);
    const keys = (e: KeyboardEvent) => {
      if (
        menu.current?.open ||
        e.ctrlKey ||
        e.metaKey ||
        e.altKey ||
        (e.target as Element)?.closest?.(".chat-shell,input,textarea,select")
      )
        return;
      const i = Math.round(progress.current * last);
      const dest: Record<string, number> = {
        ArrowDown: i + 1,
        ArrowRight: i + 1,
        PageDown: i + 1,
        ArrowUp: i - 1,
        ArrowLeft: i - 1,
        PageUp: i - 1,
        Home: 0,
        End: last,
      };
      if (e.key in dest) {
        e.preventDefault();
        jump(dest[e.key]);
      }
      if (e.code === "Space" && !(e.target as Element)?.closest?.("a,button")) {
        e.preventDefault();
        if (!e.repeat) {
          if (i === last) go(0, true);
          play((a) => !a);
        }
      }
    };
    if (progress.current === 0) restore();
    window.addEventListener("resize", resize);
    window.addEventListener("hashchange", restore);
    window.addEventListener("keydown", keys);
    document.addEventListener("visibilitychange", pause);
    // A mouse notch can fall below the browser's snap threshold. Normalize
    // line and pixel units, and combine a trackpad burst into one flight.
    const surface = rail.current;
    let distance = 0,
      previous = 0,
      lockUntil = 0;
    const wheel = (e: WheelEvent) => {
      if (e.ctrlKey || menu.current?.open || !e.deltaY) return;
      const story = (e.target as Element).closest(".rt-story");
      if (
        story &&
        story.scrollHeight > story.clientHeight &&
        (e.deltaY < 0
          ? story.scrollTop > 0
          : story.scrollTop + story.clientHeight < story.scrollHeight - 1)
      )
        return;
      e.preventDefault();
      pause();
      const now = performance.now();
      if (now - previous > 170 || distance * e.deltaY < 0) distance = 0;
      previous = now;
      if (now < lockUntil) return;
      distance +=
        e.deltaY *
        (e.deltaMode === 1 ? 32 : e.deltaMode === 2 ? innerHeight : 1);
      if (Math.abs(distance) < 38) return;
      jump(Math.round(progress.current * last) + Math.sign(distance));
      distance = 0;
      lockUntil = now + 620;
    };
    surface?.addEventListener("wheel", wheel, { passive: false });
    window.addEventListener("touchmove", pause, { passive: true });
    const chat = (e: Event) => {
      if ((e.target as Element)?.closest?.(".chat-shell")) pause();
    };
    document.addEventListener("click", chat);
    return () => {
      window.removeEventListener("resize", resize);
      window.removeEventListener("hashchange", restore);
      window.removeEventListener("keydown", keys);
      document.removeEventListener("visibilitychange", pause);
      surface?.removeEventListener("wheel", wheel);
      window.removeEventListener("touchmove", pause);
      document.removeEventListener("click", chat);
    };
  }, [go, jump]);
  useEffect(() => {
    setZone(stop.zone);
    return () => setZone(null);
  }, [stop, setZone]);
  useEffect(() => {
    if (!auto || (!flat && !ready)) return;
    const timer = setTimeout(
      () => {
        if (active === last) play(false);
        else go(following);
      },
      active === last ? 500 : 7500 / speed,
    );
    return () => clearTimeout(timer);
  }, [auto, active, speed, go, ready, flat, following]);
  const start = () => {
    stopVoice();
    if (!auto && (active === last || !itinerary.includes(active)))
      go(itinerary[0] ?? 0, true);
    play(!auto);
  };
  // Keep the address shareable without adding every scroll step to Back.
  useEffect(() => {
    const timer = setTimeout(() => {
      const url = new URL(location.href);
      url.hash = active === 0 ? "" : stop.id;
      if (url.href !== location.href)
        history.replaceState(history.state, "", url);
    }, 450);
    return () => clearTimeout(timer);
  }, [active, stop]);
  const [seen, stamp] = useState<string[]>([]);
  const [onlySaved, filter] = useState(false);
  const [copied, copy] = useState(false);
  const quest = ["projects", "skills", "quest"];
  const next = quest.find((id) => !seen.includes(id));
  const saved = pins.includes(stop.id);
  const lastSound = useRef(active);
  useEffect(() => {
    try {
      const ids: unknown = JSON.parse(
        localStorage.getItem("redshift.tour.pins") || "[]",
      );
      if (Array.isArray(ids)) {
        const frame = requestAnimationFrame(() =>
          pin(stops.filter((s) => ids.includes(s.id)).map((s) => s.id)),
        );
        return () => cancelAnimationFrame(frame);
      }
    } catch {}
  }, []);
  useEffect(() => {
    if (lastSound.current !== active) sfx.tab();
    lastSound.current = active;
    const timer = setTimeout(
      () => stamp((old) => (old.includes(stop.id) ? old : [...old, stop.id])),
      650,
    );
    return () => clearTimeout(timer);
  }, [stop.id, active]);
  function togglePin() {
    const list = saved
      ? pins.filter((id) => id !== stop.id)
      : [...pins, stop.id];
    pin(list);
    if (route === "Saved" && !list.length) routeTo("All stops");
    if (!list.length) filter(false);
    try {
      localStorage.setItem("redshift.tour.pins", JSON.stringify(list));
    } catch {}
    if (!saved) sfx.success();
  }
  async function shareChapter() {
    const link = new URL(location.href);
    link.hash = stop.id;
    try {
      await navigator.clipboard.writeText(link.href);
      copy(true);
      setTimeout(() => copy(false), 1800);
    } catch {
      window.prompt("Chapter link", link.href);
    }
  }
  const game = stop.zone ? "/play?zone=" + stop.zone + "&view=panel" : "/play";
  const end = active === last;
  return (
    <main
      className="rt"
      data-calm={calm}
      style={{ "--station": stop.color } as React.CSSProperties}
    >
      <div
        className="rt-scroll"
        ref={rail}
        data-lenis-prevent
        tabIndex={-1}
        onScroll={(e) => {
          const el = e.currentTarget;
          const p = Math.min(
            1,
            Math.max(0, el.scrollTop / (el.clientHeight * last)),
          );
          progress.current = p;
          setActive(Math.round(p * last));
        }}
      >
        {stops.map((s) => (
          <div aria-hidden key={s.id} />
        ))}
        <div className="rt-hud">
          {webgl && !failed && (
            <div className="rt-world" data-loaded={ready && !map}>
              <Boundary fail={() => fail(true)}>
                <Scene
                  progress={progress}
                  onReady={() => loaded(true)}
                  onFail={() => fail(true)}
                  paused={map}
                />
              </Boundary>
            </div>
          )}
          <div className="rt-shade" />
          {(flat || !ready) && <Chart active={active} jump={jump} />}
          <div className="rt-signal" aria-hidden>
            <div style={{ width: (100 * active) / last + "%" }} />
          </div>
          <header>
            <div className="rt-brand">
              <i />
              REDSHIFT <span>Guided tour</span>
            </div>
            <nav aria-label="Tour settings">
              <button
                title="Toggle music"
                aria-label="Music"
                aria-pressed={music.on}
                onClick={() => {
                  initAudio();
                  setMusicOn(!music.on);
                }}
              >
                {music.on ? <Music /> : <VolumeX />}
              </button>
              <button
                title="Change lighting"
                aria-label="Daylight"
                aria-pressed={light}
                onClick={() => setTheme(light ? "dark" : "light")}
              >
                {light ? <Moon /> : <Sun />}
              </button>
              {webgl && !failed && (
                <button
                  aria-label={map ? "Show 3D world" : "Show station map"}
                  title={map ? "3D world" : "Station map"}
                  onClick={() => {
                    showMap(!map);
                  }}
                >
                  {map ? <Box /> : <MapIcon />}
                </button>
              )}
              <ModeLink
                href="/#home"
                aria-label="Standard portfolio"
                title="Standard portfolio"
              >
                <LayoutList />
                <span>Portfolio</span>
              </ModeLink>
              <ModeLink href="/play" aria-label="Play" className="rt-game">
                <Gamepad2 />
                <span>Play</span>
              </ModeLink>
            </nav>
          </header>
          <aside className="rt-quest">
            <button
              onClick={() =>
                jump(next ? stops.findIndex((s) => s.id === next) : last)
              }
              title="Visit Projects, Skills and Experience"
            >
              {next ? <Crosshair /> : <Check />}
              <span>
                {next
                  ? "Explore " + stops.find((s) => s.id === next)?.kicker
                  : "Mission complete"}
              </span>
              <b>{quest.filter((id) => seen.includes(id)).length}/3</b>
              {quest.map((id) => (
                <i key={id} data-done={seen.includes(id)} />
              ))}
            </button>
          </aside>
          <section className="rt-story" aria-live={auto ? "off" : "polite"}>
            <div key={stop.id}>
              <small>
                <i /> {num(active + 1)} &nbsp;/&nbsp;
                {active === 0
                  ? "Portfolio flight"
                  : end
                    ? "Arrival"
                    : stop.kicker}
              </small>
              <h1>
                {active === 0 ? (
                  <>
                    Farrukh <br />
                    Ahmad
                  </>
                ) : (
                  stop.title
                )}
                <em>.</em>
              </h1>
              <p>{stop.body}</p>
              {stop.fact && <strong>{stop.fact}</strong>}
            </div>
            <div className="rt-tools">
              <button aria-pressed={saved} onClick={togglePin}>
                <Bookmark fill={saved ? "currentColor" : "none"} />
                {saved ? "Saved" : "Save stop"}
              </button>
              {mounted &&
                "speechSynthesis" in window &&
                "SpeechSynthesisUtterance" in window && (
                  <button aria-pressed={speaking} onClick={listen}>
                    <Headphones />
                    {speaking ? "Stop" : "Listen"}
                  </button>
                )}
              <button onClick={shareChapter}>
                {copied ? <Check /> : <ArrowUpRight />}
                {copied ? "Copied" : "Copy link"}
              </button>
            </div>
            {voiceError && (
              <p role="status">Your browser couldn’t play this voice.</p>
            )}
            <div className="rt-links">
              {!active ? (
                <button onClick={() => jump(1)}>
                  Start tour <ArrowRight />
                </button>
              ) : (
                <ModeLink href={game}>
                  {end ? "Play Redshift" : "Open station"} <ArrowUpRight />
                </ModeLink>
              )}
              {end ? (
                <button onClick={() => jump(0)}>
                  <RotateCcw />
                  Replay
                </button>
              ) : stop.id === "resume" ? (
                <a href="/Farrukh_Ahmad_Resume.pdf" download>
                  <Download />
                  Résumé
                </a>
              ) : stop.detail ? (
                <ModeLink href={"/#" + stop.detail}>
                  Read more <ArrowUpRight />
                </ModeLink>
              ) : !active && resume > 0 ? (
                <button onClick={() => jump(resume)}>
                  Resume · {num(resume + 1)}
                </button>
              ) : !active ? (
                <span>
                  <Mouse />
                  Scroll to fly
                </span>
              ) : null}
            </div>
          </section>
          <footer>
            <div className="rt-row">
              <button
                className="rt-route"
                onClick={() => {
                  play(false);
                  search("");
                  filter(false);
                  menu.current?.showModal();
                  menu.current
                    ?.querySelector("[aria-current=true]")
                    ?.scrollIntoView({ block: "nearest" });
                }}
              >
                <Route />
                {route === "All stops" ? "Chapters" : route}
              </button>
              <span className="rt-index">
                {num(active + 1)} <b>/ {stops.length}</b>
              </span>
              <div className="rt-line">
                {stops.map((s, i) => (
                  <button
                    key={s.id}
                    onClick={() => jump(i)}
                    aria-current={i === active}
                    aria-label={"Go to " + s.title}
                    data-past={i < active}
                  >
                    <i />
                    <span>{s.title}</span>
                  </button>
                ))}
              </div>
              <button
                className="rt-speed"
                title="Autoplay speed"
                aria-label={"Autoplay speed " + speed + " times"}
                onClick={() => pace(speed === 1 ? 1.5 : speed === 1.5 ? 2 : 1)}
              >
                {speed}×
              </button>
              <button
                aria-label="Previous chapter"
                disabled={!active}
                onClick={() => jump(active - 1)}
              >
                <ChevronLeft />
              </button>
              <button
                className="rt-auto"
                title={auto ? "Pause" : "Autoplay"}
                aria-label={auto ? "Pause" : "Autoplay"}
                onClick={start}
              >
                {auto ? <Pause /> : <Play />}
                <span>{auto ? "Pause" : "Autoplay"}</span>
              </button>
              <button
                aria-label="Next chapter"
                disabled={end}
                onClick={() => jump(active + 1)}
              >
                <ChevronRight />
              </button>
            </div>
            {!flat && !ready && (
              <small className="rt-load">Preparing 3D flight…</small>
            )}
          </footer>
          <dialog ref={menu} aria-label="Flight chapters" data-lenis-prevent>
            <div>
              <h2>Chapters</h2>
              <button
                disabled={!pins.length}
                aria-pressed={onlySaved}
                onClick={() => filter(!onlySaved)}
              >
                {onlySaved ? "Show all" : "Saved · " + pins.length}
              </button>
              <button
                aria-label="Close chapters"
                onClick={() => menu.current?.close()}
              >
                <X />
              </button>
            </div>
            <section className="rt-plan">
              <small>Play a guided route</small>
              <section>
                {Object.entries(routes).map(([key, ids]) => (
                  <button
                    key={key}
                    disabled={!ids.length}
                    onClick={() => {
                      const first = stops.findIndex((s) => s.id === ids[0]);
                      stopVoice();
                      routeTo(key);
                      menu.current?.close();
                      go(first, true);
                      play(true);
                    }}
                  >
                    <Play size={12} />
                    {key} · {ids.length}
                  </button>
                ))}
              </section>
              <label>
                <Search size={16} />
                <input
                  value={query}
                  onChange={(e) => search(e.target.value)}
                  placeholder="Find a chapter or topic"
                  aria-label="Find a chapter"
                />
              </label>
            </section>
            {stops.filter(
              (s) =>
                (!onlySaved || pins.includes(s.id)) &&
                [s.title, s.kicker, s.body]
                  .join(" ")
                  .toLowerCase()
                  .includes(query.trim().toLowerCase()),
            ).length === 0 && (
              <p className="rt-empty">No matches. Try another topic.</p>
            )}
            {stops.map(
              (s, i) =>
                (!onlySaved || pins.includes(s.id)) &&
                [s.title, s.kicker, s.body]
                  .join(" ")
                  .toLowerCase()
                  .includes(query.trim().toLowerCase()) && (
                  <button
                    key={s.id}
                    aria-current={active === i}
                    onClick={() => jump(i)}
                  >
                    <b>{seen.includes(s.id) ? "✓" : num(i + 1)}</b>
                    {pins.includes(s.id) && <Bookmark size={14} />}
                    {s.title}
                    <span>{s.kicker}</span>
                    <ArrowRight />
                  </button>
                ),
            )}
          </dialog>
        </div>
      </div>
    </main>
  );
}
