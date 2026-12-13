import * as T from 'three'
import {group,cyl,batch} from './model.js'
const {sin,cos,PI,sqrt}=Math
function makeSeed(seed){
 return ()=>((seed=seed*16807%2147483647)/2147483647)
}
function twig(g,from,to,radius){
 const a=new T.Vector3(...from),b=new T.Vector3(...to)
 const v=b.clone().sub(a),m=a.clone().lerp(b,.5)
 const branch=cyl(g,0x62452e,m.x,m.y,m.z,radius,v.length(),7,.54)
 branch.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),v.normalize())
}
// Split the foliage spatially; leaves and grass blades share a single
// vertex-coloured material, with roots fixed and wind only at the tips.
function patch(){
 const pos=[],normal=[],tint=[],idx=[],flex=[]
 return {
  leaf(x,y,z,width,height,angle,tilt,color,power=1){
   const n=pos.length/3,c=cos(angle),s=sin(angle)
   const dx=c*width,dz=s*width,h=height*.46
   const f=height*cos(tilt),rise=height*sin(tilt)
   const tx=s*f,tz=-c*f
   pos.push(x,y,z,x+tx*.47-dx,y+rise*.56+h*.13,z+tz*.47-dz,
    x+tx,y+rise,z+tz,x+tx*.47+dx,y+rise*.56+h*.18,z+tz*.47+dz)
   for(let i=0;i<4;i++){
    const shade=[.39,.93,1.18,.78][i]
    normal.push(s*.38,.92,-c*.38)
    tint.push(color.r*shade,color.g*shade,color.b*shade)
   }
   flex.push(0,power*.52,power,power*.46)
   idx.push(n,n+1,n+2,n+2,n+3,n)
  },
  flush(world,mat,shade){
   if(!idx.length)return
   const geo=new T.BufferGeometry()
   geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
   geo.setAttribute('color',new T.Float32BufferAttribute(tint,3))
   geo.setAttribute('normal',new T.Float32BufferAttribute(normal,3))
   geo.setAttribute('flex',new T.Float32BufferAttribute(flex,1))
   geo.setIndex(idx)
   const m=new T.Mesh(geo,mat)
   world.add(m);m.userData.noShadow=!shade
   return m
  }
 }
}
export function greenery(world,t,clock){
 if(t.main!=='grass')return null
 const rnd=makeSeed(728+t.id)
 const mat=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
 mat.onBeforeCompile=program=>{
  program.uniforms.wind=clock
  program.vertexShader='uniform float wind; attribute float flex;\n'+program.vertexShader.replace('#include <begin_vertex>',`
   vec3 transformed=position;
   transformed.x+=flex*(.064*sin(wind*2.4+position.z*.58)+.039*cos(wind*3.4+position.x*.84));
   transformed.z+=flex*.04*sin(wind*1.9+position.x*.4);
  `)
 }
 const trunks=group(world),crown=patch(),ground=patch(),clumps=[]
 const palette=[0x547e2d,0x81ac3e,0x2e793e,0x457525,0x98bb4b,0x28562d].map(c=>new T.Color(c))
 const color=new T.Color()
 for(const a of t.objects){
  if(!['tree','shrub','palm'].includes(a.kind))continue
  const {x,y,z}=a,k=a.kind,bush=k==='shrub',size=bush?.53:1
  const h=bush?.31:12+rnd()*4
  if(!bush){
   twig(trunks,[x,y-1,z],[x,y+h,z],1.29)
   for(let i=0;i<7;i++){
    const b=group(trunks,x,y+.81,z,i*.92)
    cyl(b,0x654724,0,0,.94,.46,2.1,7,.47).rotation.x=-.47
   }
  }
  if(k==='palm'){
   for(let j=0;j<15;j++){
    const dir=j*2.4,l=5.7+rnd()*2.4,hs=1.1+5*rnd()
    for(let i=0;i<24;i++){
     const f=i/24,v=l*f,px=x+cos(dir)*v,pz=z+sin(dir)*v,py=y+h+hs*f-5*f*f
     if(i%4===0){
      const k=(i+4)/24
      twig(trunks,[px,py,pz],[x+cos(dir)*l*k,y+h+hs*k-5*k*k,z+sin(dir)*l*k],.1*(1-f)+.024)
     }
     for(let sign of [-1,1])crown.leaf(px,py,pz,.153,1.36*(1-f*.78),dir+PI/2+sign*1.11,-.32-f*.72,palette[(j+1)%5])
    }
   }
   continue
  }
  // Irregular branch tips and clusters, each made of individual leaf pairs.
  const count=bush?9:23
  for(let i=0;i<count;i++){
   const angle=i*2.4,l=(1-i/count)*4.2*size
   const bx=x+cos(angle)*l,bz=z+sin(angle)*l,by=y+h+(1+i/count*6)*size
   if(!bush)twig(trunks,[x,y+h*(.69+.27*rnd()),z],[bx,by,bz],.36)
   for(let j=0;j<(bush?73:136);j++){
    const a=rnd()*6.28,b=rnd()*2-1,r=3.44*size*Math.cbrt(rnd()),d=sqrt(1-b*b)*r
    const px=bx+cos(a)*d,py=by+b*r,pz=bz+sin(a)*d
    color.copy(palette[(j+Math.floor(a))%6]).multiplyScalar((.76+.42*b+.21*rnd())*(.79+.4*i/count))
    const scale=(.48+.61*rnd())*(bush?.64:1)
    crown.leaf(px,py,pz,scale*.39,scale*1.54,rnd()*6.28,rnd()*1.84-.98,color)
   }
  }
 }
 batch(trunks)
 crown.flush(world,mat,true)
 const debris=[0xbb6213,0xcc9021,0x72411d,0x987228,0xb64418].map(c=>new T.Color(c))
 for(let i=0;i<630;i++){
  const x=rnd()*210-105,z=rnd()*180-90
  if(t.material(x,z)!=='street')continue
  for(let k=0;k<3;k++){
   const X=x+rnd()*1.82,Z=z+rnd()*1.68
   ground.leaf(X,t.terrain(X,Z)+.024,Z,.087+rnd()*.09,.22+rnd()*.32,rnd()*6.28,.029,debris[i%5],.02)
  }
 }
 ground.flush(world,mat,false)
 for(let x=-168;x<168;x+=28)for(let z=-146;z<146;z+=24.34){
  const lawn=patch()
  for(let i=0;i<497;i++){
   const X=x+rnd()*28,Z=z+rnd()*24.34
   if(t.material(X,Z)!=='grass')continue
   const y=t.terrain(X,Z)-.068,scale=.21+.57*rnd()**2
   for(let j=0;j<4;j++){
    color.copy(palette[(i+2*j)%5]).multiplyScalar(.72+rnd()*.67)
    lawn.leaf(X+rnd()*.45,y,Z+rnd()*.45,.057,scale*(.68+rnd()*.54),2.4*j+i,1.1+rnd()*.7,color,.79)
   }
  }
  const m=lawn.flush(world,mat,false)
  if(m)clumps.push({m,x:x+14,z:z+12.5})
 }
 return (p,quality)=>{
  const range=quality===1?73:quality===2?32:50
  for(const b of clumps)b.m.visible=(b.x-p.x)**2+(b.z-p.z)**2<range*range
 }
}
