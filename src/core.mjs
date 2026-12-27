export const clamp=(v,lo=0,hi=1)=>Math.min(hi,Math.max(lo,v));
export const mod=(v,n)=>((v%n)+n)%n;
export const selection=(position,n)=>mod(Math.round(position),n);
export const wrapDiff=(i,current,n)=>mod(i-current+n/2,n)-n/2;
export class Motion {
 constructor(value,omega=12){this.x=value;this.goal=value;this.omega=omega;this.v=0;}
 get active(){return this.goal!==this.x||this.v!==0;}
 to(v){this.goal=v;}
 jump(v){this.goal=this.x=v;this.v=0;}
 step(dt){
  if(!this.active)return this.x;
  // Exact critically damped spring. Keep velocity and position if redirected.
  const w=this.omega, y=this.x-this.goal, a=this.v+w*y, decay=Math.exp(-w*dt);
  this.x=this.goal+(y+a*dt)*decay;
  this.v=(this.v-w*a*dt)*decay;
  if(Math.abs(this.x-this.goal)<.00045&&Math.abs(this.v)<.006)this.jump(this.goal);
  return this.x;
 }
}
export class Gate {
 constructor(){this.reset();}
 reset(){this.candidate=null;this.stable=null;this.last=-Infinity;this.since=0;this.count=0;this.missed=0;}
 push(p,now){
  if(now-this.last>300)this.reset();
  if(!p){if(++this.missed>1){this.candidate=null;this.count=0;}return null;}
  this.last=now;this.missed=0;
  if(p!==this.candidate){this.candidate=p;this.since=now;this.count=1;return null;}
  this.count++;
  // Require either three agreeing frames or two adequately spaced slow frames.
  const age=now-this.since,delay=p==='pinch'?82:110;
  if(p!==this.stable&&age>=delay&&(this.count>=3||age>=120)){this.stable=p;return p;}
  return null;
 }
}
function valid(p){return Array.isArray(p)&&p.length===21&&p.every(v=>v&&Number.isFinite(v.x)&&Number.isFinite(v.y)&&Number.isFinite(v.z??0));}
export const mirrorPalm=p=>1-(p[0].x+p[5].x+p[9].x+p[13].x+p[17].x)/5;
export function recognize(p,holding=false,aspect=1,world=null,label=null){
 if(!valid(p)||!Number.isFinite(aspect)||aspect<=0)return null;
 const metric=(l,r,z)=>(a,b)=>Math.hypot((l[a].x-l[b].x)*r,l[a].y-l[b].y,((l[a].z??0)-(l[b].z??0))*r*z);
 const flat=metric(p,aspect,0),depth=valid(world)?metric(world,1,1):metric(p,aspect,.73);
 const span=Math.max(flat(5,17),flat(0,9)*.88),size=Math.max(depth(5,17),depth(0,9)*.88);
 if(span<.052||size<.0001||p[9].x<0||p[9].x>1||p[9].y<0||p[9].y>1)return null;
 let extended=0,folded=0;
 for(const m of [5,9,13,17]){
  const tip=m+3,pip=m+1;
  const straight=depth(m,tip)/(depth(m,pip)+depth(pip,m+2)+depth(m+2,tip)+1e-7);
  const reach=(depth(0,tip)-depth(0,pip))/size;
  if(straight>.835&&reach>.106)extended++;
  else if(straight<.75||reach<-.042)folded++;
 }
 const gap=depth(4,8)/size,screenGap=flat(4,8)/span;
 const name=label?.categoryName,score=label?.score||0;
 const palm=name==='Open_Palm'&&score>=.57,fist=name==='Closed_Fist'&&score>=.56;
 const shortIndex=depth(0,8)<size*1.31&&depth(8,5)<size*.46;
 // A curled thumb inside a fist is not a pinch. Check both projection and
 // world depth so a thumb merely crossing the index does not grab a print.
 if((fist&&folded>=2&&extended===0&&shortIndex)||(folded===4&&shortIndex))return 'fist';
 const touching=gap<(holding?.43:.305)&&screenGap<(holding?.45:.30);
 if(touching&&!shortIndex&&(extended>=1||depth(0,8)>size*1.24||depth(5,8)>size*.38))return 'pinch';
 if(name&&name!=='None'&&name!=='Open_Palm'&&name!=='Closed_Fist'&&score>=.65)return null;
 if(fist&&folded>=2&&extended<=1)return 'fist';
 if(folded>=3&&extended===0&&depth(0,8)<size*1.38&&depth(0,12)<size*1.49&&!palm)return 'fist';
 if((extended>=3||(palm&&extended>=2&&folded<=1))&&!fist&&gap>.42&&screenGap>.32)return 'open';
 return null;
}
// Position in the mirrored preview, never hand velocity, controls direction.
export const SIDE=.34;
export class SidePager{
 constructor(){this.reset();}
 reset(){this.side=0;this.last=-Infinity;this.since=0;this.next=0;this.steps=0;this.x=null;}
 update(x,now){
  if(!Number.isFinite(x)||x<0||x>1){this.reset();return 0;}
  if(now-this.last>310||now<this.last)this.reset();
  this.last=now;
  // The centre is a hard brake. It bypasses position smoothing entirely.
  if(Math.abs(x-.5)<=.12){this.reset();this.x=x;return 0;}
  this.x=x;const dir=x<.5?-1:1;
  if(dir!==this.side){
   this.side=0;this.steps=0;
   if(x>SIDE&&x<1-SIDE)return 0;
   this.side=dir;this.since=now;this.next=now+190;return 0;
  }
  if(now<this.next)return 0;
  this.steps++;
  const ms=this.steps===1?800:(this.steps<4?670:570);
  this.next=Math.max(now+ms*.72,this.next+ms);return dir;
 }
}
export function tourState(store){
 const key='xinsu.christmas.side-pager.tour.v1';let first=true;
 try{first=store?.getItem(key)!=='done';}catch{}
 return {first,finish(){try{store?.setItem(key,'done');}catch{}}};
}
