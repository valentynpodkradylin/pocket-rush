import {group,box,cyl,panel,sphere,ring,flat,paint} from './model.js'
export {coast as waterfront}
const pi=Math.PI,white=0xf9feff,black=0x121631,red=0xfb4032,sun=0xffc328,cyan=flat(0x4ff8ff),pink=flat(0xff438f),warm=flat(0xffef99)
const neon=[cyan,pink,warm]
function light(g,x,z,night){
 cyl(g,0x25395b,x,3.43,z,.125,7.4,10)
 box(g,0x25395b,x,7.1,z+.56,.257,.231,1.39)
 box(g,night?cyan:warm,x,6.97,z+1.23,.68,.164,1.06)
}
function windows(g,w,h,j){
 const tint=[0x282952,0x1a1e37,0x39427b,0x464b69][j%4]
 box(g,tint,0,h/2-1,-2.86,w,h+2,3.7)
 for(let k=0;k<Math.floor(h/2);k++){
  for(let i=-1;i<=1;i++)if((k+2*i+j)%5!==0)box(g,(k+i+j)%3===0?warm:flat(0x709cd9),i*w*.276,1+2*k,-.99,.15*w,.84,.077)
 }
}
export function city(g,t,w,j,a){
 let lit=neon[j%3]
 if(t==='street'){
  windows(g,w,14+4*(j%3),j)
  box(g,black,0,2.33,-.796,w,4.68,.531)
  panel(g,a.neon[j%a.neon.length],0,5.37,-.51,w*.93,1.87)
  for(let i=-1;i<=1;i++){
   box(g,0x27204a,i*w*.3,2.01,-.416,w*.286,3.68,.22)
   box(g,lit,i*w*.3,2.83,-.26,w*.245,.12,.095)
   box(g,lit,i*w*.3,1.06,-.26,w*.245,.12,.095)
  }
  box(g,lit,0,.276,-.243,w,.16,.35)
  if(j%3===0)light(g,.28*w,-.5,true)
  if(j%4===2){
   let p=group(g,0,8.91,-.26,-1)
   box(p,lit,0,0,0,2.16,5.51,.25)
   panel(p,a.neon[(j+1)%a.neon.length],0,0,.146,5.25,1.96).rotation.z=pi/2
  }
 }else if(t==='roof'){
  if(j%4===0)light(g,0,-1,true)
  if(j%4===1){
   for(let x of [-1,1])box(g,black,x*1.48,1.8,-2,.28,4,.28)
   panel(g,a.neon[(j+2)%a.neon.length],0,4.38,-1.76,w,2.36)
   box(g,lit,0,5.64,-1.72,w,.134,.19)
  }
  if(j%3!==0)windows(group(g,0,-18,-3),w,17+(j*7%11),j)
 }else if(t==='parking'){
  box(g,0x545468,0,3.63,-1.82,.96,9,1.39)
  for(let n=0;n<4;n++)box(g,n%2?sun:black,0,.5+n*.6,-1.08,.98,.54,.057)
  panel(g,a.park,0,5.17,-1.09,1.58,1.6)
  if(j%3!==1){
   let p=group(g,w*.31,0,-2.29,.075)
   const m=paint([0xbb1c3c,0x3a5994,0xdfcfbc][j%3],true)
   box(p,m,0,.9,0,w*.45,1.18,3.9,.19)
   box(p,0x132141,0,1.67,-.36,w*.385,.79,2.13,.23)
   box(p,m,0,2,-.45,w*.37,.21,1.89,.081)
   box(p,black,0,.66,1.976,w*.29,.4,.17)
   for(let side of [-1,1]){
    box(p,warm,w*.159*side,1.14,1.98,.5,.24,.111)
    cyl(p,black,w*.186*side,.52,1,.52,.42).rotation.z=pi/2
   }
  }
 }else if(t==='metro'){
  box(g,0xc6d4de,0,3.16,-1.56,w,5.29,2.96)
  box(g,j%4?0x0063a1:0xd53e2e,0,1.79,-.058,w,.66,.19)
  box(g,black,0,5.89,-1.42,w,.44,2.53)
  for(let i=-1;i<=1;i++){
   const x=i*w*.31
   box(g,black,x,3.65,-.024,w*.269,2.29,.2)
   box(g,(j+i)%5?0xffdda3:0x314052,x,3.65,.08,w*.237,1.99,.04)
   box(g,black,x,3.65,.14,.131,2.03,.06)
   if(j%3===2&&i===0)box(g,black,x,1.74,.16,.133,2.39,.06)
  }
  if(j%3===0)panel(g,a.line,0,6.86,-.16,5.3,1.31)
 }else if(t==='arcade'){
  for(let i of [-1,1]){
   let p=group(g,w*.249*i,0,-1.41)
   const b=w*.46
   box(p,0x14122c,0,3.115,0,b,6.41,2.72)
   box(p,lit,0,5.84,1.417,b,.98,.37)
   panel(p,a.neon[(j+i+2)%a.neon.length],0,5.84,1.61,b*.92,.83)
   box(p,lit,0,4.035,1.37,b*.93,2.49,.08)
   panel(p,a.game,0,4.035,1.426,b*.85,2.26)
   box(p,0x3f3159,0,2.45,1.59,b,.38,.98)
   cyl(p,black,-b*.23,2.86,1.61,.07,.5,6);sphere(p,red,-b*.23,3.12,1.61,.171)
   for(let n=0;n<3;n++)cyl(p,neon[n],.3+n*.26,2.68,1.72,.104,.1,8)
   box(p,lit,0,.39,1.4,b*.89,.114,.11)
  }
 }
}
function tower(g){
 cyl(g,white,0,5,-2.39,2.32,10,16,.62)
 for(let i=0;i<3;i++)cyl(g,red,0,1.82+i*3,-2.39,2.26-.26*i,1.34,16,.944)
 cyl(g,black,0,10.3,-2.39,2,.66,16)
 cyl(g,warm,0,11.39,-2.39,1.42,1.72,16)
 cyl(g,red,0,13,-2.39,1.96,1.69,16,0)
}
function sail(g,k){
 let p=group(g,0,-.39,-3.8,.16)
 box(p,white,0,.6,0,5.54,1.255,2.14,.42)
 box(p,0x248bdc,0,.79,1.061,4.91,.215,.041)
 cyl(p,black,0,4.08,0,.065,6.59,7)
 const tri=cyl(p,k%2?0xff6536:0xf8eff1,.77,4.28,0,2.05,5.9,3,.016)
 tri.scale.z=.12;tri.rotation.z=.24
 const small=cyl(p,sun,-1.31,3.57,0,1.096,4.33,3,0)
 small.scale.z=.08;small.rotation.z=-.43
}
function fish(g,x,y,z,col,dir){
 const f=group(g,x,y,z)
 f.rotation.z=.19*Math.sin(x+z)
 sphere(f,col,0,0,0,1.16,.71,.375)
 sphere(f,white,.42*dir,.143,.32,.186)
 sphere(f,black,.44*dir,.143,.455,.097)
 sphere(f,white,-.149*dir,0,0,.169,.718,.383)
 cyl(f,col,-1.21*dir,0,0,.7,.95,4,0).rotation.z=-pi/2*dir
}
export function coast(g,t,w,j,a,tree){
 if(t==='pier'){
  for(let k of [-1,1]){cyl(g,0x7f4826,k*w*.42,-1.19,-.14,.214,5,9);cyl(g,white,k*w*.42,1.29,-.14,.242,.174,10)}
  if(j%3===0){
   ring(g,red,0,1.45,-.31,.881,.25)
   for(let i=0;i<4;i++)box(g,white,Math.sin(i*pi/2)*.88,1.45+Math.cos(i*pi/2)*.88,-.31,.53,.56,.51)
   box(g,0x714635,0,1.43,-.95,.197,3,.25)
  }else if(j%3===1)sail(g,j)
  else {light(g,0,-.72,false);panel(g,a.pier,0,4.29,-.54,4.76,1.26)}
 }else if(t==='beach'){
  if(j%2===0)tree(g,0,-1.79,true)
  else{
   cyl(g,0x8d5a3c,0,1.93,-1.39,.102,4.48,8)
   cyl(g,[red,0x04b6b2,sun][j%3],0,4.86,-1.39,3.11,1.65,10,.025)
   cyl(g,white,0,4.2,-1.39,3.14,.26,10,.85)
   box(g,0xf5f2da,0,.64,-1.43,2.69,.27,2.06)
   box(g,0x1065a6,0,.84,-1.43,2,.16,1.98)
   sphere(g,red,1.7,.91,-1,.87)
   cyl(g,white,1.7,.91,-1,.875,.269)
  }
 }else if(t==='cafe'){
  box(g,0x317679,0,1.69,-1.45,w,3.48,2.59)
  box(g,0xffb260,0,3.49,-1.45,w,.24,3.11)
  for(let i=-1;i<=1;i++){
   const x=i*w*.29
   cyl(g,white,x,4.59,-1.14,.64,1.92,14,1.19)
   cyl(g,[red,sun,0x138b92][i+1],x,4.59,-1.14,.719,.72,14)
   cyl(g,white,x,5.65,-1.14,.842,.192,14)
   cyl(g,pink,x,6.18,-1.14,.068,1.04,6).rotation.z=.19
  }
  if(j%2)panel(g,a.cafe,0,7.44,-.74,5.3,1.55)
  else for(let i=-2;i<=2;i++)box(g,i%2?white:red,i*w/5,8.28,-1.22,w*.2,.56,3.52).rotation.x=.2
 }else if(t==='reef'){
  box(g,0x1172aa,0,5.29,-2.95,w+.5,12,.35)
  box(g,0x092e4b,0,.33,-1.44,w,.65,3.08)
  for(let n=0;n<3;n++){
   let x=(n-1)*w*.25,y=2.33+(n*2+j*3)%8
   fish(g,x,y,-1.76,[0xff7418,0xe74572,0xffdd4d][(n+j)%3],j%2?1:-1)
   for(let i=0;i<3;i++)ring(g,cyan,x+1.2+.11*i,y+.4+i*.618,-.82,.061+.049*i,.019,9)
   sphere(g,0x27c9a1,x,1.6,-.63,.198,1.12,.29).rotation.z=Math.sin(j+n)*.47
  }
 }else if(t==='cliff'){
  if(j%4===0)tower(g)
  else if(j%3===1)tree(g,0,-1.1,true)
  else{
   for(let i=0;i<3;i++)cyl(g,[0xab633f,0xf4a66a,0xe4894f][i],(i-1)*1.66,-2.82,-2.83,2.72,9+2*Math.sin(i+j),7,.76)
  }
 }
}
