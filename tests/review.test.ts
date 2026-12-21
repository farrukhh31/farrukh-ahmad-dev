import { describe,it,expect } from "vitest";
import { existsSync, readFileSync } from "node:fs";
import { Projects } from "@/components/Projects/Projects-s";
import { records, ordered, hasScan, overlap, notes, examples } from "@/app/(site)/review-data";

describe("Recruiter review",()=>{
  it("only exposes available originals",()=>{
    const scans=records("","all","scan");
    expect(scans.length).toBe(6);
    for(const c of scans)expect(existsSync("public"+c.pdf)).toBe(true);
    expect(records("","all","in-progress").some(hasScan)).toBe(false);
  });
  it("combines status, category and unordered search terms",()=>{
    expect(records("2026 zenvyro","web-dev","completed").map(c=>c.id)).toEqual(["zenvyro-fullstack"]);
    expect(records("zen-int-2026","all","scan")).toHaveLength(1);
    expect(records("coursera","ai","completed")).toHaveLength(0);
  });
  it("compares exact tool names and known spelling variants",()=>{
    expect(overlap(["React.js","Java","C#","Express.js"],["React","JavaScript","C++","Express"])).toEqual(["React.js","Express.js"]);
    expect(examples(ordered.find(x=>x.id==="global-game-jam")!).some(x=>x.project.slug==="mask-jam-stealth-game")).toBe(true);
  });
  it("exports only the selected projects with direct links",()=>{
    const result=notes(Projects.slice(0,2),"https://example.org");
    for(const p of Projects.slice(0,2))expect(result).toContain("https://example.org/?project="+p.slug+"#projects");
    expect(result).not.toContain(Projects[2].slug);
  });
  it("keeps personal photos out of recruiter surfaces",()=>{
    for(const file of ["app/(site)/page.tsx","app/(site)/studio.css","app/(site)/review.tsx","components/RecruiterSnapshot/Brief.tsx"])
      expect(readFileSync(file,"utf8")).not.toContain("picture.png");
  });
});
