import {surfaceShader,shadowVertex,shareLight} from './surfacing.js'
import * as T from 'three'
import {mesh,texture} from './model.js'
const palette={
 street:'#6d727a',concrete:'#cbbda7',grass:'#73a242',brick:'#bb7052',dirt:'#ca8954',gravel:'#dba976',
 water:'#259fba',tile:'#e2eddb',ice:'#9de0ef',marble:'#ecd6b7',carpet:'#a82128',teak:'#cc915e',
 wet:'#52494c',wood:'#cb955e',cosmos:'#28355b',moon:'#86899a',pitch:'#378542',rug:'#3978ad',keys:'#fff8e0',rail:'#906648'
}
const kinds=Object.keys(palette)
function atlas(t,mask){
 return texture(1536,1536,(c,w,h)=>{
  c.scale(w/240,h/240);c.translate(120,120)
  function ink(key){return mask?'rgb('+kinds.indexOf(key)*10+',0,0)':palette[key]}
  c.fillStyle=ink(t.main);c.fillRect(-120,-120,240,240)
  if(t.road){
   c.beginPath();c.lineCap='round';c.lineJoin='round'
   for(let i=0;i<t.path.length;i+=4){const p=t.path[i];c.lineTo(p.x,p.z)}
   c.closePath()
   if(!mask){
    c.lineWidth=2*t.radius+.69;c.strokeStyle=t.theme==='gallery'?'#f7bc43':'#86765c';c.stroke()
   }
   c.lineWidth=2*t.radius;c.strokeStyle=ink(t.road);c.stroke()
  }
  for(const p of t.patches){
   c.fillStyle=ink(p.surface);c.fillRect(p.x-p.w/2,p.z-p.d/2,p.w,p.d)
  }
  if(mask)return
  for(let o of t.objects){
   c.save()
   c.translate(o.x,o.z)
   if(['kitchen','mine','tunnel','van','skeleton'].includes(o.kind)){
    c.fillStyle='#18243b38';c.fillRect(-o.w/2,-o.d/2,o.w,o.d)
   }else{
    const wide=['tree','palm','umbrella'].includes(o.kind)?11:o.w
    c.fillStyle='#16163511'
    c.beginPath();c.moveTo(-wide/2,o.d/2);c.lineTo(-wide/2-o.h*.34,o.d/2-o.h*.31)
    c.lineTo(-wide/2-o.h*.34,-o.d/2-o.h*.31);c.lineTo(wide/2-o.h*.34,-o.d/2-o.h*.31);c.lineTo(wide/2,-o.d/2);c.lineTo(wide/2,o.d/2);c.fill()
    c.scale(wide+2,o.d+2)
    const shade=c.createRadialGradient(0,0,0,0,0,.78)
    shade.addColorStop(0,'#151729a6');shade.addColorStop(.63,'#0c14275a');shade.addColorStop(1,'#23142400')
    c.fillStyle=shade;c.fillRect(-1,-1,2,2)
   }
   c.restore()
  }
  if(t.theme==='suburb'){
   c.fillStyle='#f8edcb'
   for(let i=0;i<17;i++)c.fillRect(-54.19,-93+i*11,.38,5)
   for(let z of [-61,25,58]){
    c.fillStyle='#35343b';c.fillRect(-65,z,3,3.7)
    c.fillStyle='#8b8c90';for(let i=0;i<7;i++)c.fillRect(-65,z+i*.53,3,.17)
   }
  }
  if(t.theme==='play'){
   for(let i=0;i<13;i++){
    c.fillStyle='#181830';c.fillRect(-85,-49.5+3*i,18,.31)
    if(![2,6].includes(i%7))c.fillRect(-85,-49.5+3*i-.74,9,1.53)
   }
   c.strokeStyle='white';c.lineWidth=.45;c.strokeRect(-41,-40,52,40)
   c.beginPath();c.arc(-15,-20,7,0,6.29);c.stroke()
   c.fillStyle='#fffcde';c.fillRect(-15,-40,.4,40)
  }
  for(let p of t.patches.filter(p=>p.surface==='rail')){
   for(let i=0;i<p.w;i+=2.2){c.fillStyle='#634127';c.fillRect(p.x-p.w/2+i,p.z-p.d/2,1,p.d)}
   for(let sign of [-1,1]){c.fillStyle='#bcbfbe';c.fillRect(p.x-p.w/2,p.z+sign*1.57,p.w,.41)}
  }
 })
}
export function paving(world,t,asphalt){
 const map=atlas(t,false),mask=atlas(t,true)
 map.flipY=false;mask.flipY=false;mask.colorSpace=''
 const {reflect,reflection,size,planeY,time,fogCol,fogDensity}=asphalt.uniforms
 const material=new T.ShaderMaterial({
  lights:true,uniforms:{...shareLight(asphalt.uniforms),map:{value:map},mask:{value:mask},reflect,reflection,size,planeY,time,fogCol,fogDensity,
    storm:{value:+t.storm}},
  vertexShader:`
   ${shadowVertex}
   varying vec3 pos;
   void main(){floorCoord(position);pos=position;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}
  `,
  fragmentShader:`
   varying vec3 pos;
   uniform sampler2D map,mask,reflection;
   uniform float reflect,planeY,time,fogDensity,storm;
   uniform vec2 size;uniform vec3 fogCol;
   ${surfaceShader}
   float hash(vec2 p){return fract(sin(dot(p,vec2(41.13,45.82)))*43758.5453);}
   float edge(float value){return abs(fract(value)-.5);}
   float grid(vec2 p,float w){return 1.-smoothstep(.5-w,.5,max(edge(p.x),edge(p.y)));}
   void main(){
    vec2 p=pos.xz,uv=p/240.+.5;
    vec3 col=texture2D(map,uv).rgb;
    float m=floor(texture2D(mask,uv).r*25.5+.5);
    float d=length(cameraPosition-pos);
    float grain=hash(floor(p*24.))-.5;
    float fleck=hash(floor(p*6.))-.5;
    float variation=.85+.11*sin(p.x*.68+cos(p.y*.37))+.045*fleck+.13*grain;
    float gloss=0.;
    if(m==0.||m==1.){
     col*=1.+grain*.13+fleck*.055;
     if(m==1.)col*=.73+.27*grid(p/5.,.032);
    }else if(m==2.){
     col*=variation+.46*fleck+.28*grain+.15*step(.5,fract(p.x/8.));
    }else if(m==3.){
     vec2 b=p/vec2(2.4,1.1);b.x+=mod(floor(b.y),2.)*.5;
     col*=.58+.42*grid(b,.062)+grain*.16+hash(floor(b))*.14;
    }else if(m==4.||m==5.||m==15.){
     col*=variation+fleck*.33+grain*.23+.098*sin(p.x*3.+1.6*sin(p.y*.32));
    }else if(m==6.){
     float wave=sin(3.1*p.x+p.y+sin(p.y*5.+time*2.)+time*2.);
     col+=vec3(.27,.53,.61)*smoothstep(1.41,2.,wave+cos(p.y*4.-time));
     gloss=.24;
    }else if(m==7.||m==8.||m==9.||m==14.){
     vec2 b=p/3.;
     float tile=mod(floor(b.x)+floor(b.y),2.);
     col*=.67+.33*grid(b,.025);
     if(m==7.)col*=mix(vec3(.29,.68,.81),vec3(1.),tile);
     if(m==9.)col*=.82+.14*tile+.086*sin(p.y*4.+2.*sin(p.x*1.3));
     if(m==14.)col+=vec3(.02,.21,.4)*(1.-grid(b,.021));
     gloss=m==8.?.38:.245;
    }else if(m==11.||m==12.||m==13.){
     vec2 b=p/vec2(1.13,9.);b.y+=.5*mod(floor(b.x),2.);
     col*=.94+.06*grain+.18*hash(floor(b))+.055*sin(p.x*49.+sin(p.y*2.));
     col*=.57+.43*grid(b,.033);
     gloss=m==12.?.52:.17;
     if(m==12.)col+=.02*sin(p.x*8.+time*4.+p.y);
    }else col*=variation+grain*.24;
    vec2 screen=gl_FragCoord.xy/size;screen.y=1.-screen.y;
    col=surfaceLight(col,pos,screen,gloss,m==0.?1.:0.,m>=11.&&m<=13.?1.:0.,m==2.?1.:0.,m==4.||m==5.||m==15.?1.:0.,m==6.?1.:0.,storm,time);
    gl_FragColor=vec4(mix(col,fogCol,1.-exp(-fogDensity*fogDensity*d*d)),1.);
    #include <colorspace_fragment>
   }`
 })
 const geometry=new T.PlaneGeometry(226,200,226,200)
 geometry.rotateX(-Math.PI/2)
 const v=geometry.attributes.position
 for(let i=0;i<v.count;i++)v.setY(i,t.terrain(v.getX(i),v.getZ(i)))
 geometry.computeVertexNormals()
 return mesh(world,geometry,material)
}
