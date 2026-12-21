"use client";

import { useState, useRef } from "react";
import Image from "next/image";
import { motion } from "framer-motion";
import { ArrowLeft, ArrowRight, ArrowUpRight, BadgeCheck, Boxes, Check, CircleDashed, Columns2, Copy, Download, FileImage, LayoutGrid, Maximize2, Minus, Plus, Search, Star, X } from "lucide-react";
import { Projects, type Project } from "@/components/Projects/Projects-s";
import type { Certificate } from "@/components/certificates/types";
import { useShelf } from "@/components/game/panels/shelf";
import Depth from "@/components/RecruiterSnapshot/Depth";
import { Marker } from "./details";
import { records, ordered, examples, hasScan, nameOf, notes, overlap } from "./review-data";

type Go = {go:(slug:string)=>void};
const enter={initial:{opacity:.45,y:10},animate:{opacity:1,y:0},transition:{duration:.28}};
export function ReviewBar({item,list,go,overview}:{overview:boolean,item?:Project,list:Project[]} & Go){
  const modal=useRef<HTMLDialogElement>(null);
  const [grid,expand]=useState(overview);
  const [hover,preview]=useState("");
  const {saved,toggle}=useShelf();
  const [pair,setPair]=useState([Projects[0].slug, Projects[1].slug]);
  const duo=pair.map(s=>Projects.find(p=>p.slug===s)!);
  const shared=overlap(duo[0].technologies,duo[1].technologies);
  const pinned=Projects.filter(p=>saved.includes(p.slug));
  function exportList(work:Project[]){
    const a=document.createElement("a");
    a.href=URL.createObjectURL(new Blob([notes(work,location.origin)],{type:"text/plain;charset=utf-8"}));
    a.download="Farrukh-projects.txt"; a.click();
    setTimeout(()=>URL.revokeObjectURL(a.href),1000);
  }
  function compare(first:Project){
    const other=[...pinned,...list,...Projects].find(x=>x!==first)!;
    setPair([first.slug,other.slug]);
    modal.current?.showModal();
    modal.current?.scrollTo(0,0);
  }
  function open(p:Project){
    modal.current?.close(); expand(false); go(p.slug);
    requestAnimationFrame(()=>document.querySelector(".folio-feature")?.scrollIntoView({block:"start"}));
  }
  return <div className="rv">
    <div className="rv-actions">
      <button aria-pressed={grid} onClick={()=>expand(!grid)}><LayoutGrid/>Gallery ({list.length})</button>
      {item && <button onClick={()=>compare(item)}><Columns2/>Compare projects</button>}
      {pinned.length>0 && <button onClick={()=>exportList(pinned)}><Download/>Export saved ({pinned.length})</button>}
    </div>
    {grid && <motion.div {...enter} className="rv-grid">
      {list.map(p=><Depth className="rv-tile" key={p.slug}>
        <button onClick={()=>open(p)}
          onPointerEnter={e=>{if(e.pointerType==="mouse") preview(p.slug)}}
          onPointerLeave={()=>preview("")} onFocus={()=>preview(p.slug)} onBlur={()=>preview("")}>
          <Image src={p.image} alt="" width={420} height={240} sizes="(max-width:680px) 92vw, (max-width:860px) 46vw, 30vw"/>
          {hover===p.slug && p.hoverImage && <Image className="rv-alt" src={p.hoverImage} alt="" width={420} height={240} sizes="(max-width:680px) 92vw, (max-width:860px) 46vw, 30vw"/>}
          <b>{nameOf(p)}</b><small>{p.technologies.slice(0,3).join(" · ")}</small>
        </button>
        <div className="rv-actions"><button onClick={()=>compare(p)}><Columns2/>Compare</button>
        <button aria-pressed={saved.includes(p.slug)} aria-label={"Save "+nameOf(p)} onClick={()=>toggle(p.slug)}><Star/></button></div>
      </Depth>)}
    </motion.div>}
    <dialog ref={modal} className="rv-compare" aria-label="Compare projects" data-lenis-prevent>
      <header><strong>Compare projects</strong><button aria-label="Close comparison" onClick={()=>modal.current?.close()}><X/></button></header>
      <div className="rv-duo">
        {duo.map((p,i)=><div key={i}>
          <select aria-label={"Project "+(i+1)} value={p.slug} onChange={e=>setPair(pair.map((s,j)=>i===j?e.target.value:s))}>
            {Projects.map(x=><option key={x.slug} disabled={x===duo[1-i]} value={x.slug}>{nameOf(x)}</option>)}
          </select>
          <motion.div key={p.slug} {...enter}>
            <Image src={p.image} alt={nameOf(p)} width={520} height={300} sizes="(max-width:1000px) 44vw, 470px"/>
            <h4>{nameOf(p)}</h4><p>{p.description}</p>
            <div className="rv-chips">{p.technologies.map(t=><span key={t} data-match={!!overlap([t],shared).length}>{t}</span>)}</div>
            {p.highlight && <p>{p.highlight}</p>}
            <div className="rv-actions"><button onClick={()=>open(p)}>Inspect <ArrowUpRight/></button>
              <button aria-pressed={saved.includes(p.slug)} onClick={()=>toggle(p.slug)}><Star/>{saved.includes(p.slug)?"Saved":"Save"}</button></div>
          </motion.div>
        </div>)}
      </div>
      <div className="rv-actions"><span aria-live="polite">{shared.length?"Shared tools · "+shared.join(", "):"No shared tools listed"}</span>
      <button onClick={()=>exportList(duo)}><Download/>Export comparison</button></div>
    </dialog>
  </div>
}

