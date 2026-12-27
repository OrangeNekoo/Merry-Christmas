import * as T from 'three';
import {makeFir} from './fir.js';
import {needles,baubles,warmth,topper,radialMap} from './shaders.js';
import {gifts} from './gifts.js';
import {clamp} from './core.mjs';
export function scene(canvas,small){
 const gl=canvas.getContext('webgl2',{alpha:true,antialias:true,powerPreference:'high-performance'});
 if(!gl)return null;
 const render=new T.WebGLRenderer({canvas,context:gl,alpha:true,antialias:true});render.setClearColor(0,0);
 const world=new T.Scene(),view=new T.OrthographicCamera(-5,5,3,-3,.1,55),main=new T.Group(),root=new T.Group();
 world.add(main);main.add(root);const angle=.135;
 view.position.set(0,Math.sin(angle)*16,Math.cos(angle)*16);view.lookAt(0,0,0);
 const ease={value:0},unit={value:100},fir=makeFir(small);
 needles(root,fir,ease);const moveBalls=baubles(root,fir,small),moveLight=warmth(root,fir,ease,unit);
 const trunk=new T.Mesh(new T.CylinderGeometry(.042,.147,4.65,10),new T.MeshStandardMaterial({color:0x54371a}));trunk.position.y=-.124;root.add(trunk);
 world.add(new T.HemisphereLight(0xfff7df,0xffdfc9,1.6));
 const key=new T.DirectionalLight(0xfff0d1,2.28);key.position.set(-3,7,4);world.add(key);
 const bounce=new T.DirectionalLight(0xfff4e5,.69);bounce.position.set(4,2,2);world.add(bounce);
 const glow=radialMap(),parcels=gifts(root,glow),star=topper(main,glow);
 const foot=new T.Mesh(new T.PlaneGeometry(6.64,4.05),new T.MeshBasicMaterial({map:glow,color:0x80674b,transparent:true,opacity:.31,depthWrite:false}));foot.rotation.x=-Math.PI/2;foot.position.set(0,-2.47,.61);main.add(foot);
 let last=-1,w=0,h=0;
 return {
  size(width,height,pixelsPerUnit,center){
   w=width;h=height;const density=Math.min(small?1.95:2,Math.max(1.25,window.devicePixelRatio||1),Math.sqrt((small?2300000:4750000)/(w*h)));
   render.setPixelRatio(density);render.setSize(w,h,false);
   view.left=-w/(2*pixelsPerUnit);view.right=-view.left;view.top=center/pixelsPerUnit;view.bottom=-(h-center)/pixelsPerUnit;view.updateProjectionMatrix();unit.value=density*pixelsPerUnit;
  },
  draw(spread,yaw){
   const t=clamp(spread);root.rotation.y=yaw;star.rotation.y=.16+.39*Math.sin(yaw)+t*3.14;
   if(t!==last){
    ease.value=t;moveBalls(t);moveLight(t);trunk.visible=t<.58;trunk.scale.set(1-t,1-t*t,1-t);
    star.position.y=2.529+.14*t;star.scale.setScalar(1-.47*t);
    parcels.scale.setScalar(1-.24*t);foot.material.opacity=.31-.14*t;last=t;
   }
   render.render(world,view);return render.info.render.frame;
  }
 };
}
