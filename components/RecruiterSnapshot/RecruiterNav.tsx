"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { motion } from "framer-motion";
import { ArrowUpRight, Bookmark, Check, Cloud, CodeXml, Columns2, FileText,
  Gamepad2, Layers3, Link2, Play, SlidersHorizontal, Sparkles, X } from "lucide-react";
import { Projects } from "@/components/Projects/Projects-s";
import { useShelf } from "@/components/game/panels/shelf";
import "./recruiter-nav.css";

const icons = [Layers3, Gamepad2, Cloud, CodeXml];
const subscribe = (update: () => void) => useShelf.subscribe(update);
type Panel = "tools" | "compare" | "reel";
type Props = {
  tracks: {id:string;label:string;work:string[]}[];
  role: number;
  select: (index:number) => void;
  project: (slug:string) => void;
  compare: () => void;
  resume: () => void;
  share: () => void;
  copied: boolean;
};

export default function RecruiterNav({tracks,role,select,project,compare,resume,share,copied}:Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  const player = useRef<HTMLVideoElement>(null);
  const [panel,setPanel] = useState<Panel>("tools");
  const saved = useSyncExternalStore(subscribe, () => useShelf.getState().saved.join(","), () => "");
  const shortlist = saved ? saved.split(",").filter(s=>Projects.some(p=>p.slug===s)) : [];
  const [selection,setSelection] = useState<string[]>([]);
  const chosen = selection.map(s=>Projects.find(p=>p.slug===s)!).filter(Boolean);

  function show(next:Panel) {
    if (next==="compare") setSelection([...new Set([...shortlist,...tracks[role].work])].slice(0,2));
    setPanel(next);
    if (!dialog.current?.open) dialog.current?.showModal();
  }

  useEffect(()=>{
    const open = () => showTools();
    function showTools() {
      setPanel("tools");
      dialog.current?.showModal();
    }
    window.addEventListener("redshift-recruiter",open);
    return ()=>window.removeEventListener("redshift-recruiter",open);
  },[]);

  function close() {
    player.current?.pause();
    dialog.current?.close();
  }

  function jump(index:number) {
    close();
    select(index);
    document.getElementById("Recruiter")?.scrollIntoView({block:"start"});
  }

  function analyze() {
    close();
    const details=document.querySelector<HTMLDetailsElement>("#Recruiter .role-ai");
    if (!details) return;
    details.open=true;
    details.scrollIntoView({block:"start"});
    details.querySelector("textarea")?.focus({preventScroll:true});
  }

  return <>
    <div className="rn-bar" role="group" aria-label="Recruiter navigation">
      <div className="br-tabs" role="group" aria-label="Role focus">
        {tracks.map((track,index)=>{
          const Icon=icons[index];
          return <button key={track.id} aria-pressed={role===index} onClick={()=>jump(index)}
            onKeyDown={event=>{
              if (!["ArrowLeft","ArrowRight","Home","End"].includes(event.key)) return;
              event.preventDefault();
              const step=event.key==="ArrowLeft" ? -1 : 1;
              const next=event.key==="Home" ? 0 : event.key==="End" ? tracks.length-1 : (index+step+tracks.length)%tracks.length;
              event.currentTarget.parentElement?.querySelectorAll("button")[next].focus({preventScroll:true});
              jump(next);
            }}>
            {role===index && <motion.span className="rn-active" layoutId="recruiter-focus" transition={{type:"spring",stiffness:430,damping:36}}/>}
            <Icon/>{track.label}
          </button>;
        })}
      </div>
      <div className="rn-actions">
        <button onClick={analyze}><Sparkles/>AI match</button>
        <button onClick={()=>show("compare")} aria-haspopup="dialog"><Columns2/>Compare{shortlist.length>0 && <span>{shortlist.length}</span>}</button>
        <button onClick={()=>show("reel")} aria-haspopup="dialog"><Play/>Showreel</button>
        <button aria-label="Recruiter tools" title="Recruiter tools" aria-haspopup="dialog" onClick={()=>show("tools")}><SlidersHorizontal/></button>
      </div>
    </div>
    <dialog className="rn-panel" ref={dialog} aria-labelledby="rn-title" data-view={panel} data-lenis-prevent
      onClose={()=>{player.current?.pause();setPanel("tools")}}
      onClick={event=>{if(event.target===dialog.current) close()}}>
      <div className="rn-inner">
        <div className="rn-heading">
          <h3 id="rn-title">{panel==="tools"?"Recruiter tools":panel==="compare"?"Compare projects":"REDSHIFT showreel"}</h3>
          <button aria-label="Close recruiter tools" onClick={close}><X/></button>
        </div>
        {panel==="reel" && <video ref={player} controls playsInline autoPlay preload="metadata" poster="/videos/promo-poster.jpg" src="/videos/promo.mp4?v=signal2"/>}
        {panel==="tools" && <>
          <p>Choose a role to see relevant projects, experience and skills.</p>
          <div className="rn-grid">
            {tracks.map((t,i)=>{
              const Icon=icons[i];
              return <button key={t.id} aria-pressed={i===role} onClick={()=>jump(i)}><Icon/>{t.label}{role===i && <Check/>}</button>;
            })}
          </div>
          <div className="rn-grid rn-links">
            <button onClick={analyze}><Sparkles/>AI role explorer</button>
            <button onClick={()=>show("compare")}><Columns2/>Compare projects</button>
            <button onClick={()=>{close();compare()}}><SlidersHorizontal/>Compare skills</button>
            <button onClick={()=>{close();resume()}}><FileText/>Preview résumé</button>
            <button onClick={()=>show("reel")}><Play/>Watch showreel</button>
            <button onClick={share}><Link2/>{copied?"Link copied":"Copy role link"}</button>
          </div>
        </>}
        {panel==="compare" && <>
          <p>Choose up to three projects. Saved projects appear first.</p>
          <div className="rn-picks">
            {[...Projects].sort((a,b)=>Number(shortlist.includes(b.slug))-Number(shortlist.includes(a.slug))).map(p=>{
              const selected=selection.includes(p.slug);
              return <button key={p.slug} aria-pressed={selected} disabled={!selected && chosen.length>=3}
                onClick={()=>setSelection(selected ? selection.filter(s=>s!==p.slug) : [...selection,p.slug])}>
                {shortlist.includes(p.slug) && <Bookmark aria-label="Saved"/>}{p.title.split(" - ")[0]}{selected && <Check/>}
              </button>;
            })}
          </div>
          <div className="rn-columns">
            {chosen.map(p=><article key={p.slug}>
              <div className="rn-picture" style={{backgroundImage:"url("+p.image+")"}}/>
              <a href="#projects" onClick={()=>{close();project(p.slug)}}>{p.title.split(" - ")[0]} <ArrowUpRight/></a>
              <p>{p.highlight || p.description}</p>
              <div>{p.technologies.map(tool=><span key={tool}>{tool}</span>)}</div>
            </article>)}
          </div>
          {chosen.length<2 && <p role="status">Select {2-chosen.length} more to compare.</p>}
        </>}
      </div>
    </dialog>
  </>;
}
