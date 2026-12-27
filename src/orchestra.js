// Offline, deterministic synthesis. No recordings, soundfonts or network I/O.
import {score} from './score.js';
const HZ=32000,TAU=2*Math.PI, M=4096, mask=M-1;
const sine=Float32Array.from({length:M},(_,k)=>Math.sin(k*TAU/M));
const smooth=t=>t*t*(3-2*t);
function rng(s){return ()=>{s^=s<<13;s^=s>>>17;s^=s<<5;return (s>>>0)/4294967296;};}
// Section seating, amplitude, attack/release, section size, pitch spread, vibrato.
const desk={
 violin:[-.36,.110,.123,.25,6,10.5,10.7],seconds:[-.11,.079,.221,.37,5,10,8],
 viola:[.24,.085,.23,.34,5,10,8.8],cello:[.38,.1,.17,.32,4,7.5,8],bass:[.105,.112,.17,.33,3,6,5.5],
 horn:[-.09,.124,.159,.33,3,6.9,4],clarinet:[.16,.099,.096,.14,1,0,6],flute:[-.17,.083,.086,.17,1,0,10]
};
const resonances={violin:[[450,160,.68],[1020,340,.55],[2510,620,.74],[3310,500,.42]],
 viola:[[280,125,.65],[710,260,.6],[1530,370,.47],[2510,500,.39]],
 cello:[[168,56,.68],[363,111,.8],[832,290,.52],[1690,450,.52]],
 bass:[[94,37,.67],[195,70,.75],[392,135,.60],[950,340,.21]]};
