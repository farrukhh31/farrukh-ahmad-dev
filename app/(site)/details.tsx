"use client";
import { motion, useScroll, useSpring, useTransform } from "framer-motion";
import { useEffect, useState } from "react";
import {
  ArrowUp,
  ArrowUpRight,
  Clock3,
  Orbit,
  Globe2,
  ArrowRight,
  Check,
  Link2,
  Download,
  Code2,
} from "lucide-react";
import { socialLinks } from "@/components/SocialSidebar/Sociallinks";
import { iconMap } from "@/components/Skills/iconMap";
import { categoryColor } from "@/components/Skills/categoryTheme";
import type { Skill } from "@/components/Skills/types";
import Depth from "@/components/RecruiterSnapshot/Depth";
export const idFor = (label: string) =>
  label === "Recruiter" ? label : label.toLowerCase();
export function useSection() {
  const [current, set] = useState("home");
  useEffect(() => {
    let frame = 0;
    function measure() {
      frame = 0;
      let active = "home";
      for (const el of Array.from(
        document.querySelectorAll<HTMLElement>(".folio-wrap > section[id]"),
      )) {
        if (el.getBoundingClientRect().top > Math.min(260, innerHeight * 0.35))
          break;
        active = el.id;
      }
      set(active);
    }
    const queue = () => {
      if (!frame) frame = requestAnimationFrame(measure);
    };
    const observer = new ResizeObserver(queue);
    const content = document.querySelector(".folio > .folio-wrap");
    if (content) observer.observe(content);
    queue();
    window.addEventListener("scroll", queue, { passive: true });
    window.addEventListener("resize", queue);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", queue);
      window.removeEventListener("resize", queue);
    };
  }, []);
  return current;
}
export function Clock() {
  const [time, set] = useState("");
  useEffect(() => {
    const formatter = new Intl.DateTimeFormat("en-GB", {
      hour: "2-digit",
      minute: "2-digit",
      timeZone: "Asia/Karachi",
    });
    const tick = () => set(formatter.format(new Date()));
    tick();
    const timer = setInterval(tick, 15000);
    return () => clearInterval(timer);
  }, []);
  return (
    <span className="local-clock">
      <Clock3 size={15} /> Karachi <b>{time || "UTC+5"}</b>
    </span>
  );
}
export function Marker({
  index,
  children,
}: {
  index: string;
  children: string;
}) {
  return (
    <motion.div
      className="fx-marker"
      initial={{ opacity: 0.4, y: 8 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
    >
      <span>{index}</span>
      {children}
      <i />
    </motion.div>
  );
}
export function Emblem({ skill }: { skill: Skill }) {
  const Icon = iconMap[skill.icon as keyof typeof iconMap] || Code2;
  return <Icon aria-hidden size={21} />;
}
export function SkillDial({ skill }: { skill: Skill }) {
  return (
    <Depth className="fx-dial">
      <div style={{ color: categoryColor(skill.category) }}>
        <svg viewBox="0 0 140 140" aria-hidden>
          <circle
            cx="70"
            cy="70"
            r="61"
            strokeDasharray="1 5"
            strokeWidth="6"
          />
          <circle cx="70" cy="70" r="51" opacity=".2" />
          <motion.circle
            cx="70"
            cy="70"
            r="51"
            initial={{ pathLength: 0 }}
            animate={{ pathLength: skill.proficiency / 100 }}
            transition={{ duration: 0.62 }}
            strokeWidth="4"
            strokeLinecap="round"
          />
        </svg>
        <Emblem skill={skill} />
      </div>
    </Depth>
  );
}
export function ShareWork({ slug }: { slug: string }) {
  const [ok, set] = useState(false);
  return (
    <button
      onClick={async () => {
        const u = new URL("/", location.origin);
        u.searchParams.set("project", slug);
        u.hash = "projects";
        try {
          await navigator.clipboard.writeText(u.href);
          set(true);
          setTimeout(() => set(false), 1800);
        } catch {
          window.prompt("Project link", u.href);
        }
      }}
    >
      {ok ? <Check /> : <Link2 />}
      {ok ? "Link copied" : "Share"}
    </button>
  );
}
export function ContactCard({ email }: { email: string }) {
  const vcard = [
    "BEGIN:VCARD",
    "VERSION:3.0",
    "FN:Farrukh Ahmad",
    "N:Ahmad;Farrukh;;;",
    "TITLE:Game and full-stack developer",
    "EMAIL:" + email,
    "URL:" + socialLinks[0].href,
    "ADR:;;;Karachi;;;Pakistan",
    "END:VCARD",
    "",
  ].join("\r\n");
  return (
    <Depth className="fx-card">
      <div className="fx-card-top">
        <Globe2 />
        <Clock />
      </div>
      <div className="fx-card-name">Farrukh Ahmad</div>
      <span>Game &amp; full-stack developer</span>
      <a
        download="Farrukh-Ahmad.vcf"
        href={"data:text/vcard;charset=utf-8," + encodeURIComponent(vcard)}
      >
        Save contact <Download />
      </a>
    </Depth>
  );
}
export function Footer({ links, pdf }: { links: string[]; pdf: string }) {
  const { scrollYProgress } = useScroll();
  const turn = useSpring(useTransform(scrollYProgress, [0.85, 1], [-25, 15]), {
    damping: 30,
    stiffness: 110,
  });
  return (
    <footer className="fx-foot">
      <div className="fx-end">
        <div>
          <a href="#home" className="folio-logo" aria-label="Redshift · Farrukh Ahmad, home">
            <i />
            <strong>REDSHIFT</strong>
          </a>
          <p>
            Games, digital twins and web applications.
            <br />
            Built in Karachi, Pakistan.
          </p>
          <Clock />
        </div>
        <div>
          <b>Portfolio</b>
          {links.slice(0, 4).map((l) => (
            <a key={l} href={"#" + idFor(l)}>
              {l}
            </a>
          ))}
        </div>
        <div>
          <b>More</b>
          {links.slice(4).map((l) => (
            <a key={l} href={"#" + idFor(l)}>
              {l}
            </a>
          ))}
          <a download href={pdf}>
            Résumé <Download />
          </a>
        </div>
        <div>
          <b>Elsewhere</b>
          {socialLinks.slice(0, 3).map((l) => (
            <a key={l.name} href={l.href} target="_blank" rel="noreferrer">
              {l.name}
              <ArrowUpRight />
            </a>
          ))}
        </div>
        <div className="fx-modes">
          <b>
            <Orbit /> Redshift
          </b>
          <a href="/play">
            Play in 3D <ArrowRight />
          </a>
          <a href="/tour">
            Guided tour <ArrowRight />
          </a>
        </div>
      </div>
      <div className="fx-horizon" aria-hidden>
        <motion.svg
          viewBox="0 0 1100 215"
          preserveAspectRatio="none"
          style={{ rotate: turn }}
        >
          {Array.from({ length: 34 }, (_, i) => (
            <path
              key={i}
              d={`M-180 ${230 - i * 4} C 210 ${-360 + i * 20} 535 ${440 - i * 15} 720 ${90 + i * 2} S980 ${235 - i * 10} 1330 ${-140 + i * 12}`}
            />
          ))}
        </motion.svg>
        <span>Farrukh Ahmad</span>
      </div>
      <div className="fx-bottom">
        <span>© {new Date().getFullYear()} Farrukh Ahmad</span>
        <a href="#home">
          Back to top <ArrowUp />
        </a>
      </div>
    </footer>
  );
}

const interests = [
  {
    label: "Games",
    body: "I use Unity and C# to shape how a game feels. In Mask Jam, sound helps the player decide when to move and when to stay still.",
    slug: "mask-jam-stealth-game",
    work: "Mask Jam",
  },
  {
    label: "Web",
    body: "At Zenvyro Labs I built features for two very different workflows, from managing a team’s tasks in Waypoint to checking out an order in Lumière.",
    slug: "waypoint-project-management",
    work: "Waypoint",
  },
  {
    label: "DevOps",
    body: "At SPS I worked on Jenkins pipelines, Docker and Kubernetes deployments. I also used Prometheus and Grafana to monitor services.",
    slug: "",
    work: "SPS internship",
  },
];
export function AboutFocus({
  go,
  sps,
}: {
  go: (s: string) => void;
  sps: () => void;
}) {
  const [index, set] = useState(0),
    topic = interests[index];
  return (
    <div className="fx-focus">
      <div className="fx-linkset">
        {interests.map((v, i) => (
          <button
            key={v.label}
            aria-pressed={index === i}
            onClick={() => set(i)}
          >
            {v.label}
          </button>
        ))}
      </div>
      <motion.div
        aria-live="polite"
        key={topic.label}
        initial={{ opacity: 0.6, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <p>{topic.body}</p>
        <a
          href={topic.slug ? "#projects" : "#experience"}
          onClick={() => (topic.slug ? go(topic.slug) : sps())}
        >
          {topic.work} <ArrowUpRight />
        </a>
      </motion.div>
    </div>
  );
}
