import {t as tr} from './i18n.js';
import {Gate,recognize,SidePager,mirrorPalm,SIDE} from './core.mjs';
const $=i=>document.getElementById(i);
async function unpack(id){
 const elem=$(id),file={loader:'loader.js.gz',wasm:'runtime.wasm.gz',detector:'detect.js.gz',model:'gesture.task'}[id];
 let data;
 if(elem){const s=atob(elem.textContent.trim());data=new Uint8Array(s.length);for(let i=0;i<s.length;i++)data[i]=s.charCodeAt(i);}
 else{const res=await fetch('./assets/'+file,{credentials:'omit'});if(!res.ok)throw Error('Asset unavailable');data=new Uint8Array(await res.arrayBuffer());}
 if(id==='model'||data[0]!==0x1f||data[1]!==0x8b)return data;
 const out=new Blob([data]).stream().pipeThrough(new DecompressionStream('gzip'));return new Uint8Array(await new Response(out).arrayBuffer());
}
const link=(bytes,type='application/javascript')=>URL.createObjectURL(new Blob([bytes],{type}));
async function engine(env){
 const [loader,wasm,model,detector]=await Promise.all(['loader','wasm','model','detector'].map(unpack));
 if(env.stop)return null;
 const setup={loader:link(loader),wasm:link(wasm,'application/wasm'),model},script=link(detector);
 env.urls.push(setup.loader,setup.wasm,script);
 if(window.Worker&&window.OffscreenCanvas&&window.createImageBitmap){
  try{
   const worker=env.worker=new Worker(script);
   let finish;
   worker.onmessage=e=>{if(finish)finish(e.data);};worker.onerror=e=>{e.preventDefault();if(finish)finish({error:e.message||tr('Worker 初始化失败')});};
   const query=(msg,transfer=[],timeout=10000)=>new Promise((resolve,reject)=>{
    const deadline=setTimeout(()=>{finish=null;reject(Error('Worker timeout'));},timeout);
    finish=data=>{clearTimeout(deadline);finish=null;if(data.error)reject(Error(data.error));else resolve(data);};worker.postMessage(msg,transfer);
   });
   await query(setup,[],18000);
   return async(src,stamp)=>{const bitmap=await createImageBitmap(src);if(env.stop){bitmap.close();return null;}return await query({image:bitmap,stamp},[bitmap],3000);};
  }catch(e){env.worker?.terminate();env.worker=null;}
 }
 if(env.stop)return null;
 if(!window.loadLocalHands)await new Promise((resolve,reject)=>{const el=document.createElement('script');el.src=script;el.onload=()=>{el.remove();resolve();};el.onerror=reject;document.head.appendChild(el);});
 const hand=await window.loadLocalHands(setup);if(env.stop){hand.close();return null;}
 env.hand=hand;return (src,stamp)=>hand.run(src,stamp);
}
const connections=[[0,1],[1,2],[2,3],[3,4],[0,5],[5,6],[6,7],[7,8],[5,9],[9,10],[10,11],[11,12],[9,13],[13,14],[14,15],[15,16],[13,17],[17,18],[18,19],[19,20],[17,0]];
function monitor(){
 const box=$('preview'),button=$('mini'),joints=$('joints'),canvas=$('skeleton'),g=canvas.getContext('2d'),label=$('hand');
 function expand(open){
  box.classList.toggle('mini',!open);document.body.classList.toggle('monitoring',open&&!box.hidden);
  button.setAttribute('aria-expanded',String(open));button.title=open?tr('收起预览，保留手势控制'):tr('展开摄像头预览');button.setAttribute('aria-label',open?tr('收起摄像头预览'):tr('展开摄像头预览'));
  window.dispatchEvent(new Event('resize'));
 }
 button.onclick=()=>expand(box.classList.contains('mini'));
 function draw(p,pose,video,pager){
  const w=video.videoWidth,h=video.videoHeight;if(!w||!h)return;
  const seen=p?.length===21;
  box.classList.toggle('tracked',seen);const words={open:tr('张掌 · 散开'),fist:tr('握拳 · 聚合'),pinch:tr('捏合 · 照片')};
  const dir=pager?.side||0;
  const info=pager?(dir===0?tr('居中 · 停止'):(dir===1?tr('下一张 →'):tr('← 上一张'))):words[pose]||(seen?tr('确认手势中'):tr('等待手势'));
  if(label.textContent!==info)label.textContent=info;
  box.dataset.zone=pager?(dir<0?'left':dir>0?'right':'center'):'idle';
  if(joints.textContent!==(seen?tr('21 点'):tr('未入镜')))joints.textContent=seen?tr('21 点'):tr('未入镜');
  if(box.classList.contains('mini'))return;
  const W=448,H=Math.round(448*h/w);if(canvas.width!==W||canvas.height!==H){canvas.width=W;canvas.height=H;}
  g.clearRect(0,0,W,H);if(!seen)return;
  const u=Math.max(W,H)/360;
  if(pager){
   g.save();g.fillStyle='rgba(255,201,86,.22)';
   if(dir)g.fillRect(dir>0?0:W*(1-SIDE),0,W*SIDE,H);
   else{g.fillStyle='rgba(68,184,126,.18)';g.fillRect(W*SIDE,0,W*(1-SIDE*2),H);}
   g.strokeStyle='rgba(255,255,255,.87)';g.setLineDash([6*u,4*u]);g.lineWidth=1.6*u;
   g.beginPath();for(const x of [W*SIDE,W*(1-SIDE)]){g.moveTo(x,0);g.lineTo(x,H);}g.stroke();g.restore();
  }
  g.shadowColor='rgba(4,20,12,.52)';g.shadowBlur=1.8*u;g.lineCap='round';g.lineJoin='round';
  g.strokeStyle=pose==='pinch'?'#ffdc72':'#8bf8c5';g.lineWidth=2.45*u;g.beginPath();for(const [a,b] of connections){g.moveTo(p[a].x*W,p[a].y*H);g.lineTo(p[b].x*W,p[b].y*H);}g.stroke();
  if(pose==='pinch'){g.strokeStyle='#fff0a9';g.beginPath();g.arc((p[4].x+p[8].x)*W*.5,(p[4].y+p[8].y)*H*.5,u*16,0,Math.PI*2);g.stroke();}
  for(let i=0;i<21;i++){const tip=i===4||i===8;g.fillStyle=tip?'#ffd454':'#fffef9';g.beginPath();g.arc(p[i].x*W,p[i].y*H,u*(tip?5:3.6),0,Math.PI*2);g.fill();}
  if(pager){
   const cy=(p[0].y+p[5].y+p[9].y+p[13].y+p[17].y)*H/5;
   g.beginPath();g.arc(W*(1-pager.x),cy,8*u,0,Math.PI*2);g.fillStyle=dir?'#ffce5a':'#71f4bc';g.fill();g.strokeStyle='#fffdf1';g.lineWidth=2*u;g.stroke();
  }
 }
 return {show(video){box.querySelector('.feed').prepend(video);box.hidden=false;label.textContent=tr('准备识别');joints.textContent='';expand(true);},hide(){box.hidden=true;box.classList.remove('tracked');g.clearRect(0,0,canvas.width,canvas.height);label.textContent='';joints.textContent='';expand(false);},draw};
}
export function gestures({change,swivel,notice,mode,blocked}){
 const view=monitor();
 const button=$('cam'),status=$('hand'),txt=button.querySelector('span'),gate=new Gate(),pager=new SidePager();let env=null;
 function pause(){gate.reset();pager.reset();}
 function stop(msg=''){
  const old=env;env=null;if(old){old.stop=true;clearTimeout(old.timer);old.worker?.terminate();old.hand?.close();old.urls.forEach(u=>URL.revokeObjectURL(u));
   old.stream?.getTracks().forEach(t=>t.stop());old.video.pause();old.video.srcObject=null;old.video.remove();}
  view.hide();pause();txt.textContent=tr('开启手势');status.textContent='';button.setAttribute('aria-pressed','false');button.setAttribute('aria-label',tr('开启手势'));button.dataset.phase='off';if(msg)notice(msg);
 }
 function onframe(packet,aspect,now){
  const {points:pts,world,label}=packet;
  const p=recognize(pts,gate.stable==='pinch',aspect,world,label);
  if(blocked()){view.draw(pts,null,env.video,null);pause();return;}
  const newPose=gate.push(p,now);
  if(newPose){pager.reset();change({fist:1,open:2,pinch:3}[newPose],true);}
  // Any interruption brakes immediately; the clock only advances on fresh frames.
  const current=p===gate.stable?p:null;
  const paging=current==='open'&&mode()===2;
  const step=pager.update(paging?mirrorPalm(pts):null,now);
  if(step)swivel(step);
  view.draw(pts,current,env.video,paging?pager:null);
 }
 async function start(){
  if(env){stop();return;}
  if(!isSecureContext||!navigator.mediaDevices?.getUserMedia){notice(tr('浏览器未开放摄像头。请用 HTTPS 或本机浏览器打开，也可以直接拖动和点按。'));return;}
  if(!window.DecompressionStream||!window.WebAssembly){notice(tr('浏览器不支持本地识别。请更新浏览器，或使用手动操作。'));return;}
  const video=document.createElement('video');video.muted=true;video.autoplay=true;video.playsInline=true;video.setAttribute('playsinline','');video.setAttribute('aria-label',tr('镜像摄像头画面'));video.disablePictureInPicture=true;video.setAttribute('webkit-playsinline','');
  const ctx=env={video,stop:false,urls:[]};
  button.setAttribute('aria-pressed','true');button.setAttribute('aria-label',tr('取消开启手势'));txt.textContent=tr('取消');button.dataset.phase='permission';status.textContent=tr('等待授权');
  try{
   const stream=await navigator.mediaDevices.getUserMedia({video:{facingMode:'user',width:{ideal:960},height:{ideal:720},frameRate:{ideal:30,max:30}},audio:false});
   if(ctx.stop){stream.getTracks().forEach(t=>t.stop());return;}
   ctx.stream=stream;video.srcObject=stream;view.show(video);stream.getVideoTracks()[0].onended=()=>{if(env===ctx)stop(tr('摄像头已断开，仍可手动操作。'));};
   await video.play();if(ctx.stop)return;
   button.dataset.phase='loading';status.textContent=tr('准备识别');const infer=await engine(ctx);if(ctx.stop||!infer)return;
   txt.textContent=tr('关闭手势');button.setAttribute('aria-label',tr('关闭手势'));status.textContent=tr('等待手势');button.dataset.phase='ready';
   let last=-1,frames=0;
   async function tick(){if(ctx.stop)return;const t=performance.now();
    try{if(video.readyState>=2&&last!==video.currentTime&&!document.hidden&&!blocked()){
     last=video.currentTime;const packet=await infer(video,t);if(ctx.stop)return;onframe(packet,video.videoWidth/video.videoHeight,performance.now());
     if(!frames++)button.dataset.phase='tracking';
    }}catch(e){if(!ctx.stop)stop(tr('手势识别已暂停，可以继续使用按钮或拖动。'));return;}
    if(!ctx.stop)ctx.timer=setTimeout(tick,Math.max(8,(ctx.worker?46:80)-(performance.now()-t)));
   }tick();
  }catch(e){if(ctx.stop)return;const type=e?.name;stop(type==='NotAllowedError'||type==='SecurityError'?tr('未获摄像头权限，可继续点按或拖动。'):type==='NotFoundError'?tr('未找到摄像头，请用按钮、键盘或拖动。'):type==='NotReadableError'?tr('摄像头正被占用，请稍后重试。'):tr('无法开启手势，请使用手动模式或更新浏览器。'));}
 }
 const auto=()=>{if(!document.hidden&&!env&&button.dataset.phase==null)start();};
 if(document.hidden)document.addEventListener('visibilitychange',auto,{once:true});else requestAnimationFrame(auto);
 button.addEventListener('click',start);window.addEventListener('pagehide',()=>stop());document.addEventListener('visibilitychange',()=>{if(document.hidden&&env)stop();});return {pause};
}
