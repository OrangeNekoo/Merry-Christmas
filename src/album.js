import {layout} from './photos.js';
import {photoLabel} from './i18n.js';
import {clamp,wrapDiff,selection} from './core.mjs';
const $=s=>document.getElementById(s);
export function album(items,invalidate){
 const stage=$('album'),frame=$('frame'),big=$('large'),aim=$('point'),back=$('back'),pager=$('pager'),num=$('index');
 const n=items.length, cards=[];let prepared=false,active=-1,bigId=-1,metrics;
 const flecks=[[0,10,15],[5,0,11],[26,1,8],[50,-2,9],[81,1,12],[100,2,16],[102,15,10],[98,44,12],[100,75,8],[101,98,17],[88,100,8],[70,102,11],[32,100,8],[3,99,17],[-2,87,10],[0,69,9],[-2,32,8],[98,60,6]];
 const stars=flecks.map(([x,y,s],i)=>`<i style="left:${x}%;top:${y}%;font-size:${s}px;animation-delay:-${.32*i}s"></i>`).join('');
 function prep(){if(prepared)return;prepared=true;
  frame.querySelector('.stars').innerHTML=stars;
  for(let i=0;i<n;i++){
   const el=document.createElement('div');el.className='card';el.dataset.photo=i;const img=new Image();img.alt='';img.draggable=false;img.onload=()=>{if(!items[i].thumb&&img.naturalHeight){items[i].ratio=img.naturalWidth/img.naturalHeight;invalidate();}};img.src=items[i].thumb||items[i].url;const g=document.createElement('div');g.className='stars';el.append(img,g);stage.append(el);cards.push(el);
  }
 }
 function fit(w,h,top,bottom){
  const space=bottom-top,wide=w>h*1.32&&h<560, phone=w<739&&h>500;
  const middle=(top+bottom)*.5, pad=wide?15:16;
  const pH=wide?33:44,py=bottom-pH-2;
  const showH=Math.max(72,py-top-pad*2),showW=w-(phone?50:110);
  let size=Math.max(48,Math.min(246,Math.min(h/2-top,py-h/2)*1.66,w*(phone?.41:.27),space*.43));
  const countY=wide?bottom-pH-1:bottom-pH-6;
  metrics={w,h,top,bottom,mid:middle,space,size,phone,wide,py:countY,showH,showW,showCy:(top+py)/2};
  pager.style.top=countY+'px';
 }
 function select(i){
  if(i===active)return;
  if(active>=0){cards[active].classList.remove('ready');cards[active].lastChild.replaceChildren();}
  active=i;cards[active].classList.add('ready');cards[active].lastChild.innerHTML=stars;
  num.textContent=String(i+1).padStart(2,'0')+' / '+n;
 }
 function draw(pos,spread,zoom,mode){
  const {w,h,size,space,phone,wide,top,py,showH,showW,showCy}=metrics;
  const t=clamp((spread-.09)/.88),q=clamp(zoom),open=mode===3;
  const idx=selection(pos,n);
  stage.style.display=t>.001&&q<.998?'block':'none';pager.hidden=mode===1;back.hidden=!open;
  if(mode!==1||t>.001||q>.001){prep();select(idx);}
  aim.style.opacity=(clamp((t-.71)/.29)*(1-clamp(q*2))).toFixed(3);
  const centerX=w*.5,cy=h*.5;
  if(t>.001&&q<.998){
   for(let k=0;k<n;k++){
    const el=cards[k],v=Math.abs(wrapDiff(k,pos,n)),phase=k*2.39996;
    const {x:dx,y:dy,scale:sc,alpha,angle:tilt}=layout(k,pos,n,w,Math.min(cy-top,py-cy),size);
    const ratio=clamp(items[k].ratio,.53,1.84),long=ratio>1?size*1.14:size;
    const W=Math.round(ratio>1?long:long*ratio)+10,H=Math.round(ratio>1?long/ratio:long)+15;
    const tx=centerX+dx*t+Math.sin(phase)*size*.77*(1-t),ty=cy+dy*t+Math.cos(phase)*size*(1-t),scale=(.055+.945*t)*sc*(1-.25*q);
    const turn=(1-t)*Math.sin(phase)*110+Math.min(1,v)*Math.sin(phase+1.7)*9;
    if(el.offsetW!==W||el.offsetH!==H){el.style.width=W+'px';el.style.height=H+'px';el.offsetW=W;el.offsetH=H;}
    el.style.transform=`translate3d(${tx-W/2}px,${ty-H/2}px,0) scale(${scale}) rotate(${turn}deg) rotateY(${tilt}deg)`;
    el.style.opacity=(alpha*t*t*(1-clamp(q*(idx===k?2.7:1.62)))).toFixed(3);el.style.zIndex=String(Math.round(55-v*3));
    el.style.pointerEvents=mode===2&&alpha>.25&&t>.8?'auto':'none';
   }
  }
  if(q>0||open){
   const ratio=items[idx].ratio;let iw=Math.min(showH*ratio,showW),ih=iw/ratio;
   const thick=phone?12:18;
   if(bigId!==idx){bigId=idx;big.src=items[idx].url;big.alt=photoLabel(idx+1);}
   frame.style.display='block';frame.style.width=iw+thick+'px';frame.style.height=ih+thick+'px';
   frame.style.top=cy+(showCy-cy)*q+'px';frame.style.opacity=String(clamp(q*2.7));
   const from=Math.min(.91,size/(ratio>1?iw/1.12:ih));frame.style.transform=`translate(-50%,-50%) scale(${from+(1-from)*q})`;
   back.style.left=Math.min(w-(phone?44:51),centerX+iw/2+(wide?12:16))+'px';back.style.top=Math.max(top-10,showCy-ih/2-12)+'px';
  }else{frame.style.display='none';}frame.setAttribute('aria-hidden',!open);
 }
 return {fit,draw,translate(){if(bigId>=0)big.alt=photoLabel(bigId+1);},destroy(){for(const el of cards){el.firstChild.onload=null;el.firstChild.removeAttribute('src');}stage.replaceChildren();big.removeAttribute('src');big.alt='';frame.style.display='none';},get index(){return active;},get step(){return Math.min(metrics.w*.35,metrics.size*.92);}};
}
