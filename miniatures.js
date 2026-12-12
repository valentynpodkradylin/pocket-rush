import {group,box,cyl,sphere,ring,flat,paint,panel,label,batch} from './model.js'
import {brick,rocket,tree,castle,shop,balloons} from './store.js'
import {coast} from './districts.js'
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
   box(r,0x36576c,x,y,d+.44,4.75,6.59,.23)
   box(r,0x82bdd1,x,y+1.73,d+.57,4.59,2.98,.05)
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
  box(g,iron,0,5.02,0,34,.72,16)
  box(g,0xb72c21,0,7.84,0,36,5.21,17,.82)
  box(g,white,-5,13,0,24,6.6,16.44,1)
  box(g,0x21445a,5.84,13,0,4.3,5.63,16.56,.42)
  box(g,cream,0,7.36,0,36.12,.86,17.1)
  for(let i of [-1,1]){
   panel(g,sign('SUNNY • MAIL','#bc301e'),-6,12.94,i*8.26,14,3.46,i<0?pi:0)
   box(g,white,17.97,7.71,i*5.46,.23,1.48,3.01)
   for(let j of [-1,1]){
    const w=group(g,i*11,3.2,j*6.6)
    for(let [r,d,c] of [[3.31,3,dark],[2.15,3.2,0xb1b4b5],[1.52,3.38,iron],[.79,3.51,white]])cyl(w,c,0,0,0,r,d,22).rotation.x=pi/2
   }
  }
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
 }else if(o.kind==='mine'){
  for(let n=-7;n<=7;n++){
   const x=7.6*n,y=t.terrain(x,o.z)-o.y
   const f=group(g,x,y,0)
   for(let i of [-1,1]){
    box(f,0x5f3d29,0,4,i*11,8.1,20,3)
    box(f,oak,0,4,i*9.42,1.1,16,1.2)
    box(f,oak,0,10,i*7,1.13,7.5,1.13).rotation.x=-i*.8
   }
   box(f,0x513124,0,13.67,0,8.6,4.37,23)
   box(f,oak,0,11.73,0,1.26,1.46,20)
   if(n%2===0){
    cyl(f,iron,0,10,0,1.14,.8,9,.39)
    sphere(f,flat(0xffda77),0,9.61,0,.56)
   }
  }
 }else if(o.kind==='skeleton'){
  for(let i=0;i<12;i++){
   const b=group(g,0,10.34+sin(i*.31)*2,i*1.76-10)
   sphere(b,white,0,2,0,1.31,1.31,1.2)
   for(let j of [-1,1])cyl(b,white,j*2.92,1.09,0,.45,6.43,8,.43).rotation.z=j*1.29
   if(i>1&&i<10)ring(b,white,0,-1.27,0,4.88,.29,19)
  }
  box(g,white,0,10.77,13,6,4.2,6,.7)
  for(let i of [-1,1]){
   sphere(g,dark,2.83*i,11.28,14,1,1.28,1.2)
   for(let n=0;n<6;n++)cyl(g,white,i*2.35,8.07,11+n*.84,.07,1.8,7,4.23)
  }
 }
}
const {sin,cos}=Math
function saloon(g,v){
 box(g,0x7e4026,0,7,0,23,16.1,17)
 for(let i=-11;i<=11;i++)box(g,i%2?0xc37940:0xab6033,i,7,8.56,.94,17,.3)
 for(let j of [-1,1]){
  box(g,dark,j*7,5,8.78,5.29,5.54,.28)
  box(g,cream,j*7,5,8.93,5.31,.32,.12)
  box(g,oak,j*9.7,4.4,10.2,.62,10.4,.63)
 }
 box(g,dark,0,3.77,8.8,5.5,8,.51)
 box(g,oak,0,9.74,9.5,25,.72,5.24)
 panel(g,sign(['SALOON','COPPER INN','SHERIFF','GENERAL STORE'][v%4],'#642f20'),0,13.1,8.98,20.67,5.14)
}
export function prop(g,o,t,a,movers){
 const k=o.kind,v=o.variant,col=colors[v%6]
 if(k==='house'){house(g,a,v);return}
 if(k==='leg'){box(g,oak,0,5.3,0,1.55,10.7,1.55);return}
 if(['kitchen','mine','skeleton','van'].includes(k)){canopy(g,t,o);return}
 if(k==='tree'||k==='palm'){const b=group(g);b.scale.setScalar(k==='palm'?2:2.8);tree(b,0,0,k==='palm');return}
 if(k==='saloon'){saloon(g,v);return}
 if(k==='mail'){
  box(g,oak,0,3.15,0,.74,7.4,.67)
  box(g,0x246aa1,0,7,0,2.33,2.75,4.46,.96)
  box(g,red,1.25,8,0,.14,2.07,.21);box(g,red,1.25,9,-.56,.15,.87,1.33)
 }else if(k==='bin'){
  cyl(g,0x315f53,0,4,0,3,8.5,16,1.12);cyl(g,0x193d3c,0,8.31,0,3.56,.85,16)
  for(let i=0;i<16;i++){let b=group(g,0,0,0,i*pi/8);box(b,0x37796d,0,4,3.15,.35,7,.23)}
 }else if(k==='fence'){
  for(let i=-4;i<=4;i++){box(g,0xe5c285,i*2.12,4,0,1.89,12,.56);cyl(g,0xe5c285,i*2.12,10.56,0,1.34,1.29,4,.01)}
  for(let y of [2,7])box(g,oak,0,y,0,19,.74,1.07)
 }else if(k==='shrub')sphere(g,0x51832e,0,2.14,0,4,3.24,3.7)
 else if(k==='spray'||k==='fountain'){
  if(k==='fountain'){
   cyl(g,0xe3bf93,0,.57,0,5.7,2,23)
   cyl(g,0x25aaca,0,1.63,0,5.11,.17,23)
  }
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
 }else if(k==='flower'||k==='fern'){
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
 }else if(k==='shelf'){
  for(let side of [-1,1]){
   const b=group(g,side*5.38,0,0,side<0?pi/2:-pi/2)
   for(let i of [-1,1])shop(group(b,i*3.86),v%2?'market':'toys',7.67,v+i+1,a)
  }
 }else if(k==='can'||k==='barrel'){
  cyl(g,k==='barrel'?oak:0xc3c6be,0,3.1,0,2.32,6.2,15)
  for(let y of [.43,5.97])cyl(g,iron,0,y,0,2.41,.39,16)
  if(k==='can'){
   cyl(g,col,0,3.1,0,2.36,4.78,16)
   panel(g,sign('POP!','#1f5786'),0,3.4,2.37,3.67,1.46)
  }
 }else if(k==='pallet'){
  shop(group(g,0,0,2),'stock',9.92,2,a)
 }else if(k==='cooler'||k==='till'){
  const fridge=k==='cooler'
  box(g,0x96adbe,0,o.h/2,0,o.w,o.h,o.d)
  box(g,fridge?0x3a7b9c:iron,0,o.h*.47,o.d/2,o.w*.91,o.h*.8,.34)
  for(let i of [-1,1])box(g,white,i*o.w*.24,o.h*.45,o.d/2+.26,.29,o.h*.8,.38)
  panel(g,sign(fridge?'FROST':'CASH','#104da1'),0,o.h-.82,o.d/2+.54,o.w,2)
 }else if(k==='cart'){
  for(let x of [-3,3]){
   for(let z of [-3,3])cyl(g,iron,x,.97,z,.89,.55,10).rotation.z=pi/2
   for(let i=0;i<7;i++)box(g,0xb9bfc8,x,2.4+i*.7,0,.17,.19,9)
   for(let i=-4;i<=4;i++)box(g,0xb9bfc8,x,4.28,i,.16,5.34,.19)
  }
  box(g,iron,0,2.5,0,6,.29,9);box(g,red,0,7.12,4.56,6.6,.55,.53)
 }else if(k==='pillar'){
  cyl(g,0xfceabb,0,14,0,2.56,31,13,.87)
  for(let y of [1,25])box(g,0xc59a68,0,y,0,6.6,1.91,6.6)
 }else if(k==='vase'||k==='podium'||k==='fossil'){
  box(g,0xe6c596,0,2.25,0,o.w,4.5,o.d)
  panel(g,sign('EXPO   '+(v+1),'#19334e'),0,2,o.d/2+.04,4.32,1.12)
  if(k==='vase'){
   sphere(g,0x9a4a21,0,7,0,2.4,3.7,2.4)
   cyl(g,cream,0,10.19,0,1.26,2,13,1.7)
   cyl(g,cream,0,7,0,2.43,.73,18)
  }else if(k==='fossil'){
   for(let i=-4;i<=4;i++){
    sphere(g,white,i*1.68,11-.13*i*i,0,.98,1,1.09)
    ring(g,white,1.68*i,8.67-.11*i*i,0,2.45,.19,13).rotation.y=pi/2
   }
   box(g,white,6.83,8.81,0,4.87,3.16,3.72,.83)
   sphere(g,dark,6.68,9.36,1.77,.97)
  }else{
   const art=group(movers.root,o.x,o.y+8,o.z)
   box(art,paint(col,true),0,0,0,3.7,3.7,3.7).rotation.z=.81
   movers.push(time=>art.rotation.y=time+v)
  }
 }else if(k==='bench'){
  for(let i of [-4,4])box(g,iron,i,1.76,0,.67,3.7,3.97)
  box(g,oak,0,3.46,0,13,.72,4.4)
 }else if(k==='solar'){
  cyl(g,0x1b2250,0,7,0,.28,14,8)
  const planet=group(movers.root,o.x,o.y+16,o.z)
  sphere(planet,v<10?flat(0xffc232):col,0,0,0,5.14)
  ring(planet,flat(v%2?0x5ef5fd:0xffbf5c),0,0,0,7.39,.38,28).rotation.x=1.3
  sphere(planet,white,8.33,0,0,1.05)
  batch(planet);movers.push(time=>planet.rotation.y=time*.4+v)
 }else if(k==='tunnel'){
  for(let i=-5;i<=5;i++){
   const b=group(movers.root,o.x,o.y+5.8,o.z+i*3.5)
   ring(b,flat(i%2?0x7f61ff:0x40fdff),0,0,0,11,.28,25)
   for(let j=0;j<8;j++)box(b,flat(j%2?cream:0xff73ec),10*sin(j*pi/4),10*cos(j*pi/4),0,.92,.92,.74)
   batch(b);movers.push(time=>b.rotation.z=time*.74+i*.18)
  }
 }else if(k==='rocket'){g.scale.setScalar(2.6);rocket(g,0,0)}
 else if(k==='cube'){
  box(g,col,0,3.5,0,7,7,7,.37)
  for(let i=0;i<4;i++)panel(group(g,0,0,0,i*pi/2),sign(String.fromCharCode(65+v%26),'#2860bd'),0,3.5,3.53,6,5.91)
 }else if(k==='ball'){
  sphere(g,paint(col,true),0,2.51,0,2.53)
  cyl(g,white,0,2.52,0,2.55,.58,19)
 }else if(k==='castle'){g.scale.setScalar(1.8);castle(g,7.5)}
 else if(k==='plane'){
  const b=group(movers.root,o.x,o.y+11,o.z)
  sphere(b,col,0,0,0,1.34,1.51,5.22)
  for(let y of [-1,1])box(b,cream,0,y,-.68,11,.32,2.38)
  box(b,red,0,1.13,3.34,.32,3,2)
  box(b,white,0,.75,3.45,5,.25,1.42)
  batch(b);movers.push(time=>{b.rotation.y=time*.36+v;b.position.y=o.y+11+sin(time*2+v)})
 }else if(k==='cactus'){
  cyl(g,0x419354,0,5.74,0,1.24,12.8,9)
  for(let i of [-1,1]){
   box(g,0x419354,1.3*i,5.5+i,0,3.63,1.42,1.42)
   cyl(g,0x419354,i*2.83,7.5+i,0,.78,5,8)
  }
 }else if(k==='rock')cyl(g,v%2?0xac5537:0xcf8250,0,4,0,6,13,7,.57)
 else if(k==='wagon'){
  box(g,oak,0,4.25,0,10,3.87,6)
  for(let x of [-3.4,3.4])for(let i of [-1,1]){
   ring(g,dark,x,2.6,i*3.14,2.53,.25,16)
   for(let j=0;j<5;j++)box(g,oak,x,2.6,i*3.14,.14,5,.21).rotation.z=j*pi/5
  }
 }else if(k==='funnel'){
  cyl(g,white,0,11,0,6.13,23,21)
  cyl(g,red,0,18,0,6.2,6,21)
  cyl(g,iron,0,23,0,6.32,3.45,21)
 }else if(k==='chair'){
  for(let j of [-1,1])for(let x of [-2,2])box(g,white,x,1.51,j*3,.36,3.31,.36)
  box(g,white,0,2.64,0,5,1,10)
  box(g,col,0,3.22,0,4.38,.46,8.92)
  box(g,white,0,5,-4.36,4.75,5.61,.96).rotation.x=-.41
 }else if(k==='lifering'){
  ring(g,red,0,3,0,2.43,.63)
  for(let i=0;i<4;i++)box(g,white,2.42*cos(i*pi/2),3+2.42*sin(i*pi/2),0,1.32,1.32,1.32)
 }else if(k==='umbrella'){
  cyl(g,white,0,5.26,0,.26,11,8)
  cyl(g,col,0,10.57,0,7.16,3,12,.06);cyl(g,white,0,9.1,0,7.21,.44,12)
 }else if(k==='cone')cyl(g,0xff5b13,0,2,0,1.18,4.22,10,.1)
}
