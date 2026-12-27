import {languages,importSummary} from './i18n.js';
import {demoPhotos,localPhotos,dispose} from './photos.js';
import {t as tr} from './i18n.js';
import {installMusic} from './music.js';
import {guide} from './guide.js';
import {Motion,clamp,selection,wrapDiff} from './core.mjs';
import {scene} from './scene.js';import {soft} from './soft.js';import {album} from './album.js';import {gestures} from './camera.js';import {scenery,letItSnow} from './winter.js';
const $=s=>document.getElementById(s),body=document.body,canvas=$('tree'),stage=$('stage'),help=$('help'),modes=[...document.querySelectorAll('[data-go]')];
const demos=demoPhotos(__DEMOS__);let items=demos,N=items.length,busy=false;
let mode=1,photo=album(items,()=>wake()),pointer=null,raf=0,lastTime=0,dirty=true,dirtyScene=true,toast,manualUntil=0,dragging=false,activeCamera;
const reduced=matchMedia('(prefers-reduced-motion:reduce)').matches;
const wind=new Motion(0,10.7),zoom=new Motion(0,14.6),yaw=new Motion(0,17),pos=new Motion(0,19);
let angles=2*Math.PI/Math.max(10,N);
function notice(message){const el=$('message');el.textContent=message;el.hidden=false;clearTimeout(toast);toast=setTimeout(()=>el.hidden=true,3800);}
let drawing=scene(canvas,Math.min(window.innerWidth,window.innerHeight)<610||matchMedia('(pointer:coarse)').matches);
if(!drawing){drawing=soft(canvas);canvas.dataset.renderer='canvas';}else canvas.dataset.renderer='webgl2';
function wake(all=false){dirty=true;if(all)dirtyScene=true;if(!raf&&!document.hidden){lastTime=0;raf=requestAnimationFrame(frame);}}
function frame(now){
 raf=0;const dt=lastTime?clamp((now-lastTime)/1000,.001,.056):1/60;lastTime=now;
 const prevSpread=wind.x,prevYaw=yaw.x;
 for(const x of [wind,zoom,yaw,pos])if(x.active){if(reduced&&!dragging)x.jump(x.goal);else x.step(dt);}
 if(dirtyScene||prevSpread!==wind.x||prevYaw!==yaw.x){canvas.dataset.frames=drawing.draw(wind.x,yaw.x);dirtyScene=false;}
 if(dirty||wind.active||zoom.active||pos.active||prevSpread!==wind.x){
  canvas.style.opacity=String(1-.66*wind.x-.24*zoom.x);$('shadow').style.opacity=String(zoom.x);
  photo.draw(pos.x,wind.x,zoom.x,mode);dirty=false;
 }
 const more=wind.active||zoom.active||yaw.active||pos.active;
 if(more){dirty=true;raf=requestAnimationFrame(frame);}else{body.dataset.motion='idle';body.dataset.photo=selection(pos.x,N)+1;body.dataset.yaw=yaw.x.toFixed(4);}
}
function redraw(){body.dataset.motion='moving';wake();}
function resize(){
 const w=innerWidth,h=innerHeight,head=document.querySelector('header').getBoundingClientRect(),foot=document.querySelector('footer').getBoundingClientRect();
 if(!w||!h)return;const pad=Math.min(13,h*.011);let top=head.bottom+pad,bottom=foot.top-pad;
 const height=bottom-top,unit=Math.min((w-8)/4.72,height/5.73),y0=top+height/2+.091*unit;
 scenery($('winter'),w,h);drawing.size(w,h,unit,y0);photo.fit(w,h,top,bottom);wake(true);
}
function manual(){manualUntil=performance.now()+1050;activeCamera?.pause();}
function change(next,byHand=false){
 if(!byHand)manual();if(next===mode)return;
 const from=mode;mode=next;body.dataset.mode=mode;
 if(next===3){const pick=Math.round(pos.x);pos.jump(pick);}
 else if(from===3||next===1)pos.to(Math.round(pos.x));
 wind.to(next===1?0:1);zoom.to(next===3?1:0);
 modes.forEach((b,k)=>b.setAttribute('aria-pressed',String(k+1===mode)));
 $('tip').textContent=[tr('左右拖动，旋转圣诞树'),tr('张掌停两侧连翻，回中停止 · 可拖动'),tr('左右滑动翻页，轻点收起')][mode-1];
 redraw();
}
function snap(){if(mode===2){const n=Math.round(pos.goal);yaw.to(yaw.goal-(n-pos.goal)*angles);pos.to(n);redraw();}}
function pan(steps){if(mode===1)return;pos.to(pos.goal+steps);yaw.to(yaw.goal-steps*angles);redraw();}
function turn(delta){manual();if(mode!==1&&N===1)return;if(mode===1){yaw.to(yaw.goal-delta*.48);}else if(mode===2){pan(Math.round(pos.goal)+delta-pos.goal);}else{pos.jump(Math.round(pos.goal)+delta);const el=$('frame');if(!reduced)el.animate([{opacity:.32,translate:delta*22+'px 0'},{opacity:1,translate:'0 0'}],{duration:230,easing:'ease-out'});}redraw();}
function pick(n){manual();pos.jump(pos.x+wrapDiff(n,pos.x,N));change(3);}
modes.forEach(b=>b.onclick=()=>change(+b.dataset.go));$('prev').onclick=()=>turn(-1);$('next').onclick=()=>turn(1);$('back').onclick=()=>change(2);
window.addEventListener('keydown',e=>{
 if(help.open||e.altKey||e.metaKey||e.ctrlKey)return;
 if('123'.includes(e.key)&&e.key.length===1)change(Number(e.key));
 else if(e.key==='ArrowRight'||e.key==='ArrowLeft')turn(e.key==='ArrowRight'?1:-1);
 else if(e.key==='Escape'&&mode!==1)change(mode-1);else return;e.preventDefault();
});
stage.addEventListener('pointerdown',e=>{
 if(pointer||e.button!==0)return;manual();pointer={id:e.pointerId,x:e.clientX,y:e.clientY,pos:pos.x,yaw:yaw.x,idPhoto:e.target.closest('[data-photo]')?.dataset.photo};
 stage.setPointerCapture(e.pointerId);stage.classList.add('hold');
});
stage.addEventListener('pointermove',e=>{
 if(!pointer||pointer.id!==e.pointerId)return;const dx=e.clientX-pointer.x;
 if(!dragging&&Math.abs(dx)<5)return;dragging=true;
 if(mode===1)yaw.to(pointer.yaw+dx/Math.min(innerWidth*.39,255)*Math.PI*.98);
 if(mode===2&&N>1){const diff=-dx/Math.max(55,photo.step);pos.to(pointer.pos+diff);yaw.to(pointer.yaw-diff*angles);}
 if(mode!==3)redraw();
});
function release(e){
 if(!pointer||e.pointerId!==pointer.id)return;let p=pointer;pointer=null;stage.classList.remove('hold');const dx=e.clientX-p.x,dy=e.clientY-p.y;
 if(e.type==='pointerup'){
  if(mode===3){if(Math.abs(dx)>34&&Math.abs(dx)>Math.abs(dy))turn(dx>0?-1:1);else if(!dragging&&Math.abs(dy)<10)change(2);}
  else if(mode===2&&!dragging&&Math.hypot(dx,dy)<10&&p.idPhoto!=null)pick(Number(p.idPhoto));
 }
 dragging=false;snap();
}
for(const type of ['pointerup','pointercancel','lostpointercapture'])stage.addEventListener(type,release);
function snow(on){body.classList.toggle('noSnow',!on);const el=$('snowBtn');el.setAttribute('aria-pressed',String(on));el.title=on?tr('暂停飘雪'):tr('开启飘雪');el.setAttribute('aria-label',el.title);}
letItSnow($('snow'));snow(!reduced);$('snowBtn').onclick=()=>snow(body.classList.contains('noSnow'));
activeCamera=gestures({change,mode:()=>mode,swivel:step=>{if(mode===2&&N>1)pan(Math.round(pos.goal)+step-pos.goal);},blocked:()=>busy||help.open||!!pointer||performance.now()<manualUntil,notice});
let reflow=0;function planResize(){if(!reflow)reflow=requestAnimationFrame(()=>{reflow=0;resize();});}
window.addEventListener('resize',planResize);window.visualViewport?.addEventListener('resize',planResize);
document.addEventListener('visibilitychange',()=>{if(document.hidden){cancelAnimationFrame(raf);raf=0;}else wake(true);});
canvas.addEventListener('webglcontextrestored',()=>wake(true));

