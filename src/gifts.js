import * as T from 'three';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import {seed} from './fir.js';
const V=T.Vector3;
function paper(base,dot,style){
 const el=document.createElement('canvas');el.width=el.height=512;const ctx=el.getContext('2d'),rand=seed(163);
 ctx.fillStyle=base;ctx.fillRect(0,0,512,512);
 ctx.fillStyle=dot;ctx.strokeStyle=dot;ctx.lineCap='round';ctx.lineWidth=2.3;
 if(style===1){for(let row=0;row<8;row++)for(let col=0;col<8;col++){
  let x=col*64+16+(row%2)*32,y=row*64+32;ctx.beginPath();ctx.arc(x,y,5.3,0,Math.PI*2);ctx.fill();}}
 if(style===2)for(let i=-512;i<512;i+=36){ctx.beginPath();ctx.moveTo(i,0);ctx.lineTo(i+512,512);ctx.stroke();}
 if(style===3)for(let row=0;row<6;row++)for(let col=0;col<6;col++){
  ctx.save();ctx.translate(col*85.33+21+42*(row%2),row*85.33+42);ctx.beginPath();for(let k=0;k<6;k++){ctx.rotate(Math.PI/3);ctx.moveTo(0,0);ctx.lineTo(0,22);ctx.moveTo(-5,17);ctx.lineTo(0,12);ctx.lineTo(5,17);}ctx.stroke();ctx.restore();}
 for(let i=0;i<28000;i++){ctx.fillStyle=rand()>.5?'rgba(255,239,186,.09)':'rgba(54,22,0,.065)';ctx.fillRect(rand()*512,rand()*512,1.2,1.2);}
 const tex=new T.CanvasTexture(el);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;return tex;
}
// Sweep a satin strip along a curved centreline; the narrow selvage catches the light.
function satin(points,width,axis,loop=false){
 const path=new T.CatmullRomCurve3(points.map(p=>new V(...p))),P=[],idx=[],N=loop?24:16,A=new V(...axis);
 for(let i=0;i<=N;i++){
  const t=i/N,p=path.getPoint(t),tan=path.getTangent(t);
  const ort=new V().crossVectors(tan,A).normalize(),across=new V().crossVectors(ort,tan).normalize();
  for(let j=0;j<5;j++){
   const v=j/2-1,curl=Math.cos(v*Math.PI/2)*width*.12;const q=p.clone().addScaledVector(across,v*width*.5).addScaledVector(ort,curl);
   if(!loop&&i===N)q.addScaledVector(tan,(Math.abs(v)-1)*width*.43);
   P.push(q.x,q.y,q.z);if(j<4&&i<N){const k=i*5+j;idx.push(k,k+1,k+5,k+1,k+6,k+5);}
  }
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setIndex(idx);g.computeVertexNormals();return g.toNonIndexed();
}
export function gifts(parent,glow){
 const stack=new T.Group();parent.add(stack);stack.position.y=-2.464;
 const mats=[[0xb61526,0xffdfa6,3,0xfbc656],[0xffebc6,0xe6bd75,2,0xc3182b],[0x17604b,0xecc978,1,0xf4b946],[0xde1c2c,0xf3b243,1,0xffcb4f],[0xeeb458,0xffedb5,2,0x93122a],[0xfff4d7,0xf1cd87,3,0xad0e22]];
 const cache=new Map(),ribbons=new Map();
 function parcel(x,z,w,h,d,rot,kind,y=0){
  const g=new T.Group();g.position.set(x,y,z);g.rotation.y=rot;stack.add(g);
  let [base,dot,style,band]=mats[kind];
  if(!cache.has(kind))cache.set(kind,new T.MeshStandardMaterial({map:paper('#'+base.toString(16).padStart(6,'0'),'#'+dot.toString(16).padStart(6,'0'),style),roughness:.77}));
  if(!ribbons.has(band))ribbons.set(band,new T.MeshPhongMaterial({color:band,side:T.DoubleSide,specular:0xffebbd,shininess:30}));
  const wrap=cache.get(kind),satinMat=ribbons.get(band);
  const width=Math.min(w,d)*.148,body=[],ties=[];
  function box(a,b,c,u,v,q,arr=ties,round=.004){const geo=new RoundedBoxGeometry(a,b,c,1,round);geo.translate(u,v,q);if(arr===ties)geo.deleteAttribute('uv');arr.push(geo);}
  box(w,h*.85,d,0,h*.425,0,body,.013);box(w+.032,h*.18,d+.032,0,h*.915,0,body,.011);
  for(let s of [-1,1]){
   box(width,h*.845,.012,0,h*.423,s*d/2);box(.012,h*.845,width,s*w/2,h*.423,0);
   box(width,h*.188,.014,0,h*.918,s*(d+.034)/2);box(.014,h*.188,width,s*(w+.034)/2,h*.918,0);
  }
  box(width,.009,d+.044,0,h*1.008,0);box(w+.044,.009,width,0,h*1.012,0);
  const Y=h*1.012+.015;
  for(let s of [-1,1]){
   const k=w*(s===1?1:.93);
   ties.push(satin([[0,Y+.027,0],[s*k*.18,Y+.208*k,s*.035],[s*k*.33,Y+.178*k,s*.077],[s*k*.343,Y+.086*k,s*.093],[s*k*.18,Y+.033*k,s*.047],[0,Y+.028,0]],width*1.02,[-.2,0,1],true));
   ties.push(satin([[0,Y+.029,0],[s*w*.13,Y+.018,d*.21],[s*w*.21,Y+.018,d*.47],[s*w*.232,Y-.015,d*.56],[s*w*.214,Y-h*.31,d*.59]],width*.89,[1,0,-s*.24]));
  }
  box(width*1.17,width*.9,width*1.16,0,Y+width*.5,0,ties,.037);
  g.add(new T.Mesh(mergeGeometries(body),wrap),new T.Mesh(mergeGeometries(ties),satinMat));
  const shadow=new T.Mesh(new T.PlaneGeometry(w*1.95,d*2.1),new T.MeshBasicMaterial({map:glow,color:0x4c250f,transparent:true,opacity:.42,depthWrite:false}));shadow.rotation.x=-Math.PI/2;shadow.position.set(0,.003,0);g.add(shadow);
 }
 parcel(-1.48,.61,.76,.67,.66,.38,0);parcel(-.91,1.31,.68,.49,.62,-.15,1);parcel(-1.81,1.29,.45,.38,.44,.17,2);
 parcel(-.33,1.73,.56,.4,.55,.31,3);parcel(.45,1.55,.75,.50,.68,-.26,2);parcel(.91,.49,.63,.64,.60,.24,5);
 parcel(1.48,.85,.74,.72,.73,-.31,3);parcel(1.18,1.49,.59,.39,.50,.22,1);parcel(1.78,1.57,.48,.32,.48,.34,4);
 parcel(-.95,-1.06,.69,.62,.6,.12,2);parcel(0,-1.60,.74,.51,.6,-.34,0);parcel(1.35,-.89,.89,.59,.72,.27,1);parcel(-1.84,-.46,.52,.45,.52,-.49,4);
 return stack;
}
