"use client";
import { useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import { AdditiveBlending, BufferAttribute, BufferGeometry, Color, Points } from "three";
import { motion } from "@/lib/game/atmosphere";
import { flight } from "@/lib/game/flight";
import { playerState } from "@/lib/game/input";

// One fixed pool for both feet. Dropped sparks remain in world space.
export default function IonDust({ambient=false}:{ambient?:boolean}) {
  const ref=useRef<Points>(null);
  const initial=useMemo(()=>{
    const n=ambient?650:144;
    const pos=new BufferAttribute(new Float32Array(n*3),3);
    const rgb=new BufferAttribute(new Float32Array(n*3),3);
    const geometry=new BufferGeometry().setAttribute("position",pos).setAttribute("color",rgb);
    const particles=Array.from({length:n},(_,i)=>({
      x:Math.sin(i*18.2)*154,y:(i*9.147)%35,z:Math.cos(i*2.17)*154,
      vx:0,vy:0,vz:0,life:0,tint:new Color(i%3?"#7beaff":"#ffb67d")
    }));
    return {pos,rgb,geometry,particles,cursor:0,budget:0};
  },[ambient]);
  const active=useRef(initial);
  useFrame(({clock},delta)=>{
    const pool=active.current;
    if(!ref.current)return;
    ref.current.visible=!motion.reduced;
    if(motion.reduced)return;
    const dt=Math.min(delta,.06), t=clock.elapsedTime;
    const {heading,speed,surge,x,z}=playerState;
    if(!ambient && speed>1.5){
      pool.budget+=dt*Math.min(115,23+speed*3);
      while(pool.budget>=1){
        pool.budget--;
        const c=Math.cos(heading),s=Math.sin(heading);
        for(const side of [-1,1]){
          const a=pool.particles[pool.cursor++%pool.particles.length];
          a.x=x+.21*c*side-.22*s;
          a.z=z-.21*s*side-.22*c;
          a.y=flight.height+.42;
          a.vx=-s*3+(Math.random()-.5)*2;
          a.vz=-c*3+(Math.random()-.5)*2;
          a.vy=Math.random()*1.6-.4;
          a.life=.24+Math.random()*.35;
          a.tint.set(surge||speed>30?"#ff9d49":side>0?"#66eaff":"#bcffff");
        }
      }
    }
    pool.particles.forEach((a,i)=>{
      let brightness;
      if(ambient){
        pool.pos.setXYZ(i,a.x+Math.sin(t*.18+i)*1.5,a.y+Math.sin(t*.4+i),a.z);
        brightness=.55+.43*Math.sin(t*1.3+i);
      }else{
        a.life-=dt;
        if(a.life<=0){pool.rgb.setXYZ(i,0,0,0);return;}
        a.vy-=dt*4;
        a.x+=a.vx*dt;a.y+=a.vy*dt;a.z+=a.vz*dt;
        pool.pos.setXYZ(i,a.x,a.y,a.z);
        brightness=Math.min(1,a.life*3);
      }
      pool.rgb.setXYZ(i,a.tint.r*brightness,a.tint.g*brightness,a.tint.b*brightness);
    });
    pool.rgb.needsUpdate=pool.pos.needsUpdate=true;
  });
  return <points ref={ref} geometry={initial.geometry} frustumCulled={false}>
    <pointsMaterial vertexColors transparent depthWrite={false} blending={AdditiveBlending} size={ambient?.17:.088} toneMapped={false}/>
  </points>;
}
