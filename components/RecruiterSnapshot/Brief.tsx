"use client";
import { motion } from "framer-motion";
import { GraduationCap, Layers } from "lucide-react";
import { skills } from "@/components/Skills/skillsData";
import { track as recordEvent } from "@/lib/analytics/client";
import Depth from "./Depth";
import AnimatedCounter from "./AnimatedCounter";
import { useState, useRef, useEffect, useSyncExternalStore } from "react";
import Image from "next/image";
import {
  ArrowUpRight,
  ArrowRight,
  Check,
  ChevronLeft,
  ChevronRight,
  Copy,
  Download,
  FileText,
  Link2,
  Mail,
  SlidersHorizontal,
  X,
  Bookmark,
  MapPin,
} from "lucide-react";
import { experience } from "@/components/Experience/ExperiencedData";
import { Projects } from "@/components/Projects/Projects-s";
import { socialLinks } from "@/components/SocialSidebar/Sociallinks";
import { useShelf } from "@/components/game/panels/shelf";
import { compare } from "./match";
import { recruiterData } from "./data";
import "./brief.css";
import RecruiterNav from "./RecruiterNav";
import RoleAssistant from "./RoleAssistant";

const motionPreference = "(prefers-reduced-motion: reduce)";
function subscribeToMotion(update: () => void) {
  const media = window.matchMedia(motionPreference);
  media.addEventListener("change", update);
  return () => media.removeEventListener("change", update);
}

