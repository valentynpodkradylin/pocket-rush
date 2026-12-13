import assert from 'node:assert/strict'
import {Race,courses,cars} from './sim.js'
let seed=273
Math.random=()=>((seed=seed*16807%2147483647)/2147483647)
const drive=(r,t,gas=0,steer=0,drift=false)=>{for(let i=0;i<Math.round(t*100);i++)r.step(.01,{gas,steer,drift})}
const r=new Race({solo:true}),p=r.player
drive(r,3);assert.equal(p.speed,0)
drive(r,1.03,-1);assert(p.speed>6&&p.dist< -6)
drive(r,.77,1);assert(p.vz<0)
let dir=p.h;drive(r,.46,1,1,true);assert(p.h>dir+.3)
r.reset();assert.equal(p.vx,0);assert(p.ghost>0)
const a=new Race({}),q=a.player
a.give(q,3);a.use();a.spin(q,1);assert.equal(q.spin,0)
a.give(q,1);a.use();assert(a.racers[1].spin>0)
a.give(q,2);a.use();assert(a.oils.length===1)
a.give(q,0);a.use();assert(q.boost>0)
let jump=0,land=0,game=new Race({solo:true},type=>{if(type==='land')land++})
for(let i=0;i<391;i++){drive(game,.01,1);jump=Math.max(jump,game.player.y)}
assert(jump>1.45);assert(land>0)

