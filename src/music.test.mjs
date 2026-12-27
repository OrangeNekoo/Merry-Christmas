import {test} from 'node:test';
import assert from 'node:assert/strict';
import {existsSync,readFileSync} from 'node:fs';
async function load(){assert.ok(existsSync('score.js'),'缺少原创配器乐谱');return (await import('./score.js')).score();}
test('开场是钢片琴，进入合奏后有独立弦乐、木管、铜管、低音和节庆打击声部，最后收束',async()=>{
 const {notes,length}=await load();assert.ok(length>85&&length<140);assert.equal(notes[0].voice,'celesta');
 const parts=new Set(notes.map(e=>e.voice));for(const name of ['celesta','violin','viola','cello','bass','flute','clarinet','horn','harp','sleigh','timpani'])assert.ok(parts.has(name),name);
 const players=(a,b)=>new Set(notes.filter(n=>n.time>=a&&n.time<b).map(n=>n.voice));
 assert.ok(players(0,4).size<=4);assert.ok(players(length*.65,length*.81).size>=10);assert.ok(players(length-5,length).size<=5);
 let poly=0,previous=-1;for(const n of notes){assert.ok(n.time>=0&&n.time<length&&n.time>=previous);previous=n.time;assert.ok(n.midi>=25&&n.midi<=101);assert.ok(n.duration>0&&n.level>0&&n.level<=1);}
 for(let t=0;t<length;t+=.16){let voices=new Set(notes.filter(n=>n.time<=t&&n.time+n.duration>t).map(n=>n.voice));if(voices.size>=6)poly++;}assert.ok(poly>35);
 const line=who=>notes.filter(n=>n.voice===who).map(n=>Math.round(n.time*10));const v=line('violin');assert.ok(line('flute').filter(t=>!v.includes(t)).length>8,'木管要有独立节奏');
 console.log('乐曲',length.toFixed(2),'秒，音符数',notes.length,'声部',parts.size);
});
test('只用合成代码生成整曲：开头分段与完整缓冲一致，左右声道有空间感、无截幅，收尾平滑',async()=>{
 assert.ok(existsSync('orchestra.js'),'缺少代码合成器');const {render}=await import('./orchestra.js');let preview;
 const {left,right,hz}=render((l,r)=>preview=[l,r]);assert.ok(hz>=24000&&left.length>hz*85);assert.equal(left.length,right.length);
 assert.ok(preview&&preview[0].length>hz*5&&preview[0].length<hz*20);
 const power=[];let peak=0,side=0,energy=0;for(let j=0;j<left.length;j+=hz){let sum=0;for(let i=j;i<Math.min(j+hz,left.length);i++){
  const a=left[i],b=right[i];if(!Number.isFinite(a+b))throw Error('非有限采样');peak=Math.max(peak,Math.abs(a),Math.abs(b));sum+=a*a+b*b;side+=(a-b)**2;
  if(i<preview[0].length&&(preview[0][i]!==a||preview[1][i]!==b))throw Error('开头与主段出现断点');}
 energy+=sum;power.push(Math.sqrt(sum/(2*hz)));}
 const rms=Math.sqrt(energy/(left.length*2)),average=(a,b)=>power.slice(a,b).reduce((m,x)=>m+x,0)/(b-a);
 console.log('音频：秒、峰值、RMS、立体声差异',left.length/hz,peak,rms,side/energy,'分段 RMS',Array.from({length:8},(_,i)=>Number(average(i*12,i*12+12).toFixed(4))));
 assert.ok(peak>.15&&peak<.975);assert.ok(rms>.031&&rms<.21);assert.ok(side/energy>.012&&side/energy<1.2);assert.ok(average(67,79)>average(0,10)*1.17);
 assert.ok(power.slice(0,-2).every(x=>x>.002));assert.ok(Math.abs(left[0]-left.at(-1))<.0002&&Math.abs(right[0]-right.at(-1))<.0002);
});
test('最终离线单页含音乐控制及本地可执行乐曲代码，无录音、外链或额外播放器',()=>{
 const html=readFileSync('../docs/Merry-Christmas.html','utf8');assert.ok(html.includes('id="musicBtn"'),'缺少音乐按钮');
 assert.doesNotMatch(html,/data:audio\/|<audio\b|<source\b[^>]+src=/i);const src=html.split('id="orchestral-code">')[1]?.split('</script>')[0];assert.ok(src?.length>500);assert.doesNotThrow(()=>new Function(src));
});

test('从交付 HTML 取出的线程代码能直接合成开头及完整乐曲，不依赖额外资源',async()=>{
 const html=readFileSync('../docs/Merry-Christmas.html','utf8');const src=html.split('id="orchestral-code">')[1]?.split('</script>')[0];assert.ok(src,'单页还没有可执行的音乐线程');
 const {Worker}=await import('node:worker_threads');const worker=new Worker(`const {parentPort}=require('node:worker_threads');global.self=global;self.postMessage=(data,transfer)=>parentPort.postMessage(data,transfer);\n${src}\nself.onmessage({data:'render'});`,{eval:true});
 let head=0,whole=0;await new Promise((resolve,reject)=>{worker.on('error',reject);worker.on('message',({type,left,right,hz})=>{if(!left||left.length!==right.length||!Number.isFinite(hz)){reject(Error('invalid data'));return;}if(type==='intro')head=left.length/hz;if(type==='whole')whole=right.length/hz;});worker.on('exit',n=>n?reject(Error('worker exit '+n)):resolve());});
 assert.ok(head>5&&head<16);assert.ok(whole>90&&whole<130);console.log('单文件独立渲染（秒）',head,whole);
});