const tracks = [
  {
    label: "Full stack",
    id: "web",
    job: "zenvyrolabs",
    work: [
      "waypoint-project-management",
      "lumiere-ecommerce",
      "developer-portfolio",
    ],
    text: "I built project tracking and collaboration tools for Waypoint and worked on checkout and inventory for Lumière.",
  },
  {
    label: "Games",
    id: "games",
    job: "aerox",
    work: [
      "mask-jam-stealth-game",
      "vr-pit-stop-game",
      "ragdoll-fighting-game",
      "emotion-aware-ai-containment-lab",
      "coin-drift",
    ],
    text: "I work with Unity and Unreal Engine on interactive 3D experiences, including digital twins.",
  },
  {
    label: "DevOps",
    id: "devops",
    job: "devops-internship",
    work: ["coin-drift"],
    text: "I worked on Jenkins pipelines, Docker deployments and Kubernetes approvals, with monitoring in Prometheus and Grafana.",
  },
  {
    label: "Frontend",
    id: "frontend",
    job: "sps-frontend",
    work: [
      "frontend-development-projects",
      "developer-portfolio",
      "lumiere-ecommerce",
    ],
    text: "I built responsive web interfaces with HTML, CSS and JavaScript, focusing on layouts that work across screen sizes.",
  },
];
const jobs = experience.filter((e) => e.type === "work");
const title = (s: string) => s.split(" - ")[0];
type Props = {
  email: string;
  pdf: string;
  project: (s: string) => void;
  job: (i: number) => void;
};
export default function Brief({ email, pdf, project, job }: Props) {
  const reduced = useSyncExternalStore(
    subscribeToMotion,
    () => window.matchMedia(motionPreference).matches,
    () => false,
  );
  const [role, setRole] = useState(0),
    [slide, setSlide] = useState(0),
    [input, type] = useState(""),
    [feedback, announce] = useState(""),
    [preview, show] = useState(false);
  const cv = useRef<HTMLDialogElement>(null),
    match = useRef<HTMLDialogElement>(null);
  const { saved, toggle } = useShelf();
  const track = tracks[role],
    company = jobs.find((j) => j.id === track.job)!,
    work = track.work.map((s) => Projects.find((p) => p.slug === s)!),
    item = work[slide];
  const results = compare(input);
  const [building, build] = useState(false);
  async function downloadBrief() {
    build(true);
    try {
      const { profilePdf } = await import("./profilePdf");
      await profilePdf(
        track.label,
        company.role + " / " + company.company,
        track.text,
        company.technologies,
        item,
        email,
        results.filter((x) => x.found).map((x) => x.label),
      );
      recordEvent("studio", "pdf-" + track.id);
    } catch {
      window.alert("PDF creation failed. Please retry or download the résumé.");
    } finally {
      build(false);
    }
  }
  useEffect(() => {
    const read = () => {
      const params = new URLSearchParams(location.search);
      const i = tracks.findIndex((t) => t.id === params.get("role"));
      if (i >= 0) {
        setRole(i);
        setSlide(Math.max(0, tracks[i].work.indexOf(params.get("work") || "")));
      }
      if (["#recruiter", "#snapshot"].includes(location.hash.toLowerCase()))
        document
          .getElementById("Recruiter")
          ?.scrollIntoView({ behavior: "instant" });
    };
    const f = requestAnimationFrame(read);
    window.addEventListener("popstate", read);
    return () => {
      cancelAnimationFrame(f);
      window.removeEventListener("popstate", read);
    };
  }, []);
  async function copy(value: string, flag: string) {
    try {
      await navigator.clipboard.writeText(value);
      announce(flag);
      setTimeout(() => announce(""), 1900);
    } catch {
      window.prompt("Copy to clipboard", value);
    }
  }
  function share(summary: boolean) {
    const url = new URL("/", location.origin);
    url.searchParams.set("role", track.id);
    url.searchParams.set("work", item.slug);
    url.hash = "Recruiter";
    const text = [
      "Farrukh Ahmad · " + track.label,
      "Karachi, Pakistan · BS Computer Science, NED University",
      company.role + " · " + company.company,
      track.text,
      company.technologies.join(", "),
      ...work.map((p) => title(p.title) + " — " + (p.demo || p.github)),
      email,
      "Résumé — " + location.origin + pdf,
      url.href,
    ].join("\n");
    void copy(summary ? text : url.href, summary ? "brief" : "share");
  }
  return (
    <section className="brief" id="Recruiter" aria-label="Recruiter snapshot">
      <div className="br-top" id="snapshot">
        <h2>
          Recruiter snapshot<em>.</em>
        </h2>
      </div>
      <RecruiterNav
        tracks={tracks}
        role={role}
        select={(next) => {
          if (next !== role) {
            setRole(next);
            setSlide(0);
          }
        }}
        project={project}
        compare={() => match.current?.showModal()}
        resume={() => {
          show(true);
          cv.current?.showModal();
        }}
        share={() => share(false)}
        copied={feedback === "share"}
      />
      <RoleAssistant role={track.label} project={project} focus={(label) => {
        const index = tracks.findIndex(t => t.label === label);
        if (index >= 0) {
          setRole(index);
          setSlide(0);
          document.getElementById("Recruiter")?.scrollIntoView();
        }
      }} />
      <div className="orbit-grid">
        <Depth className="orbit-school">
          <span className="orbit-label">
            <GraduationCap />
            Education
          </span>
          <svg className="orbit-chart" viewBox="0 0 420 350" aria-hidden>
            {Array.from({ length: 24 }, (_, i) => (
              <ellipse
                key={i}
                cx="260"
                cy="165"
                rx={101 + i * 3.7}
                ry={31 + i * 3.4}
                transform={`rotate(${-42 + i * 3} 260 165)`}
              />
            ))}
          </svg>
          <h3>
            NED University of
            <br /> Engineering &amp; Technology
          </h3>
          <strong>BS Computer Science</strong>
          <p>
            Specializing in Gaming &amp; Animation. I build games and
            simulations in Unity and Unreal Engine, and full-stack applications
            with React and Node.js.
          </p>
          <div className="br-social">
            {socialLinks.slice(0, 2).map((l) => (
              <a href={l.href} key={l.name} target="_blank" rel="noreferrer">
                <l.icon />
                {l.name}
              </a>
            ))}
            <a
              href={
                "mailto:" +
                email +
                "?subject=" +
                encodeURIComponent(track.label + " opportunity")
              }
            >
              <Mail />
              Email
            </a>
          </div>
        </Depth>
        <div className="orbit-side">
          <Depth className="orbit-status">
            <span className="rv-monogram" aria-hidden>
              FA
            </span>
            <div>
              <span className="orbit-open">
                <i />
                Open to work
              </span>
              <h3>Farrukh Ahmad</h3>
              <span>
                <MapPin size={14} /> Karachi, Pakistan · UTC+5
              </span>
            </div>
            <p>Available for internships and full-time roles</p>
          </Depth>
          <Depth className="orbit-grade">
            <div>
              <span className="orbit-label">Academics</span>
              <h3>CGPA</h3>
              <p>On a 4.00 scale</p>
            </div>
            <div className="grade-dial">
              <svg viewBox="0 0 110 110" aria-hidden>
                <circle cx="55" cy="55" r="47" />
                <motion.circle
                  cx="55"
                  cy="55"
                  r="47"
                  initial={{ pathLength: 0 }}
                  whileInView={{ pathLength: recruiterData.cgpa.value / 4 }}
                  viewport={{ once: true }}
                  transition={{ duration: reduced ? 0 : 1.1 }}
                />
              </svg>
              {recruiterData.cgpa.value}
            </div>
          </Depth>
        </div>
        <div className="orbit-work" key={role} aria-live="polite">
          <Depth className="br-ex">
            <div className="br-line">
              <span>Experience &nbsp; / &nbsp; {company.year}</span>
              <a
                href="#experience"
                onClick={() => job(experience.indexOf(company))}
              >
                All roles <ArrowUpRight />
              </a>
            </div>
            <h3>{company.role}</h3>
            <strong>{company.company}</strong>
            <p>{track.text}</p>
          </Depth>
          <Depth className="br-project">
            <a
              className="br-cover"
              href="#projects"
              onClick={() => project(item.slug)}
            >
              <Image
                key={item.slug}
                src={item.image}
                alt={item.title}
                fill
                sizes="(max-width:650px) 86vw, 300px"
              />
            </a>
            <div className="br-case">
              <div className="br-line">
                <span>
                  Selected work &nbsp; {slide + 1} / {work.length}
                </span>
                <button
                  aria-label="Save featured project"
                  aria-pressed={saved.includes(item.slug)}
                  onClick={() => toggle(item.slug)}
                >
                  <Bookmark
                    fill={saved.includes(item.slug) ? "currentColor" : "none"}
                  />
                </button>
              </div>
              <h3>{title(item.title)}</h3>
              <p>{item.technologies.slice(0, 4).join(" · ")}</p>
              <div className="br-line">
                <a href="#projects" onClick={() => project(item.slug)}>
                  View project <ArrowRight />
                </a>
                {work.length > 1 && (
                  <div className="br-arrows">
                    {[ChevronLeft, ChevronRight].map((Icon, i) => (
                      <button
                        aria-label={i ? "Next project" : "Previous project"}
                        key={i}
                        onClick={() =>
                          setSlide(
                            (slide + work.length + (i ? 1 : -1)) % work.length,
                          )
                        }
                      >
                        <Icon />
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </Depth>
        </div>
        <Depth className="orbit-tech">
          <span className="orbit-label">
            <Layers />
            Technologies
          </span>
          <h3>{track.label} stack</h3>
          <p>Select a tool to see where I’ve used it.</p>
          <div className="br-tags">
            {company.technologies.map((t) => (
              <button
                key={t}
                onClick={() => {
                  type(t);
                  match.current?.showModal();
                }}
              >
                {t}
              </button>
            ))}
          </div>

          <a href="#skills">
            Explore all skills <ArrowRight />
          </a>
        </Depth>
        <div className="orbit-numbers">
          {[
            {
              count: recruiterData.stats[0].value,
              suffix: "+",
              text: "Projects built",
              url: "#projects",
            },
            { count: jobs.length, text: "Internships", url: "#experience" },
            { count: skills.length, text: "Skills", url: "#skills" },
            {
              count: recruiterData.stats[3].value,
              suffix: "+",
              text: "Years learning",
              url: "#about",
            },
          ].map((n) => (
            <a key={n.text} href={n.url}>
              <b>
                {reduced ? (
                  n.count + (n.suffix || "")
                ) : (
                  <AnimatedCounter
                    value={n.count}
                    suffix={n.suffix}
                    duration={850}
                  />
                )}
              </b>
              {n.text}
            </a>
          ))}
        </div>
      </div>
      <div className="br-tools">
        <button
          onClick={() => {
            show(true);
            cv.current?.showModal();
          }}
        >
          <FileText />
          Preview résumé
        </button>
        <button onClick={() => match.current?.showModal()}>
          <SlidersHorizontal />
          Compare skills
        </button>
        <button
          disabled={building}
          onClick={downloadBrief}
          title="Includes the selected role, current project and matched skills"
        >
          <Download />
          {building ? "Preparing…" : track.label + " PDF"}
        </button>
        <button onClick={() => share(true)}>
          {feedback === "brief" ? (
            <>
              <Check />
              Copied
            </>
          ) : (
            <>
              <Copy />
              Copy brief
            </>
          )}
        </button>
        <button onClick={() => share(false)}>
          {feedback === "share" ? (
            <>
              <Check />
              Copied
            </>
          ) : (
            <>
              <Link2 />
              Share view
            </>
          )}
        </button>
        <a className="br-download" href={pdf} download>
          <Download />
          Download résumé
        </a>
      </div>
      <dialog
        ref={cv}
        aria-label="Résumé preview"
        data-lenis-prevent
        className="br-dialog br-resume"
      >
        <header>
          <a href={pdf} download>
            <Download />
            Download PDF
          </a>
          <button
            aria-label="Close preview"
            onClick={() => cv.current?.close()}
          >
            <X />
          </button>
        </header>
        {preview && (
          <Image
            alt="Farrukh Ahmad résumé"
            src="/resume-sheet-1.jpg"
            width={900}
            height={1250}
            unoptimized
          />
        )}
      </dialog>
      <dialog
        className="br-dialog"
        ref={match}
        aria-label="Compare skills"
        data-lenis-prevent
      >
        <header>
          <h3>Compare skills</h3>
          <button
            aria-label="Close comparison"
            onClick={() => match.current?.close()}
          >
            <X />
          </button>
        </header>
        <p>
          Enter skills separated by commas. This check runs in your browser and
          uses the technologies listed in this portfolio.
        </p>
        <textarea
          aria-label="Required skills"
          placeholder="React, Node.js, Docker, Unity…"
          maxLength={500}
          value={input}
          onChange={(e) => type(e.target.value)}
        />
        <footer>
          <button onClick={() => type(company.technologies.join(", "))}>
            Use {track.label} skills
          </button>
          <button onClick={() => type("")}>Clear</button>
        </footer>
        {results.length > 0 && (
          <section>
            <strong aria-live="polite">
              {results.filter((r) => r.found).length} of {results.length} listed
            </strong>
            {results.map((r) => (
              <div className="br-result" key={r.label}>
                <b>{r.label}</b>
                {r.projects.length ? (
                  <a
                    href="#projects"
                    onClick={() => {
                      project(r.projects[0].slug);
                      match.current?.close();
                    }}
                  >
                    {title(r.projects[0].title)} <ArrowUpRight />
                  </a>
                ) : r.jobs.length ? (
                  <a
                    href="#experience"
                    onClick={() => {
                      job(experience.indexOf(r.jobs[0]));
                      match.current?.close();
                    }}
                  >
                    {r.jobs[0].company}
                    <ArrowUpRight />
                  </a>
                ) : r.found ? (
                  <a href="#skills" onClick={() => match.current?.close()}>
                    Skills <ArrowUpRight />
                  </a>
                ) : (
                  "Not listed"
                )}
              </div>
            ))}
          </section>
        )}
      </dialog>
    </section>
  );
}
