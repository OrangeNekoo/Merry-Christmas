import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
import {extname} from 'node:path';
const root=new URL('./docs/',import.meta.url);
const types={'.html':'text/html; charset=utf-8','.jpg':'image/jpeg','.gz':'application/octet-stream','.task':'application/octet-stream'};
createServer(async(req,res)=>{
 try{
  const url=new URL(req.url,'http://localhost');const name=url.pathname==='/'?'index.html':url.pathname.slice(1);
  if(!/^(index\.html|Merry-Christmas\.html|assets\/(demo\/)?[a-zA-Z0-9_-][\w.-]+)$/.test(name))throw Error();
  const data=await readFile(new URL(name,root));res.writeHead(200,{'Content-Type':types[extname(name)]||'application/octet-stream','Cache-Control':'no-store'});res.end(data);
 }catch{res.writeHead(404);res.end('Not found');}
}).listen(4173,'127.0.0.1',()=>console.log('http://127.0.0.1:4173/'));
