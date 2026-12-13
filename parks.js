// The open circuits use a sampled racing line, without walls along the route.
const {sin,cos,abs,hypot}=Math
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v))
function ramp(x,z,h,w,len,y){
 const rx=cos(h),rz=sin(h)
 return {x,z,h,w,len,y,rx,rz}
}
export function openPark(t){
 const {length:L,wrap,theme:k}=t,at0=t.at
 const suburb=k==='suburb'
 const hill=(x,z,u,v,w,d)=>{const r=Math.min(1,((x-u)/w)**2+((z-v)/d)**2);return (1-r)**2}
 const terrain=(x,z)=>suburb?
  7*hill(x,z,114,-108,51,42)-2.5*hill(x,z,64,-57,32,34)
  +5*hill(x,z,85,44,36,51)+7.7*hill(x,z,-63,110,63,37)
  +4.2*hill(x,z,-124,-83,26,46):
  4.3*hill(x,z,-77,-98,45,37)+5.8*hill(x,z,117,-66,37,51)
  +6.3*hill(x,z,100,109,69,40)+4.7*hill(x,z,-21,81,46,47)
  -1.8*hill(x,z,-132,65,29,42)
 const at=(s,l=0)=>{const p=at0(s,l);p.y=terrain(p.x,p.z);return p}
 const base=(s,l=0)=>at(s,l).y
 const pitch=(s,l=0)=>(base(s+.2,l)-base(s-.2,l))/.4
 const path=t.path
 for(let p of path)p.y=terrain(p.x,p.z)
 // A coarse search plus a short exact projection also works far from the racing line.
 function nearest(x,z,prev){
  let best=Infinity,p
  const check=a=>{let d=(a.x-x)**2+(a.z-z)**2;if(d<best){p=a;best=d}}
  for(let i=0;i<path.length;i+=9)check(path[i])
  let index=Math.round(p.s/L*path.length)
  for(let j=-10;j<=10;j++)check(path[(index+path.length+j)%path.length])
  const dx=x-p.x,dz=z-p.z
  return {s:wrap(p.s+dx*p.rz-dz*p.rx),l:dx*p.rx+dz*p.rz,h:p.h,rx:p.rx,rz:p.rz,d:Math.sqrt(best)}
 }
 const bounds={x:168,z:146},patches=[],solids=[],objects=[],ramps=[],pads=[],vents=[],cells=[]
 const add=(kind,x,z,w,d,h,variant=0,barrier=true)=>{
  const obj={kind,x,z,w,d,h,variant,y:terrain(x,z)}
  objects.push(obj)
  if(barrier)solids.push(obj)
  return obj
 }
 function free(x,z,w,d,space=6.6){
  if(abs(x)+w/2>bounds.x||abs(z)+d/2>bounds.z)return false
  for(let i=0;i<path.length;i+=5){
   const p=path[i]
   if(abs(x-p.x)<w/2+space&&abs(z-p.z)<d/2+space)return false
  }
  return !solids.some(o=>abs(o.x-x)<(w+o.w)/2+1.5&&abs(o.z-z)<(d+o.d)/2+1.5)
 }
 function patch(surface,x,z,w,d){patches.push({surface,x,z,w,d})}
 const main='grass',road=suburb?'street':'brick',radius=suburb?8.2:6.55
 const hose=suburb?null:{x:-83,at:x=>-19+1.4*sin(x*.36)}
 if(suburb){
  patch('concrete',-54,-3,33,165);patch('street',-54,-3,23,165)
  patch('concrete',-86,-30,42,28)
  add('van',-54,-35,36,17,17,0,false)
  for(let sign of [-1,1])for(let j of [-1,1])add('tyre',-54+sign*11,-35+j*6.6,6.2,2.6,6.2)
  patch('concrete',90,-110,128,39)
  patch('pitch',82,-49,71,39)
  patch('gravel',127,8,54,69)
  patch('street',80,35,86,26);patch('grass',91,99,53,35)
  patch('wood',-74,109,65,19)
  patch('wet',-117,7,29,42)
 }else{
  patch('tile',-2,-43,89,72)
  add('kitchen',-2,-43,89,72,26,0,false)
  for(let i of [-1,1])for(let j of [-1,1])add('leg',-21.5+i*14.5,-40+j*12,1.55,1.55,10.7)
  for(let [x,z] of [[-41,-38],[36,-30],[34,-58],[-39,-64]])if(free(x,z,3,3,3))add('stool',x,z,3,3,10)
  patch('dirt',33,-111,68,36)
  patch('gravel',118,-64,74,24)
  patch('water',74,23,122,12);patch('wood',78,23,11,17)
  patch('water',42,-3,48,21)
  patch('wood',-22,47,35,21)
  patch('dirt',-120,87,67,54)
  patch('concrete',-124,-65,42,47)
 }
 // Both scenery and box collisions use the positions below. Reserve clear
 // footprints before the less important garden props are scattered.
 const fixtures=[]
 function install(kind,s,l,size=1.2,height=8){
  const p=at(s,l)
  if(p.x<-165||p.x>165||Math.abs(p.z)>143||nearest(p.x,p.z).d<size*.5+5)return
  const item={...p,kind,s,l,w:size,d:size,h:height,yaw:p.h,variant:fixtures.length}
  if(solids.some(o=>Math.abs(o.x-p.x)<o.w/2+size*.43&&Math.abs(o.z-p.z)<o.d/2+size*.43))return
  fixtures.push(item);solids.push(item)
 }
 for(const sign of [-1,1]){
  if(suburb){
   for(let s of [103,122,141,160])install('garage',s,sign*15,9.6,13)
   for(let s of [195,214,233,252,271,290])install('skate',s,sign*12,3.3,5)
   for(let s of [362,393])install('basket',s,sign*11,1.1,11)
   for(let s of [470,488,506,524,542])install('warning',s,sign*9,1.6,3)
   for(let s of [850,875,900,925,950])install('fair',s,sign*13,6.8,8)
   for(let s of [1045,1060,1075,1090,1105,1120])install('bridge',s,sign*10,1.2,4)
   for(let s of [1228,1246,1264])install('wash',s,sign*10,2.3,10)
   for(let s=1346;s<1480;s+=21)install('streetlight',s,sign*10,1.1,16)
  }else{
   for(let s of [272,292,310])install('cabinet',s,sign*13,8,13)
   for(let s of [343,363,383,403])install('carrots',s,sign*12,5.1,7)
   for(let s of [455,464,473,482,491,500,509,518])install('glasshouse',s,sign*10,1,15)
   for(let s=562;s<696;s+=14)install('rose',s,sign*10,3,9)
   for(let s of [804,819,834,849])install('bridge',s,sign*9,1.3,4)
   for(let s of [1114,1130,1146,1162,1178])install('rope',s,sign*9.4,1.1,8)
   for(let s of [1227,1252,1277,1302])install('castle',s,sign*12,6,5)
   for(let s of [1372,1402,1432])install('honey',s,sign*11,5.1,7)
  }
 }
 if(suburb){
  install('crane',507,-18,6,34)
  install('bus',630,14,5,9)
  install('bus',659,14,5,9)
 }else{
  install('mill',1047,-15,8,22)
  install('mill',998,14,8,22)
  for(let s of [1552,1584,1611])install('pot',s,10,4.6,7)
 }
 const types=suburb?['house','tree','mail','fence','bin','shrub','spray','tree']:['house','tree','fence','flower','spray','shrub','tree','bin']
 const dims={house:[32,30,24],tree:[4,4,25],mail:[2,2,9],fence:[19,2,10],bin:[6,6,9],shrub:[7,6,5],spray:[1.5,1.5,2],flower:[4,4,9]}
 let seed=1998+t.id*97
 const rand=()=>((seed=seed*16807%2147483647)/2147483647)
 function put(kind,x,z,v){
  const [w,d,h]=dims[kind]
  if(k==='home'&&abs(x+2)<46&&abs(z+43)<39)return false
  if(free(x,z,w,d)){
   add(kind,x,z,w,d,h,v)
   return true
  }
 }
 if(k==='suburb'||k==='home'){
  for(let x of [-93,-20,21,67,94,-137,141])for(let z of [-61,-13,30,76,117,-120])put('house',x,z,Math.round(rand()*5))
  for(let z of [-65,4,40,67])put('mail',k==='suburb'?-69:-99,z,0)
 }
 // Reserve both sides of each landmark before filling unused spaces.
 for(let v=0;v<113;v++){
  const kind=types[v%types.length]
  for(let n=0;n<24;n++)if(put(kind,Math.round(rand()*314-157),Math.round(rand()*276-138),v))break
 }
 // Faster routes take off from the outside of bends. The opposite lane carries the speed pad.
 const jumps=suburb?[62,149,210,236,312,418,494,560,676,773,849,963,1081,1145,1273,1394,1475,1572]:[49,113,255,343,389,527,601,668,767,807,910,981,1051,1134,1230,1319,1430,1543]
 for(let [i,s] of jumps.entries()){
  const l=i%2?-2.85:2.85,p=at(s,l)
  const high=suburb?[210,494,1081].includes(s):[389,807,1230].includes(s)
  const r=ramp(p.x,p.z,p.h,high?6.4:5.1,high?10:6.5,high?3.94:i%2?1.85:2.14)
  Object.assign(r,{s,l});ramps.push(r)
  const u=wrap(s-12),b=at(u,-l)
  pads.push({s:u,l:-l,...b})
 }
 for(const s of (suburb?[226,512,1099]:[406,825,1247])){
  const r=ramps.find(q=>s-q.s>0&&s-q.s<23)
  const p=at(s,r.l)
  vents.push({...p,s,l:r.l,r:2.82})
 }
 for(let i=0;i<29;i++){
  const s=(i+.38)*L/29,l=i%2?-3:3
  if(ramps.every(r=>Math.abs(r.s+4-s)>6))cells.push({s,l,...at(s,l)})
 }
 const checkpoints=Array.from({length:Math.round(L/32)},(_,i)=>i)
  .map((i,_,list)=>{const s=(i+1)*L/list.length;return {...at(s),s,r:i===list.length-1?7.5:10.4}})
 const gates=Array.from({length:23},(_,i)=>(i+.2)*L/23).filter(s=>ramps.every(r=>Math.abs(r.s+4-s)>8))
 const stars=[]
 for(let i=0;i<5;i++){
  for(let j=0;j<150;j++){
   const s=L*((i+.48)/5)+rand()*21-10,l=(j%2?1:-1)*(10+rand()*17)
   const p=at(s,l)
   if(!free(p.x,p.z,2.8,2.8,7)||stars.some(b=>hypot(p.x-b.x,p.z-b.z)<25))continue
   stars.push({...p,s,l});break
  }
 }
 function material(x,z,p){
  for(let i=patches.length-1;i>=0;i--){
   const a=patches[i]
   if(abs(x-a.x)<=a.w*.5&&abs(z-a.z)<=a.d*.5)return a.surface
  }
  if(road&&(p||nearest(x,z)).d<radius)return road
  return main
 }
 function contact(x,z,h=0){
  let y=terrain(x,z),slope=0
  for(const a of ramps){
   let dx=x-a.x,dz=z-a.z
   if(abs(dx)>20||abs(dz)>20)continue
   let d=dx*a.rz-dz*a.rx
   if(d>=0&&d<a.len&&abs(dx*a.rx+dz*a.rz)<a.w/2){
    y+=d*a.y/a.len;slope=cos(a.h-h)*a.y/a.len
   }
  }
  const dx=sin(h)*.15,dz=-cos(h)*.15
  const tilt=(terrain(x+dx,z+dz)-terrain(x-dx,z-dz))/.3
  return {h:y,slope:slope+tilt,ramp:!!slope,tilt}
 }
 const surf=(s,l=0)=>{const p=at(s,l);return contact(p.x,p.z,p.h)}
 const ground=(s,l=0)=>{const p=at(s,l);return material(p.x,p.z,{d:abs(l)})}
 const heights=path.map(v=>v.y)
 const min=Math.floor(Math.min(...heights)),max=Math.ceil(Math.max(...heights,...ramps.map(r=>terrain(r.x,r.z)+r.y)))
 const distance=path.reduce((a,v,i)=>a+hypot(L/path.length,v.y-path[(i+1)%path.length].y),0)
 return {...t,fixtures,hose,at,base,pitch,grade:pitch,height:base,path,nearest,scale:.323,min,max,distance,terrain,contact,ground,surf,material,main,road,radius,patches,objects,solids,ramps,pads,vents,cells,gates,stars,bounds,checkpoints,props:[],half:()=>9}
}
