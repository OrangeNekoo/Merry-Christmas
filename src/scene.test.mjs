import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
test('冷杉外缘比内部明亮，真实针叶沿纵深和树高分布',async()=>{
 assert.ok(fs.existsSync('fir.js'),'需要几何模型');const {makeFir}=await import('./fir.js');const f=makeFir(true);let inside=[0,0],outside=[0,0],front=0,back=0,min=10,max=-10;
 assert.ok(f.count>45000);for(let i=0;i<f.count;i++){
  const [x,y,z]=f.a.subarray(3*i,3*i+3);assert.ok(Number.isFinite(x+y+z));if(z>.6)front++;if(z<-.6)back++;min=Math.min(y,min);max=Math.max(y,max);
  const s=Math.hypot(x,z);const row=s<.45?inside:s>1.65?outside:null;if(row){row[1]++;row[0]+=f.tint[i*3+1];}}
 assert.ok(front>3000&&back>3000&&min<-1.8&&max>2.15);assert.ok(outside[0]/outside[1]>1.18*inside[0]/inside[1]);assert.ok(f.baubles.length>=44&&f.bulbs.length>=100);assert.equal(new Set(f.baubles.map(b=>b.kind)).size>=3,true);console.log('needle samples',f.count,'baubles',f.baubles.length,'bulbs',f.bulbs.length,'lit/dark',outside[0]/outside[1],inside[0]/inside[1]);
});
