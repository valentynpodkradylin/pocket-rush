const TAU=Math.PI*2,Hz=n=>440*Math.pow(2,(n-69)/12)
const {sin,exp,min,max}=Math
export class Sound{
 constructor(opt){this.opt=opt;this.mode='menu'}
 start(){
  if(this.ctx){if(this.ctx.state==='suspended')this.ctx.resume();return}
  const A=window.AudioContext||window.webkitAudioContext
  if(!A)return
  const c=this.ctx=new A()
  c.resume()
  const out=c.createDynamicsCompressor()
  out.threshold.value=-12;out.knee.value=8;out.ratio.value=4;out.attack.value=.003;out.release.value=.22
  out.connect(c.destination)
  this.music=c.createGain();this.music.connect(out)
  this.sfx=c.createGain();this.sfx.connect(out)
  this.delay=c.createDelay();this.delay.delayTime.value=.315
  let wet=c.createGain();wet.gain.value=.235
  let filter=c.createBiquadFilter();filter.frequency.value=3800
  this.delay.connect(filter).connect(wet);wet.connect(this.music);wet.connect(this.delay)
  this.engine=c.createOscillator();this.engine.type='triangle'
  let motor=this.motor=c.createGain();motor.gain.value=0
  this.engine.connect(motor).connect(this.sfx);this.engine.start()
  this.whine=c.createOscillator();this.whine.connect(motor);this.whine.start()
  this.kit={}
  const sample=(name,sec,f)=>{
   const rate=c.sampleRate,b=c.createBuffer(1,Math.ceil(sec*rate),rate),a=b.getChannelData(0)
   let last=0,lo=0
   for(let i=0;i<a.length;i++){
    let noise=Math.random()*2-1,t=i/rate
    lo+=.28*(noise-lo)
    a[i]=f(t,noise-last,noise,lo)*min(1,(sec-t)*140)
    last=noise
   }
   this.kit[name]=b
  }
  sample('kick',.38,(t,h,n)=>Math.tanh(2.6*sin(TAU*(48*t+2.33*(1-exp(-t*37))+.21*(1-exp(-t*517))))*exp(-t*13)+.35*n*exp(-t*390)))
  sample('snare',.31,(t,h,n,l)=>.81*sin(TAU*(177*t+.86*(1-exp(-t*65))))*exp(-t*29)+(n-l)*(.69+.29*sin(t*730))*exp(-t*14)+.43*l*exp(-t*7))
  sample('clap',.31,(t,h,n,l)=>(n-l)*(.61*exp(-t*10)+(t<.041?.62*exp(-t%.013*160):0)))
  sample('hat',.095,(t,h)=>h*.53*exp(-t*51))
  sample('open',.29,(t,h,n)=>h*.36*exp(-t*13)+n*.08*exp(-t*21))
  sample('ride',.64,(t,h)=>h*.28*exp(-t*5.5))
  sample('bonk',.28,(t,h,n,l)=>l*1.7*exp(-t*16)+.5*sin(340*t)*exp(-t*31))
  sample('air',.79,(t,h,n,l)=>l*.86*exp(-t*3))
  sample('skid',.86,(t,h,n,l)=>.14*n+.22*l+.084*sin(6100*t+4*sin(190*t)))
  this.skid=c.createBufferSource();this.skid.buffer=this.kit.skid;this.skid.loop=true
  this.scrape=c.createGain();this.scrape.gain.value=0;this.skid.connect(this.scrape).connect(this.sfx);this.skid.start()
  this.volume();this.beat=0;this.next=c.currentTime+.045
  this.timer=setInterval(()=>this.tick(),35);this.tick()
 }
 volume(){
  if(!this.ctx)return
  let o=this.opt,t=this.ctx.currentTime
  this.music.gain.setTargetAtTime(o.sound?o.music*.0075*(this.mode==='pause'?.43:1):0,t,.032)
  this.sfx.gain.setTargetAtTime(o.sound?o.fx*.0083:0,t,.025)
 }
 set(mode){
  this.mode=mode;this.volume()
  if(mode!=='race')this.drive()
 }
 play(name,t,vol,rate=1,sfx=false){
  const c=this.ctx,source=c.createBufferSource(),gain=c.createGain()
  gain.gain.value=vol;source.buffer=this.kit[name];source.playbackRate.value=rate
  source.connect(gain).connect(sfx?this.sfx:this.music);source.start(t)
 }
 tone(type,hz,t,dur,vol,end,cut=0,echo=false,sfx=false,attack=.005){
  const c=this.ctx,osc=c.createOscillator(),env=c.createGain()
  osc.type=type;osc.frequency.value=hz
  if(end)osc.frequency.exponentialRampToValueAtTime(end,t+dur)
  if(cut){
   let filter=c.createBiquadFilter();filter.type='lowpass';filter.Q.value=1.8
   filter.frequency.setValueAtTime(cut,t);filter.frequency.exponentialRampToValueAtTime(max(90,cut*.21),t+dur*.79)
   osc.connect(filter).connect(env)
  }else osc.connect(env)
  env.gain.setValueAtTime(0,t);env.gain.linearRampToValueAtTime(vol,t+attack);env.gain.setValueAtTime(vol*.79,t+dur*.32);env.gain.exponentialRampToValueAtTime(.0001,t+dur)
  env.connect(sfx?this.sfx:this.music);if(echo)env.connect(this.delay)
  osc.start(t);osc.stop(t+dur+.005)
 }
 tick(){
  const c=this.ctx
  if(c.state!=='running')return
  let step=15/(this.mode==='race'?148:130)
  if(this.next<c.currentTime-.05)this.next=c.currentTime+.014
  while(this.next<c.currentTime+.24){
   const k=this.beat%16,bar=Math.floor(this.beat/16)%32
   let t=this.next+(k%2?.009:0)
   this.next+=step;this.beat++
   if(!this.opt.sound||!this.opt.music)continue
   const section=Math.floor(bar/8),part=bar%8,breakdown=section===2&&part<4
   const root=[38,38,34,34,41,41,36,36][part],third=[3,3,4,4,4,4,4,4][part]
   if(!breakdown){
    if([0,6,10].includes(k)||(part%2&&k===3)||(!(part%2)&&k===14))this.play('kick',t,.66,k===0?1:.98)
    if(k===4||k===12){
     this.play('snare',t,.62);this.play('clap',t+.012,.31,.94)
    }
    if(k===7||k===15||k===9&&part%2)this.play('snare',t,.153,1.17)
    if(part===7&&k>=13)this.play('snare',t,.28+(k-13)*.09,.97+(k-13)*.082)
    this.play(k%4===2&&k!==6?'open':'hat',t,k%2?.086:.208,1+.08*sin(k))
   }else if(k%4===2)this.play('hat',t,.13)
   if(!part&&!k)this.play('ride',t,.31,.69)
   if(!breakdown||part>1){
    let idx=[0,3,6,8,10,13,15].indexOf(k)
    if(idx>=0){
     const n=root+([0,12,0,0,7,0,part%2?10:12][idx]),hz=Hz(n),d=[3.3,2.1,1.8,2.2,2.4,1.7,1.1][idx]*step
     this.tone('sine',hz,t,d,.32,hz*.993)
     this.tone('sawtooth',hz*1.004,t,d,.162,null,560+220*sin(bar+k*.16))
    }
   }
   if([2,8,11].includes(k)||k===0&&breakdown){
    let duration=breakdown?1.24:k===11?.51:.29
    for(const [i,n] of [root+12+third,root+19,root+26,root+36].entries()){
     this.tone(i%2?'sawtooth':'triangle',Hz(n),t+i*.005,duration,.082,Hz(n)*.995,2480,true,false,.013)
    }
   }
   if(section!==0||part>=4){
    let notes=[
     [74,0,77,0,0,81,0,79,0,77,0,0,74,0,0,0],
     [72,0,0,74,0,0,69,0,0,0,65,0,69,0,72,0],
     [70,0,0,74,0,77,0,0,81,0,77,0,0,74,0,0],
     [70,0,0,0,69,0,65,0,0,0,62,0,0,0,0,0],
     [72,0,0,77,0,0,81,0,0,84,0,0,81,0,77,0],
     [79,0,0,0,77,0,76,0,0,72,0,0,69,0,0,0],
     [67,0,72,0,0,76,0,0,79,0,0,76,0,72,0,0],
     [74,0,0,0,72,0,0,0,69,0,0,0,72,0,73,0]
    ][part][k]
    if(notes){
     let hz=Hz(notes-(breakdown?12:0)),d=step*(k%4===0?4.4:2.68)
     this.tone('triangle',hz,t,d,.103,null,0,true)
     this.tone('square',hz*1.006,t,d,.051,null,3100,true)
    }
   }
   if((section===3||breakdown)&&k%2===0)this.tone('sine',Hz(root+36+[0,7,third,7,12,7,third,14][k/2]),t,.224,.059,null,0,true)
  }
 }
 drive(p){
  if(!this.ctx)return
  const now=this.ctx.currentTime
  this.motor.gain.setTargetAtTime(p?.speed>.3?.025+Math.min(.034,p.speed*.0014):0,now,.052)
  this.scrape.gain.setTargetAtTime(p?.ground&&p.speed>4&&(p.drift>.25||Math.abs(p.slip)>6)?.34:0,now,.075)
  if(!p)return
  let hz=72+p.speed*12.4+(p.ground?0:74)+Math.max(0,p.gas)*26
  this.engine.frequency.setTargetAtTime(hz,now,.074);this.whine.frequency.setTargetAtTime(hz*2.57,now,.057)
 }
 effect(kind){
  if(!this.ctx||!this.opt.sound)return
  let t=this.ctx.currentTime
  const chirp=(hz,end,dur,gain= .19,delay=0,type='sine')=>this.tone(type,hz,t+delay,dur,gain,end,0,false,true)
  if(kind==='click'){chirp(740,470,.085,.116);this.play('hat',t,.06,1.3,true)}
  if(kind==='count'||kind==='go')chirp(kind==='go'?1047:523,0,kind==='go'?.54:.18,.275,0,'triangle')
  if(kind==='jump')chirp(220,1100,.34,.21,0,'triangle')
  if(kind==='wind'){this.play('air',t,1.1,.58,true);chirp(122,604,.58,.17,0,'triangle')}
  if(kind==='magnet'||kind==='charge'){chirp(440,880,.16,.16);chirp(660,1320,.18,.15,.11)}
  if(kind==='pick'||kind==='shield'||kind==='respawn'){chirp(622,988,.085);chirp(988,1244,.19,.18,.075)}
  if(kind==='boost'||kind==='pulse'){this.play('air',t,.87,.74,true);chirp(kind==='boost'?174:660,kind==='boost'?740:90,.68,.177,0,'triangle')}
  if(kind==='spin'||kind==='oil')chirp(480,60,.51,.122,0,'triangle')
  if(kind==='land'||kind==='crash')this.play('bonk',t,kind==='crash'?1.35:.58,.9,true)
  if(kind==='lap'||kind==='finish')for(let [i,f] of [523,659,784,1047].entries())chirp(f,0,.36,.217,i*.097,'triangle')
 }
}
