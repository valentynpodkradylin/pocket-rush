import assert from 'node:assert/strict'
import {cars,courses} from './sim.js'
import * as T from 'three'
// Supply a drawing surface for procedural texture construction in the geometry tests.
// Pixel output and shader compilation are checked separately in a WebGL browser.
const ctx=new Proxy({},{get:(_,key)=>()=>ctx})
globalThis.document={createElement:()=>({getContext:()=>ctx})}
const {vehicle}=await import('./bodywork.js')
const {group}=await import('./model.js')
const {makeRoad,makeFloor}=await import('./road.js')
const {store}=await import('./store.js')
const {horizon}=await import('./horizon.js')
const {landmarks}=await import('./landmarks.js')
const {playspace}=await import('./playspace.js')
function check(g){
 let count=0,tris=0
 g.updateMatrixWorld(true)
 g.traverse(o=>{
  if(!o.isMesh)return
  const a=o.geometry
  count++
  for(const attr of Object.values(a.attributes))assert(attr.array.every(Number.isFinite))
  assert(o.matrixWorld.elements.every(Number.isFinite))
  assert(a.index.array.every(x=>x<a.attributes.position.count))
  tris+=a.index.count/3
 })
 return [count,tris]
}
const wheels=new Set(),bodies=new Set()
for(let c of cars){
 let m=vehicle(c),w=m.wheels
 assert.equal(w.length,c.name==='GLACIER'?6:4)
 const dim=part=>new T.Box3().setFromObject(part).getSize(new T.Vector3()).toArray().map(v=>v.toFixed(3)).join('/')
 const tire=dim(w[0])+' + '+dim(w.at(-1)),body=dim(m.shell)
 console.log(c.name,body,tire,check(m.root))
 assert(w.every(x=>x.userData.radius>0))
 wheels.add(tire);bodies.add(body)
}
assert.equal(wheels.size,6);assert.equal(bodies.size,cars.length)
for(let track of courses.slice(0,3)){
 let world=group(),floor=makeRoad(world,track,makeFloor(null)),chunks=store(world,{},track)
 horizon(world,track,{value:1})
 const fans=playspace(world,track)
 assert.equal(fans.length,track.vents.length)
 for(let f of fans){f.animate(2.4);assert(f.root.children[1].rotation.y!==0)}
 landmarks(world,track)(4,track.at(2))
 let total=check(world), surfaces=new Set()
 assert.equal(floor.children.length,track.zones.length)
 floor.children.forEach((o,k)=>{
  const p=o.geometry.attributes.position
  const {s,end}=track.zones[k]
  surfaces.add(o.geometry.attributes.surface.getX(0))
  for(let i=0;i<p.count;i+=2){
   let at=s+(end-s)*i/(p.count-2),x=track.at(at)
   assert(Math.abs(p.getY(i)-x.y)<.0001)
   assert(Math.abs(o.geometry.attributes.span.getX(i)-track.half(at))<.0001)
   assert(Math.abs((p.getX(i)+p.getX(i+1))/2-x.x)<.0001)
   assert(Math.abs((p.getZ(i)+p.getZ(i+1))/2-x.z)<.0001)
  }
 })
 console.log(track.name,'meshes/tris',total,'chunks',chunks.length,'surfaces',Array.from(surfaces))
 assert(surfaces.size>=3&&chunks.length>20)
}

const {park}=await import('./park-view.js')
for(const t of courses.filter(c=>c.open)){
 const root=group(),floor=makeFloor(null)
 const stage=park(root,t,{},floor)
 const {courtyards}=await import('./courtyards.js')
 courtyards(root,t)(3,t.at(0))
 const layout=check(root)
 assert(stage.floor.geometry.attributes.position.count>20000)
 assert(layout[1]>100000)
 console.log(t.name,'parks meshes/tris',layout)
}
