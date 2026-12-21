"use client";
import { useEffect,useEffectEvent,useRef,useState,type KeyboardEvent } from "react";
import { ArrowLeft,ArrowRight,Pause,Play,RotateCcw,Volume2,VolumeX,X } from "lucide-react";
import { demos,act,bolts,covered,fresh,tick,beat,type Kind,type Run } from "./rules";
import { Vault,Road,Wheel } from "./Stages";
import "./arcade.css";

const recordKey=(k:Kind)=>"redshift.arcade.v1."+k;
function bestTime(k:Kind){
  try{return Number(localStorage.getItem(recordKey(k)))||0}catch{return 0}
}
export default function Arcade({initial,close}:{initial:Kind;close:()=>void}){
  const modal=useRef<HTMLDialogElement>(null);
  const [s,render]=useState(()=>fresh(initial));
  const state=useRef(s);
  const [best,setBest]=useState(()=>bestTime(initial));
  const [audio,mute]=useState(false);
  const speaker=useRef<AudioContext|null>(null);
  const last=useRef(0);
  const d=demos[s.kind],running=s.phase==="running",paused=s.phase==="paused";
  function tone(hz:number,duration=.1){
    const ctx=speaker.current;
    if(!ctx||ctx.state!=="running")return;
    const o=ctx.createOscillator(),g=ctx.createGain();
    o.frequency.value=hz;o.type="sine";o.connect(g);g.connect(ctx.destination);
    g.gain.setValueAtTime(.055,ctx.currentTime);
    g.gain.exponentialRampToValueAtTime(.0001,ctx.currentTime+duration);
    o.start();o.stop(ctx.currentTime+duration);
  }
  function update(next:Run){
    const old=state.current;
    if(old===next)return;
    if(next.phase==="won"&&old.phase!=="won"){
      const t=bestTime(next.kind);
      if(!t||t>next.elapsed){
        try{localStorage.setItem(recordKey(next.kind),String(next.elapsed))}catch{}
        setBest(next.elapsed);
      }
    }
    if(next.phase==="won")tone(990,.48);
    else if(next.errors>old.errors||next.message.startsWith("Wrong")&&next.elapsed-old.elapsed>=.5)tone(120,.23);
    else if(next.score>old.score)tone(600+next.score*30);
    else if(next.kind===0&&!covered(old.elapsed)&&covered(next.elapsed))tone(330,.65);
    state.current=next;render(next);
  }
  function advance(){
    const now=performance.now();
    update(tick(state.current,(now-last.current)/1000));
    last.current=now;
  }
  const frame=useEffectEvent(advance);
  function press(n:number){
    if(state.current.phase!=="running")return;
    advance();update(act(state.current,n));
  }
  function start(resume=false){
    last.current=performance.now();
    update({...(resume?state.current:fresh(s.kind)),phase:"running"});
    modal.current?.focus({preventScroll:true});
  }
  function pause(){
    if(state.current.phase==="running")update({...state.current,phase:"paused"});
  }
  useEffect(()=>{
    const dialog=modal.current!;
    dialog.showModal();
    const blur=()=>{if(state.current.phase==="running"){
      state.current={...state.current,phase:"paused"};render(state.current);
    }};
    window.addEventListener("blur",blur);
    document.addEventListener("visibilitychange",blur);
    return ()=>{
      window.removeEventListener("blur",blur);
      document.removeEventListener("visibilitychange",blur);
      void speaker.current?.close();
      dialog.close();
    };
  },[]);
  useEffect(()=>{
    if(!running)return;
    const id=window.setInterval(()=>frame(),1000/30);
    return ()=>clearInterval(id);
  },[running]);
  function keys(e:KeyboardEvent){
    e.stopPropagation();
    if(!running||e.ctrlKey||e.altKey||e.metaKey)return;
    if(e.key===" "&&e.target instanceof HTMLButtonElement)return;
    const k=e.key.toLowerCase();
    if(k==="p")pause();
    else if(s.kind===0&&k===" "){e.preventDefault();if(!e.repeat)press(0)}
    else if(s.kind===1&&["arrowleft","arrowright","a","d"].includes(k)){
      e.preventDefault();if(!e.repeat)press(k==="a"||k==="arrowleft"?-1:1);
    }else if(s.kind===2&&/^[0-5]$/.test(k)&&!e.repeat)press(Number(k));
  }
  const used=s.last===Math.floor(s.elapsed/beat);
  const hint=s.kind===0?(used?"Next wave soon":covered(s.elapsed)?"Step now":"Wait for cover"):
    s.kind===1?"Lane "+(s.lane+1):bolts[s.score]?(s.score<5?"Release ":"Tighten ")+"#"+bolts[s.score]:"Swap · 0";
  return <dialog className="rd-room" ref={modal} aria-label="Redshift mini arcade" data-lenis-prevent
    onKeyDown={keys} onKeyUp={e=>e.stopPropagation()} onClick={e=>e.stopPropagation()}
    onCancel={e=>{e.preventDefault();close()}}>
    <header><strong><i/> REDSHIFT <b>/ ARCADE</b></strong>
      <button aria-label="Sound" aria-pressed={audio} onClick={()=>{
        if(speaker.current){void speaker.current.close();speaker.current=null;mute(false)}
        else if(window.AudioContext){speaker.current=new AudioContext();void speaker.current.resume();mute(true);tone(660)}
      }}>{audio?<Volume2/>:<VolumeX/>}</button>
      <button onClick={close} aria-label="Close arcade"><X/></button>
    </header>
    <div className="rd-tabs">{demos.map((game,i)=><button key={game.slug} aria-pressed={i===s.kind}
      onClick={()=>{if(s.kind!==i){update(fresh(i as Kind));setBest(bestTime(i as Kind))}}}>{game.title}</button>)}</div>
    <div className="rd-meters">
      <span>Time <b>{(d.limit-s.elapsed).toFixed(1)}s</b></span>
      <span>{["Steps","Coins","Tasks"][s.kind]} <b>{s.score}/{d.goal}</b></span>
      <span>Best <b>{best?best.toFixed(2)+"s":"—"}</b></span>
    </div>
    <div className="rd-field">
      {s.kind===0?<Vault run={s}/>:s.kind===1?<Road run={s}/>:<Wheel run={s} press={press}/>}
      {!running&&<div className="rd-cover">
        <small>Mini demo · {d.title}</small>
        <h2>{paused?"Paused":s.phase==="ready"?["Steal the mask","Collect 10 coins","Change the wheel"][s.kind]:
          s.phase==="won"?"Cleared in "+s.elapsed.toFixed(2)+"s":s.errors>=3?(s.kind===0?"Guard alerted":"Three collisions"):"Time’s up"}</h2>
        <button className="rd-go" onClick={()=>start(paused)}><Play/>{paused?"Resume":s.phase==="ready"?"Start challenge":"Play again"}</button>
      </div>}
    </div>
    <div className="rd-status">
      <strong>{running?hint:s.phase==="won"?"Complete":d.title}</strong>
      <span role="status">{s.message}</span>
      {s.kind!==2&&<span aria-label={3-s.errors+" lives remaining"}>{"◆".repeat(3-s.errors)}{"◇".repeat(s.errors)}</span>}
    </div>
    <p>{d.help}</p>
    <div className="rd-buttons">
      {s.kind===0?<button className="rd-go" disabled={!running||used} onClick={()=>press(0)}>Step · Space</button>:
       s.kind===1?<><button disabled={!running} onClick={()=>press(-1)}><ArrowLeft/> Left</button><button disabled={!running} onClick={()=>press(1)}>Right <ArrowRight/></button></>:
       <span>Bolts 1–5 · Hub 0</span>}
      <button title="Restart" aria-label="Restart" onClick={()=>start()}><RotateCcw/></button>
      <button aria-label={paused?"Resume":"Pause"} disabled={!running&&!paused} onClick={()=>paused?start(true):pause()}>{paused?<Play/>:<Pause/>}</button>
    </div>
  </dialog>
}
