import assert from 'node:assert/strict'
import {Race,cars,courses} from './sim.js'
let seed=7
Math.random=()=>((seed=seed*16807%2147483647)/2147483647)
const idle={gas:0,steer:0}
const setPos=(r,p)=>{
 const c=r.player,q=r.track.nearest(p.x,p.z)
 Object.assign(c,{x:p.x,y:p.y,z:p.z,road:p.y,s:q.s,l:q.l,h:q.h,ground:true,spin:0,speed:0,alt:0,vx:0,vy:0,vz:0})
}
assert.equal(courses.filter(t=>!t.arena).length,13)
assert.equal(cars.length,9)
assert.equal(new Set(cars.map(c=>c.drive)).size,4)
for(const t of courses){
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
for(let t of courses.filter(t=>t.open&&!t.arena)){
 const wrong=new Race({track:t.id,laps:1,solo:true})
 setPos(wrong,t.at(-.02))
 wrong.player.vz=-10;wrong.step(.01,idle)
 assert.equal(wrong.player.finish,0,'finish without gates')
 assert.equal(wrong.player.next,0)
 let resets=0
 const r=new Race({track:t.id,car:t.id%9,level:2,laps:2},(k,c)=>{if(k==='respawn')resets++})
 const c=r.player
 for(let i=0;i<15400&&!r.racers.every(c=>c.finish);i++){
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
const a=new Race({track:13}),p=a.player
assert(a.free&&a.racers.length===1)
setPos(a,{x:20,y:0,z:43})
p.h=0;p.vz=-24;p.energy=0
let airborne=0,twist=0,squeeze=0
for(let i=0;i<385;i++){
 a.step(.01,{gas:1,steer:p.air>.1?1:0,drift:p.air>.1})
 airborne=Math.max(airborne,p.y)
 twist=Math.max(twist,Math.abs(p.twist));squeeze=Math.min(squeeze,p.compression)
}
assert(airborne>5&&twist>5.9&&squeeze<-.03,'trick and spring response')
const results=[]
for(let track of [11,12]){
 const r=new Race({track,solo:true})
 const c=r.player
 for(let i=0;i<165;i++)r.step(.01,{gas:1,steer:i>108?1:0})
 results.push(Math.abs(c.slip))
}
assert(results[1]>results[0],'storm deck should slip more')
console.log('PASS',runs,'open races, checkpoint order, 70 pickups, saved stars, barrel roll, suspension, wet grip')
