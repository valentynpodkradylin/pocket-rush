import {greenery} from './greenery.js'
import {cedar} from './craft.js'
import * as T from 'three'
import {group,mesh,box,cyl,ring,label,flat,batch,sphere,panel} from './model.js'
import {prop,masonry} from './miniatures.js'
import {artKit,bridge,balloons,tree,flagline} from './store.js'
import {paving} from './paving.js'
import {trainX,clamp,delta} from './sim.js'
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
  const a=axis?113:100,d=axis?100:113,r=group(g,0,0,0,i*pi/2)
  if(t.inside&&k!=='glass'){
   const color={shop:0xa6c1ca,orbit:0x141635,gallery:0xd09d6f,play:0x3076ad}[k]
   box(r,color,0,high/2-2,-d,a*2+2,high+5,1)
   for(let y of [1,10,29])box(r,k==='orbit'?0x3d2193:0xffecae,0,y,-d+.6,2*a,.73,.47)
   for(let j=-5;j<=5;j++){
    if(k==='orbit'){
     for(let n=0;n<36;n++)box(r,flat(n%2?0x91ecff:white),j*19+9*Math.cos(n*13+j),3+(n*5+j+56)%29,-d+.54,.19,.19,.18)
    }else{
     box(r,flat(k==='shop'?0xd4eefc:0xffdfaa),j*18.3,20,-d+.51,14.7,13,.36)
     box(r,white,j*18.3,20,-d+.91,.47,13,.36)
     box(r,white,j*18.3,20,-d+.91,14.7,.47,.36)
    }
   }
  }else if(t.ship){
   for(let j=-a;j<a;j+=4){
    const top=t.terrain(0,axis?(i?-1:1)*-d:(i===1?-j:j))
    box(r,white,j+2,top-3.6,-d,4.03,8,.63)
    box(r,white,j,top+2.1,-d,.18,4.7,.18)
    for(let y of [1.3,4.2])box(r,white,j+2,top+y,-d,4.04,.15,.16)
   }
   for(let j=-a+7;j<=a;j+=19){
    box(r,navy,j,7.52,-d,.32,13,.32)
    cyl(r,bright(0xffbd55,t.storm?7.4:1.68),j,14,-d,.86,1.73,10)
    cyl(r,navy,j,15,-d,1.2,.78,10,.22)
   }
  }else if(k==='west'){
   for(let j=-a;j<=a;j+=13)cyl(r,0xb15734,j,3,-d-2,9,15+12*Math.sin(j*17)**2,7,.53)
  }else if(k==='glass'){
   for(let j=-a;j<=a;j+=12)box(r,0x366861,j,18,-d,.59,44,.62)
   for(let y of [1,19,36])box(r,white,0,y,-d,2*a,.46,.72)
  }else{
   for(let j=-a;j<a;j+=3.1)box(r,cedar(),j,3.13,-d,3.01,13,.52)
   for(let y of [3,7])box(r,oak,0,y,-d+.3,2*a,.74,.56)
   for(let j=-4;j<=4;j++){
    let house=group(r,j*46,-3,-d-22)
    prop(house,{kind:'house',variant:j+5},t,art)
   }
  }
 }
 if(t.inside){
  if(k!=='glass')box(g,flat(k==='orbit'?0x121337:k==='gallery'?0xecc6a0:0xb7c6d1),0,high,0,228,.78,202)
  for(let z=-99;z<=100;z+=15){
   const y=high-.86
   box(g,0x465761,0,y,z,226,1,1.14)
   if(k==='glass'){
    for(let x=-108;x<=113;x+=12)box(g,white,x,y+.12,z,.36,.62,16)
   }else for(let x=-90;x<=90;x+=30)box(g,bright(k==='orbit'?0x5427bd:0xfffbd3,3.1),x,y-.64,z,22,.54,1.61)
  }
 }
 if(t.ship){
  for(let sign of [-1,1]){
   const b=group(g,0,0,sign*109)
   for(let j=0;j<3;j++){
    const y=j*8+4,w=120-j*16
    box(b,white,0,y,0,w,8,15)
    box(b,navy,0,y,0,w+.4,4.2,15.4)
    for(let x=-w/2+1;x<w/2;x+=4.9){
     box(b,t.storm?bright(0xffad49,1.1+1.64*Math.cos(x*.99+j)**2):flat(0x4288b1),x,y,0,3.4,3.27,15.61)
     box(b,navy,x,y,0,.16,3.45,15.71)
     box(b,navy,x,y+.71,0,3.53,.16,15.74)
    }
   }
  }
 }
}
function animated(world,t,movers){
 if(t.theme==='play'){
  for(let n=0;n<4;n++){
   const b=group(world,0,0,3),color=[0xe93427,0x137acf,0xffc525,0x209e51][n]
   box(b,color,0,2,0,8,1.61,4.46)
   if(n===0){
    cyl(b,navy,1.32,4,0,1.73,5.12,14).rotation.z=pi/2
    cyl(b,navy,2.37,6.18,0,.65,2.16,10,1.53)
    box(b,color,-2.3,5,0,3.47,5,4.22)
    sphere(b,flat(white),4.17,4.1,0,.67)
   }else for(let j of [-2.47,0,2.47]){
    box(b,color,j,4.4,0,2.58,4.47,4.53)
    box(b,0x91edf8,j,4.93,0,1.85,2.22,4.62)
   }
   box(b,navy,n===0?-2.37:0,n===0?7.54:6.72,0,n===0?4.56:8.5,.66,5)
   for(let x of [-2.46,2.46])for(let i of [-1,1]){
    cyl(b,navy,x,1.22,i*1.81,1.22,1.1,14).rotation.x=pi/2
    cyl(b,amber,x,1.22,i*2.36,.66,.22,14).rotation.x=pi/2
   }
  batch(b);movers.push((time,p)=>{b.position.x=trainX(time,n);b.visible=Math.abs(b.position.x-p.x)>6||Math.abs(p.z-3)>2.4})
  }
 }
 if(t.theme==='west')for(let i=0;i<11;i++){
  const b=group(world)
  for(let j=0;j<12;j++)ring(b,0x875225,0,0,0,1.19+j*.046,.069,8).rotation.set(j*2.3,j,j*.47)
  batch(b)
  movers.push(time=>{
   const x=(time*7+i*31)%220-110,z=-61+i*15+Math.sin(time+i)*5
   b.rotation.z=-time*3;b.position.set(x,t.terrain(x,z)+1.55+.27*Math.sin(time*6),z)
  })
 }
 if(t.storm){
  const b=group(world),mat=flat(0xabcdfc,{transparent:true,opacity:.48,depthWrite:false})
  for(let i=0;i<1200;i++)box(b,mat,((i*17.31)%51)-25,i*5.571%24-12,(i*3.66%46)-23,.021,1.1+i%4*.33,.021).rotation.z=-.29
  batch(b)
  movers.push((time,p)=>{
   b.position.set(p.x+2.6-(time*10)%5,p.y+10-(time*33)%16,p.z)
  })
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
 animated(world,t,movers)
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
