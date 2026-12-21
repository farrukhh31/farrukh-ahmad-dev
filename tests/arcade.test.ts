import {describe,expect,it} from "vitest";
import {act,barrier,beat,bolts,demos,fresh,lanes,playable,tick,type Kind,type Run} from "@/components/Arcade/rules";
import {Projects} from "@/components/Projects/Projects-s";

const start=(kind:Kind):Run=>({...fresh(kind),phase:"running"});
describe("Arcade",()=>{
 it("exposes only projects with demos",()=>{
   expect(Projects.filter(p=>playable(p.slug))).toHaveLength(3);
   expect(demos.every(d=>Projects.some(p=>p.slug===d.slug))).toBe(true);
 });
 it("requires a new sound window for each step",()=>{
   let s=tick(start(0),1);
   for(let i=0;i<7;i++){
     s=act(s,0);expect(act(s,0)).toBe(s);
     s=tick(s,beat);
   }
   expect(s.phase).toBe("won");
 });
 it("alerts the guard on the third noisy step",()=>{
   let s=tick(start(0),.2);
   for(let i=0;i<3;i++)s=tick(act(s,0),beat);
   expect(s.phase).toBe("lost");
   expect(s.errors).toBe(3);
 });
 it("keeps the course passable and resolves each pickup once",()=>{
   let s=start(1);
   lanes.slice(0,10).forEach((lane,i)=>{
     expect(lane).not.toBe(barrier(i));
     expect(Math.abs(s.lane-lane)).toBeLessThanOrEqual(1);
     s=tick(act(s,lane-s.lane),i===0?2:1);
     expect(s.score).toBe(i+1);
     expect(tick(s,0).score).toBe(i+1);
   });
   expect(s.phase).toBe("won");
 });
 it("handles lane edges and collisions on delayed frames",()=>{
   expect(act(act(start(1),1),1).lane).toBe(2);
   expect(act(act(start(1),-1),-1).lane).toBe(0);
   expect(tick(start(1),21).phase).toBe("lost");
 });
 it("requires release, swap and tightening with penalties",()=>{
   let s=act(start(2),0);
   expect(s.elapsed).toBe(.5);expect(s.score).toBe(0);
   for(const n of bolts)s=act(tick(s,.25),n);
   expect(s.phase).toBe("won");expect(s.score).toBe(11);
 });
 it("stops input and time outside active play",()=>{
   for(const phase of ["paused","won","lost","ready"] as const){
     const run={...start(0),phase};
     expect(tick(run,40)).toBe(run);expect(act(run,0)).toBe(run);
   }
   expect(tick(start(2),18).phase).toBe("lost");
   expect(tick(start(0),24).phase).toBe("lost");
 });
});
