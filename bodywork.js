import * as T from 'three'
import {texture,mesh,group,box,cyl,sphere,ring,flat,paint,panel,batch,blob} from './model.js'
const {sin,cos,PI:pi}=Math
const tau=pi*2
const dark=0x111720,rubber=0x16181c,black=0x07090e
const names=['SPARK','VECTOR','GECKO','COMET','WASP','GLACIER']
const palettes=[
 ['#d4140c','#ffae00','#fff8dc','#211924'],
 ['#103baf','#9dd8ff','#fdfdff','#0e1626'],
 ['#50930a','#c8ff28','#e6eee7','#171d23'],
 ['#521991','#04caca','#fffcff','#191331'],
 ['#ffb008','#f34214','#fffbdb','#201f27'],
 ['#e6e9e7','#0080b7','#fc4923','#12324a']
]
const trims=palettes.map(p=>parseInt(p[0].slice(1),16))
const sides=[-1,1]
const pbr=(color,roughness=.26,metalness=.38,opts={})=>new T.MeshPhysicalMaterial({color,roughness,metalness,envMapIntensity:1.18,clearcoat:metalness<.5?.63:0,clearcoatRoughness:.118,...opts})
const steel=pbr(0x8f99a2,.24,.89),alloy=pbr(0xd8dbe3,.2,.79),carbon=pbr(0x202430,.38,.48)
const glass=pbr(0x162534,.105,.64,{side:T.DoubleSide,envMapIntensity:1.44})
const signal=flat(0xff2718),day=flat(0xffecbc)
signal.color.multiplyScalar(6.25);day.color.multiplyScalar(4.7)
export function studio(){
 const env=texture(1024,512,(c,w,h)=>{
  let sky=c.createLinearGradient(0,0,0,h)
  for(let [a,b] of [[0,'#d5eaff'],[.32,'#aabace'],[.46,'#687b90'],[.5,'#303d4e'],[.56,'#101723'],[.65,'#a9afb7'],[1,'#495265']])sky.addColorStop(a,b)
  c.fillStyle=sky;c.fillRect(0,0,w,h)
  for(let j=0;j<8;j++){
   c.fillStyle=j%3?'#121d30':'#48536a';c.fillRect(j*133,180+j%3*9,84,91)
   c.fillStyle='#fffaff';c.fillRect(j*133+7,184+j%3*9,66,17)
   c.fillStyle='#d5e7ff';c.fillRect(j*133+7,208+j%3*9,65,5)
   c.fillStyle='white';c.fillRect(j*133+17,62,102,69);c.fillRect(j*133+17,136,101,13)
  }
 })
 env.mapping=T.EquirectangularReflectionMapping
 return env
}
function poly(c,fill,xy){
 c.fillStyle=fill;c.beginPath()
 for(let i=0;i<xy.length;i+=2)c.lineTo(xy[i],xy[i+1])
 c.closePath();c.fill()
}
function film(id,spec){
 let [base,accent,contrast,ink]=palettes[id]
 const tex=texture(1024,1024,(c,w,h)=>{
  c.fillStyle=base;c.fillRect(0,0,w,h)
  // The side and hood graphics share one UV chart, mirrored only across the centre stripe.
  for(const side of sides){
   c.save()
   if(side<0){c.translate(1024,1024);c.rotate(pi)}
   c.save()
   if(side<0){c.translate(1024,0);c.scale(-1,1)}
   let bands=[
    [0,212,453,141,384,183,810,36,645,146,1024,104,1024,0,0,0],
    [0,40,490,53,873,331,1024,362,1024,0,0,0],
    [0,96,387,99,785,204,593,165,702,203,1024,301,1024,0,0,0],
    [0,69,460,28,593,172,784,298,1024,342,1024,0,0,0],
    [0,45,277,181,557,142,699,212,1024,145,1024,0,0,0],
    [0,186,605,141,896,282,1024,276,1024,0,0,0]
   ][id]
   c.translate(0,18);poly(c,contrast,bands);c.translate(0,-8);poly(c,ink,bands);c.translate(0,-10);poly(c,accent,bands)
   if(id===2||id===4)for(let j=0;j<5;j++)poly(c,ink,[80+j*79,12,137+j*79,12,205+j*79,86,164+j*79,86])
   if(id===0||id===2||id===4){
    poly(c,ink,[10,460,275,267,217,354,478,213,243,403,286,337])
    poly(c,accent,[29,435,267,261,214,348,459,218,232,387,279,326])
    poly(c,contrast,[28,401,209,287,121,355])
   }else{
    c.fillStyle=contrast;c.fillRect(0,418,1024,21)
    c.fillStyle=ink;c.fillRect(0,441,1024,8)
    c.fillStyle=accent;c.fillRect(0,451,1024,46)
   }
   c.fillStyle=ink;c.fillRect(0,0,1024,28)
   c.restore()
   c.translate(0,271);c.scale(1,-1)
   c.fillStyle=ink;c.fillRect(379,55,193,153)
   c.fillStyle='#fbfaf1';c.fillRect(384,59,183,126)
   c.fillStyle=ink;c.textAlign='center';c.font='italic 900 129px Exo,Arial';c.fillText(spec.num,476,168,161)
   c.fillStyle='white';c.font='italic 900 20px Exo,Arial';c.fillText('POCKET CUP',476,204)
   for(let j=0;j<3;j++){
    c.fillStyle=[ink,contrast,ink][j];c.fillRect(588,58+j*41,128,36)
    c.fillStyle=j===1?ink:'white';c.font='italic 900 30px Exo,Arial';c.fillText(['RUSH','SPEED','RC • 10'][j],652,86+j*41,117)
   }
   c.fillStyle='rgba(255,255,255,.94)';c.font='italic 900 37px Exo,Arial'
   c.fillText('RACING  TEAM',427,255,308)
   c.restore()
  }
  for(let a of [145,860]){
   c.save();c.translate(a,512);c.rotate(a<300?-pi/2:pi/2)
   c.fillStyle=ink;c.fillRect(-123,-30,246,65)
   c.fillStyle='#ffffff';c.font='italic 900 56px Exo,Arial';c.textAlign='center';c.fillText(spec.name,0,21,228)
   c.restore()
  }
 })
 return pbr(0xffffff,.213,.27,{map:tex,side:T.DoubleSide})
}
function plate(text,bg,fg,font='Exo',ratio=4){
 const tex=texture(512,Math.round(512/ratio),(c,w,h)=>{
  c.fillStyle=bg;c.fillRect(0,0,w,h)
  c.fillStyle=fg;c.font='italic 900 '+h*.77+'px '+font+', Arial';c.textAlign='center';c.fillText(text,w/2,h*.778,w*.91)
 })
 return new T.MeshLambertMaterial({map:tex,side:T.DoubleSide})
}
function grid(g,mat,rows,cols,get){
 const pos=[],uv=[],idx=[]
 for(let i=0;i<=rows;i++)for(let j=0;j<=cols;j++){
  const [x,y,z,u,v]=get(i,j)
  pos.push(x,y,z);uv.push(u,v)
  if(i&&j){
   let k=i*(cols+1)+j
   idx.push(k-cols-2,k-1,k,k-cols-2,k,k-cols-1)
  }
 }
 const geom=new T.BufferGeometry()
 geom.setAttribute('position',new T.BufferAttribute(new Float32Array(pos),3))
 geom.setAttribute('uv',new T.BufferAttribute(new Float32Array(uv),2))
 geom.setIndex(idx);geom.computeVertexNormals()
 return mesh(g,geom,mat)
}
function quad(g,mat,a,b,c,d){
 return grid(g,mat,1,1,(i,j)=>[...[a,b,c,d][2*i+j],j,1-i])
}
function bar(g,mat,a,b,r=.015){
 const p=new T.Vector3(...a),q=new T.Vector3(...b)
 const o=cyl(g,mat,(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2,r,p.distanceTo(q),8)
 o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),q.sub(p).normalize())
 return o
}
function tube(g,mat,points,r=.015,n=24){
 const curve=new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p)))
 return mesh(g,new T.TubeGeometry(curve,n,r,6,false),mat)
}
// Stations specify longitudinal position, half-width, sill, shoulder and crown.
function shell(g,mat,stations,arches=[],lip=carbon){
 const size=stations.length-1,start=stations[0][0],span=stations[size][0]-start
 const zset=stations.map(a=>a[0])
 for(let [z,r] of arches)for(let k=-14;k<=14;k++)zset.push(z+sin(pi*k/28)*r)
 const zs=Array.from(new Set(zset.filter(z=>z>=start&&z<=start+span).map(z=>+z.toFixed(5)))).sort((a,b)=>a-b)
 const profiles=zs.map(z=>{
  let n=1;while(n<size&&stations[n][0]<z)n++
  const p=stations[n-1],q=stations[n],f=(z-p[0])/(q[0]-p[0])
  let [,w,sill,shoulder,top]=p.map((v,i)=>v+(q[i]-v)*f)
  let y=sill,flare=0
  for(let [cz,r,axis] of arches){
   let x=Math.abs(z-cz)
   if(x<=r+.0001)y=Math.max(y,axis+Math.sqrt(Math.max(0,r*r-x*x)))
   flare=Math.max(flare,Math.max(0,1-(x/r)**4)*.055)
  }
  w+=flare;shoulder=Math.max(shoulder,y+.034);top=Math.max(top,shoulder+.042)
  let profile=[
   [w*.965,y,Math.max(0,(y-sill)/(shoulder-sill)*.195)],
   [w,y+(shoulder-y)*.21,.05+.15*(y-sill)/(shoulder-sill)],
   [w,shoulder-.012,.205],[w*.979,shoulder+.019,.226],
   [w*.871,top-.027,.274],[w*.61,top-.006,.343],[0,top,.5]
  ]
  return profile.map(([x,y,v])=>[-x,y,z,(z-start)/span,1-v]).concat(profile.slice(0,-1).reverse().map(([x,y,v])=>[x,y,z,(z-start)/span,v]))
 })
 grid(g,mat,zs.length-1,12,(i,j)=>profiles[i][j])
 for(const [z,r,axis] of arches){
  const list=profiles.filter(a=>Math.abs(a[0][2]-z)<=r+.0001)
  for(let side of sides){
   const points=list.map(a=>[side*(Math.abs(a[0][0])+.009),a[0][1],a[0][2]])
   if(points.length>3)tube(g,lip,points,.021,26)
  }
 }
 for(let i of [0,profiles.length-1]){
  let row=i?profiles[i]:[...profiles[i]].reverse(),z=row[0][2],y=row[0][1]
  const m=mat.map?paint(g.userData.color??0x20232d,true):mat
  grid(g,m,1,12,(a,j)=>[row[j][0],a?y:row[j][1],z,j/12,a])
 }
}
function canopy(g,body,frame,base,w,front,back,roofA,roofB,height,roofW,banner){
 const a=[-w,base,front],b=[w,base,front],c=[-w*.96,base,back],d=[w*.96,base,back]
 const e=[-roofW,height,roofA],f=[roofW,height,roofA],h=[-roofW*.962,height,roofB],k=[roofW*.962,height,roofB]
 // Glass, A/B/C pillars and the weatherstrip follow the same break lines.
 quad(g,glass,e,f,a,b);quad(g,glass,k,h,d,c)
 quad(g,glass,h,e,c,a);quad(g,glass,f,k,b,d)
 for(const [p,q] of [[a,b],[b,d],[c,d],[a,c]])bar(g,frame,p,q,.018)
 for(const [p,q] of [[a,e],[b,f],[c,h],[d,k]]){
  bar(g,frame,p,q,.039);bar(g,body,[p[0]*1.025,p[1],p[2]],[q[0]*1.03,q[1],q[2]],.032)
 }
 for(let i of sides){
  bar(g,frame,[w*i*.993,base,front*.42+back*.58],[roofW*i*.996,height,roofA*.42+roofB*.58],.022)
  bar(g,body,[roofW*i,height,roofA],[roofW*i*.962,height,roofB],.023)
 }
 if(banner){
  const pt=(i,t)=>[(roofW*(1-t)+w*t)*i,height*(1-t)+base*t+.006,roofA*(1-t)+front*t-.006]
  quad(g,banner,pt(1,.03),pt(-1,.03),pt(1,.26),pt(-1,.26))
 }
 shell(g,body,[[roofA-.024,roofW*.953,height-.014,height+.006,height+.032],[roofA+.04,roofW*1.018,height-.018,height+.023,height+.059],[roofB-.049,roofW*.985,height-.018,height+.023,height+.052],[roofB+.032,roofW*.927,height-.01,height+.004,height+.019]])
}
// Tyre carcass, shoulder, bead and dish are turned around the local X axle.
const configurations=[
 {axles:[-.873,.88],rad:[.36,.399],width:[.26,.423],track:.822,hub:.562},
 {axles:[-.853,.875],rad:[.284,.284],width:[.227,.246],track:.636,hub:.726},
 {axles:[-.948,.921],rad:[.499,.499],width:[.462,.52],track:.852,hub:.5},
 {axles:[-.946,.923],rad:[.285,.302],width:[.258,.354],track:.692,hub:.747},
 {axles:[-.93,.846],rad:[.335,.395],width:[.186,.485],track:.812,hub:.536},
 {axles:[-.947,.252,1.054],rad:[.343,.343],width:[.311,.321],track:.654,hub:.54}
]
const markings=[]
function sidewall(id){
 if(markings[id])return markings[id]
 const map=texture(512,512,(c,w,h)=>{
  c.fillStyle='#202027';c.fillRect(0,0,w,h)
  c.translate(256,256)
  for(let r of [181,197,243,249]){
   c.beginPath();c.arc(0,0,r,0,tau);c.strokeStyle=r===243&&id===4?'#facb36':'#414146';c.lineWidth=3;c.stroke()
  }
  let lines=[['TERRA','RC SPORT'],['CIRCUIT','SPORT'],['TRAIL KING','MUD•X'],['RACE','GRIP R'],['SAND','RS-10'],['ALL ROAD','6×6']][id]
  for(let k=0;k<2;k++){
   const word=lines[k],size=id===1||id===3?23:33
   c.font='italic 900 '+size+'px Exo, Arial';c.textAlign='center'
   for(let j=0;j<word.length;j++){
    c.save();c.rotate((j-word.length*.5)*.155+pi*k);c.fillStyle=k===1?'#d6cbae':id===2?'#ebf2d7':'#dadde0'
    c.fillText(word[j],0,-209);c.restore()
   }
  }
 })
 return markings[id]=new T.MeshLambertMaterial({map,side:T.DoubleSide})
}
function tyre(id,rear,side){
 const cfg=configurations[id]
 const wheel=group(),R=cfg.rad[+rear],W=cfg.width[+rear],H=W*.5
 const depth=[.024,.002,.043,.003,.022,.028][id],r=R-depth
 const hub=cfg.hub*R
 const rim=[0x262a31,0xebebea,0x171919,0xbdae76,0xfec329,0x333c44][id]
 const rimMat=paint(rim,true)
 const x=(k=0)=>side*(H+k)
 const axle=(m,xx,rr,ww,n=28)=>{cyl(wheel,m,xx,0,0,rr,ww,n).rotation.z=pi/2}
 const profile=[[-H,hub],[-H-.014,r*.808],[-H*.99,r*.937],[-H*.87,r*.994],[-H*.63,r],[H*.63,r],[H*.87,r*.994],[H*.99,r*.937],[H+.014,r*.808],[H,hub]]
 grid(wheel,paint(0x222328),profile.length-1,32,(j,i)=>{
  const a=i*tau/32,[l,r]=profile[j]
  return [l,r*cos(a),-r*sin(a),i/32,j/9]
 })
 grid(wheel,sidewall(id),3,32,(j,i)=>{
  const a=i*tau/32,rad=[hub,.5*(hub+r*.903),r*.872,r*.948][j]
  return [x([.012,.021,.017,.005][j]),rad*cos(a),rad*sin(a),.5-side*sin(a)*rad/(r*1.9),.5+cos(a)*rad/(r*1.9)]
 })
 axle(rubber,0,hub,.125)
 const count=[24,30,15,36,23,18][id]
 for(let k=0;k<count;k++){
  let f=group(wheel);f.rotation.x=k*tau/count
  if(id===0){
   for(let j=-1;j<=1;j++)box(f,0x2d2b30,W*j*.285,r-.001,j===0?.024:-.008,W*.194,.046,.038)
  }else if(id===2){
   for(let sign of sides)box(f,0x27282c,H*.495*sign,r+.003,.02,H*1.18,.083,.081).rotation.y=sign*.635
   for(let sign of sides)box(f,0x202226,H*.875*sign,r*.945,-.052,.072,.085,.059)
  }else if(id===5){
   for(let j of [-1,1])box(f,0x34373d,H*.497*j,r-.004,j*.029,W*.491,.059,.053).rotation.y=.18
   box(f,0x292c30,0,r*.97,0,W,.048,.024)
  }else if(id===4&&rear){
   box(f,0x262629,0,r,-.026,W*.84,.046,.05).rotation.y=.122
  }
 }
 if(id===3||id===1||id===4&&!rear){
  for(let i=-1;i<=1;i++)axle(id===4?0x262729:0x111217,W*.245*i,r+depth,id===4?.027:.009,32)
 }
 axle(black,x(-.049),hub,.055)
 axle(0x655b57,x(-.026),hub*.84,.034)
 box(wheel,id===1?red:0x99999c,x(-.014),0,hub*.592,.043,hub*.84,hub*.25)
 ring(wheel,alloy,x(.006),0,0,hub,.013,32).rotation.y=pi/2
 ring(wheel,rimMat,x(.002),0,0,hub*.866,.016,26).rotation.y=pi/2
 const spokes=[5,10,7,8,5,8][id]
 for(let j=0;j<spokes;j++){
  let spoke=group(wheel);spoke.rotation.x=j*tau/spokes
  const wide=[.054,.027,.059,.029,.086,.04][id]
  let spokePart=box(spoke,rimMat,x(.017),hub*.53,0,.029,hub*.879,wide)
  spokePart.rotation.set(id===1?.137:-.09,0,side*.15)
  if(id===3||id===5)box(spoke,0x232328,x(.039),hub*.63,0,.008,hub*.39,.012).rotation.x=-.09
  if(id===2||id===5)bar(spoke,alloy,[x(.008),hub*.965,0],[x(.026),hub*.965,0],.012)
 }
 axle(rimMat,x(.026),hub*.32,.037,14)
 axle(steel,x(.052),hub*.198,.028,6)
 axle(black,x(.067),hub*.082,.008,6)
 for(let k=0;k<5;k++)cyl(wheel,alloy,x(.042),hub*.245*cos(k*tau/5),hub*.245*sin(k*tau/5),.009,.016,6).rotation.z=pi/2
 batch(wheel);wheel.userData.radius=R
 return wheel
}
const red=0xe32916
function shock(g,a,b,accent){
 let p=new T.Vector3(...a),dir=new T.Vector3(...b).sub(p),len=dir.length()
 const obj=group(g,...a)
 obj.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),dir.normalize())
 cyl(obj,steel,0,len*.5,0,.023,len,8)
 cyl(obj,accent,0,len*.716,0,.054,len*.54,12)
 for(let j of [.05,.16,.81,.88,.97])cyl(obj,j>.9?steel:carbon,0,len*j,0,.073,.025,12)
 let pts=Array.from({length:86},(_,i)=>{
  let f=i/85,a=f*6*tau
  return [.068*cos(a),len*(.18+.625*f),.068*sin(a)]
 })
 tube(obj,alloy,pts,.011,73)
}
function gear(g,id,body){
 const cfg=configurations[id],high=id===2
 for(const [k,z] of cfg.axles.entries()){
  const r=cfg.rad[+(k>0)]
  const outward=z>0?1:-1
  cyl(g,carbon,0,r,z,.104,cfg.track*2,10).rotation.z=pi/2
  for(let i of sides){
   const tip=[i*(cfg.track-.077),r,z]
   for(let d of [-1,1]){
    bar(g,carbon,[i*.154,high?.49:.21,z+d*.219],tip,.039)
    bar(g,steel,[i*.24,r+.149,z+d*.042],[tip[0],r+.056,z],.018)
   }
   if([0,2,4,5].includes(id)){
    const end=[i*(high?.343:.222),high?1.02:.834,z+outward*.074]
    bar(g,carbon,[.058*i,high?.548:.31,z],end,.048)
    shock(g,[i*(high?.663:.55),r*.821,z+outward*.116],end,body)
   }
  }
 }
}
function tail(g,z,y,w,number,pattern=0){
 box(g,carbon,0,y,z,w,.166,.071,.022)
 for(let i of sides){
  const h=w*.307
  if(pattern===1){
   for(let j of [.259,.383]){
    cyl(g,black,j*w*i,y,z+.04,.079,.061,20).rotation.x=pi/2
    cyl(g,signal,j*w*i,y,z+.073,.06,.02,20).rotation.x=pi/2
    cyl(g,red,j*w*i,y,z+.086,.036,.012,18).rotation.x=pi/2
   }
  }else{
   box(g,red,i*w*.307,y,z+.042,h,.108,.049,.013)
   for(let k of [-1,1])box(g,signal,i*w*.312,y+k*.026,z+.069,h*.77,.012,.006)
   box(g,0xff8e14,i*w*.436,y+.011,z+.078,.046,.067,.007)
  }
 }
 panel(g,number,0,y,z+.049,.263,.112)
}
function wing(g,m,logo,z,y,width,rise=.32,depth=.29){
 for(let i of sides){
  box(g,carbon,.282*i,y-rise/2,z-.078,.034,rise+.057,.086).rotation.x=.29
  const f=group(g,i*width*.5,y,z)
  box(f,m,0,.046,0,.037,.163,depth+.074,.014).rotation.x=.115
  box(f,carbon,0,-.014,0,.048,.033,depth+.08)
 }
 box(g,carbon,0,y,z,width,.046,depth,.018).rotation.x=.185
 box(g,m,0,y+.055,z+depth/2,width,.071,.028)
 panel(g,logo,0,y+.044,z,width*.62,depth*.77,pi,-pi/2-.185)
}
function nose(g,z,y,width,style){
 box(g,carbon,0,y,z,width,.176,.071,.034)
 for(let side of sides){
  if(style===0)for(let n of [.275,.398]){
   cyl(g,steel,n*width*side,y,z-.044,.083,.075,16).rotation.x=pi/2
   cyl(g,day,n*width*side,y,z-.087,.064,.014,16).rotation.x=pi/2
  }
  else{
   box(g,alloy,width*.326*side,y,z-.041,width*.291,.137,.063,.027)
   box(g,day,width*.334*side,y,z-.079,width*.224,.081,.025,.012)
   box(g,0xffa320,width*.452*side,y,z-.077,.047,.102,.018)
  }
 }
 for(let i=-2;i<=2;i++)box(g,0x505563,0,y+i*.024,z-.041,width*.305,.011,.009)
}
function muffler(g,z,y,x){
 cyl(g,steel,x,y,z,.056,.177,16).rotation.x=pi/2
 cyl(g,black,x,y,z+.092,.042,.011,16).rotation.x=pi/2
}
function buggy(g,m,open){
 const {skin,body,banner,logo,number}=m
 const z=open?1.02:1.084
 shell(g,skin,[
  [-1.185,.153,.202,.281,.331],[-1.1,.231,.178,.309,.387],
  [-.85,.26,.182,.364,.436],[-.61,.329,.184,.479,.515],
  [-.43,.465,.175,.492,.565],[.06,.511,.176,.492,.598],
  [.39,.483,.18,.464,.567],[.68,.305,.18,.413,.525],
  [.892,.237,.245,.387,.448],[1.051,.177,.279,.345,.398]
 ])
 if(!open){
  canopy(g,body,carbon,.544,.363,-.565,.611,-.162,.246,.919,.287,banner)
  box(g,body,0,.954,.048,.228,.077,.182,.031)
  box(g,black,0,.958,-.039,.18,.037,.045)
 }else{
  box(g,carbon,0,.592,.017,.551,.126,.715,.056)
  for(let i of sides){
   tube(g,carbon,[[.34*i,.475,-.573],[.264*i,.81,-.2],[.276*i,.912,.264],[.29*i,.519,.584]],.032,24)
   bar(g,body,[.303*i,.577,-.391],[.257*i,.92,.238],.019)
   bar(g,carbon,[.249*i,.92,.264],[.254*i,.476,.12],.026)
   sphere(g,body,.275*i,.72,.482,.071,.091,.086)
  }
  bar(g,carbon,[-.288,.931,.212],[.288,.931,.212],.039)
  sphere(g,glass,0,.737,.032,.208,.185,.273)
  tube(g,steel,[[0,.432,-1.05],[0,.336,-1.233],[0,.25,-1.283]],.029)
 }
 for(let i of sides){
  bar(g,carbon,[.163*i,.348,.738],[.24*i,.791,1.136],.04)
  bar(g,steel,[.128*i,.48,.479],[.24*i,.79,1.136],.018)
  bar(g,carbon,[.53*i,.247,-1.182],[.175*i,.24,-.888],.042)
  cyl(g,steel,.239*i,.509,1.088,.108,.193,16).rotation.z=pi/2
  cyl(g,carbon,.239*i,.507,1.091,.089,.21,13).rotation.z=pi/2
  box(g,signal,.197*i,.668,.838,.11,.039,.061)
  const pod=group(g,i*.351,.371,-1.168)
  box(pod,carbon,0,0,0,.237,.176,.178,.046)
  cyl(pod,alloy,0,0,-.079,.083,.064,16).rotation.x=pi/2
  cyl(pod,day,0,0,-.116,.063,.019,16).rotation.x=pi/2
  box(pod,black,0,-.095,0,.091,.055,.098)
  box(g,carbon,.252*i,.527,1.204,.188,.102,.129,.024)
  box(g,signal,.252*i,.527,1.273,.145,.065,.024,.009)
  bar(g,body,[.197*i,.795,.75],[.135*i,1.044,1.071],.028)
  cyl(g,black,.257*i,.549,-.605,.043,.123,9)
  ring(g,steel,.257*i,.618,-.605,.043,.008,14).rotation.x=pi/2
 }
 box(g,carbon,0,.252,-1.216,1.127,.088,.207,.024)
 box(g,body,0,.258,-1.261,.674,.089,.156,.029)
 box(g,carbon,0,.407,1.146,.44,.251,.239,.044)
 for(let n=-3;n<=3;n++)box(g,0x4c5362,.053*n,.449,1.269,.019,.131,.03)
 panel(g,number,0,.568,1.249,.32,.142)
 wing(g,open?body:carbon,logo,z+.117,open?.978:1.083,open?1.252:1.55,.414,open?.307:.384)
}
function coupe(g,m,gt){
 const {skin,body,banner,logo,number}=m
 const a=gt?.946:.853,b=gt?.923:.875
 let shape=gt?[
  [-1.482,.517,.123,.261,.296],[-1.416,.693,.106,.387,.438],
  [-1.219,.757,.104,.519,.545],[-.95,.77,.1,.596,.628],
  [-.67,.733,.101,.526,.571],[-.462,.681,.104,.446,.526],[.079,.664,.101,.421,.529],
  [.406,.706,.104,.482,.571],[.664,.757,.108,.606,.644],[.954,.797,.118,.643,.679],
  [1.236,.758,.134,.584,.615],[1.404,.702,.168,.541,.591]
 ]:[
  [-1.422,.538,.148,.379,.448],[-1.374,.668,.12,.471,.521],[-1.273,.711,.117,.547,.591],
  [-.924,.716,.121,.611,.654],[-.63,.699,.123,.581,.647],
  [-.454,.69,.118,.573,.646],[.239,.698,.118,.571,.64],
  [.714,.724,.124,.615,.681],[.972,.727,.133,.632,.686],[1.303,.707,.136,.604,.654],[1.398,.65,.139,.539,.598]
 ]
 shell(g,skin,shape,[[-a,gt?.326:.322,.286],[b,gt?.344:.324,gt?.301:.284]])
 if(gt)canopy(g,body,carbon,.527,.564,-.708,.823,-.087,.336,.878,.378,banner)
 else canopy(g,body,carbon,.628,.627,-.567,.902,-.112,.394,1.019,.486,banner)
 for(let i of sides){
  box(g,carbon,i*(gt?.661:.68),.136,0,.092,.086,1.063,.021)
  const x=gt?.565:.612
  bar(g,carbon,[x*i,.682,-.336],[(x+.122)*i,.731,-.382],.028)
  box(g,body,(x+.143)*i,.751,-.389,.163,.081,.119,.039)
  box(g,steel,(x+.143)*i,.751,-.325,.138,.059,.018,.009)
  box(g,carbon,i*.702,.539,.272,.024,.038,.146)
  if(!gt)bar(g,carbon,[i*.706,.572,.36],[i*.705,.179,.393],.006)
  if(gt)for(let k=0;k<4;k++)box(g,carbon,i*.57,.652,.666+.063*k,.22,.016,.035)
  for(let j of [-1,1])cyl(g,alloy,i*.47,gt?.54:.598,j*1.142,.026,.043,10)
 }
 const front=gt?-1.418:-1.39,rear=gt?1.379:1.394
 nose(g,front,gt?.337:.434,gt?1.251:1.273,gt?0:1)
 box(g,carbon,0,.148,front+.016,gt?1.571:1.439,.066,.236,.025)
 box(g,black,0,.244,front-.023,.581,.121,.05)
 for(let n=-4;n<=4;n++)box(g,0x4d5058,n*.061,.249,front-.059,.016,.114,.029)
 tail(g,rear,gt?.461:.473,gt?1.368:1.294,gt?1:0)
 box(g,carbon,0,.237,rear-.034,1.344,.126,.181,.029)
 for(let k=-2;k<=2;k++)box(g,dark,k*.173,.19,rear+.032,.023,.153,.124)
 muffler(g,rear,.208,.433);if(gt)muffler(g,rear,.208,-.433)
 wing(g,gt?carbon:body,logo,gt?1.26:1.171,gt?.922:.843,gt?1.579:1.341,gt?.308:.214,gt?.239:.157)
}
function pickup(g,m){
 const {skin,body,banner,number,logo}=m
 shell(g,skin,[
  [-1.379,.461,.643,.893,.962],[-1.265,.62,.532,.965,1.032],
  [-.974,.617,.517,1.006,1.05],[-.688,.568,.441,.947,1.023],
  [-.414,.587,.402,.953,.998],[.238,.605,.391,.921,.989],
  [.572,.626,.531,.913,.959],[.926,.636,.552,.997,1.025],
  [1.304,.607,.578,.958,.986],[1.423,.577,.631,.919,.957]
 ],[[-.948,.523,.5],[.921,.53,.5]])
 canopy(g,body,carbon,.979,.571,-.637,.544,-.286,.306,1.357,.484,banner)
 box(g,black,0,1.04,.966,.974,.043,.819)
 for(let x of [-.53,.53]){
  box(g,body,x,1.023,.975,.103,.151,.87)
  tube(g,steel,[[x*.855,1.039,.458],[x*.855,1.314,.601],[x*.855,1.293,.697],[x*.855,1.024,1.016]],.029)
  bar(g,carbon,[x*1.19,.469,-.82],[x*1.19,.444,.713],.068)
  bar(g,steel,[x*.81,.48,-.649],[x*.81,.831,.013],.039)
  bar(g,steel,[x*.81,.48,.649],[x*.81,.831,.013],.039)
  box(g,red,x,.814,1.423,.079,.175,.041)
 }
 box(g,body,0,1.027,1.39,1.154,.157,.088)
 panel(g,logo,0,.878,1.432,.741,.145)
 panel(g,number,0,.682,1.461,.269,.126)
 box(g,carbon,0,.56,1.383,1.24,.126,.27,.041)
 nose(g,-1.369,.838,1.098,1)
 box(g,carbon,0,.642,-1.399,1.36,.119,.237,.036)
 box(g,carbon,0,1.439,-.14,.955,.066,.118)
 for(let i=-2;i<=2;i++){
  cyl(g,black,.19*i,1.511,-.15,.096,.143).rotation.x=pi/2
  cyl(g,day,.19*i,1.511,-.226,.073,.014).rotation.x=pi/2
  bar(g,carbon,[.19*i,1.441,-.239],[.19*i,1.581,-.239],.008)
 }
}
function truck(g,m){
 const {skin,body,banner,number,logo}=m
 shell(g,skin,[
  [-1.524,.516,.37,.72,.796],[-1.451,.638,.31,.792,.866],
  [-.97,.643,.173,.846,.912],[-.587,.638,.17,.792,.882],
  [-.321,.642,.241,.78,.841],[.102,.625,.265,.747,.82],
  [.779,.633,.264,.768,.821],[1.304,.621,.282,.769,.826],[1.478,.56,.342,.712,.785]
 ],[[-.947,.392,.336],[.252,.378,.336],[1.054,.382,.336]])
 canopy(g,body,carbon,.841,.593,-1.433,-.357,-1.256,-.415,1.338,.535,banner)
 box(g,body,0,1.012,.527,1.226,.456,1.781,.061)
 for(let i of sides){
  panel(g,logo,.62*i,1.019,.472,1.26,.282,i*pi/2)
  box(g,carbon,.661*i,1.047,-1.21,.111,.195,.081,.022)
  box(g,carbon,.538*i,1.295,.489,.036,.077,1.66)
 }
 for(let k=0;k<6;k++)box(g,steel,0,1.293,-.273+k*.29,1.11,.035,.046)
 box(g,0xef6416,.113,1.413,.565,.679,.218,1.118,.061)
 for(let z of [.25,.88])box(g,black,.113,1.414,z,.704,.226,.052)
 for(let i of sides)box(g,flat(0xffbc33),i*.423,1.454,-.668,.21,.119,.149,.039)
 cyl(g,rubber,-.086,.981,1.461,.316,.207,21).rotation.x=pi/2
 for(let k=0;k<19;k++){
  let a=k*tau/19
  box(g,0x343740,-.086+sin(a)*.311,.981+cos(a)*.311,1.461,.062,.051,.217).rotation.z=-a
 }
 cyl(g,steel,-.086,.981,1.569,.185,.019).rotation.x=pi/2
 ring(g,0x252631,-.086,.981,1.599,.142,.019)
 for(let x of [.332,.5])bar(g,steel,[x,.567,1.479],[x,1.364,1.479],.014)
 for(let k=0;k<6;k++)box(g,steel,.416,.59+k*.142,1.488,.194,.022,.025)
 tail(g,1.456,.536,1.226,number)
 box(g,carbon,0,.314,1.461,1.31,.108,.112)
 nose(g,-1.509,.657,1.159,0)
 box(g,black,0,.397,-1.526,1.28,.119,.168)
}
function specials(g,spec,m){
 const van=spec.name==='RELAY',compact=spec.name==='MINT'
 const color=pbr(spec.color,.22,.31),strip=pbr(spec.accent,.3,.15)
 const f=compact?-1.16:van?-1.37:-1.6,b=compact?1.16:1.43
 const a=compact?.688:van?.853:.946
 const z=compact?.72:van?.875:.923
 const H=van?.74:compact?.66:.64
 shell(g,color,[[f,.6,.2,.41,.51],[f+.09,.698,.147,H-.06,H],[-a,.74,.144,H,H+.04],[-a+.37,.704,.129,H-.04,H],[.16,.701,.126,H-.054,H],[z,.75,.138,H,H+.04],[b-.12,.71,.156,H-.02,H],[b,.639,.161,H-.097,H-.044]],[[-a,.337,.293],[z,.358,.311]])
 if(van){
  box(g,strip,0,.998,.18,1.42,.842,2.41,.145)
  box(g,color,0,1.411,.16,1.43,.124,2.45,.059)
  box(g,glass,0,1.069,-.998,1.215,.493,.161,.068).rotation.x=.18
  for(let i of sides){
   box(g,glass,.326*i,1.048,1.38,.543,.462,.049,.024)
   box(g,glass,.712*i,1.055,-.568,.038,.459,.655,.016)
   box(g,color,.715*i,.844,.542,.026,.156,1.66)
   panel(g,m.logo,.72*i,1.077,.57,1.31,.318,i*pi/2)
   box(g,carbon,.552*i,1.532,.224,.046,.105,1.76)
  }
  for(let j of [-1,1])box(g,alloy,0,1.614,.514*j+.2,1.24,.063,.061)
  box(g,color,0,1.75,.13,.86,.25,1.51,.099)
 }else{
  if(compact){
   canopy(g,strip,carbon,.625,.633,-.774,1.114,-.306,.859,1.241,.508,m.banner)
   box(g,strip,0,1.254,.864,1.19,.071,.22,.032)
   g.scale.x=.95
  }else{
   canopy(g,color,carbon,.606,.63,-.445,1.142,-.057,.54,1.012,.462,m.banner)
   for(let i of sides){
    box(g,strip,.19*i,.676,-.993,.22,.02,1.02)
    box(g,strip,.19*i,1.065,.237,.22,.018,.594)
    cyl(g,steel,.66*i,.138,.039,.066,.94,10).rotation.x=pi/2
   }
   box(g,carbon,0,.716,-.847,.484,.104,.48,.036)
   box(g,alloy,0,.715,-1.09,.394,.054,.02)
   wing(g,carbon,m.logo,1.293,.773,1.46,.174,.14)
  }
 }
 for(let i of sides){
  box(g,carbon,.728*i,.788,-.424,.167,.082,.106,.024)
  box(g,strip,.704*i,.373,0,.048,.085,compact?.593:1.093)
  panel(g,m.number,.726*i,.468,0,.32,.162,i*pi/2)
 }
 nose(g,f-.003,.389,1.238,1)
 tail(g,b,.445,1.27,compact?1:0)
 for(let end of [f,b])box(g,van?steel:carbon,0,.201,end,1.397,.149,.164,.057)
 muffler(g,b,.128,.43)
}
export function vehicle(spec){
 const special=names.indexOf(spec.name)<0
 const compact=spec.name==='MINT'
 const id=special?(spec.name==='MANGO'?3:1):names.indexOf(spec.name),cfg=configurations[id]
 const root=group(),car=group(root),g=group(car),wheels=[]
 g.userData.color=trims[id]
 const m={skin:film(id,spec),body:pbr(trims[id],.235,.294),number:plate('PR • '+spec.num,'#f6f2dc','#131520','Exo',2.36),
  banner:plate('POCKET   RACING','#101724','#f5f6f8','Exo',8.1),logo:plate(spec.name+'  /  '+spec.num,'#131921',palettes[id][2],'Exo',4.9)}
 cfg.axles.forEach((z,k)=>{
  for(let i of sides){
   const w=tyre(id,k>0,i)
   car.add(w);w.position.set(cfg.track*i,w.userData.radius,compact?z*.811:z);wheels.push(w)
  }
 })
 const narrow=id===0||id===4
 box(g,carbon,0,id===2?.541:id===5?.457:.21,0,narrow?.572:id===2?.93:1.058,id===2?.27:.162,narrow||compact?1.939:2.517,.053)
 gear(compact?group(g):g,id,m.body)
 if(compact)g.children.at(-1).scale.z=.811
 if(narrow)buggy(g,m,id===4)
 if(special)specials(g,spec,m)
 else if(id===1||id===3)coupe(g,m,id===3)
 if(id===2)pickup(g,m)
 if(id===5)truck(g,m)
 batch(g)
 const aerial=group(car,id===4?-.287:.283,[.55,.658,1.013,.635,.541,1.302][id],id===5?-.374:.586)
 if(special)aerial.position.set(.322,spec.name==='RELAY'?1.42:compact?1.196:.967,spec.name==='RELAY'?-.923:.487)
 const L=[1.225,.96,1.014,1.129,1.272,.796][id]
 cyl(aerial,black,0,.063,0,.036,.129,8)
 tube(aerial,rubber,[[0,.037,0],[.012,L*.42,.016],[.039,L,.135]],.009,12)
 cyl(aerial,red,.039,L,.135,.021,.08,8)
 batch(aerial)
 const shade=blob(root,0,0,id===2?3.6:3.03,4.31)
 const halo=group(car,0,.57,0)
 for(let s of sides)ring(halo,flat(0xff62df,{transparent:true,opacity:.81}),0,s*.23,0,1.51,.021,28).rotation.x=pi/2
 halo.visible=false
 const shield=sphere(car,new T.MeshPhongMaterial({color:0x25ecff,transparent:true,opacity:.22,depthWrite:false,specular:0xffffff}),0,.66,0,1.53,1.44,1.78)
 shield.visible=false
 const flame=group(car,0,id===2?.59:.31,narrow?1.171:1.481)
 for(let i of sides){
  cyl(flame,flat(0x0edbff),i*.404,0,.35,.068,.71,10,0).rotation.x=pi/2
  cyl(flame,flat(0xffffff),i*.404,0,.141,.072,.301,10,.2).rotation.x=pi/2
 }
 batch(flame);flame.visible=false
 return {root,car,shell:g,wheels,aerial,shade,shield,flame,halo}
}
