"use client";

import { useEffect, useRef, useState, type RefObject } from "react";
import { ArrowUp, ArrowUpRight, Check, ChevronDown, ChevronUp, Compass, Copy,
  Gamepad2, Link2, Magnet, PanelLeft, Star, X } from "lucide-react";
import { socialLinks } from "@/components/SocialSidebar/Sociallinks";
import { useMediaQuery } from "@/hooks/useMediaQuery";
import { Projects } from "@/components/Projects/Projects-s";
import { useShelf } from "@/components/game/panels/shelf";
import ModeLink from "@/components/PlayCTA/ModeLink";
import { idFor } from "./details";
import { pageFraction, magnetOffset } from "./navigation";
import "./instruments.css";

function MagnetRing({enabled}:{enabled:boolean}) {
  const ring = useRef<HTMLDivElement>(null);
  useEffect(()=>{
    if (!enabled || !ring.current) return;
    const dot = ring.current;
    let frame=0, current:HTMLElement|null=null;
    function release(){
      current?.style.removeProperty("translate");
      current=null;
    }
    function hide(){
      cancelAnimationFrame(frame);
      release();
      dot.style.opacity="0";
    }
    function move(e:PointerEvent){
      const node=e.target;
      if(e.pointerType!=="mouse" || !(node instanceof Element) ||
        !node.closest(".folio") || node.closest("dialog,input,textarea,select,canvas,.nv-track,[contenteditable]")) {
        hide(); return;
      }
      cancelAnimationFrame(frame);
      frame=requestAnimationFrame(()=>{
        const target=node.closest<HTMLElement>(".nv-social a,.nv-social button,.fx-nav .folio-icons :is(a,button),.folio-actions :is(a,button),.folio-pilot button,.rv-actions button,.nv-scroll :is(a,button)");
        if(target!==current) release();
        current=target;
        const {clientX:x,clientY:y}=e;
        let dx=0,dy=0;
        if(target){
          const b=target.getBoundingClientRect();
          dx=magnetOffset(x-b.left-b.width/2);
          dy=magnetOffset(y-b.top-b.height/2);
          target.style.translate=dx+"px "+dy+"px";
        }
        dot.dataset.snap=String(!!node.closest("a,button,summary"));
        dot.style.transform="translate3d("+(x-dx)+"px,"+(y-dy)+"px,0)";
        dot.style.opacity="1";
      });
    }
    window.addEventListener("pointermove",move,{passive:true});
    window.addEventListener("blur",hide);
    window.addEventListener("scroll",hide,{passive:true});
    document.documentElement.addEventListener("pointerleave",hide);
    return ()=>{
      hide();
      window.removeEventListener("pointermove",move);
      window.removeEventListener("blur",hide);
      window.removeEventListener("scroll",hide);
      document.documentElement.removeEventListener("pointerleave",hide);
    };
  },[enabled]);
  return <div ref={ring} className="nv-ring" aria-hidden="true"/>;
}

function ScrollRail({active,sections}:{active:string;sections:string[]}){
  const rail=useRef<HTMLInputElement>(null);
  const label=useRef<HTMLSpanElement>(null);
  const index=Math.max(0,sections.findIndex(s=>idFor(s)===active));
  useEffect(()=>{
    const input=rail.current!, percent=label.current!;
    let frame=0;
    function sync(){
      frame=0;
      const value=pageFraction(window.scrollY,document.documentElement.scrollHeight,innerHeight);
      const text=Math.round(value*100)+"%";
      input.value=String(Math.round(value*1000));
      input.style.setProperty("--read",100*value+"%");
      input.setAttribute("aria-valuetext",text);
      percent.textContent=text;
    }
    const queue=()=>{if(!frame) frame=requestAnimationFrame(sync)};
    const observer=new ResizeObserver(queue);
    observer.observe(document.body);
    sync();
    window.addEventListener("scroll",queue,{passive:true});
    window.addEventListener("resize",queue);
    return ()=>{
      observer.disconnect();cancelAnimationFrame(frame);
      window.removeEventListener("scroll",queue);
      window.removeEventListener("resize",queue);
    };
  },[]);
  return <aside className="nv-scroll" aria-label="Reading progress">
    <span ref={label} aria-hidden="true">0%</span>
    {index>0?<a href={"#"+idFor(sections[index-1])} aria-label={"Previous · "+sections[index-1]}><ChevronUp/></a>:<span className="nv-spacer"/>}
    <input className="nv-track" ref={rail} type="range" aria-label="Scroll through portfolio"
      min={0} max={1000} defaultValue={0} aria-orientation="vertical"
      onInput={e=>window.scrollTo({top:(document.documentElement.scrollHeight-innerHeight)*e.currentTarget.valueAsNumber/1000,behavior:"instant"})}/>
    {index<sections.length-1?<a href={"#"+idFor(sections[index+1])} aria-label={"Next · "+sections[index+1]}><ChevronDown/></a>:<span className="nv-spacer"/>}
    <a href="#home" aria-label="Back to top"><ArrowUp/></a>
  </aside>
}

