import { Projects } from "@/components/Projects/Projects-s";
import { experience } from "@/components/Experience/ExperiencedData";
import { skills } from "@/components/Skills/skillsData";
const aliases: Record<string, string> = {
  reactjs: "react",
  node: "nodejs",
  express: "expressjs",
  postgres: "postgresql",
  js: "javascript",
  ts: "typescript",
  html: "html5",
  css: "css3",
  k8s: "kubernetes",
  csharp: "c#",
  cpp: "c++",
  unity3d: "unity",
  ue5: "unrealengine",
};
function key(s: string) {
  const name = s
    .trim()
    .toLowerCase()
    .replace(/[.\s-]/g, "");
  return Object.hasOwn(aliases, name) ? aliases[name] : name;
}
const terms = new Map(
  [
    ...skills.map((s) => s.name),
    ...Projects.flatMap((p) => p.technologies),
    ...experience.flatMap((e) => e.technologies),
  ].map((s) => [key(s), s]),
);
export function compare(input: string) {
  const seen = new Set<string>();
  return input
    .split(/[,;\n]+/)
    .map((s) => s.trim())
    .filter((s) => {
      const k = key(s);
      if (!k || seen.has(k)) return false;
      seen.add(k);
      return true;
    })
    .map((s) => {
      const k = key(s),
        found = terms.get(k);
      const has = (v: string) => key(v) === k;
      return {
        label: found || s,
        found: !!found,
        projects: Projects.filter((p) => p.technologies.some(has)),
        jobs: experience.filter((e) => e.technologies.some(has)),
      };
    });
}
