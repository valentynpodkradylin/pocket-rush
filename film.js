import * as T from 'three'

// Linear scene colour and depth share a framebuffer. The bloom pyramid is
// independent of the HUD so the instruments remain sharp at every scale.
const vertexShader=`
 varying vec2 coord;
 void main(){
  coord=position.xy*.5+.5;
  gl_Position=vec4(position.xy,0.,1.);
 }`
const bloom=`
 varying vec2 coord;
 uniform sampler2D source;
 uniform vec2 pixel;
 uniform float extract;
 vec3 sampleLight(vec2 o){
  vec3 rgb=min(texture2D(source,coord+o*pixel).rgb,vec3(16.));
  float hi=max(rgb.r,max(rgb.g,rgb.b));
  return rgb*mix(1.,smoothstep(.72,2.4,hi),extract);
 }
 void main(){
  vec3 blur=sampleLight(vec2(0.))*4.;
  blur+=sampleLight(vec2(1,1))+sampleLight(vec2(-1,-1))+sampleLight(vec2(-1,1))+sampleLight(vec2(1,-1));
  blur+=2.*(sampleLight(vec2(-1,0))+sampleLight(vec2(1,0))+sampleLight(vec2(0,-1))+sampleLight(vec2(0,1)));
  gl_FragColor=vec4(blur/16.,1.);
 }`
const finalPass=`
 varying vec2 coord;
 uniform sampler2D source,nearBloom,farBloom,depthMap;
 uniform vec2 pixel,frustum,planes;
 uniform vec3 sun;
 uniform float dark,run,focus,clockTime,ao,exposure,aa;
 float eyeZ(vec2 u){
  float d=textureLod(depthMap,u,0.).r;
  return planes.x*planes.y/(planes.y-d*(planes.y-planes.x));
 }
 vec3 pointAt(vec2 uv){
  return vec3((uv*2.-1.)*frustum,-1.)*eyeZ(uv);
 }
 float noise(vec2 p){return fract(52.982*fract(dot(p,vec2(.06711,.005837))));}
 // Hemisphere obscurance in view space. Ignore long depth edges (sky and
 // distant architecture) and keep the sampling radius constant in metres.
 float shade(vec2 u){
  vec3 p=pointAt(u);
  vec3 n=normalize(cross(dFdx(p),dFdy(p)));
  if(p.z< -86.||ao<.5)return 1.;
  vec2 r=min(vec2(.093),.88/(-p.z*frustum));
  float a=noise(gl_FragCoord.xy)*6.283;
  vec2 v=vec2(cos(a),sin(a));
  float cover=0.;
  for(int i=0;i<12;i++){
   vec2 offset=v*r*((float(i)+.58)/12.);
   vec3 delta=pointAt(u+offset)-p;
   float len2=dot(delta,delta);
   cover+=max(dot(n,delta)*inversesqrt(len2+.0003)-.12,0.)/(1.+len2*1.85);
   v=mat2(-.73737,.67549,-.67549,-.73737)*v;
  }
  return 1.-min(.53,cover*.199)*(1.-smoothstep(38.,86.,-p.z));
 }
 vec3 filmic(vec3 rgb){
  // Soft shoulder with hue-preserving highlight compression.
  vec3 a=max(vec3(0.),rgb-.004);
  vec3 f=(a*(2.18*a+.115))/(a*(2.12*a+.79)+.167);
  return mix(f,vec3(dot(f,vec3(.22,.69,.09))),.075*smoothstep(.64,1.24,max(f.r,max(f.g,f.b))));
 }
 void main(){
  vec2 uv=coord,v=uv-.5;
  float amount=shade(uv);
  vec3 col=texture2D(source,uv).rgb;
  if(aa>.5){
   vec3 a=texture2D(source,uv+vec2(pixel.x,0.)).rgb;
   vec3 b=texture2D(source,uv-vec2(pixel.x,0.)).rgb;
   vec3 c=texture2D(source,uv+vec2(0.,pixel.y)).rgb;
   vec3 d=texture2D(source,uv-vec2(0.,pixel.y)).rgb;
   vec3 l=vec3(.23,.62,.15);
   float edge=abs(dot(col-(a+b+c+d)*.25,l));
   vec2 dir=vec2(dot(c-d,l),dot(b-a,l));
   dir=dir/(length(dir)+.001)*pixel*.64;
   vec3 filtered=(texture2D(source,uv+dir).rgb+texture2D(source,uv-dir).rgb)*.5;
   col=mix(col,filtered,smoothstep(.04,.19,edge)*.76);
  }
  if(focus>.1){
   float z=eyeZ(uv);
   float coc=smoothstep(1.1,focus*2.,abs(z-focus));
   if(coc>.01){
    float weight=1.;
    vec2 disk=vec2(coc*.0071,0.);
    for(int i=1;i<=22;i++){
     vec2 d=uv+disk*sqrt(float(i)/22.)*vec2(frustum.y/frustum.x,1.);
     float b=smoothstep(.86,2.25,abs(eyeZ(d)-focus));
     col+=textureLod(source,d,0.).rgb*b;
     weight+=b;
     disk=mat2(-.73737,.67549,-.67549,-.73737)*disk;
    }
    col/=weight;
    amount=mix(amount,1.,coc);
   }
  }
  float strength=run*smoothstep(.14,.59,length(v));
  if(strength>.001){
   vec2 offset=v*strength*.009;
   for(int i=1;i<=4;i++)col+=textureLod(source,uv-offset*float(i),0.).rgb;
   col*=.2;
  }
  vec3 light=texture2D(nearBloom,uv).rgb*.068+texture2D(farBloom,uv).rgb*.16;
  col=col*amount+light*(1.+dark*.56);
  if(sun.z>0.&&texture2D(depthMap,sun.xy).r>.999985){
   vec2 point=sun.xy-.5;
   vec2 ratio=vec2(frustum.x/frustum.y,1.);
   vec2 line=(uv-sun.xy)*ratio;
   float scatter=0.;
   for(int j=0;j<12;j++){
    vec2 uvSun=mix(uv,sun.xy,(float(j)+noise(gl_FragCoord.xy))*.075);
    scatter+=step(.99998,textureLod(depthMap,uvSun,0.).r);
   }
   col+=vec3(1.,.67,.38)*.012*scatter/(1.+dot(line,line)*7.);
   float corona=.027/(.031+dot(line,line)*6.);
   float ghost=1.-smoothstep(.0,.052,length((v+.69*point)*ratio));
   float iris=1.-smoothstep(.0,.005,abs(length((v+.27*point)*ratio)-.071));
   col+=sun.z*(vec3(.96,.55,.25)*corona+vec3(.05,.14,.12)*ghost+vec3(.066,.036,.011)*iris);
  }
  // Subtle channel split between the warm key and the cool shadows.
  float luma=dot(col,vec3(.216,.715,.069));
  col*=mix(vec3(.91,.974,1.06),vec3(1.05,1.,.95),smoothstep(.006,.62,luma));
  col=filmic(col*exposure);
  col*=1.-.215*smoothstep(.11,.52,dot(v,v));
  gl_FragColor=vec4(col,1.);
  #include <colorspace_fragment>
  gl_FragColor.rgb+=(noise(gl_FragCoord.xy+fract(clockTime)*100.)-.5)/320.;
 }`
