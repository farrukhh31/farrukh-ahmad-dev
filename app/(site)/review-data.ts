import { Projects, type Project } from "@/components/Projects/Projects-s";
import { certificates } from "@/components/certificates/certificatesData";
import type { Certificate } from "@/components/certificates/types";

export const nameOf = (p: Project) => p.title.split(" - ")[0];
export const hasScan = (c: Certificate) => Boolean(c.pdf && c.pdf !== "#");
export const ordered = [...certificates].sort((a,b) =>
  Number(hasScan(b))-Number(hasScan(a)) || b.year.localeCompare(a.year));
export function records(query:string, category:string, status:string) {
  const terms=query.toLowerCase().trim().split(/\s+/);
  return ordered.filter(c=>{
    const fields=[c.title,c.issuer,c.year,c.credentialId,...c.skills].join(" ").toLowerCase();
    return (category==="all" || category===c.category) &&
      (status==="all" || status===c.status || (status==="scan" && hasScan(c))) &&
      terms.every(t=>fields.includes(t));
  });
}
const normalize=(v:string)=>v.toLowerCase().replace(/\.js$/,"").replace(/^rest apis$/,"rest api");
export function overlap(a:string[],b:string[]) {
  const keys=new Set(b.map(normalize));
  return a.filter(x=>keys.has(normalize(x)));
}
export function examples(c:Certificate) {
  return Projects.map(project=>({project,skills:overlap(c.skills,project.technologies)}))
    .filter(x=>x.skills.length).sort((a,b)=>b.skills.length-a.skills.length).slice(0,2);
}
export function notes(list:Project[],origin:string){
  return ["Farrukh Ahmad — Project review", ...list.map(p=>[
    p.title,p.description,p.highlight,p.technologies.join(", "),
    origin+"/?project="+encodeURIComponent(p.slug)+"#projects",p.demo,p.github,p.video?.startsWith("/")?origin+p.video:p.video
  ].filter(Boolean).join("\n"))].join("\n\n");
}