function Scan({c}:{c:Certificate}){
  if(c.id==="kda-fullstack")return <svg className="rv-scan" role="img" aria-label={c.title} viewBox="0 0 220 165">
    <image href={c.pdf} width="165" height="220" transform="translate(220 0) rotate(90)"/>
  </svg>;
  return <Image className="rv-scan" src={c.pdf!} alt={c.title} width={960} height={720} unoptimized/>;
}
const groups=[["all","All fields"],["game-dev","Games"],["web-dev","Web & DevOps"],["ai","AI"]];
export function Credentials({go,initial}:{initial:string}&Go){
  const [id,pick]=useState(initial), [q,search]=useState(""), [cat,group]=useState("all"), [status,filter]=useState("all");
  const [zoom,scale]=useState(1), [copied,setCopied]=useState("");
  const dialog=useRef<HTMLDialogElement>(null);
  const results=records(q,cat,status);
  const c=results.find(x=>x.id===id)??results[0];
  const links=c?examples(c):[];
  const index=results.indexOf(c);
  function select(x:Certificate){
    pick(x.id);setCopied("");scale(1);
    document.getElementById("record-"+x.id)?.scrollIntoView({block:"nearest",inline:"nearest"});
  }
  async function copy(value:string,kind:string){
    try{await navigator.clipboard.writeText(value);setCopied(kind);setTimeout(()=>setCopied(""),1800)}
    catch{window.prompt("Copy "+kind,value)}
  }
  return <section className="folio-block rv" id="certificates">
    <Marker index="06">Learning &amp; credentials</Marker>
    <div className="folio-line"><h2>Certificates<em>.</em></h2>
      <div className="fx-tools"><label><Search/><input type="search" aria-label="Search certificates" placeholder="Issuer, skill, year or ID" value={q} onChange={e=>search(e.target.value)}/></label></div>
    </div>
    <div className="rv-actions">
      {groups.map(([k,v])=><button key={k} aria-pressed={cat===k} onClick={()=>group(k)}>{v}</button>)}
      <select aria-label="Credential status" value={status} onChange={e=>filter(e.target.value)}>
        <option value="all">All records ({ordered.length})</option>
        <option value="completed">Completed</option><option value="scan">With original</option><option value="in-progress">In progress</option>
      </select>
    </div>
    {!c?<div className="fx-empty">No matching credentials. <button onClick={()=>{search("");group("all");filter("all")}}>Clear filters</button></div>:
    <div className="rv-library">
      <div className="rv-index" data-lenis-prevent>
        {results.map(x=><button key={x.id} id={"record-"+x.id} aria-pressed={c===x} onClick={()=>select(x)}>
          {hasScan(x)?<FileImage/>:x.status==="completed"?<BadgeCheck/>:<CircleDashed/>}
          <span><small>{x.issuer.split(" — ")[0]} · {x.year}</small>{x.title}</span>
        </button>)}
      </div>
      <div className="rv-file">
        <div className="rv-actions"><small aria-live="polite">{index+1} / {results.length} · {c.status.replace("-"," ")}</small>
          {[-1,1].map(d=><button key={d} aria-label={d===1?"Next credential":"Previous credential"} disabled={results.length===1} onClick={()=>select(results[(index+d+results.length)%results.length])}>{d===1?<ArrowRight/>:<ArrowLeft/>}</button>)}
        </div>
        <motion.div key={c.id} {...enter} className="rv-content">
          <Depth className="rv-stage">
            {hasScan(c)?<button aria-label="Enlarge certificate" onClick={()=>{
              scale(1);
              dialog.current?.showModal();
              dialog.current?.querySelector(".rv-pan")?.scrollTo(0,0);
            }}><Scan c={c}/><Maximize2/></button>:
            <div className="rv-seal">{c.status==="completed"?<BadgeCheck/>:<Boxes/>}
              <strong>{c.progress?c.progress+"%":c.issuer.split(" — ")[0]}</strong>
              {c.progress?<progress value={c.progress} max={100} aria-label="Course progress"/>:<small>Course record · No scan</small>}
            </div>}
          </Depth>
          <div><small>{c.issuer} · {c.year}</small><h3>{c.title}</h3><p>{c.description}</p>
            <div className="rv-chips">{c.skills.map(t=><span key={t}>{t}</span>)}</div>
            <div className="rv-actions">
              {hasScan(c)&&<a href={c.pdf} download><Download/>Original</a>}
              {c.credentialId&&<button onClick={()=>copy(c.credentialId!,"ID")}>{copied==="ID"?<Check/>:<Copy/>}{c.credentialId}</button>}
              <button onClick={()=>copy(location.origin+"/?credential="+c.id+"#certificates","link")}>{copied==="link"?<Check/>:<Copy/>}Copy link</button>
            </div>
          </div>
        </motion.div>
        {!!links.length&&<div className="rv-related"><small>Projects using these skills</small>
          {links.map(({project,skills})=><a key={project.slug} href="#projects" onClick={()=>go(project.slug)}>{nameOf(project)} <span>{skills.join(" · ")}</span><ArrowUpRight/></a>)}
        </div>}
        <dialog className="rv-view" aria-label="Certificate preview" ref={dialog} data-lenis-prevent>
          <header><strong>{c.title}</strong><button aria-label="Zoom out" disabled={zoom<=1} onClick={()=>scale(zoom-.5)}><Minus/></button>
            <button onClick={()=>scale(1)}>{zoom*100}%</button><button aria-label="Zoom in" disabled={zoom>=3} onClick={()=>scale(zoom+.5)}><Plus/></button>
            <button aria-label="Close certificate" onClick={()=>dialog.current?.close()}><X/></button></header>
          <div className="rv-pan"><div style={{width:zoom*100+"%"}}>{hasScan(c)&&<Scan c={c}/>}</div></div>
        </dialog>
      </div>
    </div>}
  </section>
}

export function WorkOrbit({go}:Go){
  const [i,set]=useState(0);
  const work=[Projects[4],Projects[0],Projects[2]];
  const p=work[i];
  return <Depth className="rv rv-orbit">
    <small>Featured builds · 0{i+1} / 03</small>
    <motion.a key={p.slug} {...enter} href="#projects" onClick={()=>go(p.slug)}>
      <Image src={p.image} width={480} height={290} alt="" sizes="(max-width:950px) 85vw, 32vw"/>
      {nameOf(p)} <ArrowUpRight/>
    </motion.a>
    <div className="rv-actions">{work.map((x,j)=><button key={x.slug} aria-pressed={j===i} onClick={()=>set(j)}>{["Unity","Web","3D"][j]}</button>)}</div>
  </Depth>
}
