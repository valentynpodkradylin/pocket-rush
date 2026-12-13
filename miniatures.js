import {van,facade,cedar} from './craft.js'
import * as T from 'three'
import {scan} from './daylight.js'
import {group,box,cyl,sphere,ring,flat,paint,panel,label,batch} from './model.js'
const {sin,cos}=Math
const pi=Math.PI,white=0xfff7da,iron=0x324259,dark=0x171c21,cream=0xffc154,oak=0x995129,red=0xd62c24
const colors=[0xee3127,0x0e74c1,0xfcb219,0x2eae78,0xbb51cc,0xf8882b]
const signs=new Map()
function sign(s,color='#bf321e'){
 const key=s+color
 if(!signs.has(key))signs.set(key,label((c,w,h)=>{
  c.fillStyle=color;c.fillRect(0,0,w,h)
  c.fillStyle='#fff4cb';c.font='italic 900 87px Exo, Arial';c.textAlign='center'
  c.fillText(s,w/2,h*.73,w*.92);c.strokeStyle='#fff4cb';c.lineWidth=5;c.strokeRect(7,7,w-14,h-14)
 },512,128))
 return signs.get(key)
}
export function masonry(){
 const brick=scan('brick_wall_09_diff')
 if(brick){
  const normalMap=scan('brick_wall_09_nor_gl')
  brick.repeat.set(2,2);normalMap.repeat.copy(brick.repeat)
  return new T.MeshStandardMaterial({map:brick,normalMap,normalScale:new T.Vector2(.84,.84),roughness:.91,color:0xffe7c9,envMapIntensity:.38})
 }
 let seed=325
 return label((c,w,h)=>{
  c.fillStyle='#dfb99a';c.fillRect(0,0,w,h)
  for(let j=0;j<30;j++)for(let i=-1;i<15;i++){
   const x=i*34+17*(j%2),y=j*17
   c.fillStyle=['#944526','#ae583b','#ae6547','#873e29','#c8724d'][(i+1+j*j+3*i*j)%5]
   c.fillRect(x+1,y+1,33,16);c.fillStyle='#743320';c.fillRect(x+1,y+15,33,2)
  }
  for(let i=0;i<18400;i++){
   seed=seed*16807%2147483647
   c.fillStyle=i%2?'#ffdaab30':'#46280f22'
   c.fillRect(seed%512,Math.floor(seed/512)%512,2,1.4)
  }
 },512,512,true)
}
function house(g,a,v){
 box(g,a.bricks,0,11,0,32,24.5,30)
 for(let i of [-1,1]){
  box(g,v%2?0x51493d:0x473c40,i*8.4,26.8,0,19.24,1.41,32.9).rotation.z=-i*.43
  box(g,white,i*8.4,26.15,16.38,19.39,.98,.5).rotation.z=-i*.43
  box(g,a.bricks,0,23.6,0,29-i*1,2.75,30.02)
 }
 for(let i=0;i<5;i++)box(g,a.bricks,0,24.6+i,0,25-i*5,1,30)
 box(g,a.bricks,-9,28,-7,3.7,9,4)
 box(g,white,-9,32.6,-7,4.35,1,4.63)
 for(let n=0;n<4;n++){
  const r=group(g,0,0,0,n*pi/2),d=n%2?16:15
  box(r,white,0,22.6,d,31,.68,.53)
  for(let x of [-10,0,10])for(let y of [5.34,16.94]){
   if(n===0&&y<10)continue
   box(r,white,x,y,d+.17,5.61,7.36,.43)
   facade(r,x,y,d,v)
   box(r,white,x,y,d+.61,.24,6.8,.09);box(r,white,x,y,d+.61,5.06,.27,.1)
   box(r,white,x,y-3.69,d+.34,6,.46,.97)
   for(let s of [-1,1])box(r,v%2?0x185c59:0x304a67,x+s*3.46,y,d+.1,1.25,7.2,.28)
  }
 }
 box(g,white,-5,5.32,15.3,18,11.81,.61)
 for(let i=0;i<7;i++)box(g,0xd3c6a9,-5,.53+1.6*i,15.62,16.77,1.46,.13)
 box(g,white,9,5.93,15.3,6.48,12.65,.67)
 box(g,v%2?0x862e17:0x13566c,9,5.74,15.7,5.56,12,.2)
 box(g,0x8fc0cd,9,8.79,15.85,4.1,3.57,.1)
 sphere(g,cream,10.91,5.55,15.98,.34)
}
function canopy(g,t,o){
 const v=o.variant
 if(o.kind==='van'){
  van(g,sign('SUNNY • MAIL','#ad281b'))
 }else if(o.kind==='kitchen'){
  box(g,0xf5dfbb,0,26,0,89,1,72)
  for(let i of [-1,1]){
   const r=group(g,0,0,0,i>0?0:pi)
   box(r,0xffc486,0,22,36,89,8,.87)
   box(r,0xffc486,44,20,0,.9,12,72)
   box(r,0x9a5a32,0,24,0,86,1.24,2.4)
   box(r,flat(0xfff6d9),0,23.34,0,49,.23,1.58)
  }
  const table=group(g,-19.5,0,3)
  box(table,oak,0,10.86,0,34,1.27,29,.34)
  box(table,0xf8ba64,0,11.54,0,34,.28,29)
  for(let i of [-1,1])for(let j of [-1,1]){
   box(g,white,i*43.5,12,j*34,1.6,24,1.61)
  }
 }
}
export function prop(g,o,t,a,movers){
 const k=o.kind,v=o.variant,col=colors[v%6]
 if(k==='house'){house(g,a,v);return}
 if(k==='leg'){box(g,oak,0,5.3,0,1.55,10.7,1.55);return}
 if(['kitchen','van'].includes(k)){canopy(g,t,o);return}
 if(k==='tree'||k==='shrub')return
 if(k==='mail'){
  box(g,oak,0,3.15,0,.74,7.4,.67)
  box(g,0x246aa1,0,7,0,2.33,2.75,4.46,.96)
  box(g,red,1.25,8,0,.14,2.07,.21);box(g,red,1.25,9,-.56,.15,.87,1.33)
 }else if(k==='bin'){
  cyl(g,0x315f53,0,4,0,3,8.5,16,1.12);cyl(g,0x193d3c,0,8.31,0,3.56,.85,16)
  for(let i=0;i<16;i++){let b=group(g,0,0,0,i*pi/8);box(b,0x37796d,0,4,3.15,.35,7,.23)}
 }else if(k==='fence'){
  for(let i=-4;i<=4;i++){box(g,cedar(),i*2.12,4,0,1.89,12,.56);cyl(g,0xe5c285,i*2.12,10.56,0,1.34,1.29,4,.01)}
  for(let y of [2,7]){box(g,oak,0,y,0,19,.74,1.07);for(let j=-4;j<5;j++)for(let side of [-1,1])cyl(g,iron,j*2.12,y,side*.55,.095,.14,8).rotation.x=pi/2}
 }else if(k==='shrub')sphere(g,0x51832e,0,2.14,0,4,3.24,3.7)
 else if(k==='spray'){
  cyl(g,0x24745c,0,1.28,0,1.12,2.82,10,.64)
  const water=group(movers.root,o.x,o.y+2.76,o.z)
  for(let j=0;j<4;j++){
   const b=group(water,0,0,0,j*pi/2)
   for(let i=1;i<=14;i++){
    const u=i/14
    box(b,flat(0x9cefff),0,16*u*(1-u)-2.4*u,u*9,.135,.146,.44).rotation.x=-Math.atan((13.6-32*u)/9)
   }
  }
  batch(water);movers.push(time=>water.rotation.y=time*1.55)
 }else if(k==='flower'){
  for(let i=0;i<9;i++){
   const b=group(g,0,0,0,i*2.4)
   sphere(b,i%2?0x458234:0x73b529,0,2+i%3,1.91,.83,.34,3.5).rotation.x=-.58
  }
  if(k==='flower'){
   cyl(g,0x539924,0,4.57,0,.31,9,7)
   for(let j=0;j<10;j++)sphere(g,v%2?0xffcb13:0xff6388,2*sin(j*pi/5),9+2*cos(j*pi/5),0,.84,.84,.38)
   sphere(g,0x83441f,0,9,.12,1.58,1.58,.47)
  }
 }else if(k==='stool'){
  box(g,oak,0,6.62,0,5.8,.74,5.8)
  for(let i of [-1,1])for(let j of [-1,1])cyl(g,iron,i*2,3.35,2*j,.29,7.12,8)
  box(g,oak,0,9.54,-2.73,5.8,6,.48)
 }
}
