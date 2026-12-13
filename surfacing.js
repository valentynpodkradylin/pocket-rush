import * as T from 'three'
import {scan} from './daylight.js'

// Both the free-roam terrain and the banked circuit strips use the same
// moving light, shadow map, ground reflections and headlight projection.
export function surfaceUniforms(){
 const u=T.UniformsUtils.clone(T.UniformsLib.lights)
 for(const [k,v] of Object.entries({
  grainMap:scan('worn_asphalt_diff'),stoneN:scan('worn_asphalt_nor_gl'),
  lawn:scan('sparse_grass_diff'),board:scan('wooden_floor_02_diff'),boardN:scan('wooden_floor_02_nor_gl'),
  sunDir:new T.Vector3(),dayTone:2,driver:new T.Vector4(),lampPower:0,rich:1,lightning:0
 }))u[k]={value:v}
 return u
}
export function shareLight(src){
 const u=surfaceUniforms()
 for(const k of Object.keys(u))if(!(k in T.UniformsLib.lights))u[k]=src[k]
 return u
}
export const shadowVertex=`
 #if defined(USE_SHADOWMAP) && NUM_DIR_LIGHT_SHADOWS > 0
 uniform mat4 directionalShadowMatrix[NUM_DIR_LIGHT_SHADOWS];
 varying vec4 vDirectionalShadowCoord[NUM_DIR_LIGHT_SHADOWS];
 #endif
 void floorCoord(vec3 p){
  #if defined(USE_SHADOWMAP) && NUM_DIR_LIGHT_SHADOWS > 0
  vDirectionalShadowCoord[0]=directionalShadowMatrix[0]*vec4(p+vec3(0.,.022,0.),1.);
  #endif
 }
`
export const surfaceShader=`
 #include <common>
 #include <packing>
 #include <shadowmap_pars_fragment>
 uniform sampler2D grainMap,stoneN,lawn,board,boardN;
 uniform vec3 sunDir;
 uniform vec4 driver;
 uniform float lampPower,dayTone,rich,lightning;
 float visibility(){
  #if defined(USE_SHADOWMAP) && NUM_DIR_LIGHT_SHADOWS > 0
   DirectionalLightShadow s=directionalLightShadows[0];
   vec4 uv=vDirectionalShadowCoord[0];
   float lit=getShadow(directionalShadowMap[0],s.shadowMapSize,s.shadowIntensity,s.shadowBias,s.shadowRadius,uv);
   return mix(lit,1.,smoothstep(.43,.5,max(abs(uv.x-.5),abs(uv.y-.5))));
  #else
   return 1.;
  #endif
 }
 vec3 surfaceLight(vec3 base,vec3 p,vec2 screen,float weight,float road,float wood,float grass,float gravel,float water,float rainy,float tick){
  vec3 eye=normalize(cameraPosition-p);
  float range=length(cameraPosition-p);
  vec2 uv=p.xz;
  vec2 dd=uv-driver.xz;
  vec2 axis=vec2(sin(driver.w),-cos(driver.w));
  float forward=dot(axis,dd),side=dot(axis,vec2(-dd.y,dd.x));
  float head=smoothstep(.94,2.25,forward)*(1.-smoothstep(6.,23.,forward));
  float beam=abs(abs(side)-(.57+forward*.11))/(.71+max(0.,forward*.32));
  float beamLight=head*exp(-1.8*beam*beam)*lampPower;
  float vis=visibility();
  vec2 rockUV=uv*vec2(1.,-1.)/12.;
  float closeUp=1.-smoothstep(20.,75.,range);
  vec2 slope=vec2(0.);
  float pool=0.;
  if(rich>.5){
   vec3 grain=texture2D(grainMap,rockUV).rgb;
   float stains=texture2D(grainMap,uv*.024+vec2(.14,.19)).r;
   vec2 bumps=(texture2D(stoneN,rockUV).rg-.5)*vec2(1.,-1.);
   if(road+gravel>.1){
    vec3 mineral=mix(grain,texture2D(grainMap,rockUV*2.31+.27).rgb,.26);
    vec3 aggregate=clamp(mineral*5.6+.2,vec3(.18),vec3(2.9));
    base*=mix(vec3(1.),aggregate,road+gravel*.84);
    base*=.81+min(stains*1.72,.61);
    slope+=bumps*.42;
    if(road>.5&&dayTone>1.5){
     vec2 w=uv+.31*sin(uv.yx*3.17)+.13*cos(uv.xy*5.7)+.18*cos(uv.yx*1.95)+.08*sin(uv.yx*14.);
     float film=sin(w.x*.36+sin(w.y*.39)*.86)+.58*cos(w.y*.94+w.x*.26)+.42*sin(w.y*1.81-w.x*.44);
     pool=.048+smoothstep(1.03,1.57,film+.67*stains+.83*grain.r)*.48;
     base*=1.-.41*pool;
     slope*=1.-pool;
    }
   }
   if(grass>.5){
    vec3 leaves=texture2D(lawn,uv*.12).rgb;
    float stems=dot(leaves,vec3(.36,.63,.01));
    base=mix(base*vec3(.62,.7,.61),leaves*vec3(.88,1.37,.62),.69);
    base*=.75+.55*min(1.,stems*2.8);slope+=bumps*.72;
   }
   if(wood>.5){
    vec2 planks=uv*vec2(.089,-.051);
    vec3 oak=texture2D(board,planks).rgb;
    base*=mix(vec3(1.),clamp(oak*vec3(2.8,3.55,4.5),vec3(.32),vec3(2.)),.74);
    slope+=(texture2D(boardN,planks).rg-.5)*vec2(.31,-.31);
   }
   slope+=bumps*.019;
   if(rainy>.1||water>.1){
    vec2 drops=uv*1.62;
    vec2 cell=floor(drops);
    float cycle=fract(tick*1.91+fract(sin(dot(cell,vec2(12.39,67.31)))*4832.3));
    vec2 diff=fract(drops)-.5;
    float wake=length(diff)-.42*cycle;
    float rings=(1.-smoothstep(.0,.068,abs(wake)))*(1.-cycle);
    slope+=.18*rings*diff+.005*sin(uv.yx*37.+tick*vec2(3.,5.));
    base+=.042*rings;
   }
  }
  vec3 normal=normalize(vec3(slope.x*closeUp,1.,slope.y*closeUp));
  vec3 halfV=normalize(eye+sunDir);
  float sheen=pow(max(0.,dot(halfV,normal)),mix(54.,230.,pool));
  float fresnel=pow(clamp(1.-dot(eye,normal),0.,1.),3.);
  bool night=dayTone<.5;
  vec3 fill=night?vec3(.145,.27,.48):dayTone<1.5?vec3(.58,.67,.82):vec3(.34,.45,.63);
  vec3 key=night?vec3(.24,.33,.47):dayTone>2.5?vec3(1.12,.78,.475):vec3(.78,.68,.51);
  vec3 lit=base*(fill+key*vis+vec3(.63,.86,1.22)*lightning);
  lit+=sheen*vis*key*(.15+.44*pool+.15*water)*(1.-grass);
  lit+=beamLight*vec3(1.,.87,.65)*(.25+base*1.5);
  if(rainy>.5&&wood>.5){
   vec2 poolDist=vec2(mod(uv.x+1.5,19.)-9.5,abs(uv.y)-99.);
   float lamps=1./(1.+dot(poolDist,poolDist)*.023);
   lit+=vec3(1.,.46,.11)*lamps*(.28+base);
   lit+=vec3(.03,.081,.177)*pow(.5+.5*cos(uv.x*.16+uv.y*.12),5.);
  }
  // Project two warm brake lights onto nearby polished surfaces.
  float tail=exp(-1.23*pow(abs(abs(side)-.62),2.)-1.79*pow(abs(forward+1.6),2.));
  lit+=vec3(1.,.024,.008)*tail*(.018+.14*lampPower);
  float mir=min(.89,(weight+pool)*(.81+.57*fresnel));
  vec2 bend=slope*vec2(.19,.12)*closeUp;
  vec3 reflected=texture2D(reflection,clamp(screen+bend,.002,.998)).rgb;
  lit=mix(lit,reflected,mir*reflect*(1.-smoothstep(.09,1.4,abs(p.y-planeY))));
  return lit;
 }`
