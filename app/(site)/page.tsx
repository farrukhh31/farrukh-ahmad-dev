"use client";
import { Fragment } from "react";
import { ChevronDown as RecruiterChevron } from "lucide-react";
import Studio from "@/components/studio/Studio";
import { askProject } from "@/components/Companion/state";
import Instruments from "./instruments";
import { SlidersHorizontal } from "lucide-react";
import { Credentials, ReviewBar, WorkOrbit } from "./review";
import { motion, MotionConfig, useScroll, useTransform } from "framer-motion";
import {
  Emblem,
  SkillDial,
  Marker,
  ContactCard,
  Footer,
  useSection,
  idFor,
  ShareWork,
  AboutFocus,
} from "./details";
import { compare } from "@/components/RecruiterSnapshot/match";
import {
  ArrowLeft,
  ChevronRight,

  Layers,
  CornerDownLeft,
  Maximize2,
} from "lucide-react";
import Depth from "@/components/RecruiterSnapshot/Depth";

import { ParticleTools, useParticles } from "@/components/Launch/ParticleTools";
import { useEffect, useState, useRef } from "react";
import dynamic from "next/dynamic";
import Image from "next/image";
import { useTheme } from "next-themes";
import {
  ArrowUpRight,
  ArrowRight,
  ArrowDown,
  Compass,
  Download,
  Gamepad2,
  Moon,
  Sun,
  Menu,
  X,
  Search,
  Play,
  ChevronsUp,
  Hand,
  Check,
  Copy,
  RotateCcw,
  Star,
} from "lucide-react";
import { Projects } from "@/components/Projects/Projects-s";
import { skills } from "@/components/Skills/skillsData";
import { CATEGORY_ORDER } from "@/components/Skills/categoryTheme";
import { experience } from "@/components/Experience/ExperiencedData";
import { certificates } from "@/components/certificates/certificatesData";
import { socialLinks } from "@/components/SocialSidebar/Sociallinks";
import Brief from "@/components/RecruiterSnapshot/Brief";
import { useShelf } from "@/components/game/panels/shelf";
import ContactForm from "@/components/contact/contactForm";
import ModeLink from "@/components/PlayCTA/ModeLink";
import { useReducedMotion } from "@/hooks/useReducedMotion";
const Avatar = dynamic(() => import("@/components/Launch/AvatarPreview"), {
  ssr: false,
});
const Video = dynamic(() => import("@/components/Projects/VideoModal"), {
  ssr: false,
});
const SkillMap = dynamic(() => import("@/components/Skills/skillGraph"), {
  ssr: false,
});
const links = [
  "Recruiter",
  "About",
  "Skills",
  "Projects",
  "Experience",
  "Certificates",
  "Contact",
];
const pdf = "/Farrukh_Ahmad_Resume.pdf";
const email = "afarrukh553@gmail.com";
const short = (t: string) => t.split(" - ")[0];
const num = (n: number) => String(n).padStart(2, "0");
const categories: Record<string, string> = {
  all: "All work",
  gamedev: "Games",
  webdev: "Web",
  ai: "AI",
  devops: "DevOps",
  saved: "Saved",
};
function Art({ night }: { night: boolean }) {
  const particles = useParticles();
  const [ready, load] = useState(false),
    [wave, waveAt] = useState(0),
    [boost, lift] = useState(0),
    [reset, center] = useState(0);
  const calm = useReducedMotion();
  const [live, show] = useState(false);
  const scene = useRef<HTMLDivElement>(null);
  const {scrollYProgress: travel}=useScroll({target:scene,offset:["start 20%","end start"]});
  const rotation=useTransform(travel,[0,1],[0,32]);
  useEffect(() => {
    const el = scene.current!;
    let visible = false;
    const sync = () => show(visible && !document.querySelector("dialog[open]"));
    const view = new IntersectionObserver(
      ([e]) => {
        visible = e.isIntersecting && e.boundingClientRect.bottom > 90;
        sync();
      },
      { rootMargin: "-90px 0px 0px 0px" },
    );
    view.observe(el);
    const observer = new MutationObserver(sync);
    observer.observe(document.body, {
      childList: true,
      subtree: true,
      attributeFilter: ["open"],
      attributes: true,
    });
    return () => {
      observer.disconnect();
      view.disconnect();
    };
  }, []);
  return (
    <div className="folio-art" ref={scene}>
      <div className="folio-sun" />
      <motion.svg style={{rotate:calm?0:rotation}} className="folio-orbits" viewBox="0 0 560 540" aria-hidden>
        <g
          fill="none"
          stroke="currentColor"
          strokeWidth="1.2"
          transform="rotate(-31 280 270)"
        >
          <ellipse cx="280" cy="270" rx="302" ry="167" />
          <ellipse cx="280" cy="270" rx="321" ry="182" strokeDasharray="2 7" />
          <circle cx="98" cy="137" r="8" fill="currentColor" />
          <circle cx="487" cy="392" r="5" fill="currentColor" />
        </g>
        <path
          d="M419 62h37m-18-19v38M54 220h16m-8-8v16M466 430h19m-9-9v19"
          stroke="currentColor"
          strokeWidth="2"
        />
      </motion.svg>
      <div className="fx-model-tag">
        <Layers /> Interactive 3D
      </div>
      <div className="folio-model" data-ready={live && ready}>
        {live && (
          <Avatar
            travel={travel}
            wave={wave}
            boost={boost}
            reset={reset}
            subject={particles.subject}
            pulse={particles.pulse}
            select={particles.select}
            night={night}
            calm={calm}
            onReady={load}
          />
        )}
      </div>
      {live && ready && (
        <div className="folio-pilot" data-active={!!particles.subject}>
          {particles.subject && (
            <small className="bead-hint">
              Sweep to scatter · Hold for more
            </small>
          )}
          {!particles.subject && (
            <>
              <button title="Wave" onClick={() => waveAt((x) => x + 1)}>
                <Hand /> Wave
              </button>
              <button title="Boost" onClick={() => lift((x) => x + 1)}>
                <ChevronsUp /> Boost
              </button>
              <button
                aria-label="Center model"
                onClick={() => center((x) => x + 1)}
              >
                <RotateCcw />
              </button>
            </>
          )}
          <ParticleTools tools={particles} />
        </div>
      )}
    </div>
  );
}
function Gallery({
  initial,
  focus,
}: {
  initial: string;
  focus: (id: string) => void;
}) {
  const zoom = useRef<HTMLDialogElement>(null);
  const [large, enlarge] = useState(false);

  const [filter, set] = useState("all"),
    [query, search] = useState(""),
    [current, pick] = useState(initial),
    [video, play] = useState(false),
    [alternate, flip] = useState(false);
  const { saved, toggle } = useShelf();
  const list = Projects.filter(
    (p) =>
      (filter === "all" ||
        filter === p.category ||
        (filter === "saved" && saved.includes(p.slug))) &&
      [p.title, ...p.technologies]
        .join(" ")
        .toLowerCase()
        .includes(query.toLowerCase().trim()),
  );
  const item = list.find((p) => p.slug === current) ?? list[0];
  const choose = (slug: string) => {
    pick(slug);
    play(false);
    flip(false);
  };
  return (
    <section id="projects" className="folio-block">
      <Marker index="04">Project archive</Marker>
      <div className="folio-line">
        <h2>
          Selected work<em>.</em>
        </h2>
        <label>
          <Search />
          <input
            type="search"
            value={query}
            onChange={(e) => {
              search(e.target.value);
              choose("");
            }}
            placeholder="Search by tool or title"
            aria-label="Search projects"
          />
        </label>
      </div>
      <div className="folio-tags">
        {["all", ...new Set(Projects.map((p) => p.category)), "saved"].map(
          (k) => (
            <button
              key={k}
              aria-pressed={filter === k}
              onClick={() => {
                set(k);
                choose("");
              }}
            >
              {categories[k]} {k === "saved" && saved.length}
            </button>
          ),
        )}
      </div>
      <ReviewBar overview={!initial} item={item} list={list} go={choose} />
      {!item ? (
        <p>
          No matching projects.{" "}
          <button
            onClick={() => {
              set("all");
              search("");
            }}
          >
            View all
          </button>
        </p>
      ) : (
        <>
          <div className="fx-pagination">
            <span aria-live="polite">
              {num(list.indexOf(item) + 1)} / {num(list.length)} ·{" "}
              {categories[filter]}
            </span>
            <div>
              {[-1, 1].map((d) => (
                <button
                  disabled={list.length < 2}
                  key={d}
                  aria-label={d === 1 ? "Next work" : "Previous work"}
                  onClick={() =>
                    choose(
                      list[(list.indexOf(item) + list.length + d) % list.length]
                        .slug,
                    )
                  }
                >
                  {d === 1 ? <ArrowRight /> : <ArrowLeft />}
                </button>
              ))}
            </div>
          </div>
          <div className="folio-feature" data-project={item.slug}>
            <Depth className="folio-shot">
              <motion.div key={item.slug+String(alternate)} initial={{opacity:.55,scale:.955}} animate={{opacity:1,scale:1}}>
              <Image
                src={
                  alternate && item.hoverImage ? item.hoverImage : item.image
                }
                width={1000}
                height={620}
                alt={item.title}
                unoptimized
              />
              </motion.div>
              <button
                aria-label="Enlarge project image"
                className="fx-zoom"
                onClick={() => {
                  enlarge(true);
                  zoom.current?.showModal();
                }}
              >
                <Maximize2 />
              </button>
              {item.hoverImage && (
                <button onClick={() => flip(!alternate)}>
                  {alternate ? "Show cover" : "Second view"} <RotateCcw />
                </button>
              )}
            </Depth>
            <dialog
              ref={zoom}
              aria-label="Project image"
              className="fx-preview"
              onClose={() => enlarge(false)}
            >
              <header>
                <strong>{short(item.title)}</strong>
                {item.hoverImage && (
                  <button onClick={() => flip(!alternate)}>
                    {alternate ? "Cover" : "Second view"}
                    <RotateCcw />
                  </button>
                )}
                <button
                  aria-label="Close project image"
                  onClick={() => zoom.current?.close()}
                >
                  <X />
                </button>
              </header>
              {large && (
                <Image
                  width={1600}
                  height={950}
                  unoptimized
                  src={
                    alternate && item.hoverImage ? item.hoverImage : item.image
                  }
                  alt={item.title}
                />
              )}
            </dialog>
            <motion.article
              initial={{ opacity: 0.4, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              key={item.slug}
            >
              <small>
                {categories[item.category]} / {num(list.indexOf(item) + 1)} of{" "}
                {num(list.length)}
              </small>
              <h3>{short(item.title)}</h3>
              <p>{item.description}</p>
              <div className="folio-tech">
                {item.technologies.map((t) => {
                  const skill = skills.find((s) => s.name === t);
                  return skill ? (
                    <a key={t} href="#skills" onClick={() => focus(skill.id)}>
                      {t}
                      <ArrowUpRight />
                    </a>
                  ) : (
                    <span key={t}>{t}</span>
                  );
                })}
              </div>
              {item.highlight && (
                <details>
                  <summary>Development notes</summary>
                  <p>{item.highlight}</p>
                </details>
              )}
              <div className="folio-actions">
                <button onClick={()=>askProject(item.slug)}>Ask Orbit <CornerDownLeft/></button>
                {item.demo && (
                  <a
                    href={item.demo}
                    className="folio-solid"
                    target="_blank"
                    rel="noreferrer"
                  >
                    Live demo <ArrowUpRight />
                  </a>
                )}
                {item.video && (
                  <button className="folio-solid" onClick={() => play(true)}>
                    Watch demo <Play />
                  </button>
                )}
                {item.github && (
                  <a href={item.github} target="_blank" rel="noreferrer">
                    Source <ArrowUpRight />
                  </a>
                )}
                <button
                  aria-pressed={saved.includes(item.slug)}
                  onClick={() => toggle(item.slug)}
                >
                  <Star
                    fill={saved.includes(item.slug) ? "currentColor" : "none"}
                  />{" "}
                  {saved.includes(item.slug) ? "Saved" : "Save"}
                </button>
                <ShareWork key={item.slug} slug={item.slug} />
              </div>
            </motion.article>
          </div>
          <div className="folio-reel">
            {list.map((p) => (
              <button
                key={p.slug}
                aria-pressed={item === p}
                onClick={() => {
                  choose(p.slug);
                  document
                    .querySelector(".folio-feature")
                    ?.scrollIntoView({ block: "nearest" });
                }}
              >
                <Image
                  width={180}
                  height={108}
                  src={p.image}
                  alt=""
                  sizes="180px"
                />
                {short(p.title)}
              </button>
            ))}
          </div>
          {video && item.video && (
            <Video
              title={item.title}
              videoUrl={item.video}
              isOpen
              onClose={() => play(false)}
            />
          )}
        </>
      )}
    </section>
  );
}
function Stack({
  initial,
  go,
}: {
  initial: string;
  go: (slug: string) => void;
}) {
  const [tool, pick] = useState(
      skills.find((t) => t.id === initial) ?? skills[0],
    ),
    [graph, toggle] = useState(false),
    [query, search] = useState("");
  const q = query.trim().toLowerCase();
  const list = skills.filter((t) =>
    q
      ? [t.name, t.category, t.id].some((x) => x.toLowerCase().includes(q))
      : t.category === tool.category,
  );
  const current = list.find((t) => t.id === tool.id) || list[0];
  const choose = (item: typeof tool) => {
    pick(item);
    search("");
  };
  const evidence = current ? compare(current.name)[0] : undefined;
  return (
    <section id="skills" className="folio-block">
      <Marker index="03">Skills &amp; technologies</Marker>
      <div className="folio-line">
        <h2>
          Tools I use<em>.</em>
        </h2>
        <div className="fx-tools">
          <label>
            <Search />
            <input
              type="search"
              aria-label="Search skills"
              placeholder={"Search " + skills.length + " skills"}
              value={query}
              onChange={(e) => {
                search(e.target.value);
                toggle(false);
              }}
            />
          </label>
          <button
            className="folio-outline"
            aria-pressed={graph}
            onClick={() => {
              search("");
              toggle(!graph);
            }}
          >
            {graph ? "Show list" : "3D skill map"} <Compass />
          </button>
        </div>
      </div>
      <div className="folio-tags">
        {CATEGORY_ORDER.map((k) => (
          <button
            key={k}
            aria-pressed={!q && tool.category === k}
            onClick={() => choose(skills.find((t) => t.category === k)!)}
          >
            {k} <span>{skills.filter((t) => t.category === k).length}</span>
          </button>
        ))}
      </div>
      {!current ? (
        <div className="fx-empty">
          No skills found.{" "}
          <button onClick={() => search("")}>Clear search</button>
        </div>
      ) : (
        <div className="folio-pair">
          {graph ? (
            <div className="folio-graph">
              <SkillMap
                skills={skills}
                category={current.category}
                selectedSkill={current}
                setSelectedSkill={pick}
              />
            </div>
          ) : (
            <div className="folio-stack">
              {list.map((t) => (
                <button
                  key={t.id}
                  aria-pressed={t.id === current.id}
                  onClick={() => pick(t)}
                >
                  <Emblem skill={t} />
                  <span>{t.name}</span>
                  <ChevronRight />
                </button>
              ))}
            </div>
          )}
          <motion.article
            className="fx-skill"
            key={current.id}
            initial={{ opacity: 0.5, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <div className="fx-skill-head">
              <SkillDial skill={current} />
              <div>
                <small>{current.category}</small>
                <h3>{current.name}</h3>
                <span>
                  {current.level} · {current.experience}
                </span>
              </div>
            </div>
            <p>{current.description}</p>
            {!!evidence?.projects.length && (
              <>
                <h4>See it in use</h4>
                <div className="fx-linkset">
                  {evidence.projects.map((p) => (
                    <a key={p.slug} href="#projects" onClick={() => go(p.slug)}>
                      {short(p.title)} <ArrowUpRight />
                    </a>
                  ))}
                </div>
              </>
            )}
            {!!evidence?.jobs.length && (
              <p className="fx-employers">
                Experience · {evidence.jobs.map((j) => j.company).join(" · ")}
              </p>
            )}
            {current.related.length > 0 && (
              <>
                <h4>Related skills</h4>
                <div className="fx-linkset">
                  {skills
                    .filter((s) => current.related.includes(s.id))
                    .map((s) => (
                      <button key={s.id} onClick={() => choose(s)}>
                        <Emblem skill={s} />
                        {s.name}
                      </button>
                    ))}
                </div>
              </>
            )}
            <ModeLink href="/play?zone=skills&view=panel">
              Explore Skill Grove <ArrowUpRight />
            </ModeLink>
          </motion.article>
        </div>
      )}
    </section>
  );
}
function Career({
  initial,
  focus,
}: {
  initial: number;
  focus: (id: string) => void;
}) {
  const [i, set] = useState(initial),
    e = experience[i];
  return (
    <section className="folio-block" id="experience">
      <Marker index="05">Work &amp; education</Marker>
      <h2>
        Experience<em>.</em>
      </h2>
      <div className="folio-pair">
        <div className="folio-jobs">
          {experience.map((v, n) => (
            <button key={v.id} aria-pressed={i === n} onClick={() => set(n)}>
              <small>{v.year}</small>
              <span>
                <b>{v.company}</b>
                {v.role}
              </span>
              <ArrowRight />
            </button>
          ))}
        </div>
        <motion.article
          key={e.id}
          initial={{ opacity: 0.4, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <small>
            {e.type} / {e.year}
          </small>
          <h3>{e.company}</h3>
          <p>{e.description}</p>
          <div className="fx-linkset">
            {e.technologies.map((t) => {
              const skill = skills.find(
                (s) => s.name === t || s.name === t + "5",
              );
              return skill ? (
                <a key={t} href="#skills" onClick={() => focus(skill.id)}>
                  <Emblem skill={skill} />
                  {t}
                </a>
              ) : (
                <span key={t}>{t}</span>
              );
            })}
          </div>
          <div className="fx-pagination">
            <span>
              {num(i + 1)} / {num(experience.length)}
            </span>
            <div>
              <button
                aria-label="Earlier entry"
                onClick={() => set((i + 1) % experience.length)}
              >
                <ArrowRight />
              </button>
            </div>
          </div>
        </motion.article>
      </div>
    </section>
  );
}
export default function Home() {
  const active = useSection();
  const [record, selectRecord] = useState({id:"",key:0});
  const [skill, selectSkill] = useState({ id: "", key: 0 });
  const focus = (id: string) =>
    selectSkill((prev) => ({ id, key: prev.key + 1 }));
  const go = (slug: string) =>
    selectProject((prev) => ({ slug, key: prev.key + 1 }));
  const [project, selectProject] = useState({ slug: "", key: 0 });
  const [job, selectJob] = useState({ index: 0, key: 0 });

  const [menu, open] = useState(false),
    [copied, copy] = useState(false),
    [mounted, mount] = useState(false);
  const { resolvedTheme, setTheme } = useTheme();
  const night = mounted && resolvedTheme === "dark";
  const panel = useRef<HTMLDialogElement>(null);
  const finder = useRef<HTMLDialogElement>(null);
  const [q, type] = useState("");
  const places = [
    ...["Home", ...links].map((name) => ({
      name,
      url: "#" + idFor(name),
      kind: "Section",
      run: () => {},
    })),
    ...[
      ["Résumé", pdf],
      ["Play Redshift", "/play"],
      ["Guided tour", "/tour"],
      ["REDSHIFT Lab · Audio spectrum · Terminal · GitHub", "#studio"],
    ].map(([name, url]) => ({ name, url, kind: "Shortcut", run: () => {} })),
    ...Projects.map((p) => ({
      name: short(p.title),
      url: "#projects",
      kind: "Project",
      run: () => go(p.slug),
    })),
    ...skills.map((t) => ({
      name: t.name,
      url: "#skills",
      kind: "Skill",
      run: () => focus(t.id),
    })),
    ...certificates.map(c=>({
      name:c.title+" · "+c.issuer.split(" — ")[0], url:"#certificates",kind:"Certificate",
      run:()=>selectRecord(prev=>({id:c.id,key:prev.key+1})),
    })),
    ...experience.map((e, index) => ({
      name: e.company,
      url: "#experience",
      kind: "Experience",
      run: () => selectJob((prev) => ({ index, key: prev.key + 1 })),
    })),
  ].filter((p) => p.name.toLowerCase().includes(q.trim().toLowerCase()));
  useEffect(() => {
    const f = requestAnimationFrame(() => {
      mount(true);
      const recordId = new URLSearchParams(location.search).get("credential");
      if(recordId && location.hash==="#certificates" && certificates.some(c=>c.id===recordId)){
        selectRecord({id:recordId,key:1});
        document.getElementById("certificates")?.scrollIntoView({behavior:"instant"});
      }
      const slug = new URLSearchParams(location.search).get("project");
      if (
        slug &&
        Projects.some((p) => p.slug === slug) &&
        location.hash === "#projects"
      ) {
        selectProject({ slug, key: 1 });
        document
          .getElementById("projects")
          ?.scrollIntoView({ behavior: "instant" });
      }
    });
    function locate(e:Event){
      const slug=(e as CustomEvent<string>).detail;
      if(!Projects.some(p=>p.slug===slug))return;
      selectProject(prev=>({slug,key:prev.key+1}));
      requestAnimationFrame(()=>document.getElementById("projects")?.scrollIntoView({block:"start"}));
    }
    window.addEventListener("redshift-project",locate);
    function outside(e: PointerEvent) {
      if (!(e.target as Element)?.closest(".folio > header")) open(false);
    }
    window.addEventListener("pointerdown", outside);
    function key(e: KeyboardEvent) {
      if (e.key === "Escape") open(false);
      if (
        (e.metaKey || e.ctrlKey) &&
        e.key.toLowerCase() === "k" &&
        !document.querySelector("dialog[open]")
      ) {
        e.preventDefault();
        finder.current?.showModal();
      }
    }
    window.addEventListener("keydown", key);
    return () => {
      cancelAnimationFrame(f);
      window.removeEventListener("keydown", key);
      window.removeEventListener("pointerdown", outside);
      window.removeEventListener("redshift-project",locate);
    };
  }, []);
  return (
    <MotionConfig reducedMotion="user">
      <main className="folio" id="home">
        <a className="nv-skip" href="#Recruiter">Skip to recruiter snapshot</a>
        <header className="fx-nav" data-stuck={active !== "home"}>
          <div className="folio-wrap">
            <a href="#home" className="folio-logo" aria-label="Redshift · Farrukh Ahmad, home">
              <i />
              <strong>REDSHIFT</strong>
            </a>
            <nav
              aria-label="Portfolio sections"
              id="folio-menu"
              data-show={menu}
            >
              {links.map((l) => {
                const link = (
                <a
                  href={"#" + idFor(l)}
                  aria-current={active === idFor(l) ? "location" : undefined}
                  onClick={() => open(false)}
                >
                  {active === idFor(l) && (
                    <motion.span
                      aria-hidden
                      className="fx-active"
                      layoutId="active-link"
                      transition={{
                        type: "spring",
                        stiffness: 360,
                        damping: 35,
                      }}
                    />
                  )}
                  {l}
                </a>
                );
                if (l !== "Recruiter") return <Fragment key={l}>{link}</Fragment>;
                return (
                  <div className="rn-entry" key={l}>
                    {link}
                    <button
                      type="button"
                      aria-haspopup="dialog"
                      aria-label="Open recruiter shortcuts"
                      title="Recruiter tools"
                      onClick={() => {
                        open(false);
                        window.dispatchEvent(new Event("redshift-recruiter"));
                      }}
                    >
                      <RecruiterChevron />
                    </button>
                  </div>
                );
              })}
              <a
                href={pdf}
                className="folio-cv"
                download
                onClick={() => open(false)}
              >
                Résumé <Download />
              </a>
            </nav>
            <div className="folio-icons">
              <button
                title="Search · Ctrl K"
                aria-label="Search portfolio"
                onClick={() => {
                  open(false);
                  finder.current?.showModal();
                }}
              >
                <Search />
                <kbd>Ctrl K</kbd>
              </button>
              <button
                title="Quick actions"
                aria-label="Quick actions"
                aria-haspopup="dialog"
                aria-controls="nv-tools"
                onClick={()=>{open(false);panel.current?.showModal()}}
              >
                <SlidersHorizontal/>
              </button>
              <button
                aria-label="Switch theme"
                onClick={() => setTheme(night ? "light" : "dark")}
              >
                {night ? <Sun /> : <Moon />}
              </button>
              <a href={pdf} download>
                Résumé <Download />
              </a>
              <button
                aria-expanded={menu}
                aria-label="Menu"
                aria-controls="folio-menu"
                onClick={() => open(!menu)}
              >
                {menu ? <X /> : <Menu />}
              </button>
            </div>
          </div>
        </header>
        <Instruments active={active} sections={["Home",...links]} email={email} panel={panel} go={go}/>
        <dialog
          ref={finder}
          aria-label="Portfolio search"
          className="fx-finder"
          onKeyDown={(e) => {
            const el = finder.current;
            if (!el) return;
            const rows = Array.from(el.querySelectorAll("a"));
            if (e.key === "Enter" && e.target instanceof HTMLInputElement) {
              e.preventDefault();
              rows[0]?.click();
            }
            if (e.key === "ArrowDown" || e.key === "ArrowUp") {
              e.preventDefault();
              const i =
                rows.indexOf(document.activeElement as HTMLAnchorElement) +
                (e.key === "ArrowDown" ? 1 : -1);
              if (i < 0 || i >= rows.length) el.querySelector("input")?.focus();
              else rows[i].focus();
            }
          }}
          onClose={() => type("")}
        >
          <div>
            <Search />
            <input
              type="search"
              autoFocus
              placeholder="Find work, pages or a mode"
              value={q}
              onChange={(e) => type(e.target.value)}
            />
            <button
              onClick={() => finder.current?.close()}
              aria-label="Close search"
            >
              <X />
            </button>
          </div>
          {!places.length && (
            <p className="fx-empty">
              No matches. Try a company, skill or project.
            </p>
          )}
          {places.map(({ name, url, kind, run }) => (
            <a
              key={kind + name}
              href={url}
              onClick={() => {
                run();
                open(false);
                finder.current?.close();
              }}
            >
              <span>
                <small>{kind}</small>
                {name}
              </span>
              <CornerDownLeft />
            </a>
          ))}
        </dialog>
        <div className="folio-wrap">
          <section className="folio-intro">
            <motion.div
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.58 }}
            >
              <small>
                <i /> Available for work · Karachi, PK
              </small>
              <h1>
                Farrukh
                <br />
                <span>Ahmad</span>
                <em>.</em>
              </h1>
              <h3>Game &amp; full-stack developer</h3>
              <p>
                I build interactive worlds in Unity and web apps that teams use
                to plan, collaborate and ship.
              </p>
              <div className="folio-actions">
                <a className="folio-solid" href="#Recruiter">
                  Recruiter snapshot <ArrowDown />
                </a>
                <ModeLink href="/play">
                  <Gamepad2 /> Play Redshift
                </ModeLink>
                <ModeLink href="/tour">
                  Take a tour <ArrowUpRight />
                </ModeLink>
              </div>
              <div className="hero-connect">
                {socialLinks.slice(0, 2).map((link) => (
                  <a
                    href={link.href}
                    key={link.name}
                    target="_blank"
                    rel="noreferrer"
                  >
                    <link.icon />
                    {link.name}
                    <ArrowUpRight />
                  </a>
                ))}
                <a href="#projects">
                  View work <ArrowDown />
                </a>
              </div>
            </motion.div>
            <Art night={night} />
          </section>
          <Brief
            email={email}
            pdf={pdf}
            project={(slug) =>
              selectProject((prev) => ({ slug, key: prev.key + 1 }))
            }
            job={(index) => selectJob((prev) => ({ index, key: prev.key + 1 }))}
          />
          <Studio />
          <section id="about" className="folio-block folio-profile">
            <WorkOrbit go={go} />
            <article>
              <Marker index="02">About me</Marker>
              <h2>
                From code to play<em>.</em>
              </h2>
              <p>
                I study Computer Science at NED University in Karachi,
                specializing in Gaming and Animation. I like working on both
                sides of an experience, from how a character moves to how a
                server handles a request.
              </p>
              <AboutFocus
                go={go}
                sps={() =>
                  selectJob((prev) => ({
                    index: experience.findIndex(
                      (e) => e.id === "devops-internship",
                    ),
                    key: prev.key + 1,
                  }))
                }
              />
              <div className="folio-actions">
                <a href={pdf} download className="folio-solid">
                  Get résumé <Download />
                </a>
                <ModeLink href="/play?arrival=replay">
                  Replay arrival <Play />
                </ModeLink>
              </div>
            </article>
          </section>
          <Stack key={"skill-" + skill.key} initial={skill.id} go={go} />
          <Gallery
            focus={focus}
            key={"project-" + project.key}
            initial={project.slug}
          />

          <Career focus={focus} key={"career-" + job.key} initial={job.index} />
          <Credentials key={"credential-"+record.key} initial={record.id} go={go} />
          <section className="folio-block folio-pair" id="contact">
            <article>
              <Marker index="07">Get in touch</Marker>
              <h2>
                Let’s talk<em>.</em>
              </h2>
              <p>
                Share the role, timeline or project you have in mind. You can
                also save my contact details for later.
              </p>
              <ContactCard email={email} />
              <div className="folio-actions">
                <a href={"mailto:" + email}>{email}</a>
                <button
                  aria-label="Copy email"
                  onClick={async () => {
                    try {
                      await navigator.clipboard.writeText(email);
                      copy(true);
                      setTimeout(() => copy(false), 2000);
                    } catch {
                      window.prompt("Email", email);
                    }
                  }}
                >
                  {copied ? <Check /> : <Copy />}
                </button>
              </div>
              <div className="folio-actions">
                {socialLinks.slice(0, 3).map((l) => (
                  <a
                    key={l.name}
                    href={l.href}
                    target="_blank"
                    rel="noreferrer"
                  >
                    <l.icon />
                    {l.name}
                  </a>
                ))}
              </div>
            </article>
            <ContactForm />
          </section>
          <Footer links={links} pdf={pdf} />
        </div>
      </main>
    </MotionConfig>
  );
}
