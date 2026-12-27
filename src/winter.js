import {seed,TAU} from './fir.js';
const tau=TAU;
function disk(c,x,y,r,color){c.beginPath();c.arc(x,y,r,0,tau);c.fillStyle=color;c.fill();}
function seg(c,x,y,X,Y,t,color){c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.lineWidth=t;c.strokeStyle=color;c.stroke();}
function glow(c,x,y,s,color){const g=c.createRadialGradient(x,y,0,x,y,s);g.addColorStop(0,color);g.addColorStop(1,'rgba(255,254,239,0)');disk(c,x,y,s,g);}
function spark(c,x,y,sz,color,k=1){c.save();c.translate(x,y);c.scale(sz*k,sz);c.beginPath();c.moveTo(0,-1);for(let i=0;i<4;i++){c.quadraticCurveTo(.09,-.079,.77,0);c.rotate(Math.PI/2);c.scale(1,1);if(i===0||i===2){c.lineTo(0,-1);}}c.closePath();c.fillStyle=color;c.fill();c.restore();}
function jewel(c,x,y,r,red){
 c.save();c.translate(x,y);c.scale(r,r);const g=c.createRadialGradient(-.39,-.5,.035,0,0,1);
 const colors=red?['#fff5da','#ff9374','#ed3938','#bd0e21','#850d12','#690d0c','#ed634b']:['#ffffed','#fff8c8','#ffe098','#eab44e','#be7925','#955519','#f4c26e'];
 [0,.075,.24,.48,.78,.93,1].forEach((t,i)=>g.addColorStop(t,colors[i]));disk(c,0,0,1,g);
 c.lineWidth=.046;c.strokeStyle='#fff6bc99';c.beginPath();c.arc(0,0,.875,2.57,4.1);c.stroke();disk(c,.53,.46,.08,'#ffdc9cbd');disk(c,-.4,-.51,.11,'#fffef4');c.restore();
}
function corners(c,w,h,side){
 const r=seed(side?55124:748),scale=Math.min(w*.00084,h*.00142);c.save();if(side){c.translate(w,0);c.scale(-1,1);}c.scale(scale,scale);
 const small=w<635, L=small?180:263;
 // Fine pendants hang from the canopy, behind the needles.
 for(const [x,y,s,red] of (side?[[48,197,18,0],[134,120,13,1],[183,94,8,0]]:[[57,167,20,1],[123,119,14,0],[196,97,8,0]])){
  const X=x*(small?.74:1);seg(c,X,0,X,y-s,1.05,'#c8923c');
  for(let j=0;j<3;j++)disk(c,X,y-s-16-j*10,1.78-j*.32,'#d5a94e');
  c.strokeStyle='#b98632';c.lineWidth=1;c.beginPath();c.arc(X,y-s-5,s*.102,0,tau);c.stroke();c.fillStyle='#b68539';c.fillRect(X-.195*s,y-s-4,.39*s,6);
  for(let j=-1;j<2;j++)seg(c,X+s*.1*j,y-s-4,X+s*.1*j,y-s+1,1,'#ffda79');
  if(s>10)jewel(c,X,y,s,red);else spark(c,X,y,s*1.68,'#d8a24c');
 }
 const warm=[];
 function sprig(x,y,an,len,front){
  let dx=Math.cos(an),dy=Math.sin(an),V=x+dx*len,Y=y+dy*len;
  seg(c,x,y,V,Y,1.75,'#6c5228');
  for(let i=0;i<100;i++){
   const t=r(),a=an+(r()-.5)*(1.4+1.55*(1-t)),m=(11+r()*21)*(1.13-.43*t),bx=x+t*dx*len,by=y+t*dy*len;
   let light=26+Math.round(27*front+50*r()+23*t),blue=light*.58;
   seg(c,bx,by,bx+m*Math.cos(a),by+m*Math.sin(a),.55+1.53*r(),`rgb(${light*.51},${light},${blue})`);
  }
  if(r()>.62)warm.push([V-8*dx,Y-9*dy]);
 }
 function branch(x,y,X,Y,z){let A=Math.atan2(Y-y,X-x);seg(c,x,y,X,Y,4,'#82532a');
  const n=Math.ceil(Math.hypot(Y-y,X-x)/12);for(let i=0;i<n;i++){
   let t=i/n;for(let k=-1;k<=1;k+=2){let a=A+k*(.26+.63*r());sprig(x+t*(X-x),y+t*(Y-y),a,20+44*r()*(1.25-.79*t),z);}
  }sprig(X,Y,A,31,z);
 }
 branch(-23,-18,L-40,-12,0);branch(-19,-7,-17,132,0);branch(-64,16,73,50,.5);branch(-8,-30,L*.57,27,.7);
 branch(-19,-31,8,98,1);branch(28,-24,L*.74,-3,1);branch(-20,-28,106,5,1);
 for(const [x,y] of warm){glow(c,x,y,18,'#ffb938cd');disk(c,x,y,2.08,'#fff3b9');}
 for(const [x,y]of (side?[[29,64],[88,30],[170,13]]:[[39,44],[14,94],[131,20]])){
  for(let k=0;k<3;k++)jewel(c,x+Math.cos(k*2.1)*7,y+Math.sin(k*2.1)*7,5.3+2.5*r(),true);
 }
 c.restore();
}
function flake(c,x,y,s,angle,tint){c.save();c.translate(x,y);c.rotate(angle);c.lineCap='round';c.beginPath();for(let i=0;i<6;i++){c.rotate(Math.PI/3);c.moveTo(0,0);c.lineTo(0,s);for(let d of [-1,1]){c.moveTo(0,.56*s);c.lineTo(d*.265*s,.8*s);c.moveTo(0,.33*s);c.lineTo(d*.13*s,.47*s);}}c.strokeStyle=tint;c.lineWidth=Math.max(.7,s*.062);c.stroke();c.restore();}
export function scenery(canvas,w,h){
 const dpr=Math.min(devicePixelRatio||1,2),c=canvas.getContext('2d');canvas.width=w*dpr;canvas.height=h*dpr;c.scale(dpr,dpr);const r=seed(991),H=h*.79;
 const g=c.createRadialGradient(w*.49,h*.34,0,w*.5,h*.43,Math.max(w,h)*.68);
 g.addColorStop(0,'#fffdf4');g.addColorStop(.42,'#fbf5e9');g.addColorStop(.74,'#f5eada');g.addColorStop(1,'#f4dfbf');c.fillStyle=g;c.fillRect(0,0,w,h);
 for(let k=0;k<155;k++){
  const x=r()*w,y=r()*h,s=r()**3*23+1;disk(c,x,y,s,`rgba(255,255,255,${.16+r()*.33})`);if(s>13)glow(c,x,y,s*1.9,'#fffdfa64');
 }
 // Distant evergreens in three planes of warm mist.
 function tree(x,y,z,shade){
  const wid=z*(.15+.094*r());c.fillStyle=shade; c.beginPath();c.moveTo(x,y-z);
  for(let side of [1,-1]){
   if(side===-1)c.moveTo(x,y-z);
   for(let level=0;level<14;level++){
    const t=(level+1)/14,yy=y-z+t*z,ww=wid*(.06+.97*t)*(.7+.4*r());
    for(let j=0;j<6;j++)c.lineTo(x+side*ww*(.31+j*.122+(r()-.5)*.18),yy-(5-j)*.012*z-r()*.032*z);
    c.lineTo(x+side*ww*.34,yy-z*.037);}
   c.lineTo(x,y);c.lineTo(x,y-z);
  }c.fill();
 }
 for(let layer=0;layer<3;layer++){
  c.globalAlpha=[.11,.15,.18][layer];
  for(let i=0;i<Math.max(38,Math.round(w/10));i++){
   let x=r()*w,edge=Math.abs(x/w-.5)*2,y=h*(.79+.046*layer+.023*r()-.031*edge);
   if(edge<.25)continue;
   tree(x,y,h*(.065+r()*.17*(.4+edge**3)+layer*.025)*Math.min(1,w/h+.31),['#b7ad92','#bcbba1','#9ea895'][layer]);
  }c.globalAlpha=1;
  let fog=c.createLinearGradient(0,h*(.58+.062*layer),0,h*(.81+.047*layer));fog.addColorStop(0,'#fffdf600');fog.addColorStop(1,'#fffdf6de');c.fillStyle=fog;c.fillRect(0,0,w,h);
 }
 for(let i=0;i<3;i++){
  c.beginPath();const y=H+i*h*.038;c.moveTo(0,y);c.bezierCurveTo(.27*w,y+(i%2?-.065:.048)*h,.62*w,y+.082*h,w,y-(.031-i*.014)*h);c.lineTo(w,h);c.lineTo(0,h);c.closePath();
  const snow=c.createLinearGradient(0,y-.02*h,0,h);snow.addColorStop(0,'#fffef9');snow.addColorStop(1,i===2?'#f9f6ed':'#f2ebde');c.fillStyle=snow;c.fill();
 }
 for(let k=0;k<70;k++){
  const x=r()*w,y=(r()*.78+.06)*h,s=1+r()**2*6;if(Math.abs(x-w/2)<Math.min(155,w*.3)&&y<h*.18)continue;
  if(k%4===0)spark(c,x,y,s+2,'#dfb457aa');else disk(c,x,y,r()*1.4+.42,'#d0a45388');
 }
 const q=Math.min(1.2,h/800,w/735);
 for(const [x,y,s]of [[.135,.294,21],[.237,.485,11],[.075,.621,14],[.82,.379,20],[.939,.553,12],[.76,.218,9],[.305,.226,8]])flake(c,x*w,y*h,s*q,.2+8*r(),'rgba(193,143,62,.45)');
 corners(c,w,h,0);corners(c,w,h,1);
}
export function letItSnow(el){
 const r=seed(724);let out='';const total=Math.min(170,Math.floor(innerWidth*.08+52));
 for(let i=0;i<total;i++){
  const s=1.5+7.6*r()**3, dur=(16+r()*18)/(s*.124+.68);
  out+=`<i style="left:${(101*r()).toFixed(2)}%;width:${s.toFixed(1)}px;animation-duration:${dur.toFixed(2)}s;animation-delay:-${(dur*r()).toFixed(2)}s;opacity:${(.29+r()*.7).toFixed(2)};--dx:${Math.round(100*r()-50)}px;${s>6?'filter:blur(1px)':''}"></i>`;
 }el.innerHTML=out;
}
