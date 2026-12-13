import {plans,gardens} from './routes.js'
import {openPark} from './parks.js'
// All distances and vertical profiles use the same units as the simulation.
export const width=5.8
export const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)), mix=(x,y,a)=>x+(y-x)*a
export const delta=h=>Math.atan2(Math.sin(h),Math.cos(h))
// A single arc-length table drives road vertices, vehicle contacts, map and AI.
function makeCourse(def,id){
 const {knots}=def
 function curve(t){
  let i=Math.floor(t),u=t-i,m=knots.length
  const f=j=>{
   let [a,b,c,d]=[-1,0,1,2].map(n=>knots[(i+n+m)%m][j])
   return (a+4*b+c+u*(3*(c-a)+u*(3*(a-2*b+c)+u*(-a+3*b-3*c+d))))/6
  }
  return {x:f(0),z:f(1)}
 }
 const raw=[{...curve(0),s:0}]
 let length=0
 for(let i=1;i<=knots.length*64;i++){
  const p=curve(i/64),prev=raw[i-1]
  length+=Math.hypot(p.x-prev.x,p.z-prev.z)
  raw.push({...p,s:length})
 }
 const profile=[...def.profile,[length,0]]
 const wrap=s=>((s%length)+length)%length
 const diff=(a,b)=>wrap(a-b+length/2)-length/2
 const n=Math.ceil(length*2.4),step=length/n
 const height=s=>{
  let u=wrap(s),j=1
  while(profile[j][0]<u)j++
  const [x,y]=profile[j-1],[x2,y2]=profile[j],t=(u-x)/(x2-x)
  return mix(y,y2,t*t*(3-2*t))
 }
 const grade=s=>(height(s+.23)-height(s-.23))/.46
 let j=1
 const path=Array.from({length:n},(_,i)=>{
  const s=i*step
  while(raw[j].s<s)j++
  const a=raw[j-1],b=raw[j],f=(s-a.s)/(b.s-a.s)
  return {x:mix(a.x,b.x,f),z:mix(a.z,b.z,f),s,y:height(s)}
 })
 for(let i=0;i<n;i++){
  let p=path[i],a=path[(i+n-1)%n],b=path[(i+1)%n]
  p.h=Math.atan2(b.x-a.x,a.z-b.z);p.rx=Math.cos(p.h);p.rz=Math.sin(p.h)
 }
 function at(s,l=0){
  const k=wrap(s)/step,i=Math.floor(k),a=path[i%n],b=path[(i+1)%n],t=k-i
  const rx=mix(a.rx,b.rx,t),rz=mix(a.rz,b.rz,t)
  return {x:mix(a.x,b.x,t)+rx*l,z:mix(a.z,b.z,t)+rz*l,h:Math.atan2(rz,rx),rx,rz,y:height(s)}
 }
 function nearest(x,z,prev,wide=false){
  let d=1e9,r
  const k=Math.round(wrap(prev||0)/step),all=prev===undefined
  const range=wide?36:18
  for(let i=all?0:k-range;i<(all?n:k+range+1);i++){
   const p=path[(i+n)%n],v=(p.x-x)**2+(p.z-z)**2
   if(v<d){d=v;r=p}
  }
  let dx=x-r.x,dz=z-r.z
  const curvature=delta(path[(Math.round(r.s/step)+1)%n].h-path[(Math.round(r.s/step)+n-1)%n].h)/(step*2)
  const l=dx*r.rx+dz*r.rz
  return {s:wrap(r.s+(dx*r.rz-dz*r.rx)/clamp(1-curvature*l,.35,1.7)),l,h:r.h,rx:r.rx,rz:r.rz}
 }
 const zones=def.zones.map(([u,type,title],i)=>({s:u,end:def.zones[i+1]?.[0]??length,type,title,i}))
 function zone(s){
  let d=wrap(s);return zones.find(z=>d<z.end)||zones[0]
 }
 // Smooth tapers keep the guard rail, the visible shoulder and collision envelope together.
 const smooth=t=>t*t*(3-2*t)
 function half(s){
  s=wrap(s)
  for(const [a,b,w] of def.spans)if(s>a&&s<b)
   return mix(width,w,smooth(clamp(Math.min(s-a,b-s)/Math.min(15,(b-a)*.42))))
  return width
 }
 const forkAt=s=>def.forks.find(([a,b])=>s>=a&&s<=b)
 const split=s=>!!forkAt(s)
 const deck=(s,l)=>{
  const f=forkAt(s)
  return f&&l*f[2]>0?f[3]*smooth(clamp(Math.min(s-f[0],f[1]-s)/16)):0
 }
 const base=(s,l)=>height(s)+deck(s,l)
 const pitch=(s,l)=>(base(s+.12,l)-base(s-.12,l))/.24
 const vents=def.vents.map(([s,l,r])=>({s,l,r,...at(s,l)}))
 const beltRange=def.belt||[-1,-1]
 const belt=s=>s>=beltRange[0]&&s<=beltRange[1]
 function ground(s,l){
  if(belt(s)&&Math.abs(l)>.25&&Math.abs(l)<5.28)return l<0?'fast':'slow'
  if(deck(s,l)>0)return 'bridge'
  const t=zone(s).type
  if(t==='beach'){
   if(s>690&&l>2+3.9*Math.sin(s*.163)+Math.max(0,Math.min(Math.abs(s-783),Math.abs(s-1680))-30)*.62)return 'water'
   return 'sand'
  }
  if(t==='keys')return 'keys'
  if(t==='pit')return 'rug'
  if(t==='express'&&Math.abs(l)>1.5)return 'wet'
  if(t==='parking'||t==='reef'||t==='cove')return 'slick'
  return 'road'
 }
 const ramps=def.jumps.map((u,i)=>{
  let s=u,score=1e6
  if(i)for(let k=-16;k<=16;k++){
   let v=u+k
   let x=Math.abs(delta(at(v+15).h-at(v).h))*20+Math.abs(delta(at(v+7).h-at(v).h))*16+Math.abs(k)*.24+Math.abs(grade(v)) * 4
   if(def.forks.some(([a,b])=>Math.abs(a-v)<12||Math.abs(b-v)<11)||vents.some(f=>f.s>v-6&&f.s<v+10))x+=30
   if(zones.some(z=>Math.abs(diff(z.s,v+10))<12))x+=13
   if(x<score){score=x;s=v}
  }
  const high=i%3===1
  return {s:i?s:25,l:[0,-1.72,1.38,0][i%4],y:high?2.1:1.54,w:high?6.5:5.3,len:high?7.3:5.9}
 })
 for(const r of ramps){
  if(split(r.s)){r.l=-forkAt(r.s)[2]*3.88;r.w=5.35}
  if(id===0&&r.s===25){r.l=-1.54;r.w=4.95}
 }
 function safe(s,r=7){
  for(let i=0;i<55;i++){
   if(ramps.every(b=>Math.abs(diff(b.s+b.len/2,s))>r))break
   s-=1
  }
  return wrap(s)
 }
 const pads=def.pads.map((u,i)=>({s:safe(u),l:[-2,2.36,-1.64,0][i%4]}))
  .filter(b=>!split(b.s)&&!belt(b.s)&&vents.every(v=>Math.abs(v.s-b.s)>5.5))
 for(const [entry,,side] of def.forks)pads.push({s:entry+19,l:side*3.8})
 const gates=Array.from({length:Math.floor(length/68)},(_,i)=>safe(i?i*length/Math.floor(length/68)+8:11,10))
  .filter(s=>vents.every(v=>Math.abs(s-v.s)>5.5)&&def.forks.every(([a,b])=>Math.abs(s-a)>4&&Math.abs(s-b)>4))
 const cells=Array.from({length:Math.floor(length/48)},(_,i)=>{
  let s=safe(i*length/Math.floor(length/48)+19,6)
  for(let n=0;n<12&&gates.some(v=>Math.abs(diff(v,s))<5);n++)s=wrap(s+1)
  return {s,l:[1.6,-2.95,0,2.87,-1.4][i%5]}
 }).map(b=>{
  if(split(b.s))b.l=forkAt(b.s)[2]*3.6
  for(const pad of pads)if(Math.abs(b.s-pad.s)<3.5&&Math.abs(b.l-pad.l)<2.3)b.s+=5.9
  for(const v of vents)if(Math.abs(v.s-b.s)<5)b.l=-Math.sign(v.l)*3.4
  return {...b,...at(b.s,b.l),y:base(b.s,b.l)}
 })
 const props=Array.from({length:Math.floor(length/53)},(_,i)=>{
  const s=safe(45+i*length/Math.floor(length/53),8),l=(i%2?1:-1)*(4.78+.26*Math.sin(i))
  return {...at(s,l),s,l,kind:i%3,r:i%3===0?1.09:.92}
 }).filter(p=>p.s>26&&p.s<length-20&&gates.every(g=>Math.abs(diff(g,p.s))>5)&&!split(p.s)&&!belt(p.s)&&half(p.s)>5.6&&vents.every(v=>Math.abs(v.s-p.s)>5))
 const surf=(s,l)=>{
  let h=base(s,l),slope=pitch(s,l)
  for(let r of ramps){
   const ds=diff(s,r.s)
   if(ds>=0&&ds<r.len&&Math.abs(l-r.l)<r.w/2)return {h:h+ds/r.len*r.y,slope:slope+r.y/r.len,ramp:true}
  }
  return {h,slope,ramp:false}
 }
 const heights=profile.map(p=>p[1])
 const min=Math.min(...heights),max=Math.max(...heights)
 const distance=path.reduce((sum,p,i)=>sum+Math.hypot(step,p.y-path[(i+1)%n].y),0)
 const scale=53/Math.max(...path.map(p=>Math.max(Math.abs(p.x),Math.abs(p.z))))
 return {...def,forkAt,id,min,max,length,distance,height,grade,surf,at,nearest,path,wrap,diff,zones,zone,ramps,pads,gates,cells,props,scale,half,split,deck,base,pitch,vents,belt,beltRange,ground}
}
export const courses=[...plans,...gardens].map((def,id)=>{
 const track=makeCourse(def,id)
 return def.open?openPark(track):track
})