// Wavetables are built from individual partials, band-limited per register.
function colour(name,f,variation,cache){
 const bucket=Math.floor(4*Math.log2(f/55)),key=name+':'+bucket+':'+variation;
 if(cache.has(key))return cache.get(key);
 const freq=55*2**((bucket+.5)/4),wave=new Float32Array(M),r=rng(22531+bucket*1211+variation*203);
 const formants=resonances[name==='seconds'?'violin':name],wind=name==='flute'||name==='clarinet';
 const partials=name==='horn'?[.7,1,.70,.32,.20,.13,.073,.052,.034,.025,.011]:name==='flute'?[1,.21,.093,.043,.014,.005]:[.96,.105,.65,.056,.34,.028,.143,.025,.041,.009,.026];
 const n=Math.min(Math.floor(12500/freq),formants?42:partials.length);
 for(let h=1;h<=n;h++){
  let q=freq*h,amp=0;
  if(formants){amp=.32;for(const [mid,band,g]of formants)amp+=g*Math.exp(-.5*((q-mid)/band)**2);
   amp*=h**(-.87)*(.85+.3*r())/(1+(q/(name==='bass'?1600:4200))**2);
   if(h===1)amp+=.33;
  }else amp=partials[h-1]*(.96+r()*.08)/(1+(q/(wind?4700:2500))**2);
  const offset=Math.floor(r()*M);for(let i=0;i<M;i++)wave[i]+=amp*sine[(offset+h*i)&mask];
 }
 let energy=0;for(const x of wave)energy+=x*x;
 const g=.69/Math.sqrt(energy/M);for(let i=0;i<M;i++)wave[i]*=g;
 cache.set(key,wave);return wave;
}
function bowed(n,at,f,L,R,random,waves){
 const [pan,gain,on,off,count,spread,vib]=desk[n.voice];
 const gate=Math.floor(n.duration*HZ),attack=Math.max(1,Math.floor(Math.min(on,n.duration*.32)*HZ)),release=Math.floor(Math.min(off,.075+n.duration*.65)*HZ);
 const sustain=Math.min(gate+release,L.length-at);if(sustain<1)return;
 const strength=n.level*gain/Math.sqrt(count)*Math.min(1.08,(480/f)**.24);
 for(let k=0;k<count;k++){
  const seat=count===1?0:k/(count-1)-.5;
  const shift=seat*spread*1.65+(random()-.5)*2.6;
  const step=f*(M/HZ)*2**(shift/1200),wave=colour(n.voice,f,k%3,waves);
  const balance=(pan+seat*.49+(.5-random())*.072+1)*Math.PI*.25;
  const left=Math.cos(balance)*strength,right=Math.sin(balance)*strength;
  const bow=1.8+random()*.85,breath=n.voice==='flute'?.026:n.voice==='clarinet'?.006:n.voice==='horn'?.003:.007;
  let phase=random()*M,vibPhase=random()*M,drift=random()*M,noise=0;
  const driftSpeed=M*(.44+.37*random())/HZ,vRate=(4.69+random()*1.13)*M/HZ,vAmount=(.77+.35*random())*vib*.0005776;
  const easeIn=Math.floor(Math.min(.22,n.duration*.44)*HZ),slide=(random()-.57)*.006;
  let gr=rng((random()*1e8)|1);
  for(let j=0;j<sustain;j++){
   const u=j/gate;
   let env=j<attack?smooth(j/attack):j<gate?1:1-smooth((j-gate)/release);
   env*=.916+.107*sine[(Math.floor(u*1610)+360)&mask]+.052*sine[drift&mask];
   const dip=j<easeIn?(1-j/easeIn):0;
   phase+=step*(1+slide*dip*dip+.00155*sine[drift&mask]+vAmount*(1-dip)*sine[vibPhase&mask]);
   if(phase>=M)phase-=M;drift+=driftSpeed;vibPhase+=vRate;
   const x=phase|0,v=wave[x]+(wave[(x+1)&mask]-wave[x])*(phase-x);
   const noiseIn=gr()-.5;noise+=(noiseIn-noise)*.51;
   const sample=env*(v+breath*(1+dip*bow)*(noiseIn-.68*noise));
   L[at+j]+=left*sample;R[at+j]+=right*sample;
  }
 }
}
// Each struck or plucked resonator has an independent amplitude and decay time.
const struck={
 celesta:[-.18,.134,.0048,[[1,1,.50],[1.002,.24,.39],[2.002,.18,.17],[3.016,.20,.23],[5.46,.073,.082],[8.94,.045,.047]]],
 chime:[.37,.072,.0032,[[1,1,.74],[1.002,.24,.61],[2.72,.19,.24],[4.113,.13,.14],[6.78,.057,.115]]],
 harp:[-.49,.105,.0052,[[1,.88,.35],[2.001,.50,.23],[3.004,.26,.18],[4.01,.085,.14],[5.03,.105,.063],[6.05,.047,.051],[7.08,.029,.032]]],
 pizz:[.34,.10,.008,[[1,.92,.142],[2,.56,.073],[3.01,.5,.041],[4,.12,.035],[5.02,.25,.024],[6,.09,.022]]],
 timpani:[.02,.156,.009,[[1,.83,.30],[1.49,.49,.23],[1.99,.32,.20],[2.55,.21,.125],[3.26,.17,.088],[4.14,.13,.051]]]
};
function strike(n,at,f,L,R,random){
 const [p,level,on,modes]=struck[n.voice],a=Math.floor(on*HZ);
 const drum=n.voice==='timpani',harp=n.voice==='harp',damp=Math.max(.69,Math.min(1.24,(420/f)**.25));
 const pan=(1+p+(random()-.5)*.22)*Math.PI/4,l=Math.cos(pan),r=Math.sin(pan);
 const power=n.level*level*(harp?damp:Math.min(1.08,damp**.57));
 for(const [ratio,amp,time]of modes){
  if(f*ratio>13600)continue;
  const step=M*f*ratio/HZ,decay=time*HZ*damp,fall=Math.exp(-1/decay),end=Math.min(L.length-at,Math.ceil(decay*6.8));
  let phase=random()*M,g=power*amp,transient=drum?.052:harp?.0035:0;
  const peakTime=1-1/(HZ*.031);
  for(let i=0;i<end;i++){
   const idx=phase|0,osc=sine[idx]+(sine[(idx+1)&mask]-sine[idx])*(phase-idx);
   const x=osc*g*(i>=a?1:smooth(i/a));L[at+i]+=x*l;R[at+i]+=x*r;
   phase+=step*(1+transient);if(phase>=M)phase-=M;transient*=peakTime;g*=fall;
  }
 }
}
function glitter(n,at,L,R,r){
 if(n.voice==='sleigh'){
  // Little pairs of differently tuned metal shells, not a sampled shaker.
  for(let hit=0;hit<8;hit++){
   const t=at+Math.floor(HZ*(.003+r()*.053)),f=(hit%2?5100:3040)+r()*2350;
   const decay=.019+r()*.042,d=Math.exp(-1/(decay*HZ)),step=M*f/HZ;
   let p=0,g=n.level*.018*(.47+r()*.63);const b=.27+r()*.51;
   const end=Math.min(L.length-t,Math.floor(HZ*decay*5));
   for(let i=0;i<end;i++){const y=g*(sine[p&mask]+.26*(r()-.5))*Math.min(1,i/36);L[t+i]+=y*b;R[t+i]+=y*(1-b);g*=d;p+=step;}
  }
 }else{
  const stop=Math.floor(n.duration*HZ),len=Math.min(L.length-at,stop+HZ);let a=0,b=0;
  for(let i=0;i<len;i++){
   const gain=n.level*.029*(i<stop?(i/stop)**3:Math.exp(-(i-stop)/(HZ*.19)));
   const x=r()-.5,y=r()-.5;a+=(x-a)*.54;b+=(y-b)*.54;L[at+i]+=(x-a)*gain;R[at+i]+=(y-b)*gain;
  }
 }
}
function hall(L,R){
 const taps=[1009,1201,1373,1499,1637,1793,1999,2111];
 const delay=taps.map(l=>new Float32Array(l)),lp=new Float64Array(8),head=new Uint32Array(8);
 const fb=taps.map(x=>Math.exp(-6.91*x/(HZ*2.13)));
 const earlyL=new Float32Array(2053),earlyR=new Float32Array(2053);
 let dcL=0,dcR=0;
 return (begin,end)=>{
  for(let i=begin;i<end;i++){
   const l=L[i],r=R[i];let sum=0;
   for(let k=0;k<8;k++){const v=delay[k][head[k]];lp[k]+=.61*(v-lp[k]);sum+=lp[k];}
   const e=i%2053;earlyL[e]=l;earlyR[e]=r;
   const a=earlyR[(e+1622)%2053]*.132+earlyL[(e+1076)%2053]*.11+earlyR[(e+490)%2053]*.063;
   const b=earlyL[(e+1506)%2053]*.128+earlyR[(e+839)%2053]*.099+earlyL[(e+257)%2053]*.077;
   // An orthogonal feedback network diffuses the tail, with air absorption.
   for(let k=0;k<8;k++){
    const dry=(k&1?l+a:r+b)*(k&2?-.264:.264);delay[k][head[k]]=dry+fb[k]*(lp[k]-sum*.25);if(++head[k]===taps[k])head[k]=0;
   }
   const x=l+a+.28*(lp[0]+lp[1]+lp[2]-lp[3]-lp[4]+lp[6]);
   const y=r+b+.28*(lp[5]+lp[7]-lp[2]+lp[3]-lp[4]+lp[0]);
   dcL+=.0038*(x-dcL);dcR+=.0038*(y-dcR);
   const edge=Math.min(1,i/(HZ*.022),(L.length-1-i)/(HZ*.58));const f=.91*smooth(edge);
   L[i]=f*Math.tanh((x-dcL)*1.73);R[i]=f*Math.tanh((y-dcR)*1.73);
  }
 };
}
export function render(onIntro){
 const song=score(),t=Math.round(song.length*HZ),split=Math.round(song.intro*HZ);
 const left=new Float32Array(t),right=new Float32Array(t),random=rng(704193),waves=new Map(),room=hall(left,right);
 let done=false;
 for(const n of song.notes){
  const start=Math.floor(n.time*HZ);
  if(!done&&start>=split){done=true;room(0,split);onIntro?.(left.slice(0,split),right.slice(0,split),HZ);}
  const f=440*2**((n.midi-69+n.detune*.01)/12);
  if(desk[n.voice])bowed(n,start,f,left,right,random,waves);
  else if(struck[n.voice])strike(n,start,f,left,right,random);
  else glitter(n,start,left,right,random);
 }
 room(split,t);return {left,right,hz:HZ};
}
