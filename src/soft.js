import {makeFir} from './fir.js';
export function soft(canvas){
 const c=canvas.getContext('2d'),f=makeFir(true);let unit=100,w,h,y0,frames=0;
 const pins=[];for(let i=0;i<f.count;i+=3){const k=i*3; pins.push({x:f.a[k],y:f.a[k+1],z:f.a[k+2],u:f.d[k],v:f.d[k+1],s:f.d[k+2],color:`rgb(${f.tint[k]},${f.tint[k+1]},${f.tint[k+2]})`});}
 function ball(x,y,s,color){const g=c.createRadialGradient(x-s*.38,y-s*.49,0,x,y,s);g.addColorStop(0,'#fff');g.addColorStop(.19,color);g.addColorStop(.71,color);g.addColorStop(1,'#663f1e');c.fillStyle=g;c.beginPath();c.arc(x,y,s,0,Math.PI*2);c.fill();}
 return {size(W,H,u,y){w=canvas.width=W*1.25;h=canvas.height=H*1.25;unit=u*1.25;y0=y*1.25;},
 draw(t,a){const co=Math.cos(a),si=Math.sin(a);c.clearRect(0,0,w,h);c.save();c.translate(w/2,y0);c.scale(unit,unit);
 const X=(x,z)=>x*co+z*si,Z=(x,z)=>z*co-x*si;
 c.fillStyle='#73562d';c.fillRect(-.087,1.71,.174,.77);
 const spread=1+1.62*t;
 c.lineWidth=.016;for(let p of pins){let y=-p.y+Z(p.x,p.z)*.13,x=X(p.x,p.z)*spread;c.strokeStyle=p.color;c.beginPath();c.moveTo(x,y);c.lineTo(x+X(p.u,p.s),y-p.v);c.stroke();}
 for(const b of f.baubles){let p=b.point,z=Z(p.x,p.z);if(z<0)continue;let x=X(p.x,p.z)*spread,y=-p.y+z*.13;c.fillStyle='#c1964d';c.fillRect(x-.025,y-b.sz-.045,.05,.065);ball(x,y,b.sz,['#db1831','#f8ba43','#ffe4b5','#b11423'][b.kind]);}
 for(const b of f.bulbs){let p=b.point,z=Z(p.x,p.z);if(z<0)continue;c.fillStyle='#fff3af';c.shadowBlur=10;c.shadowColor='#ffad18';c.beginPath();c.arc(X(p.x,p.z)*spread,-p.y+z*.12,b.sz,0,6.284);c.fill();}c.shadowBlur=0;
 c.fillStyle='#f7bd3b';c.beginPath();for(let n=0;n<10;n++){let s=n%2?.17:.395;c.lineTo(Math.sin(n*.62832)*s,-2.52-Math.cos(n*.62832)*s);}c.fill();
 for(let i=0;i<7;i++){let x=(i-3)*.556,y=2.54+(i%2)*.13,b=.37+.11*(i%3);c.fillStyle=['#9a1128','#0b604b','#efc877'][i%3];c.fillRect(x-.32,y-b,.64,b);c.fillStyle=i%3===2?'#a31026':'#ffde76';c.fillRect(x-.045,y-b,.09,b);c.fillRect(x-.32,y-b+.071,.64,.048);for(const dir of [-1,1]){c.beginPath();c.ellipse(x+.1*dir,y-b-.051,.13,.055,-.4*dir,0,6.3);c.strokeStyle=c.fillStyle;c.lineWidth=.032;c.stroke();}}
 c.restore();return ++frames;}};
}
