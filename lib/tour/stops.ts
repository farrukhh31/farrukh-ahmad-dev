import { skills } from "@/components/Skills/skillsData";
import { Projects } from "@/components/Projects/Projects-s";
import { experience } from "@/components/Experience/ExperiencedData";
import { certificates } from "@/components/certificates/certificatesData";
import { ZONES, ZONE_BY_ID, type ZoneId } from "@/lib/game/zones";

export type V3 = [number, number, number];

export interface TourStop {
  id: string;
  zone: ZoneId | null;
  kicker: string;
  title: string;
  tagline: string;
  body: string;
  fact?: string;
  /** section of the Recruiter Mode page with the full details */
  detail?: string;
  color: string;
  cam: V3;
  look: V3;
}

const FACTS: Partial<Record<ZoneId, string>> = {
  skills: `${skills.length} skills across languages, frameworks, engines and DevOps`,
  projects: `${Projects.length} projects, from games to full-stack apps`,
  quest: `${experience.length} checkpoints across work and education`,
  trophy: `${certificates.length} certificates, ${certificates.filter((c) => c.status === "completed").length} completed`,
};

const DETAIL: Partial<Record<ZoneId, string>> = {
  about: "about",
  skills: "skills",
  projects: "projects",
  quest: "experience",
  trophy: "certificates",
  comms: "contact",
};

const LOOK_Y: Partial<Record<ZoneId, number>> = { about: 5, comms: 4.5 };

const COPY: Partial<Record<ZoneId, string>> = {
  about:
    "I study computer science at NED University in Karachi, specializing in gaming and animation. I love making software people can explore.",
  skills:
    "From C# in Unity to React on the web, these are the tools I use to build, test and ship my projects.",
  projects:
    "Step into the arcade to watch gameplay, browse my web apps and inspect the source code.",
  quest:
    "Follow my path through university and internships in frontend development, full stack, DevOps and game development.",
  trophy:
    "Browse my certificates and see which courses I’m still working through.",
  resume:
    "Take a copy of my résumé for a quick overview of my experience, education and projects.",
  cinema: "Watch my 45-second showreel of games, audio tools, and web projects.",
  oracle:
    "Ask my assistant about a project, a tool or an internship. It draws its answers from my portfolio.",
  hire: "Looking for a developer for your team? See the kinds of projects I can help with and how to reach me.",
  comms:
    "Tell me about your project, your team or a role you have in mind. You can write to me from this station.",
};
const zoneStops: TourStop[] = ZONES.filter((z) => z.id !== "plaza").map(
  (z, i) => {
    const [x, , zz] = z.position;
    const d = Math.hypot(x, zz) || 1;
    const ux = -x / d; // zone -> hub
    const uz = -zz / d;
    const side = i % 2 === 0 ? 1 : -1;
    const back = z.blockRadius + 11;
    const cam: V3 = [
      x + ux * back - uz * side * 5,
      6.8 + z.blockRadius * 0.5,
      zz + uz * back + ux * side * 5,
    ];
    const look: V3 = [x, LOOK_Y[z.id] ?? 3, zz];
    return {
      id: z.id,
      zone: z.id,
      kicker: z.section,
      title: z.name,
      tagline: z.tagline,
      body: COPY[z.id] ?? z.description,
      fact: FACTS[z.id],
      detail: DETAIL[z.id],
      color: z.color,
      cam,
      look,
    };
  },
);

export const TOUR_STOPS: TourStop[] = [
  {
    id: "overview",
    zone: null,
    kicker: "Redshift",
    title: "Farrukh Ahmad",
    tagline: "Game developer · Full stack · AI",
    body: "I build games, web apps and AI tools. Fly through 11 stations to see how I work.",
    color: "#38bdf8",
    cam: [5, 6, 14],
    look: [0, 4, 0],
  },
  {
    id: "plaza",
    zone: "plaza",
    kicker: ZONE_BY_ID.plaza.section,
    title: ZONE_BY_ID.plaza.name,
    tagline: ZONE_BY_ID.plaza.tagline,
    body: "Every runway leads to a different part of my portfolio. Follow the route or pick a station from the map.",
    color: ZONE_BY_ID.plaza.color,
    cam: [-23, 28, 43],
    look: [0, 3, 0],
  },
  ...zoneStops,
  {
    id: "outro",
    zone: null,
    kicker: "End of the tour",
    title: "Your turn",
    tagline: "Try the rocket boots",
    body: "Jump into the game to collect skills and earn XP, or send a message from the Comms Tower.",
    color: "#a78bfa",
    cam: [-119, 95, 129],
    look: [0, -2, 0],
  },
];
