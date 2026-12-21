import {it,expect} from "vitest"
import {BoxGeometry, Mesh,MeshStandardMaterial,Vector3} from "three"
import {sampleModel,advance,burst} from "@/lib/game/scatter"

function sample(){
 const cube=new Mesh(new BoxGeometry(),new MeshStandardMaterial({color:"red"}))
 cube.position.set(2,3,4)
 return sampleModel(cube,120,()=>.5)!
}
it("samples transformed faces and material colors",()=>{
 const {home,colors}=sample()
 for(let i=0;i<home.length;i+=3){
 expect(Math.max(Math.abs(home[i]-2),Math.abs(home[i+1]-3),Math.abs(home[i+2]-4))).toBeCloseTo(.5)
 expect(colors[i]).toBeGreaterThan(colors[i+1])
 }
})
it("applies a stronger brush on press",()=>{
 const field=sample(),hard=sample()
 const ray={origin:new Vector3(2,3,10),direction:new Vector3(0,0,-1)}
 advance(field,.03,ray,false,false)
 advance(hard,.03,ray,true,false)
 expect(field.positions[0]).not.toEqual(field.home[0])
 expect(Math.abs(hard.velocities[0])).toBeGreaterThan(Math.abs(field.velocities[0]))
})
it("reassembles after a burst, including slow frames",()=>{
 const field=sample()
 burst(field,8)
 advance(field,.12,null,false,false)
 expect(field.positions).not.toEqual(field.home)
 for(let i=0;i<20;i++)advance(field,.05,null,false,true)
 for(let i=0;i<field.home.length;i++)expect(field.positions[i]).toBeCloseTo(field.home[i],2)
})
