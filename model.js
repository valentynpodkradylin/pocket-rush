import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
const pi=Math.PI
export const group=(parent,x=0,y=0,z=0,h=0)=>{
 const obj=new T.Group()
 parent?.add(obj);obj.position.set(x,y,z);obj.rotation.y=-h
 return obj
}
export function texture(w,h,draw){
 const c=document.createElement('canvas');c.width=w;c.height=h
 draw(c.getContext('2d'),w,h)
 const t=new T.CanvasTexture(c)
 t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t
}
const mats=new Map(),geo=new Map()
function geometry(k,fn){if(!geo.has(k))geo.set(k,fn());return geo.get(k)}
export function paint(c,shine=false){
 if(c?.isMaterial)return c
 const k=c+':'+shine
 if(!mats.has(k))mats.set(k,shine?new T.MeshPhongMaterial({color:c,specular:0x828282,shininess:48}):new T.MeshLambertMaterial({color:c}))
 return mats.get(k)
}
export const flat=(c,other={})=>new T.MeshBasicMaterial({color:c,...other})
export function mesh(g,geom,m,x=0,y=0,z=0,w=1,h=1,d=1){
 const o=new T.Mesh(geom,paint(m));g.add(o)
 o.position.set(x,y,z);o.scale.set(w,h,d)
 return o
}
const cube=new T.BoxGeometry(),plane=new T.PlaneGeometry(),ball=new T.SphereGeometry(1,16,10)
export const box=(g,m,x,y,z,w,h,d,r=0)=>r?mesh(g,geometry([w,h,d,r].join(),()=>new RoundedBoxGeometry(w,h,d,1,r)),m,x,y,z):mesh(g,cube,m,x,y,z,w,h,d)
export const sphere=(g,m,x,y,z,w,h=w,d=w)=>mesh(g,ball,m,x,y,z,w,h,d)
export const cyl=(g,m,x,y,z,r,h,n=16,r2=1)=>mesh(g,geometry('C'+n+'/'+r2,()=>new T.CylinderGeometry(r2,1,1,n)),m,x,y,z,r,h,r)
export const ring=(g,m,x,y,z,r,w,n=20)=>mesh(g,geometry('T'+[r,w,n],()=>new T.TorusGeometry(r,w,6,n)),m,x,y,z)
export function panel(g,m,x,y,z,w,h,yaw=0,pitch=0){
 const o=mesh(g,plane,m,x,y,z,w,h)
 o.rotation.set(pitch,yaw,0,'YXZ')
 return o
}
export function label(draw,w=512,h=128,lit=false){
 let opts={map:texture(w,h,draw),side:T.DoubleSide}
 return lit?new T.MeshLambertMaterial(opts):new T.MeshBasicMaterial(opts)
}
export function batch(g){
 // Bake the per-part transformations and colors into a few indexed draw calls.
 const sets=new Map()
 g.updateWorldMatrix(true,true)
 const inv=new T.Matrix4().copy(g.matrixWorld).invert()
 g.traverse(o=>{
  if(!o.isMesh)return
  const m=o.material
  let mat=m.map||m.transparent||m.isMeshStandardMaterial?m:m.isMeshBasicMaterial?'em':m.isMeshPhongMaterial?'gl':'ma'
  if(!sets.has(mat))sets.set(mat,[])
  sets.get(mat).push(o)
 })
 g.clear()
 for(const [mat,list] of sets){
  let len=0,il=0
  for(const {geometry:a} of list){len+=a.attributes.position.count;il+=a.index?.count||a.attributes.position.count}
  let p=new Float32Array(len*3),c=new Float32Array(len*3),n=new Float32Array(len*3),uv=new Float32Array(len*2),idx=len>65535?new Uint32Array(il):new Uint16Array(il)
  let a=0,b=0
  const xyz=new T.Vector3(),m4=new T.Matrix4(),norm=new T.Matrix3()
  for(const o of list){
   let geom=o.geometry,{position,normal,uv:tex}=geom.attributes,color=o.material.color
   m4.multiplyMatrices(inv,o.matrixWorld);norm.getNormalMatrix(m4)
   const ni=geom.index?.count||position.count
   for(let i=0;i<ni;i++)idx[b++]=a+(geom.index?geom.index.array[i]:i)
   for(let i=0;i<position.count;i++){
    xyz.fromBufferAttribute(position,i).applyMatrix4(m4).toArray(p,a*3)
    xyz.fromBufferAttribute(normal,i).applyNormalMatrix(norm).toArray(n,a*3)
    color.toArray(c,a*3)
    if(tex){uv[a*2]=tex.getX(i);uv[a*2+1]=tex.getY(i)}
    a++
   }
  }
  const geo=new T.BufferGeometry()
  for(const [k,arr,s] of [['position',p,3],['normal',n,3],['color',c,3],['uv',uv,2]])geo.setAttribute(k,new T.BufferAttribute(arr,s))
  geo.setIndex(new T.BufferAttribute(idx,1))
  let m=mat
  if(typeof mat==='string'){
   m=mat==='gl'?paint(0xffffff,true).clone():mat==='em'?flat(0xffffff):paint(0xffffff).clone()
   m.vertexColors=true
  }
  mesh(g,geo,m)
 }
 return g
}
export const shadow=flat(0xffffff,{transparent:true,depthWrite:false,map:texture(128,128,(c)=>{
 const grad=c.createRadialGradient(64,64,0,64,64,64)
 grad.addColorStop(0,'rgba(6,11,28,.93)');grad.addColorStop(.53,'rgba(7,12,26,.69)');grad.addColorStop(1,'rgba(14,24,46,0)')
 c.fillStyle=grad;c.fillRect(0,0,128,128)
})})
export const blob=(g,x,z,w,d,y=.025)=>panel(g,shadow,x,y,z,w,d,0,-pi/2)
