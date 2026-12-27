import * as T from 'three';
import {TAU} from './fir.js';
const att=(ar,n,normal=false)=>new T.InstancedBufferAttribute(ar,n,normal);
function mesh(group,geometry,material){const obj=new T.Mesh(geometry,material);obj.frustumCulled=false;group.add(obj);return obj;}
export function needles(root,f,openness){
 const b=new T.InstancedBufferGeometry();b.setAttribute('position',new T.Float32BufferAttribute([-1,0,0, 1,0,0, 0,1,0],3));
 for(const [key,array,n] of [['stem',f.a,3],['growth',f.d,3],['thick',f.width,1],['spruce',f.tint,3],['bough',f.group,4]])b.setAttribute(key,att(array,n,key==='spruce'));
 b.instanceCount=f.count;
 return mesh(root,b,new T.ShaderMaterial({side:T.DoubleSide,uniforms:{ease:openness},vertexShader:`
 attribute vec3 stem,growth,spruce;attribute float thick;attribute vec4 bough;uniform float ease;varying vec3 vColor;
 void main(){
 float f=bough.w, t=clamp(ease*(1.13+f*.17)-.12*f,0.,1.);
 float s=1.-t*(.79+f*.15);vec3 origin=stem;
 if(t>0.){
   float an=f*83.+1.02*t;vec3 blown=vec3(cos(an)*(2.+3.6*f),sin(f*289.)*2.55,sin(an)*(1.9+2.2*f));
   origin=mix(bough.xyz,blown,t)+(stem-bough.xyz)*s;origin.y+=sin(t*3.14159)*(.3+f*.92);
 }
 vec4 pos=modelViewMatrix*vec4(origin,1.);vec3 v=mat3(modelViewMatrix)*growth;
 vec2 orth=vec2(-v.y,v.x)*inversesqrt(dot(v.xy,v.xy)+.0000001);
 pos.xyz+=position.y*v*s; pos.xy+=orth*thick*position.x*.62*s;
 vColor=spruce*mix(.69,1.39,position.y)*(.94+.13*clamp(v.y*7.,-.8,1.));
 gl_Position=projectionMatrix*pos;}`,fragmentShader:`varying vec3 vColor;void main(){gl_FragColor=vec4(vColor,1.);}`}));
}
const vert=`varying vec3 N; varying vec3 local;varying vec3 paint;varying float type;attribute vec4 coat;
void main(){local=position;paint=coat.xyz;type=coat.a;N=normalize(normalMatrix*(mat3(instanceMatrix)*normal));gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);}`;
const frag=`varying vec3 N;varying vec3 local;varying vec3 paint;varying float type;
float lightspot(vec3 n,vec3 p,float s){return pow(max(dot(n,normalize(p)),0.),s);}
void main(){
 vec3 n=normalize(N);vec3 rv=reflect(vec3(0.,0.,-1.),n);float hemi=n.y*.5+.5;
 float key=max(0.,dot(n,normalize(vec3(-.53,.83,.49))));float edge=pow(1.-max(0.,n.z),3.4);
 float b=sin(rv.x*15.+rv.z*4.+cos(rv.y*24.));
 float shelf=1.-smoothstep(-.75,-.11,rv.y+.14*b);
 vec3 base=paint;
 if(type>2.6&&type<3.3){float y=local.y+.08*sin(atan(local.x,local.z)*8.);float rim=1.-smoothstep(.013,.033,abs(abs(y)-.13));base=mix(base,vec3(1.,.77,.31),rim);}
 vec3 color=base*(.35+.47*hemi+.34*key+.18*shelf+.05*b);
 color+=base*vec3(.26,.21,.18)*smoothstep(.55,.8,rv.y);color+=vec3(.62,.43,.28)*edge;
 float window=lightspot(n,vec3(-.42,.62,.72),27.);float gleam=lightspot(n,vec3(-.42,.62,.72),135.);
 color+=vec3(1.,.97,.89)*(window*.43+gleam*.88);
 color+=vec3(1.,.91,.72)*(.24*lightspot(n,vec3(.79,.22,.48),40.)+.87*lightspot(n,vec3(.61,.34,.72),340.));
 color+=vec3(1.,.66,.2)*lightspot(n,vec3(-.5,-.6,.64),140.)*.83;
 color+=vec3(.92,.76,.51)*smoothstep(.2,.8,-n.y)*.18;
 if(type>3.5){float gold=.48+.3*sin(atan(n.x,n.z)*8.)+.25*cos(n.y*9.)+.35*key;
 color=mix(vec3(.35,.157,.032),vec3(1.28,1.06,.55),gold);color+=.25*window+.15*hemi;}
 gl_FragColor=vec4(color,1.);}`;