function setAlbum(next){
 const previous=items;photo.destroy();items=next;N=next.length;angles=2*Math.PI/Math.max(N,10);
 pos.jump(0);photo=album(items,()=>wake());manual();change(2);resize();
 if(previous!==demos)dispose(previous);
 $('restore').hidden=next===demos;body.dataset.album=next===demos?'demo':'local';
 $('prev').disabled=$('next').disabled=N<2;
}
const picker=$('photos');
picker.addEventListener('click',manual);
picker.addEventListener('change',async()=>{
 if(busy||!picker.files?.length)return;const batch=Array.from(picker.files);picker.value='';busy=true;
 picker.disabled=$('restore').disabled=true;notice(tr('正在读取图片…'));
 try{const {items:loaded,skipped}=await localPhotos(batch);
  if(!loaded.length){notice(tr('请选择有效的 JPG、PNG、WebP、AVIF 或 GIF 图片，每张不超过 30 MB。'));return;}
  setAlbum(loaded);notice(importSummary(loaded.length,skipped));
 }finally{busy=false;picker.disabled=$('restore').disabled=false;}
});
$('restore').onclick=()=>{if(!busy){setAlbum(demos);notice(tr('已恢复演示图片'));}};
body.dataset.album='demo';
installMusic(notice);guide(manual);languages(()=>{
 $('message').hidden=true;photo.translate();resize();
});document.fonts.ready.then(planResize);
