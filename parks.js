// Open parks share the spline tools with the original circuits. Here the spline
// guides the opponents and checkpoints. It does not constrain a driver's position.
const layouts=[
 [[-54,5],[-54,-38],[-54,-78],[-17,-80],[32,-80],[82,-76],[82,-36],[60,-19],[22,-19],[15,9],[48,22],[88,20],[90,63],[62,80],[13,78],[-11,45],[-52,65],[-54,35]],
 [[-83,4],[-83,-46],[-69,-80],[-30,-78],[-25,-41],[-12,-12],[26,-19],[20,-72],[50,-83],[85,-66],[85,-11],[78,47],[42,72],[13,46],[-27,76],[-79,69],[-83,36]],
 [[-84,18],[-84,-25],[-84,-81],[-34,-81],[-34,-37],[-34,19],[-6,27],[17,9],[17,-41],[17,-81],[72,-81],[80,-50],[80,39],[70,78],[20,78],[-33,56],[-84,80],[-84,49]],
 [[-68,0],[-68,-62],[-53,-82],[9,-82],[25,-48],[-20,-28],[-16,8],[24,18],[56,-12],[52,-57],[91,-54],[98,1],[98,59],[43,78],[-15,56],[-65,76],[-68,35]],
 [[-15,3],[-15,-41],[-23,-83],[14,-82],[31,-51],[86,-74],[91,-20],[56,5],[79,64],[30,75],[8,37],[-23,61],[-73,73],[-94,26],[-85,-44],[-54,-39],[-60,16],[-15,42]],
 [[-78,0],[-78,-48],[-46,-79],[6,-53],[59,-84],[94,-52],[69,-13],[23,-8],[15,25],[48,45],[92,34],[77,79],[10,80],[-19,43],[-48,70],[-78,44]],
 [[-76,12],[-76,-26],[-76,-66],[-39,-86],[-16,-48],[39,-68],[81,-54],[64,-16],[90,13],[71,59],[33,79],[30,31],[-8,14],[-33,48],[-17,81],[-78,78],[-76,45]],
 [[-81,0],[-81,-45],[-54,-81],[11,-81],[62,-81],[86,-57],[50,-17],[80,12],[93,56],[40,83],[22,39],[-22,17],[-11,-29],[-49,-24],[-48,18],[-27,67],[-83,81],[-81,42]],
 [[-82,0],[-82,-57],[-63,-78],[-21,-79],[11,-56],[44,-79],[89,-73],[89,-28],[62,-5],[89,27],[89,77],[19,74],[28,32],[-17,21],[-29,67],[-82,79],[-82,36]],
 [[-34,0],[-34,-38],[-22,-82],[31,-82],[64,-47],[64,33],[27,80],[-29,80],[-68,48],[-34,35]]
]
const settings=[
 ['Летний проезд','suburb',0,'#bde749','Проедь под фургоном и сверни с асфальта на газон.','Улица|Гаражи|Лужайки|Клёновый переулок'],
 ['За калиткой','home',1,'#ffb849','Ищи проход через кухню. Мокрые участки у клумб легко пройти в заносе.','Задний двор|Кухня|У ручья|Садовая дорожка'],
 ['Последняя смена','shop',2,'#67ebf8','На плитке держи скорость, а перед морозильником отпусти газ.','Бакалея|Склад|Холодный зал|Кассы'],
 ['Орбитальная ночь','orbit',3,'#a595ff','Двигайся под кольцами планетария к светящемуся макету Солнца.','Планетарий|Лунный зал|Спутники|Тёмная галерея'],
 ['Зал гигантов','gallery',4,'#ffbf72','На паркете легко уйти в занос. Проскочи под скелетом между колоннами.','Атриум|Колоннада|Ископаемые|Зал книг'],
 ['Тропический купол','glass',5,'#54e597','Объезжай бассейны по гравию или рискни срезать путь через воду.','Пальмовая аллея|Фонтаны|Папоротники|Розарий'],
 ['Заводной экспресс','play',6,'#ff73a3','Слушай ноты напольных клавиш и следи за поездом на переезде.','Пианино|Депо|Конструктор|Мячики'],
 ['Медный каньон','west',7,'#ff9754','Сохраняй скорость на грунте, держись центра штольни и следи за перекати-полем.','Главная улица|Штольня|Кактусы|Старая станция'],
 ['Мандариновый рейс','deck',8,'#59deed','Пройди между шезлонгами по сухой палубе и перепрыгни через край бассейна.','Променад|Корма|Бассейн|Солнечная палуба'],
 ['Девятый вал','storm',8,'#829eff','Тот же лайнер в шторм. Мокрая палуба требует более раннего торможения.','Мокрая палуба|Корма|Бассейн|Рубка'],
 ['Каскад','arena',9,'#ffcd37','Свободная площадка. Разгонись перед трамплином и попробуй собрать все звёзды.','Арена|Рампы|Ангары|Трибуны']
]
export const destinations=settings.map(([name,theme,index,color,hint,titles])=>{
 const ship=index===8,arena=index===9
 const inside=['gallery','shop','play','orbit','glass'].includes(theme)
 const storm=theme==='storm',night=storm||theme==='orbit'
 return {name,theme,ship,inside,arena,storm,night,open:true,color,hint,knots:layouts[index],
  fog:storm?0x304564:night?0x1a2245:theme==='west'?0xffd098:0xb8d9ef,
  sky:storm?0x142344:night?0x081432:0x63bafb,
  zones:titles.split('|').map((s,i)=>[i*.25,theme,s]),profile:[[0,0],[1,0]],
  jumps:[],pads:[],spans:[],fork:[-8,-5,1,0],vents:[]}
})
const {sin,cos,abs,hypot}=Math
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v))
function ramp(x,z,h,w,len,y){
 const rx=cos(h),rz=sin(h)
 return {x,z,h,w,len,y,rx,rz}
}
export function openPark(t){
 const {length:L,wrap,theme:k,ship,arena}=t
 const at0=t.at,inside=t.inside
 const rolling=k==='west'||k==='glass'||k==='home'||k==='suburb'
 const terrain=(x,z)=>{
  if(k==='west')return 5.7*sin(.043*x)*cos(.036*z)+3.2*sin(z*.055)
  if(k==='glass')return 2.82*sin(.047*x)*sin(z*.041)
  if(k==='home')return 2.5*clamp((x-19)/44,0,1)*sin(z*.054)
  if(k==='suburb')return 1.6*sin(x*.038)*cos(z*.052)*clamp((abs(x+54)-20)/14,0,1)
  if(k==='orbit')return 4.2*clamp((x-25)/33,0,1)
  if(k==='gallery')return 3.2*clamp((-z-23)/19,0,1)
  if(k==='shop')return 2.75*clamp((-z-38)/22,0,1)
  if(ship)return 4*clamp((z-14)/26,0,1)
  return 0
 }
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
 const bounds={x:113,z:100},patches=[],solids=[],objects=[],ramps=[],pads=[],vents=[],cells=[]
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
 const main={suburb:'grass',home:'grass',shop:'tile',gallery:'marble',orbit:'cosmos',west:'dirt',glass:'grass',deck:'teak',storm:'wet',play:'rug',arena:'concrete'}[k]
 const hose=k==='home'?{x:-83,at:x=>-19+1.4*sin(x*.36)}:null
 let road={home:'brick',suburb:'street',west:'dirt',glass:'gravel',gallery:'carpet',play:'wood'}[k]
 const radius=k==='suburb'?10:k==='home'?6.4:7.3
 if(k==='suburb'||k==='home'){
  const a=k==='suburb'?-54:-83
  patch('concrete',a,0,33,193);patch('street',a,0,23,193)
  if(k==='suburb'){
   patch('concrete',-86,-30,42,28)
   add('van',a,-35,36,17,17,0,false)
   for(let sign of [-1,1])for(let j of [-1,1])add('tyre',a+sign*11,-35+j*6.6,6.2,2.6,6.2,0)
   patch('street',0,-77,201,22)
  }else{
   patch('tile',-2,-43,89,72)
   add('kitchen',-2,-43,89,72,26,0,false)
   for(let i of [-1,1])for(let j of [-1,1]){
    const x=-21.5+i*14.5,z=-40+j*12
    add('leg',x,z,1.55,1.55,10.7,0)
   }
   for(let [x,z] of [[-41,-38],[36,-30],[34,-58],[-39,-64]])if(free(x,z,3,3,3))add('stool',x,z,3,3,10)
   patch('water',65,23,92,10);patch('wood',77,23,15,16)
  }
 }
 if(k==='shop'){
  patch('concrete',0,-71,224,56)
  patch('ice',73,0,64,76)
  for(let x of [-59,-8,47])for(let z=-60;z<73;z+=17)
   if(free(x,z,11,15,6.3))add(z< -42?'pallet':'shelf',x,z,11,15,16,(z+61)%8)
 }
 if(k==='orbit')patch('moon',66,-3,78,174)
 if(k==='gallery')patch('wood',-69,-3,80,185)
 if(k==='glass')for(let p of [[-8,0,55,34],[30,65,43,23],[-68,-50,41,22],[64,-34,27,23]])patch('water',...p)
 if(k==='play'){
  patch('keys',-76,-30,18,39);patch('pitch',-15,-20,56,43)
  patch('rail',0,3,226,5)
 }
 if(k==='west'){patch('rail',0,-80,141,6);add('mine',0,-80,114,21,13,0,false)}
 if(ship){
  patch('water',-2,-23,61,28);patch('water',58,52,33,24)
  for(let x of [-45,12,67])if(free(x,-23,15,16))add('funnel',x,-23,15,16,31)
 }
 if(arena){
  patch('street',0,0,45,196);patch('rug',68,0,61,69);patch('water',-65,0,40,39)
  for(let x of [-72,-30,20,65])for(let sign of [-1,1])ramps.push(ramp(x,sign*40,sign>0?0:Math.PI,14,14,4.8))
  for(let x of [-70,18,66])vents.push({x,z:0,r:5,s:nearest(x,0).s,l:0,h:0,y:terrain(x,0)})
 }
 // Interior furniture is placed only in clear cells. The broad spaces between
 // objects remain traversable, including the backs of the buildings.
 const inventory={
  suburb:['house','house','tree','mail','fence','bin','shrub','spray'],
  home:['house','tree','fence','flower','spray','shrub','tree','bin'],
  shop:['shelf','pallet','can','cooler','cart','pallet','shelf','till'],
  orbit:['solar','rocket','podium','solar','rocket','podium'],
  gallery:['pillar','pillar','fossil','vase','podium','pillar','bench'],
  glass:['palm','fern','flower','fountain','palm','spray','fern','flower'],
  play:['cube','ball','castle','cube','plane','ball','cube'],
  west:['saloon','cactus','barrel','saloon','rock','cactus','wagon','rock'],
  deck:['chair','umbrella','lifering','funnel','chair','umbrella','ball','chair'],
  arena:['cube','cone','ball','cone','cube']
 }
 const dims={house:[32,30,24],tree:[4,4,25],mail:[2,2,9],fence:[19,2,10],bin:[6,6,9],shrub:[7,6,5],spray:[1.5,1.5,2],flower:[4,4,9],shelf:[11,16,15],pallet:[10,10,8],can:[4,4,7],cooler:[12,6,14],cart:[7,9,7],till:[7,12,9],solar:[5,5,19],rocket:[7,7,22],podium:[7,8,8],pillar:[5,5,27],fossil:[17,7,14],vase:[5,5,10],bench:[13,4,4],palm:[4,4,18],fern:[6,6,7],fountain:[11,11,8],cube:[7,7,7],ball:[5,5,5],castle:[9,9,21],plane:[9,8,11],saloon:[23,17,17],cactus:[4,4,10],barrel:[5,5,7],rock:[12,12,11],wagon:[11,6,7],chair:[6,12,5],umbrella:[2,2,11],lifering:[5,3,6],funnel:[12,12,25],cone:[2,2,4]}
 let seed=1998+(ship?8:t.id)*97
 const rand=()=>((seed=seed*16807%2147483647)/2147483647)
 const types=inventory[ship?'deck':k]
 function put(kind,x,z,v){
  const [w,d,h]=dims[kind]
  if(k==='home'&&abs(x+2)<46&&abs(z+43)<39)return false
  if(k==='play'&&abs(z-3)<d/2+4||k==='west'&&abs(z+80)<d/2+11&&abs(x)<65)return false
  if(free(x,z,w,d)){
   add(kind,x,z,w,d,h,v)
   return true
  }
 }
 if(k==='suburb'||k==='home'){
  for(let x of [-93,-20,21,67,94])for(let z of [-60,-13,30,76])put('house',x,z,Math.round(rand()*5))
  for(let z of [-65,4,40,67])put('mail',k==='suburb'?-69:-99,z,0)
 }
 for(let v=0;v<(arena?20:inside?63:82);v++){
  const kind=types[v%types.length]
  for(let n=0;n<18;n++)if(put(kind,Math.round(rand()*208-104),Math.round(rand()*183-91),v))break
 }
 if(k==='gallery')add('skeleton',-15,-10,18,20,17,1,false)
 if(k==='orbit')add('tunnel',-68,-27,18,40,18,1,false)
 // Ramps and energy pickups are independent world objects, reachable from any side.
 const count=arena?0:6
 for(let i=0;i<count;i++){
  const s=(i+.51)*L/count,l=i%2?-2.65:2.65,p=at(s,l)
  const r=ramp(p.x,p.z,p.h,5.35,7.35,i%2?1.8:2.14)
  Object.assign(r,{s,l});ramps.push(r)
  const u=wrap(s-11),b=at(u,-l)
  pads.push({s:u,l:-l,...b})
 }
 if(k==='shop'||ship||k==='orbit')for(let u of [.105,.58]){
  const s=L*u,l=1.86,p=at(s,l)
  vents.push({...p,s,l,r:3.1})
 }
 for(let i=0;i<13;i++){
  const s=(i+.32)*L/13,l=i%2?-3:3
  cells.push({s,l,...at(s,l)})
 }
 const checkpoints=Array.from({length:Math.round(L/32)},(_,i)=>i)
  .map((i,_,list)=>{const s=(i+1)*L/list.length;return {...at(s),s,r:i===list.length-1?7.5:10.4}})
 const gates=Array.from({length:9},(_,i)=>(i+.2)*L/9)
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
 return {...t,hose,at,base,pitch,grade:pitch,height:base,path,nearest,scale:.465,min,max,distance,terrain,contact,ground,surf,material,main,road,radius,patches,objects,solids,ramps,pads,vents,cells,gates,stars,bounds,checkpoints,props:[],half:()=>9}
}
