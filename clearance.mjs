import assert from 'node:assert/strict'
import {cars,courses,Race} from './sim.js'
import * as T from 'three'
const ctx=new Proxy({},{get:(_,key)=>()=>ctx})
globalThis.document={createElement:()=>({getContext:()=>ctx})}
const {group}=await import('./model.js')
const {makeRoad,makeFloor}=await import('./road.js')
const {store}=await import('./store.js')
const {landmarks}=await import('./landmarks.js')
const {playspace}=await import('./playspace.js')
const {horizon}=await import('./horizon.js')
let seed=341
Math.random=()=>((seed=seed*16807%2147483647)/2147483647)
for(const track of courses.slice(0,3)){
 let world=group(),floor=makeRoad(world,track,makeFloor(null)),chunks=store(world,{},track)
 const room=group(world),scenery=group(world)
 playspace(room,track)
 horizon(scenery,track,{value:0})
 if(track.id===0)chunks.push({g:room.children[0]})
 const art=group(world)
 landmarks(art,track)(4,track.at(2))
 chunks.push({g:art},{g:scenery})
 world.updateMatrixWorld(true)
 const point=new T.Vector3()
 let bad=new Set()
 const bins=new Map()
 for(const p of track.path){
  let k=(Math.floor(p.x/8)+50)*100+Math.floor(p.z/8)+50
  if(!bins.has(k))bins.set(k,[])
  bins.get(k).push(p)
 }
 for(const {g} of chunks)g.traverse(o=>{
  if(!o.isMesh||o.frustumCulled===false)return // Sky vertices are projected to infinity.
  const pos=o.geometry.attributes.position
  for(let i=0;i<pos.count;i++){
   point.fromBufferAttribute(pos,i).applyMatrix4(o.matrixWorld)
   const {x,y,z}=point
   const k=(Math.floor(x/8)+50)*100+Math.floor(z/8)+50
   let r=90,v
   for(let a=-2;a<=2;a++)for(let b=-2;b<=2;b++)
    for(let p of bins.get(k+100*a+b)||[]){
     const d=(p.x-x)**2+(p.z-z)**2
     if(d<r){r=d;v=p}
    }
   if(v&&r<(track.half(v.s)-.23)**2){
    const l=(x-v.x)*v.rx+(z-v.z)*v.rz
    const dy=y-track.base(v.s,l)
    if(dy>.1&&dy<3.25)bad.add(track.zone(v.s).type+' '+Math.round(v.s)+' '+Math.floor(Math.sqrt(r)*10)/10)
   }
  }
 })
 console.log(track.name,'scenery vertices within driving area',bad.size,[...bad].slice(0,20))
 assert.equal(bad.size,0)
 let largest=0,portalHeight=0
 for(let car=0;car<cars.length;car++){
  const r=new Race({car,track:track.id,laps:1,level:2,solo:true})
  for(let i=0;i<17700&&!r.player.finish;i++){
   const p=r.player
   r.step(.01,r.bot(p,.01))
   largest=Math.max(largest,p.alt)
   for(const gate of track.zones)if(Math.abs(track.diff(p.s,gate.s))<3)portalHeight=Math.max(portalHeight,p.alt)
  }
 }
 console.log({largest,portalHeight})
 assert(largest>1.5&&portalHeight<4.05)
}
