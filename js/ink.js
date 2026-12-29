/* 掌機的黑色圖案。人物、異獸、同伴和大部分配件是手繪圖描成的向量（js/art.js），少數小配件直接用程式畫。
   圖案先畫好存起來，每一格直接貼上，不拖慢速度。 */
window.Ink=(()=>{
const INK2='#1c241d',CC='#dfe5cf',TP=Math.PI*2,ART=window.ART;let g;
const path=(p,t=.5)=>{const n=p.length,q=i=>p[(i+n)%n];g.beginPath();g.moveTo(...p[0]);for(let i=0;i<n;i++){const a=q(i-1),b=q(i),c=q(i+1),d=q(i+2),k=t*.38,s=b[2]?0:k,e=c[2]?0:k;g.bezierCurveTo(b[0]+(c[0]-a[0])*s/2,b[1]+(c[1]-a[1])*s/2,c[0]-(d[0]-b[0])*e/2,c[1]-(d[1]-b[1])*e/2,c[0],c[1])}g.closePath()};
const no=()=>{g.shadowColor='transparent'};
const blob=(p,c=INK2,t=1)=>{path(p,t);g.fillStyle=c;if(c!==INK2){g.save();no();g.fill();g.restore()}else g.fill()};
/* 留白：物件疊在一起時，外面先描一圈底色，才分得出前後 */
const cut=(p,w=2.6,t=1)=>{g.save();g.globalCompositeOperation='destination-out';path(p,t);g.lineWidth=w*2;g.lineJoin='round';g.strokeStyle='#000';g.stroke();g.restore();blob(p,INK2,t)};
const limb=(a,b,c,w0,w1,edge=0)=>{const N=14,L=[],R=[];for(let i=0;i<=N;i++){const t=i/N,u=1-t,x=u*u*a[0]+2*u*t*b[0]+t*t*c[0],y=u*u*a[1]+2*u*t*b[1]+t*t*c[1],dx=2*u*(b[0]-a[0])+2*t*(c[0]-b[0]),dy=2*u*(b[1]-a[1])+2*t*(c[1]-b[1]),l=Math.hypot(dx,dy)||1,w=(w0+(w1-w0)*t)/2;L.push([x-dy/l*w,y+dx/l*w]);R.unshift([x+dy/l*w,y-dx/l*w])}const p=[...L,...R];g.beginPath();p.forEach(([x,y],i)=>g[i?'lineTo':'moveTo'](x,y));g.closePath();if(edge){g.save();g.globalCompositeOperation='destination-out';g.lineWidth=edge*2;g.lineJoin='round';g.stroke();g.restore()}g.fillStyle=INK2;g.fill();disc(...a,w0/2);disc(...c,w1/2)};
const disc=(x,y,r,c=INK2)=>{g.beginPath();g.arc(x,y,r,0,TP);g.fillStyle=c;if(c!==INK2){g.save();no();g.fill();g.restore()}else g.fill()};
const oval=(x,y,a,b,r=0,c=INK2)=>{g.beginPath();g.ellipse(x,y,a,b,r,0,TP);g.fillStyle=c;if(c!==INK2){g.save();no();g.fill();g.restore()}else g.fill()};
const wl=(p,w=1.6,c=CC)=>{g.save();no();g.beginPath();g.moveTo(...p[0]);if(p.length===3)g.quadraticCurveTo(...p[1],...p[2]);else p.slice(1).forEach(q=>g.lineTo(...q));g.lineWidth=w;g.lineCap='round';g.strokeStyle=c;g.stroke();g.restore()};
const put=(x,y,s,r,f)=>{g.save();g.translate(x,y);g.rotate(r);g.scale(s,Math.abs(s));f();g.restore()};
const inner=f=>{g.save();no();f();g.restore()};
const skin=(p,w=1.7)=>{g.save();no();path(p,1);g.lineWidth=w*2;g.lineJoin='round';g.strokeStyle=INK2;g.stroke();g.fillStyle=CC;g.fill();g.restore()};
const spiral=(x,y,r,w=1.7)=>inner(()=>{g.beginPath();for(let i=0;i<=34;i++){const a=i*.36,q=r*(1-i/38);g[i?'lineTo':'moveTo'](x+Math.cos(a)*q,y+Math.sin(a)*q)}g.lineWidth=w;g.lineCap='round';g.strokeStyle=CC;g.stroke()});
/* ---------- 程式畫的小配件 ---------- */
const PROP={
egg:()=>{blob([[0,-11],[6.6,-4],[8,3.6],[4.4,9],[-4.4,9],[-8,3.6],[-6.6,-4]]);wl([[-4.4,.6],[-4,-4],[-1.4,-7]],1.8);oval(2.6,1.6,1.8,1.4,0,CC);oval(-1.6,5,1.4,1.1,0,CC);disc(4.6,5.6,.9,CC)},
rock:()=>{blob([[-10,3],[-8.6,-6],[-1,-10.4],[7,-7.6],[11,0],[8,8],[-2,9.6],[-8.6,8]]);wl([[-5.6,-.4],[-4.6,-4.6],[-1,-6.4]],1.8);wl([[2,-3],[4.6,1],[2.6,4.6]],1.6);wl([[4.6,1],[7.4,1.6]],1.5)},
fruit:()=>{limb([0,-5],[.6,-9],[3.4,-12],2.4,1.8);blob([[2.6,-9.6,1],[8,-13.4],[12,-10.6,1],[7.6,-7.6]]);blob([[0,-5.6],[5,-7.4],[9.6,-2.6],[8,5.4],[3,9.4],[0,8.4],[-3,9.4],[-8,5.4],[-9.6,-2.6],[-5,-7.4]]);wl([[-6,1],[-6,-3],[-3.4,-4.6]],1.9)},
hive:()=>{limb([0,-12],[0,-10],[0,-8],2.6,2.6);blob([[-4,-10],[4,-10],[9,-3],[9.6,3],[5,9.6],[-5,9.6],[-9.6,3],[-9,-3]]);wl([[-7,-3.6],[0,-1.4],[7,-3.6]],1.6);wl([[-8.4,2.2],[0,4.6],[8.4,2.2]],1.6);oval(1,6.6,2.2,1.6,0,CC);cut([[9,-10],[12,-12],[15.4,-10],[12,-7.6]],.8);wl([[11.6,-11.4],[11.6,-8.4]],1);oval(10.6,-14,2.4,1.4,-.6)},
pearl:()=>{blob([[-11,2],[-7,-8],[0,-11],[7,-8],[11,2],[5,4.6],[-5,4.6]]);[[-5,-6,-3,1],[0,-8,0,0],[5,-6,3,1]].forEach(a=>wl([[a[0],a[1]],[a[2],a[3]]],1.5));cut([[-11,5],[0,8],[11,5],[6,11],[-6,11]],.9);inner(()=>{disc(0,3.4,5.6);disc(0,3.4,4.2,CC);g.beginPath();g.arc(-.6,2.8,2,3.2,4.8);g.lineWidth=1.2;g.strokeStyle=INK2;g.stroke()})},
urchin:()=>{for(let i=0;i<14;i++){const a=i*TP/14;blob([[Math.cos(a-.2)*6,Math.sin(a-.2)*6,1],[Math.cos(a)*(i%2?12.4:10),Math.sin(a)*(i%2?12.4:10),1],[Math.cos(a+.2)*6,Math.sin(a+.2)*6,1]],INK2,0)}disc(0,0,7);wl([[-3.8,-1.4],[-1.4,-.2]],1.6);wl([[3.8,-1.4],[1.4,-.2]],1.6);wl([[-2,3.4],[0,2.2],[2,3.4]],1.4)},
bone:()=>put(0,0,1,-.6,()=>{limb([-6,0],[0,.6],[6,0],4.6,4.6);[[-7.6,-2.8],[-7.6,2.8],[7.6,-2.8],[7.6,2.8]].forEach(([x,y])=>disc(x,y,3.4));wl([[-4.4,-.8],[3,-.6]],1.4)}),
note:()=>{limb([4.4,5],[4.6,-3],[4.4,-10],2.6,2.6);blob([[3.4,-11.4,1],[8,-8.6],[11.6,-3],[10,3,1],[9,-2],[4.6,-5]]);oval(0,6,5.8,4.4,-.4);oval(-1,5,1.8,1.1,-.4,CC)},
meteor:()=>{blob([[2,-7],[8,-13,1],[8.6,-8],[14.6,-10,1],[11,-4],[15,-1,1],[8,4]]);disc(-1.6,1.6,8.4);wl([[-6.4,1.6],[-6,-2.4],[-2.6,-4]],1.8);disc(1,3.8,1.7,CC);disc(-3.4,5.8,1.1,CC);disc(2.6,-.6,1,CC)},
axe:()=>{limb([-1,11],[0,0],[1,-11],3,3);cut([[1,-9,1],[7,-12,1],[11,-4],[7.4,4,1],[1,1.6,1]],.8);cut([[-1,-8,1],[-6.6,-10,1],[-6.4,0,1],[-1,1,1]],.8);wl([[7.4,-9.4],[9,-4],[7,1.4]],1.4)},
bolt:()=>{blob([[2,-13,1],[-8,1,1],[-1.6,1,1],[-4,13,1],[8,-3,1],[1.6,-3,1],[7,-13,1]],INK2,0);wl([[1.6,-9.6],[-3.6,-1.6]],1.6)},
flame:()=>{blob([[0,-14,1],[3,-6],[7,-7,1],[8.6,2],[4.6,9],[-4.6,9],[-8.6,2],[-6,-4,1],[-3,-3]]);blob([[0,-3,1],[3.4,3],[0,7.4],[-3.4,3]],CC)},
bucket:()=>{g.lineCap='round';g.strokeStyle=INK2;g.lineWidth=2;g.beginPath();g.arc(0,-4,8.6,Math.PI*1.08,Math.PI*1.92);g.stroke();blob([[-9.4,-4,1],[9.4,-4,1],[6.6,9.6],[-6.6,9.6]]);inner(()=>{oval(0,-4,9.4,3,0,INK2);oval(0,-4.2,7.2,1.8,0,CC)});wl([[-6.8,2],[0,3.8],[6.8,2]],1.6);[[10,-9],[13,-5]].forEach(([x,y])=>blob([[x,y-3,1],[x+1.7,y+1],[x-1.7,y+1]]))},
fist:()=>{cut([[-8,-5],[-3,-9],[5,-9],[9,-4],[8,4],[2,8.6],[-6,7],[-9.4,1]],.8);[-3.4,.6,4.6].forEach(x=>wl([[x,-7],[x+.3,-1.6]],1.4));wl([[-8,1],[-3,1.8],[2,.6]],1.5)},
wave:()=>{disc(0,0,10);spiral(0,0,7.4,2);[[-9,-9],[9.4,-9.4]].forEach(([x,y])=>blob([[x,y-3.4,1],[x+2,y+1.4],[x-2,y+1.4]]))},
leaf:()=>{blob([[-10,6,1],[-7,-5],[4,-9],[11,-8,1],[8,3],[-2,8]]);wl([[-8,5],[0,0],[8,-6]],1.5);wl([[-1.6,1],[-1,-4.6]],1.2);wl([[2.6,-2.4],[5.4,1.6]],1.2)}
};
/* 手繪圖案：先把輪廓填淺色（臉、牙齒等留白），再疊上黑色 */
const drawn=key=>{const [sil,ink]=ART[key];g.scale(.1,.1);g.fillStyle=CC;g.fill(new Path2D(sil),'evenodd');g.fillStyle=INK2;g.fill(new Path2D(ink),'evenodd')};
/* 圖案快取：同一個圖案只畫一次 */
const X0=60,Y0=96,W=120,H=130,store=new Map();
const paste=(c,key,art,x,y,s,flip,rot=0,sy=1)=>{const z=Math.max(.5,Math.round(s*(c._s||1)*20)/20),id=key+'|'+z;let v=store.get(id);
 if(!v){if(store.size>320)store.clear();v=document.createElement('canvas');v.width=Math.ceil(W*z);v.height=Math.ceil(H*z);const old=g;g=v.getContext('2d');g.scale(z,z);g.translate(X0,Y0);art();g=old;store.set(id,v)}
 c.save();c.translate(x,y);if(rot)c.rotate(rot);c.scale(flip?-1:1,sy);c.drawImage(v,-X0*s,-Y0*s,W*s,H*s);c.restore()};
/* 異獸：有兩個動作的用 pose 'A'、'B' 切換（丟之前／丟出去、左拍／右拍、睡著／驚醒、舉斧／劈下）；沒有睡姿的，睡著時壓低一點 */
const NAPS=[8,13,14];
return{hero:(c,k,x,y,pose='stand',s=1,flip=0)=>paste(c,'p'+k+pose,()=>drawn('p'+k+pose),x,y,s,flip),
 foe:(c,n,x,y,s=1,{flip=0,sleep=0,rot=0,pose=''}={})=>{let key='f'+n;if(!ART[key])key+=pose||(NAPS.includes(n)?sleep?'A':'B':'A');paste(c,key,()=>drawn(key),x,y,s,flip,rot,sleep&&!NAPS.includes(n)?.86:1)},
 pal:(c,n,x,y,s=1,{flip=0,sleep=0,rot=0}={})=>paste(c,'b'+n,()=>drawn('b'+n),x,y,s,flip,rot,sleep?.86:1),
 prop:(c,n,x,y,s=1,rot=0,sy=1)=>paste(c,'o'+n,ART['o'+n]?()=>drawn('o'+n):PROP[n],x,y,s,0,rot,sy),pair:n=>!ART['f'+n]};
})();
