import {city,coast} from './districts.js'
export {brick,rocket,tree,castle,artKit,shop,bridge,balloons,bear,flagline}
import * as T from 'three'
import {delta,clamp} from './courses.js'
import {indoors} from './road.js'
import {group,box,cyl,panel,sphere,ring,mesh,blob,flat,label,batch,paint,texture} from './model.js'
const pi=Math.PI,sun=0xffcd15,red=0xf52a25,blue=0x126de3,navy=0x112039,white=0xfafcff
const colors=[red,blue,sun,0x24c464,0xfd6b14,0x942ee9,0x00c4cc,0xff488e]
let seed=8717
const random=()=>((seed=seed*16807%2147483647)/2147483647)
const pick=a=>a[Math.floor(random()*a.length)]
function board(c,w,h,word,bg,fg='#fff'){
 c.fillStyle=bg;c.fillRect(0,0,w,h)
 c.fillStyle=fg;c.font='italic 900 '+(h*.75)+'px Exo, Arial';c.textAlign='center';c.fillText(word,w/2,h*.77,w*.94)
}
function checker(c,w,h,n=3){
 for(let i=0;i<w*n/h;i++)for(let j=0;j<n;j++){
  c.fillStyle=(i+j)%2?'#182338':'#fff';c.fillRect(i*h/n,j*h/n,h/n+1,h/n+1)
 }
}
function sticker(text,bg,fg){return label((c,w,h)=>board(c,w,h,text,bg,fg))}
function brick(root,x,y,z,color,angle=0,size=1){
 const g=group(root,x,y,z,angle);g.scale.setScalar(size)
 box(g,color,0,.48,0,2.24,.96,1.45,.068)
 for(let i=-1;i<=1;i++)for(let j of [-1,1])cyl(g,color,i*.72,1.01,j*.35,.227,.175,12)
}
function bear(root,x,y,z,angle,size){
 const g=group(root,x,y,z,angle);g.scale.setScalar(size)
 const fur=0xc77432,cream=0xffce82
 sphere(g,fur,0,1.23,0,1,1.12,.8)
 sphere(g,cream,0,1.26,.34,.764,.83,.53)
 sphere(g,fur,0,2.61,0,1.19,1.04,.97)
 for(let i of [-1,1]){
  sphere(g,fur,i*.89,3.37,0,.455)
  sphere(g,cream,i*.89,3.37,.16,.326)
  sphere(g,fur,i*.72,.47,.56,.52,.51,.65)
  sphere(g,cream,i*.72,.47,1.034,.36,.36,.21)
  sphere(g,fur,i*1.034,1.26,.16,.414,.79,.462).rotation.z=.47*i
  sphere(g,navy,i*.423,2.817,.888,.117)
  sphere(g,white,i*.423+.03,2.85,.98,.042)
  sphere(g,red,i*.235,1.886,.885,.271,.19,.123)
 }
 sphere(g,cream,0,2.395,.811,.586,.45,.35)
 sphere(g,navy,0,2.51,1.143,.18,.127,.103)
 blob(g,0,0,3.5,3.4)
}
function rocket(g,x,z){
 const b=group(g,x,0,z)
 cyl(b,white,0,3.5,0,1.2,4.8)
 cyl(b,red,0,7.1,0,1.2,2.46,18,.05)
 for(let y of [1.3,5.11])cyl(b,red,0,y,0,1.22,.37)
 for(let a of [0,pi/2,pi,-pi/2]){
  const p=group(b,0,0,0,a)
  sphere(p,blue,0,3.89,1.1,.53,.53,.21)
  ring(p,navy,0,3.89,1.252,.484,.071)
  box(p,red,0,1.39,1.42,.292,2.89,1.04).rotation.x=-.32
 }
}
function balloons(root,x,z){
 const g=group(root,x,0,z)
 for(let i=0;i<6;i++){
  let p=group(g)
  p.rotation.z=(random()-.5)*.56;p.rotation.x=(random()-.5)*.57
  let h=6+random()*5
  cyl(p,white,0,h/2,0,.02,h,4)
  sphere(p,paint(colors[i],true),0,h,0,.76,.947,.76)
  cyl(p,colors[i],0,h-.93,0,.129,.19,6,.2)
 }
}
function packagePanel(k){
 let g=new T.PlaneGeometry()
 const uv=g.attributes.uv
 for(let i=0;i<4;i++){
  uv.setXY(i,(k%4+.024+.952*uv.getX(i))*.25,(3-Math.floor(k/4)+.024+.952*uv.getY(i))*.25)
 }
 return g
}
function shelfFactory(img){
 const t=new T.Texture(img);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;t.needsUpdate=true
 const packaging=flat(0xffffff,{map:t}),panels=Array.from({length:16},(_,i)=>packagePanel(i))
 const price=label((c,w,h)=>{
  c.fillStyle='#fff9d3';c.fillRect(0,0,w,h);c.fillStyle='#da2020';c.fillRect(0,0,w*.29,h)
  c.fillStyle='#151625';c.font='bold 49px Arial';c.fillText('9.99',w*.39,50)
 },192,64)
 return function shelf(g,w){
  const tier=2.73
  box(g,0x354b72,0,5.72,-2.46,w,11.42,.25)
  box(g,blue,0,.382,-1.19,w,.752,2.27)
  for(let i of [-1,1]){
   box(g,0x3468af,(w/2-.13)*i,5.732,-1.28,.25,11.4,2.47)
   box(g,sun,(w/2-.13)*i,5.75,0,.224,11.5,.215)
  }
  for(let j=0;j<=4;j++){
   const y=.62+j*tier
   box(g,white,0,y,-1.22,w,.19,2.488)
   box(g,j%2?blue:0xff8a0a,0,y,.039,w-.52,.17,.047)
   if(j===4)continue
   const cols=j%2?3:4,bw=(w-.6)/cols,kind=Math.floor(random()*16)
   for(let k=0;k<cols;k++){
    const bh=(j%2?2.12:1.72)+random()*.27,bz=-.09-.27*random(),x=(k-(cols-1)/2)*bw
    box(g,pick(colors),x,y+.1+bh/2,bz-.702,bw-.07,bh,1.4)
    mesh(g,panels[(kind+Math.floor(k/2))%16],packaging,x,y+.1+bh/2,bz,bw-.075,bh-.027,1)
    panel(g,price,x,y,.08,.561,.194)
   }
  }
  blob(g,0,-.452,w*1.43,4)
 }
}
function bridge(g){
 const word=label((c,w,h)=>{
  board(c,w,h,'POCKET RUSH','#132753','#ffe033')
  c.fillStyle='white';c.fillRect(0,0,w,5);c.fillRect(0,h-5,w,5)
 },1024,152)
 const tile=label(checker,256,256)
 for(let i of [-1,1]){
  box(g,navy,i*5.87,2.74,0,.662,5.48,.756)
  box(g,red,i*5.87,2.52,.383,.55,4.93,.04)
  box(g,sun,i*5.87,1,0,.923,2.01,.99)
  panel(g,tile,i*4.94,5.329,.44,1.747,1.75)
  for(let j=0;j<4;j++)box(g,flat(0x36ffbf),i*(.5+j*.842),4.223,.114,.61,.19,.56)
 }
 box(g,blue,0,5.35,0,12.6,1.94,.81,.12)
 panel(g,word,0,5.329,.431,8.18,1.75)
 panel(g,label((c,w,h)=>checker(c,w,h,3),1024,96),0,.038,0,11.6,1.21,0,-pi/2)
}
function flagline(g,span,lift){
 for(let sign of [-1,1]){
  box(g,navy,sign*span,(9-lift)/2,0,.105,9.3+lift,.105)
  box(g,navy,sign*(span+6.43)/2,8.64,0,span-6.27,.08,.08)
  sphere(g,sun,sign*span,9.19,0,.21)
 }
 for(let i=0;i<16;i++){
  let x=(i-7.5)*.81,y=7.61+.028*x*x
  let f=cyl(g,pick(colors),x,y-.46,0,.41,.95,3,0)
  f.rotation.x=pi;f.rotation.y=pi/6;f.scale.z=.06
  box(g,navy,x,y,0,.85,.033,.038).rotation.z=.056*x
 }
}

