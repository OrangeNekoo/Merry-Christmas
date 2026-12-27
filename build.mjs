import fs from 'node:fs';
import {gzipSync} from 'node:zlib';
import {build} from 'esbuild';
import {fileURLToPath} from 'node:url';
process.chdir(fileURLToPath(new URL('.',import.meta.url)));
const read=p=>fs.readFileSync(p),text=p=>read(p).toString(),base=b=>Buffer.from(b).toString('base64');
const data=(id,bytes)=>`<script type="application/octet-stream" id="${id}">${base(bytes)}</script>\n`;
const js=b=>Buffer.from(b).toString().replace(/<\/script/gi,'<\\/script');
const demos=['blue-hour-cabin','fireside-gifts','ruby-bauble','gingerbread-cottage'].map(name=>`christmas-${name}.jpg`);
const bundle=async file=>(await build({entryPoints:['src/'+file],bundle:true,write:false,minify:true,legalComments:'none',target:['safari16','chrome105','firefox105'],format:'iife',platform:'browser',define:{__DEMOS__:JSON.stringify(demos)}})).outputFiles[0].contents;
const [hands,main,music]=await Promise.all(['detector.js','app.js','music-worker.js'].map(bundle));
const prefix='node_modules/@mediapipe/tasks-vision/wasm/vision_wasm_internal';
const assets={'loader.js.gz':read(prefix+'.js'),'runtime.wasm.gz':read(prefix+'.wasm'),'detect.js.gz':hands};
for(const [file,content] of Object.entries(assets))fs.writeFileSync('docs/assets/'+file,gzipSync(content,{level:8}));
const css=text('src/style.css').replace('%%SCRIPT%%',base(read('node_modules/@fontsource/great-vibes/files/great-vibes-latin-400-normal.woff2'))).replace('%%BOOK%%',base(read('node_modules/@fontsource/cormorant-garamond/files/cormorant-garamond-latin-600-normal.woff2')));
const credits=['Three.js r172\n'+text('node_modules/three/LICENSE'),'Great Vibes\n'+text('node_modules/@fontsource/great-vibes/LICENSE'),'Cormorant Garamond\n'+text('node_modules/@fontsource/cormorant-garamond/LICENSE'),'MediaPipe Tasks Vision and Gesture Recognizer by Google. Runtime compressed, JavaScript bundled for local use.\n'+text('LICENSE')];
const common='<script type="text/plain" id="orchestral-code">'+js(music)+'</script>\n<!--\n'+credits.join('\n').replaceAll('--','–')+'\n-->\n';
const shell=text('src/shell.html').replace('%%CSS%%',()=>css).replace('%%APP%%',()=>js(main));
for(const offline of [false,true]){
 let resources=common;
 if(offline){
  for(const [i,name] of demos.entries())resources+=data('demo-'+i,read('src/demo-previews/'+name.replace(/\.jpg$/,'.webp')));
  for(const [key,file] of Object.entries({loader:'loader.js.gz',wasm:'runtime.wasm.gz',model:'gesture.task',detector:'detect.js.gz'}))resources+=data(key,read('docs/assets/'+file));
 }
 const html=shell.replace('%%DATA%%',()=>resources).replace('%%OFFLINE%%',offline?'':'<a id="offline" href="./Merry-Christmas.html" download>下载离线版</a>').replace(/[\t ]+$/gm,'');
 if(/%%[A-Z]+%%/.test(html))throw Error('Unfilled template slot');
 const target=offline?'docs/Merry-Christmas.html':'docs/index.html';
 fs.writeFileSync(target,html);console.log(target,Buffer.byteLength(html),'bytes');
}
