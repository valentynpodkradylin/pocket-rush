import {courses,clamp,mix,width,delta} from './courses.js'
export {courses,clamp,mix,width,delta}
export const cars=[
 {name:'SPARK',num:'07',color:0xf52314,accent:0xffcc17,style:0,speed:23.8,acc:14.6,grip:6.1,turn:2.64},
 {name:'VECTOR',num:'12',color:0x1468f6,accent:0xecfcff,style:1,speed:25.7,acc:12.9,grip:5.4,turn:2.50},
 {name:'GECKO',num:'33',color:0x65db12,accent:0x162833,style:2,speed:22.6,acc:16.8,grip:7.7,turn:2.82},
 {name:'COMET',num:'05',color:0x9836fa,accent:0x2cf9ee,style:0,speed:24.6,acc:15.4,grip:4.8,turn:2.53},
 {name:'WASP',num:'21',color:0xffc212,accent:0x212133,style:1,speed:23.6,acc:16.1,grip:6.9,turn:2.67},
 {name:'GLACIER',num:'88',color:0xe7f5ff,accent:0x00a4db,style:2,speed:24.9,acc:13.8,grip:6.6,turn:2.58},
 {name:'MANGO',num:'61',color:0xff7620,accent:0x111b32,speed:26.4,acc:13.9,grip:4.6,turn:2.41},
 {name:'MINT',num:'19',color:0x20d6aa,accent:0xffebc6,speed:22.45,acc:17.5,grip:6.1,turn:2.98},
 {name:'RELAY',num:'42',color:0x49b5ee,accent:0xffedaa,speed:23.7,acc:13.5,grip:6.3,turn:2.46}
]
cars.forEach((c,i)=>{
 c.drive=['4WD','FWD','4WD','RWD','RWD','6WD','RWD','FWD','4WD'][i]
 c.mass=[1,.93,1.42,.88,.82,1.64,1.23,.78,1.27][i]
 c.spring=[.86,1.2,.68,1.45,.9,.81,1.07,.96,.75][i]
})
export const items=['Турбо','Импульс','Масло','Щит','Прыжок','Магнит']
export const carTypes=['Багги','Купе GT','Монстр-трак','Гоночный GT','Багги','Рейдовый 6×6','Маслкар','Хэтчбек','Фургон']
export const tires=['Шипы','Слики','Ёлочка','Полуслики','Разноширокие','Грунтовые','Широкие','Городские','Туринг']
const pi=Math.PI, {cos,sin,hypot,abs}=Math
export class Race{
 constructor(options,fx=()=>{}){
  this.opt={track:0,laps:3,level:1,car:0,...options}
  this.track=courses[this.opt.track]
  this.free=!!this.opt.free
  if(this.free)this.opt.solo=true
  this.stars=(this.track.stars||[.09,.27,.44,.69,.87].map((u,i)=>{
   const s=u*this.track.length,l=(i%2?1:-1)*(this.track.half(s)-1.25)
   return {...this.track.at(s,l),y:this.track.surf(s,l).h,s,l}
  })).map((a,i)=>({...a,i,found:!!(this.opt.found&(1<<i))}))
  const {gates,at,wrap}=this.track
  this.cells=this.track.cells.map(b=>({...b,cool:0}))
  this.fx=fx;this.time=0;this.oils=[];this.pulses=[]
  this.boxes=gates.flatMap(s=>(this.track.split(s)?[-3.6,3.6]:[-3.3,0,3.3]).map(l=>({s,l,...at(s,l),y:this.track.base(s,l),cool:0})))
  const section=this.free&&this.track.zones[this.opt.section]
  let start=this.free?0:-2
  if(section&&section.i>0){
   // Keep the car on flat ground and away from items at a free drive start.
   for(let s=section.s+4;s<section.end-3;s++){
    const p=at(s)
    if(this.track.ramps.some(r=>Math.abs(this.track.diff(s,r.s))<12))continue
    if(this.track.vents.some(v=>hypot(p.x-v.x,p.z-v.z)<v.r+2))continue
    if(this.track.pads.some(v=>Math.abs(this.track.diff(s,v.s))<4)||gates.some(g=>Math.abs(this.track.diff(s,g))<3))continue
    if(this.track.split(s)||this.track.surf(s,0).ramp)continue
    start=s;break
   }
  }
  this.racers=Array.from({length:this.opt.solo?1:6},(_,i)=>{
   const idx=(this.opt.car+i)%cars.length
   const s=this.opt.solo?start:-2-Math.floor((5-i)/2)*3.65-(i%2?0:.36)
   const l=this.opt.solo?0:(i%2?-1:1)*1.72
   return {...at(s,l),spec:cars[idx],idx,i,s:wrap(s),dist:s,l,vx:0,vz:0,y:0,vy:0,steer:0,spin:0,speed:0,drift:0,gas:0,roll:0,boost:0,shield:0,item:-1,cool:0,aiUse:0,stuck:0,slip:0,ghost:0,ground:true,tilt:0,nextBurn:4+i*.87,energy:66,magnet:0,road:0,slope:0,alt:0,lap:1,lapAt:0,splits:[],finish:0,pad:0,wrong:0,hit:0,air:0}
  })
  this.player=this.racers[0]
  for(const c of this.racers){
   c.y=c.road=this.track.base(c.s,c.l)
   c.next=0;c.lost=0;c.compression=0;c.springV=0;c.bank=0;c.axle=0;c.load=0;c.twist=0;c.flip=0;c.trick=0
   c.suspension=Array.from({length:c.idx===5?6:4},()=>({z:0,v:0}))
  }
 }
 get order(){return this.racers.slice().sort((a,b)=>a.finish&&b.finish?a.finish-b.finish:b.dist-a.dist)}
 reset(c=this.player){
  if(this.track.open&&!this.free)c.s=this.track.wrap((c.next?this.track.checkpoints[c.next-1].s:0)+1)
  c.lost=c.flip=c.twist=c.compression=c.springV=c.trick=0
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
   this.oils.push({x,z,y:this.track.open?this.track.terrain(x,z):this.track.base(q.s,q.l),grade:this.track.pitch(q.s,q.l),h:q.h,owner:c,t:0})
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
  const [entry,exit,side]=this.track.forks.find(([a,b])=>c.s>a-20&&c.s<b-2)||[]
  if(c.s>entry-20&&c.s<exit-2){
   const choice=c.s>=entry?Math.sign(c.l||side):(c.i+c.lap)%2?side:-side
   target=choice*3.75
  }else if(this.track.belt(c.s+look))target=-2.72
  target=clamp(target,1.55-this.track.half(c.s+look),this.track.half(c.s+look)-1.55)
  if(this.track.open){
   // Set up an outside line before a takeoff followed by a tight bend.
   for(const ramp of this.track.ramps){
    const gap=diff(ramp.s,c.s)
    if(gap> -ramp.len&&gap<27&&Math.max(abs(delta(at(ramp.s+26).h-at(ramp.s).h)),abs(delta(at(ramp.s+40).h-at(ramp.s+15).h)))>.42)target=-Math.sign(ramp.l)*2.74
   }
  }
  const aim=this.track.checkpoints?.[c.next]
  const missed=aim&&(diff(aim.s,c.s)<-2||abs(diff(aim.s,c.s))>50||abs(c.l)>9)
  const p=missed?aim:at(c.s+look,target),a=delta(Math.atan2(p.x-c.x,c.z-p.z)-c.h)
  c.lost=missed?c.lost+dt:0
  let bend=abs(delta(at(c.s+6+c.speed*.52).h-at(c.s+1).h))
  const turnAhead=this.track.open?Math.abs(delta(at(c.s+31).h-at(c.s+4).h)):0
  if(this.track.open){
   // Anticipate the bend after the landing even when a previous bend cancels it out.
   const next=Math.abs(delta(at(c.s+43).h-at(c.s+21).h))
   bend=Math.max(bend*1.3,.97*turnAhead,.89*next)
  }
  const behind=clamp((this.player.dist-c.dist)/65,-1,1)
  if(c.energy>=33&&this.time>4&&c.speed>13&&c.ground&&turnAhead<.33&&bend<.19&&abs(a)<.18&&c.boost<=0&&this.time>c.nextBurn)this.nitro(c)
  const vmax=c.spec.speed*([.78,.93,1.025][level]+behind*.068+(c.i-3)*.011)
  const want=Math.min(vmax,(23.8+level*1.55)/(1+.55*bend+.29*abs(a)))
  c.stuck=c.speed<2&&this.time>2?c.stuck+dt:0
  if(c.stuck>1.5||c.wrong>1.8||c.lost>2.6)this.reset(c)
  if(c.item!==-1&&c.aiUse<0&&(c.item!==1||this.racers.some(b=>b!==c&&hypot(b.x-c.x,b.z-c.z)<10)))this.use(c)
  return {steer:clamp(a*2.05,-1,1),gas:c.speed<want?1:c.speed>want+(this.track.open?1.35:3)?-1:0,drift:false}
 }
 move(c,u,dt){
  const {nearest,diff,length,surf,props,pads,half,base,pitch,split,vents}=this.track
  const v=c.spec
  const t=this.track,oldSpeed=c.speed
  for(const k of ['boost','shield','ghost','hit','pad','cool','magnet'])c[k]=Math.max(0,c[k]-dt)
  c.aiUse-=dt
  c.steer=mix(c.steer,u.steer,1-Math.exp(-dt*(u.steer?9:13)))
  let x=sin(c.h),z=-cos(c.h),f=c.vx*x+c.vz*z,side=-c.vx*z+c.vz*x
  const drift=!!u.drift&&f>5&&c.ground
  c.drift=mix(c.drift,+drift,1-Math.exp(-dt*9))
  const drive=v.drive==='FWD'?-.08:v.drive==='RWD'?.085:0
  const yaw=c.steer*v.turn*clamp(abs(f)/4.2)*Math.sign(f)*(1.13-.32*clamp(abs(f)/v.speed))*(1+c.drift*.41)*(c.ground?1+drive*Math.max(0,u.gas):.32)
  if(c.spin>0){
   const t=Math.min(c.spin,dt)
   c.spin-=t;c.h+=c.dir*t*2*pi/.68;c.vx*=1-dt;c.vz*=1-dt
  }else{
   c.h+=yaw*dt
   x=sin(c.h);z=-cos(c.h)
   f=c.vx*x+c.vz*z;side=-c.vx*z+c.vz*x
   if(c.ground){
    const ground=t.open?(c.surface||t.material(c.x,c.z)):t.ground(c.s,c.l)
    const sand=ground==='sand'
    const grip=({sand:.69,slick:.56,water:.48,grass:.71,dirt:.76,gravel:.73,wet:.62,tile:.71,pitch:1.19,rug:1.14})[ground]??1
    const throttle=c.boost&&u.gas>=0?1:u.gas
    const limit=(throttle>=0?v.speed:9.5)*(c.boost?1.46:1)
    const a=throttle*f<0?26:c.boost?32:v.acc*(c.i?.88+.05*this.opt.level:1)
    if(throttle)f+=throttle*a*dt*clamp(1-(Math.max(0,throttle*f)/limit)**4,0,1)
    else f=Math.sign(f)*Math.max(0,abs(f)-dt*3.45)
    if(abs(f)>limit&&throttle*f>=0)f=mix(f,Math.sign(f)*limit,dt*2.35)
    if(throttle||abs(f)>.08)f-=dt*12.2*c.slope*(t.open?1:cos(c.h-(c.heading??c.h)))
    else f=0
    const loss=({sand:.37,water:.73,grass:.5,gravel:.22,dirt:.16,rug:.19})[ground]||0
    f*=1-dt*(.035+c.drift*.39+loss*(drive===0?.74:1))
    if(ground==='fast'||ground==='slow'){
     const force=(ground==='fast'?17:-12)*dt
     const dh=c.h-(c.heading??c.h)
     f+=force*cos(dh);side-=force*sin(dh)
    }
    if(drift&&abs(side)>2.6)c.energy=Math.min(99,c.energy+dt*19)
    side*=Math.exp(-dt*v.grip*grip*(1-.76*c.drift)*(1-drive*abs(c.steer)*1.8))
   }
   c.vx=f*x-side*z;c.vz=f*z+side*x
  }
  c.slip=side;c.gas=u.gas;c.roll+=f*dt
  c.axle+=dt*(u.gas>0?Math.max(0,8-abs(f))+abs(side)*.52:0)
  c.x+=c.vx*dt;c.z+=c.vz*dt
  if(t.open)this.obstacles(c)
  const p=nearest(c.x,c.z,c.s),change=diff(p.s,c.s)
  const lane=split(c.s)?Math.sign(c.l):Math.sign(p.l)
  if(!t.open)c.dist+=change
  c.s=p.s;c.l=p.l;c.heading=p.h
  if(t.open){
   c.surface=t.material(c.x,c.z,p)
   if(!this.free){
    const goal=t.checkpoints[c.next],gap=hypot(c.x-goal.x,c.z-goal.z)
    const last=c.next===t.checkpoints.length-1
    const crossed=last?gap<goal.r&&diff(p.s,0)>=0&&change>0&&change<3:gap<goal.r
    c.dist=length*(c.lap-1)+goal.s-Math.max(.01,gap)
    if(c.next===0&&diff(p.s,0)<0)c.dist=Math.min(c.dist,(c.lap-1)*length+diff(p.s,0))
    if(crossed){
     c.next=last?0:c.next+1
     if(last)c.dist=length*c.lap
    }
   }
  }
  c.wrong=change<-.018&&!c.spin?c.wrong+dt:0
  const bound=half(p.s)-.82
  if(split(p.s)){
   const sign=lane||this.track.forkAt(p.s)[2]
   if(sign*c.l<1){
    const ex=sign-c.l
    c.x+=p.rx*ex;c.z+=p.rz*ex;c.l=sign
    this.bounce(c,p.rx*sign,p.rz*sign)
   }
  }
  if(!t.open&&abs(c.l)>bound){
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
  if(!t.open&&t.ground(c.s,c.l)==='keys'&&c.ground){
   const key=Math.floor((c.s-440)/3)
   if(key!==c.note){c.note=key;this.fx('note',c)}
  }else c.note=null
  const touch=t.open?t.contact(c.x,c.z,c.h):surf(c.s,c.l)
  const {h:floor,slope}=touch
  const lastRoad=c.road
  c.road=t.open?t.terrain(c.x,c.z):base(c.s,c.l);c.slope=t.open?touch.tilt:pitch(c.s,c.l)
  // An updraft can also catch a car already in flight from the preceding ramp.
  const vent=vents.find(v=>(t.open||abs(c.s-v.s)<v.r+1)&&hypot(c.x-v.x,c.z-v.z)<v.r-.12)
  if(vent&&c.vent!==vent){
   c.vy=Math.max(c.vy,(c.road-lastRoad)/dt+11.45)
   c.energy=Math.min(99,c.energy+12)
   this.fx('wind',c)
  }
  c.vent=vent
  // Add downforce at the apex and limit relative lift over a sharp downhill crest.
  const roadV=(c.road-lastRoad)/dt
  const maxAir=t.open?6.9:3.87
  c.vy-=(20+Math.max(0,c.alt-maxAir+1.62)*24)*dt
  if(c.alt>maxAir-1.47)c.vy=Math.min(c.vy,roadV+Math.max(0,maxAir-c.alt)*8.5)
  c.y+=c.vy*dt
  if(c.y<=floor+.004){
   if(c.air>.15){
    c.springV=-clamp((roadV-c.vy)*.27,.65,4.1)
    if(c.air>.24){c.energy=Math.min(99,c.energy+Math.min(25,c.air*21));this.fx('land',c)}
   }
   c.y=floor;c.vy=clamp(slope*(t.open?f:change/dt),-17,15);c.ground=true;c.air=0
  }else{c.ground=false;c.air+=dt}
  c.alt=c.y-c.road
  for(const b of pads)if(!c.pad&&(t.open?hypot(c.x-b.x,c.z-b.z)<1.92:abs(diff(p.s,b.s))<1.5&&abs(c.l-b.l)<1.65)&&c.alt<.28){
   c.boost=Math.max(c.boost,1.28);c.pad=1.75;this.fx('boost',c)
  }
  for(const b of this.cells)if(!b.cool&&hypot(c.x-b.x,c.z-b.z,(c.y-b.y)*.6)<(c.magnet?6.5:1.52)){
   c.energy=Math.min(99,c.energy+33);b.cool=3;this.fx('charge',c)
  }
  c.tilt=mix(c.tilt,c.ground?Math.atan(slope)*(t.open?1:cos(p.h-c.h)):clamp(c.vy*.039,-.39,.42),dt*14)
  c.speed=hypot(c.vx,c.vz)
  this.springs(c,u,dt,oldSpeed)
  if(this.free)for(let a of this.stars)if(!a.found&&hypot(c.x-a.x,c.z-a.z,c.y-a.y)<2.13){a.found=true;c.energy=99;this.fx('star',c)}
  for(const b of this.boxes)if(!b.cool&&c.item<0&&hypot(c.x-b.x,c.z-b.z)<(c.magnet?6:1.43)&&c.alt<3.35){
   b.cool=3.5
   const bonus=this.opt.solo?[0,0,4,5][Math.floor(Math.random()*4)]:
    Math.random()<(c.dist<this.order[0].dist-17?.4:.2)?0:1+Math.floor(Math.random()*5)
   this.give(c,bonus)
  }
  for(const o of this.oils)if(o.t<12&&(o.owner!==c||o.t>1.3)&&hypot(c.x-o.x,c.z-o.z)<1.64&&abs(c.y-o.y)<.55){this.spin(c,1);o.t=13}
  if(!this.free&&c.dist>=length*c.lap&&!c.finish){
   c.splits.push(this.time-c.lapAt);c.lapAt=this.time
   if(c.lap===this.opt.laps){c.finish=this.time;this.fx('finish',c)}
   else {c.lap++;this.fx('lap',c)}
  }
 }
 obstacles(c){
  const t=this.track,r=.84
  for(const axis of ['x','z']){
   const a=t.bounds[axis]-r
   if(abs(c[axis])>a){
    const sign=Math.sign(c[axis]);c[axis]=a*sign
    this.bounce(c,axis==='x'?-sign:0,axis==='z'?-sign:0)
   }
  }
  for(const o of t.solids){
   const dx=c.x-o.x,dz=c.z-o.z
   const ex=o.w/2+r-abs(dx),ez=o.d/2+r-abs(dz)
   if(ex<=0||ez<=0||c.y>o.y+o.h)continue
   const x=ex<ez?Math.sign(dx)||1:0,z=ex<ez?0:Math.sign(dz)||1
   c.x+=x*ex;c.z+=z*ez;this.bounce(c,x,z)
  }
  for(const a of t.ramps){
   const dx=c.x-a.x,dz=c.z-a.z
   const f=dx*a.rz-dz*a.rx,l=dx*a.rx+dz*a.rz
   if(f<0||f>=a.len||abs(l)>=a.w/2)continue
   if(c.y+.43>=t.terrain(c.x,c.z)+a.y*f/a.len)continue
   const end=a.len-f,side=a.w/2-abs(l),n=Math.sign(l)||1
   const x=end<side?a.rz:a.rx*n,z=end<side?-a.rx:a.rz*n
   c.x+=x*(Math.min(end,side)+.04);c.z+=z*(Math.min(end,side)+.04)
   this.bounce(c,x,z)
  }
  if(t.hose&&abs(c.x-t.hose.x)<13&&abs(c.z-t.hose.at(c.x))<.39&&c.ground&&!c.bump){
   c.vx*=.82;c.vz*=.82;c.springV=-1.6;c.vy=2+Math.min(3,c.speed*.17)
   c.bump=.4;this.fx('bump',c)
  }
  c.bump=Math.max(0,(c.bump||0)-.01)
 }
 springs(c,u,dt,was){
  const rate=c.spec.spring
  c.springV+=(-295*rate*c.compression-16*c.springV)*dt
  c.compression=clamp(c.compression+c.springV*dt,-.113,.103)
  c.load=mix(c.load,clamp((c.speed-was)/dt*.003,-.093,.053),dt*13)
  c.bank=mix(c.bank,clamp(c.steer*c.speed*.0065/rate,-.22,.22),dt*9)
  // Roll about the two loaded wheels after a hard side impact.
  c.tip=mix(c.tip||0,0,dt*5.5)
  const rough=['grass','gravel','dirt','moon','rail'].includes(c.surface)
  for(let i=0;i<c.suspension.length;i++){
   const w=c.suspension[i],side=i%2?1:-1,axle=i<2?-1:1
   const stretch=c.ground?(rough?.042:.009)*sin(c.roll*(2.9+i*.04)+i*1.76)*clamp(c.speed/7):-.085
   w.v+=((stretch-w.z-c.bank*side*.15-c.load*axle*.28)*380*rate-23*w.v)*dt
   w.z=clamp(w.z+w.v*dt,-.113,.095)
  }
  if(!c.ground&&c.air>.13&&u.drift&&abs(u.steer)>.5&&c.alt>1.65&&!c.flip&&!c.trick){
   c.trick=1;c.flip=Math.sign(u.steer)*.66
  }
  if(c.flip){
   c.twist=Math.sign(c.flip)*2*pi*(1-abs(c.flip)/.66)
   c.flip=Math.sign(c.flip)*Math.max(0,abs(c.flip)-dt)
   if(!c.flip){c.twist=0;c.energy=Math.min(99,c.energy+20);this.fx('trick',c)}
  }
  if(c.ground)c.trick=0
 }
 bounce(c,x,z){
  const vn=c.vx*x+c.vz*z
  if(vn<0){
   c.vx-=1.43*vn*x;c.vz-=1.43*vn*z
   if(vn< -4&&!c.hit){
    c.hit=.32
    if(c.ground&&vn< -8)c.tip=clamp((x*cos(c.h)+z*sin(c.h))*vn*.033/c.spec.mass,-.61,.61)
    this.fx('crash',c)
   }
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
   const sum=a.spec.mass+b.spec.mass
   a.vx+=imp*x*2*b.spec.mass/sum;a.vz+=imp*z*2*b.spec.mass/sum
   b.vx-=imp*x*2*a.spec.mass/sum;b.vz-=imp*z*2*a.spec.mass/sum
   if(imp>3&&!a.hit){a.hit=.28;this.fx('crash',a)}
  }
 }
}
