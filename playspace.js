import {group,box,cyl,sphere,ring,flat,batch,label,paint} from './model.js'
import {delta,clamp} from './courses.js'
const pi=Math.PI,white=0xfff6db,dark=0x202b40,yellow=0xffb715,red=0xf54128
const palette=[0x1375dd,red,0xffbb24,0x2ab591,0x7d4ddd,0xf7931e]
function books(g,x,y,z,count,k=0){
 const stack=group(g,x,y,z)
 for(let i=0;i<count;i++){
  const h=6+(i*7+k)%5,w=1.36
  const b=group(stack,(i-count/2)*1.51,h/2,0)
  box(b,palette[(k+i)%6],0,0,0,w,h,5.47)
  box(b,white,0,.03,-.15,w*.82,h+.01,5)
  for(let dy of [-.4,-.32,.38])box(b,yellow,0,dy*h,2.75,w,.13,.05)
  if(i%3)box(b,white,0,.31,2.75,.75,2.69,.05)
 }
}
function bookcase(g,x,z,yaw,k){
 const r=group(g,x,-5.68,z,yaw),wood=k%2?0xd87e45:0xb95d32
 box(r,0x804929,0,16,-3.5,27,32,1)
 for(let x of [-13,13])box(r,wood,x,16,0,1,32,8)
 for(let j=0;j<4;j++){
  box(r,wood,0,.21+j*10.6,0,27,.56,8.35)
  if(j<3)books(r,0,.55+j*10.6,0,16,k+j)
 }
}
function lamp(g,x,z,angle){
 const b=group(g,x,-5.68,z,angle),body=paint(red,true)
 cyl(b,body,0,.58,0,6,1.4,28,.93)
 cyl(b,dark,0,.23,0,6.26,.53,28)
 const nodes=[[0,1],[-5,18],[8,32]]
 for(let i=0;i<2;i++){
  let [a,bottom]=nodes[i],[d,top]=nodes[i+1]
  for(let j of [-1,1])box(b,dark,(a+d)/2,(bottom+top)/2,j,.78,Math.hypot(d-a,top-bottom),.65).rotation.z=-Math.atan2(d-a,top-bottom)
 }
 for(let [a,h] of nodes)cyl(b,body,a,h,0,1.84,3.67,16).rotation.x=pi/2
 const top=group(b,9,30,0)
 top.rotation.z=.52
 cyl(top,body,0,0,0,6,6,28,.34)
 cyl(top,flat(0xffeb93),0,-3.04,0,5.55,.24,28)
 sphere(top,flat(0xffffd9),0,-3,0,2.27)
}
function pencils(g,x,z){
 const p=group(g,x,-5.68,z)
 cyl(p,0x12abd1,0,5,0,4.86,10,22,1.18)
 for(let y of [1.2,8.9])cyl(p,white,0,y,0,4.91+y*.09,.52,22)
 for(let j=0;j<9;j++){
  const pen=group(p,0,1,0,j*2*pi/9),h=17+(j*3)%7
  pen.rotation.z=.15+(j%3)*.086
  cyl(pen,palette[j%6],0,h*.5,0,1.09,h,6)
  cyl(pen,0xffce93,0,h+1.42,0,1.09,2.91,6,.16)
  cyl(pen,dark,0,h+2.98,0,.23,.69,6,.03)
 }
}
function cabinet(g,t){
 const z=t.zones.find(z=>z.type==='cabinet')
 const floor=-5.74
 // The route crosses the room on top of low drawer units and wooden rulers.
 box(g,0xcf8e50,52,floor-.4,-76,135,.8,84)
 for(let i=0;i<19;i++)box(g,0xad6738,52,floor,-37-4.36*i,135,.037,.067)
 box(g,0xf9be7d,52,18,-117,133,49,1)
 box(g,0xf8ddae,52,42,-76,134,.66,83)
 box(g,0x6bb6c1,-14.5,18,-76,.7,49,82)
 for(let x=-9;x<119;x+=13)box(g,white,x,40.82,-76,.93,2,82)
 for(let k=0;k<4;k++){
  const window=group(g,118,18,-105+k*19,pi/2)
  for(let sign of [-1,1]){
   box(window,white,sign*9.48,0,0,1.06,48,1.55)
   box(window,0x64b8c7,0,sign*16.1,0,19,16,1.2)
   box(window,white,0,sign*8.64,.5,19,1.34,2.92)
  }
  box(window,white,0,0,0,.57,18,1)
  box(window,white,0,.6,0,19,.53,1)
 }
 for(let k=0;k<4;k++)bookcase(g,4+k*30,-111,0,k)
 for(let z of [-86,-58])bookcase(g,109,z,pi/2,1)
 lamp(g,22,-61,0)
 pencils(g,54,-59)
 lamp(g,100,-101,pi)
 const dial=label((c,w,h)=>{
  c.fillStyle='#fff9de';c.fillRect(0,0,w,h)
  c.fillStyle='#253949';c.translate(256,256);c.textAlign='center';c.font='bold 51px Arial'
  for(let j=1;j<=12;j++){
   const a=j*pi/6;c.fillText(j,Math.sin(a)*205,18-Math.cos(a)*205)
  }
  c.rotate(-.92);c.fillRect(-11,-110,22,120);c.rotate(1.74);c.fillRect(-7,-174,14,186);c.rotate(1.03)
  c.fillStyle='#ed5023';c.fillRect(-4,-160,8,206)
 },512,512)
 const clock=group(g,63,31.5,-116)
 cyl(clock,red,0,0,0,8.21,1.78,48).rotation.x=pi/2
 cyl(clock,dial,0,0,.91,7.43,.11,48).rotation.x=pi/2
 ring(clock,red,0,0,1,7.62,.43,48)
 for(let s=z.s+2;s<z.end;s+=4){
  const p=t.at(s),w=t.half(s),h=Math.min(...[-3.7,0,3.7].map(d=>t.height(s+d)))-floor
  if(h<.8)continue
  const b=group(g,p.x,floor,p.z,p.h)
  box(b,0x80482b,0,h/2-.32,0,w*1.83,h-.64,4.68)
  for(let sign of [-1,1]){
   const unit=group(b,sign*(w-.62),0,0,sign<0?pi/2:-pi/2)
   const len=clamp(4-sign*w*delta(t.at(s+2).h-t.at(s-2).h),1.9,6.23)
   const n=Math.max(1,Math.round(h/4))
   for(let j=0;j<n;j++){
    const y=(j+.5)*(h-.57)/n
    box(unit,j%2?0xc5773c:0xd9864b,0,y,0,len-.056,(h-.57)/n-.095,.55)
    if(h>3)box(unit,0xffe9bb,0,y,.45,len*.49,.3,.6)
   }
  }
 }
}
function blocks(g,t){
 // The raised toy roadway is held up by stacks of oversized construction blocks.
 const z=t.zones.find(z=>z.type==='blocks')
 for(let s=z.s+3;s<z.end;s+=7){
  const p=t.at(s),b=group(g,p.x,-8,p.z,p.h),h=Math.min(...[-6.2,0,6.2].map(d=>t.height(s+d)))+7.48,n=Math.ceil(h/3.2)
  for(let i=0;i<n;i++)box(b,palette[(Math.floor(s)+i)%6],0,(i+.5)*h/n,0,t.half(s)*1.74,h/n-.06,6.9)
 }
 for(let j=0;j<14;j++){
  const k=group(g,-117,-8,21-j*7,pi*-.5)
  for(let i=0;i<5+j%5;i++){
   box(k,palette[(i+j)%6],0,i*3.3,0,6.95,3.28,6.5)
   for(let sign of [-1,1])cyl(k,palette[(i+j)%6],sign*1.7,i*3.3+1.81,0,1,.54,10)
  }
 }
}
function fan(world,t,v){
 const root=group(world,v.x,v.y+.088,v.z,v.h),r=v.r
 root.rotation.order='YXZ';root.rotation.x=Math.atan(t.open?t.contact(v.x,v.z,v.h).tilt:t.grade(v.s))
 const base=group(root),blades=group(root),air=[]
 const bright=flat(0x77ffff)
 cyl(base,0x141b35,0,0,0,r+.19,.16,40)
 cyl(base,flat(0x041729),0,.09,0,r,.04,40)
 ring(base,bright,0,.11,0,r,.084,48).rotation.x=pi/2
 for(let j=0;j<24;j++){
  let g=group(base,0,0,0,2*pi*j/24)
  box(g,j%2?dark:yellow,0,.062,r+.24,.23*r,.12,.24)
  if(j%4===0)box(g,0x546477,0,.28,r*.5,.06,.08,r)
 }
 for(let k=1;k<=3;k++)ring(base,0x77909f,0,.31,0,r*k*.26,.033,36).rotation.x=pi/2
 cyl(base,yellow,0,.25,0,.56,.21,16)
 cyl(base,dark,0,.38,0,.3,.08,12)
 for(let j=0;j<8;j++){
  const b=group(blades,0,.166,0,pi*j*.25)
  const leaf=box(b,flat(j%2?0x21cee7:0x3598bb),r*.065,0,r*.51,.29*r,.082,r*.79,.041)
  leaf.rotation.y=.24
 }
 for(let j=0;j<3;j++){
  const k=group(root)
  for(let n=0;n<5;n++){
   let m=group(k,0,0,0,n*pi*.4)
   const a=group(m,0,0,r*.78)
   for(let sign of [-1,1])box(a,bright,sign*.16,0,0,.089,.53,.068).rotation.z=sign*.72
  }
  air.push(batch(k))
 }
 batch(base);batch(blades)
 return {root,v,animate(time){
  blades.rotation.y=-time*6.48
  air.forEach((g,i)=>{
   const a=(time*.93+i/3)%1
   g.position.y=.43+a*2.64;g.rotation.y=-a*1.257;g.scale.setScalar(.67+.33*Math.sin(pi*a))
  })
 }}
}
export function playspace(world,t){
 if(!t.id){
  const scenery=group(world)
  cabinet(scenery,t);blocks(scenery,t);batch(scenery)
 }
 return t.vents.map(v=>fan(world,t,v))
}
