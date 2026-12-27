// Static labels, tooltips, live video states and the guide use the same vocabulary.
const en={
 '下载离线版':'Download offline HTML',
 '上传自己图片':'Upload photos','恢复演示图片':'Restore demo photos','切换到英文':'Switch to Chinese','仅在本机使用，不会上传至服务器':'Your images stay on this device',
 '可以左右拖动旋转的冷杉圣诞树':'Christmas fir. Drag to rotate.', '拖动旋转，按 1 聚合、2 散开、3 放大照片':'Drag to rotate. 1: Tree, 2: Album, 3: Photo.',
 '上一张':'Previous','上一张（←）':'Previous (←)','下一张':'Next','下一张（→）':'Next (→)','收起照片':'Close photo','收起照片（Esc）':'Close photo (Esc)',
 '摄像头与手势识别':'Camera and gestures','实时手部关键点和关节连线':'Live hand landmarks','准备识别':'Loading…','收起摄像头预览':'Hide camera preview','收起预览，保持手势控制':'Hide preview, keep gestures active','展开摄像头预览':'Show camera preview','开启手势':'Gestures on','摄像头手势控制':'Camera gestures','关闭手势':'Gestures off','切换模式':'View mode',
 '握拳 · 聚合成树':'Make a fist to gather the tree','聚合':'Tree','张掌 · 散开相册':'Open your palm for the album','散开':'Album','捏合 · 放大照片':'Pinch to zoom','照片':'Photo',
 '左右拖动，旋转圣诞树':'Drag to turn the tree','张掌停两侧连翻，回中停止 · 可拖动':'Hold to either side · Center to stop','左右滑动翻页，轻点收起':'Swipe to browse · Tap to close','拖动选图，轻点放大':'Drag to browse · Tap to open','播放音乐':'Play music','暂停音乐':'Pause music','播放音乐 · 雪落杉梢（M）':'Play music · Snowlights in the Fir (M)','暂停音乐 · 雪落杉梢（M）':'Pause music · Snowlights in the Fir (M)','暂停飘雪':'Pause snow','开启飘雪':'Start snow','操作说明':'Instructions','操作指南':'Quick guide','跳过引导':'Skip guide','跳过':'Skip','回中停':'Stop','上一步':'Back','下一步':'Next step','开始体验':'Start','关闭':'Close','关闭说明':'Close guide',
 '张开手掌，展开相册':'Open your palm','允许摄像头后，把一只手放到画面中央，掌心朝向镜头，五指张开，稍停一下。':'Allow camera access. Hold one open hand in the middle of the frame, palm facing the camera.','不用摄像头？点「散开」或按 2。':'No camera? Choose Album or press 2.',
 '停在一侧，连续翻页':'Hold to keep browsing','看右上角小窗的掌心圆点。移到左区看上一张，右区看下一张。停留就连翻，回中就停，不会倒翻。':'Watch the dot in the preview. Hold it on the left for previous photos or the right for next. Center your palm to stop.','也可以左右拖动，或按 ← / → 翻页。':'Or drag sideways or use ← and →.',
 '捏合两指，放大照片':'Pinch to open a photo','白点对准的照片会亮起金边。拇指与食指指尖轻碰，稍停放大；再次张掌回到相册。':'The photo under the white dot glows gold. Touch thumb to index finger to open it. Open your palm to go back.','点照片或按 3 放大，左右滑动翻页，按 Esc 收起。':'Tap a photo or press 3. Swipe to browse, Esc to close.',
 '握拳，变回圣诞树':'Make a fist for the tree','让指尖收进掌心，握拳停稳。回到树形后，可以左右拖动欣赏。小窗能收起，左下角可关闭手势。':'Make a fist and hold briefly. Drag to rotate the tree. Minimize the preview or turn off gestures at bottom left.','点「聚合」或按 1，也能随时回到树形。':'Choose Tree or press 1 at any time.',
 '选择本机照片即可替换演示图，刷新后恢复。':'Choose photos from this device. Reload to restore the demos.',
 '张掌 · 散开':'Open palm','握拳 · 聚合':'Fist · Tree','捏合 · 照片':'Pinch · Photo','居中 · 停止':'Center · Stop','下一张 →':'Next →','← 上一张':'← Prev','确认手势中':'Tracking…','等待手势':'Show a hand','21 点':'21 pts','未入镜':'No hand','镜像摄像头画面':'Mirrored camera','取消开启手势':'Cancel camera request','取消':'Cancel','等待授权':'Permission…',
 '浏览器未开放摄像头。请用 HTTPS 或本机浏览器打开，也可以直接拖动和点按。':'Camera unavailable. Use HTTPS or localhost, or tap and drag instead.', '浏览器不支持本地识别。请更新浏览器，或使用手动操作。':'This browser lacks local recognition support. Try manual controls.', '摄像头已断开，仍可手动操作。':'Camera disconnected. Manual controls still work.', '手势识别已暂停，可以继续使用按钮或拖动。':'Gestures paused. Use the controls or drag to continue.', '未获摄像头权限，可继续点按或拖动。':'No camera permission. You can still tap and drag.', '未找到摄像头，请用按钮、键盘或拖动。':'No camera found. Use the buttons, keyboard or drag.', '摄像头正被占用，请稍后重试。':'Camera busy. Please try again later.', '无法开启手势，请使用手动模式或更新浏览器。':'Could not start gestures. Use manual controls or update your browser.', '音乐未能启动，可轻点音符重试。相册和手势不受影响。':'Could not start music. Tap the music button to try again.',
 '正在读取图片…':'Loading photos…','请选择有效的 JPG、PNG、WebP、AVIF 或 GIF 图片，每张不超过 30 MB。':'Choose a JPG, PNG, WebP, AVIF or GIF image up to 30 MB.', '已恢复演示图片':'Demo photos restored','每次最多 60 张，单张不超过 30 MB，仅在本机处理。':'Up to 60 photos, 30 MB each. Processed on this device only.',
 '恢复演示':'Restore demo','已载入':'Loaded','已跳过':'Skipped','语言':'Language'
};
const zh=Object.fromEntries(Object.entries(en).map(([k,v])=>[v,k]));
export function languageOf(saved,locale){return ['zh','en'].includes(saved)?saved:/^zh/i.test(locale||'zh')?'zh':'en';}
export function say(key,language){return language==='en'?(en[key]??key):key;}
export let language='zh';
export const t=key=>say(key,language);
export const photoLabel=n=>language==='zh'?`圣诞相册，第 ${n} 张`:`Christmas album, photo ${n}`;
export const importSummary=(n,s)=>language==='zh'?`已载入 ${n} 张${s?'，已跳过 '+s+' 张':''} · 仅本机可见`:`${n} loaded${s?' · '+s+' skipped':''} · On this device only`;
export function languages(update){
 const key='merry-christmas.ui-language';let saved;try{saved=localStorage.getItem(key);}catch{}
 language=languageOf(saved,navigator.language);
 const switches=[...document.querySelectorAll('[data-language]')];
 function apply(){
  document.documentElement.lang=language==='zh'?'zh-CN':'en';
  const root=document.getElementById('app'),map=language==='en'?en:zh;
  const walk=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);
  for(let node=walk.nextNode();node;node=walk.nextNode()){
   const word=node.data.trim();if(Object.hasOwn(map,word))node.data=node.data.replace(word,map[word]);
  }
  for(const el of root.querySelectorAll('[aria-label],[title]'))for(const k of ['title','aria-label']){
   const word=el.getAttribute(k);if(word&&Object.hasOwn(map,word))el.setAttribute(k,map[word]);
  }
  for(const b of switches){b.querySelector('strong').textContent=language==='zh'?'EN':'中文';b.title=t('切换到英文');b.setAttribute('aria-label','Language · '+b.title);}
  update();
 }
 for(const b of switches)b.onclick=()=>{language=language==='zh'?'en':'zh';try{localStorage.setItem(key,language);}catch{}apply();};
 apply();
}
