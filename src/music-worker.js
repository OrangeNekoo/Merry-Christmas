import {render} from './orchestra.js';
self.onmessage=({data})=>{
 if(data!=='render')return;
 const send=(type,left,right,hz)=>self.postMessage({type,left,right,hz},[left.buffer,right.buffer]);
 const result=render((l,r,hz)=>send('intro',l,r,hz));
 send('whole',result.left,result.right,result.hz);
};
