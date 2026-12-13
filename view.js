import {landmarks} from './landmarks.js'
import {courtyards} from './courtyards.js'
import {Film} from './film.js'
import {lightingRig,prepareLight,moveLights} from './daylight.js'
import {vehicle,studio} from './bodywork.js'
import * as T from 'three'
import {cars,delta,mix,clamp} from './sim.js'
import {makeRoad,makeFloor} from './road.js'
import {group,cyl,ring,box,flat,blob,batch,panel,label,sphere,paint} from './model.js'
import {store} from './store.js'
import {playspace} from './playspace.js'
import {horizon} from './horizon.js'
import {park,collectibles} from './park-view.js'
const pi=Math.PI
function battery(){
 const g=group()
 cyl(g,0x172e48,0,0,0,.383,1.12,12)
 cyl(g,flat(0x26f5ff),0,.046,0,.406,.787,12)
 cyl(g,flat(0x9fffff),0,.637,0,.167,.141,10)
 for(let i of [-1,1]){
  cyl(g,0xd3ffff,0,.5*i,0,.412,.086,12)
  box(g,0x043a57,0,.037,i*.406,.409,.111,.036)
  box(g,0x043a57,0,.037,i*.406,.123,.483,.036)
 }
 return batch(g)
}
function pickup(){
 let g=group()
 let m=label((c,w,h)=>{
  let grad=c.createLinearGradient(0,0,0,h)
  grad.addColorStop(0,'#ffed49');grad.addColorStop(1,'#ff9200');c.fillStyle=grad;c.fillRect(0,0,w,h)
  c.strokeStyle='#fff99b';c.lineWidth=12;c.strokeRect(4,4,w-8,h-8)
  c.fillStyle='#132240';c.textAlign='center';c.font='italic 900 192px Exo, Arial';c.fillText('?',w/2,189)
 },224,224)
 box(g,m,0,0,0,1.01,1.01,1.01,.078)
 return g
}
function lighting(g){
 g.add(new T.HemisphereLight(0xfffaff,0xb3c8eb,1.83))
 let sun=new T.DirectionalLight(0xffedcc,2.16);sun.position.set(6,13,7);g.add(sun)
 let rim=new T.DirectionalLight(0xaacfff,1.23);rim.position.set(-3,4,-9);g.add(rim)
}
export class View{
 constructor(canvas){
  this.r=new T.WebGLRenderer({canvas,antialias:true,alpha:true,powerPreference:'high-performance'})
  const r=this.r
  r.autoClear=true
  this.camera=new T.PerspectiveCamera(65,1,.092,475)
  this.mirror=this.camera.clone()
  this.ref=new T.WebGLRenderTarget(512,288)
  this.asphalt=makeFloor(this.ref.texture)
  this.scene=new T.Scene()
  this.scene.background=new T.Color(0xbddffa)
  this.scene.fog=new T.FogExp2(0xc6e4ff,.006)
  lighting(this.scene)
  lightingRig(this);this.film=new Film(r)
  this.hemi=this.scene.children[0]
  this.models=cars.map(vehicle)
  this.showroom=new T.Scene()
  lighting(this.showroom)
  this.scene.environment=this.showroom.environment=studio()
  const base=group(this.showroom)
  cyl(base,0x111e37,0,-.17,0,1.93,.26,64)
  cyl(base,0x354965,0,-.04,0,1.865,.064,64)
  ring(base,flat(0x3ed5ff),0,-.078,0,1.924,.022,64).rotation.x=pi/2
  ring(base,flat(0x7aade3),0,-.004,0,1.723,.011,64).rotation.x=pi/2
  batch(base)
  this.resize()
 }
 resize(){
  this.w=innerWidth;this.h=innerHeight
  const ultra=this.level===1,economy=this.level===2
  this.scale=Math.min(devicePixelRatio,ultra?2:economy?1:1.6,Math.sqrt((ultra?4200000:economy?1120000:2180000)/this.w/this.h))
  this.resolution()
 }
 resolution(){
  const W=Math.floor(this.w*this.scale),H=Math.floor(this.h*this.scale)
  this.r.setSize(W,H,false)
  this.asphalt.uniforms.size.value.set(W,H)
  const q=this.level===1?.62:.39
  this.ref.setSize(Math.max(1,Math.floor(W*q)),Math.max(1,Math.floor(H*q)))
  this.camera.aspect=W/H;this.camera.updateProjectionMatrix()
 }
 setup(race,img){
  if(this.track!==race.track){
   const track=this.track=race.track
   if(this.world){
    this.scene.remove(this.world)
    const textures=new Set(),mats=new Set(),geos=new Set()
    this.world.traverse(o=>{if(o.isMesh){geos.add(o.geometry);mats.add(o.material);if(o.material.map&&!o.material.map.userData.library)textures.add(o.material.map)}})
    geos.forEach(g=>g.dispose())
    mats.forEach(m=>{
     if(m===this.asphalt)return
     for(const key of ['map','mask'])m.uniforms?.[key]?.value.dispose()
     m.dispose()
    })
    textures.forEach(m=>m.dispose())
   }
   this.world=group(this.scene)
   horizon(this.world,track,this.asphalt.uniforms.time)
   this.park=track.open?park(this.world,track,img,this.asphalt):null
   this.stars=collectibles(this.world,track)
   this.floor=this.park?.floor||makeRoad(this.world,track,this.asphalt)
   this.fans=playspace(this.world,track)
   this.sections=this.park?.sections||store(this.world,img,track)
   if(!this.park)for(let chunk of this.sections)Object.assign(chunk,track.at(chunk.s))
   this.scene.background.setHex(track.sky)
   this.scene.fog.color.setHex(track.fog)
   this.asphalt.uniforms.fogCol.value.setHex(track.fog)
   this.details=track.open?courtyards(this.world,track):landmarks(this.world,track)
   prepareLight(this)
   const goal=pickup(),energy=battery()
   this.picks=race.boxes.concat(race.cells).map((b,i)=>{
    const fuel=i>=race.boxes.length
    const root=group(this.world,b.x,b.y,b.z,b.h),item=(fuel?energy:goal).clone()
    const ground=group(root)
    ground.rotation.x=Math.atan(track.pitch(b.s,b.l))
    root.add(item);blob(ground,0,0,1.82,1.82)
    ring(ground,flat(fuel?0x3afcff:0xffcd00),0,.054,0,.675,.036).rotation.x=pi/2
    return {root,item,fuel}
   })
  }
  if(!this.ready){
   this.oils=Array.from({length:16},()=>cyl(this.scene,paint(0x17172d,true),0,.037,0,1.41,.029,18))
   this.waves=Array.from({length:8},()=>ring(this.scene,flat(0x37eeff,{transparent:true}),0,.31,0,1,.037,40))
   this.skids=Array.from({length:110},()=>panel(this.scene,flat(0x12182b,{transparent:true,opacity:.57,depthWrite:false}),0,0,0,.23,.63,0,-pi/2))
   this.dust=Array.from({length:50},()=>sphere(this.scene,flat(0xffd382,{transparent:true,depthWrite:false}),0,0,0,.053))
   this.ready=true
  }
  this.fpsTime=0;this.frames=0;this.slow=false;this.stage=0
  this.resize()
  this.scene.fog.density=.0056;this.zone=null;this.hdg=race.player.h;this.hit=0;this.fov=this.w<this.h?76:62
  this.clock=0;this.skid=0;this.spark=0;this.lastSkid=0
  this.skids.concat(this.dust).forEach(m=>m.visible=false)
  this.models.forEach(m=>this.scene.remove(m.root))
  race.racers.forEach(c=>this.scene.add(this.models[c.idx].root))
 }
 garage(idx,angle){
  let model=this.models[idx],cam=this.camera
  this.models.forEach(m=>this.showroom.remove(m.root))
  this.showroom.add(model.root)
  model.root.position.set(0,0,0)
  model.root.rotation.y=angle
  model.car.position.y=0;model.car.rotation.set(0,0,0)
  model.shell.rotation.set(0,0,0);model.shell.position.y=0;model.car.visible=true
  model.halo.visible=model.shield.visible=model.flame.visible=false
  model.shade.rotation.set(-pi/2,0,0)
  model.aerial.rotation.set(-.1,0,0)
  model.shade.position.y=.01
  model.wheels.forEach(w=>{w.rotation.set(0,0,0);w.position.y=w.userData.radius})
  cam.position.set(2.9,1.76,-3.3);cam.lookAt(0,idx===2||idx===5?.79:.662,0)
  cam.fov=idx===2||idx===5||idx===8?47:41;cam.aspect=1.7;cam.updateProjectionMatrix()
  this.r.render(this.showroom,cam)
 }
 effect(type){
  if(type==='crash'||type==='spin'||type==='land')this.hit=type==='land'?.061:.137
 }
 render(race,dt,opt,look=false){
  const p=race.player,cam=this.camera,track=race.track
  if(this.level!==opt.quality){
   this.level=opt.quality;this.slow=false;this.stage=0
   this.resize()
  }
  const quality=opt.quality||(this.stage>=3?2:this.stage===2?4:3)
  const range=track.open?175:opt.quality===2||opt.quality===0&&this.slow?76:126
  for(const chunk of this.sections)chunk.g.visible=(p.x-chunk.x)**2+(p.z-chunk.z)**2<range*range
  let zone=track.zone(p.s)
  if(this.zone!==zone){
   this.zone=zone
   const special={cove:0x084463,express:0x403963,keys:0x6b3051,space:0x29295b,arcade:0x47295e,reef:0x007aa4,stock:0x8595ae,parking:0x495271,metro:0x384c67}
   const tint=special[zone.type]??(track.theme==='suburb'?0xffc695:track.fog)
   this.scene.fog.color.setHex(tint);this.asphalt.uniforms.fogCol.value.setHex(tint)
   this.density=special[zone.type]?.014:track.id===1?.0046:track.storm?.008:.0056
  }
  this.clock+=dt;this.hit*=Math.exp(-dt*8)
  this.details(this.clock,p)
  this.park?.animate(race,this.clock,quality)
  this.stars(race,this.clock)
  const flash=track.storm&&!opt.calm?Math.max(0,1-(race.time%13.7)*2.6):0
  const night=!!(track.night||track.id===1)
  const inside=['toys','market','stock','space','arcade','reef','parking','metro','pantry','cafe','keys','express','cove'].includes(zone.type)
  moveLights(this,race,night,inside,flash,quality)
  this.asphalt.uniforms.time.value=this.clock
  this.scene.fog.density=mix(this.scene.fog.density,this.density,1-Math.exp(-dt*7))
  this.asphalt.uniforms.fogDensity.value=this.scene.fog.density
  for(const f of this.fans){
   f.root.visible=track.open||Math.abs(track.diff(f.v.s,p.s))<94
   if(f.root.visible)f.animate(this.clock)
  }
  this.picks.forEach(({root,item,fuel},i)=>{
   const b=fuel?race.cells[i-race.boxes.length]:race.boxes[i]
   const depth=(b.x-p.x)*Math.sin(this.hdg)-(b.z-p.z)*Math.cos(this.hdg)
   root.visible=b.cool===0&&(track.open?Math.hypot(p.x-b.x,p.z-b.z)<77:Math.abs(track.diff(b.s,p.s))<77)&&(look?-depth:depth)>-.67
   if(!root.visible)return
   item.rotation.y=this.clock*1.9+i*.51;item.rotation.z=fuel?.25:0;item.position.y=1.05+.154*Math.sin(this.clock*3.4+i)
  })
  this.oils.forEach((m,i)=>{const o=race.oils[i];m.visible=!!o;if(o){m.position.set(o.x,o.y+.055,o.z);m.rotation.set(Math.atan(o.grade),-o.h,0,'YXZ')}})
  this.waves.forEach((m,i)=>{
   let o=race.pulses[i];m.visible=!!o
   if(!o)return
   m.position.set(o.x,o.y+.53,o.z);m.rotation.x=pi/2;m.scale.setScalar(.5+o.t*24);m.material.opacity=1-o.t*1.76
  })
  for(const c of race.racers){
   const m=this.models[c.idx]
   m.root.visible=Math.hypot(c.x-p.x,c.z-p.z)<95
   if(!m.root.visible)continue
   m.root.position.set(c.x,0,c.z);m.root.rotation.y=-c.h
   m.car.position.y=c.y+.009*Math.sin(c.roll*2)*clamp(c.speed/12)+Math.abs(Math.sin(c.twist))*.61+Math.abs(c.tip||0)*.76
   m.car.visible=!(c.ghost>0&&Math.sin(this.clock*25)>.64)
   const camber=track.open?-Math.atan(track.contact(c.x,c.z,c.h+pi/2).tilt):-Math.atan(c.slope)*Math.sin(c.h-(c.heading??c.h))
   m.car.rotation.set(c.tilt,0,c.twist+(c.tip||0)+camber*(c.ground?1:0))
   m.halo.visible=c.magnet>0;m.halo.rotation.z=Math.sin(this.clock*6)*.33
   m.shell.rotation.z=c.bank;m.shell.position.y=c.compression;m.shell.rotation.x=c.load
   m.aerial.rotation.x=-.095-c.speed*.008+Math.sin(this.clock*28)*c.speed*.002
   m.aerial.rotation.z=m.shell.rotation.z*2
   m.shield.visible=c.shield>0;m.flame.visible=c.boost>0
   m.flame.scale.z=1+Math.random()
   const surface=track.open?track.contact(c.x,c.z,c.h):track.surf(c.s,c.l)
   m.shade.position.y=surface.h+.049
   m.shade.rotation.set(-pi/2+Math.atan(surface.slope),track.open?0:c.h-(c.heading??c.h),0,'YXZ')
   m.wheels.forEach((w,i)=>{
    const front=w.position.z<0,drive=c.spec.drive
    const powered=drive==='FWD'?front:drive==='RWD'?!front:true
    w.position.y=w.userData.radius+c.suspension[i].z
    w.rotation.set(-(c.roll+(powered?c.axle:0))/w.userData.radius,front?-c.steer*([0,2,4].includes(c.idx)?.41:.185):0,0,'YXZ')
   })
  }
  const surface=p.surface||track.ground(p.s,p.l)
  const spray=p.ground&&p.alt<.12&&p.speed>5&&['water','sand','wet','dirt','gravel'].includes(surface)
  if(!spray&&(Math.abs(p.slip)>6.6||p.drift>.42||p.spin)&&p.speed>3&&p.ground&&p.alt<.05&&this.clock-this.lastSkid>.026){
   this.lastSkid=this.clock
   for(let i of [-1,1]){
    let v=this.skids[this.skid++%this.skids.length]
    v.visible=true;v.material.opacity=.56
    v.position.set(p.x+Math.cos(p.h)*.78*i-Math.sin(p.h)*.67,p.road+.051-p.slope*.67*Math.cos(p.h-(p.heading??p.h))+p.slope*i*.78*Math.sin((p.heading??p.h)-p.h),p.z+Math.sin(p.h)*.78*i+Math.cos(p.h)*.67)
    v.rotation.set(-pi/2+Math.atan(p.slope)*Math.cos(p.h-(p.heading??p.h)),-p.h,0,'YXZ')
   }
  }
  for(let m of this.skids)if(m.visible&&(m.material.opacity-=dt*.115)<.02)m.visible=false
  if(spray||this.hit>.047||p.boost>0||p.drift>.53){
   for(let i of [-1,1]){
    const m=this.dust[this.spark++%this.dust.length]
    m.visible=true;m.material.color.setHex(spray?surface==='water'||surface==='wet'?0xaeffff:0xffc677:p.boost?0x49faff:this.hit>.047?0xffbd12:0xe8f6ff)
    m.position.set(p.x+Math.cos(p.h)*.74*i-Math.sin(p.h),p.y+.281,p.z+Math.sin(p.h)*.74*i+Math.cos(p.h))
    m.material.opacity=spray?.64:.91;m.scale.setScalar(spray?.065+Math.random()*.108:p.drift>.51?.16:.048)
    m.userData={x:Math.random()*4-2,y:Math.random()*3.9,z:Math.random()*4-2}
   }
  }
  for(const m of this.dust)if(m.visible){
   m.position.x+=m.userData.x*dt;m.position.z+=m.userData.z*dt
   m.position.y+=m.userData.y*dt;m.userData.y-=dt*6
   if((m.material.opacity-=dt*2.35)<0)m.visible=false
  }
  if(!p.spin&&!this.photo)this.hdg+=delta(p.h-this.hdg)*(1-Math.exp(-dt*10))
  let h=this.hdg+(look?pi:0),portrait=this.w<this.h
  const dist=(portrait?8.65:7.76)+(opt.cam?1.69:0)+clamp(p.speed/26)*.83
  let x=Math.sin(h),z=-Math.cos(h)
  let cx=p.x-x*dist,cz=p.z-z*dist,q=track.nearest(cx,cz,p.s,true)
  const limit=track.half(q.s)-.61
  let lateral=clamp(q.l,-limit,limit)
  if(track.split(q.s)&&track.split(p.s)&&Math.sign(p.l)*lateral<.64)lateral=.64*Math.sign(p.l)
  let corr=track.open?0:q.l-lateral
  cx-=corr*q.rx;cz-=corr*q.rz
  if(track.open){
   // Pull the chase camera in before a wall goes between the player and the lens.
   let wanted=dist
   for(let d=1.65;d<dist;d+=.47){
    const X=p.x-x*d,Z=p.z-z*d
    if(Math.abs(X)>track.bounds.x-.8||Math.abs(Z)>track.bounds.z-.8||
     track.solids.some(o=>o.h>2&&Math.abs(X-o.x)<o.w/2+.73&&Math.abs(Z-o.z)<o.d/2+.73)){
     wanted=Math.max(1.6,d-.6);break
    }
   }
   this.gap=Math.min(wanted,(this.gap??dist)+dt*18)
   cx=p.x-x*this.gap;cz=p.z-z*this.gap
  }
  const along=Math.cos(h-(p.heading??p.h)),reach=5.1
  const behind=track.open?track.terrain(cx,cz):track.base(q.s,lateral)
  const ahead=track.open?track.terrain(p.x+x*reach,p.z+z*reach):track.base(p.s+reach*along,p.l)
  const lift=clamp(p.alt,0,track.open?7:5)
  // Keep the camera above a launch ramp even after a sideways landing or a respawn.
  let clear=0
  for(let i=0;i<4;i++){
   const f=i*.18
   const u=track.nearest(mix(cx,p.x,f),mix(cz,p.z,f),p.s,true)
   const floor=track.open?track.contact(mix(cx,p.x,f),mix(cz,p.z,f)):track.surf(u.s,u.l)
   if(floor.ramp)clear=Math.max(clear,(floor.h+.52-(p.y+.68)*f)/(1-f)-behind)
  }
  if(track.open)for(let i=4;i<10;i++){
   const f=i*.077+.24
   const floor=track.contact(mix(cx,p.x,f),mix(cz,p.z,f))
   if(floor.ramp)clear=Math.max(clear,(floor.h+.52-(p.y+.68)*f)/(1-f)-behind)
  }
  let cap=Math.min(8.46,3.91+Math.max(0,Math.abs(track.diff(q.s,0))-1.4)*.48)
  for(const gate of track.zones)cap=Math.min(cap,5.49+Math.max(0,Math.abs(track.diff(q.s,gate.s))-1.6)*.46)
  if(track.open){
   cap=Math.min(9.5,3.86+Math.max(0,Math.abs(track.diff(q.s,0))-1.5)*.46)
   if(track.theme==='suburb'&&Math.abs(cx+54)<20)cap=Math.min(cap,3.53+Math.max(0,Math.abs(cz+35)-10)*.4)
  }
  const y=behind+Math.min(cap,Math.max(clear,(portrait?4.05:track.open?3.14:3.66)+(opt.cam?1.43:0)+lift*.74))
  cam.position.set(cx+(Math.random()-.5)*this.hit,Math.max(behind+1.36,y)+(Math.random()-.5)*this.hit,cz)
  const aim=track.open?reach*clamp((this.gap-1.4)/5):reach
  cam.lookAt(p.x+x*aim,mix(p.road,ahead,aim/reach)+lift*.71+(portrait?.71:opt.cam?.35:.58),p.z+z*aim)
  cam.rotateZ(-p.steer*.023*clamp(p.speed/13))
  this.fov=mix(this.fov,(portrait?76:61)+clamp(p.speed/21)*7+(p.boost?9:0),1-Math.exp(-dt*6))
  cam.fov=this.fov;cam.aspect=this.w/this.h;cam.updateProjectionMatrix()
  if(this.photo){
   const {yaw,pitch,distance}=this.photo
   const phi=p.h+yaw,dx=Math.sin(phi)*Math.cos(pitch),dz=-Math.cos(phi)*Math.cos(pitch)
   const y=p.y+.64
   let gap=distance
   if(track.open){
    for(let step=1.45;step<distance;step+=.18){
     const a=p.x-dx*step,b=p.z-dz*step
     if(track.solids.some(o=>o.h+o.y>y+Math.sin(pitch)*step&&Math.abs(o.x-a)<o.w*.5+.36&&Math.abs(o.z-b)<o.d*.5+.36)){
      gap=Math.max(1.45,step-.21);break
     }
    }
   }
   cam.position.set(p.x-dx*gap,y+Math.sin(pitch)*gap,p.z-dz*gap)
   if(track.open)cam.position.y=Math.max(cam.position.y,track.terrain(cam.position.x,cam.position.z)+.26)
   cam.lookAt(p.x,y,p.z);cam.fov=portrait?58:39;cam.updateProjectionMatrix()
   this.photo.focus=gap
  }
  this.asphalt.uniforms.planeY.value=p.road
  const reflect=Math.abs(p.slope)<.19&&quality!==2&&quality!==4&&!['beach','yard','cabinet','cliff','blocks','roof','garden'].includes(zone.type)&&(!track.open||['street','wet','cosmos','ice','marble','water','tile','teak','wood'].includes(surface))
  this.asphalt.uniforms.reflect.value=reflect?1:0
  if(reflect){
   let mir=this.mirror;mir.copy(cam);mir.position.y=2*p.road-cam.position.y
   cam.getWorldDirection(this.dir??=new T.Vector3())
   this.dir.y*=-1;mir.lookAt(this.dir.add(mir.position))
   if(!this.photo)mir.rotateZ(p.steer*.023*clamp(p.speed/13))
   this.floor.visible=false;this.r.setRenderTarget(this.ref);this.r.render(this.scene,mir);this.r.setRenderTarget(null);this.floor.visible=true
  }
  this.film.render(this,night,quality,p.speed,this.sunDirection,opt.calm)
  if(dt>0&&opt.quality===0){
   this.fpsTime+=dt;this.frames++
   if(this.fpsTime>2.2){
    if(this.frames/this.fpsTime<(this.stage===2?23:35)){
     this.slow=true
     if(this.stage<3)this.stage++
     if(this.scale>.78){this.scale=Math.max(.76,this.scale*.84);this.resolution()}
    }
    this.frames=0;this.fpsTime=0
   }
  }
 }
}
