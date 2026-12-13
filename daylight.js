import * as T from 'three'
import {HDRLoader} from 'three/addons/loaders/HDRLoader.js'

const cache=new Map()
export function scan(id){
 if(cache.has(id))return cache.get(id)
 const img=document.getElementById?.(id)
 if(!img)return null
 const tex=new T.Texture(img)
 if(!id.includes('nor_gl'))tex.colorSpace=T.SRGBColorSpace
 tex.wrapS=tex.wrapT=T.RepeatWrapping
 tex.anisotropy=6;tex.needsUpdate=true
 tex.userData.library=true
 cache.set(id,tex)
 return tex
}
export const evening=t=>['west','suburb','arena'].includes(t.theme)
export function daylight(t){
 const key=evening(t)?'sunset':'daylight'
 if(cache.has(key))return cache.get(key)
 const el=document.getElementById?.(key)
 if(!el)return null
 const bytes=atob(el.textContent),buf=new Uint8Array(bytes.length)
 for(let n=0;n<bytes.length;n++)buf[n]=bytes.charCodeAt(n)
 const hdr=new HDRLoader().parse(buf.buffer)
 // Keep specular reflections bright without a single hot texel dominating
 // the entire prefiltered environment. Direct sunlight has its own light.
 for(let i=0;i<hdr.data.length;i++)if(hdr.data[i]>0x5000)hdr.data[i]=0x5000
 const tex=new T.DataTexture(hdr.data,hdr.width,hdr.height,T.RGBAFormat,hdr.type)
 tex.colorSpace=hdr.colorSpace;tex.flipY=true
 tex.minFilter=tex.magFilter=T.LinearFilter;tex.wrapS=T.RepeatWrapping
 tex.mapping=T.EquirectangularReflectionMapping;tex.needsUpdate=true
 cache.set(key,tex)
 return tex
}
export function sunVector(track){
 if(track.night||track.id===1)return new T.Vector3(-.38,.76,.43).normalize()
 if(track.inside&&track.theme!=='glass')return new T.Vector3(.27,1,.19).normalize()
 if(track.theme==='suburb')return new T.Vector3(.29,.49,-.93).normalize()
 if(track.theme==='west')return new T.Vector3(-.43,.35,-.87).normalize()
 return new T.Vector3(.52,.68,-.61).normalize()
}
export function lightingRig(v){
 const {scene,r}=v,light=scene.children[1],s=light.shadow
 scene.add(light.target)
 v.sun=light;v.rim=scene.children[2]
 r.shadowMap.type=T.PCFShadowMap;r.shadowMap.autoUpdate=false
 s.mapSize.set(2048,2048)
 Object.assign(s.camera,{left:-53,right:53,top:53,bottom:-53,near:1,far:198})
 s.camera.updateProjectionMatrix()
 s.bias=-.00017;s.normalBias=.048;s.radius=2.1
 // A single light attached to the chassis fills the surfaces ahead.
 v.head=new T.SpotLight(0xffefe3,0,35,.64,.76,1.65)
 scene.add(v.head,v.head.target)
}
export function prepareLight(v){
 const t=v.track
 v.sunDirection=sunVector(t)
 v.scene.environment=t.night||t.id===1||t.inside&&t.theme!=='glass'?v.showroom.environment:daylight(t)
 v.scene.environmentIntensity=t.night||t.id===1?.49:evening(t)?.46:.99
 v.scene.environmentRotation.y=v.scene.environment===v.showroom.environment?0:.67-Math.atan2(v.sunDirection.z,v.sunDirection.x)
 function shadow(o){
  if(!o.isMesh||o.material.transparent||o.material.isShaderMaterial)return
  o.castShadow=!o.userData.noShadow&&!o.material.isMeshBasicMaterial
  o.receiveShadow=true
 }
 v.world.traverse(shadow)
 for(const m of v.models)m.root.traverse(shadow)
}
export function moveLights(v,race,night,inside,flash,quality){
 const {scene,sun,rim,hemi,head,sunDirection:n,track:t,r}=v,p=race.player
 const golden=evening(t)||t.theme==='home'
 const indoor=inside||t.inside&&t.theme!=='glass'
 const shadows=quality!==2
 if(shadows!==r.shadowMap.enabled){
  r.shadowMap.enabled=sun.castShadow=shadows
  scene.traverse(o=>{if(o.material)o.material.needsUpdate=true})
 }
 r.shadowMap.needsUpdate=shadows
 const size=Math.min(r.capabilities.maxTextureSize,quality===1?3072:quality===4?1024:1536),s=sun.shadow
 if(s.mapSize.x!==size){
  s.map?.dispose();s.map=null;s.mapSize.set(size,size)
 }
 // Snap to the directional light's texel grid to avoid crawling shadows.
 const u=106/size,focus=sun.target.position
 focus.set(p.x+Math.sin(p.h)*9,p.y,p.z-Math.cos(p.h)*9)
 const right=v.lightRight??=new T.Vector3(),up=v.lightUp??=new T.Vector3()
 right.set(n.z,0,-n.x).normalize();up.crossVectors(n,right)
 for(const axis of [right,up]){
  const f=focus.dot(axis)
  focus.addScaledVector(axis,Math.round(f/u)*u-f)
 }
 sun.position.copy(focus).addScaledVector(n,98)
 sun.color.setHex(night?0xade1ff:golden?0xffce92:indoor?0xffefd7:0xffebc9)
 sun.intensity=night?1.42+flash*3.4:indoor?2.06:golden?4.62:3.63
 hemi.color.setHex(night?0x8eb1ff:indoor?0xe2edff:0xc2daff)
 hemi.groundColor.setHex(night?0xbb71a2:indoor?0xc8ac94:0xe0af8f)
 hemi.intensity=night?.59+flash*.71:indoor?1.72:1.26
 rim.position.set(-n.x,.34,-n.z)
 rim.color.setHex(night?0xff9a67:0xbddaff)
 rim.intensity=night?.65:indoor?.65:.57
 const x=Math.sin(p.h),z=-Math.cos(p.h)
 head.position.set(p.x+1.39*x,p.y+.78,p.z+1.39*z)
 head.target.position.set(p.x+9*x,p.y-.65+9*(p.slope||0),p.z+9*z)
 head.intensity=night?88:inside?21:3
 const uni=v.asphalt.uniforms
 uni.sunDir.value.copy(n);uni.dayTone.value=night?0:indoor?1:golden?3:2
 uni.driver.value.set(p.x,p.y,p.z,p.h)
 uni.lampPower.value=night?1:inside?.32:.024
 uni.rich.value=+(quality!==2)
 uni.lightning.value=flash
}
