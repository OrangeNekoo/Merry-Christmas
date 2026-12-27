import {Vector3 as V} from 'three';
import {clamp} from './core.mjs';
export const TAU=2*Math.PI;
export function seed(n){return ()=>{n=(Math.imul(n,1664525)+1013904223)>>>0;return n/4294967296;};}
const radial=(a,r,y=0)=>new V(Math.sin(a)*r,y,Math.cos(a)*r);
export function radius(y){return .105+2.04*Math.pow(clamp((2.16-y)/4.04),.87);}
export function makeFir(small){
 const r=seed(230192),j=()=>r()-.5, sin=Math.sin, cos=Math.cos, top=2.24;
 const cap=small?178000:298000;
 const a=new Float32Array(cap*3),d=new Float32Array(cap*3),tint=new Uint8Array(cap*3),width=new Float32Array(cap),group=new Float32Array(cap*4);
 let count=0,gx=0,gy=0,gz=0,gi=0;
 const baubles=[],bulbs=[],cord=[],halo=[];
 // Stagger adjacent rings, preserve air around a hanging bauble.
 for(let layer=0;layer<9;layer++){
  const y=-1.66+layer*.425, n=[16,15,14,13,12,10,8,6,4][layer];
  for(let k=0;k<n;k++){
   let angle=TAU*(k+j()*.4)/n+layer*2.37+.1;
   const h=y+j()*.21,sz=(.09+.063*r())*(1-.038*layer),rr=radius(h)*(.915+.085*r())+.058;
   const point=radial(angle,rr,h),kind=[0,1,0,2,1,0,3,1,2,0,1][(k*3+layer*7)%11];
   if(baubles.some(b=>b.point.distanceTo(point)<b.sz+sz+.094))continue;
   baubles.push({point,sz,kind,angle,phase:r(),spin:j()*1.4,drop:.07+.085*r()});
  }
 }
 // A continuous dark cable; equally spaced points follow its actual arc length.
 let len=.1;
 for(let i=0;i<=1200;i++){
  const t=i/1200,an=t*TAU*6.35-.5;
  const y=1.96-3.83*t-.095*cos(an*4+.9)-.041*cos(an*7-2*t),rr=radius(y)*(.955+.029*cos(3*an))+.056;
  const point=radial(an,rr,y);
  if(i)len+=point.distanceTo(cord[i-1]);cord.push(point);
  if(len>.203+r()*.055){
   len=0;let p=point.clone().add(radial(an,.028+j()*.054,j()*.071));
   if(baubles.some(b=>b.point.distanceTo(p)<b.sz+.052))continue;
   bulbs.push({point:p,sz:.019+r()*.014,phase:r(),spark:r()<.115});
  }
 }
 const layers=Array.from({length:60},()=>[]);
 for(const b of bulbs){const i=Math.round((b.point.y+2.8)*10);for(let k=i-2;k<=i+2;k++)layers[k]?.push(b.point);}
 function pin(base,v,w,cr,cg,cb){
  if(count>=cap)throw Error('Needle buffer full');const k=count*3,m=count*4;
  a[k]=base.x;a[k+1]=base.y;a[k+2]=base.z;d[k]=v.x;d[k+1]=v.y;d[k+2]=v.z;width[count]=w;
  tint[k]=Math.min(255,cr);tint[k+1]=Math.min(255,cg);tint[k+2]=Math.min(255,cb);
  group[m]=gx;group[m+1]=gy;group[m+2]=gz;group[m+3]=gi;count++;
 }
 const up=new V(0,1,0);
 function spray(base,tip,amount,fresh,leader=0){
  amount=Math.ceil(amount*(small?.32:.42));
  const vec=tip.clone().sub(base),lng=vec.length(),axis=vec.clone().normalize();
  const lateral=new V().crossVectors(axis,up);if(lateral.lengthSq()<.001)lateral.set(1,0,0);lateral.normalize();
  const normal=new V().crossVectors(lateral,axis).normalize();
  const mood=.88+r()*.24,variant=j(),shift=r()*6;
  let burn=0;const mid=base.clone().lerp(tip,.68);const row=layers[Math.round((mid.y+2.8)*10)];
  if(row)for(const l of row){const dd=mid.distanceToSquared(l);if(dd<.063)burn+=.0022/(dd+.0024);}
  const outer=clamp(Math.hypot(mid.x,mid.z)/(radius(mid.y)+.076)), edge=outer*outer;
  const sunshine=clamp(.015+.81*edge+fresh*.11+variant*.17);
  const bright=(.35+sunshine*.67)*mood;
  pin(base,vec,leader?.015:.008,64*bright,55*bright,28*bright);
  const pos=new V(),needle=new V();
  for(let i=0;i<amount;i++){
   const u=(i+r())/amount, theta=shift+i*2.39996+j()*.54,p=cos(theta),q=sin(theta);
   const rising=.046*u*u*lng,bend=(1-u)*u*.035;
   pos.copy(base).addScaledVector(vec,u);pos.y+=rising+bend;
   const siz=(.068+r()*.078)*(.65+.36*sin(u*2.47+.52))*(leader?.97:1);
   const forward=.31+.54*u+.22*r();needle.copy(axis).multiplyScalar(siz*forward).addScaledVector(lateral,p*siz*.87).addScaledVector(normal,q*siz*.71);
   needle.y+=siz*(.3+r()*.26);
   const light=bright*(.56+.54*r()+.28*u+.13*q),frost=(u>.72&&q>0&&r()<.26)?20*r()*edge:0;
   const olive=variant*9+fresh*4,warm=burn*(.5+r()*.8);
   pin(pos,needle,(small?.0132:.0101)*(.67+.63*r()),(21+sunshine*22+olive)*light+97*warm+frost,(67+sunshine*48+olive)*light+45*warm+frost,(48+sunshine*24-olive)*light+6*warm+frost);
  }
 }
 let nBranches=0;
 for(let level=0;level<14;level++){
  const f=level/14,y0=-1.65+f*3.96,n=Math.round(17-10*f),whorl=level*2.4;
  for(let k=0;k<n;k++){
   const an=whorl+TAU*(k+.44*j())/n, dir=radial(an,1),side=radial(an+Math.PI/2,1);
   const y=y0+j()*.19, L=radius(y)*(.904+r()*.178),sag=(.18+.17*r())*(1-f)-.175*f,sweep=j()*.23, curl=.095+.14*r();
   function stem(t){const p=dir.clone().multiplyScalar(L*t).addScaledVector(side,(sweep*t+.042*sin(t*5))*L*t);p.y=y-sag*t-.105*sin(t*2.65)+curl*t**5;return p;}
   let g=stem(.66);gx=g.x;gy=g.y;gz=g.z;gi=r();nBranches++;
   const pairs=Math.ceil(5+L*5.7),start=.08+r()*.12;
   for(let u=0;u<pairs;u++){
    const t=start+(.916-start)*(u/pairs),progress=1-t;
    const src=stem(t),next=stem(t+1/pairs);
    spray(src,next,small?13:22,.22,1);
    for(let sign=-1;sign<=1;sign+=2){
     const s=src.clone().lerp(next,r()*.43),wide=(.66+.48*r())*(.09+.245*Math.pow(L,.74))*Math.pow(progress,.56);
     const tip=s.clone().addScaledVector(dir,Math.min(L*(1.06-t),wide*(.73+r()*.68))).addScaledVector(side,sign*wide);
     tip.y+=.04+j()*.205+.073*t+.115*f;
     const n=Math.ceil((small?18:30)+wide*(small?49:94));spray(s,tip,n,.43+.16*r());
     if(wide>.124){
      const fork=s.clone().lerp(tip,.42+r()*.27),end=fork.clone().addScaledVector(dir,.063+wide*.33).addScaledVector(side,sign*(.045+wide*.39));
      end.y+=.056+.081*r();spray(fork,end,small?17:27,.66);
     }
    }
    if(u%2===0){const sp=src.clone().addScaledVector(dir,.093+.13*r()).addScaledVector(side,.125*j());sp.y+=.13+.19*r();spray(src,sp,small?31:48,.54);}
   }
   spray(stem(.88),stem(1),small?43:64,.91,1);
  }
 }
 gx=0;gy=2;gz=0;gi=.77;
 for(let i=0;i<12;i++){const h=i/12;const p=radial(i*2.4,.24*(1-h)+.025,2+h*.245);spray(new V(0,1.84+h*.26,0),p,46,.84);}
 spray(new V(0,1.94,0),new V(0,top,0),85,.86,1);
 return {a:a.subarray(0,count*3),d:d.subarray(0,count*3),width:width.subarray(0,count),tint:tint.subarray(0,count*3),group:group.subarray(0,count*4),count,baubles,bulbs,cord,nBranches};
}
