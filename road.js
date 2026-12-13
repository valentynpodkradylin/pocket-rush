import {surfaceShader,shadowVertex,surfaceUniforms} from './surfacing.js'
import * as T from 'three'
import {group,mesh,panel,box,flat,batch,label} from './model.js'
import {delta} from './courses.js'

const surfaces={keys:15,pit:16,train:14,lantern:3,express:3,skyway:3,marina:8,wheel:8,cove:11,toys:0,market:0,stock:12,parking:1,metro:1,yard:2,street:3,roof:3,garden:4,blocks:4,pantry:5,space:6,arcade:7,pier:8,cliff:9,beach:13,cafe:10,reef:11,cabinet:14}
const interiors={
 keys:[0x492647,0x401d3e,14],express:[0x344668,0x111729,11],cove:[0x15415e,0x136474,14],
 toys:[0x4b7db2,0x92b4cc,16],stock:[0x4d627b,0x343843,13],market:[0x9dbcd0,0xb9c6d0,14],
 pantry:[0xff9d99,0xffe1c2,13],space:[0x12194d,0x14153c,12],
 arcade:[0x34184a,0x201836,11],metro:[0x27506c,0x142440,10],parking:[0x41445c,0x34344e,9],
 reef:[0x00528a,0x008dce,12],cafe:[0x55acae,0xffdf9e,13]
}
export const indoors=key=>!!interiors[key]
export function makeFloor(ref){
 return new T.ShaderMaterial({
 side:T.DoubleSide,
 lights:true,uniforms:{...surfaceUniforms(),reflection:{value:ref},size:{value:new T.Vector2()},reflect:{value:1},fogCol:{value:new T.Color()},planeY:{value:0},time:{value:0},fogDensity:{value:.008},belt:{value:new T.Vector2(-1,-1)}},
 vertexShader:`
 ${shadowVertex}
 attribute float surface;attribute float span;varying float rail;
 varying vec3 world;varying vec2 grid;varying float kind;
 void main(){
  floorCoord(position);world=position;grid=uv;kind=surface;rail=span;
  gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);
 }`,
 fragmentShader:`
 varying vec3 world;varying vec2 grid;varying float kind;
 uniform sampler2D reflection;uniform vec2 size;uniform float reflect;uniform float planeY;uniform vec3 fogCol;
 uniform float time;uniform float fogDensity;uniform vec2 belt;varying float rail;
 ${surfaceShader}
 float grain(vec2 p){return fract(sin(dot(p,vec2(41.3,289.7)))*4375.585);}
 float bar(float v,float d){return 1.-smoothstep(0.,d,abs(v));}
 void main(){
  float s=grid.y,x=grid.x,l=abs(x),d=length(cameraPosition-world);
  vec2 uv=gl_FragCoord.xy/size;uv.y=1.-uv.y;
  float mir=.17;vec3 col=vec3(.2);
  vec2 q=world.xz/3.35;
  float c=mod(floor(q.x)+floor(q.y),2.);
  float line=1.-smoothstep(.478-d*.0002,.5,max(abs(fract(q.x)-.5),abs(fract(q.y)-.5)));
  float noise=grain(floor(world.xz*56.));
  if(kind>15.5){
   col=mix(vec3(.12,.014,.085),vec3(.49,.058,.13),c);
   col*=.88+.11*noise;
   col+=vec3(.61,.25,.04)*(1.-line);
   mir=.027;
  }else if(kind>14.5){
   float f=fract((s-440.)/3.),key=mod(floor((s-440.)/3.),7.);
   col=mix(vec3(.013,.008,.025),vec3(.95,.89,.73),smoothstep(.016,.055,f));
   if(x<.8&&f<.32&&key!=0.&&key!=3.)col=vec3(.02,.016,.03);
   col+=vec3(.22,.045,.18)*smoothstep(3.8,5.,abs(x));
   mir=.118;
  }else if(kind>13.5){
   float wood=sin(41.*x+sin(x*11.+s*.33)*1.5+sin(s*.68))*.045;
   col=vec3(.77,.407,.147)*(.93+wood+.09*noise);
   if(s<109.||(s>165.&&s<202.)){
    float rule=mod(s,1.5);
    if((rule<.054&&l>rail-(mod(s,7.5)<.06?1.25:.7))||l>rail-.12)col*=.22;
    col*=.96+.04*sin(x*8.);
   }else if(abs(fract(s/10.)-.5)<.003)col*=.43;
  }else if(kind>12.5){
   float dune=sin(s*2.2+x*.81+.67*sin(x*.65+s))*.04;
   col=vec3(.95,.658,.315)*(.83+dune+.23*noise);
   float rut=abs(abs(x-1.6*sin(s*.11))-1.07);
   col*=1.-.23*bar(rut,.36)*(.7+.3*sin(s*30.+abs(x)*8.));
   if(s>690.){
    float shore=x-2.-3.9*sin(s*.163)-max(0.,min(abs(s-783.),abs(s-1680.))-30.)*.62;
    float tide=shore+.22*sin(time*3.+s*.67)+.12*sin(s*3.7-time);
    float surf=sin(2.*tide+time*2.+sin(s*.73+time*.8));
    vec3 wet=mix(vec3(.17,.75,.73),vec3(.02,.46,.69),smoothstep(.3,6.,tide));
    col=mix(col,wet+.06*surf+.2*noise*noise,smoothstep(-.16,.44,tide));
    col+=bar(tide,.39)*.8+.48*bar(surf-.91,.11)*smoothstep(0.,1.,tide);
   }
   mir=.02;
  }else if(kind>11.5){
   col=vec3(.264,.29,.34)*(.76+.24*line);
   if(s>belt.x&&s<belt.y&&l<5.3&&l>.22){
    float dir=-sign(x),v=s*dir-time*6.3;
    vec3 color=x<0.?vec3(.08,1.,.62):vec3(1.,.19,.04);
    col=vec3(.038,.056,.084)*(.6+.46*step(.085,fract(v*1.5)));
    if(l>5.1||l<.42)col=color;
    if(fract((v+abs(l-2.75)*.64)/4.)<.21&&abs(l-2.75)<1.9)col=color*.85;
   }
  }else if(kind<.5||abs(kind-5.)<.1||abs(kind-10.)<.1||kind>10.5){
   col=mix(vec3(.58,.71,.805),vec3(.098,.37,.62),c);
   if(kind>4.5)col=mix(vec3(.96,.78,.48),vec3(.81,.236,.196),c);
   if(kind>9.5)col=mix(vec3(.99,.78,.51),vec3(.075,.51,.48),c);
   if(kind>10.5)col=mix(vec3(.019,.32,.415),vec3(.013,.22,.41),c)+.043*sin(world.z*4.+sin(world.x*3.))*vec3(.2,1.,1.);
   col*=.67+.33*line;
   mir=.23;
  }else if(abs(kind-4.)<.1||abs(kind-6.)<.1||abs(kind-8.)<.1){
   float plank=floor(s*1.38),u=fract(s*1.38);
   float fiber=sin(x*1.8+u*83.+sin(s*7.+x)*1.5);
   col=kind>7.5?vec3(.63,.35,.138):kind>5.5?vec3(.315,.108,.045):vec3(.55,.214,.067);
   col*=.81+.26*grain(vec2(plank,2.))+.06*fiber+.085*noise;
   col*=.58+.42*smoothstep(.0,.046,min(u,1.-u));
   if(abs(fract(x/5.+plank*.5)-.5)<.005)col*=.67;
   if(kind>5.5&&kind<6.5)col+=vec3(.032,.03,.12)*(1.+sin(s*.4));
  }else if(abs(kind-7.)<.1){
   vec2 line2=abs(fract(grid*.43)-.5);
   col=vec3(.054,.018,.095)+vec3(.18,.036,.24)*smoothstep(.456,.5,max(line2.x,line2.y));
   col+=vec3(.09,.01,.02)*(1.+sin(s*.55+x*.6))*.38;mir=.27;
  }else{
   col=kind<1.5?vec3(.245,.252,.29):kind<2.5?vec3(.163,.16,.183):kind<3.5?vec3(.044,.039,.098):vec3(.59,.414,.244);
   col*=.84+.22*noise+.06*sin(x*3.1);
   if(kind<1.5)col*=.82+.18*line;
   if(kind>2.5&&kind<3.5){
    col+=vec3(.092,.0,.085)*pow(max(0.,sin(s*.32+x*.36)),2.);mir=.29;
   }
   if(kind>1.5&&kind<3.5&&abs(x)<.077&&fract(s/6.)<.56)col=vec3(.89,.67,.21);
   if(kind>8.)mir=.035;
  }
  float lamp=pow(max(0.,1.-abs(sin(s*.375))),2.)*pow(max(0.,1.-abs(cos(x*.61))),3.);
  col=col*(.86+.14*sin(s*.397))+.17*lamp;
  float isRoad=(kind>1.5&&kind<3.5)?1.:0.;
  float isWood=((kind>13.5&&kind<14.5)||abs(kind-8.)<.1||abs(kind-4.)<.1)?1.:0.;
  col=surfaceLight(col,world,uv,mir,isRoad,isWood,0.,abs(kind-9.)<.1?1.:0.,0.,abs(kind-3.)<.1?.4:0.,time);
  col*=1.-.4*smoothstep(rail-.97,rail+.02,l);
  if(l>rail-.56&&l<rail-.42&&kind<12.5)col=kind>5.5?vec3(.135,.9,.94):vec3(1.,.64,.055);
  gl_FragColor=vec4(mix(col,fogCol,1.-exp(-fogDensity*fogDensity*d*d)),1.);
  #include <colorspace_fragment>
 }`})
}
// Each strip follows both horizontal bends and vertical gradients, including ramps.
function strip(track,g,mat,start,end,a,b,ya,yb,step=.84,kind=-1,rep=0){
 let vs=[],uv=[],idx=[],ids=[],widths=[]
 const n=Math.max(1,Math.ceil((end-start)/step))
 for(let i=0;i<=n;i++){
  let u=i/n,s=start+(end-start)*u
  for(let j=0;j<2;j++){
   const edge=j?b:a,l=typeof edge==='function'?edge(s):edge,p=track.at(s,l),dy=j?yb:ya
   const y=p.y+(typeof dy==='function'?dy(u,s,l):dy)
   widths.push(track.half(s))
   vs.push(p.x,y,p.z);ids.push(kind)
   if(kind>=0)uv.push(l,s)
   else if(rep)uv.push(s/rep,j)
   else uv.push(j,u)
  }
  if(i){let q=i*2;idx.push(q-2,q-1,q,q-1,q+1,q)}
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.BufferAttribute(new Float32Array(vs),3))
 geo.setAttribute('uv',new T.BufferAttribute(new Float32Array(uv),2))
 if(kind>=0){
  geo.setAttribute('surface',new T.BufferAttribute(new Float32Array(ids),1))
  geo.setAttribute('span',new T.BufferAttribute(new Float32Array(widths),1))
 }
 geo.setIndex(idx);geo.computeVertexNormals()
 return mesh(g,geo,mat)
}
const pi=Math.PI
function brickWall(){
 const m=label((c,w,h)=>{
  c.fillStyle='#d7aa8d';c.fillRect(0,0,w,h)
  for(let y=0;y<8;y++)for(let j=-1;j<4;j++){
   let x=j*128+64*(y%2)
   c.fillStyle=['#954a2e','#ac5f39','#a55338','#9b5134','#b76940'][(j+1+y*3)%5]
   c.fillRect(x+2,y*64+2,124,60);c.fillStyle='#67322c';c.fillRect(x+2,y*64+57,124,5)
   c.fillStyle='#dc8652';c.fillRect(x+2,y*64+3,124,3)
  }
 },512,512,true)
 m.map.wrapS=T.RepeatWrapping
 return m
}
function arrow(c,w,h,color,n=3){
 c.fillStyle=color
 for(let i=0;i<n;i++){
  let x=(i+.055)*w/n,y=.12*h,l=w/n*.89
  c.beginPath();c.moveTo(x,y);c.lineTo(x+l*.53,y);c.lineTo(x+l,h/2);c.lineTo(x+l*.53,h-y);c.lineTo(x,h-y);c.lineTo(x+l*.48,h/2);c.fill()
 }
}
function launchSurface(blue){
 return label((c,w,h)=>{
  const grad=c.createLinearGradient(0,h,0,0)
  grad.addColorStop(0,blue?'#042567':'#ba3107');grad.addColorStop(1,blue?'#017df7':'#ff8b08')
  c.fillStyle=grad;c.fillRect(0,0,w,h)
  c.fillStyle='#071b38'
  for(let y=0;y<h;y+=15)c.fillRect(0,y,w,2)
  for(let x of [5,w-26])c.fillRect(x,0,21,h)
  c.fillStyle=blue?'#a4ffff':'#ffee99'
  for(let x of [12,w-19])for(let y=3;y<h;y+=32)c.fillRect(x,y,7,22)
  c.translate(0,h);c.rotate(-pi/2)
  arrow(c,w,h,blue?'#84fbff':'#fff482',blue?3:4)
 },512,512)
}
function makeFork(t,g,fork){
 const [start,end,side]=fork,night=t.id===1
 const deck=(_,s)=>t.deck(s,side)+.024,lip=(_,s)=>deck(_,s)+.33
 const outer=s=>side*(t.half(s)+.29)
 const texture=label((c,w,h)=>{
  c.fillStyle=['#2377d8','#291967','#b47642'][t.id];c.fillRect(0,0,w,h)
  for(let j=0;j<8;j++){
   c.fillStyle=night?'#382897':'#0003';c.fillRect(j*64,0,4,h)
   if(!night)for(let y of [37,h-37]){c.fillStyle='#422c39';c.fillRect(j*64+28,y,6,6)}
  }
  c.fillStyle=night?'#ff6aca':'#ffed92'
  for(let y of [7,h-18])c.fillRect(0,y,w,11)
  c.translate(w*.4,h*.25);arrow(c,w*.24,h*.5,night?'#44eaff':'#ffffff99',1)
 },512,512)
 texture.map.wrapS=T.RepeatWrapping
 strip(t,g,texture,start,end,0,outer,deck,deck,.35,-1,7)
 const skin=flat([0x1c539b,0x221763,0x743f22][t.id]),line=flat(night?0xff50ab:0xffb41d)
 for(let edge of [0,outer])strip(t,g,skin,start,end,edge,edge,0,deck,.35)
 strip(t,g,line,start,end,0,0,deck,lip,.35)
 strip(t,g,line,start,end,-.13,.13,lip,lip,.35)
 for(let s=start;s<=end;s+=2.4){
  const p=t.at(s),h=t.deck(s,side)
  box(group(g,p.x,p.y,p.z,p.h),line,0,(h+.46)/2,0,.22,h+.46,.16)
 }
 for(let sign of [-1,1]){
  const color=sign===side?'#32ffee':'#ffbb33',l=sign*3.7
  const m=label((c,w,h)=>{
   c.fillStyle='#0d1c37';c.fillRect(0,0,w,h)
   c.translate(0,h);c.rotate(-pi/2);arrow(c,h,w,color,2)
  },256,256)
  strip(t,g,m,start-7,start-3.35,l-1.55,l+1.55,.045,.045,.4)
 }
}
export function makeRoad(world,track,material){
 material.uniforms.belt.value.set(...track.beltRange)
 const floor=group(world),bricks=brickWall(),booster=launchSurface(true),ramp=launchSurface(false)
 const night=track.id===1
 const sides=[-1,1]
 const turns=sides.map(sign=>label((c,w,h)=>{
  c.fillStyle='#0a162b';c.fillRect(0,0,w,h)
  if(sign<0){c.translate(w,0);c.scale(-1,1)}
  arrow(c,w,h,night?'#61ffff':'#ffdb28')
 },384,144))
 const roadGroup=group(world)
 for(const z of track.zones){
  const inside=interiors[z.type],wall=group(roadGroup),{s,end,type}=z
  const span=inside?type==='parking'?13:10.75:0
  const margin=type==='pier'||type==='cabinet'||type==='roof'||type==='blocks'?.35:type==='beach'?4.6:3.4
  const edgeAt=(v,sign)=>sign*(span||track.half(v)+margin)
  strip(track,floor,material,s,end,v=>edgeAt(v,-1),v=>edgeAt(v,1),0,0,.64,surfaces[type])
  let normal=flat(0x566374,{side:T.DoubleSide}),lid=flat(inside?inside[1]:0x607487,{side:T.DoubleSide})
  if(inside)strip(track,wall,lid,s,end,-span,span,inside[2],inside[2],1.9)
  for(let sign of sides){
   const edge=v=>edgeAt(v,sign)
   const skirting=type==='pier'?-.68:type==='cabinet'||type==='blocks'?-2.45:(u,v)=>-10-track.height(v)
   const fascia=type==='roof'?flat(0x151933):type==='beach'||type==='cliff'?flat(0xc48a56):type==='garden'?flat(0x388854):type==='cabinet'?flat(0x984829):normal
   strip(track,wall,fascia,s,end,edge,edge,skirting,.011,.64)
   if(inside){
    const side=flat(inside[0],{side:T.DoubleSide})
    strip(track,wall,side,s,end,edge,edge,-.11,inside[2]+.1,1.9)
    const facade=flat(night?0x534b80:0x457da0),trim=flat(night?0x79deff:0xffdf95)
    const outside=sign*(span+.083),height=inside[2]
    strip(track,wall,facade,s,end,outside,outside,0,height,1.9)
    strip(track,wall,trim,s,end,outside+sign*.04,outside+sign*.04,height-1,height-.71,1.9)
    for(let v=s+1;v<end-5;v+=6.8){
     const face=outside+sign*.11
     strip(track,wall,flat(night?0xcc91ee:0x96dfec),v,v+4.9,face,face,height-5.8,height-2.2,1.9)
     strip(track,wall,facade,v+2.28,v+2.52,face+sign*.05,face+sign*.05,height-5.8,height-2.2)
    }
   }
   if(type==='yard'){
    const top=sign===1?3.12:.72
    strip(track,wall,bricks,s,end,sign*6.05,sign*6.05,-.05,top,.8,-1,3.2)
    strip(track,wall,normal,s,end,sign*5.97,sign*6.55,top+.01,top+.01,.8)
   }
  }
  if(z.i){
   const p=track.at(s),g=group(wall,p.x,p.y,p.z,p.h),other=track.zones[z.i-1]
   const arch=!!inside||indoors(other.type)
   const bg=night?0x191d43:type==='garden'||type==='beach'||type==='pier'?0x087f87:0x13355e
   let trim=flat(night?0x39f6ff:0xffc127)
   if(arch){
    const roof=Math.max(inside?.[2]||0,interiors[other.type]?.[2]||0)
    box(g,bg,0,(roof+7)/2,0,21,roof-6.32,.35)
   }
   for(let sign of sides){
    if(arch)box(g,bg,sign*8.21,3.05,0,4.36,7.65,.38)
    box(g,bg,sign*6.05,3.24,0,.62,6.72,.84)
    box(g,trim,sign*6.03,3.12,.458,.2,6.32,.061)
    for(let i=0;i<5;i++)box(g,trim,sign*6.84,1+i*1.06,.273,.48,.25,.1).rotation.z=sign*.6
   }
   box(g,bg,0,7.09,0,13.28,1.87,.81)
   box(g,trim,0,6.14,0,12.46,.126,.89)
   const mat=label((c,w,h)=>{
    c.fillStyle='#0a1935';c.fillRect(0,0,w,h)
    c.fillStyle=night?'#6fffff':'#ffdf43';c.font='italic 900 98px Exo, Arial';c.textAlign='center'
    c.fillText(z.title.toUpperCase(),w/2,100,w*.94)
   },896,136)
   panel(g,mat,0,7.1,.43,10.88,1.65)
  }
  // Preserve double-sided roof and wall geometry when batching.
  batch(wall)
  wall.traverse(o=>{if(o.isMesh)o.material.side=T.DoubleSide})
 }
 const rails=group(roadGroup),N=Math.ceil(track.length/1.62)
 for(let i=0;i<N;i++){
  let s=i*track.length/N,t=(i+1)*track.length/N,type=track.zone(s).type
  const turn=delta(track.at(s+4).h-track.at(s-4).h)
  const sea=['pier','beach','cliff'].includes(type),shadow=night||type==='space'
  for(let sign of sides){
   const p=track.at(s,sign*(track.half(s)+.18)),q=track.at(t,sign*(track.half(t)+.18))
   p.y+=track.deck(s,sign);q.y+=track.deck(t,sign)
   const h=Math.atan2(q.x-p.x,p.z-q.z)
   const len=Math.hypot(q.x-p.x,q.z-p.z,q.y-p.y)
   let g=group(rails,(p.x+q.x)/2,(p.y+q.y)/2,(p.z+q.z)/2,h)
   g.rotation.order='YXZ';g.rotation.x=Math.atan2(q.y-p.y,Math.hypot(q.x-p.x,q.z-p.z))
   const primary=sea?0x1c949c:['stock','parking','blocks','metro'].includes(type)?0xffb213:0xec3429
   let rail=shadow?0x172342:sea?0x774028:(i%2?0xffffff:primary)
   const height=sea?.2:type==='market'||type==='cabinet'||type==='roof'?.15:.35
   if(type==='cabinet')rail=i%2?0xf5cd89:0xb46831
   if(type==='beach')rail=sign>0&&s>690?0x24a6bf:0xfbd884
   if(type==='blocks')rail=[0xff3844,0x098dff,0xffc702,0x20c372][i%4]
   box(g,rail,0,height*.5-.023,0,.36,height+.1,len+.061)
   if(shadow||sea){
    box(g,shadow?flat(night?(sign>0?0xf456e1:0x4cfbff):0x68aaff):0xeac18a,0,height+.12,0,.109,.084,len+.062)
    if(i%2===0)box(g,rail,0,.361,0,.19,.94,.181)
   }
   if(turn*sign<-.24&&i%4===0){
    const v=track.at(s,(track.half(s)+.5)*sign),post=group(rails,v.x,v.y+track.deck(s,sign),v.z,v.h+sign*.93)
    box(post,0x101c31,0,1.56,0,3.27,1.38,.119)
    panel(post,turns[sign>0?0:1],0,1.56,.072,3.19,1.32)
    box(post,0x14233d,0,.49,0,.2,1.3,.13)
   }
  }
 }
 batch(rails)
 const jumps=group(roadGroup)
 for(let r of track.ramps){
  const a=r.l-r.w/2,b=r.l+r.w/2,start=r.s,end=r.s+r.len
  const side=flat(0xdb4a10,{side:T.DoubleSide}),top=u=>r.y*u+.036
  strip(track,jumps,ramp,start,end,a,b,top,top,.41)
  for(let x of [a,b])strip(track,jumps,side,start,end,x,x,0,top,.41)
  const p=track.at(end,r.l)
  const g=group(jumps,p.x,p.y,p.z,p.h)
  box(g,0xc54511,0,r.y/2,0,r.w,r.y,.105)
  for(let y=.25;y<r.y;y+=.43)box(g,0x2d3848,0,y,-.057,r.w,.16,.024)
 }
 const padY=(_,s,l)=>.048+track.deck(s,l)
 for(let b of track.pads)strip(track,jumps,booster,b.s-1.55,b.s+1.55,b.l-1.66,b.l+1.66,padY,padY,.35)
 for(const fork of track.forks)makeFork(track,jumps,fork)
 batch(jumps)
 jumps.traverse(o=>{if(o.isMesh)o.material.side=T.DoubleSide})
 return floor
}
