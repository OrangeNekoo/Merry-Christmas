import {t} from './i18n.js';
import {tourState} from './core.mjs';
const $=id=>document.getElementById(id);
const lessons=[
 ['张开手掌，展开相册','允许摄像头后，把一只手放到画面中央，掌心朝向镜头，五指张开，稍停一下。','不用摄像头？点「散开」或按 2。'],
 ['停在一侧，连续翻页','看右上角小窗的掌心圆点。移到左区看上一张，右区看下一张。停留就连翻，回中就停，不会倒翻。','也可以左右拖动，或按 ← / → 翻页。'],
 ['捏合两指，放大照片','白点对准的照片会亮起金边。拇指与食指指尖轻碰，稍停放大；再次张掌回到相册。','点照片或按 3 放大，左右滑动翻页，按 Esc 收起。'],
 ['握拳，变回圣诞树','让指尖收进掌心，握拳停稳。回到树形后，可以左右拖动欣赏。小窗能收起，左下角可关闭手势。','点「聚合」或按 1，也能随时回到树形。']
];
export function guide(pause){
 let storage;try{storage=window.localStorage;}catch{}
 const state=tourState(storage),help=$('help'),next=$('advance'),prev=$('earlier'),close=$('dismiss');let page=0;
 function show(i){page=i;help.dataset.page=i;const [title,lesson,alt]=lessons[i].map(t);
  $('helpTitle').textContent=title;$('lesson').textContent=lesson;$('alternative').textContent=alt;
  $('tourStep').textContent=(i+1)+' / '+lessons.length;
  prev.disabled=i===0;next.textContent=i===lessons.length-1?t('开始体验'):t('下一步');help.scrollTop=0;
 }
 function open(first){pause();show(0);close.textContent=first?t('跳过'):t('关闭');close.setAttribute('aria-label',first?t('跳过引导'):t('关闭说明'));help.showModal();}
 function finish(){state.finish();help.close();}
 close.onclick=finish;next.onclick=()=>page===lessons.length-1?finish():show(page+1);
 prev.onclick=()=>{if(page>0)show(page-1);};
 help.addEventListener('cancel',e=>{e.preventDefault();finish();});
 help.addEventListener('keydown',e=>{
  if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();e.stopPropagation();if(e.key==='ArrowLeft'){if(page>0)show(page-1);}else if(page<lessons.length-1)show(page+1);}
 });
 help.addEventListener('click',e=>{if(e.target!==help)return;const b=help.getBoundingClientRect();if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)finish();});
 $('helpBtn').onclick=()=>open(false);if(state.first)open(true);
}
