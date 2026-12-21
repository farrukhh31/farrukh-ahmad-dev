"use client";
import { Gamepad2 } from "lucide-react";
import { useState } from "react";
import dynamic from "next/dynamic";
import { createPortal } from "react-dom";
import { demos, type Kind } from "./rules";
const Arcade=dynamic(()=>import("./Arcade"),{ssr:false,loading:()=> <span role="status">Loading arcade…</span>});
export default function PlayDemo({slug,onOpen}:{slug:string;onOpen?:()=>void}){
  const [open,set]=useState(false);
  const index=demos.findIndex(d=>d.slug===slug);
  if(index<0)return null;
  return <>
    <button className="rd-launch" aria-haspopup="dialog" aria-label={"Play "+demos[index].title+" mini demo"}
      onClick={()=>{onOpen?.();set(true)}}><Gamepad2 size={17}/> Play mini demo</button>
    {open&&createPortal(<Arcade key={slug} initial={index as Kind} close={()=>set(false)}/>,document.body)}
  </>;
}
