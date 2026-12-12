import {destinations,openPark} from './parks.js'
// All distances and vertical profiles use the same units as the simulation.
export const width=5.8
export const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)), mix=(x,y,a)=>x+(y-x)*a
export const delta=h=>Math.atan2(Math.sin(h),Math.cos(h))
const definitions=[
 {
  name:'Магазин игрушек',color:'#ffd337',tag:'Большой круг',fog:0xbedcf5,sky:0x69b8f8,
  knots:[[0,0],[0,-25],[0,-58],[7,-76],[26,-85],[58,-85],[77,-76],[81,-54],[73,-38],[49,-30],[37,-17],[41,0],[63,6],[89,3],[107,15],[106,34],[91,48],[64,52],[47,68],[28,83],[4,84],[-19,72],[-48,68],[-73,76],[-97,68],[-108,47],[-104,26],[-84,18],[-63,11],[-64,-9],[-84,-18],[-99,-33],[-99,-57],[-84,-77],[-59,-80],[-39,-69],[-34,-46],[-40,-22],[-34,0],[-36,24],[-24,42],[-6,39],[0,23]],
  // Heights are interpolated with horizontal tangents at each crest.
  profile:[[0,0],[.07,0],[.125,11],[.17,11],[.23,-5],[.263,-5],[.322,10],[.37,10],[.426,-3],[.48,-3],[.519,3],[.555,0],[.636,0],[.698,15],[.73,15],[.8,-2],[.839,-2],[.896,9],[.948,0],[1,0]],
  zones:[[0,'toys','Игрушки'],[.061,'cabinet','По верху шкафов'],[.209,'yard','Погрузочный двор'],[.31,'garden','Садовый центр'],[.417,'market','Супермаркет'],[.54,'pantry','Кондитерская'],[.647,'blocks','Город кубиков'],[.76,'space','Космодром'],[.878,'stock','Конвейер'],[.952,'toys','Игрушки']],
  spans:[[12,51,6.93],[65,109,4.2],[111,165,7.86],[167,192,4.32],[300,380,8.6],[617,697,8.48],[833,887,6.62]],
  fork:[629,679,1,4.35],vents:[[40,1.3,3],[134,-1.45,3.22],[157,3.15,2.32]],
  belt:[851,883],
  jumps:[.025,.136,.246,.355,.476,.58,.681,.745,.842,.911],pads:[.078,.18,.28,.385,.5,.63,.718,.81,.921],
 },
 {
  name:'Ночной квартал',color:'#4de9ff',tag:'Неоновая петля',fog:0x302755,sky:0x100e30,
  knots:[[0,0],[0,-38],[8,-61],[36,-77],[72,-78],[98,-63],[110,-39],[100,-17],[80,-12],[60,-23],[41,-10],[41,13],[60,26],[90,25],[108,43],[101,66],[75,82],[45,85],[23,71],[11,53],[-15,44],[-44,50],[-58,70],[-86,77],[-107,62],[-109,37],[-91,14],[-88,-9],[-107,-32],[-105,-58],[-85,-79],[-61,-75],[-50,-53],[-58,-33],[-48,-11],[-34,7],[-19,21],[-4,18]],
  profile:[[0,0],[.052,0],[.119,16],[.17,16],[.255,-4],[.32,-4],[.36,3],[.399,-3],[.46,-3],[.552,20],[.62,20],[.711,-5],[.76,-5],[.8,3],[.835,0],[.897,10],[.95,0],[1,0]],
  zones:[[0,'street','Неоновая улица'],[.104,'roof','Крыши'],[.226,'parking','Паркинг'],[.336,'metro','Метро'],[.445,'arcade','Игровой зал'],[.539,'roof','Высотки'],[.67,'street','Ночной рынок'],[.758,'metro','Экспресс'],[.854,'parking','Эстакада'],[.945,'street','Неоновая улица']],
  spans:[[102,199,9.12],[232,295,7.7],[326,355,4.47],[499,597,8.8],[598,614,4.32],[803,863,7.4]],
  fork:[515,568,-1,4.65],vents:[[114,2.3,3.14],[144,-1.66,3.58],[579,-2.5,3.16]],
  jumps:[.032,.14,.267,.365,.44,.53,.594,.723,.826,.899],pads:[.067,.174,.284,.341,.409,.488,.568,.638,.757,.847,.921]
 },
 {
  name:'Солнечная бухта',color:'#ff9164',tag:'Береговой спринт',fog:0xace5ef,sky:0x53b6f4,
  knots:[[0,0],[0,-37],[-8,-60],[-32,-73],[-60,-64],[-82,-37],[-94,-9],[-94,20],[-73,31],[-57,17],[-55,-9],[-43,-26],[-29,-20],[-29,3],[-33,35],[-20,61],[14,75],[46,75],[75,63],[96,38],[92,17],[78,-5],[88,-26],[102,-48],[88,-70],[59,-78],[32,-66],[25,-42],[34,-17],[51,-4],[57,18],[45,37],[23,41],[5,31],[0,16]],
  profile:[[0,0],[.071,0],[.135,14],[.172,14],[.25,-3],[.305,-3],[.343,4],[.391,-2],[.475,17],[.548,17],[.64,-2],[.71,-2],[.756,6],[.794,2],[.842,13],[.923,0],[1,0]],
  zones:[[0,'pier','Причал'],[.083,'beach','Пальмовый мыс'],[.208,'cafe','Кафе у моря'],[.312,'reef','Аквариум'],[.415,'cliff','Маяки'],[.551,'pier','Яхт-клуб'],[.686,'reef','Подводная галерея'],[.804,'beach','Дюны'],[.918,'pier','Причал']],
  spans:[[76,174,9.25],[365,460,7.88],[493,549,4.08],[694,782,8.48],[822,845,4.65]],
  fork:[94,150,1,3.74],vents:[],
  jumps:[.035,.127,.206,.286,.366,.486,.564,.654,.74,.866,.942],pads:[.09,.146,.237,.316,.406,.517,.611,.708,.812,.917]
 }
]
// A single arc-length table drives road vertices, vehicle contacts, map and AI.
function makeCourse(def,id){
 const {profile,knots}=def
 function curve(t){
  let i=Math.floor(t),u=t-i,m=knots.length
  const f=j=>{
   let [a,b,c,d]=[-1,0,1,2].map(n=>knots[(i+n+m)%m][j])
   return (a+4*b+c+u*(3*(c-a)+u*(3*(a-2*b+c)+u*(-a+3*b-3*c+d))))/6
  }
  return {x:f(0),z:f(1)}
 }
 const raw=[{...curve(0),s:0}]
 let length=0
 for(let i=1;i<=knots.length*64;i++){
  const p=curve(i/64),prev=raw[i-1]
  length+=Math.hypot(p.x-prev.x,p.z-prev.z)
  raw.push({...p,s:length})
 }
 const wrap=s=>((s%length)+length)%length
 const diff=(a,b)=>wrap(a-b+length/2)-length/2
 const n=Math.ceil(length*2.4),step=length/n
 const height=s=>{
  let u=wrap(s)/length,j=1
  while(profile[j][0]<u)j++
  const [x,y]=profile[j-1],[x2,y2]=profile[j],t=(u-x)/(x2-x)
  return mix(y,y2,t*t*(3-2*t))
 }
 const grade=s=>(height(s+.23)-height(s-.23))/.46
 let j=1
 const path=Array.from({length:n},(_,i)=>{
  const s=i*step
  while(raw[j].s<s)j++
  const a=raw[j-1],b=raw[j],f=(s-a.s)/(b.s-a.s)
  return {x:mix(a.x,b.x,f),z:mix(a.z,b.z,f),s,y:height(s)}
 })
 for(let i=0;i<n;i++){
  let p=path[i],a=path[(i+n-1)%n],b=path[(i+1)%n]
  p.h=Math.atan2(b.x-a.x,a.z-b.z);p.rx=Math.cos(p.h);p.rz=Math.sin(p.h)
 }
 function at(s,l=0){
  const k=wrap(s)/step,i=Math.floor(k),a=path[i%n],b=path[(i+1)%n],t=k-i
  const rx=mix(a.rx,b.rx,t),rz=mix(a.rz,b.rz,t)
  return {x:mix(a.x,b.x,t)+rx*l,z:mix(a.z,b.z,t)+rz*l,h:Math.atan2(rz,rx),rx,rz,y:height(s)}
 }
 function nearest(x,z,prev,wide=false){
  let d=1e9,r
  const k=Math.round(wrap(prev||0)/step),all=prev===undefined
  const range=wide?36:18
  for(let i=all?0:k-range;i<(all?n:k+range+1);i++){
   const p=path[(i+n)%n],v=(p.x-x)**2+(p.z-z)**2
   if(v<d){d=v;r=p}
  }
  let dx=x-r.x,dz=z-r.z
  const curvature=delta(path[(Math.round(r.s/step)+1)%n].h-path[(Math.round(r.s/step)+n-1)%n].h)/(step*2)
  const l=dx*r.rx+dz*r.rz
  return {s:wrap(r.s+(dx*r.rz-dz*r.rx)/clamp(1-curvature*l,.35,1.7)),l,h:r.h,rx:r.rx,rz:r.rz}
 }
 const zones=def.zones.map(([u,type,title],i)=>({s:u*length,end:(def.zones[i+1]?.[0]??1)*length,type,title,i}))
 function zone(s){
  let d=wrap(s);return zones.find(z=>d<z.end)||zones[0]
 }
 // Smooth tapers keep the guard rail, the visible shoulder and collision envelope together.
 const smooth=t=>t*t*(3-2*t)
 function half(s){
  s=wrap(s)
  for(const [a,b,w] of def.spans)if(s>a&&s<b)
   return mix(width,w,smooth(clamp(Math.min(s-a,b-s)/Math.min(15,(b-a)*.42))))
  return width
 }
 const [entry,exit,side,rise]=def.fork
 const split=s=>s>=entry&&s<=exit
 const deck=(s,l)=>l*side>0&&split(s)?rise*smooth(clamp(Math.min(s-entry,exit-s)/16)):0
 const base=(s,l)=>height(s)+deck(s,l)
 const pitch=(s,l)=>(base(s+.12,l)-base(s-.12,l))/.24
 const vents=def.vents.map(([s,l,r])=>({s,l,r,...at(s,l)}))
 const beltRange=def.belt||[-1,-1]
 const belt=s=>s>=beltRange[0]&&s<=beltRange[1]
 function ground(s,l){
  if(belt(s)&&Math.abs(l)>.25&&Math.abs(l)<5.28)return l<0?'fast':'slow'
  if(deck(s,l)>0)return 'bridge'
  const t=zone(s).type
  if(t==='beach'){
   if(s>690&&l>2+3.9*Math.sin(s*.163)+Math.max(0,Math.abs(s-740)-30)*.62)return 'water'
   return 'sand'
  }
  if(t==='parking'||t==='reef')return 'slick'
  return 'road'
 }
 const ramps=def.jumps.map((u,i)=>{
  let s=u*length,score=1e6
  if(i)for(let k=-16;k<=16;k++){
   let v=u*length+k
   let x=Math.abs(delta(at(v+15).h-at(v).h))*20+Math.abs(delta(at(v+7).h-at(v).h))*16+Math.abs(k)*.24+Math.abs(grade(v)) * 4
   if(zones.some(z=>Math.abs(diff(z.s,v+10))<12))x+=13
   if(x<score){score=x;s=v}
  }
  const high=i%3===1
  return {s:i?s:25,l:[0,-1.72,1.38,0][i%4],y:high?2.1:1.54,w:high?6.5:5.3,len:high?7.3:5.9}
 })
 for(const r of ramps){
  if(split(r.s)){r.l=-side*3.88;r.w=5.35}
  if(id===0&&r.s===25){r.l=-1.54;r.w=4.95}
 }
 function safe(s,r=7){
  for(let i=0;i<55;i++){
   if(ramps.every(b=>Math.abs(diff(b.s+b.len/2,s))>r))break
   s-=1
  }
  return wrap(s)
 }
 const pads=def.pads.map((u,i)=>({s:safe(u*length),l:[-2,2.36,-1.64,0][i%4]}))
  .filter(b=>!split(b.s)&&!belt(b.s)&&vents.every(v=>Math.abs(v.s-b.s)>5.5))
 pads.push({s:entry+19,l:side*3.8})
 const gates=Array.from({length:Math.floor(length/68)},(_,i)=>safe(i?i*length/Math.floor(length/68)+8:11,10))
  .filter(s=>vents.every(v=>Math.abs(s-v.s)>5.5)&&Math.abs(s-entry)>4&&Math.abs(s-exit)>4)
 const cells=Array.from({length:Math.floor(length/48)},(_,i)=>{
  let s=safe(i*length/Math.floor(length/48)+19,6)
  for(let n=0;n<12&&gates.some(v=>Math.abs(diff(v,s))<5);n++)s=wrap(s+1)
  return {s,l:[1.6,-2.95,0,2.87,-1.4][i%5]}
 }).map(b=>{
  if(split(b.s))b.l=side*3.6
  for(const pad of pads)if(Math.abs(b.s-pad.s)<3.5&&Math.abs(b.l-pad.l)<2.3)b.s+=5.9
  for(const v of vents)if(Math.abs(v.s-b.s)<5)b.l=-Math.sign(v.l)*3.4
  return {...b,...at(b.s,b.l),y:base(b.s,b.l)}
 })
 const props=Array.from({length:Math.floor(length/53)},(_,i)=>{
  const s=safe(45+i*length/Math.floor(length/53),8),l=(i%2?1:-1)*(4.78+.26*Math.sin(i))
  return {...at(s,l),s,l,kind:i%3,r:i%3===0?1.09:.92}
 }).filter(p=>p.s>26&&p.s<length-20&&gates.every(g=>Math.abs(diff(g,p.s))>5)&&!split(p.s)&&!belt(p.s)&&half(p.s)>5.6&&vents.every(v=>Math.abs(v.s-p.s)>5))
 const surf=(s,l)=>{
  let h=base(s,l),slope=pitch(s,l)
  for(let r of ramps){
   const ds=diff(s,r.s)
   if(ds>=0&&ds<r.len&&Math.abs(l-r.l)<r.w/2)return {h:h+ds/r.len*r.y,slope:slope+r.y/r.len,ramp:true}
  }
  return {h,slope,ramp:false}
 }
 const heights=profile.map(p=>p[1])
 const min=Math.min(...heights),max=Math.max(...heights)
 const distance=path.reduce((sum,p,i)=>sum+Math.hypot(step,p.y-path[(i+1)%n].y),0)
 const scale=53/Math.max(...path.map(p=>Math.max(Math.abs(p.x),Math.abs(p.z))))
 return {...def,id,min,max,length,distance,height,grade,surf,at,nearest,path,wrap,diff,zones,zone,ramps,pads,gates,cells,props,scale,half,split,deck,base,pitch,vents,belt,beltRange,ground}
}
export const courses=[...definitions,...destinations].map((def,id)=>{
 const track=makeCourse(def,id)
 return def.open?openPark(track):track
})