const value=v=>({value:v})
const material=(fragmentShader,uniforms)=>new T.ShaderMaterial({fragmentShader,vertexShader,uniforms,depthTest:false,depthWrite:false})
export class Film{
 constructor(r){
  const type=r.extensions.has('EXT_color_buffer_float')?T.HalfFloatType:T.UnsignedByteType
  this.target=new T.WebGLRenderTarget(2,2,{type,depthTexture:new T.DepthTexture(2,2,T.UnsignedIntType)})
  this.blur=[0,1,2].map(()=>new T.WebGLRenderTarget(2,2,{type,depthBuffer:false}))
  const geom=new T.BufferGeometry()
  geom.setAttribute('position',new T.Float32BufferAttribute([-1,-1,0,3,-1,0,-1,3,0],3))
  this.cam=new T.OrthographicCamera(-1,1,1,-1,0,1)
  this.blurPass=material(bloom,{source:value(null),extract:value(1),pixel:value(new T.Vector2())})
  this.pass=material(finalPass,{
   source:value(this.target.texture),depthMap:value(this.target.depthTexture),
   nearBloom:value(this.blur[0].texture),farBloom:value(this.blur[2].texture),
   pixel:value(new T.Vector2()),frustum:value(new T.Vector2()),planes:value(new T.Vector2()),
   sun:value(new T.Vector3()),run:value(0),dark:value(0),aa:value(0),exposure:value(1),focus:value(0),clockTime:value(0),ao:value(1)
  })
  this.quad=new T.Mesh(geom,this.pass);this.quad.frustumCulled=false
  this.maxSamples=Math.min(4,r.capabilities.maxSamples)
 }
 render(view,night,level,speed,sun,calm){
  const {r,scene,camera:cam,track}=view,w=r.domElement.width,h=r.domElement.height
  if(level===2){r.render(scene,cam);return}
  const main=this.target,samples=level===1?this.maxSamples:0
  if(main.samples!==samples){main.dispose();main.samples=samples}
  main.setSize(w,h)
  r.setRenderTarget(main);r.render(scene,cam)
  let prev=main
  this.quad.material=this.blurPass
  for(const [i,out] of this.blur.entries()){
   const k=[3,6,14][i],u=this.blurPass.uniforms
   out.setSize(Math.max(2,Math.ceil(w/k)),Math.max(2,Math.ceil(h/k)))
   u.source.value=prev.texture
   u.extract.value=+(i===0)
   u.pixel.value.set(1.2/prev.width,1.2/prev.height)
   r.setRenderTarget(out);r.render(this.quad,this.cam)
   prev=out
  }
  const u=this.pass.uniforms,t=Math.tan(cam.fov*Math.PI/360)
  u.pixel.value.set(1/w,1/h)
  u.frustum.value.set(t*cam.aspect,t);u.planes.value.set(cam.near,cam.far)
  u.dark.value=+night;u.focus.value=view.photo?.blur?view.photo.focus:0
  u.clockTime.value=view.clock;u.ao.value=+(level!==4)
  u.run.value=calm||view.photo?0:Math.min(1.6,Math.max(0,(speed-17)/14))
  u.aa.value=+(samples===0)
  u.exposure.value=night?1.08:.87
  u.sun.value.copy(sun).multiplyScalar(230).add(cam.position).project(cam)
  const spot=u.sun.value
  spot.set(.5+.5*spot.x,.5+.5*spot.y,0)
  if(!night&&!calm&&!track.inside&&spot.x>0&&spot.x<1&&spot.y>0&&spot.y<1)spot.z=1
  this.quad.material=this.pass
  r.setRenderTarget(null);r.render(this.quad,this.cam)
 }
}