const coatings=[[.91,.036,.063,0],[1.,.66,.17,1],[.97,.884,.721,2],[.71,.016,.043,3],[1.,.74,.36,4]];
export function baubles(root,f,small){
 const spheres=f.baubles,n=spheres.length,mat=new T.ShaderMaterial({vertexShader:vert,fragmentShader:frag});
 const gold=new Float32Array(n*4),ink=new Float32Array(n*4);
 spheres.forEach((b,i)=>{ink.set(coatings[b.kind],4*i);gold.set(coatings[4],4*i);});
 function objs(geom,p=gold){geom.setAttribute('coat',att(p,4));let o=new T.InstancedMesh(geom,mat,n);o.frustumCulled=false;root.add(o);return o;}
 const ball=objs(new T.SphereGeometry(1,small?16:24,small?11:16),ink);
 const cap=objs(new T.CylinderGeometry(.213,.243,.245,14)),ring=objs(new T.TorusGeometry(.124,.026,5,13)),thread=objs(new T.CylinderGeometry(.003,.002,1,4));
 const proxy=new T.Object3D();
 function put(o,i,x,y,z,s,angle,sy=s){proxy.position.set(x,y,z);proxy.rotation.set(0,angle,0);proxy.scale.set(s,sy,s);proxy.updateMatrix();o.setMatrixAt(i,proxy.matrix);}
 function shift(t){spheres.forEach(({point:p,sz,angle,phase:f,spin,drop},i)=>{
  let a=angle+t*(f*1.8-.64), x=p.x*(1-t)+Math.sin(a)*(2.45+f*3.6)*t, y=p.y*(1-t)+2.5*Math.sin(92*f)*t+Math.sin(t*Math.PI)*f, z=p.z*(1-t)+Math.cos(a)*t*2.75;
  let scl=1-t*(.36+.44*f),s=sz*scl;
  put(ball,i,x,y,z,s,a);put(cap,i,x,y+s*1.04,z,s,a);put(ring,i,x,y+s*1.24,z,s,angle+spin);
  put(thread,i,x,y+s*1.355+drop*scl/2,z,scl,0,drop*scl);
 });for(const o of [ball,cap,ring,thread])o.instanceMatrix.needsUpdate=true;}
 shift(0);return shift;
}
export function warmth(root,f,openness,unit){
 const wireGeom=new T.BufferGeometry().setFromPoints(f.cord);
 const wire=new T.Line(wireGeom,new T.LineBasicMaterial({color:0x62501e,transparent:true,opacity:.74,depthWrite:false}));root.add(wire);
 const p=[],u=[];f.bulbs.forEach(b=>{p.push(b.point.x,b.point.y,b.point.z);u.push(b.sz,b.phase,b.spark?1:0);});
 const gb=new T.BufferGeometry();gb.setAttribute('position',new T.Float32BufferAttribute(p,3));gb.setAttribute('lightInfo',new T.Float32BufferAttribute(u,3));
 const lights=new T.Points(gb,new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{ease:openness,unit},
 vertexShader:`attribute vec3 lightInfo;uniform float ease,unit;varying float sparkle,shine;
 void main(){vec3 pos=position;float phi=lightInfo.y;float t=ease;float a=phi*73.+t*2.;vec3 end=vec3(sin(a)*(5.7*phi+1.),cos(phi*74.)*2.74,cos(a)*3.);
 pos=mix(pos,end,t);pos.y+=sin(3.1415926*t)*phi;vec4 p=modelViewMatrix*vec4(pos,1.);p.z+=.048;
 gl_Position=projectionMatrix*p;gl_PointSize=lightInfo.x*unit*18.*(1.-t*.39);sparkle=lightInfo.z;shine=.84+.15*phi;}`,
 fragmentShader:`varying float sparkle,shine;void main(){vec2 uv=abs(gl_PointCoord-.5)*2.;float d=length(uv);if(d>1.)discard;
 float blur=pow(1.-d,3.9)*.53+.47*exp(-11.*d);float c=1.-smoothstep(.071,.129,d);
 float star=max(0.,1.-min(uv.x,uv.y)*77.)*pow(1.-d,2.)*sparkle;
 vec3 color=mix(vec3(1.,.564,.083),vec3(1.,.968,.762),smoothstep(.13,.9,c+blur*.12+star));
 gl_FragColor=vec4(color,min(1.,(c+blur+star*.99)*shine));}`}));lights.frustumCulled=false;lights.renderOrder=12;root.add(lights);
 return t=>{wire.visible=t<.18;wire.material.opacity=.76*Math.max(0,1-t*6);};
}
export function radialMap(){const el=document.createElement('canvas');el.width=el.height=128;const c=el.getContext('2d'),g=c.createRadialGradient(64,64,0,64,64,64);for(const [k,v]of [[0,1],[.33,.56],[.67,.17],[1,0]])g.addColorStop(k,`rgba(255,255,255,${v})`);c.fillStyle=g;c.fillRect(0,0,128,128);return new T.CanvasTexture(el);}
export function topper(root,glow){
 const group=new T.Group();root.add(group);group.position.y=2.529;
 const colors=[0xffef92,0xe5981d,0xffdf73,0xa75b0e,0xfbc145,0xfff2af,0xb56c12,0xffd864,0xf8a726,0xfff5c8];
 const points=[],rgb=[];function pt(a,r,z){return [Math.sin(a)*r,Math.cos(a)*r,z];}
 for(let i=0;i<10;i++){
  const iv=i%2===0,a=i*TAU/10,b=(i+1)*TAU/10;
  const u=pt(a,iv?.399:.177,0),v=pt(b,iv?.177:.399,0),um=pt(a,iv?.369:.154,.023),vm=pt(b,iv?.154:.369,.023);
  function tri(p,q,r,col){points.push(...p,...q,...r);const c=new T.Color(col);for(let k=0;k<3;k++)rgb.push(c.r,c.g,c.b);}
  tri(um,vm,[0,0,.151],colors[i]);tri(u,v,um,iv?0xffec91:0xda8f23);tri(v,vm,um,iv?0xffec91:0xda8f23);tri(u,v,[0,0,-.151],colors[9-i]);
 }
 const geom=new T.BufferGeometry();geom.setAttribute('position',new T.Float32BufferAttribute(points,3));geom.setAttribute('color',new T.Float32BufferAttribute(rgb,3));mesh(group,geom,new T.MeshBasicMaterial({side:T.DoubleSide,vertexColors:true}));
 const stem=new T.Mesh(new T.CylinderGeometry(.024,.044,.26,12),new T.MeshBasicMaterial({color:0xc48016}));stem.position.y=-.22;group.add(stem);
 const halo=new T.Sprite(new T.SpriteMaterial({map:glow,color:0xffd05c,transparent:true,opacity:.52,depthWrite:false}));halo.position.z=-.19;halo.scale.setScalar(1.44);group.add(halo);
 return group;
}