const cyan=0x29ecff,pink=0xff4491,leaf=0x29855c
const glow=col=>{const m=flat(col);m.color.multiplyScalar(2.5);return m}
function tree(g,x,z,palm=false){
 let t=group(g,x,0,z)
 const h=palm?6.3+3*random():5+2*random()
 cyl(t,0x925533,0,h/2-.6,0,.42,h+1.26,9,.7)
 if(palm){
  for(let i=0;i<7;i++){
   const b=group(t,0,h,0,i*pi*2/7)
   const c=i%2?0x209969:0x7fca40
   sphere(b,c,0,.22,1.16,.62,.146,1.49).rotation.x=-.21
   sphere(b,c,0,.095,3.08,.49,.133,1.09).rotation.x=.5
  }
  for(let i=-1;i<2;i++)sphere(t,0x805024,i*.4,h-.24,.32,.32)
 }else{
  for(let i=-1;i<2;i++)sphere(t,[0x418744,0x7cbc39,0x359763][i+1],i*1.18,h+1.4*(1-Math.abs(i)),0,1.77,2.12,1.77)
 }
}
function bottle(g,x,y,z,c){
 cyl(g,c,x,y+.84,z,.59,1.68,12)
 cyl(g,c,x,y+1.97,z,.59,.61,12,.35)
 cyl(g,sun,x,y+2.44,z,.22,.3,12)
 cyl(g,white,x,y+.77,z,.61,.71,12)
 cyl(g,0x025ea8,x,y+.86,z,.619,.34,12)
 ring(g,c,x+.57,y+1.54,z,.39,.088,12)
}
function cupcake(g,x,y,z,color){
 cyl(g,0xf3ac45,x,y+.65,z,1.09,1.38,12,1.35)
 for(let i=0;i<3;i++)sphere(g,i===1?0xffefd4:color,x,y+1.45+i*.42,z,1.52-i*.4,.57,1.51-i*.4)
 sphere(g,red,x,y+3,z,.39)
 for(let i=0;i<7;i++)box(g,colors[i],x+Math.cos(i*2)*1.06,y+1.93,z+Math.sin(i*2)*1.035,.24,.09,.09).rotation.z=i
}
function crates(g,w,j,mark){
 box(g,0x765038,0,.28,-1.43,w,.45,2.95)
 for(let n=0;n<2;n++){
  let count=(j+n)%3+1
  const x=(n-.5)*w/2
  for(let k=0;k<count;k++){
   const p=group(g,x,.52+k*2.68,-1.4,random()*.09)
   box(p,[0xb9773e,0xeaac55,0xd9945b][k],0,1.32,0,w*.46,2.67,2.67)
   box(p,0xf9d197,0,1.35,.01,.38,2.71,2.69)
   panel(p,mark,.46,1.16,1.36,.92,.53)
  }
 }
}
function trolley(g){
 box(g,0xff9917,0,1.48,-1.53,4.28,1.65,2.65,.19)
 for(let x of [-1.36,1.36]){
  cyl(g,navy,x,.77,-.31,.76,.53,12).rotation.x=pi/2
  cyl(g,0xffbf16,x,.77,-.04,.431,.083,10).rotation.x=pi/2
  box(g,navy,x,3.61,-.37,.18,3,.18)
 }
 box(g,sun,0,5.14,-1.47,3.5,.22,2.73)
 box(g,0x3e4854,.31,2.86,-1.4,1,1.41,1.08)
 box(g,0x1b2530,2.46,3.34,-1.66,.25,6.63,2.32)
 box(g,0x384054,3.23,.39,-1.6,2.06,.147,2.29)
}
function castle(g,h){
 cyl(g,0xf0b262,0,h/2,-1.53,1.72,h,12)
 cyl(g,red,0,h+1.78,-1.53,2.15,3.7,14,.01)
 box(g,white,0,h+4.06,-1.53,.09,1.71,.09)
 box(g,blue,.882,h+4.44,-1.53,1.79,.78,.084)
 for(let i=1;i<h;i+=2)box(g,navy,0,i,.2,.54,.94,.13)
}
function shop(g,t,w,j,art){
 switch(t){
  case 'toys':
   if(j%7===3)bear(g,0,0,-2,0,1.84)
   else if(j%6===4){balloons(g,0,-1.5);brick(g,0,0,-1.72,red,.07,1.87)}
   else art.shelf(g,w)
   if(j%4===0)panel(g,art.shop,0,12.63,-1.5,6.5,1.62)
   break
  case 'stock':
   if(j%5===1)trolley(g)
   else crates(g,w,j,art.box)
   if(j%3===2){
    for(let i=0;i<6;i++)box(g,0x445b68,0,8.35+i*.51,-1.58,w,.41,1.5)
    panel(g,art.box,0,9.7,-.791,w*.45,1.39)
   }
   break
  case 'yard':
   if(j%3)tree(g,0,-2.86)
   else{
    box(g,red,0,3.86,-3.5,w,8,4)
    for(let n=0;n<5;n++)box(g,0x9aa8ae,0,3.66+n*.51,-1.41,w*.7,.42,.26)
    panel(g,art.box,0,6.76,-1.434,w*.53,1.26)
   }
   break
  case 'garden':
   if(j%2===0)tree(g,0,-2)
   box(g,0xad6234,0,.368,-1.1,w,.84,2.07)
   for(let k=0;k<5;k++){
    const x=(k-2)*w*.18,h=1.59+random()*1.53
    cyl(g,leaf,x,h/2,-.94,.068,h,5)
    const col=colors[(k+j)%8]
    for(let i=0;i<5;i++)sphere(g,col,x+.39*Math.cos(i*1.257),h+.39*Math.sin(i*1.257),-.98,.32,.32,.18)
    sphere(g,sun,x,h,-.82,.25)
   }
   break
  case 'market':
   box(g,0x6085ac,0,5,-2.85,w,10,.28)
   for(let n=0;n<4;n++){
    let y=.52+n*3.02
    box(g,white,0,y,-1.41,w,.21,2.9)
    box(g,n%2?red:blue,0,y,.035,w,.16,.09)
    for(let i=-1;i<=1;i++){
     if((j+i+n)%5===0)continue
     const col=[0x02a9de,0x14c592,0xea695b][(j+n)%3]
     if(j%4===0){
      cyl(g,col,i*w*.265,y+1.13,-1,Math.min(.88,w*.119),2.06,16)
      cyl(g,white,i*w*.265,y+1.14,-1,Math.min(.885,w*.121),.24,16)
     }else bottle(g,i*w*.26,y+.13,-.875,col)
    }
   }
   if(j%3===0)panel(g,art.sale,0,6.9,.18,4.15,1.39)
   break
  case 'pantry':
   box(g,0xf99983,0,1.07,-1.72,w,2.15,3.29)
   box(g,white,0,2.23,-1.72,w,.29,3.42)
   if(j%2===0)cupcake(g,0,2.31,-1.62,[pink,0x68381a,0x89edf5][j%3])
   else for(let i=-1;i<=1;i++){
    cyl(g,white,i*1.52,4.33,-.87,.072,4.1,8)
    cyl(g,colors[(i+j+1)%8],i*1.52,6.26,-.87,.9,.36,24).rotation.x=pi/2
    ring(g,white,i*1.52,6.26,-.658,.56,.117)
   }
   for(let n=0;n<7;n++)box(g,n%2?white:pink,(n-3)*w/7,8,-1.38,w/7,1.26,3.46).rotation.x=.25
   break
  case 'blocks':
   if(j%3===1)castle(g,4.6+random()*3)
   else for(let i=0;i<5;i++)brick(g,(i%2-.5)*1.64,1.51*i,-1.5,colors[(i+j)%8],.13*i,1.49)
   break
  case 'space':
   if(j%3===2)rocket(g,0,-1.64)
   else{
    let y=4.15+random()*3
    sphere(g,pick(colors),0,y,-1.84,1.97)
    ring(g,glow(j%2?cyan:sun),0,y,-1.84,2.68,.174).rotation.set(1.22,0,-.3)
    box(g,blue,0,.42,-1.46,w,.94,2.87)
   }
   for(let i=0;i<21;i++)box(g,glow(white),random()*w-w/2,random()*10+1,-3.25,.11,.11,.1)
   break
 }
}
function artKit(img){
 return {
  shelf:shelfFactory(img),shop:sticker('TOY PLANET','#1255d8'),sale:sticker('−50%','#ec2f23','#fffc3d'),
  box:sticker('↑↑   07','#ffefc5','#251e19'),park:label((c,w,h)=>board(c,w,h,'P','#1856dd'),192,192),
  line:sticker('M  •  CITY LOOP','#142c57','#6dffff'),pier:sticker('MARINA','#02658e','#fcf5de'),
  cafe:sticker('LIME CAFÉ','#c73033','#fff3ce'),
  neon:['OPEN 24','ELECTRIC','RUSH','PLAY!','FUNK FM','PIXEL'].map((s,i)=>sticker(s,'#160f37',['#54f9ff','#fc4791','#ffdf75'][i%3])),
  game:label((c,w,h)=>{
   c.fillStyle='#091429';c.fillRect(0,0,w,h)
   for(let i=0;i<18;i++){
    c.fillStyle=['#e7459d','#61deff','#fff56e'][Math.floor(i/6)]
    c.fillRect(13+i%6*38,12+Math.floor(i/6)*23,31,18)
   }
   c.fillStyle='#fff';c.fillRect(127,135,9,9);c.fillRect(89,168,68,9)
  },256,192)
 }
}
function obstruction(g,kind,map){
 if(kind===0){
  if(map===0)for(let i=0;i<3;i++)brick(g,0,i,0,[blue,sun,red][i],i*.18)
  else if(map===1)for(let i=0;i<4;i++){
   cyl(g,0x171b29,0,.3+.62*i,0,1.1,.59,18)
   cyl(g,glow(i%2?cyan:pink),0,.3+.62*i,0,1.115,.092,18)
  }
  else{
   box(g,0x8a5933,0,1,0,2.01,2,2)
   for(let a of [0,pi/2,pi,-pi/2]){
    let f=group(g,0,0,0,a)
    for(let i of [-1,1])box(f,0xcb8e47,0,1,1.02,.19,2.49,.08).rotation.z=i*pi/4
   }
  }
 }else if(kind===1){
  cyl(g,0xff5b11,0,1,0,.89,1.94,16,.16)
  cyl(g,white,0,1,0,.596,.385,16,.748)
  box(g,0xff6205,0,.12,0,1.86,.241,1.86,.09)
 }else{
  sphere(g,paint(map===2?0xffac17:red,true),0,1,0,1)
  cyl(g,white,0,1,0,1.01,.391,24);cyl(g,blue,0,1.24,0,.982,.105,24,.977)
  sphere(g,sun,0,1.94,0,.34,.084,.34)
 }
 blob(g,0,0,3.59,3.59)
}
export function store(world,img,track){
 seed=8717+track.id
 const art=artKit(img),sections=[]
 const frame=group(world),a=track.at(0)
 bridge(group(frame,a.x,a.y,a.z,a.h))
 for(let p of track.props){
  const f=group(frame,p.x,p.y,p.z,p.h)
  f.rotation.order='YXZ';f.rotation.x=Math.atan(track.grade(p.s))
  obstruction(f,p.kind,track.id)
 }
 batch(frame)
 for(const zone of track.zones){
  const {type:t}=zone,span=zone.end-zone.s,n=Math.max(2,Math.round(span/8.36))
  if(['cabinet','train','keys','pit','lantern','skyway','express','marina','wheel','cove'].includes(t))continue
  let g
  for(let i=0;i<n;i++){
   if(i%4===0){
    g=group(world)
    sections.push({g,s:zone.s+span*(i+Math.min(4,n-i)*.5)/n})
   }
   const start=zone.s+i*span/n,end=start+span/n,s=(start+end)/2,p=track.at(s)
   const base=group(g,p.x,p.y,p.z,p.h),grade=track.grade(s),turn=delta(track.at(end).h-track.at(start).h)
   const index=zone.i*13+i
   if(['toys','garden','blocks','pier','beach'].includes(t)&&i%3===1){
    const lift=track.split(s)?6.3:1.25
    flagline(group(base,0,lift),Math.max(6.57,track.half(s)+.65),lift)
   }
   if(t==='pier'){
    const width=track.half(s),height=p.y+6
    box(base,0x5a3522,0,-.76,0,width*2+.18,.61,.8)
    for(let sign of [-1,1])cyl(base,0x874824,sign*(width-.52),-height*.5-.31,0,.47,height-.62,9)
   }
   if(indoors(t)){
    let h=({metro:8.43,arcade:9.85,parking:7.88,space:10.4,reef:10.6})[t]||11.8
    const color=track.id===1?(i%2?glow(pink):glow(cyan)):t==='space'||t==='reef'?glow(cyan):glow(0xfff7e3)
    box(base,0x47546c,0,h,0,20,.33,.45)
    for(let x of [-3.46,3.46])box(base,color,x,h-.24,0,4.88,.138,.64)
    if(t==='arcade'||t==='reef'||t==='space'){
     for(let sign of [-1,1]){
      box(base,navy,sign*6.82,h/2,0,.42,h,.44)
      box(base,color,sign*6.57,h/2,0,.17,h,.18)
      box(base,color,sign*3.4,h-.4,0,6.7,.156,.182)
     }
    }
   }
   for(let sign of [-1,1]){
    if((t==='roof'&&sign===1&&s>934&&s<980)||(t==='street'&&s>1020&&s<1132))continue
    if((t==='roof'&&i%3!==1)||(t==='blocks'&&sign===1&&i%2)||(t==='cliff'&&sign<0&&i%5!==1)
     ||(t==='garden'&&sign===1&&i%3!==1)||(t==='beach'&&sign===1&&i%3===2))continue
    const half=Math.max(track.half(s),track.half(start),track.half(end))
    const offset=half+(['pier','cliff','roof'].includes(t)?1.14:t==='toys'||t==='stock'?1.95:1.56)
    let q=track.at(s,sign*offset),edge=group(g,q.x,q.y+track.deck(s,sign),q.z,q.h+sign*pi/2)
    let L=end-start,ratio=clamp(1-sign*turn*offset/L,.21,1.63)
    const w=L*ratio
    edge.rotation.order='YXZ';edge.rotation.z=-sign*Math.atan(grade/ratio)
    const j=index+(sign===1?3:0)
    if(t==='reef'||t==='arcade')edge.position.y-=.08
    if(w<4.6){
     if(indoors(t)){
      box(edge,0x38547b,0,4.7,-.97,w,10,1.57)
      box(edge,glow(sun),0,2,-.09,w,.29,.24)
     }
    }else if(track.id===0)shop(edge,t,Math.min(w,9.4),j,art)
    else if(track.id===1)city(edge,t,Math.min(w,10.5),j,art)
    else coast(edge,t,Math.min(w,10.2),j,art,tree)
   }
   if(i%4===3||i===n-1)batch(g)
  }
 }
 return sections
}
