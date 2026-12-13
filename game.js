import {View} from './view.js'
import {Race,cars,items,clamp,courses} from './sim.js'
import {Sound} from './audio.js'
import {icon} from './icons.js'
import {$,clock,menu,route,laps,title,minimap,power} from './menus.js'
let opt={track:0,sound:true,music:68,fx:71,car:0,cam:0,level:1,laps:3,solo:false,free:false,quality:0,calm:false},books={}
let persistent=true
try{Object.assign(opt,JSON.parse(localStorage.getItem('pr.options')));books=JSON.parse(localStorage.getItem('pr.times'))||{}}catch{persistent=false}
if(!courses[opt.track])opt.track=0
if(!courses[opt.track].zones[opt.section])opt.section=0
if(!cars[opt.car])opt.car=0
const free=()=>opt.free
const found=()=>books['v6-stars-'+opt.track]||0
const amount=()=>found().toString(2).split('1').length-1
function save(){
 try{localStorage.setItem('pr.options',JSON.stringify(opt));localStorage.setItem('pr.times',JSON.stringify(books))}catch{persistent=false}
}
const sound=new Sound(opt),gl=$('gl'),hud=$('hud'),atlas=$('atlas')
const keys=new Set(),pointers=new Map()
let view,race,mode='home',prev='home',countdown=0,last=0,accum=0,lastCount=0,hudTime=0,toast='',toastTime=0,itemLast='',angle=.28,grab,active=true
function refresh(){
 $('sound').innerHTML=icon(opt.sound?'sound':'mute')
 $('sound').setAttribute('aria-pressed',String(opt.sound))
 const t=courses[opt.track]
 $('mapname').textContent=t.name
 const shape=document.querySelector('.track .route')
 shape.innerHTML=route(opt.track);shape.style.stroke=t.color
 $('desc').textContent=free()?'Прогулка • '+amount()+' / 5 ★':laps(opt.laps)+' • '+title(opt)+' • '+Math.round(t.distance)+' м'
}
document.querySelectorAll('[data-icon]').forEach(el=>el.innerHTML=icon(el.dataset.icon))
if(!document.documentElement.requestFullscreen&&!document.documentElement.webkitRequestFullscreen)document.querySelector('[data-go="full"]').hidden=true
refresh()
function unpress(){
 keys.clear();pointers.clear()
 document.querySelectorAll('.press').forEach(e=>e.classList.remove('press'))
}
function home(){
 unpress();mode='home';prev='home';sound.set('menu');$('menu').inert=false
 $('menu').hidden=$('art').hidden=false;hud.hidden=gl.hidden=$('veil').hidden=true
 gl.className='';document.body.appendChild(gl);$('card').innerHTML=''
 refresh()
}
function popup(id){
 if(id==='garage'&&!view){
  try{view=new View(gl)}catch(e){return problem(e)}
 }
 if(mode!==id){prev=mode;mode=id}
 $('menu').inert=true;hud.inert=true
 menu(id,opt,books,race,gl)
 if(!persistent&&['records','finish'].includes(id))$('card').insertAdjacentHTML('beforeend','<p>Хранилище браузера недоступно. Результаты сохранятся до закрытия страницы.</p>')
}
function problem(e){
 console.error(e)
 home();$('loading').hidden=true
 $('veil').hidden=false;mode='error'
 $('card').innerHTML='<h2>Не удалось открыть 3D</h2><p>Для игры нужен WebGL 2. Попробуйте включить аппаратное ускорение в браузере и перезагрузите страницу.</p><button data-go="home" class="race">В меню</button>'
}
function back(){
 if(mode==='pause')resume()
 else if(mode==='finish')home()
 else if(prev==='pause')popup('pause')
 else home()
}
function update(k,dir=1){
 if(k==='sound'||k==='solo'||k==='calm')opt[k]=!opt[k]
 else if(k==='event'){
  const v=((opt.free?2:opt.solo?1:0)+dir+3)%3
  opt.free=v===2;opt.solo=v===1
 }
 else if(k==='quality'){
  const order=[0,1,3,2]
  opt.quality=order[(order.indexOf(opt.quality)+dir+4)%4]
 }
 else if(k==='laps')opt.laps=[1,3,5][([1,3,5].indexOf(opt.laps)+dir+3)%3]
 else{
  let n={track:courses.length,car:cars.length,cam:2,level:3}[k]
  opt[k]=(opt[k]+n+dir)%n
  if(k==='track')opt.section=0
 }
 sound.volume();refresh();save()
}
function pause(){
 if(mode!=='race')return
 unpress();sound.set('pause');popup('pause')
}
function resume(){
 unpress();mode='race';$('veil').hidden=true;hud.inert=false
 view.resize();last=performance.now();sound.set('race')
}
function notice(txt,dur=1.36){toast=txt;toastTime=dur}
function fx(type,c){
 if(c.i)return
 sound.effect(type);view.effect(type)
 if(type==='lap')notice('Круг '+c.lap+'   •   '+clock(c.splits.at(-1)),2.1)
 if(type==='spin')notice('Занос!')
 if(type==='jump')notice('Суперпрыжок!',.75)
 if(type==='wind')notice('Воздушный поток!',.83)
 if(type==='note')sound.key(c.note)
 if(type==='trick')notice('Бочка! +20 нитро',1.16)
 if(type==='star'){
  books['v6-stars-'+opt.track]=race.stars.reduce((a,s)=>a|(s.found?1<<s.i:0),0)
  save();notice(amount()===5?'Все звёзды собраны!':'Звезда! '+amount()+' / 5',1.5)
 }
 if(type==='magnet')notice('Магнит!',.75)
 if(type==='charge')notice('Заряд нитро',.74)
 if(type==='pick')notice(items[c.item]+'!',.84)
 if(type==='land'&&c.air>.58)notice('Прыжок!',.64)
 if(type==='respawn')view.hdg=c.h
}
async function start(){
 if(mode==='loading')return
 unpress();mode='loading'
 $('veil').hidden=true;$('loading').hidden=false
 try{
  await Promise.all([...Array.from(document.querySelectorAll('.scan'),e=>e.decode()),atlas.decode(),document.fonts.load('18px Exo'),new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))])
  if(!view)view=new View(gl)
  gl.className='';document.body.appendChild(gl)
  race=new Race({...opt,found:found()},fx);view.setup(race,atlas)
  countdown=race.free?-1:3.2;lastCount=4;accum=hudTime=toastTime=0;itemLast=''
  hud.classList.toggle('roam',race.free)
  $('lap').querySelector('small').textContent=race.free?'ЗВЁЗДЫ':'КРУГ'
  $('menu').hidden=$('art').hidden=true;gl.hidden=hud.hidden=false;hud.inert=false
  $('pos').textContent=opt.solo?'1':'6';$('total').textContent=opt.solo?'/ 1':'/ 6'
  $('loading').hidden=true;mode='race';sound.set('race')
  drawHud(0);view.render(race,.016,opt);last=performance.now()
  if(document.hidden)pause()
 }catch(e){problem(e)}
}
function finish(){
 unpress();sound.set('menu');popup('finish');save()
}
function nitro(){
 if(mode!=='race'||countdown>0)return
 if(!race.nitro()&&race.player.energy<33)notice('Нужен заряд',.74)
}
function use(){if(mode==='race'&&countdown<=0)race.use()}
function reset(){if(mode==='race'&&countdown<=0)race.reset()}
async function full(){
 try{
  let doc=document.documentElement
  if(document.fullscreenElement||document.webkitFullscreenElement)await(document.exitFullscreen||document.webkitExitFullscreen).call(document)
  else await(doc.requestFullscreen||doc.webkitRequestFullscreen).call(doc)
 }catch{document.querySelector('[data-go="full"]').hidden=true}
}
let photoReturn,drag,photoTick
function shoot(){
 if(mode!=='photo')return
 view.render(race,0,{...opt,quality:opt.quality===1?1:3})
}
function photo(){
 if(!['pause','race'].includes(mode))return
 photoReturn=mode
 if(mode==='race')pause()
 mode='photo';unpress();hud.hidden=$('veil').hidden=true
 $('lens').hidden=false;gl.className='orbit'
 view.photo={yaw:2.41,pitch:.19,distance:innerHeight>innerWidth?6.5:5.45,blur:true}
 $('lens').querySelector('[data-go="blur"]').setAttribute('aria-pressed','true')
 shoot()
}
function closePhoto(){
 drag=null;cancelAnimationFrame(photoTick);view.photo=null
 $('lens').hidden=true;gl.className='';hud.hidden=false
 view.resize()
 if(photoReturn==='race')resume()
 else{view.render(race,0,opt);popup('pause')}
}
function zoom(amount){
 view.photo.distance=clamp(view.photo.distance+amount,3.19,13.6)
 shoot()
}
function snap(){
 shoot()
 const link=document.createElement('a')
 link.download='Pocket-Rush-'+(race.track.id+1)+'-'+race.player.spec.name+'.png'
 link.href=gl.toDataURL('image/png')
 link.click()
}
gl.addEventListener('wheel',e=>{if(mode==='photo'){e.preventDefault();zoom(Math.sign(e.deltaY)*.46)}},{passive:false})
function handle(e){
 const b=e.target.closest('[data-go]')
 if(!b||mode==='loading')return
 let {go,key,dir,id}=b.dataset
 if(go!=='sound'&&go!=='use')sound.effect('click')
 if(['settings','track','garage','records','help'].includes(go)){popup(go);return}
 if(go==='change'){update(key,+dir);popup(mode);return}
 if(go==='circuit'){opt.track=+id;opt.section=0;save();refresh();popup(mode);return}
 if(go==='paint'){opt.car=+id;save();popup(mode);return}
 if(go==='again'){books['v6-stars-'+opt.track]=0;save();start();return}
 if(go==='sound'){update('sound');sound.effect('click');return}
 if(mode==='photo'){
  if(go==='out'||go==='in')zoom(go==='out'?.61:-.61)
  if(go==='blur'){view.photo.blur=!view.photo.blur;b.setAttribute('aria-pressed',String(view.photo.blur));shoot()}
  if(go==='snap')snap()
  if(go==='closePhoto')closePhoto()
  return
 }
 const act={back,home,start,full,pause,resume,use,nitro,reset,photo}
 act[go]?.()
}
document.addEventListener('click',handle)
document.addEventListener('input',e=>{
 const k=e.target.dataset.setting
 if(k){opt[k]=+e.target.value;opt.sound=true;sound.volume();refresh();save()}
})
document.addEventListener('change',e=>{
 if(e.target.id==='destination'){opt.track=Number(e.target.value);opt.section=0;save();refresh();popup(mode)}
 if(e.target.id==='sections'){
  opt.section=Number(e.target.value);save()
  const top=$('card').scrollTop
  popup(mode);$('card').scrollTop=top;$('sections').focus({preventScroll:true})
 }
 if(e.target.dataset.setting)popup(mode)
})
document.addEventListener('pointerdown',e=>{
 sound.start()
 if(mode==='photo'&&e.target===gl){
  gl.setPointerCapture(e.pointerId);drag={x:e.clientX,y:e.clientY,id:e.pointerId}
 }
 if(mode==='garage'&&e.target===gl){grab=e.clientX;gl.setPointerCapture(e.pointerId)}
 const b=e.target.closest('[data-key]')
 if(!b||mode!=='race')return
 e.preventDefault();b.setPointerCapture(e.pointerId);b.classList.add('press');pointers.set(e.pointerId,b)
})
document.addEventListener('pointermove',e=>{
 if(mode==='photo'&&drag?.id===e.pointerId){
  view.photo.yaw-=(e.clientX-drag.x)*.009
  view.photo.pitch=clamp(view.photo.pitch+(e.clientY-drag.y)*.007,-.016,1.29)
  drag.x=e.clientX;drag.y=e.clientY
  cancelAnimationFrame(photoTick);photoTick=requestAnimationFrame(shoot)
 }
 if(mode==='garage'&&grab!=null){angle+=(e.clientX-grab)*.017;grab=e.clientX}
})
function release(e){
 if(drag?.id===e.pointerId)drag=null
 grab=null
 let b=pointers.get(e.pointerId)
 if(b){pointers.delete(e.pointerId);b.classList.remove('press')}
}
for(let k of ['pointerup','pointercancel','lostpointercapture'])document.addEventListener(k,release)
function down(...codes){
 for(const k of codes)if(keys.has(k))return true
 for(const b of pointers.values())if(codes.includes(b.dataset.key))return true
 return false
}
window.addEventListener('keydown',e=>{
 if(e.ctrlKey||e.metaKey||e.altKey)return
 let k=e.code
 if(k==='Tab')return
 sound.start()
 if(e.target.tagName==='SELECT'||e.target.type==='range'&&k.startsWith('Arrow'))return
 if((k==='Enter'||k==='Space')&&e.target.closest?.('button')&&mode!=='race')return
 if(['Space','ArrowDown','ArrowUp','ArrowLeft','ArrowRight','Enter'].includes(k))e.preventDefault()
 if(e.repeat)return
 if(mode==='photo'){
  if(['Escape','KeyF','KeyP'].includes(k))closePhoto()
  return
 }
 if(k==='KeyF'){photo();return}
 keys.add(k)
 if(k==='Escape'||k==='KeyP'){
  if(mode==='race')pause()
  else if(mode!=='home'&&mode!=='loading')back()
 }else if(mode==='race'){
  if(k==='Space')use()
  if(k==='KeyE')nitro()
  if(k==='KeyR')reset()
  if(k==='KeyC'){update('cam');notice(opt.cam?'Высокая камера':'Низкая камера')}
 }else if(k==='Enter'&&['home','track','finish','records'].includes(mode))start()
 else if(k==='Enter'&&mode==='pause')resume()
 else if(['track','records'].includes(mode)&&(k==='ArrowLeft'||k==='ArrowRight')){
  update('track',k==='ArrowLeft'?-1:1);popup(mode)
 }
 else if(mode==='garage'&&(k==='ArrowLeft'||k==='ArrowRight')){
  update('car',k==='ArrowLeft'?-1:1);popup('garage')
 }
 if(k==='KeyM'){update('sound');if(mode==='settings')popup('settings')}
})
window.addEventListener('keyup',e=>keys.delete(e.code))
window.addEventListener('blur',()=>{unpress();pause()})
document.addEventListener('visibilitychange',()=>{
 active=!document.hidden
 if(!active){pause();sound.ctx?.suspend()}else sound.ctx?.resume()
})
window.addEventListener('resize',()=>{view?.resize();if(mode==='photo')shoot();if(mode==='pause')view.render(race,0,opt)})
function drawHud(dt){
 const p=race.player
 let n=Math.ceil(countdown)
 if(n!==lastCount&&n>=0&&n<=3){sound.effect(n?'count':'go');lastCount=n}
 $('mid').textContent=race.free?'':countdown>0?Math.min(3,n):race.time<.72?'СТАРТ!':''
 toastTime-=dt;hudTime-=dt
 if(hudTime<=0){
  hudTime=.046;minimap(race)
  hud.classList.toggle('turbo',p.boost>0)
  $('pos').textContent=race.order.indexOf(p)+1
  const surface=p.surface||race.track.ground(p.s,p.l)
  $('sector').textContent=({grass:'Газон',ice:'Морозильник',keys:'Пианино',pitch:'Баскетбольная площадка',gravel:'Гравий',dirt:'Грунт',rug:'Мягкий ковёр',wet:'Мокрая полоса',fast:'Попутная лента',slow:'Встречная лента',sand:'Рыхлый песок',water:'Мелководье',bridge:'Верхний путь',slick:'Скользкий пол'})[surface]||race.track.zone(p.s).title
  const target=race.free?race.stars.filter(a=>!a.found).sort((a,b)=>Math.hypot(p.x-a.x,p.z-a.z)-Math.hypot(p.x-b.x,p.z-b.z))[0]:race.track.checkpoints?.[p.next]
  $('pointer').hidden=!target
  if(target){
   $('pointer').firstElementChild.style.transform='rotate('+(Math.atan2(target.x-p.x,p.z-target.z)-view.hdg)+'rad)'
   $('pointer').lastElementChild.textContent=(race.free?'★ ':'')+Math.round(Math.hypot(target.x-p.x,target.z-p.z))+' м'
  }
  $('nitro').classList.toggle('empty',p.energy<33)
  $('nitro').classList.toggle('burn',p.boost>.25)
  for(let i=0;i<3;i++)$('nitro').querySelectorAll('.energy b')[i].style.setProperty('--battery',clamp((p.energy-i*33)/33)*100+'%')
  $('lapnum').textContent=race.free?amount()+' / 5':p.lap+' / '+opt.laps
  $('speed').textContent=Math.round(p.speed*2.42)
  $('bar').firstElementChild.style.width=(clamp(p.speed/34)*100)+'%'
  $('toast').textContent=!race.free&&p.wrong>1?'Не туда!':toastTime>0?toast:p.shield>0?'Щит  '+Math.ceil(p.shield):p.magnet>0?'Магнит  '+Math.ceil(p.magnet):''
  if(itemLast!==p.item){
   let slot=$('item')
   itemLast=p.item
   slot.classList.toggle('ready',p.item>=0)
   slot.querySelector('i').innerHTML=p.item<0?'?':icon(power[p.item])
   slot.querySelector('b').textContent=items[p.item]||''
   slot.setAttribute('aria-label',items[p.item]||'Нет бонуса')
  }
 }
 $('timer').textContent=clock(race.time)
}
function loop(t){
 requestAnimationFrame(loop)
 const dt=clamp((t-last)/1000,0,.1)
 last=t
 if(!active)return
 if(mode==='garage'){
  if(grab==null)angle+=dt*.43
  view.garage(opt.car,angle);return
 }
 if(mode!=='race')return
 const input={
  steer:+down('KeyD','ArrowRight')-down('KeyA','ArrowLeft'),
  gas:+down('KeyW','ArrowUp')-down('KeyS','ArrowDown'),
  drift:down('ShiftLeft','ShiftRight')
 }
 countdown-=dt
 if(countdown<=0){
  accum+=dt
  while(accum>=.01&&!race.player.finish){race.step(.01,input);accum-=.01}
  sound.drive(race.player,race)
 }
 view.render(race,dt,opt,down('KeyV'))
 drawHud(dt)
 if(race.player.finish)finish()
}
requestAnimationFrame(loop)
