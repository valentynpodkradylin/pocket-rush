import * as T from 'three'
import {group,box,cyl,panel,ring} from './model.js'
import {scan} from './daylight.js'
const pi=Math.PI
const finish=(color,roughness,metalness,opts={})=>new T.MeshStandardMaterial({color,roughness,metalness,...opts})
const polished=finish(0xc6cdd0,.23,.87),vinyl=finish(0x11131c,.55,.12)
const mailRed=finish(0xd0210b,.24,.37),ivory=finish(0xfff3d6,.31,.17)
const glass=finish(0x1b3444,.13,.46,{envMapIntensity:1.46})
const steel=finish(0x425262,.32,.73)
const amber=finish(0xffb230,.21,.45,{emissive:0xff5900,emissiveIntensity:.77})
const rubber=finish(0x141314,.78,.04)
let boards,windowPane
export function cedar(){
 if(!boards){
  const map=scan('wooden_floor_02_diff')?.clone(),normalMap=scan('wooden_floor_02_nor_gl')?.clone()
  for(const texture of [map,normalMap])if(texture){
   texture.repeat.set(.093,.94);texture.offset.set(.194,.025)
   texture.needsUpdate=true
  }
  boards=finish(0xeac4a0,.79,.015,{map:map||null,normalMap:normalMap||null,normalScale:new T.Vector2(.37,.37)})
 }
 return boards
}
export function pane(){
 if(!windowPane)windowPane=finish(0x112233,.108,.62,{envMapIntensity:1.35})
 return windowPane
}
export function facade(r,x,y,d,v){
 box(r,pane(),x,y,d+.45,4.86,6.59,.23)
 for(let i of [-1,1]){
  box(r,0x554237,x+2.59*i,y,d+.39,.13,7.17,.21)
  box(r,0xede3d0,x+i*1.45,y,d+.609,.12,6.81,.073)
  for(let j=0;j<6;j++){
   box(r,v%2?0x24544c:0x1c3448,x+i*3.47,y+2.59-j*1.04,d+.29,1.09,.79,.15).rotation.x=-.16
  }
 }
 for(let j=-2;j<=2;j++)box(r,0xf6ebce,x,y+j*1.52,d+.61,4.95,.121,.138)
 box(r,0x5f4540,x,y-3.94,d+.4,6.18,.16,1.1)
}
function wheel(g,x,z,sign){
 const w=group(g,x,3.19,z,sign>0?0:pi)
 function disk(m,r,d,offset){
  cyl(w,m,0,0,offset,r,d,48).rotation.x=pi/2
 }
 disk(rubber,3.17,2.63,0)
 for(let i of [-1,1])ring(w,rubber,0,0,i*1.18,2.77,.43,52)
 for(let j=0;j<48;j++){
  const b=group(w);b.rotation.z=j*pi/24
  for(let i of [-1,1])box(b,0x16171a,0,3.154,i*.68,.31,.147,1.24).rotation.y=.14*i
  if(j%3===0)box(b,0x373637,0,2.71,1.61,.09,.19,.02)
 }
 disk(vinyl,2.57,.49,1.234)
 for(let r of [2.34,2.44,2.54])ring(w,0x302f2e,0,0,1.477,r,.031,48)
 disk(polished,2.15,.38,1.42)
 disk(vinyl,1.94,.16,1.596)
 ring(w,polished,0,0,1.61,2.025,.089,48)
 for(let j=0;j<12;j++){
  const b=group(w);b.rotation.z=j*pi/6
  box(b,polished,0,1.41,1.716,.35,1.26,.127).rotation.z=-.115
  if(j%2===0)cyl(b,0x191f2b,0,.701,1.97,.12,.19,6).rotation.x=pi/2
 }
 disk(steel,.97,.433,1.64);disk(polished,.48,.61,1.76);disk(vinyl,.34,.21,2.03)
}
export function van(g,logo){
 box(g,vinyl,0,5.03,0,34,.7,16)
 // Exposed underbody, suspension, radiator and lower lip.
 for(let s of [-1,1]){
  box(g,steel,0,4.69,s*5.37,31.41,.49,.28)
  box(g,vinyl,0,4.96,s*8.16,35.21,.39,.69)
  cyl(g,steel,s*11,4.14,0,.35,12.52,18).rotation.x=pi/2
  for(let j of [-1,1])wheel(g,s*11,j*6.6,j)
  box(g,polished,17.91*s,5.6,0,.76,.79,16.95,.19)
 }
 for(let i=0;i<11;i++)box(g,0x333336,0,4.63,i*.62-3.1,25,.28,.28)
 box(g,mailRed,0,7.73,0,36,5.06,17,.74)
 box(g,ivory,-5.65,12.89,0,24.11,6.91,16.74,.73)
 box(g,mailRed,1.96,13.23,0,9.78,6.53,16.83,.62)
 box(g,glass,6.96,12.98,0,.49,5.69,15.95,.21).rotation.z=.13
 box(g,ivory,-5.36,16.23,0,24.2,.75,17.13,.304)
 box(g,vinyl,18,7.48,0,.27,2.74,10)
 for(let i=0;i<7;i++)box(g,polished,18.17,6.41+i*.36,0,.14,.086,9.87)
 for(let s of [-1,1]){
  const b=group(g,0,0,0)
  panel(b,logo,-9.98,12.93,s*8.402,12.29,3.05,s<0?pi:0)
  box(b,glass,1.98,13.05,s*8.45,7.82,4.91,.3,.14)
  box(b,vinyl,4.71,13.09,s*8.645,.32,5,.17)
  box(b,vinyl,1.94,10.51,s*8.55,8.24,.19,.31)
  box(b,polished,-.98,9.69,s*8.62,1.43,.27,.22,.092)
  box(b,vinyl,5.61,11.22,s*9.15,.41,.35,1.96)
  box(b,vinyl,5.51,11.96,s*10.13,.79,2.04,1.27,.24)
  box(b,polished,5.17,11.96,s*10.13,.2,1.69,1.12)
  for(let x of [-16.89,-2.62,6.33,16.55])box(b,vinyl,x,7.83,s*8.499,.081,3.93,.05)
  for(let y of [7.04,7.29])box(b,0xffd267,0,y,s*8.518,35.62,.15,.069)
  for(let x of [-16.2,-7.4,8.4,16.4])box(b,amber,x,5.86,s*8.527,.78,.35,.115)
  box(b,vinyl,.11,5.66,s*8.57,13.56,.93,.47,.21)
  for(let j=0;j<3;j++)box(b,steel,0,5.51+.18*j,s*8.811,13.19,.09,.035)
  box(b,ivory,17.97,7.71,s*5.97,.28,1.48,2.43,.126)
 }
}
