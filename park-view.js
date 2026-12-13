import {greenery} from './greenery.js'
import {cedar} from './craft.js'
import * as T from 'three'
import {group,mesh,box,cyl,ring,label,flat,batch,sphere,panel} from './model.js'
import {prop,masonry} from './miniatures.js'
import {artKit,bridge,balloons,tree,flagline} from './store.js'
import {paving} from './paving.js'
import {clamp,delta} from './sim.js'
const pi=Math.PI,white=0xfff4d5,navy=0x152843,amber=0xffbf22,oak=0x99593a
function bright(color,intensity){
 const m=flat(color)
 m.color.multiplyScalar(intensity)
 return m
}
function perimeter(g,t,art){
 const k=t.theme,high=k==='gallery'?31:35
 if(t.hose){
  for(let x=t.hose.x-13;x<t.hose.x+13;x+=.5){
   const z=t.hose.at(x),z2=t.hose.at(x+.5)
   const b=group(g,x+.25,.24,(z+z2)/2,Math.atan2(z2-z,.5))
   cyl(b,0x15964c,0,0,0,.26,.63,9).rotation.z=pi/2
  }
  for(let i=0;i<4;i++)ring(g,0x158441,t.hose.x-15,.27+i*.44,t.hose.at(t.hose.x-13),2.7,.26,22).rotation.x=pi/2
 }
 for(let i=0;i<4;i++){
  const axis=i%2===0
  const a=axis?t.bounds.x:t.bounds.z,d=axis?t.bounds.z:t.bounds.x,r=group(g,0,0,0,i*pi/2)
  {
   for(let j=-a;j<a;j+=3.1)box(r,cedar(),j,3.13,-d,3.01,13,.52)
   for(let y of [3,7])box(r,oak,0,y,-d+.3,2*a,.74,.56)
   for(let j=-5;j<=5;j++){
    let house=group(r,j*46,-3,-d-22)
    prop(house,{kind:'house',variant:j+5},t,art)
   }
  }
 }
}
function guides(world,t){
 const arrows=group(world),flags=group(world)
 for(let s=17;s<t.length-8;s+=13){
  const p=t.at(s),b=group(arrows,p.x,p.y+.128,p.z,p.h)
  b.rotation.order='YXZ';b.rotation.x=Math.atan(t.grade(s))
  for(let i of [-1,1])for(let j=0;j<2;j++){
   const arrow=group(b,i*.63,0,j*1.1,-i*.77)
   box(arrow,navy,0,0,0,.67,.056,2.13)
   box(arrow,flat(0xffde32),0,.046,0,.43,.074,1.85)
  }
 }
 batch(arrows)
 const start=t.at(0),gate=group(flags,start.x,start.y,start.z,start.h)
 bridge(gate)
 const check=group(world)
 for(let sign of [-1,1]){
  box(check,bright(0x22efff,2.25),sign*7.5,2.3,0,.12,4.8,.15)
  for(let i=0;i<3;i++)box(check,flat(white),sign*7.5,i*1.36+1,0,.146,.49,.19)
 }
 for(let sign of [-1,1]){
  const b=group(check,.79*sign,5.55,0)
  const m=box(b,flat(amber),0,0,0,2.19,.66,.27);m.rotation.z=sign*.64
  const l=box(b,navy,0,0,-.09,2.36,.89,.32);l.rotation.z=sign*.64
 }
 batch(flags);batch(check)
 return {arrows,check,flags}
}
function launches(g,t){
 for(let a of [...t.ramps,...t.pads]){
  const ramp=!!a.len,p=group(g,a.x,0,a.z,a.h)
  const w=a.w||3.9,len=a.len||3.6,rise=a.len?a.y:0
  const h0=t.terrain(a.x,a.z)+.05,h1=t.terrain(a.x+Math.sin(a.h)*len,a.z-Math.cos(a.h)*len)+rise+.05
  const b=group(p,0,h0,0)
  b.rotation.x=Math.atan2(h1-h0,len)
  const d=Math.hypot(h1-h0,len)
  const paper=t.theme==='suburb'||t.theme==='home'||t.theme==='shop'
  box(b,ramp?paper?0xc18547:0xe84913:0x0746a3,0,-.067,-d/2,w,.18,d)
  if(ramp){
   box(p,paper?0xa86631:0xb83416,0,h1-rise*.5,-len,w,rise,.13)
   for(let j=-2;j<=2;j++)box(p,navy,j*w*.185,h1-rise*.5,-len-.09,w*.075,rise*.72,.08).rotation.z=-.37
  }
  for(let sign of [-1,1]){
   box(b,navy,(w/2-.21)*sign,.066,-d/2,.33,.12,d)
   if(ramp)box(p,paper?0xa86631:0x902619,sign*(w/2-.24),h1-rise/2,-len,.44,rise,.45)
   for(let i=0;i<3;i++)box(group(b,sign*w*.171,.056,-d*(.21+i*.25),-sign*.96),flat(ramp?0xffed95:0x67fbff),0,.07,0,.46,.095,w*.44)
  }
 }
}
export function collectibles(world,t){
 const items=[]
 for(let j=0;j<5;j++){
  const p=group(world)
  for(let i=0;i<5;i++){
   const b=group(p);b.rotation.z=i*2*pi/5
   cyl(b,flat(0xffcc1c),0,.53,0,.49,1.36,5,.02)
  }
  ring(p,flat(0xfff49c),0,0,0,1.39,.054,28)
  sphere(p,flat(0xffea4f),0,0,0,.52)
  batch(p);items.push(p)
 }
 return (r,time)=>{
  r.stars.forEach((v,i)=>{
   const p=items[i];p.visible=r.free&&!v.found
   if(!p.visible)return
   p.position.set(v.x,v.y+1.65+Math.sin(time*3+i)*.25,v.z)
   p.rotation.y=time*2+i
  })
 }
}
export function park(world,t,img,asphalt){
 const floor=paving(world,t,asphalt),movers=[],art=artKit(img),sections=[]
 const frame=group(world),leaves=greenery(world,t,asphalt.uniforms.time)
 art.bricks=masonry()
 movers.root=group(world)
 perimeter(frame,t,art)
 launches(frame,t)
 batch(frame)

 const chunks=new Map()
 for(let o of t.objects){
  const key=Math.floor(o.x/40)+','+Math.floor(o.z/40)
  if(!chunks.has(key))chunks.set(key,group(world))
  const b=group(chunks.get(key),o.x,o.y,o.z)
  prop(b,o,t,art,movers)
 }
 for(let [name,g] of chunks){
  batch(g)
  const [x,z]=name.split(',').map(v=>Number(v)*40+20)
  sections.push({x,z,g})
 }
 const {check,arrows,flags}=guides(world,t)
 return {floor,sections,animate(r,time,quality){
  leaves?.(r.player,quality)
  for(const update of movers)update(time,r.player)
  arrows.visible=flags.visible=check.visible=!r.free
  const v=t.checkpoints[r.player.next]
  check.position.set(v.x,v.y+.14*Math.sin(time*3.6),v.z)
  check.rotation.y=-v.h
 }}
}
