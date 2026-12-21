export const demos = [
  {slug:"mask-jam-stealth-game",title:"Mask Jam",limit:24,goal:7,
   help:"Take one step during each bright sound wave. Reach the mask in seven steps. Three noisy steps alert the guard."},
  {slug:"coin-drift",title:"Coin Drift",limit:21,goal:10,
   help:"Steer into gold coins and dodge red barriers. Collect ten coins before time runs out. Three collisions end the run."},
  {slug:"vr-pit-stop-game",title:"VR Pit Stop",limit:18,goal:11,
   help:"Tap the lit bolts in order, swap the wheel at the hub, then tighten the new wheel. Beat the clock."}
] as const;
export const playable=(slug:string)=>demos.some(d=>d.slug===slug);
export type Kind=0|1|2;
export type Phase="ready"|"running"|"paused"|"won"|"lost";
export type Run={kind:Kind;phase:Phase;elapsed:number;score:number;errors:number;lane:number;last:number;message:string};
export function fresh(kind:Kind):Run{
  return {kind,phase:"ready",elapsed:0,score:0,errors:0,lane:1,last:-1,message:""};
}
export const bolts=[1,3,5,2,4,0,1,3,5,2,4];
export const beat=2.4;
export function covered(t:number){const f=t%beat;return f>=.85&&f<1.98}
export const lanes=[1,0,1,2,2,1,0,1,0,0,1,2,1,2,1,0,1,2,1,0];
export const barrier=(i:number)=>(lanes[i]+(i%2?1:2))%3;
function finish(s:Run):Run{
  const d=demos[s.kind];
  if(s.score>=d.goal)return {...s,phase:"won"};
  if(s.elapsed>=d.limit||s.errors>=3)return {...s,phase:"lost"};
  return s;
}
export function tick(run:Run,seconds:number):Run{
  if(run.phase!=="running")return run;
  const s={...run,elapsed:Math.min(demos[run.kind].limit,run.elapsed+Math.max(0,seconds))};
  if(s.kind===1){
    while(s.last+1<lanes.length && s.elapsed>=s.last+3){
      const i=++s.last;
      if(s.lane===lanes[i]){s.score++;s.message="Coin collected"}
      else if(s.lane===barrier(i)){s.errors++;s.message="Barrier hit"}
      else s.message="Missed coin";
      if(s.errors>=3||s.score>=10)break;
    }
  }
  return finish(s);
}
export function act(run:Run,key:number):Run{
  if(run.phase!=="running")return run;
  const s={...run};
  if(s.kind===0){
    const window=Math.floor(s.elapsed/beat);
    if(s.last===window)return run;
    s.last=window;
    if(covered(s.elapsed)){s.score++;s.message="Silent step"}
    else{s.errors++;s.message="Heard!"}
  }else if(s.kind===1){
    s.lane=Math.max(0,Math.min(2,s.lane+Math.sign(key)));
  }else if(key===bolts[s.score]){
    s.score++;
    s.message=s.score===5?"Swap the wheel":s.score===6?"New wheel fitted":s.score<5?"Released":"Tightened";
  }else{
    s.elapsed=Math.min(18,s.elapsed+.5);s.message="Wrong bolt · +0.5s";
  }
  return finish(s);
}
