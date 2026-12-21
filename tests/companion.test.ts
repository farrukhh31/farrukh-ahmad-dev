import {describe,it,expect} from "vitest";
import {orientation,command,projectAnswer,suggest,shortlist,projectNamed} from "@/components/Companion/guide";
import {Projects} from "@/components/Projects/Projects-s";
import {ZONES} from "@/lib/game/zones";
import {readFileSync} from "node:fs";
import {useChatStore} from "@/components/chat/chatStore";

describe("Orbit routing",()=>{
 it("recognizes every station and project",()=>{
   for(const z of ZONES)expect(command("fly to "+z.name)?.zone).toBe(z.id);
   for(const p of Projects)expect(command("open "+p.title.split(" - ")[0])?.slug).toBe(p.slug);
 });
 it("understands voice variants and Urdu commands",()=>{
   expect(command("Take me to skills.")?.zone).toBe("skills");
   expect(command("Open Lumiere")?.slug).toBe("lumiere-ecommerce");
   expect(command("مہارتیں کھولو")?.zone).toBe("skills");
   expect(command("open way point")?.slug).toBe("waypoint-project-management");
 });
 it("ignores questions, unrelated names and external links",()=>{
   expect(command("Tell me about your skills")).toBeNull();
   expect(command("Open https://example.org")).toBeNull();
   expect(projectNamed("my waypointless route")).toBeUndefined();
 });
 it("adapts guidance to current and explored locations",()=>{
   expect(suggest({},"plaza")).toBe("projects");
   expect(suggest({projects:true},"skills")).toBe("quest");
 });
 it("links local guidance to unexplored stations",()=>{
   const tip=orientation("Where am I?","plaza",{projects:true});
   expect(tip?.next).toBe("skills");
   expect(tip?.content).toContain("Launch Pad");
   expect(orientation("Where am I employed?",null,{})).toBeUndefined();
 });
 it("keeps explicit selection and conversation context distinct",()=>{
   expect(projectAnswer("Explain this project","coin-drift",["Mask Jam"])?.slug).toBe("coin-drift");
   expect(projectAnswer("How was it built?","coin-drift",["Mask Jam"])?.title).toBe("Mask Jam");
   expect(projectAnswer("What is his CGPA?","coin-drift",[])).toBeUndefined();
 });
 it("grounds recommendations in project technology lists",()=>{
   const found=shortlist("Recommend Unity projects");
   expect(found.length).toBeGreaterThan(0);
   expect(found.every(p=>p.technologies.includes("Unity"))).toBe(true);
   expect(shortlist("Show me full stack projects")[0].slug).toBe("waypoint-project-management");
 });
 it("answers project follow-ups locally with a precise destination",async()=>{
   useChatStore.setState({msgs:[],busy:false,lang:"en"});
   await useChatStore.getState().send("Explain Lumière");
   await useChatStore.getState().send("Which tools does it use?");
   const reply=useChatStore.getState().msgs.at(-1);
   expect(reply?.sources?.[0].project).toBe("lumiere-ecommerce");
   expect(reply?.content).toContain("Prisma");
 });
 it("keeps arcade controls exclusive to the playable site",()=>{
   for(const f of ["page.tsx","review.tsx"])expect(readFileSync("app/(site)/"+f,"utf8")).not.toMatch(/PlayDemo|Playable demos|<Showcase/);
   expect(readFileSync("components/game/panels/ProjectsPanel.tsx","utf8")).toContain("<PlayDemo");
 });
});
