import * as T from 'three'
import {group,box,cyl,sphere,ring,flat,batch,label,panel} from './model.js'
const {PI,sin,cos}=Math,tau=2*PI
const cream=0xffedcc,blue=0x146dce,navy=0x132b48,red=0xed3728,gold=0xffba19,teal=0x0cb898
const rainbow=[red,gold,teal,blue,0x9c39cf,0xec4981]
const glow=(c,strength=2.5)=>{const m=flat(c);m.color.multiplyScalar(strength);return m}
const pink=glow(0xff2784),ice=glow(0x36ecff),bulb=glow(0xffbf53)
const signs=new Map()
function sign(g,text,x,y,z,w,h,bg='#132b48',fg='#ffd253'){
 const key=text+bg
 if(!signs.has(key))signs.set(key,label((c,w,h)=>{
  c.fillStyle=bg;c.fillRect(0,0,w,h);c.strokeStyle=c.fillStyle=fg;c.lineWidth=6
  c.strokeRect(6,6,w-12,h-12);c.textAlign='center';c.font='italic 900 86px Exo,Arial'
  c.fillText(text,w/2,96,w*.9)
 },640,140))
 panel(g,signs.get(key),x,y,z,w,h)
}
function rod(g,m,x,y,z,X,Y,Z,r=.1){
 const v=new T.Vector3(X-x,Y-y,Z-z)
 const b=cyl(g,m,(x+X)/2,(y+Y)/2,(z+Z)/2,r,v.length(),7)
 b.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),v.normalize())
 return b
}
function beside(g,t,s,l=0){
 const p=t.at(s,l)
 return group(g,p.x,p.y,p.z,p.h)
}
function bunting(g,y,w,n=12){
 for(let j=0;j<n;j++){
  const a=j/n-.5,b=(j+1)/n-.5
  rod(g,cream,a*w,y+6*a*a,0,b*w,y+6*b*b,0,.045)
  cyl(g,rainbow[j%6],(a+b)*w/2,y+6*a*a-.6,0,.7,1.15,3,0).rotation.x=PI
 }
}
function canopy(b,w,palette,height=8.5){
 for(const i of [-1,1]){
  box(b,palette,i*w,height/2,0,.54,height,.53)
  box(b,cream,i*w,1,0,.83,2,.86)
 }
 box(b,palette,0,height,0,2*w+.54,.53,.61)
}
function piano(g,t,s,i){
 const w=t.half(s)+1.56,b=beside(g,t,s)
 for(const k of [-1,1]){
  const p=group(b,k*w,0,0),h=4+sin(i*3.52+k)*2
  box(p,navy,k*.93,3.5,0,2,12,2.91)
  for(let j=0;j<8;j++)box(p,j<h?glow(rainbow[Math.floor(j/2)],1.5):0x293352,0,1+j*.9,0,.23,.65,2.36)
  if(!(i%4)){
   box(p,cream,0,10,0,.57,9,.44)
   sphere(p,pink,.53*k,12.3,0,.98,.79,.45)
   box(p,cream,.96*k,14,0,2,.29,.23)
  }
 }
 if(i%6===2){
  for(let a=0;a<5;a++)box(b,a%2?ice:pink,0,9+a*.58,0,2*w,.084,.093)
  for(let a=-2;a<3;a++){
   const y=9.34+sin(a+i)
   sphere(b,bulb,a*2,y,0,.64,.38,.4)
   box(b,cream,a*2+.5,y+.96,0,.12,2,.12)
  }
 }
}
function locomotive(g,city,n){
 const c=city?0xcad7ed:rainbow[n%6]
 box(g,navy,0,1.05,0,3.24,1.1,6.65)
 box(g,c,0,2.73,0,3.4,3.41,6.8,.37)
 box(g,city?blue:cream,0,4.64,0,3.71,.42,7.15,.14)
 for(const k of [-1,1]){
  for(let j=-1;j<=1;j++){
   box(g,city?bulb:0x46bde3,k*1.69,3,j*1.97,.16,1.37,1.45)
   box(g,city?blue:navy,0,2.91,k*3.39,2.91,1.34,.11)
  }
  for(const z of [-2,2]){
   cyl(g,navy,k*1.64,.76,z,.72,.43,16).rotation.z=PI/2
   cyl(g,city?0x8395a1:gold,k*1.9,.76,z,.41,.099,14).rotation.z=PI/2
  }
  box(g,city?ice:cream,k*1.74,1.84,0,.08,.27,6.42)
  sphere(g,bulb,k*1.02,1.81,-3.4,.25)
 }
 if(!city&&!n){
  cyl(g,navy,0,5.4,-2,.47,2,9,1.52)
  cyl(g,gold,0,6.31,-2,.88,.41,10)
 }
 batch(g)
}
function railway(world,b,t,z,updates){
 const neon=t.id===1,signSide=neon?-1:1,side=signSide*(neon?9.57:12.52)
 for(let s=z.s+3,i=0;s<z.end-2;s+=2.8,i++){
  const p=beside(b,t,s,side)
  p.rotation.order='YXZ';p.rotation.x=Math.atan(t.grade(s))
  box(p,neon?0x293455:0x865133,0,-.6,0,5.74,1.15,4.95)
  box(p,0x423643,0,.02,0,4.75,.19,.48)
  for(let k of [-1,1])box(p,neon?ice:0xc9ccd1,k*1.33,.14,0,.18,.16,4.57)
  if(neon){
   const wall=beside(b,t,s,t.half(s)+1.69)
   box(wall,0x243065,0,4.81,0,.62,13,4.22)
   for(const y of [1.42,2.04,6.23,8.67])box(wall,y<5?ice:pink,-.34,y,0,.11,.14,4.28)
   if(i%3===0)box(wall,bulb,-5,9.4,0,12,.15,.44)
   if(i%6===1)sign(group(wall,-.45,4.23,0,PI/2),'EXPRESS',0,0,0,6.66,1.63,'#172761','#ffecab')
  }
  if(i%6===2){
   const q=beside(b,t,s,-signSide*(t.half(s)+1.52))
   box(q,navy,0,4,0,.62,10,.48)
   for(let k of [-1,1])box(q,cream,0,7,0,4.1,.61,.25).rotation.z=k*.73
   for(let k of [-1,1])sphere(q,k===1?pink:bulb,k*.64,4.76,.11,.49)
  }
 }
 const cars=Array.from({length:neon?7:5},(_,i)=>{
  const r=group(world)
  locomotive(r,neon,i)
  return r
 })
 updates.push((clock)=>{
  for(let i=0;i<cars.length;i++){
   const r=cars[i],length=z.end-z.s
   const d=(clock*(neon?28:13)+length*.59-i*7.6+200*(length+42))%(length+42)
   r.visible=d>5&&d<length-5

   const s=z.s+(r.visible?d:5),q=t.at(s,side)
   r.position.set(q.x,q.y+.15,q.z);r.rotation.set(Math.atan(t.grade(s)),-q.h,0,'YXZ')
  }
 })
}
function pit(g,t,s,i){
 const b=beside(g,t,s),w=t.half(s)+2.84
 for(const k of [-1,1]){
  box(b,k>0?blue:red,k*(w+2),-.72,0,7,1.6,6.76)
  for(let n=0;n<11;n++)sphere(b,rainbow[(i+n)%6],k*(w+1.16+n%3*1.76),.62+.91*Math.sin(n*91+i)**2,(n%4-1.5)*1.33,.98)
 }
 if(i%4===1){
  canopy(b,w,teal,10)
  for(let k=-4;k<=4;k++)sphere(b,rainbow[k+4<6?k+4:k-2],k*1.71,10+cos(k*.51)*1.6,0,1.11)
 }
}
function lantern(g,t,s,i){
 const b=beside(g,t,s),w=t.half(s)+1.4
 for(let k of [-1,1]){
  const p=group(b,k*w)
  box(p,0x5b152c,0,5,0,.49,14,.42)
  box(p,0x761e31,k*2.6,4,0,4.43,11,5.97)
  box(p,navy,k*2.7,9,0,6.36,.83,6.38).rotation.z=k*.15
  box(p,bulb,0,8.21,0,.39,.18,6.11)
  for(let j=-1;j<=1;j++){
   sphere(p,glow(j?0xff5322:0xff0649,2.34),0,5.43,j*1.78,.75,1.12,.76)
   cyl(p,gold,0,4.09,j*1.78,.17,.75,9)
  }
 }
 if(i%3===0){
  box(b,red,0,10,0,w*2+2,.58,.67)
  box(b,bulb,0,10.49,0,w*2+3,.17,.46)
  for(let k=-4;k<=4;k++){
   cyl(b,0xd24e29,k*1.43,9.46,0,.04,1.15,6)
   sphere(b,k%2?pink:bulb,k*1.43,8.46,0,.53,.73,.54)
  }
 }
}
function suspensionBridge(g,t,z){
 const span=z.end-z.s
 for(let k of [-1,1])for(let i=0;i<=34;i++){
  const u=i/34,s=z.s+u*span
  const p=t.at(s,k*10.36),h=7+18*Math.pow(Math.abs(cos(tau*u)),3)
  const b=group(g,p.x,p.y,p.z,p.h)
  if(i===0||i===17||i===34){
   box(b,0x283875,0,8,0,1.29,38,2.18);box(b,pink,0,10,1.13,.23,33,.17)
   box(b,ice,-k*5.18,17,0,10.35,.69,1.31)
  }
  box(b,i%2?0x6386bd:ice,0,h/2,0,.12,h,.14)
  if(i){
   const q=t.at(s-span/34,k*10.36),a=7+18*Math.pow(Math.abs(cos(tau*(i-1)/34)),3)
   rod(g,pink,p.x,p.y+h,p.z,q.x,q.y+a,q.z,.21)
   rod(g,ice,p.x,p.y+.72,p.z,q.x,q.y+.72,q.z,.094)
  }
 }
}
function ferris(world,t,s,updates){
 const a=t.at(s,-24),g=group(world,a.x,a.y,a.z,a.h-.48),h=18,r=15
 const support=group(g),wheel=group(g,0,h,0),seats=[]
 for(let k of [-1,1]){
  rod(support,teal,0,h,0,k*8,-12,1.49,1.1)
  ring(wheel,cream,0,0,k*1.51,r,.49,56)
  ring(wheel,red,0,0,k*1.51,r-2.2,.34,56)
 }
 cyl(wheel,gold,0,0,0,2.43,6,28).rotation.x=PI/2
 for(let j=0;j<14;j++){
  const b=group(wheel);b.rotation.z=tau*j/14
  for(let k of [-1,1])box(b,cream,k*.45,r/2,k,.22,r,.27)
  sphere(b,bulb,0,r,1.55,.43)
  const chair=group(g)
  box(chair,rainbow[j%6],0,-1,0,2.86,1.49,2.72,.39)
  box(chair,cream,0,1.74,0,3.26,.45,3)
  for(const k of [-1,1])box(chair,teal,k*1.17,.38,0,.16,2.74,.21)
  batch(chair);seats.push(chair)
 }
 batch(wheel);batch(support)
 updates.push(time=>{
  wheel.rotation.z=time*.276
  seats.forEach((chair,j)=>{
   const u=wheel.rotation.z+tau*j/14
   chair.position.set(-sin(u)*r,h+cos(u)*r,0)
   chair.rotation.z=sin(time*2+j)*.073
  })
 })
}
function regatta(g,t,s,i){
 const b=beside(g,t,s),w=t.half(s)+1.25
 for(let k of [-1,1]){
  cyl(b,0x91533b,k*w,-2.3,0,.52,9.2,10)
  for(let y of [1.22,1.68,2.07])cyl(b,cream,k*w,y,0,.55,.19,12)
  if(i%3===0){
   const boat=group(b,k*(w+6.9),-2.81,0,k*.33)
   box(boat,cream,0,0,0,4.11,2.1,11,.81)
   box(boat,k>0?red:blue,0,-.22,0,4.18,.51,10.95)
   cyl(boat,navy,0,7,0,.109,14,8)
   for(let j of [-1,1]){
    const sail=cyl(boat,j===1?cream:rainbow[i%6],0,6,j*2.26,2.57,j>0?11:8,3,.025)
    sail.scale.x=.1;sail.rotation.x=-j*.22
   }
  }
 }
 if(i%4===1){canopy(b,w,red,8.9);bunting(b,9,w*2)}
}
function cave(g,t,s,i){
 const b=beside(g,t,s)
 for(let k of [-1,1]){
  const wall=group(b,k*(t.half(s)+3.5),0,0)
  cyl(wall,i%2?0x23628a:0x16556b,0,3,0,2.84,16,7,.81)
  for(let j=0;j<3;j++){
   const finger=group(wall,-k*1.36,.7,j-1)
   cyl(finger,j===1?ice:pink,0,1.7,0,.31,3.83,6,.12).rotation.z=k*.32
   sphere(finger,ice,-k*.55,3.53,0,.22)
  }
  cyl(b,0x215177,k*4.92,12,0,2,6.8,6,1.46).rotation.z=k*.27
 }
 if(i%3===1)for(let a=0;a<10;a++){
  const p=group(b,0,1,0);p.rotation.z=(a-4.5)*.27
  box(p,ice,0,8.6,0,2.24,.21,.22)
 }
}
function heliport(world,g,t,updates){
 const b=beside(g,t,957,16.7)
 cyl(b,navy,0,-.41,0,7.22,2.37,36)
 ring(b,bulb,0,.8,0,5.81,.23,42).rotation.x=PI/2
 for(const k of [-1,1])box(b,cream,2*k,.8,0,.7,.07,6.2)
 box(b,cream,0,.8,0,4,.07,.7)
 for(let j=0;j<12;j++)sphere(b,pink,6.8*sin(PI*j/6),1,6.8*cos(PI*j/6),.21)
 const root=group(world),hull=group(root),rotor=group(root,0,2.69,0),tail=group(root,.41,1.16,6.03)
 sphere(hull,red,0,0,0,1.85,1.95,3.19)
 sphere(hull,0x20315a,0,.46,-1.22,1.83,1.61,2.21)
 box(hull,cream,0,1.8,.83,1.88,.83,3.12,.25)
 rod(hull,red,0,0,2,0,.88,6.26,.38)
 cyl(hull,cream,0,1.13,6.06,.47,3.6,7,.56).rotation.x=.43
 cyl(hull,navy,0,2.22,0,.21,1.2,10)
 for(let k of [-1,1]){
  for(let j of [-1,1])rod(hull,navy,k*1,-1.04,j,k*1.44,-2.4,j,.12)
  rod(hull,cream,k*1.44,-2.4,-2.51,k*1.44,-2.4,2.47,.14)
  sphere(hull,k>0?ice:pink,k*1.85,.04,.04,.17)
  const a=group(rotor,0,0,0,k*PI/4)
  box(a,navy,0,0,0,12.74,.094,.48)
  for(let j of [-1,1])box(a,bulb,j*6,0,0,.69,.108,.51)
  box(tail,cream,0,0,0,.09,2.73,.16).rotation.x=k*PI/4
 }
 batch(hull);batch(rotor);batch(tail)
 updates.push(time=>{
  const s=957+36*sin(time*.31),p=t.at(s,14.7*cos(time*.31))
  root.position.set(p.x,p.y+13+2.41*cos(time*.92),p.z)
  root.rotation.set(.094*sin(time),-p.h+time*.52,.12*cos(time*.31),'YXZ')
  rotor.rotation.y=time*23;tail.rotation.x=-time*26
 })
}
function foodCourt(g,t){
 for(let s=1026,i=0;s<1127;s+=11,i++){
  const b=beside(g,t,s)
  const w=t.half(s)+.96
  for(const k of [-1,1]){
   const stall=group(b,k*w,0,0,k*PI/2)
   box(stall,navy,0,2.82,-2,8.7,6.71,3.27)
   box(stall,red,0,1.24,-.45,9,2.68,.42)
   box(stall,bulb,0,2.61,-.13,9,.11,.48)
   for(let j=0;j<7;j++){
    box(stall,j%2?cream:rainbow[i%6],1.25*(j-3),6.63,-.48,1.26,.42,2.12).rotation.x=.27
    cyl(stall,rainbow[(j+i)%6],1.1*(j-3),2.94,-.28,.32,.67,8,1.41)
   }
   sign(stall,['SODA','NOODLES','WAFFLES','TEA'][(i+k+1)%4],0,5.35,.029,8.3,1.83,'#421449','#ffcc8c')
  }
  if(i%2===0)for(let j=-5;j<=5;j++)sphere(b,j%2?pink:bulb,w*j/5,9+j*j*.086,0,.38)
 }
}
export function landmarks(world,t){
 const updates=[]
 if(t.open)return ()=>{}
 for(const z of t.zones){
  const g=group(world)
  if(z.type==='train'||z.type==='express')railway(world,g,t,z,updates)
  if(z.type==='skyway')suspensionBridge(g,t,z)
  if(t.id===1&&z.s===897)heliport(world,g,t,updates)
  if(t.id===1&&z.s===1020)foodCourt(g,t)
  if(z.type==='wheel')ferris(world,t,z.s+68,updates)
  const detail={keys:[3,piano],pit:[5.6,pit],lantern:[6,lantern],marina:[6.4,regatta],wheel:[7,regatta],cove:[5.2,cave]}[z.type]
  if(detail)for(let i=0,s=z.s+3;s<z.end-2;i++,s+=detail[0])detail[1](g,t,s,i)
  if(g.children.length)batch(g)
 }
 return time=>{for(const update of updates)update(time)}
}
export {rod,sign,bunting,canopy,glow,beside,cream,blue,navy,red,gold,teal,rainbow,bulb,ice}
