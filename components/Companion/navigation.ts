import { Projects } from "@/components/Projects/Projects-s";
import { useSelection } from "@/components/game/panels/selection";
import { usePort } from "@/lib/game/port";
import { isZoneId,travelToZone } from "@/lib/game/travel";
import { ZONE_TO_SECTION } from "@/components/chat/chatUtils";
import type {Destination} from "./guide";
export function navigate({zone,slug}:Destination){
  if(!isZoneId(zone)||slug&&!Projects.some(p=>p.slug===slug))return false;
  if(location.pathname==="/play"){
    if(usePort.getState().trip||document.querySelector('[aria-label="Start the game"]'))return false;
    if(slug)useSelection.setState({project:slug});
    travelToZone(zone);
  }else{
    const id=zone==="plaza"?"home":zone==="resume"||zone==="hire"?"Recruiter":ZONE_TO_SECTION[zone];
    if(!id)return false;
    const section=document.getElementById(id);
    if(!section){
      if(location.pathname!=="/tour")return false;
      location.assign("/"+(slug?"?project="+encodeURIComponent(slug):"")+"#"+id);
    }else if(slug)window.dispatchEvent(new CustomEvent("redshift-project",{detail:slug}));
    else section.scrollIntoView({block:"start",behavior:matchMedia("(prefers-reduced-motion:reduce)").matches?"instant":"smooth"});
  }
  window.dispatchEvent(new Event("orbit-close"));
  return true;
}
