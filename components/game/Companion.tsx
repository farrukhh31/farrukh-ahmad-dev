"use client";
import {useRef} from "react";
import {useFrame} from "@react-three/fiber";
import {Group,Vector3} from "three";
import {playerState as player} from "@/lib/game/input";
import {flight} from "@/lib/game/flight";
import {useGame} from "@/lib/game/store";
import {usePort} from "@/lib/game/port";
import {ZONE_BY_ID} from "@/lib/game/zones";
import {useCompanion} from "@/components/Companion/state";

export default function Companion({still}:{still:boolean}){
  const root=useRef<Group>(null), head=useRef<Group>(null),arrow=useRef<Group>(null);
  const goal=useRef(new Vector3());
  const visible=useCompanion(s=>s.visible);
  const voice=useCompanion(s=>s.voice);
  const active=useCompanion(s=>s.active);
  const color=voice==="listening"?"#ff834a":voice==="thinking"?"#ffd364":voice==="speaking"?"#81ffba":"#78eaff";
  useFrame(({clock,camera},dt)=>{
    const g=root.current;
    if(!g||!arrow.current||!head.current)return;
    const port=usePort.getState(),game=useGame.getState();
    g.visible=!port.photo&&port.gate<0&&!game.openPanel&&!game.settingsOpen&&!game.helpOpen;
    if(!g.visible)return;
    const t=still?0:clock.elapsedTime,yaw=player.camYaw;
    const distance=active?1.15:1.52;
    const target=goal.current.set(player.x+Math.cos(yaw)*distance,flight.height+2.14+.075*Math.sin(t*2.8),player.z-Math.sin(yaw)*distance);
    if(still||g.position.distanceToSquared(target)>36)g.position.copy(target);
    else g.position.lerp(target,1-Math.exp(-Math.min(dt,.1)*(port.trip?26:11)));
    head.current.quaternion.copy(camera.quaternion);
    head.current.rotation.z+=.04*Math.sin(t*1.9);
    const dest=port.trip?.id??port.target;
    arrow.current.visible=!!dest;
    if(dest){
      const [x,,z]=ZONE_BY_ID[dest].position;
      arrow.current.rotation.y=Math.atan2(x-g.position.x,z-g.position.z);
    }
  });
  if(!visible)return null;
  return <group ref={root}>
    <group ref={head} onClick={e=>{
      if(e.delta>5||usePort.getState().trip)return;
      e.stopPropagation();window.dispatchEvent(new CustomEvent("redshift-ask"));
    }}>
      <mesh scale={[1.26,.94,1]}><sphereGeometry args={[.28,20,14]}/><meshStandardMaterial color="#ffdbc1" metalness={.45} roughness={.32}/></mesh>
      <mesh position-z={.15} scale={[1.32,.83,.81]}><sphereGeometry args={[.225,18,12]}/><meshStandardMaterial color="#0a172e"/></mesh>
      <mesh position-z={.33}><torusGeometry args={[.086,.015,8,26]}/><meshBasicMaterial color={color} toneMapped={false}/></mesh>
      <mesh position-z={.337}><circleGeometry args={[active?.055:.032,18]}/><meshBasicMaterial color="white"/></mesh>
      {[-1,1].map(x=><group key={x} position={[x*.37,.02,0]} rotation-z={x*-.22}>
        <mesh><cylinderGeometry args={[.098,.075,.23,10]}/><meshStandardMaterial color="#ff7336"/></mesh>
        <mesh position-y={-.11}><cylinderGeometry args={[.082,.065,.05,10]}/><meshBasicMaterial color={color}/></mesh>
        <mesh position-y={-.21} rotation-x={Math.PI}><coneGeometry args={[.056,.16,10]}/><meshBasicMaterial color={color} transparent opacity={.65}/></mesh>
      </group>)}
      <mesh position-y={.26} rotation-x={Math.PI/2}><torusGeometry args={[.165,.018,6,24]}/><meshBasicMaterial color="#ff873d"/></mesh>
    </group>
    <group ref={arrow} visible={false} position-y={.43}>
      <mesh rotation-x={Math.PI/2}><coneGeometry args={[.12,.38,4]}/><meshBasicMaterial color="#ffb157"/></mesh>
    </group>
  </group>
}
