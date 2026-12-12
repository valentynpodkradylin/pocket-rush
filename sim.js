import {courses,clamp,mix,width,delta} from './courses.js'
export {courses,clamp,mix,width,delta}
export const cars=[
 {name:'SPARK',num:'07',color:0xf52314,accent:0xffcc17,style:0,speed:23.8,acc:14.6,grip:6.1,turn:2.64},
 {name:'VECTOR',num:'12',color:0x1468f6,accent:0xecfcff,style:1,speed:25.7,acc:12.9,grip:5.4,turn:2.50},
 {name:'GECKO',num:'33',color:0x65db12,accent:0x162833,style:2,speed:22.6,acc:16.8,grip:7.7,turn:2.82},
 {name:'COMET',num:'05',color:0x9836fa,accent:0x2cf9ee,style:0,speed:24.6,acc:15.4,grip:4.8,turn:2.53},
 {name:'WASP',num:'21',color:0xffc212,accent:0x212133,style:1,speed:23.6,acc:16.1,grip:6.9,turn:2.67},
 {name:'GLACIER',num:'88',color:0xe7f5ff,accent:0x00a4db,style:2,speed:24.9,acc:13.8,grip:6.6,turn:2.58}
]
export const items=['Турбо','Импульс','Масло','Щит','Прыжок','Магнит']
export const carTypes=['Багги 4WD','Купе GT','Монстр-трак','Гоночный GT','Багги 2WD','Рейдовый 6×6']
export const tires=['Шипы','Слики','Ёлочка','Полуслики','Разноширокие','Грунтовые']
const pi=Math.PI, {cos,sin,hypot,abs}=Math
export class Race{
 constructor(options,fx=()=>{}){
  this.opt={track:0,laps:3,level:1,car:0,...options}
  this.track=courses[this.opt.track]
  const {gates,at,wrap}=this.track
  this.cells=this.track.cells.map(b=>({...b,cool:0}))
  this.fx=fx;this.time=0;this.oils=[];this.pulses=[]
  this.boxes=gates.flatMap(s=>(this.track.split(s)?[-3.6,3.6]:[-3.3,0,3.3]).map(l=>({s,l,...at(s,l),y:this.track.base(s,l),cool:0})))
  this.racers=Array.from({length:this.opt.solo?1:6},(_,i)=>{
   const idx=(this.opt.car+i)%6
   const s=this.opt.solo?-2:-2-Math.floor((5-i)/2)*3.65-(i%2?0:.36)
   const l=this.opt.solo?0:(i%2?-1:1)*1.72
   return {...at(s,l),spec:cars[idx],idx,i,s:wrap(s),dist:s,l,vx:0,vz:0,y:0,vy:0,steer:0,spin:0,speed:0,drift:0,gas:0,roll:0,boost:0,shield:0,item:-1,cool:0,aiUse:0,stuck:0,slip:0,ghost:0,ground:true,tilt:0,nextBurn:4+i*.87,energy:66,magnet:0,road:0,slope:0,alt:0,lap:1,lapAt:0,splits:[],finish:0,pad:0,wrong:0,hit:0,air:0}
  })
  this.player=this.racers[0]
 }
 get order(){return this.racers.slice().sort((a,b)=>a.finish&&b.finish?a.finish-b.finish:b.dist-a.dist)}
 reset(c=this.player){
  const l=this.track.split(c.s)?Math.sign(c.l||1)*3.35:0
  let p=this.track.at(c.s,l),road=this.track.base(c.s,l)
  const y=this.track.surf(c.s,l).h+.45
  Object.assign(c,p,{l,vx:0,vz:0,y,road,slope:this.track.pitch(c.s,l),alt:y-road,vy:0,speed:0,ground:false,air:0,tilt:0,spin:0,boost:0,steer:0,slip:0,stuck:0,wrong:0,ghost:1.6})
  this.fx('respawn',c)
 }
 give(c,item){c.item=item;c.aiUse=.55+Math.random()*2.3;this.fx('pick',c)}
 spin(c,dir){
  if(c.shield>0||c.ghost>0||c.spin>0||c.finish)return
  c.spin=.68;c.dir=dir;c.vx*=.39;c.vz*=.39
  this.fx('spin',c)
 }
 nitro(c=this.player){
  if(c.energy<33||c.finish||c.spin>0||c.boost>.25)return false
  c.energy-=33;c.boost=1.55
  this.fx('boost',c)
  return true
 }
 use(c=this.player){
  if(c.item<0||c.finish)return
  const item=c.item;c.item=-1
  if(item===0)c.boost=2.05
  if(item===1){
   this.pulses.push({x:c.x,y:c.y,z:c.z,t:0})
   for(const b of this.racers)if(b!==c&&hypot(b.x-c.x,b.z-c.z,b.y-c.y)<13)this.spin(b,b.l>c.l?1:-1)
  }
  if(item===2){
   const x=c.x-2*sin(c.h),z=c.z+2*cos(c.h)
   const q=this.track.nearest(x,z,c.s)
   this.oils.push({x,z,y:this.track.base(q.s,q.l),grade:this.track.pitch(q.s,q.l),h:q.h,owner:c,t:0})
  }
  if(item===3)c.shield=6
  if(item===4){
   c.ground=false
   c.vy=Math.max(c.vy,9.7+c.slope*(c.vx*Math.sin(c.h)-c.vz*Math.cos(c.h))*Math.cos(c.h-(c.heading??c.h)))
   c.y+=.11
  }
  if(item===5)c.magnet=7
  this.fx(['boost','pulse','oil','shield','jump','magnet'][item],c)
 }
 bot(c,dt){
  const {at,diff}=this.track
  const level=this.opt.level
  const look=clamp(3.2+c.speed*.31,3.2,10)
  const lane=clamp(2.5*sin(c.i*9.34+this.time*.62)+.65*cos(c.s*.095),-3,3)
  let target=lane
  for(const b of this.boxes)if(!b.cool&&c.item<0&&diff(b.s,c.s)>0&&diff(b.s,c.s)<14&&abs(b.l-lane)<1.65)target=b.l
  const [entry,exit,side]=this.track.fork
  if(c.s>entry-20&&c.s<exit-2){
   const choice=c.s>=entry?Math.sign(c.l||side):(c.i+c.lap)%2?side:-side
   target=choice*3.75
  }else if(this.track.belt(c.s+look))target=-2.72
  target=clamp(target,1.55-this.track.half(c.s+look),this.track.half(c.s+look)-1.55)
  const p=at(c.s+look,target),a=delta(Math.atan2(p.x-c.x,c.z-p.z)-c.h)
  let bend=abs(delta(at(c.s+6+c.speed*.52).h-at(c.s+1).h))
  const behind=clamp((this.player.dist-c.dist)/65,-1,1)
  if(c.energy>=33&&this.time>4&&c.speed>13&&c.ground&&bend<.19&&abs(a)<.18&&c.boost<=0&&this.time>c.nextBurn)this.nitro(c)
  const vmax=c.spec.speed*([.78,.93,1.025][level]+behind*.068+(c.i-3)*.011)
  const want=Math.min(vmax,(23.8+level*1.55)/(1+.55*bend+.29*abs(a)))
  c.stuck=c.speed<2&&this.time>2?c.stuck+dt:0
  if(c.stuck>1.5||c.wrong>1.8)this.reset(c)
  if(c.item!==-1&&c.aiUse<0&&(c.item!==1||this.racers.some(b=>b!==c&&hypot(b.x-c.x,b.z-c.z)<10)))this.use(c)
  return {steer:clamp(a*2.05,-1,1),gas:c.speed<want?1:c.speed>want+3?-1:0,drift:false}
 }
 move(c,u,dt){
  const {nearest,diff,length,surf,props,pads,half,base,pitch,split,vents}=this.track
  const v=c.spec
  for(const k of ['boost','shield','ghost','hit','pad','cool','magnet'])c[k]=Math.max(0,c[k]-dt)
  c.aiUse-=dt
  c.steer=mix(c.steer,u.steer,1-Math.exp(-dt*(u.steer?9:13)))
  let x=sin(c.h),z=-cos(c.h),f=c.vx*x+c.vz*z,side=-c.vx*z+c.vz*x
  const drift=!!u.drift&&f>5&&c.ground
  c.drift=mix(c.drift,+drift,1-Math.exp(-dt*9))
  const yaw=c.steer*v.turn*clamp(abs(f)/4.2)*Math.sign(f)*(1.13-.32*clamp(abs(f)/v.speed))*(1+c.drift*.41)*(c.ground?1:.32)
  if(c.spin>0){
   const t=Math.min(c.spin,dt)
   c.spin-=t;c.h+=c.dir*t*2*pi/.68;c.vx*=1-dt;c.vz*=1-dt
  }else{
   c.h+=yaw*dt
   x=sin(c.h);z=-cos(c.h)
   f=c.vx*x+c.vz*z;side=-c.vx*z+c.vz*x
   if(c.ground){
    const ground=this.track.ground(c.s,c.l)
    const sand=ground==='sand'
    const grip=sand?.69:ground==='slick'?.56:ground==='water'?.48:1
    const throttle=c.boost&&u.gas>=0?1:u.gas
    const limit=(throttle>=0?v.speed:9.5)*(c.boost?1.46:1)
    const a=throttle*f<0?26:c.boost?32:v.acc*(c.i?.88+.05*this.opt.level:1)
    if(throttle)f+=throttle*a*dt*clamp(1-(Math.max(0,throttle*f)/limit)**4,0,1)
    else f=Math.sign(f)*Math.max(0,abs(f)-dt*3.45)
    if(abs(f)>limit&&throttle*f>=0)f=mix(f,Math.sign(f)*limit,dt*2.35)
    f-=dt*12.2*c.slope*cos(c.h-(c.heading??c.h))
    f*=1-dt*(.035+c.drift*.39+(sand?.37:ground==='water'?.73:0))
    if(ground==='fast'||ground==='slow'){
     const force=(ground==='fast'?17:-12)*dt
     const dh=c.h-(c.heading??c.h)
     f+=force*cos(dh);side-=force*sin(dh)
    }
    if(drift&&abs(side)>2.6)c.energy=Math.min(99,c.energy+dt*19)
    side*=Math.exp(-dt*v.grip*grip*(1-.76*c.drift))
   }
   c.vx=f*x-side*z;c.vz=f*z+side*x
  }
  c.slip=side;c.gas=u.gas;c.roll+=f*dt
  c.x+=c.vx*dt;c.z+=c.vz*dt
  const p=nearest(c.x,c.z,c.s),change=diff(p.s,c.s)
  const lane=split(c.s)?Math.sign(c.l):Math.sign(p.l)
  c.dist+=change;c.s=p.s;c.l=p.l;c.heading=p.h
  c.wrong=change<-.018&&!c.spin?c.wrong+dt:0
  const bound=half(p.s)-.82
  if(split(p.s)){
   const sign=lane||this.track.fork[2]
   if(sign*c.l<1){
    const ex=sign-c.l
    c.x+=p.rx*ex;c.z+=p.rz*ex;c.l=sign
    this.bounce(c,p.rx*sign,p.rz*sign)
   }
  }
  if(abs(c.l)>bound){
   const sign=Math.sign(c.l),ex=(abs(c.l)-bound)*sign
   c.x-=p.rx*ex;c.z-=p.rz*ex;c.l=bound*sign
   this.bounce(c,-p.rx*sign,-p.rz*sign)
  }
  for(const o of props){
   const dx=c.x-o.x,dz=c.z-o.z,r=o.r+.69
   if(abs(dx)>r||abs(dz)>r||c.y-o.y>1.7)continue
   const d=hypot(dx,dz)||.01
   if(d<r){c.x+=dx*(r-d)/d;c.z+=dz*(r-d)/d;this.bounce(c,dx/d,dz/d)}
  }
  const {h:floor,slope}=surf(c.s,c.l)
  const lastRoad=c.road
  c.road=base(c.s,c.l);c.slope=pitch(c.s,c.l)
  // An updraft can also catch a car already in flight from the preceding ramp.
  const vent=vents.find(v=>abs(c.s-v.s)<v.r+1&&hypot(c.x-v.x,c.z-v.z)<v.r-.12)
  if(vent&&c.vent!==vent){
   c.vy=Math.max(c.vy,(c.road-lastRoad)/dt+11.45)
   c.energy=Math.min(99,c.energy+12)
   this.fx('wind',c)
  }
  c.vent=vent
  // Add downforce at the apex and limit relative lift over a sharp downhill crest.
  const roadV=(c.road-lastRoad)/dt
  c.vy-=(20+Math.max(0,c.alt-2.25)*24)*dt
  if(c.alt>2.4)c.vy=Math.min(c.vy,roadV+Math.max(0,3.87-c.alt)*8.5)
  c.y+=c.vy*dt
  if(c.y<=floor+.004){
   if(c.air>.24){c.energy=Math.min(99,c.energy+Math.min(25,c.air*21));this.fx('land',c)}
   c.y=floor;c.vy=clamp(slope*change/dt,-17,15);c.ground=true;c.air=0
  }else{c.ground=false;c.air+=dt}
  c.alt=c.y-c.road
  for(const b of pads)if(!c.pad&&abs(diff(p.s,b.s))<1.5&&abs(c.l-b.l)<1.65&&c.alt<.28){
   c.boost=Math.max(c.boost,1.28);c.pad=1.75;this.fx('boost',c)
  }
  for(const b of this.cells)if(!b.cool&&hypot(c.x-b.x,c.z-b.z,(c.y-b.y)*.6)<(c.magnet?6.5:1.52)){
   c.energy=Math.min(99,c.energy+33);b.cool=3;this.fx('charge',c)
  }
  c.tilt=mix(c.tilt,c.ground?Math.atan(slope)*cos(p.h-c.h):clamp(c.vy*.039,-.39,.42),dt*14)
  c.speed=hypot(c.vx,c.vz)
  for(const b of this.boxes)if(!b.cool&&c.item<0&&hypot(c.x-b.x,c.z-b.z)<(c.magnet?6:1.43)&&c.alt<3.35){
   b.cool=3.5
   const bonus=this.opt.solo?[0,0,4,5][Math.floor(Math.random()*4)]:
    Math.random()<(c.dist<this.order[0].dist-17?.4:.2)?0:1+Math.floor(Math.random()*5)
   this.give(c,bonus)
  }
  for(const o of this.oils)if(o.t<12&&(o.owner!==c||o.t>1.3)&&hypot(c.x-o.x,c.z-o.z)<1.64&&abs(c.y-o.y)<.55){this.spin(c,1);o.t=13}
  if(c.dist>=length*c.lap&&!c.finish){
   c.splits.push(this.time-c.lapAt);c.lapAt=this.time
   if(c.lap===this.opt.laps){c.finish=this.time;this.fx('finish',c)}
   else {c.lap++;this.fx('lap',c)}
  }
 }
 bounce(c,x,z){
  const vn=c.vx*x+c.vz*z
  if(vn<0){
   c.vx-=1.43*vn*x;c.vz-=1.43*vn*z
   if(vn< -4&&!c.hit){c.hit=.32;this.fx('crash',c)}
  }
 }
 step(dt,input){
  this.time+=dt
  for(const b of this.boxes)b.cool=Math.max(0,b.cool-dt)
  for(const b of this.cells)b.cool=Math.max(0,b.cool-dt)
  for(const o of [...this.oils,...this.pulses])o.t+=dt
  this.oils=this.oils.filter(o=>o.t<12)
  this.pulses=this.pulses.filter(o=>o.t<.56)
  for(const c of this.racers)if(!c.finish)this.move(c,c.i?this.bot(c,dt):input,dt)
  for(const a of this.racers)for(const b of this.racers){
   if(a.i>=b.i||a.ghost||b.ghost||a.finish||b.finish||abs(a.y-b.y)>1.16)continue
   const dx=a.x-b.x,dz=a.z-b.z,d=hypot(dx,dz)||.01
   if(d>1.78)continue
   const x=dx/d,z=dz/d,amount=(1.78-d)/2
   a.x+=x*amount;a.z+=z*amount;b.x-=x*amount;b.z-=z*amount
   const imp=Math.max(0,((b.vx-a.vx)*x+(b.vz-a.vz)*z)*.72)
   a.vx+=imp*x;a.vz+=imp*z;b.vx-=imp*x;b.vz-=imp*z
   if(imp>3&&!a.hit){a.hit=.28;this.fx('crash',a)}
  }
 }
}
