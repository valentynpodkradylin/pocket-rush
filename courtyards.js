import {group,box,cyl,sphere,ring,batch,flat,paint} from './model.js'
import {rod,sign,bunting,cream,blue,navy,red,gold,teal,rainbow,bulb,ice} from './landmarks.js'
import {cedar} from './craft.js'
const {PI,sin,cos}=Math,tau=2*PI,wood=0x8b4523
const sides=[-1,1]
function flower(g,x,y,z,c,size=1){
 const b=group(g,x,y,z);b.scale.setScalar(size)
 cyl(b,0x288243,0,3,0,.18,7,8)
 for(let k of sides){
  sphere(b,0x6caa25,k*.88,2.5+k*.65,0,1.6,.27,.82).rotation.z=k*.68
 }
 const head=group(b,0,6.5,0);head.rotation.x=-.35
 for(let j=0;j<9;j++){
  const petal=group(head);petal.rotation.z=j*tau/9
  sphere(petal,c,0,1,0,.54,1.04,.37)
 }
 sphere(head,0xffc734,0,0,.24,.83,.83,.48)
}
function mill(b,motion,a){
 cyl(b,0xf4d7a3,0,6,0,4.7,17,17,.61)
 for(let y of [2,10,13])cyl(b,red,0,y,0,4.57-.102*y,.62,18)
 cyl(b,red,0,16,0,4.29,6.9,12,.035)
 for(let i=0;i<7;i++){
  const f=group(b,0,7,0,tau*i/7)
  box(f,navy,0,0,3.73,1.42,2.13,.39)
  box(f,bulb,0,.36,3.93,.95,.96,.14)
 }
 const rotor=motion(a,0,13,4.84,(g,time)=>g.rotation.z=-time*.72)
 cyl(rotor,wood,0,0,-1,1.03,3.93,14).rotation.x=PI/2
 for(let j=0;j<4;j++){
  const f=group(rotor);f.rotation.z=j*PI/2
  box(f,wood,0,5,0,.52,11,.46)
  box(f,cream,1.4,6.36,0,2.36,7.93,.21)
  for(let i=0;i<6;i++)box(f,red,1.4,2.76+i*1.39,.14,2.59,.26,.11)
 }
}
function crane(b,motion,a){
 for(let x of sides)for(let z of sides)box(b,gold,x*1.8,15,z*1.8,.57,34,.57)
 for(let i=0;i<8;i++){
  box(b,navy,0,i*4,0,4.77,.27,4.77)
  for(let k of sides){
   rod(b,gold,-1.8,i*4,k*1.8,1.8,i*4+4,k*1.8,.24)
   rod(b,gold,k*1.8,i*4,-1.8,k*1.8,i*4+4,1.8,.24)
  }
 }
 box(b,0x356089,0,29,0,5.1,4.3,5.1)
 const arm=motion(a,0,32,0,(g,t)=>g.rotation.y=.27*sin(t*.4)+.06)
 box(arm,gold,9,0,0,43,1.34,2.85)
 box(arm,navy,-10,0,0,5.8,4.16,3.52)
 for(let k of sides)rod(arm,navy,0,6,0,k>0?27:-12,.7,k,.21)
 box(arm,red,0,3.1,0,.72,6.2,.75)
 for(let k of sides)box(arm,navy,19+k, -7,0,.12,14,.12)
 box(arm,0xffa919,19,-14.5,0,6,3.2,4)
 for(let j=0;j<5;j++)box(arm,navy,16.78+j*1.14,-14.5,2.06,.56,3,.11).rotation.z=-.37
}
function stand(b,i){
 const c=rainbow[i%6]
 box(b,cedar(),0,1.75,0,6.71,4.2,5.9)
 box(b,cream,0,3.89,0,7.21,.27,6.16)
 for(let k of sides)for(let j of sides)cyl(b,wood,k*3.14,6.07,j*2.74,.13,5.37,9)
 for(let n=0;n<9;n++){
  const color=n%2?cream:c
  box(b,color,(n-4)*.85,8,0,.86,.35,7.7).rotation.x=.16
  box(b,color,(n-4)*.85,6.93,3.72,.86,1.02,.23)
  sphere(b,color,(n-4)*.85,6.44,3.72,.427,.434,.134)
  for(let j=0;j<3;j++)sphere(b,rainbow[(i+j)%6],(n-4)*.64,4.32,j*.85,.39)
 }
 sign(b,['SODA','DONUTS','ICE POP','TACOS'][i%4],0,2.26,3,5.95,1.55)
}
export function courtyards(world,t){
 const chunks=new Map(),moving=[]
 function motion(a,x,y,z,animate){
  const root=group(world,a.x,a.y,a.z,a.yaw),obj=group(root,x,y,z)
  moving.push({obj,root,animate,a})
  return obj
 }
 if(t.theme==='home'){
  const pond=group(world)
  for(const [x,z] of [[23,-6],[28,3],[47,-8],[57,4],[69,25],[95,21],[112,26]]){
   const flower=group(pond,x,t.terrain(x,z)+.12,z)
   cyl(flower,0x399553,0,0,0,2.6,.16,14)
   for(let m=0;m<8;m++){
    const part=group(flower,0,0,0,m*PI/4)
    sphere(part,0xff8fbb,0,.53,1,.46,.34,1).rotation.x=-.31
   }
   sphere(flower,gold,0,.61,0,.67,.61,.67)
  }
  batch(pond)
 }
 const previous=new Map()
 function connect(g,a,y,material,radius,droop=0){
  const b=previous.get(a.kind+Math.sign(a.l))
  if(!b||a.s-b.s>25)return
  const pt=u=>[a.x+(b.x-a.x)*u,a.y+(b.y-a.y)*u+y-droop*sin(PI*u),a.z+(b.z-a.z)*u]
  for(let i=0;i<6;i++)rod(g,material,...pt(i/6),...pt((i+1)/6),radius)
 }
 for(const a of t.fixtures){
  const chunk=Math.floor(a.s/70)
  if(!chunks.has(chunk))chunks.set(chunk,group(world))
  const g=chunks.get(chunk),b=group(g,a.x,a.y,a.z,a.yaw),k=Math.sign(a.l),i=a.variant
  const kind=a.kind,c=rainbow[i%6]
  if(kind==='garage'){
   const door=group(b,0,0,0,k*PI/2)
   box(door,0x974d2d,0,5,0,11.46,13,9)
   box(door,navy,0,11.6,0,12.21,.8,10)
   for(let j=0;j<9;j++)box(door,j===7?0x304b78:cream,0,.5+j*1.07,4.52,9.4,1,.23)
   box(door,navy,0,1.44,4.68,1.31,.25,.22)
   sign(door,'PIT  '+(i+1),0,10.47,4.6,6,1.39)
  }else if(kind==='cabinet'){
   const unit=group(b,0,0,0,k*PI/2)
   box(unit,wood,0,6,-1.29,9.57,14,5)
   for(let j=0;j<4;j++){
    box(unit,cream,0,.6+4.2*j,1.54,9.9,.39,4)
    if(j===3)break
    for(let v of [-1,1]){
     const col=rainbow[(i+j+(v+1))%6]
     cyl(unit,col,v*2,2.27+j*4.2,2.21,1.11,2.98,16,1.15)
     cyl(unit,cream,v*2,3.73+j*4.2,2.21,1.31,.22,16)
     ring(unit,col,v*2+1.22,2.38+j*4.2,2.23,.86,.21,18)
    }
   }
  }else if(kind==='skate'){
   const wall=group(b);wall.rotation.y=-k*PI/2
   for(let n=0;n<8;n++){
    const u=n/8,board=group(wall,0,.26+4*u*u,1.71-3.64*u)
    box(board,n===7?red:0x9eacbe,0,0,0,5.82,.31,.69+u*.46).rotation.x=Math.atan(2.4*u)
   }
   box(wall,0x2c4759,0,1.62,-1.77,5.9,4.5,.52)
   cyl(wall,ice,0,3.77,-1.74,.15,6.12,9).rotation.z=PI/2
  }else if(kind==='basket'){
   const goal=group(b,0,0,0,k*PI/2)
   cyl(goal,navy,0,5,0,.37,12)
   box(goal,cream,0,11,0,8.43,5.84,.34)
   box(goal,red,0,10.7,.22,3.49,2.91,.11);box(goal,cream,0,10.7,.31,3.01,2.49,.11)
   ring(goal,red,0,9.47,1.88,1.54,.185,24).rotation.x=PI/2
   for(let j=0;j<12;j++){
    const a=j*PI/6
    rod(goal,cream,cos(a)*1.51,9.5,1.88+sin(a)*1.51,cos(a+.42),7.63,1.88+sin(a+.42),.045)
   }
  }else if(kind==='warning'){
   cyl(b,0xff641b,0,1.58,0,1,3.43,9,.18)
   cyl(b,cream,0,1.87,0,.612,.65,9,.83)
   box(b,navy,0,.064,0,2.22,.35,2.22)
  }else if(kind==='crane')crane(b,motion,a)
  else if(kind==='fair'||kind==='bus'){
   const shop=group(b,0,0,0,k*PI/2)
   if(kind==='fair')stand(shop,i)
   else{
    for(let j of sides)box(shop,blue,j*3.46,4,0,.22,10,.23)
    box(shop,teal,0,8.6,0,8.38,.53,4.47)
    box(shop,blue,0,1.4,0,7,.32,2)
    box(shop,navy,0,4.8,-.31,6.72,6.26,.27)
    sign(shop,'BUS  •  42',0,6.24,0,6.39,1.41)
    for(let n=0;n<5;n++)box(shop,cream,0,5.07-n*.55,0,5.16,.12,.11)
   }
  }else if(kind==='bridge'||kind==='rope'){
   const h=kind==='rope'?7.2:3.7
   cyl(b,wood,0,h/2-.71,0,.58,h+2.26,11)
   for(let j of [0,.46,.71])cyl(b,gold,0,h-j,0,.69,.18,12)
   connect(g,a,h,cream,.15,1.52);connect(g,a,h*.42,cream,.11,.45)
   if(k===1&&kind==='rope')bunting(group(b,-a.l,10,0),.3,2*a.l)
  }else if(kind==='wash'){
   box(b,blue,0,5,0,1.5,14,1.39)
   box(b,teal,-k*5,11,0,10.8,1.69,1.32)
   box(b,ice,-k*5,10.07,.36,9.61,.23,.44)
   if(k===1)sign(b,'SPLASH',-10,11.03,.76,7.82,1.55)
   const brush=motion(a,-k*1.25,4.5,0,(o,t)=>o.rotation.y=t*4*k)
   for(let j=0;j<18;j++){
    const r=group(brush,0,0,0,j*tau/18)
    box(r,j%3===0?ice:j%2?blue:teal,1.61,0,0,3.22,8.64,.41)
   }
  }else if(kind==='streetlight'){
   cyl(b,navy,0,7,0,.29,16,8,.63)
   rod(b,navy,0,14.87,0,-k*3.22,16,0,.26)
   box(b,navy,-k*3.71,16,0,2.73,.53,1.46)
   box(b,bulb,-k*3.71,15.66,0,2.37,.18,1.21)
  }else if(kind==='carrots'){
   box(b,0x7d4c32,0,.79,0,5.16,1.66,5.67)
   for(let j of sides)for(let m of sides){
    const v=group(b,j*1.21,1.44,m*1.36)
    cyl(v,0xfc7619,0,.97,0,.65,2.44,10,1.55)
    for(let n=-1;n<2;n++)sphere(v,0x65b332,n*.48,3.44,0,.32,1.65,.33).rotation.z=-n*.37
   }
  }else if(kind==='glasshouse'){
   box(b,teal,0,5,0,.56,15,.71)
   rod(b,cream,0,12,0,-k*10,16,0,.33)
   connect(g,a,12,teal,.37)
   connect(g,a,5.5,teal,.27)
   flower(b,k*1.24,0,0,i%3?red:gold,1.15)
   if(k===1){
    box(b,cream,-10,13,0,20.47,.42,.53)
    for(let j=0;j<5;j++)sphere(b,bulb,-17+j*3.5,12.18,0,.46)
   }
  }else if(kind==='mill')mill(b,motion,a)
  else if(kind==='rose'||kind==='pot'){
   cyl(b,0xd66438,0,1.72,0,1.5,4.14,16,1.38)
   cyl(b,0xff9856,0,3.61,0,2.26,.88,16)
   cyl(b,0x533e23,0,4.1,0,1.99,.14)
   flower(b,0,4.12,0,i%2?0xec3068:0xffc91b,1.16)
  }else if(kind==='castle'){
   box(b,0xfbc277,0,1.26,0,5.17,3.26,4.8)
   for(let m of sides)for(let n of sides){
    cyl(b,0xe8a15a,m*2,2.43,n*2,1.13,5.76,9,.76)
    cyl(b,c,m*2,6,n*2,1.13,2.31,9,.02)
   }
   box(b,red,0,5,0,.1,6,.13);box(b,c,1,7.28,0,2,1.37,.13)
  }else if(kind==='honey'){
   for(let j=0;j<6;j++)cyl(b,j%2?gold:0xff9923,0,.74+j,0,2.84-j*j*.062,1.11,18)
   sphere(b,navy,0,1.68,2.62,.73,.81,.2)
   for(let j=0;j<2;j++){
    const bee=motion(a,0,6,0,(o,t)=>o.position.set(3*cos(t*1.34+i+j*3),6+.54*sin(t*5+i),3*sin(t*1.34+i+j*3)))
    sphere(bee,gold,0,0,0,.7,.47,.54);sphere(bee,navy,.41,0,0,.37,.42,.49)
    for(const k of sides)sphere(bee,cream,0,.46,k*.35,.46,.17,.43)
   }
  }
  previous.set(kind+k,a)
 }
 for(const [chunk,g] of chunks){
  batch(g)
  g.userData.center=t.at(chunk*70+35)
 }
 for(const m of moving)batch(m.obj)
 return (clock,p)=>{
  for(const g of chunks.values()){
   const a=g.userData.center
   g.visible=(p.x-a.x)**2+(p.z-a.z)**2<166**2
  }
  for(const {root,obj,animate,a} of moving){
   root.visible=(p.x-a.x)**2+(p.z-a.z)**2<129**2
   if(root.visible)animate(obj,clock)
  }
 }
}
