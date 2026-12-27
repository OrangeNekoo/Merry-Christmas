import test from 'node:test';
import assert from 'node:assert/strict';
import * as api from './core.mjs';
function pager(){assert.equal(typeof api.SidePager,'function','需要侧区定向连翻');return new api.SidePager()}
function replay(s,xs,start=0,dt=50){let out=[];xs.forEach((x,i)=>{const t=start+i*dt,v=s.update(x,t);if(v)out.push([t,v]);});return out;}
const hold=(x,n)=>Array(n).fill(x);
for(const [x,d] of [[.75,1],[.25,-1]]){
 test((d===1?'右':'左')+'侧停留能连翻一整圈，返回中间不倒翻，再出去可以继续',()=>{
  const q=pager();const steps=replay(q,[...hold(.5,6),...hold(x,420)]);
  assert.ok(steps.length>=29&&steps.length<50);assert.ok(steps.every(([,v])=>v===d));
  const back=replay(q,[.5+d*.12,.5+d*.08,.5+d*.04,...hold(.5,25)],21300);assert.deepEqual(back,[]);
  const again=replay(q,hold(x,10),22700);assert.equal(again.length,1);assert.equal(again[0][1],d);
 });
}
test('中心抖动、路过边缘、捏合打断或失去手部，均不触发或补发翻页',()=>{
 const q=pager();assert.deepEqual(replay(q,[.5,.58,.4,.53,.65,.66,.54,.5,.3,.27,null,...hold(null,10)]),[]);
 assert.equal(replay(q,hold(.8,10),1200).length,1);assert.equal(q.update(null,1710),0);assert.equal(q.side,0);
 assert.equal(q.update(.8,5300),0);assert.equal(q.update(.8,5390),0);assert.equal(q.update(.5,5450),0);
});
test('横穿两个侧区要重新停稳，顿挫后不追帧，中间不发指令',()=>{
 const q=pager();replay(q,hold(.2,10));assert.deepEqual(replay(q,[.74,.75,.76],500),[]);assert.equal(q.update(.78,750),1);
 assert.equal(q.update(.75,1700),0);assert.equal(q.update(.48,1750),0);assert.equal(q.side,0);
});
test('翻页按时间而非帧数驱动，低帧率与高帧率下速度接近',()=>{
 const slow=replay(pager(),hold(.76,101),0,100),fast=replay(pager(),hold(.76,501),0,20);assert.ok(Math.abs(slow.length-fast.length)<=1);assert.ok(slow.length>10);
});
function hand(kind='open'){
 const p=Array.from({length:21},()=>({x:.5,y:.68,z:0}));p[0]={x:.5,y:.84,z:0};
 for(let i=0;i<4;i++)for(let j=0;j<4;j++){const folded=kind==='fist'||(kind==='curled'&&i>0);p[5+i*4+j]={x:.38+.09*i,y:(folded?[.59,.49,.54,.64]:[.59,.44,.34,.25])[j],z:0};}
 p[4]={x:.19,y:.53,z:0};if(kind==='curled'){p[7].y=.415;p[8].y=.478;p[4]={x:.406,y:.481,z:0};}return p;
}
test('手指尖在画面中重合但前后分离时，不会被识别成捏合',()=>{
 const p=hand();p[4]={...p[8]};const world=structuredClone(p);world[4].z=.19;
 assert.notEqual(api.recognize(p,false,1,world,{categoryName:'None',score:.8}),'pinch');
});
test('其余三指蜷起的捏合不被当作握拳，拇指贴着拳头不抓取',()=>{
 const p=hand('curled');assert.equal(api.recognize(p,false,1,p),'pinch');const f=hand('fist');f[4]={...f[8]};assert.equal(api.recognize(f,false,1,f,{categoryName:'Closed_Fist',score:.96}),'fist');
});
test('指向、点赞等分类或坏坐标不应用作翻页命令',()=>{
 const p=hand();assert.equal(api.recognize(p,false,1,p,{categoryName:'Pointing_Up',score:.9}),null);p[16].x=NaN;assert.equal(api.recognize(p),null);
});
test('缓慢松开捏合时有释放余量；孤立误识别不切换模式',()=>{
 const p=hand();p[4]={...p[8],x:.478};assert.equal(api.recognize(p,true,1,p),'pinch');assert.notEqual(api.recognize(p,false,1,p),'pinch');const g=new api.Gate();let events=[];for(let [i,x] of ['open','open','open','pinch','open','fist','open','pinch','pinch','pinch'].entries()){const k=g.push(x,60*i);if(k)events.push(k)}assert.deepEqual(events,['open','pinch']);
});
test('初次引导完成或跳过后才记住，阻止本地存储也不影响页面',()=>{
 assert.equal(typeof api.tourState,'function');const data=new Map();const store={getItem:k=>data.get(k),setItem:(k,v)=>data.set(k,v)};const first=api.tourState(store);assert.ok(first.first);first.finish();assert.equal(api.tourState(store).first,false);
 const blocked=api.tourState({getItem(){throw Error('blocked')},setItem(){throw Error('blocked')}});assert.ok(blocked.first);assert.doesNotThrow(()=>blocked.finish());
});
