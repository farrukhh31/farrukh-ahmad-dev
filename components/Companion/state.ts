import {create} from "zustand";
export const useCompanion=create(()=>({
  visible:true,active:false,voice:"idle",project:""
}));
export function askProject(slug:string){
  useCompanion.setState({project:slug});
  window.dispatchEvent(new CustomEvent("redshift-ask",{detail:slug}));
}
