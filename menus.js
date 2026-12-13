import {cars,courses,carTypes,tires} from './sim.js'
import {icon} from './icons.js'
export const $=id=>document.getElementById(id)
export const clock=t=>{
 const n=Math.round(t*100)
 return [Math.floor(n/6000),Math.floor(n/100)%60,n%100].map(n=>String(n).padStart(2,'0')).join(':').replace(/:(\d\d)$/,'.$1')
}
const routes=courses.map(({path,scale,at})=>{
 const line=path.filter((p,i)=>i%6===0).map(p=>(p.x*scale).toFixed(1)+','+(p.z*scale).toFixed(1)).join(' ')
 return '<polygon stroke-linejoin="round" points="'+line+'"/><circle cx="'+at(0).x*scale+'" cy="'+at(0).z*scale+'" r="5" fill="white" stroke="none"/>'
})
export const route=i=>routes[i]
export const power=['nitro','pulse','oil','shield','jump','magnet']
function tracks(index,short){
 let c=courses[index]
 const options=courses.map((m,i)=>'<option value="'+i+'" '+(index===i?'selected':'')+'>'+String(i+1).padStart(2,'0')+'  '+m.name+'</option>').join('')
 const nav='<div class="selector"><button class="square" aria-label="Предыдущая трасса" data-go="change" data-key="track" data-dir="-1">'+icon('left')+'</button><select id="destination" aria-label="Трасса">'+options+'</select><button class="square" aria-label="Следующая трасса" data-go="change" data-key="track" data-dir="1">'+icon('right')+'</button></div>'
 let chips=nav+'<div class="postcard" style="--map-color:'+c.color+';background-position:'+(index%2*100)+'% '+(Math.floor(index/2)*100/6)+'%"><svg viewBox="-66 -63 132 126">'+route(index)+'</svg><small>'+(c.arena?'АРЕНА':c.open?'ОТКРЫТАЯ КАРТА':'КОЛЬЦО')+'</small></div>'
 if(short)return chips
 const pts=c.path.filter((_,i)=>i%18===0).map(p=>(p.s*380/c.length).toFixed(2)+','+(36-(p.y-c.min)*32/(c.max-c.min)).toFixed(2)).join(' ')
 return chips+'<div class="profile" style="--map-color:'+c.color+'"><div><b>'+(c.arena?'226 × 200 м':Math.round(c.distance)+' м')+'</b><span>Перепад '+(c.max-c.min)+' м</span><span>'+c.ramps.length+' трамплинов</span></div><svg preserveAspectRatio="none" viewBox="0 0 380 40"><polygon points="0,40 '+pts+' 380,40"/><polyline points="'+pts+'"/></svg></div>'
}
const level=['Легко','Обычно','Эксперт']
export const laps=n=>n===1?'1 круг':n===5?'5 кругов':n+' круга'
export const title=o=>o.solo?'На время':'6 машин'
const row=(key,val)=>'<div class="row"><span>'+key+'</span><strong>'+val+'</strong></div>'
const button=(go,txt,gold=false)=>'<button class="race '+(gold?'gold':'')+'" data-go="'+go+'"><b>'+txt+'</b></button>'
const two=(k,txt)=>'<div class="switch"><button aria-label="Назад" class="square" data-go="change" data-dir="-1" data-key="'+k+'">'+icon('left')+'</button><strong>'+txt+'</strong><button aria-label="Дальше" class="square" data-go="change" data-dir="1" data-key="'+k+'">'+icon('right')+'</button></div>'
const choice=(key,k,txt)=>'<div class="row"><span>'+key+'</span>'+two(k,txt)+'</div>'
const win=(title,content,exit='back')=>{
 $('card').innerHTML='<header><h2>'+title+'</h2><button class="square" aria-label="Закрыть" data-go="'+exit+'">'+icon('close')+'</button></header>'+content
 $('veil').hidden=false
}
const meter=(key,value)=>'<div class="row"><span>'+key+'</span><div class="stat"><div style="width:'+value+'%"></div></div></div>'
const volume=(key,k,v)=>'<label class="row"><span>'+key+'</span><input aria-label="'+key+'" type="range" min="0" max="100" data-setting="'+k+'" value="'+v+'"></label>'
export const scoresKey=o=>'v3-'+o.track+'-'+(o.solo?'solo':'race')+o.laps
export function menu(screen,o,books,r,gl){
 $('card').dataset.screen=screen
 let best=books[scoresKey(o)]||[]
 if(screen==='garage'){
  const car=cars[o.car]
  win('Гараж','<div id="stand"></div>'+two('car',car.name+' · '+car.num).replace('switch','switch model')+
   '<div class="details">'+carTypes[o.car]+' <span>•</span> '+car.drive+' <span>•</span> '+tires[o.car]+'</div><div class="chips">'+cars.map((v,i)=>'<button class="'+(o.car===i?'on':'')+'" aria-label="'+v.name+'" style="background:#'+v.color.toString(16).padStart(6,'0')+'" data-go="paint" data-id="'+i+'"></button>').join('')+'</div>'+
   meter('Скорость',50+(car.speed-21)*10)+meter('Разгон',52+(car.acc-12)*9)+meter('Сцепление',car.grip*12)+button('back','Выбрать',true))
  $('stand').appendChild(gl);gl.hidden=false;gl.className='preview'
 }
 if(screen==='settings')win('Настройки',
  choice('Звук','sound',o.sound?'Вкл.':'Выкл.')+volume('Музыка','music',o.music)+volume('Эффекты','fx',o.fx)+
  choice('Камера','cam',o.cam?'Высокая':'Низкая')+choice('Графика','quality',['Авто','Ультра','Экономия','Высокая'][o.quality])+
  choice('Вспышки','calm',o.calm?'Выкл.':'Вкл.')+button('back','Готово',true))
 if(screen==='track')win('Выбор трассы',tracks(o.track,false)+
  (courses[o.track].arena?row('Режим','Трюки'):choice('Режим','event',o.free?'Прогулка':o.solo?'На время':'Гонка'))+
  (o.free||courses[o.track].arena?'<p>Без таймера и соперников. Соберите 5 звёзд. Для бочки в прыжке удерживайте ручник и поворачивайте.</p>':choice('Дистанция','laps',laps(o.laps))+(o.solo?'':choice('Соперники','level',level[o.level])))+button('start','На старт',true))
 if(screen==='records'){
  const collected=(books['stars-'+o.track]||0).toString(2).split('1').length-1
  const scores=best.length?best.slice(0,5).map((b,i)=>row('<span class="record">'+(i+1)+'<i style="background:#'+cars[b.car].color.toString(16).padStart(6,'0')+'"></i>'+cars[b.car].name+'</span>',clock(b.time))).join(''):'<p>Завершите заезд, чтобы записать первое время на этой дистанции.</p>'
  win('Рекорды',tracks(o.track,true)+row('Звёзды',collected+' / 5')+
   (courses[o.track].arena?'':choice('Режим','event',o.free?'Прогулка':o.solo?'На время':'Гонка')+(o.free?'':choice('Дистанция','laps',laps(o.laps))+scores))+button('start','На старт',true))
 }
 if(screen==='help'){
  const touch=matchMedia('(pointer:coarse),(max-width:740px)').matches
  win('Управление',touch?'<p>Слева — руль, справа — газ и тормоз. Удерживайте тормоз для заднего хода. Для заноса зажмите «Дрифт» в повороте. Нажмите на бонус или «Нитро», чтобы применить его. Круглая стрелка вернёт машинку на трассу.</p>':
   row('Газ и тормоз / назад','W S  /  ↑ ↓')+row('Руль','A D  /  ← →')+row('Ручник для заноса','Shift')+row('Бонус / нитро','Пробел / E')+row('Возврат на трассу','R')+row('Камера / взгляд назад','C  /  V')+row('Фоторежим','F')+row('Пауза','Esc') )
 const tips=[
   'Вентиляторы подбрасывают машину и заряжают нитро. На складе держитесь зелёной ленты слева, оранжевая лента движется навстречу.',
   'На крышах ловите воздушные потоки над вентиляторами. В паркинге сцепление слабее, тормозите до поворота.',
   'Деревянный мост быстрее песка. На дюнах мелководье замедляет машину, в аквариуме колёса скользят.'
  ]
  $('card').insertAdjacentHTML('beforeend','<h3>'+courses[o.track].name+'</h3><p>'+(courses[o.track].hint||'На развилке голубые стрелки ведут к ускорителю наверху, жёлтые — к трамплину внизу. '+tips[o.track])+'</p><p>В гонке следуйте за стрелкой и проезжайте через голубые ворота по порядку. В прогулке ищите звёзды. Каждый заряд нитро даёт рывок на 1,55 с. Собирайте голубые батарейки, проходите повороты в заносе и приземляйтесь после прыжков, чтобы пополнить запас.</p><h3>Бонусы</h3><div class="helpgrid">'+['Турбо|Короткое ускорение','Импульс|Разворачивает соперников рядом','Масло|Скользкое пятно позади','Щит|6 секунд защиты от бонусов','Прыжок|Подбрасывает машинку','Магнит|Собирает кубы и батарейки в течение 7 секунд'].map((s,i)=>'<div>'+icon(power[i])+'<span>'+s.split('|').join('<small>')+'</small></span></div>').join('')+'</div>'+button('back','Понятно',true))
 }
 if(screen==='pause')win('Пауза',button('resume','Продолжить',true)+button('photo','Фоторежим')+button('start','Заново')+(r.free&&r.stars.every(v=>v.found)?button('again','Собрать звёзды снова'):'')+button('settings','Настройки')+button('help','Управление')+button('home','Главное меню'),'resume')
 if(screen==='finish'){
  const p=r.player,place=r.order.indexOf(p)+1
  const record=!best.length||best[0].time>p.finish
  best.push({car:p.idx,time:p.finish});books[scoresKey(o)]=best.sort((a,b)=>a.time-b.time).slice(0,5)
  win(o.solo?'Финиш':place===1?'Победа!':place+' место',
   '<div class="details">'+r.track.name+' • '+laps(o.laps)+'</div><h3>'+p.spec.name+' · '+clock(p.finish)+'</h3>'+(record?'<p>Новый рекорд на этой дистанции!</p>':'')+
   p.splits.map((t,i)=>row('Круг '+(i+1),clock(t))).join('')+button('start','Ещё гонка',true)+button('home','Главное меню'),'home')
 }
}
export function minimap(r){
 const {path,scale,at}=r.track
 const c=$('map').getContext('2d')
 c.clearRect(0,0,336,304);c.save()
 c.translate(168,152);c.scale(2.46,2.46)
 c.lineJoin='round';c.beginPath()
 for(let i=0;i<path.length;i+=5)c.lineTo(path[i].x*scale,path[i].z*scale)
 c.closePath()
 c.strokeStyle='#061734d9';c.lineWidth=10;c.stroke()
 c.strokeStyle='#effaffdc';c.lineWidth=4;c.stroke()
 c.fillStyle='#ffb000';c.fillRect(at(0).x*scale-7,at(0).z*scale-1.5,14,3)
 if(r.free){
  c.font='13px Arial';c.textAlign='center';c.fillStyle='#ffe857'
  for(const v of r.stars)if(!v.found)c.fillText('★',v.x*scale,v.z*scale+4)
 }else if(r.track.open){
  const b=r.track.checkpoints[r.player.next]
  c.beginPath();c.arc(b.x*scale,b.z*scale,5.3,0,7);c.fillStyle='#19eeff';c.fill()
 }
 for(let i=r.racers.length-1;i>=0;i--){
  let car=r.racers[i]
  c.save();c.translate(car.x*scale,car.z*scale);c.rotate(car.h)
  c.beginPath()
  if(i)c.arc(0,0,4.45,0,7)
  else {c.moveTo(0,-10);c.lineTo(7,7);c.lineTo(0,5);c.lineTo(-7,7);c.closePath()}
  c.strokeStyle='#091730';c.lineWidth=2.2;c.fillStyle=i?'#fff':'#ffe321';c.fill();c.stroke();c.restore()
 }
 c.restore()
}
