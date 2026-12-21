export function pageFraction(y:number,height:number,viewport:number){
  return height<=viewport?0:Math.max(0,Math.min(1,y/(height-viewport)));
}
export function magnetOffset(distance:number){
  return Math.max(-4,Math.min(4,distance*.19));
}
