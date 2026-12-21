import { Projects, type Project } from "@/components/Projects/Projects-s";
import { ZONES,ZONE_BY_ID,type ZoneId } from "@/lib/game/zones";

const clean=(s:string)=>s.normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/[^a-z0-9\u0600-\u06ff]+/g," ").trim();
const title=(p:Project)=>p.title.split(" - ")[0];
const names:Record<string,string[]>={
  "vr-pit-stop-game":["pit stop","pitstop","وی آر"],
  "coin-drift":["coindrift","کوائن ڈرفٹ"],
  "mask-jam-stealth-game":["maskjam","ماسک جیم"],
  "waypoint-project-management":["way point","وے پوائنٹ"],
  "lumiere-ecommerce":["lumier","lumiere","لومئیر"],
  "emotion-aware-ai-containment-lab":["containment lab","ai lab"],
  "ragdoll-fighting-game":["ragdoll"],
};
export function projectNamed(text:string){
  const line=" "+clean(text)+" ";
  return Projects.find(p=>[title(p),...(names[p.slug]??[])].some(n=>line.includes(" "+clean(n)+" ")));
}
const routes:Record<ZoneId,string[]>={
  plaza:["home","start","launchpad","لانچ پیڈ"],about:["about","bio","profile","تعارف"],
  skills:["skills","tech stack","technologies","مہارت","مہارتیں"],projects:["projects","games","project gallery","پروجیکٹس"],
  quest:["experience","internships","education","تجربہ"],trophy:["certificates","certifications","awards","سرٹیفکیٹس"],
  resume:["resume","cv","سی وی"],cinema:["videos","cinema","promo"],oracle:["chat","oracle"],
  hire:["hire","hiring"],comms:["contact","email","contact info","رابطہ"]
};
export type Destination={zone:ZoneId;slug?:string};
export function command(text:string):Destination|null{
  const m=clean(text).match(/^(?:please )?(?:go to|take me to|navigate to|open|fly to|bring me to|visit|لے چلو|کھولو) (?:the |his |farrukh s )?(.+?)(?: section| panel| page| please)?$/);
  const dest=m?.[1]??clean(text).match(/^(.+?) (?:پر لے چلو|کھولو)$/)?.[1];
  if(!dest)return null;
  const p=projectNamed(dest);
  if(p)return {zone:"projects",slug:p.slug};
  const zone=ZONES.find(z=>[z.name,z.id,z.section,...routes[z.id]].some(n=>clean(n)===dest));
  return zone?{zone:zone.id}:null;
}
const itinerary:ZoneId[]=["projects","skills","quest","trophy","about","resume","comms"];
export function suggest(opened:Partial<Record<ZoneId,boolean>>,here:ZoneId|null){
  return itinerary.find(z=>!opened[z]&&z!==here)??(here==="comms"?"projects":"comms");
}
export function projectAnswer(text:string,current:string,history:string[]){
  const q=clean(text);
  const named=projectNamed(q);
  const follow=/\b(how was it built|how did he build it|what tools did he use|its|this project|that project|this game|more detail|tell me more|what stack|which tools|how does it work|source code|tech stack)\b/.test(q);
  if(!named&&!follow)return;
  const previous=[...history].reverse().map(projectNamed).find(Boolean);
  const selected=Projects.find(p=>p.slug===current);
  const p=named??(/this project|this game/.test(q)?selected??previous:previous??selected);
  if(!p)return;
  const tech=p.technologies.join(" · ");
  const description=/\b(stack|tools|technologies|languages)\b/.test(q)?tech:
    /\b(how|architecture|technical|implementation|built|more)\b/.test(q)?[p.highlight||p.description,tech].join("\n\n"):
    [p.description,p.highlight,tech].filter(Boolean).join("\n\n");
  const links=[p.github&&"[Source code]("+p.github+")",p.demo&&"[Live demo]("+p.demo+")"].filter(Boolean).join(" · ");
  return {title:title(p),slug:p.slug,content:["**"+title(p)+"**",description,links].filter(Boolean).join("\n\n")};
}


export function shortlist(text:string){
  const q=clean(text);
  if(!/\b(recommend|which|best|suggest|shortlist|show me|find)\b/.test(q))return [];
  if(!/\b(projects?|work|games?|examples?|demos?)\b/.test(q))return [];
  const tech=Array.from(new Set(Projects.flatMap(p=>p.technologies)))
    .filter(t=>clean(t).length>1&&(" "+q+" ").includes(" "+clean(t)+" "));
  const category=/\b(games?|gaming|xr)\b/.test(q)?"gamedev":/\b(web|frontend|full stack)\b/.test(q)?"webdev":"";
  if(!tech.length&&!category)return [];
  return Projects.filter(p=>(!category||p.category===category)&&tech.every(t=>p.technologies.includes(t))).slice(0,3);
}

export function orientation(text:string,here:ZoneId|null,opened:Partial<Record<ZoneId,boolean>>){
  if(!/^(where am i|what is here|where (should i go )?next|what s next|guide me|what can i do here)$/.test(clean(text)))return;
  const next=suggest(opened,here);
  const intro=here?ZONE_BY_ID[here].name+" · "+ZONE_BY_ID[here].description:"You’re between stations. Glide with WASD or fly directly to the next stop.";
  const zone=ZONE_BY_ID[next];
  return {next,name:zone.name,content:intro+"\n\n**Suggested stop · "+zone.name+"**\n"+zone.description};
}
