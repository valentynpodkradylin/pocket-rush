import {daylight,sunVector,evening} from './daylight.js'
import * as T from 'three'
import {group,box,cyl,sphere,mesh,flat,label,batch} from './model.js'
const pi=Math.PI,glow=c=>flat(c),tau=pi*2
// Keep the sky at infinity, while the silhouettes and buildings move in parallax.
function atmosphere(world,night,t){
 const dome=new T.ShaderMaterial({
  side:T.BackSide,depthWrite:false,
  uniforms:{night:{value:+!!night},sun:{value:sunVector(t)},hdr:{value:daylight(t)},evening:{value:+evening(t)},storm:{value:+!!t.storm}},
  vertexShader:`
   varying vec3 ray;
   void main(){
    ray=position;
    vec4 clip=projectionMatrix*vec4(mat3(viewMatrix)*position,1.);
    gl_Position=clip.xyww;
   }`,
  fragmentShader:`
   varying vec3 ray;uniform float night,storm,evening;uniform vec3 sun;uniform sampler2D hdr;
   float hash(vec2 p){return fract(sin(dot(p,vec2(43.1,77.17)))*43758.5453);}
   float noise(vec2 p){
    vec2 q=floor(p),a=fract(p);a=a*a*(3.-2.*a);
    return mix(mix(hash(q),hash(q+vec2(1,0)),a.x),mix(hash(q+vec2(0,1)),hash(q+1.),a.x),a.y);
   }
   void main(){
    vec3 n=normalize(ray);
    float h=clamp(n.y,0.,1.);

    float alignment=max(0.,dot(sun,n));
    vec3 sky=mix(vec3(.84,.934,1.),vec3(.047,.354,.93),smoothstep(-.02,.63,h));
    if(night>.5){
     sky=mix(vec3(.265,.075,.248),vec3(.008,.006,.058),smoothstep(-.06,.45,h));
     vec2 uv=(n.xz/(.38+h))*163.;
     sky+=step(.995,hash(floor(uv)))*(1.-smoothstep(.02,.24,length(fract(uv)-.5)))*smoothstep(.04,.33,h);
    }else{
     float yaw=atan(n.z,n.x)-atan(sun.z,sun.x)+.627;
     vec2 uv=vec2(fract(yaw*.159155+.5),.5+asin(min(.999,h))*.31831);
     vec3 clouds=texture2D(hdr,uv).rgb;
     float twilight=1.-smoothstep(.28,.62,sun.y);
     vec3 warm=mix(vec3(1.72,1.02,.7),vec3(1.18,.54,.36),twilight);
     vec3 zenith=vec3(.47,1.09,1.61)*clouds;
     sky=mix(warm,zenith,smoothstep(-.07,.26,h));
     if(evening>.5){
      vec3 amberClouds=texture2D(hdr,vec2(uv.x,.503+asin(min(.999,h))*.291)).rgb;
      sky=amberClouds*vec3(.72,.67,.79);
      sky=mix(sky,vec3(.88,.64,.52),.25*(1.-smoothstep(0.,.17,h)));
     }
     sky+=vec3(1.,.64,.29)*pow(alignment,12.)*.67;
    }
    if(storm>.5){
     vec2 uv=vec2(.5+atan(n.z,n.x)*.159155,.558+asin(min(.999,h))*.31831);
     float density=texture2D(hdr,uv).r;
     sky=mix(vec3(.005,.012,.036),vec3(.21,.24,.32),smoothstep(.13,.66,density));
     sky+=vec3(.42,.09,.053)*pow(1.-h,9.);
    }
    sky+=(1.-storm)*(night>.5?vec3(.27,.48,.84):vec3(1.,.8,.51))*(10.*smoothstep(.99955,.9998,alignment)+1.4*pow(alignment,525.));
    gl_FragColor=vec4(sky,1.);
    #include <colorspace_fragment>
   }`})
 const sky=mesh(world,new T.SphereGeometry(1,32,16),dome)
 sky.frustumCulled=false;sky.renderOrder=5
}
function ocean(world,time,storm){
 const m=new T.ShaderMaterial({
  uniforms:{time,night:{value:+!!storm}},vertexShader:`
   varying vec3 p;
   void main(){
    p=(modelMatrix*vec4(position,1.)).xyz;
    gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
   }`,
  fragmentShader:`
   varying vec3 p;uniform float time,night;
   void main(){
    float a=sin(p.x*.28+p.z*1.5+sin(p.x*.31-time)+time*1.6);
    float b=sin(p.x*.84-p.z*3.9+time*1.32+sin(.65*p.z+p.x));
    float d=length(cameraPosition-p);
    vec3 col=mix(vec3(.015,.65,.707),vec3(.015,.24,.555),smoothstep(6.,72.,d));
    col+=vec3(.05,.38,.41)*(.15*a+.11*b+1.9*smoothstep(1.78,1.98,a+b))*(1.-smoothstep(32.,130.,d));
    gl_FragColor=vec4(mix(col,vec3(.6,.84,.91),smoothstep(95.,297.,d))*(1.-night*.88),1.);
    #include <colorspace_fragment>
   }`})
 mesh(world,new T.PlaneGeometry(950,950),m,0,-4.7,0).rotation.x=-pi/2
}
function facade(seed){
 return label((c,w,h)=>{
  c.fillStyle=['#0b1130','#191538','#191a4b','#171a34'][seed];c.fillRect(0,0,w,h)
  for(let j=0;j<24;j++)for(let k=0;k<9;k++){
   const v=Math.sin(41.72*k+38.3*j+seed*5.86)
   c.fillStyle=v>.47?(v>.85?'#ffe7b4':['#7bbfff','#ff84c4','#71e3ff','#fed88a'][seed]):'#26305b'
   c.fillRect(k*28+7,6+j*21,19,12)
  }
 },256,512)
}
function city(g,rnd){
 const glass=[0,1,2,3].map(facade),lit=[0x72e5ff,0xff43c2,0xffb735]
 for(let i=0;i<124;i++){
  const k=group(g,0,0,0,i*tau/62+(i>61?.047:0))
  const r=(i<62?146:193)+rnd()*14,w=9+rnd()*10,h=(i<62?24:48)+rnd()**2*63
  box(k,glass[i%4],0,h/2-9,-r,w,h,w)
  box(k,0x111330,0,h-8,-r,w*.69,2.25,w*.7)
  box(k,glow(lit[i%3]),0,h-9,-r,w+.27,.41,w+.21)
  if(i%4===0){
   cyl(k,0x26305b,0,h-2,-r,.29,12,6)
   box(k,glow(0xff4848),0,h+4,-r,.85,.87,.87)
  }
 }
 for(let [x,z,h] of [[-20,-35,48],[8,-40,26],[74,52,57],[-63,23,30],[70,-48,43],[4,73,25]]){
  box(g,glass[Math.floor(rnd()*4)],x,h/2-9,z,11,h,12)
  box(g,glow(0x4feafa),x,h-9,z,11.25,.43,12.2)
 }
}
function bridge(g){
 const k=group(g,0,0,-124),red=0xe85735
 box(k,0xb5d1d8,0,15,0,295,2.8,7)
 for(let i of [-1,1]){
  box(k,red,0,14.7,i*3.48,295,1.5,.3)
  for(let x of [-55,55]){
   box(k,red,x,22,i*3.3,3.15,56,2.2)
   box(k,0xaaa5a0,x,-3,i*3.3,5.8,7,5.5)
   for(let y of [25,36,47])box(k,red,x,y,0,3,2,7)
  }
 }
 const roof=x=>Math.abs(x)>55?49-(Math.abs(x)-55)*.4:22+27*(x/55)**2
 for(let x=-130;x<130;x+=5){
  const a=roof(x),b=roof(x+5)
  for(let i of [-1,1]){
   box(k,red,x,(a+16)/2,i*3.28,.23,a-16,.23)
   box(k,red,x+2.5,(a+b)*.5,i*3.28,Math.hypot(5,b-a)+.2,.63,.65).rotation.z=Math.atan((b-a)/5)
  }
 }
}
function islands(g,rnd){
 bridge(g)
 for(let i=0;i<22;i++){
  const k=group(g,0,0,0,tau*i/22)
  const r=153+47*rnd(),h=8+37*rnd(),w=14+rnd()*16
  cyl(k,0xfcd18b,0,-4,-r,w+3,3.4,11,.97)
  cyl(k,0x297868,0,h*.5-4,-r,w,h,10,.38)
  cyl(k,0x65b446,0,h-4,-r,w*.44,h*.25,10,.57)
  if(i%2){
   for(let n=-2;n<=2;n++){
    const f=group(k,n*5.1,-2.5,-r+w*.84)
    const a=4+6*rnd()
    box(f,n%2?0xfcdeb5:0xf7faff,0,a/2,0,4.8,a,5)
    box(f,n%2?0xed5226:0x038ca7,0,a,0,5,.85,5.25)
    for(let j=-1;j<=1;j++)box(f,0x214e6c,j*1.26,a-1.4,2.56,.81,1.33,.1)
   }
  }
 }
 for(let i=0;i<16;i++){
  const k=group(g,0,0,0,i*tau/16),b=group(k,i%3,-4.46,-116-rnd()*24,.59+1.2*rnd())
  box(b,0xf7feff,0,.81,0,10,1.9,3.33,.56)
  box(b,0xed5338,0,.77,0,10.07,.38,3.39)
  cyl(b,0x433344,0,8,0,.097,14,6)
  for(let j of [-1,1]){
   const tri=cyl(b,j===1?0xff8833:0xfefeff,j*1.45,7,0,3.3,j===1?13:9,3,.01)
   tri.rotation.z=j*.18;tri.scale.z=.19
  }
 }
}
export function horizon(world,t,time){
 const night=t.id===1||t.night,sea=t.id===2||t.ship,g=group(world)
 let seed=5832
 const rnd=()=>((seed=seed*16807%2147483647)/2147483647)
 atmosphere(world,night,t)
 if(sea){ocean(world,time,t.storm);if(!t.ship)islands(g,rnd)}
 else{
  box(g,glow(night?0x191932:0x64a660),0,-9.5,0,680,1,680)
  if(t.open){
   for(let i=0;i<42;i++){
    const b=group(g,0,0,0,tau*i/42)
    const z=-152-rnd()*22
    if(t.theme==='west'){
     const h=22+rnd()*46
     cyl(b,0xbc603d,0,h*.5-12,z,28,h,8,.54)
     cyl(b,0xef9e56,0,h-12,z,15,3,8,1.02)
    }else if(!t.inside||t.theme==='glass'){
     sphere(b,0x598c70,0,-8,z-32,41,rnd()*40+23,39)
     for(let j=-1;j<2;j++){
      const x=j*8,h=8+10*rnd()
      cyl(b,0x69503f,x,2,z+13,1.22,h*1.48,7,.6)
      for(let m=0;m<6;m++){
       const az=2.4*m
       sphere(b,[0x315633,0x578244,0x4a7336,0x2d572c,0x406f35,0x628348][m],x+Math.cos(az)*4,h+Math.sin(m*5)*3,z+11+Math.sin(az)*4,5+rnd()*3,4+rnd()*4,5)
      }
     }
    }
   }
  }else if(night)city(g,rnd)
  else for(let i=0;i<56;i++){
   const k=group(g,0,0,0,i*tau/56),h=12+25*rnd(),r=146+12*rnd()
   sphere(k,0x548f89,0,-10,-r-39,36,30+44*rnd(),26)
   box(k,i%2?0xa65137:0xbb6e52,0,h/2-9,-r,17,h,13)
   box(k,0x713d35,0,h-9,-r,18,1,14)
   for(let j=0;j<4;j++)for(let n=0;n<3;n++)
    box(k,n===0?0x36628b:0x5584af,(j-1.5)*3.47,h-12-n*3.8,-r+6.6,2.38,2.42,.08)
   for(let j=0;j<3;j++){
    let x=j*5-6
    cyl(k,0x865434,x,-4,-r+14,.72,12,7)
    sphere(k,0x53964a,x,4,-r+14,4,6,4)
   }
  }
 }
 batch(g)
}
