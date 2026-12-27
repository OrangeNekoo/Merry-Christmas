import {t as tr} from './i18n.js';
// Web Audio owns the clock. Neither the gallery's animation loop nor hand tracking
// is used to time the score. Suspending the clock keeps its exact place in the tune.
export function installMusic(notice){
 const button=document.getElementById('musicBtn'),key='xinsu.christmas.music.v1';
 let enabled=false,auto=true,session=null,fadeTimer=0;
 try{auto=localStorage.getItem(key)!=='off';}catch{}
 function paint(){
  const playing=enabled&&session?.ready&&session.ctx.state==='running'&&!document.hidden;
  const name=enabled?tr('暂停音乐'):tr('播放音乐');
  button.setAttribute('aria-label',name);button.setAttribute('aria-pressed',String(enabled));
  button.dataset.music=playing?'playing':enabled?'waiting':'paused';
  button.title=(enabled?tr('暂停音乐 · 雪落杉梢（M）'):tr('播放音乐 · 雪落杉梢（M）'));
 }
 function fault(s){
  if(s!==session)return;
  session=null;enabled=false;auto=false;clearTimeout(fadeTimer);
  if(s){s.worker?.terminate();URL.revokeObjectURL(s.url);s.ctx.onstatechange=null;s.ctx.close().catch(()=>{});}
  paint();notice(tr('音乐未能启动，可轻点音符重试。相册和手势不受影响。'));
 }
 function fade(s,to,sec){
  const t=s.ctx.currentTime,g=s.master.gain;
  g.cancelScheduledValues(t);g.setValueAtTime(g.value,t);g.linearRampToValueAtTime(to,t+sec);
 }
 function schedule(s,{type,left,right,hz}){
  const ctx=s.ctx,buffer=ctx.createBuffer(2,left.length,hz);
  buffer.copyToChannel(left,0);buffer.copyToChannel(right,1);
  const src=ctx.createBufferSource();src.buffer=buffer;src.connect(s.master);
  if(type==='intro'){
   // Align the second source on a sample boundary, not a JavaScript timer.
   const t=(Math.ceil(ctx.currentTime*ctx.sampleRate)+Math.ceil(.055*ctx.sampleRate))/ctx.sampleRate;
   s.offset=left.length/hz;s.join=t+s.offset;s.ready=true;
   if(enabled&&!document.hidden){const g=s.master.gain;g.cancelScheduledValues(ctx.currentTime);g.setValueAtTime(0,ctx.currentTime);g.linearRampToValueAtTime(.28,t+.07);g.linearRampToValueAtTime(.64,t+.82);}
   src.start(t);paint();return;
  }
  src.loop=true;src.loopStart=0;src.loopEnd=buffer.duration;
  const late=s.join<ctx.currentTime+.01;
  if(late&&enabled&&!document.hidden){s.master.gain.setValueAtTime(0,ctx.currentTime);s.master.gain.linearRampToValueAtTime(.64,ctx.currentTime+.3);}
  src.start(late?ctx.currentTime+.018:s.join,s.offset);
  s.worker.terminate();s.worker=null;URL.revokeObjectURL(s.url);
 }
 function create(){
  const Audio=window.AudioContext||window.webkitAudioContext;
  const ctx=new Audio({latencyHint:'playback'});
  const s=session={ctx,master:ctx.createGain(),worker:null,ready:false,url:''};
  s.master.gain.value=0;s.master.connect(ctx.destination);
  s.url=URL.createObjectURL(new Blob([document.getElementById('orchestral-code').textContent],{type:'text/javascript'}));
  s.worker=new Worker(s.url);s.worker.onerror=e=>{e.preventDefault();fault(s);};
  s.worker.onmessage=({data})=>{if(session!==s)return;try{schedule(s,data);}catch{fault(s);}};
  s.worker.postMessage('render');ctx.onstatechange=()=>{if(session===s)paint();};
  return s;
 }
 function sync(){
  clearTimeout(fadeTimer);
  if(!enabled||document.hidden){
   const s=session;
   if(s){
    fade(s,0,.105);
    const suspend=()=>{if(s===session&&(!enabled||document.hidden))s.ctx.suspend().catch(()=>{});};
    if(document.hidden)suspend();else fadeTimer=setTimeout(suspend,135);
   }
   paint();return;
  }
  try{
   const s=session||create();
   s.ctx.resume().then(()=>{if(session===s)paint();}).catch(()=>fault(s));
   if(s.ready)fade(s,.64,.26);paint();
  }catch{fault(session);}
 }
 function toggle(){auto=false;enabled=!enabled;try{localStorage.setItem(key,enabled?'on':'off');}catch{}sync();}
 function activate(e){
  if(e.target?.closest?.('#musicBtn')||document.hidden||e.isTrusted===false)return;
  if(auto){auto=false;enabled=true;sync();}
  else if(enabled&&session&&session.ctx.state!=='running')sync();
 }
 button.addEventListener('click',toggle);
 window.addEventListener('pointerup',activate,true);window.addEventListener('click',activate,true);
 window.addEventListener('keydown',e=>{
  if(e.repeat||e.metaKey||e.ctrlKey||e.altKey||e.isComposing)return;
  if(e.code==='KeyM'||e.key.toLowerCase()==='m'){e.preventDefault();toggle();return;}
  if(['Enter',' ','1','2','3','ArrowLeft','ArrowRight'].includes(e.key))activate(e);
 },true);
 document.addEventListener('visibilitychange',sync);
 window.addEventListener('pagehide',()=>{if(session)session.ctx.suspend().catch(()=>{});});
 window.addEventListener('pageshow',e=>{if(e.persisted)sync();});
 paint();
}