assert.equal(courses.length,5)
assert(courses.every((t,i)=>t.distance>[954,937,875,617,639][i]*1.85 && t.zones.length>=12))
assert.equal(new Set(courses.slice(0,3).map(t=>t.knots.toString())).size,3)
assert.equal(new Set(courses.slice(0,3).map(t=>t.profile.toString())).size,3)
let runs=0
for(const track of courses.slice(0,3)){
 const {id,length,distance,path,ramps,pads,nearest,grade,at,height,surf}=track
 assert(track.max-track.min>=18&&ramps.length>=8&&pads.length>=7&&track.cells.length>=12)
 assert(new Set(track.zones.map(z=>z.type)).size>=5)
 let up=0,down=0,peak=0
 for(let s=0;s<length;s+=.82){
  const e=grade(s)
  if(e>.2)up+=.82
  if(e<-.2)down+=.82
  for(let l of [-4,0,4]){
   const p=at(s,l),q=nearest(p.x,p.z,s)
   assert(Math.abs(track.diff(s,q.s))<.035&&Math.abs(l-q.l)<.045)
  }
 }
 assert(up>50&&down>50)
 for(let b of ramps)assert(surf(b.s+b.len-.001,b.l).h-height(b.s+b.len-.001)>1.43)
 let e=new Race({track:id,solo:true}),c=e.player
 const place=(s,l=0,v=0)=>{
  let p=at(s,l)
  const y=track.base(s,l),slope=track.pitch(s,l)
  Object.assign(c,p,{s,l,y,heading:p.h,dist:s,road:y,alt:0,vx:p.rz*v,vz:-p.rx*v,vy:slope*v,speed:v,slope,ground:true,air:0,boost:0,pad:0,spin:0,steer:0,drift:0,vent:null})
 }
 place(1);c.energy=33
 assert(e.nitro());assert.equal(c.energy,0);assert(!e.nitro())
 drive(e,1.04,1);assert(c.speed>22)
 place(e.cells[0].s,e.cells[0].l);drive(e,.01)
 assert.equal(c.energy,33);assert(e.cells[0].cool>0)
 place(pads[0].s,pads[0].l);drive(e,.01);assert(c.boost>0)
 place(0);e.give(c,4);e.use()
 drive(e,.46);assert(c.alt>2&&c.air>.42);drive(e,.8);assert(c.ground)
 c.energy=0
 place(e.cells[3].s,e.cells[3].l>0?-1.85:2.42)
 e.give(c,5);e.use();drive(e,.01)
 assert(c.magnet>6&&e.cells[3].cool>0&&c.energy>=33)
 place(2);c.energy=0;drive(e,.77,1,1,true);assert(c.energy>0)
 const slopeEffect=sign=>{
  const p=path.find(q=>grade(q.s)*sign>.27)
  place(p.s,0,12);drive(e,.03);return c.speed
 }
 assert(slopeEffect(-1)>slopeEffect(1))
 const widths=path.map(p=>track.half(p.s))
 assert(Math.max(...widths)>8&&Math.min(...widths)<4.5)
 assert.equal(track.forks.length,2)
 for(const [start,end,side,rise] of track.forks)
 for(let sign of [1,-1]){
  const at=start+21,l=sign*3.45
  place(at,l)
  assert(Math.abs(c.y-height(at)-(sign===side?rise:0))<.001)
  e.reset()
  assert.equal(Math.sign(c.l),sign)
  drive(e,.46)
  assert(c.ground&&Math.abs(c.y-track.surf(c.s,c.l).h)<.015)
  place(start-1,l,13)
  let passed=false,maxDeck=0
  for(let k=0;k<620&&c.s<end+2;k++){
   const direction=e.bot(c,.01)
   e.step(.01,direction)
   if(track.split(c.s)){
    passed=true
    assert.equal(Math.sign(c.l),sign,'changed branch through divider')
    maxDeck=Math.max(maxDeck,c.road-height(c.s))
   }
  }
  assert(passed&&c.s>end&&Math.abs(maxDeck-(side===sign?rise:0))<.01)
 }
 for(const v of track.vents){
  place(v.s,v.l,8);c.energy=0
  drive(e,.31,1)
  assert(c.alt>1.75&&c.energy===12&&!c.ground)
  for(let n=0;n<200&&!c.ground;n++)drive(e,.01,1)
  assert(c.ground&&c.energy>12,'landing after vent '+v.s)
 }
 if(id===0){
  place(1594,-2.45,10);drive(e,.22,1);const fast=c.speed
  place(1594,2.45,10);drive(e,.22,1);assert(fast>c.speed+4)
 }
 if(id===2){
  assert.equal(track.ground(780,6.6),'water')
  place(780,6.6,13);drive(e,.14);const wet=c.speed
  place(780,-6.6,13);drive(e,.14);assert(c.speed>wet+.3)
 }
 console.log(track.name,'both branches, variable width, vents and surface tests passed')
 for(let car=0;car<cars.length;car++){
  const laps=[1,3,5,1,3,1,1,3,1][car],solo=car%2===1,events={},seen=new Set()
  const race=new Race({track:id,car,level:car%3,laps,solo},(k,c)=>{if(!c.i)events[k]=(events[k]||0)+1})
  let player=race.player,lo=0,hi=0
  for(let i=0;i<18500*laps&&!player.finish;i++){
   race.step(.01,race.bot(player,.01))
   seen.add(track.zone(player.s).i)
   lo=Math.min(lo,player.y);hi=Math.max(hi,player.y)
   peak=Math.max(peak,player.alt)
   for(const b of race.racers){
    assert(Number.isFinite(b.x+b.z+b.speed+b.s+b.dist+b.h+b.l+b.y))
    assert(b.speed<48&&b.alt>=-.01&&Math.abs(b.l)<=track.half(b.s)-.8)
   }
  }
  assert(player.finish>0&&player.splits.length===laps,'finish '+track.name+' '+car)
  assert(player.dist>=length*laps&&player.dist<length*laps+3)
  assert(Math.abs(player.splits.reduce((a,b)=>a+b)-player.finish)<.0001)
  assert.equal(seen.size,track.zones.length)
  assert(hi-lo>17&&events.land>=1&&events.boost>=1)
  console.log(id,player.spec.name,solo?'solo':'pack',laps,'laps:',player.finish.toFixed(2),'s, jumps',events.land,'boosts',events.boost,'resets',events.respawn||0)
  runs++
 }
 console.log(track.name,'length',distance.toFixed(1),'rise/fall >20%',up.toFixed(1),down.toFixed(1),'max air',peak.toFixed(1))
}
console.log('PASS',runs,'complete races, reverse, brake, drift, reset, six pickups, nitro, charge, pads, slope response and landing')
