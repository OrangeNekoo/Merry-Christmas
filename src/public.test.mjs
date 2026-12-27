import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const text=p=>fs.readFileSync(p,'utf8');
test('Four public scenes, the runtime model and no external dependency in the download',()=>{
 const p='../docs/Merry-Christmas.html';assert.ok(fs.existsSync(p),'build offline first');const html=text(p);
 const files=['blue-hour-cabin','fireside-gifts','ruby-bauble','gingerbread-cottage'];
 const get=id=>html.split('id="'+id+'">')[1].split('</script>')[0];
 assert.equal([...html.matchAll(/id="demo-\d+"/g)].length,4);
 for(let i=0;i<4;i++){assert.ok(Buffer.from(get('demo-'+i),'base64').equals(fs.readFileSync('../src/demo-previews/christmas-'+files[i]+'.webp')));assert.ok(fs.statSync('../docs/assets/demo/christmas-'+files[i]+'.jpg').size>900000,'original 4K demo retained');}
 assert.ok(Buffer.byteLength(html)<25*1024*1024,'offline HTML must fit GitHub browser upload limit');
 for(const [id,filename] of [['wasm','runtime.wasm.gz'],['loader','loader.js.gz'],['detector','detect.js.gz'],['model','gesture.task']])assert.ok(Buffer.from(get(id),'base64').equals(fs.readFileSync('../docs/assets/'+filename)));
 assert.ok(!/file:\/\/|\/Volumes\/|\/Users\//.test(html));assert.ok(!/<(?:script|link|img)\b[^>]*?(?:href|src)=["']https?:/i.test(html));
});
test('Hosted version uses relative assets under any Pages project path',()=>{
 assert.ok(fs.existsSync('../docs/index.html'),'build web first');const html=text('../docs/index.html');assert.ok(html.length<1200000);assert.equal(html.includes('id="demo-0"'),false);assert.equal(/(?:href|src)=["']\//.test(html),false);assert.ok(html.includes('Merry-Christmas.html'));
});
test('US English and Simplified Chinese work even if preference storage is absent',async()=>{
 assert.ok(fs.existsSync('i18n.js'),'missing translations');const {languageOf,say}=await import('./i18n.js');assert.equal(languageOf('en','zh-CN'),'en');assert.equal(languageOf('zh','en-US'),'zh');assert.equal(languageOf(null,'zh-Hans'),'zh');assert.equal(languageOf(null,'en-GB'),'en');assert.equal(say('上传自己图片','en'),'Upload photos');assert.equal(say('暂停音乐','en'),'Pause music');assert.equal(say('上传自己图片','zh'),'上传自己图片');
});
test('1, 2, 3, 4 and large albums can rotate all the way around with a centered selection',async()=>{
 assert.ok(fs.existsSync('photos.js'),'missing file handling');const {layout,splitFiles}=await import('./photos.js');for(const n of [1,2,3,4,5,9,31,60])for(let p=0;p<n;p++){
 const c=layout(p,p,n,370,450,146);assert.ok(Math.abs(c.x)<.1&&Math.abs(c.y)<.1&&c.scale===1);for(let i=0;i<n;i++){const a=layout(i,p+.15,n,370,450,146);assert.ok([a.x,a.y,a.scale,a.alpha,a.angle].every(Number.isFinite));}}
 const f={type:'image/jpeg',name:'pic.jpg',size:888};const arr=splitFiles([f,{...f,type:'image/svg+xml',name:'test.svg'},{...f,type:'text/html',name:'x.html'},{...f,type:'image/png',size:0}]);assert.deepEqual(arr.accept,[f]);assert.equal(arr.skipped,3);assert.equal(splitFiles(Array(72).fill(f)).accept.length,60);
});