const preference="redshift.navigation.v1";
type Props={
  active:string; sections:string[]; email:string;
  panel:RefObject<HTMLDialogElement|null>; go:(slug:string)=>void;
};
export default function Instruments({active,sections,email,panel,go}:Props){
  const [prefs,setPrefs]=useState({magnet:true,rails:true});
  const [ready,setReady]=useState(false);
  const [feedback,setFeedback]=useState("");
  const timer=useRef(0);
  const fine=useMediaQuery("(hover:hover) and (pointer:fine) and (prefers-reduced-motion:no-preference)");
  const saved=useShelf(s=>s.saved);
  const pins=Projects.filter(p=>ready && saved.includes(p.slug));
  useEffect(()=>{
    const frame=requestAnimationFrame(()=>{
      try{
        const p=JSON.parse(localStorage.getItem(preference)??"{}");
        setPrefs({magnet:p.magnet!==false,rails:p.rails!==false});
      } catch {}
      setReady(true);
    });
    return ()=>{cancelAnimationFrame(frame);clearTimeout(timer.current)};
  },[]);
  function toggle(key:keyof typeof prefs){
    const next={...prefs,[key]:!prefs[key]};
    setPrefs(next);
    try{localStorage.setItem(preference,JSON.stringify(next))}catch{}
  }
  async function copy(text:string){
    try{
      await navigator.clipboard.writeText(text);
      setFeedback(text);clearTimeout(timer.current);
      timer.current=window.setTimeout(()=>setFeedback(""),1800);
    }catch{window.prompt("Copy this text",text)}
  }
  function close(){panel.current?.close()}
  const social=<div className="nv-social">
    {socialLinks.map(({name,href,icon:Icon})=><a key={name} aria-label={name}
      href={name==="Email"?"mailto:"+email:href}
      target={name==="Email"?undefined:"_blank"} rel="noreferrer"><Icon/></a>)}
    <button aria-label={feedback===email?"Email copied":"Copy email"} onClick={()=>copy(email)}>
      {feedback===email?<Check/>:<Copy/>}
    </button>
  </div>;
  return <>
    <MagnetRing enabled={ready && fine && prefs.magnet}/>
    {prefs.rails && <>
      <aside className="nv-dock" aria-label="Social links">{social}</aside>
      <ScrollRail active={active} sections={sections}/>
    </>}
    <dialog id="nv-tools" ref={panel} className="nv-tools" aria-label="Quick actions" data-lenis-prevent>
      <header><strong>Quick actions</strong><button aria-label="Close quick actions" onClick={close}><X/></button></header>
      <small>Explore · {sections.find(s=>idFor(s)===active)}</small>
      <section className="nv-options">
        <ModeLink href="/play" onClick={close}><Gamepad2/>Play Redshift</ModeLink>
        <ModeLink href="/tour" onClick={close}><Compass/>Guided tour</ModeLink>
        <button onClick={()=>copy(location.origin+"/#"+active)}>
          {feedback && feedback!==email?<Check/>:<Link2/>}{feedback && feedback!==email?"Link copied":"Copy section link"}
        </button>
        <a href="#contact" onClick={close}>Contact me <ArrowUpRight/></a>
      </section>
      <small>Saved projects · {pins.length}</small>
      <section className="nv-saved">
        {pins.map(p=><a href="#projects" key={p.slug} onClick={()=>{close();go(p.slug)}}><Star/>{p.title.split(" - ")[0]}<ArrowUpRight/></a>)}
        {!pins.length && <a href="#projects" onClick={close}><Star/>Save projects to revisit them here <ArrowUpRight/></a>}
      </section>
      <small>Connect</small>
      {social}
      <small>Display</small>
      <section className="nv-options">
        <button aria-pressed={prefs.magnet&&fine} disabled={!fine} onClick={()=>toggle("magnet")}>
          <Magnet/>Magnetic cursor <b>{fine&&prefs.magnet?"On":"Off"}</b>
        </button>
        <button aria-pressed={prefs.rails} onClick={()=>toggle("rails")}><PanelLeft/>Sidebars <b>{prefs.rails?"On":"Off"}</b></button>
      </section>
      <p>{fine?"Use Ctrl / ⌘ + K to search the portfolio.":"Cursor effects require a mouse and motion enabled."} Sidebars appear on wide screens.</p>
    </dialog>
  </>;
}
