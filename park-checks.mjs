import assert from 'node:assert/strict'
import {Race,cars,courses} from './sim.js'
let seed=7
Math.random=()=>((seed=seed*16807%2147483647)/2147483647)
const idle={gas:0,steer:0}
const setPos=(r,p)=>{
 const c=r.player,q=r.track.nearest(p.x,p.z)
 Object.assign(c,{x:p.x,y:p.y,z:p.z,road:p.y,s:q.s,l:q.l,h:q.h,ground:true,spin:0,speed:0,alt:0,vx:0,vy:0,vz:0})
}
assert.equal(courses.length,5)
assert.equal(cars.length,9)
assert.equal(new Set(cars.map(c=>c.drive)).size,4)
for(const t of courses){
 for(const z of t.zones){
  const r=new Race({track:t.id,section:z.i,free:true})
  assert.equal(t.zone(r.player.s),z)
  r.step(.01,idle)
  assert.equal(t.zone(r.player.s),z)
  assert.equal(r.player.finish,0)
  const competition=new Race({track:t.id,section:z.i})
  assert(competition.player.dist<0)
 }
 let signals=0
 const roam=new Race({track:t.id,free:true,laps:1},k=>{if(k==='star')signals++})
 assert.equal(roam.racers.length,1)
 assert.equal(roam.stars.length,5)
 for(const a of roam.stars){
  setPos(roam,a)
  roam.step(.01,idle)
  assert(a.found,'unreachable star '+t.id+' / '+a.i)
  roam.step(.01,idle)
 }
 assert.equal(signals,5)
 assert.equal(roam.player.finish,0)
 assert(new Race({track:t.id,free:true,found:31}).stars.every(s=>s.found))
}
let runs=0
for(let t of courses.filter(t=>t.open)){
 const wrong=new Race({track:t.id,laps:1,solo:true})
 setPos(wrong,t.at(-.02))
 wrong.player.vz=-10;wrong.step(.01,idle)
 assert.equal(wrong.player.finish,0,'finish without gates')
 assert.equal(wrong.player.next,0)
 let resets=0
 const r=new Race({track:t.id,car:t.id%9,level:2,laps:2},(k,c)=>{if(k==='respawn')resets++})
 const c=r.player
 for(let i=0;i<32300&&!r.racers.every(c=>c.finish);i++){
  r.step(.01,r.bot(c,.01))
  for(let p of r.racers){
   assert(Number.isFinite(p.s+p.x+p.y+p.z+p.vy+p.tilt+p.bank+p.speed))
   assert(Math.abs(p.x)<=t.bounds.x+.1&&Math.abs(p.z)<=t.bounds.z+.1)
  }
 }
 for(let p of r.racers)assert(p.finish&&p.splits.length===2&&p.next===0,'finish '+t.name+' '+p.spec.name+' '+p.s)
 console.log(t.name,'six finishes, two laps, resets',resets)
 runs++
}
for(const t of courses.filter(t=>t.open)){
 assert(t.checkpoints.length>45&&t.ramps.length>16&&t.vents.length===3)
 assert(t.stars.length===5)
 for(const star of t.stars){
  assert(Math.abs(star.x)<t.bounds.x&&Math.abs(star.z)<t.bounds.z)
  assert(!t.solids.some(o=>Math.abs(o.x-star.x)<o.w*.5+.9&&Math.abs(o.z-star.z)<o.d*.5+.9))
 }
 for(const v of t.vents){
  const r=new Race({track:t.id,free:true})
  setPos(r,v);r.step(.01,idle)
  assert(!r.player.ground&&r.player.vy>10)
 }
}
const a=new Race({track:3,free:true}),p=a.player
const jump=a.track.ramps.find(r=>r.y>3)
setPos(a,a.track.at(jump.s-1,jump.l))
p.h=jump.h;p.vx=24*Math.sin(p.h);p.vz=-24*Math.cos(p.h);p.energy=0
let airborne=0,twist=0,squeeze=0
for(let i=0;i<420;i++){
 a.step(.01,{gas:1,steer:p.air>.1?1:0,drift:p.air>.1})
 airborne=Math.max(airborne,p.alt)
 twist=Math.max(twist,Math.abs(p.twist));squeeze=Math.min(squeeze,p.compression)
}
console.log({airborne,twist,squeeze})
assert(airborne>4&&twist>5.9&&squeeze<-.03,'trick and spring response')
console.log('PASS',runs,'open races, checkpoint order, 25 pickups, saved stars, vents, barrel roll and suspension')
