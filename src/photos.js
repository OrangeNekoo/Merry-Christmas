import {clamp,wrapDiff} from './core.mjs';
export const MAX_COUNT=60,MAX_BYTES=30*1024*1024;
export function splitFiles(files){
 const allowed=/^image\/(jpeg|png|webp|gif|avif)$/i;
 const accept=Array.from(files).filter(f=>f.size>0&&f.size<=MAX_BYTES&&(allowed.test(f.type)||(!f.type&&/\.(jpe?g|png|webp|gif|avif)$/i.test(f.name)))).slice(0,MAX_COUNT);
 return {accept,skipped:files.length-accept.length};
}
export function demoPhotos(names){
 return names.map((name,i)=>{const embedded=document.getElementById('demo-'+i);return {url:embedded?'data:image/jpeg;base64,'+embedded.textContent:'./assets/demo/'+name,ratio:1};});
}
export function dispose(photos){for(const p of photos)for(const src of [p.url,p.thumb])if(src?.startsWith('blob:'))URL.revokeObjectURL(src);}
// Build only transient, memory-sized previews of files explicitly chosen by the visitor.
async function preview(img,max){
 const factor=Math.min(1,max/Math.max(img.naturalWidth,img.naturalHeight));
 const c=document.createElement('canvas');c.width=Math.max(1,Math.round(img.naturalWidth*factor));c.height=Math.max(1,Math.round(img.naturalHeight*factor));
 const g=c.getContext('2d');g.drawImage(img,0,0,c.width,c.height);
 const b=await new Promise(resolve=>c.toBlob(resolve,'image/webp',.88));c.width=c.height=1;if(!b)throw Error('Decode failed');return URL.createObjectURL(b);
}
export async function localPhotos(files){
 const {accept}=splitFiles(files),items=[];
 for(const f of accept){
  const raw=URL.createObjectURL(f),img=new Image(),item={};
  try{
   img.src=raw;await img.decode();if(!img.naturalWidth||!img.naturalHeight)throw Error('Invalid image');
   item.ratio=img.naturalWidth/img.naturalHeight;item.thumb=await preview(img,420);item.url=await preview(img,1920);items.push(item);
  }catch{dispose([item]);}finally{img.removeAttribute('src');URL.revokeObjectURL(raw);}
 }
 return {items,skipped:files.length-items.length};
}
// Compact orbits for small albums; large albums fade their back cards before the wrap.
export function layout(i,pos,n,w,room,size){
 const d=wrapDiff(i,pos,n),v=Math.abs(d),r=Math.min(n/2,6),a=Math.PI*clamp(d/r,-1,1),depth=(1-Math.cos(a))/2;
 const lead=Math.min(1,v),span=Math.min(w*.374,size*(n>5?1.89:1.39));
 if(n===1)return {x:0,y:0,scale:1,alpha:1,angle:0};
 const x=Math.sin(a)*span,y=-Math.min(room*.68,size*.82)*depth+Math.sin(a*2)*size*.07;
 const scale=1-.25*lead-.26*depth;
 return {x,y,scale,angle:Math.sin(a)*-11,alpha:(1-.35*depth)*(n>12?clamp(6-v):1)};
}
