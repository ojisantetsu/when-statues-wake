/* 太空大地圖「星海鐘塔」：蘑菇星 → 冰晶環星 → 熔岩星 → 齒輪機械星，每顆 15 格。介面和 scene.js 相同，由 main.js 依選擇的地圖載入。 */
window.createSpace=function(cv){
const T=THREE,PI2=Math.PI*2;
const pal={grass:'#8cc152',rock:'#a9785c',wall:'#f4e3c3',stone:'#cdb8a4',roof:'#d8553f',roof2:'#3f7f9a',wood:'#94603b',gold:'#f3b63a',path:'#fff0c9',event:'#f08a5d',leaf:'#5fa04a',leaf2:'#e79a3c',cloud:'#fff1df',dark:'#4a3036',skin:'#ffdcb8',p1:'#d94b45',p2:'#2f86a6',p3:'#e2a12b',p4:'#7a57a8',cheek:'#f58f7f'};
/* 黃昏與入夜的天空：[上, 中, 下] */
const DAY=['#5f8fb8','#ffc98a','#ffe9bd'],NIGHT=['#1d2856','#7a5a92','#e58f7c'];

const R=new T.WebGLRenderer({canvas:cv,antialias:false,powerPreference:'low-power'});
R.autoClear=false;R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap;R.shadowMap.autoUpdate=false; // 陰影只算一次
const scene=new T.Scene(),cam=new T.PerspectiveCamera(30,1,4,700);scene.add(cam);
const sun=new T.DirectionalLight(0xffffff,1),hemi=new T.HemisphereLight(0xffffff,0xffffff,.4);
sun.castShadow=true;sun.shadow.mapSize.set(3072,3072);sun.shadow.bias=-.0015;sun.shadow.normalBias=.05;
Object.assign(sun.shadow.camera,{left:-60,right:60,top:52,bottom:-48,near:1,far:240});sun.target.position.set(3,4,0);sun.position.set(66,78,84);
scene.add(sun,sun.target,hemi);
/* 三階光影 */
const ramp=new Uint8Array(256),rampT=new T.DataTexture(ramp,64,1,T.RGBAFormat);rampT.minFilter=rampT.magFilter=T.LinearFilter;
for(let i=0;i<64;i++){const x=i/63,e=.05,sm=q=>Math.min(1,Math.max(0,(x-q+e)/(2*e))),v=.52+.28*sm(.55)+.24*sm(.72);ramp.fill(Math.min(255,v*243),i*4,i*4+3);ramp[i*4+3]=255}
const M={};for(const k in pal)M[k]=new T.MeshToonMaterial({color:pal[k],gradientMap:rampT});
M.glow=new T.MeshBasicMaterial({color:'#ffe08a'});M.face=new T.MeshBasicMaterial({color:'#fff6d8'});
const shadowMat=new T.MeshBasicMaterial({color:'#4a3036',transparent:true,opacity:.28,depthWrite:false});

/* 小工具 */
let seed=7;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647,rr=(a,b)=>a+rnd()*(b-a);
const mesh=(g,m,p,x=0,y=0,z=0,sh=true)=>{const o=new T.Mesh(g,M[m]);o.position.set(x,y,z);o.castShadow=o.receiveShadow=sh;p.add(o);return o};
const box=(w,h,d)=>new T.BoxGeometry(w,h,d),cyl=(a,b,h,n=16)=>new T.CylinderGeometry(a,b,h,n),cone=(r,h,n=16)=>new T.ConeGeometry(r,h,n),ball=(r,n=16)=>new T.SphereGeometry(r,n,Math.ceil(n*.7));
const flat=g=>{g=g.toNonIndexed();g.computeVertexNormals();return g};
const grp=(p,x,y,z)=>{const g=new T.Group();g.position.set(x,y,z);p.add(g);return g};
const world=new T.Group();scene.add(world);

const spin=[];
const gear=(p,x,y,z,r,sp,m='gold')=>{const s=new T.Shape(),n=Math.round(r*11),q=Math.PI*2/n;for(let i=0;i<n;i++)[[0,.82],[.22,.82],[.32,1],[.68,1],[.78,.82]].forEach(([f,k],j)=>{const a=(i+f)*q;s[i||j?'lineTo':'moveTo'](Math.cos(a)*r*k,Math.sin(a)*r*k)});
 for(let i=0;i<4;i++){const h=new T.Path(),a=i*Math.PI/2+.78;h.absarc(Math.cos(a)*r*.46,Math.sin(a)*r*.46,r*.19,0,7);s.holes.push(h)}
 const o=mesh(new T.ExtrudeGeometry(s,{depth:.2,bevelEnabled:false,curveSegments:10}),m,p,x,y,z);mesh(cyl(r*.15,r*.15,.34,12),'wood',o,0,0,.1).rotation.x=Math.PI/2;o.userData.dyn=1;spin.push([o,sp]);return o};
Object.assign(M,Object.fromEntries(Object.entries({capA:'#e0607a',capB:'#8f6fd0',capC:'#f2a24e',capD:'#4fb7b0',stem:'#f3e6d2',spot:'#fff4e2',moss:'#5fae8a',ice1:'#bfe6f7',ice2:'#8fc4ea',ice3:'#e9f7fc',snow:'#f3f8fc',basalt:'#54384a',basalt2:'#3a2a3e',obsid:'#2c2440',brass:'#d9a14e',copper:'#b8704c',teal:'#3f8f92',steel:'#aeb4c4',steel2:'#7d86a0',road:'#f2dcae',plateA:'#b98a5e',plateB:'#4c8488',rockS:'#7a6a94',rockT:'#9a86a8',hullW:'#f7f1ea',deep:'#2b2a66',water:'#9fb4ff'}).map(([k,c])=>[k,new T.MeshToonMaterial({color:c,gradientMap:rampT})])));
Object.assign(M,Object.fromEntries(Object.entries({lumA:'#8ff7e4',lumB:'#ff9fd6',lumC:'#c8f77a',lumD:'#b9c6ff',lava:'#ff8a30',lava2:'#ffd05a',lamp:'#ffe39a',iceL:'#c9f4ff'}).map(([k,c])=>[k,new T.MeshBasicMaterial({color:c})])));
const merge=(root,cast=true)=>{root.updateMatrixWorld(true);const inv=root.matrixWorld.clone().invert(),b={},gone=[];
 const walk=o=>o.children.forEach(c=>{if(c.userData.dyn)return;if(c.isMesh){const k=c.material.uuid+(c.castShadow?1:0);(b[k]=b[k]||[]).push(c);gone.push(c)}walk(c)});walk(root);
 for(const k in b){let n=0;const gs=b[k].map(o=>{const g=(o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone()).applyMatrix4(new T.Matrix4().multiplyMatrices(inv,o.matrixWorld));n+=g.attributes.position.count;return g});
  const P=new Float32Array(n*3),N=new Float32Array(n*3);let i=0;gs.forEach(g=>{P.set(g.attributes.position.array,i);N.set(g.attributes.normal.array,i);i+=g.attributes.position.array.length});
  const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(P,3));g.setAttribute('normal',new T.BufferAttribute(N,3));
  const m=new T.Mesh(g,b[k][0].material);m.castShadow=cast&&b[k][0].castShadow;m.receiveShadow=cast&&b[k][0].receiveShadow;root.add(m)}
 gone.forEach(o=>o.parent.remove(o))};
const v3=(x,y,z)=>new T.Vector3(x,y,z),cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),ss=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)},UP=v3(0,1,0);

/* ---------- 四顆星球：中心、半徑、路線（球面上的 [右, 前] 座標） ---------- */
const ZN=['蘑菇星','冰晶環星','熔岩星','齒輪機械星'],COUNT=[15,15,15,15],LAST=59;
const PL=[
 {c:v3(-26,-14,14),r:12.6,p:[[-8,-5],[-3,-8.2],[3,-7.6],[6.2,-4],[2,-1.4],[-4,-1],[-8,2.2],[-5,6],[1,6.2],[5.5,3.4],[9.6,.6]]},
 {c:v3(17,-11,12),r:12,p:[[-9.4,.4],[-7,5],[-1,7],[5,6.2],[7.6,2.2],[3,.2],[-3,-1],[-6.2,-4.6],[-1,-7.8],[4,-7],[8.4,-4.6]]},
 {c:v3(30,22,-24),r:12.8,p:[[-7,7.6],[-1,8.2],[5.6,6.6],[8.6,2],[4,-.2],[-2,2.2],[-7.4,1],[-6,-4],[0,-4.4],[5.4,-6],[2,-9],[-5.6,-8.2]]},
 {c:v3(-14,25,-27),r:12.4,p:[[9.6,.4],[7,5.4],[1,7.4],[-5,6.4],[-8.2,2],[-5,-1.8],[.4,1.6],[5,-1.6],[4.6,-6],[-.6,-6.6]]}];
const TILT=[.5,.5,.98,.98]; // 上面兩顆往前傾，全景才看得到路
PL.forEach((P,k)=>{P.X=v3(1,0,0);P.N=v3(0,Math.cos(TILT[k]),Math.sin(TILT[k]));P.V=v3(0,-Math.sin(TILT[k]),Math.cos(TILT[k]));P.k=k;const cv2=new T.CatmullRomCurve3(P.p.map(([u,v])=>v3(u,0,v)),false,'centripetal');cv2.arcLengthDivisions=500;P.curve=cv2;P.pts=cv2.getSpacedPoints(110)});
const dirOf=(P,u,v)=>{const h=Math.hypot(u,v)||1e-6,a=h/P.r;return P.N.clone().multiplyScalar(Math.cos(a)).addScaledVector(P.X,u/h*Math.sin(a)).addScaledVector(P.V,v/h*Math.sin(a))};
const uvOf=(P,d)=>{const a=Math.acos(cl(d.dot(P.N),-1,1)),s=Math.sin(a)||1e-6;return[d.dot(P.X)/s*a*P.r,d.dot(P.V)/s*a*P.r]};
const distUV=(P,u,v)=>{let m=1e9;for(const p of P.pts){const q=(p.x-u)**2+(p.z-v)**2;if(q<m)m=q}return Math.sqrt(m)};
const n3=(d,f,o=0)=>.5+.5*(Math.sin(d.x*f+o+Math.sin(d.y*f*1.3+o)*1.2)*Math.sin(d.y*f*.9+2+o*1.7+Math.sin(d.z*f*1.1))*.6+Math.sin(d.z*f*1.2+o*.6+Math.sin(d.x*f*1.6+1)*1.1)*.4);
const AMP=[1.5,1.7,2,.35];
const surfR=(P,d)=>{const[u,v]=uvOf(P,d),q=distUV(P,u,v),far=ss(1.7,5.5,q);let h=(n3(d,3.1,P.k*3)*.65+n3(d,7.3,P.k)*.35-.45)*AMP[P.k]*far;if(P.k==3)h=Math.round(h*5)/5;return P.r+h};
const at3=(P,u,v,up=0)=>{const d=dirOf(P,u,v);return[P.c.clone().addScaledVector(d,surfR(P,d)+up),d]};
const cells=[],nrm=[],zone=[];
PL.forEach((P,k)=>P.curve.getSpacedPoints(14).forEach(p=>{const[q,d]=at3(P,p.x,p.z);cells.push([q.x,q.y,q.z]);nrm.push(d);zone.push(k)}));
const groups=PL.map(()=>grp(scene,0,0,0));

/* 星球表面：頂點上色 */
{const C=k=>new T.Color(k),A=['#5fb39a','#a9cfe6','#6a4452','#b5835a'].map(C),B=['#4a8f9a','#7fb0da','#4a3246','#96654a'].map(C),pk=['#9a78c8','#8fa8e4','#8f4a46','#4f9494'].map(C),nr=['#a9d8a0','#cfe4f0','#8a5a56','#c79a68'].map(C),lava=C('#ff9a3c'),lav2=C('#ffd76a'),dk=C('#5a3f46'),mat=new T.MeshToonMaterial({color:'#fff',vertexColors:true,gradientMap:rampT});
 PL.forEach((P,k)=>{const g=new T.SphereGeometry(1,104,70),p=g.attributes.position,N=g.attributes.normal,col=[],d=v3(),e=.012;
  for(let i=0;i<p.count;i++){d.set(p.getX(i),p.getY(i),p.getZ(i)).normalize();const R0=surfR(P,d),t1=Math.abs(d.y)<.9?v3(0,1,0).cross(d).normalize():v3(1,0,0).cross(d).normalize(),t2=d.clone().cross(t1),pt=q=>q.clone().normalize().multiplyScalar(surfR(P,q.clone().normalize()));
   const a=pt(d.clone().addScaledVector(t1,e)).sub(pt(d.clone().addScaledVector(t1,-e))),b=pt(d.clone().addScaledVector(t2,e)).sub(pt(d.clone().addScaledVector(t2,-e))),n=a.cross(b).normalize();if(n.dot(d)<0)n.negate();N.setXYZ(i,n.x,n.y,n.z);p.setXYZ(i,P.c.x+d.x*R0,P.c.y+d.y*R0,P.c.z+d.z*R0);
   const[u,v]=uvOf(P,d),q=distUV(P,u,v),c=A[k].clone().lerp(B[k],ss(.4,.62,n3(d,4.4,k+5)));c.lerp(pk[k],ss(.62,.76,n3(d,5.6,k*2+1))*.75);c.lerp(nr[k],(1-ss(1.2,2.6,q))*.55);
   col.push(c.r,c.g,c.b)}
  g.setAttribute('color',new T.Float32BufferAttribute(col,3));const o=new T.Mesh(g,mat);o.castShadow=o.receiveShadow=true;o.userData.dyn=1;groups[k].add(o)})}
/* 路：貼著球面 */
PL.forEach((P,k)=>{const n=130,V=[],I=[],pts=P.curve.getSpacedPoints(n);pts.forEach((p,i)=>{const a=pts[Math.max(0,i-1)],b=pts[Math.min(n,i+1)],tx=b.x-a.x,tz=b.z-a.z,l=Math.hypot(tx,tz),w=.95*Math.min(1,.35+Math.min(i,n-i)*.12);[-1,-.33,.33,1].forEach(s=>{const[q]=at3(P,p.x-tz/l*s*w,p.z+tx/l*s*w,.09);V.push(q.x,q.y,q.z)});if(i<n)for(let j=0;j<3;j++){const q=i*4+j;I.push(q,q+4,q+1,q+1,q+4,q+5)}});
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(V,3));g.setIndex(I);g.computeVertexNormals();const nn=v3().fromBufferAttribute(g.attributes.normal,260),dd=v3().fromBufferAttribute(g.attributes.position,260).sub(P.c);if(nn.dot(dd)<0){g.setIndex(I.map((_,i)=>I[i-i%3+[0,2,1][i%3]]));g.computeVertexNormals()}const o=new T.Mesh(g,M.road);o.receiveShadow=true;groups[k].add(o)});

/* ---------- 擺設：都朝星球外側長 ---------- */
/* 房子若正好在棋格前方，縮小以免擋住棋子 */
const low=(k,u,v,s)=>{let f=1;for(let i=0;i<15;i++){const c=PL[k].curve.getPointAt(i/14),a=Math.abs(c.x-u),d=v-c.z;if(a<1.3*s+.45&&d>0&&d<4)f=Math.min(f,d<2.5?.52:d<3.3?.62:.74)}return s*f};
const used=PL.map(()=>[]),put=(k,u,v,s=1,ry=0,dy=0)=>{const[q,d]=at3(PL[k],u,v,dy),g=grp(groups[k],q.x,q.y,q.z);g.quaternion.setFromUnitVectors(UP,d).multiply(new T.Quaternion().setFromAxisAngle(UP,ry));g.scale.setScalar(s);return g};
const keep=(k,u,v,r)=>used[k].push([u,v,r]),clear=(k,u,v,r)=>distUV(PL[k],u,v)>r&&used[k].every(([a,b,q])=>Math.hypot(a-u,b-v)>q+r*.55),open=(k,u,v,n)=>{for(let j=1;j<=n;j+=.8)if(distUV(PL[k],u,v-j)<1.4)return false;return true};
const limb=(p,m,a,b,r0,r1,n=6)=>{const d=v3(b[0]-a[0],b[1]-a[1],b[2]-a[2]),L=d.length(),o=mesh(new T.CylinderGeometry(r1,r0,L,n,1,true),m,p,(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2);o.quaternion.setFromUnitVectors(UP,d.normalize());return o};
const lathe=(p,m,L,n=14,y=0)=>mesh(new T.LatheGeometry(L.map(q=>new T.Vector2(...q)),n),m,p,0,y);
const GL=[],wp=v3(),halo=(g,x,y,z,s,c)=>{g.updateWorldMatrix(true,false);wp.set(x,y,z).applyMatrix4(g.matrixWorld);GL.push([wp.x,wp.y,wp.z,s*g.scale.x,c])};
/* 蘑菇星 */
const CAPS=['capA','capB','capC','capD'];
const shroom=(u,v,s,m,h=1.7,house)=>{if(house)s=low(0,u,v,s);keep(0,u,v,(house?1.5:.9)*s);const g=put(0,u,v,s,house?0:u*2,-.12),R=house?1.55:1.15;lathe(g,'stem',[[house?.95:.42,0],[house?.8:.3,h*.35],[house?.72:.26,h*.7],[house?.8:.34,h]],14);
 mesh(cyl(R*.97,R*.5,.16,20),house?'lamp':'lumA',g,0,h+.02,0,false);const c=mesh(new T.SphereGeometry(R,20,9,0,7,0,1.57),m,g,0,h+.08);c.scale.y=house?.95:.78;
 [[0,1,.26],[.62,.72,.2],[-.6,.74,.22],[.1,.72,.24,.62],[-.15,.7,.2,-.62],[.5,.36,.17,.72],[-.75,.38,.17,.4]].forEach(([x,y,q,z=0])=>{const o=mesh(ball(q*R*.8,8),'spot',g,x*R*.86,h+.08+y*R*c.scale.y*.9,z*R*.86);o.scale.y=.6});
 if(house){mesh(box(.5,.75,.16),'wood',g,0,.42,.86);const d=mesh(cyl(.25,.25,.16,12),'wood',g,0,.8,.86);d.rotation.x=Math.PI/2;[-.52,.52].forEach(x=>{const w=mesh(cyl(.17,.17,.12,12),'lamp',g,x,1.12,.66,false);w.rotation.set(Math.PI/2,0,-x*.7)});halo(g,0,1,1,2.2,'#ffd98a')}else halo(g,0,h-.1,.3,2.6,'#7ff0e0')};
const spore=(u,v,s,m)=>{const g=put(0,u,v,s,u,-.05);for(let i=0;i<4;i++){const a=i*1.7+u,h=.7+rnd()*.9,e=[Math.cos(a)*.4,h,Math.sin(a)*.4];limb(g,'moss',[e[0]*.3,0,e[2]*.3],e,.05,.03,5);mesh(ball(.13+rnd()*.06,8),m,g,...e,false)}halo(g,0,.9,0,1.5,m=='lumB'?'#ff9fd6':'#c8f77a')};
[[-5.6,-5,1.15,'capA'],[.4,-4.6,1.2,'capB'],[-1,2.6,1.25,'capC'],[8.8,-3.6,1.1,'capD'],[-1.6,-11.4,1.3,'capA'],[4.6,-11,1.2,'capC']].forEach(([u,v,s,m])=>shroom(u,v,s,m,1.5,1));
[[-10.6,-9,2.6,'capB',2.6],[9.6,-9.6,2.9,'capA',2.7],[-12.6,-1,2.1,'capD',2.4],[1,-15,3.2,'capB',2.8]].forEach(([u,v,s,m,h])=>shroom(u,v,s,m,h));
/* 冰晶環星 */
const crys=(k,u,v,s,m,m2)=>{keep(k,u,v,s*.8);const g=put(k,u,v,s,u*3,-.15);[[0,0,2.2,.32,0],[.46,.1,1.4,.23,-.36],[-.44,.15,1.7,.25,.32],[.05,-.42,1.1,.2,.1],[.1,.4,.9,.17,-.1]].forEach(([a,b,h,r,t],i)=>{const o=mesh(cyl(r*.85,r,h,6),i%2?m2:m,g,a,h/2,b);o.rotation.z=t;mesh(cone(r*.85,r*1.8,6),i%2?m2:m,o,0,h/2+r*.9)})};
const igloo=(u,v,s,ry)=>{keep(1,u,v,1.7*s);const g=put(1,u,v,s,ry,-.1);mesh(new T.SphereGeometry(1.35,18,8,0,7,0,1.57),'snow',g);[.45,.9].forEach(y=>{const r=Math.sqrt(1.35*1.35-y*y);mesh(new T.TorusGeometry(r,.03,4,24),'ice2',g,0,y).rotation.x=Math.PI/2});const t=mesh(new T.CylinderGeometry(.55,.55,.9,14,1,false,-Math.PI/2,Math.PI),'ice3',g,0,0,1.35);t.rotation.set(-Math.PI/2,0,0);mesh(new T.CircleGeometry(.4,14,0,Math.PI),'lamp',g,0,.02,1.83,false);mesh(cyl(.09,.09,.5,8),'copper',g,.5,1.35,-.2);halo(g,0,.4,2,2,'#ffd98a')};
const pine=(u,v,s)=>{keep(1,u,v,.8*s);const g=put(1,u,v,s,u,-.05);mesh(cyl(.1,.14,.5,7),'wood',g,0,.2);[[.75,.9,.7],[.58,.8,1.2],[.38,.7,1.7]].forEach(([r,h,y],i)=>{mesh(cone(r,h,9),i%2?'ice2':'teal',g,0,y);mesh(cone(r*.62,h*.52,9),'snow',g,0,y+h*.26)})};
[[-3.4,3,1.2,.2],[3.2,3.4,1.15,-.2],[.4,-4.2,1.25,0],[-9,-7.4,1.2,.3]].forEach(a=>igloo(...a));
[[10.4,-9.4,2.3],[-11.6,-3.4,2],[3.4,-11.6,2.6],[-4,-12.4,2.2],[11.4,1.4,1.7]].forEach(([u,v,s])=>crys(1,u,v,s,'ice1','ice2'));
{const P=PL[1],R=grp(groups[1],P.c.x,P.c.y,P.c.z);R.quaternion.setFromUnitVectors(v3(0,0,1),v3(.24,.9,.36).normalize());R.userData.dyn=1;M.rg1=new T.MeshBasicMaterial({color:'#cfeaff',transparent:true,opacity:.62,side:T.DoubleSide,depthWrite:false});M.rg2=new T.MeshBasicMaterial({color:'#a9b6f2',transparent:true,opacity:.5,side:T.DoubleSide,depthWrite:false});M.rg3=new T.MeshBasicMaterial({color:'#f2d9ff',transparent:true,opacity:.42,side:T.DoubleSide,depthWrite:false});
 [[15.6,17.2,'rg1'],[17.5,19.4,'rg2'],[19.7,20.4,'rg1'],[20.7,21.6,'rg3']].forEach(([a,b,m])=>R.add(new T.Mesh(new T.RingGeometry(a,b,96),M[m])));
 const I=grp(R,0,0,0);for(let i=0;i<110;i++){const a=rnd()*PI2,r=rr(15.8,21.4),o=mesh(new T.DodecahedronGeometry(rr(.12,.42)),['ice1','ice3','ice2'][i%3],I,Math.cos(a)*r,Math.sin(a)*r,rr(-.3,.3),false);o.rotation.set(a,r,0)}merge(I,false);I.userData.dyn=1;var ring1=R}
/* 熔岩星 */
const volcano=(u,v,s)=>{keep(2,u,v,2.4*s);const g=put(2,u,v,s,u,-.5);lathe(g,'basalt',[[2.5,0],[1.9,.8],[1.25,1.9],[.8,2.9],[.62,3.3],[.45,3.2],[.38,2.8]],12);mesh(cyl(.5,.5,.1,12),'lava2',g,0,3.02,0,false);for(let i=0;i<4;i++){const a=i*1.6+u;let q=[.6,3.3];[[.82,2.9],[1.28,1.9],[1.95,.8],[2.5,.1]].forEach((w,j)=>{const b=a+Math.sin(j*2+i)*.16;limb(g,j%2?'lava':'lava2',[Math.cos(a)*q[0],q[1],Math.sin(a)*q[0]],[Math.cos(b)*w[0],w[1],Math.sin(b)*w[0]],.1+j*.03,.12+j*.03,5).castShadow=false;q=w})}halo(g,0,3.4,0,4.6,'#ff8a3a');EM.push([g,3.3])};
const EM=[];
const spire=(u,v,s)=>{keep(2,u,v,.8*s);const g=put(2,u,v,s,u*2,-.2);[[0,0,2.4,.46,.06],[.6,.2,1.5,.34,-.24],[-.5,.3,1.2,.3,.26]].forEach(([a,b,h,r,t])=>{const o=mesh(cone(r,h,5),'obsid',g,a,h/2,b);o.rotation.z=t});limb(g,'lava',[.12,.1,.4],[.03,1.3,.2],.05,.02,4).castShadow=false};
const pool=(u,v,s)=>{keep(2,u,v,1.2*s);const g=put(2,u,v,s,u,0);const o=mesh(cyl(1.05,1.05,.1,14),'lava',g,0,.04,0,false);o.scale.x=1.25;mesh(cyl(.6,.6,.1,12),'lava2',g,.1,.06,.05,false);for(let i=0;i<9;i++){const a=i/9*PI2,q=mesh(new T.DodecahedronGeometry(.28+rnd()*.14),'basalt2',g,Math.cos(a)*1.4,.08,Math.sin(a)*1.12);q.rotation.set(a,i,0)}halo(g,0,.5,0,3,'#ff9a4a')};
[[9.6,-8.6,1.5],[-9.4,-13,1.9],[-12,4.6,1.2],[1.6,2.9,.62]].forEach(a=>volcano(...a));[[-3.6,5,1],[1.2,-1.9,.9],[-3,-1.4,.85],[8.6,-3,1],[3.4,3.8,.7]].forEach(([u,v,s])=>{if(clear(2,u,v,1.5*s))pool(u,v,s)});
/* 熔岩裂縫：貼在地表的發光細帶 */
for(let i=0,t=0;i<20&&t++<200;){let u=rr(-15,15),v=rr(-15,14),a=rnd()*PI2;if(!clear(2,u,v,1.8))continue;i++;let q=at3(PL[2],u,v,.0)[0];const n=5+Math.floor(rnd()*5);for(let j=0;j<n;j++){a+=rr(-.8,.8);const L=rr(.8,1.5);u+=Math.cos(a)*L;v+=Math.sin(a)*L;if(distUV(PL[2],u,v)<1.5||Math.hypot(u,v)>19)break;const p=at3(PL[2],u,v,.0)[0],w=.2*(1-j/n*.6);limb(groups[2],j%3?'lava':'lava2',[q.x,q.y,q.z],[p.x,p.y,p.z],w,w*.8,5).castShadow=false;q=p}}
/* 齒輪機械星 */
const gearAt=(u,v,s,m,sp,up=.2,lay)=>{keep(3,u,v,s*.8);const g=put(3,u,v,1,0,0);g.userData.dyn=1;const h=grp(g,0,lay?up:s*.72,0);if(lay)h.rotation.x=-Math.PI/2;gear(h,0,0,0,s,sp,m);mesh(cyl(s*.16,s*.16,.7,10),'steel2',h,0,0,.1).rotation.x=Math.PI/2};
const mech=(u,v,s,k)=>{s=low(3,u,v,s);keep(3,u,v,1.4*s);const g=put(3,u,v,s,0,-.1);const w=['copper','teal','brass'][k%3],t=['teal','brass','copper'][k%3];
 if(k%2){mesh(cyl(.95,1.05,1.7,14),w,g,0,.8);mesh(new T.SphereGeometry(1.02,16,7,0,7,0,1.57),t,g,0,1.65);mesh(cyl(1.1,1.1,.14,16),'steel',g,0,1.65)}else{mesh(box(1.9,1.6,1.6),w,g,0,.75);const r=mesh(cyl(.98,.98,2.1,16,1),t,g,0,1.55);r.rotation.z=Math.PI/2;r.scale.y=1;mesh(box(2.06,.14,1.8),'steel',g,0,1.56)}
 mesh(box(.5,.8,.12),'steel2',g,0,.42,k%2?1:.82);[-.52,.52].forEach(x=>{const o=mesh(cyl(.2,.2,.1,12),'lamp',g,x,1.05,k%2?.86:.82,false);o.rotation.x=Math.PI/2;mesh(new T.TorusGeometry(.22,.05,5,14),'steel',g,x,1.05,k%2?.9:.86)});limb(g,'steel2',[.7,1.6,-.3],[.7,2.9,-.3],.12,.12);mesh(cyl(.17,.17,.1,8),'copper',g,.7,2.9,-.3);limb(g,'steel2',[-.5,2.3,0],[-.5,3.2,0],.04,.04,4);mesh(ball(.12,8),'lumB',g,-.5,3.25,0,false);halo(g,0,1,1.4,2,'#ffd98a')};
const dish=(u,v,s)=>{keep(3,u,v,1.3*s);const g=put(3,u,v,s,-.5,-.1);limb(g,'steel2',[0,0,0],[0,1.4,0],.22,.14,8);const h=grp(g,0,1.7,0);h.rotation.x=.9;mesh(new T.SphereGeometry(1.3,18,7,0,7,2.35,.8),'steel',h,0,1.15).material=M.steel;limb(h,'copper',[0,.2,0],[0,1.2,0],.05,.03,5);mesh(ball(.14,8),'lava2',h,0,1.25,0,false)};M.steel.side=T.DoubleSide;
[[-1.6,4.4,1.15,0],[4.2,3.6,1.1,1],[-2,-4.4,1.15,2],[9,-6,1.2,3],[-9.6,-3,1.2,1],[4,-10.6,1.3,0]].forEach(a=>mech(...a));
gearAt(-11.4,-8,3,'brass',.25);gearAt(-7.6,-10.4,2,'copper',-.375);gearAt(11.8,-10,2.6,'teal',.3);gearAt(2.2,-3.9,.9,'copper',.6,.24,1);gearAt(-3,.4,.8,'brass',-.7,.24,1);gearAt(-9.6,6.6,1.5,'brass',.4,.25,1);dish(8.6,-1.8,1);dish(-5.6,-7,1);
/* 管線 */
[[-10.6,-1,-8.2,-7],[7.4,-9,1.6,-12]].forEach(([a,b,c,d])=>{let q=null;for(let i=0;i<=8;i++){const[p]=at3(PL[3],a+(c-a)*i/8,b+(d-b)*i/8,.35);if(q)limb(groups[3],'copper',[q.x,q.y,q.z],[p.x,p.y,p.z],.17,.17,7);if(i%4==0)mesh(ball(.26,8),'steel2',groups[3],p.x,p.y,p.z);q=p}});
/* 終點：星鐘塔 */
const GOAL=PL[3].p[PL[3].p.length-1],bg0=(keep(3,GOAL[0],GOAL[1]-3.4,3),put(3,GOAL[0]-.2,GOAL[1]-3.2,1.05,0,-.2));
{const g=bg0;mesh(cyl(2.5,2.8,.5,8),'steel2',g,0,.2);[-1.55,1.55].forEach(x=>{mesh(cyl(.36,.46,4.6,10),'brass',g,x,2.6);[1.4,2.9].forEach(y=>mesh(new T.TorusGeometry(.42,.09,6,14),'copper',g,x,y).rotation.x=Math.PI/2);mesh(ball(.42,12),'teal',g,x,5.1)});mesh(box(4,.5,1.2),'copper',g,0,5);const r=mesh(cone(1.9,1.7,4),'teal',g,0,6.7);r.rotation.y=Math.PI/4;const f=mesh(cyl(.95,.95,.22,22),'road',g,0,6.1,.95);f.rotation.x=Math.PI/2;mesh(new T.TorusGeometry(.95,.12,6,24),'brass',g,0,6.1,1.06);limb(g,'dark',[0,6.1,1.12],[0,6.72,1.12],.05,.04,5);limb(g,'dark',[0,6.1,1.12],[.42,6.3,1.12],.05,.04,5);mesh(ball(.3,10),'lamp',g,0,7.8,0,false);halo(g,0,7.8,0,4,'#ffe39a');halo(g,0,3.4,.6,5,'#ffcf7a')}
const bell=grp(bg0,0,4.6,0);bell.userData.dyn=1;bell.scale.setScalar(3.1);mesh(new T.LatheGeometry([[0,0],[.12,0],[.2,-.12],[.24,-.4],[.38,-.62],[.36,-.66],[0,-.6]].map(p=>new T.Vector2(...p)).reverse(),24),'gold',bell);mesh(ball(.09,10),'dark',bell,0,-.68);[-.14,-.46].forEach(y=>mesh(new T.TorusGeometry(y<-.3?.268:.212,.018,6,24),'event',bell,0,y).rotation.x=Math.PI/2);

/* ---------- 散布 ---------- */
const scat=(k,n,r,o,f,lim=14)=>{let c=0,t=0;while(c<n&&t++<n*40){const a=rnd()*PI2,h=Math.sqrt(rnd())*lim,u=Math.cos(a)*h,v=Math.sin(a)*h-1.5;if(!clear(k,u,v,r)||(o&&!open(k,u,v,o)))continue;f(u,v,c);c++}};
scat(0,20,1.7,3.6,(u,v,i)=>shroom(u,v,rr(.55,1.1),CAPS[i%4],rr(1.3,2.1)),17);scat(0,30,1.3,1.6,(u,v,i)=>{keep(0,u,v,.5);spore(u,v,rr(.7,1.1),i%2?'lumB':'lumC')});
scat(1,20,1.6,3.4,(u,v)=>pine(u,v,rr(.8,1.25)),16);scat(1,16,1.4,2.4,(u,v,i)=>crys(1,u,v,rr(.45,.85),'ice1',i%2?'ice2':'iceL'),16);
scat(2,16,1.6,3,(u,v)=>spire(u,v,rr(.7,1.2)),17);scat(2,7,2.2,1.6,(u,v)=>pool(u,v,rr(.5,.8)),15);
scat(3,6,2,3.6,(u,v,i)=>mech(u,v,rr(.7,.95),i+3),14);scat(3,34,1.5,0,(u,v,i)=>{keep(3,u,v,.9);const g=put(3,u,v,rr(.8,1.2),u,-.12);mesh(cyl(1.05,1.1,.3,6),i%3?'plateA':'plateB',g,0,.1);for(let j=0;j<6;j++){const a=j/6*PI2;mesh(ball(.07,5),'steel',g,Math.cos(a)*.82,.26,Math.sin(a)*.82)}},17);
scat(3,9,1.7,1.4,(u,v,i)=>gearAt(u,v,rr(.5,.9),['brass','copper','teal'][i%3],i%2?.6:-.6,.24,1),13);
for(let i=0;i<5;i++)PL.forEach((P,k)=>scat(k,9,1.2,0,(u,v)=>{keep(k,u,v,.5);const g=put(k,u,v,rr(.25,.6),u,-.02),o=mesh(new T.DodecahedronGeometry(1),['moss','snow','basalt2','steel2'][k],g,0,.3);o.scale.y=.7;o.rotation.set(u,v,0)},18));
/* 路燈 */
for(let i=2;i<59;i+=4){const k=zone[i];if(zone[i+1]!==k)continue;const P=PL[k],p=P.curve.getPointAt((i%15)/14),t=P.curve.getTangentAt((i%15)/14),u=p.x+t.z*1.5,v=p.z-t.x*1.5;if(distUV(P,u,v)<1.2)continue;keep(k,u,v,.5);const g=put(k,u,v,1,0,-.05);limb(g,['stem','ice2','basalt2','steel'][k],[0,0,0],[0,1.7,0],.09,.06,6);mesh(ball(.24,10),['lumA','iceL','lava2','lamp'][k],g,0,1.9,0,false);halo(g,0,1.9,0,2.2,['#7ff0e0','#bfefff','#ffb05a','#ffe39a'][k])}

/* ---------- 星橋：從一顆星球到下一顆 ---------- */
const BR=[0,1,2].map(k=>{const a=cells[k*15+14],b=cells[k*15+15],A=v3(...a),B=v3(...b),D=A.distanceTo(B);const c=new T.CubicBezierCurve3(A,A.clone().addScaledVector(nrm[k*15+14],D*.42),B.clone().addScaledVector(nrm[k*15+15],D*.42),B);
 M.br=M.br||new T.MeshBasicMaterial({color:'#cfd8ff',transparent:true,opacity:.75,depthWrite:false});const t=new T.Mesh(new T.TubeGeometry(c,40,.13,5),M.br);t.userData.soft=1;scene.add(t);
 for(let i=1;i<9;i++){const p=c.getPointAt(i/9),s=new T.Shape();for(let j=0;j<10;j++){const q=j/10*PI2,r=j%2?.24:.52;s[j?'lineTo':'moveTo'](Math.sin(q)*r,Math.cos(q)*r)}const o=mesh(new T.ExtrudeGeometry(s,{depth:.14,bevelEnabled:false}),i%2?'lamp':'lumB',groups[k],p.x,p.y,p.z,false);o.rotation.set(-1.1,0,i);GL.push([p.x,p.y,p.z,2,i%2?'#ffe39a':'#ffb0e0'])}return c});

/* 格子（種類由 rules.js 的 MAPS.space 決定） */
if(cells.length!==Rules.LAST+1)throw Error('格子數不符：'+cells.length);
cells.forEach(([x,y,z],i)=>{const k=Rules.kind(i),W=grp(groups[zone[i]],x,y,z);W.quaternion.setFromUnitVectors(UP,nrm[i]);const disc=(m,r=.62)=>mesh(cyl(r,r+.05,.3,20),m,W,0,.12);
 if(k=='goal'){mesh(cyl(1.05,1.1,.34,28),'gold',W,0,.12);mesh(cyl(.84,.84,.06,28),'path',W,0,.31)}
 else if(k=='energy'){disc('gold');mesh(cyl(.22,.22,.06,6),'wood',W,0,.3)}
 else if(k=='event'){disc('event');const s=new T.Shape();for(let j=0;j<10;j++){const a=j/10*PI2,q=j%2?.17:.38;s[j?'lineTo':'moveTo'](Math.sin(a)*q,Math.cos(a)*q)}const o=mesh(new T.ExtrudeGeometry(s,{depth:.06,bevelEnabled:false}),'path',W,0,.27);o.rotation.x=-Math.PI/2}
 else if(k=='monster'){disc('p4',.68);[[0,.1,.19],[-.22,-.14,.1],[0,-.24,.1],[.22,-.14,.1]].forEach(([a,b,q])=>mesh(cyl(q,q,.06,12),'path',W,a,.3,-b))}
 else if(k=='up'){disc('p2');/* 傳送門：立起來的光環 */const G=grp(W,0,1.55,-1.25);mesh(new T.TorusGeometry(1.25,.17,8,30),'steel',G,0,0,0);mesh(new T.TorusGeometry(1.25,.07,6,30),'lumA',G,0,0,.14,false);for(let j=0;j<6;j++){const a=j/6*PI2;mesh(ball(.16,8),'gold',G,Math.cos(a)*1.25,Math.sin(a)*1.25,.1)}[[1.02,'pt1'],[.72,'pt2'],[.4,'lumA']].forEach(([r,m],j)=>{M[m]=M[m]||new T.MeshBasicMaterial({color:j?'#8f9bff':'#4fc7e6'});mesh(new T.CircleGeometry(r,26),m,G,0,0,-.04+j*.03,false)});halo(W,0,1.55,-1,4.4,'#7fdcff')}
 else if(k=='down'){disc('deep',.72);/* 黑洞：黑球加旋渦 */M.bh=M.bh||new T.MeshBasicMaterial({color:'#120c2a'});mesh(cyl(.36,.36,.08,18),'bh',W,0,.3,0,false);for(let j=0;j<16;j++){const a=j*.72,q=.36+j*.026;mesh(ball(.05+j*.004,5),j%3?'lumB':'lumD',W,Math.cos(a)*q,.33,Math.sin(a)*q,false)}halo(W,0,.4,0,1.7,'#c78fff')}
 else disc('path')});
/* 原創棋子：尖帽學徒、護目鏡技師、蘑菇信差、狐帽旅人 */
const pawns=[];
const pawn=(i,m,kind)=>{const g=grp(scene,0,0,0);
 mesh(cyl(.3,.4,.14,18),'wood',g,0,.07);mesh(cyl(.17,.36,.62,16),m,g,0,.44);mesh(new T.TorusGeometry(.19,.075,8,18),kind==1?'roof':'gold',g,0,.75).rotation.x=Math.PI/2;
 [-1,1].forEach(s=>mesh(ball(.09,10),'skin',g,s*.33,.46,.12));
 const h=grp(g,0,.78,0);h.scale.setScalar(1.3);mesh(ball(.36,20),'skin',h,0,.3);
 [-1,1].forEach(s=>{const e=mesh(ball(.052,10),'dark',h,s*.13,.29,.335,false);e.scale.set(.85,1.35,.5);const k=mesh(ball(.06,10),'cheek',h,s*.225,.18,.27,false);k.scale.set(1,.6,.4)});
 if(kind==0){mesh(cyl(.56,.56,.06,22),m,h,0,.5).rotation.x=-.12;const k=mesh(cone(.33,.75,16),m,h,0,.86,-.05);k.rotation.x=-.16;mesh(cyl(.335,.345,.1,16),'gold',h,0,.56,-.01)}
 if(kind==1){const k=mesh(new T.SphereGeometry(.4,20,10,0,7,0,1.45),m,h,0,.33,-.03);k.rotation.x=-.25;[-1,1].forEach(s=>{const q=mesh(cyl(.125,.125,.1,14),'gold',h,s*.14,.52,.31);q.rotation.x=1.25;const w=mesh(cyl(.085,.085,.12,14),'path',h,s*.14,.525,.32);w.rotation.x=1.25})}
 if(kind==2){const k=mesh(new T.SphereGeometry(.55,22,10,0,7,0,1.57),m,h,0,.4);k.scale.y=.82;mesh(cyl(.55,.4,.07,22),'path',h,0,.38);[[0,.8,.2],[.32,.66,.24],[-.33,.62,.27],[.1,.62,.45]].forEach(p=>mesh(ball(.09,10),'path',h,...p))}
 if(kind==3){const k=mesh(new T.SphereGeometry(.41,20,12,0,7,0,1.5),m,h,0,.31,-.05);k.rotation.x=-.3;[-1,1].forEach(s=>{const e=mesh(cone(.15,.36,4),m,h,s*.24,.72,-.02);e.rotation.z=-s*.25});const t=mesh(ball(.2,12),m,g,.05,.42,-.42);t.scale.set(.8,.8,1.5);mesh(ball(.12,10),'path',g,.05,.42,-.7)}
 g.scale.setScalar(1.3);merge(g,false);
 const sh=new T.Mesh(new T.CircleGeometry(.52,20),shadowMat);sh.rotation.x=-Math.PI/2;scene.add(sh);pawns.push({g,sh})};
/* 異獸平常不出現在棋盤上；踩到腳印格時，才冒出牠形狀的白煙（順序同 rules.js 的 FOES）。
   每團煙是 [左右, 高度, 半徑]，全部用一個 InstancedMesh 一次畫完 */
const SHAPES=[
 [[0,.5,.42],[-.26,.2,.22],[.26,.2,.22],[0,1.08,.38],[-.27,1.42,.13],[.27,1.42,.13],[-.5,.78,.2],[.5,.78,.2],[-.74,.98,.21],[.74,.98,.21],[-.98,1.2,.18],[.98,1.2,.18],[-.86,.8,.16],[.86,.8,.16],[-1.12,.98,.13],[1.12,.98,.13]],
 [[0,.14,.22],[0,.4,.17],[0,.64,.22],[0,.95,.37],[-.38,1.06,.28],[.38,1.06,.28],[0,1.5,.33],[-.1,1.38,.18],[.1,1.38,.18],[-.4,1.62,.12],[.4,1.62,.12],[-.62,.92,.13],[.62,.92,.13]],
 /* 獨足焰鶴 */ [[0,.14,.1],[0,.33,.1],[0,.52,.11],[0,.82,.3],[0,1.12,.14],[0,1.32,.13],[0,1.58,.22],...[-1,1].flatMap(d=>[[d*.34,.92,.2],[d*.52,1.12,.2],[d*.68,1.36,.18],[d*.8,1.62,.14],[d*.62,.9,.13]])],
 /* 三首笑鴉 */ [[0,.42,.4],[0,.82,.36],[0,1.14,.18],[0,1.44,.27],...[-1,1].flatMap(d=>[[d*.42,.68,.24],[d*.5,.4,.17],[d*.28,1.06,.16],[d*.48,1.28,.22],[d*.72,1.24,.09],[d*.74,.3,.11],[d*.96,.38,.08],[d*.72,.08,.1]])],
 /* 尖角夜雕 */ [[0,.42,.36],[0,.8,.31],[0,1.2,.31],[0,1.56,.1],[.05,1.72,.07],...[-1,1].flatMap(d=>[[d*.2,.1,.13],[d*.38,.92,.22],[d*.6,1.14,.22],[d*.82,1.4,.2],[d*1.0,1.68,.15],[d*.76,.9,.16],[d*1.0,1.14,.14]])],
 /* 九焰靈狐 */ [[0,.4,.33],[0,.76,.25],[0,1.08,.26],[0,1.56,.13],...[-1,1].flatMap(d=>[[d*.17,1.33,.1],[d*.48,.3,.17],[d*.78,.34,.13],[d*.5,.68,.16],[d*.8,.86,.13],[d*.42,1.02,.14],[d*.64,1.26,.12],[d*.36,1.46,.12]])],
 /* 五尾赤豹 */ [[0,.42,.36],[0,.78,.28],[0,1.1,.3],[0,1.48,.09],[0,1.63,.06],...[-1,1].flatMap(d=>[[d*.24,1.34,.1],[d*.2,.1,.14],[d*.46,.62,.12],[d*.64,.86,.11],[d*.74,1.12,.09],[d*.8,1.36,.07]]),[-.52,1.5,.08]],
 /* 四角魔羊 */ [[0,.5,.45],[0,.9,.37],[0,1.18,.27],...[-1,1].flatMap(d=>[[d*.19,1.5,.1],[d*.25,1.7,.08],[d*.28,1.88,.05],[d*.42,1.3,.15],[d*.6,1.12,.14],[d*.6,.9,.11],[d*.3,.1,.15]])],
 /* 豹紋角犬 */ [[0,.42,.34],[0,.8,.27],[0,1.16,.28],[.5,.4,.1],[.66,.58,.08],...[-1,1].flatMap(d=>[[d*.3,1.38,.11],[d*.5,1.46,.1],[d*.58,1.65,.08],[d*.33,1.1,.1],[d*.2,.1,.14]])],
 /* 赤足戰猿 */ [[0,.62,.34],[0,.94,.36],[0,1.38,.33],...[-1,1].flatMap(d=>[[d*.24,.1,.15],[d*.22,.34,.15],[d*.46,1.02,.17],[d*.68,.86,.15],[d*.72,1.12,.14],[d*.7,1.36,.16]])],
 /* 六足旱蜥 */ [[0,.3,.21],[0,.55,.23],[0,.8,.23],[0,1.05,.21],[0,1.36,.28],[.2,.08,.13],[.42,.06,.09],...[-1,1].flatMap(d=>[...[.3,.68,1.06].flatMap(y=>[[d*.32,y,.11],[d*.5,y+.08,.1]]),[d*.42,.5,.12],[d*.42,.88,.12]])],
 /* 十身幻魚 */ [[0,1.12,.4],[0,1.54,.1],...[-1,1].flatMap(d=>[[d*.46,1.18,.14],...[.12,.35,.58,.8,1.0].flatMap((x,i)=>[[d*x*.8,.66+i*.03,.15],[d*x,.34,.14]])])],
 /* 飛翼洪魚 */ [[0,.5,.24],[0,.82,.3],[0,1.16,.3],[0,1.46,.2],[0,.24,.14],...[-1,1].flatMap(d=>[[d*.22,.1,.13],[d*.4,.96,.2],[d*.6,1.14,.2],[d*.78,1.36,.18],[d*.9,1.62,.13],[d*.72,.92,.14],[d*.92,1.14,.13]])],
 /* 鳥首玄龜 */ [[-.1,.62,.46],[-.42,.5,.26],[.24,.52,.28],[.46,.86,.2],[.52,1.12,.17],[.58,1.38,.24],[.84,1.36,.1],[-.72,.42,.11],[-.84,.62,.09],[-.8,.84,.08],[-.9,1.02,.06],[-.46,.12,.16],[-.16,.12,.14],[.14,.12,.14],[.42,.12,.16]],
 /* 晝夜燭蛇 */ [[-.4,.16,.3],[0,.18,.32],[.4,.16,.3],[-.66,.16,.18],[.68,.16,.18],[-.3,.5,.26],[.02,.52,.28],[.32,.5,.26],[-.16,.82,.23],[.16,.82,.24],[.12,1.08,.2],[0,1.42,.34],[0,1.68,.22],[.9,.2,.1],[1.02,.34,.07]],
 /* 雙首黑豚 */ [[-.34,.66,.32],[0,.72,.36],[.34,.7,.32],[-.8,.62,.26],[-1.08,.56,.13],[.82,.98,.26],[1.1,.98,.13],[-.74,.94,.09],[.74,1.3,.09],[-.3,1.08,.12],[0,1.16,.13],[.3,1.1,.12],[-.5,.2,.12],[-.24,.2,.11],[.24,.2,.11],[.5,.2,.12]],
 /* 無首戰神 */ [[-.3,1.16,.32],[.3,1.16,.32],[0,1.2,.34],[0,.84,.34],[0,.6,.3],[-.3,.44,.2],[.3,.44,.2],[-.4,.16,.18],[.4,.16,.18],[-.62,1.24,.17],[-.8,1.02,.14],[-.9,1.36,.09],[-1,1.66,.17],[-1.14,1.52,.13],[.62,1.12,.17],[.86,.86,.28],[.96,.7,.18]],
 /* 無面舞獸 */ [[-.3,.62,.38],[.1,.62,.38],[.02,.94,.28],[.12,1.18,.18],[.16,1.36,.1],[.16,1.56,.2],[0,1.64,.11],[.34,1.64,.11],[-.5,.16,.13],[-.24,.16,.12],[.24,.16,.12],[.5,.16,.13],[.66,.5,.12],...[-1,1].flatMap(d=>[[d*.44+.06,1.28,.16],[d*.7,1.46,.17],[d*.9,1.7,.12],[d*.62,1.0,.13],[d*.84,1.12,.12]])]];
const FOE_S=[2.6,2.2,2.3,2.4,2.4,2.4,2.4,2.3,2.4,2.4,2.3,2.4,2.4,2.4,2.4,2.4,2.4,2.4],FOE_EYE=[1.12,1.55,1.6,1.48,1.24,1.12,1.14,1.22,1.2,1.42,1.4,1.2,1.2,1.42,1.5,1.1,1.3,0]; // 煙的大小與眼睛高度
const PUFF=26,smokeM=new T.MeshToonMaterial({color:'#fff8ec',gradientMap:rampT}),smoke=new T.InstancedMesh(ball(1,12),smokeM,PUFF),smokeEye=[-1,1].map(()=>{const o=new T.Mesh(ball(.07,8),new T.MeshBasicMaterial({color:'#4a3036'}));o.visible=false;scene.add(o);return o});smoke.visible=false;smoke.frustumCulled=false;scene.add(smoke);
pawn(0,'p1',0);pawn(1,'p2',1);pawn(2,'p3',2);pawn(3,'p4',3);

/* 骰子：結果在頂面，稍微俯視，頂面最大最清楚。掛在鏡頭前，和場景用同一種畫風 */
const dice=[0,1].map(i=>{const g=grp(cam,0,0,-10),d=grp(g,0,0,0);d.userData.dyn=1;mesh(box(.74,.74,.74),'path',d);
 const P={1:[[0,0]],2:[[-1,-1],[1,1]],3:[[-1,-1],[0,0],[1,1]],4:[[-1,-1],[1,1],[-1,1],[1,-1]],5:[[-1,-1],[1,1],[-1,1],[1,-1],[0,0]],6:[[-1,-1],[-1,0],[-1,1],[1,-1],[1,0],[1,1]]};
 const F={1:v3(0,0,1),6:v3(0,0,-1),2:v3(0,1,0),5:v3(0,-1,0),3:v3(1,0,0),4:v3(-1,0,0)};
 for(const n in F){const f=grp(d,0,0,0);f.quaternion.setFromUnitVectors(v3(0,0,1),F[n]);P[n].forEach(([a,b])=>mesh(cyl(n==1?.13:.078,n==1?.13:.078,.03,14),n==1?'p1':'dark',f,a*.2,b*.2,.37).rotation.x=Math.PI/2)}
 d.traverse(o=>{o.castShadow=o.receiveShadow=false});merge(d,false);g.visible=false;return{g,d,F}});

/* 可停格子的提示圈、彩帶 */
const ringM=new T.MeshBasicMaterial({color:'#ff5a30',depthTest:false}); // 可到達的格子：橘紅光圈加上方箭頭，不會被前面的東西擋住
const rings=[0,1,2].map(()=>{const o=new T.Mesh(new T.TorusGeometry(.72,.09,8,28),ringM),a=new T.Mesh(new T.ConeGeometry(.42,.8,4),ringM);a.rotation.x=Math.PI/2;a.position.z=-2.3;o.add(a);o.renderOrder=a.renderOrder=9;o.rotation.x=Math.PI/2;o.visible=false;scene.add(o);return o});
const conf=[...Array(60)].map((_,i)=>{const o=new T.Mesh(new T.PlaneGeometry(.16,.1),[M.p1,M.p2,M.p3,M.p4,M.glow][i%5]);o.visible=false;scene.add(o);return o});let confT=-1;

/* ---------- 遠景：小行星、小衛星、火箭、彗星、星塵 ---------- */
const soft=[];scene.children.forEach(c=>c.userData.soft&&soft.push(c));
const belt=grp(scene,0,0,0);for(let i=0;i<150;i++){const a=i/150*PI2*2.02,r=rr(58,78),o=mesh(new T.DodecahedronGeometry(rr(.3,1.5)),i%3?'rockS':'rockT',belt,Math.cos(a)*r+3,4+Math.sin(a*1.02)*rr(17,24)-6,Math.sin(a)*r*.75-26,false);o.rotation.set(a,r,i);o.scale.y=rr(.6,1)}merge(belt,false);
[[-46,10,-6,2.1,'capC'],[4,33,-26,1.6,'ice2'],[52,-6,-20,2.8,'capB'],[-3,-1,26,.9,'rockT'],[44,2,14,1.1,'brass']].forEach(([x,y,z,r,m])=>{const g=grp(belt,x,y,z);mesh(ball(r,18),m,g,0,0,0,false);[[.5,.5,.6],[-.4,.2,.8],[.1,-.5,.8]].forEach(([a,b,c])=>{const l=Math.hypot(a,b,c);const o=mesh(ball(r*.24,9),'dark',g,a/l*r*.86,b/l*r*.86,c/l*r*.86,false);o.material=M[m=='rockT'?'rockS':'rockT']});g.userData.keep=1});merge(belt,false);
{const g=grp(scene,-64,30,-62);const o=mesh(ball(13,30),'capB',g,0,0,0,false);void o;const h=mesh(new T.TorusGeometry(18,1.1,4,60),'rockT',g,0,0,0,false);h.scale.z=.12;h.rotation.set(1.2,.35,0);const q=grp(scene,72,-26,-70);mesh(ball(15,30),'teal',q,0,0,0,false);[g,q].forEach(a=>merge(a,false))}
const ship=grp(scene,0,0,0),shipC=new T.CatmullRomCurve3([[-40,8,20],[-6,4,24],[24,6,22],[50,20,-6],[20,42,-26],[-24,44,-24],[-46,24,-8]].map(p=>v3(...p)),true);ship.userData.dyn=1;
{const b=grp(ship,0,0,0);b.rotation.x=Math.PI/2;b.scale.setScalar(1.15);lathe(b,'hullW',[[.0,-1.1],[.55,-1],[.78,-.2],[.7,.6],[.42,1.3],[0,1.75]],16);lathe(b,'capA',[[.5,1.1],[.42,1.3],[.2,1.6],[0,1.8]],16,.02);mesh(cyl(.42,.56,.3,14),'steel2',b,0,-1.15,0,false);[0,1,2].forEach(i=>{const f=grp(b,0,0,0);f.rotation.y=i*PI2/3+Math.PI;mesh(box(.12,.95,.75),'capA',f,0,-.85,.8,false).rotation.x=.35});const w=mesh(cyl(.3,.3,.1,16),'iceL',b,0,.3,-.72,false);w.rotation.x=Math.PI/2;mesh(new T.TorusGeometry(.31,.07,6,18),'gold',b,0,.3,-.74,false);[[.34,1.2,'lava'],[.2,.8,'lava2']].forEach(([r,h,m])=>{const o=mesh(cone(r,h,10),m,b,0,-1.3-h/2,0,false);o.rotation.x=Math.PI});merge(ship,false)}
groups.forEach(g=>merge(g));
/* 光暈與星塵：一次畫完 */
{const n=GL.length,N2=520,P=[],C=[],S=[],c=new T.Color();GL.forEach(([x,y,z,s,k])=>{P.push(x,y,z);c.set(k);C.push(c.r,c.g,c.b);S.push(s)});for(let i=0;i<N2;i++){const a=rnd()*PI2,h=rr(-1,1),r=rr(30,150),q=Math.sqrt(1-h*h);P.push(Math.cos(a)*q*r,h*r*.7+4,Math.sin(a)*q*r-30);c.set(['#ffffff','#cfe0ff','#ffe6c4','#ffc4e6'][i%4]);C.push(c.r,c.g,c.b);S.push(rr(.25,.8))}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('color',new T.Float32BufferAttribute(C,3));g.setAttribute('size',new T.Float32BufferAttribute(S,1));
 M.gl=new T.ShaderMaterial({uniforms:{t:{value:0},k:{value:600}},vertexShader:'attribute float size;attribute vec3 color;varying vec3 c;uniform float t,k;void main(){vec4 p=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*p;gl_PointSize=min(size*k/-p.z,220.);c=color*(.78+.22*sin(t*1.7+position.x*3.1+position.y));}',fragmentShader:'varying vec3 c;void main(){float d=length(gl_PointCoord-.5)*2.;float a=max(0.,1.-d);gl_FragColor=vec4(c*(a*a*.3+smoothstep(.14,.0,d)*.35),1.);}',transparent:true,depthWrite:false,blending:T.AdditiveBlending});
 var glow=new T.Points(g,M.gl);glow.frustumCulled=false;scene.add(glow);soft.push(glow)}
/* 大氣層：星球邊緣一圈柔光，和星雲融在一起 */
const ATM=['#7ff0d0','#a9d8ff','#ff8a5a','#ffcf8a'];PL.forEach((P,k)=>{const m=new T.ShaderMaterial({uniforms:{c:{value:new T.Color(ATM[k])}},vertexShader:'varying vec3 n,v;void main(){vec4 p=modelViewMatrix*vec4(position,1.);n=normalMatrix*normal;v=-p.xyz;gl_Position=projectionMatrix*p;}',fragmentShader:'varying vec3 n,v;uniform vec3 c;void main(){float d=max(0.,dot(normalize(n),normalize(v)));float a=smoothstep(0.,.5,d)*smoothstep(.86,.5,d);gl_FragColor=vec4(c*a*.4,1.);}',transparent:true,depthWrite:false,blending:T.AdditiveBlending});const o=new T.Mesh(new T.SphereGeometry(P.r*1.17,48,32),m);o.position.copy(P.c);scene.add(o);soft.push(o)});
/* 火山火星 */
const EN=48,embers=new T.InstancedMesh(ball(.13,5),M.lava2,EN),em=new T.Matrix4(),EP=EM.map(([g,h])=>{g.updateWorldMatrix(true,false);const a=v3(0,h,0).applyMatrix4(g.matrixWorld),d=v3(0,1,0).transformDirection(g.matrixWorld);return[a,d]});embers.frustumCulled=false;scene.add(embers);soft.push(embers);
const ember=t=>{for(let i=0;i<EN;i++){const[a,d]=EP[i%EP.length],k=(t*(.16+(i%5)*.03)+i*.37)%1,s=(1-k)*(1+(i%3)*.4);em.makeScale(s,s,s);em.setPosition(a.x+d.x*k*4.5+Math.sin(i*2.1)*k*1.5,a.y+d.y*k*4.5-k*k*1.2,a.z+d.z*k*4.5+Math.cos(i*2.1)*k*1.5);embers.setMatrixAt(i,em)}embers.instanceMatrix.needsUpdate=true};ember(3);
/* ---------- 後製 ---------- */
const quad=new T.PlaneGeometry(2,2),oc=new T.OrthographicCamera(-1,1,1,-1,0,1),U={},u=(k,v)=>U[k]={value:v};
u('px',new T.Vector2());u('asp',1);u('time',0);u('lift',0);['top','mid','bot','sunC'].forEach(k=>u(k,new T.Color()));u('sunP',new T.Vector2());u('cs',new T.Vector2(.5,.72));u('cloudC',new T.Color('#fff1df'));u('line',.62);u('lw',1);u('lc',new T.Color('#2a1a4a'));u('kuw',.8);u('fA',48);u('fog',.75);u('night',0);['tC','tN','dC','dN','tS'].forEach(k=>u(k,null));u('near',cam.near);u('far',cam.far);
const noise=`float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){return n(p)*.5+n(p*2.1+3.)*.27+n(p*4.3+7.)*.15+n(p*8.7)*.08;}`;
const vs='varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}';
const pass=fs=>{const s=new T.Scene(),m=new T.Mesh(quad,new T.ShaderMaterial({uniforms:U,vertexShader:vs,fragmentShader:noise+fs,depthTest:false,depthWrite:false}));m.frustumCulled=false;s.add(m);return s};
u('sh',new T.Vector2());u('wide',0);u('fx',1);
/* 深空：星雲、銀河、遠方星系與三層星星 */
const sky=pass(`varying vec2 v;uniform vec3 top,mid,bot,sunC,cloudC;uniform vec2 sh;uniform float asp,time,wide;
vec3 st(vec2 p,float s,float th,float r){vec2 q=p*s,i=floor(q),f=fract(q);float k=h(i);if(k<th)return vec3(0.);vec2 o=.25+.5*vec2(h(i+3.1),h(i+7.7));float d=length(f-o),tw=.65+.35*sin(time*(.8+k*2.)+k*40.);vec3 c=mix(vec3(.75,.86,1.),vec3(1.,.84,.7),h(i+11.));return c*(smoothstep(r,0.,d)+smoothstep(r*3.2,0.,d)*.22)*tw;}
void main(){vec2 a=(v-.5)*vec2(asp,1.),p=a+sh*vec2(.55,.45);
float n1=fb(p*1.7+fb(p*2.3+4.)*1.1),n2=fb(p*2.4+vec2(7.,2.)+fb(p*1.6+9.)*1.3);
float band=exp(-pow((p.y-.12-p.x*.42+(n1-.5)*.35)*2.1,2.));
vec3 c=mix(bot,mid,smoothstep(.25,.85,n1)*.75+band*.35);
c=mix(c,cloudC,smoothstep(.46,.82,n2)*(.35+.5*band));c=mix(c,top,smoothstep(.55,.88,n1*n2*2.1)*(.25+.6*band));
c*=mix(.62,1.06,smoothstep(.2,.7,fb(p*3.1+20.)+band*.25));
vec2 g=a-vec2(.34*asp,-.3);g=mat2(.86,.5,-.5,.86)*g;g.y*=2.3;float r=length(g),t=atan(g.y,g.x),arm=.5+.5*cos(2.*t+log(r+.02)*7.);c+=mix(cloudC,vec3(1.,.93,.82),smoothstep(.12,.0,r))*(exp(-r*r*420.)*.9+arm*exp(-r*17.)*.55)*.9;
c+=st(p+3.,34.,.82,.07)*.55+st(p,17.,.8,.055)*.9+st(p+9.,7.,.8,.035);
gl_FragColor=vec4(c,1.);}`);
const blit=pass(`varying vec2 v;uniform sampler2D tS;void main(){gl_FragColor=texture2D(tS,v);}`);
const comp=pass(`varying vec2 v;uniform sampler2D tC,tN,dC,dN,tS;uniform float wide,fx;uniform vec2 px,sunP;uniform vec3 lc,mid,bot,sunC;uniform float fA,asp,line,lw,kuw,fog,near,far,night;
float ld(sampler2D t,vec2 p){float z=texture2D(t,p).r*2.-1.;return 2.*near*far/(far+near-z*(far-near));}
vec3 K(vec2 p){vec3 best=vec3(0.);float mv=9.;for(int q=0;q<4;q++){vec2 s=vec2(q==0||q==2?-1.:1.,q<2?-1.:1.);vec3 m=vec3(0.),w=vec3(0.);for(int i=0;i<4;i++)for(int j=0;j<4;j++){vec3 c=texture2D(tC,p+s*vec2(float(i),float(j))*px*kuw).rgb;m+=c;w+=c*c;}m/=16.;w=abs(w/16.-m*m);float e=w.r+w.g+w.b;if(e<mv){mv=e;best=m;}}return best;}
float edge(vec2 p){vec2 o=px*lw;float c=ld(dN,p);if(ld(dC,p)<c-.6)return 0.;vec3 a=texture2D(tN,p+o*vec2(1,1)).rgb,b=texture2D(tN,p-o*vec2(1,1)).rgb,d=texture2D(tN,p+o*vec2(1,-1)).rgb,e=texture2D(tN,p+o*vec2(-1,1)).rgb;float N=length(a-b)+length(d-e);
float s=ld(dN,p+o*vec2(1,1))+ld(dN,p-o*vec2(1,1))+ld(dN,p+o*vec2(1,-1))+ld(dN,p+o*vec2(-1,1))-4.*c;return clamp(max(smoothstep(.5,.85,N)*.75,smoothstep(.35,.9,abs(s))),0.,1.);}
void main(){vec2 p=v;float d=ld(dC,p),solid=step(d,far*.96);vec3 c=kuw>0.&&solid>.5?K(p):texture2D(tC,p).rgb;vec3 W=texture2D(tS,p).rgb;
float ln=line>0.?edge(p)*line:0.;c=mix(c,mix(lc,c*lc,.4),ln);
/* 遠處的東西慢慢退進星雲 */
float f=1.-exp(-max(d-fA-18.*wide,0.)*mix(.02,.017,wide));c=mix(c,W*1.05+mid*.05,f*solid*.9);
c=mix(c,c*vec3(.92,.94,1.08),.5);
/* 亮處的柔光 */
if(fx>0.){vec3 b=vec3(0.);for(int i=0;i<8;i++){float a=float(i)*.785;vec2 o=vec2(cos(a),sin(a))*px;vec3 q=texture2D(tC,p+o*5.).rgb,z=texture2D(tC,p+o*12.).rgb;b+=max(q-.9,0.)+max(z-.9,0.)*.7;}c+=b*.1;}
vec2 vg=(p-.5)*vec2(1.,.9);c*=1.-dot(vg,vg)*.5;
gl_FragColor=vec4(c,1.);}`);
const mkRT=d=>{const t=new T.WebGLRenderTarget(4,4,{minFilter:T.LinearFilter,magFilter:T.LinearFilter,depthBuffer:!!d});if(d)t.depthTexture=new T.DepthTexture(4,4,T.UnsignedIntType);return t};
const r1=mkRT(1),r2=mkRT(1),rs=mkRT(),nm=new T.MeshNormalMaterial();U.tC.value=r1.texture;U.dC.value=r1.depthTexture;U.tN.value=r2.texture;U.dN.value=r2.depthTexture;U.tS.value=rs.texture;

/* ---------- 畫質：量測每格時間，跑不順就自動降解析度 ---------- */
let W=0,H=0,q=1,saver=false,slow=0;
const size=()=>{const b=cv.parentElement.getBoundingClientRect();W=b.width;H=b.height;if(!W||!H)return;
 let pr=Math.min(devicePixelRatio||1,saver?1:1.5)*q;pr=Math.min(pr,Math.sqrt(1.5e6/(W*H)));const w=Math.round(W*pr),h=Math.round(H*pr);
 R.setPixelRatio(1);R.setSize(w,h,false);r1.setSize(w,h);r2.setSize(w,h);rs.setSize(w,h);U.px.value.set(1/w,1/h);U.asp.value=W/H;cam.aspect=W/H;cam.updateProjectionMatrix();
 U.lw.value=1.1*pr*(H<520?.8:1);U.kuw.value=saver||q<.9?0:.72*pr;U.fx.value=q<.7?0:1;placeDice()};
const placeDice=()=>dice.forEach(({g},i)=>{const s=Math.min(1,cam.aspect*1.35);g.position.set((i-.5)*1.25*s,-1.75+(1-s)*.2,-10);g.scale.setScalar(s)});
/* iPhone 低耗電模式會把畫面鎖在每秒 30 格，那不是跑不動，所以慢於 24 格才降解析度 */
const watch=dt=>{if(document.hidden||dt>.3)return;slow=dt>1/24?slow+1:Math.max(0,slow-.5);if(slow>45&&q>.65){q=Math.max(.65,q*.82);slow=0;size()}};
/* 每顆星球附近的星雲顏色：[亮雲, 主色, 深空, 陽光, 陽光強度, 環境光, 第二雲色] */
const MOOD=[['#8fe6c8','#3a4f9a','#171544','#fff2d8',.72,'#a9b4ff','#b06fd6'],['#a9dcff','#3558b4','#131a4c','#f4f7ff',.62,'#b4c8ff','#7f8cf2'],['#ff9a78','#7a3a7c','#24123e','#ffe2c4',.74,'#c39ae0','#e05a7c'],['#ffd49a','#5a4398','#1c1546','#fff0d0',.7,'#b8a8f4','#e08fb8'],['#f2a0c8','#4a489e','#161341','#fff3dc',.7,'#b0b0ff','#5fb4d6']];
const cur=MOOD[4].map(v=>typeof v=='string'?new T.Color(v):v);let moodTo=4;
const light=k=>{MOOD[moodTo].forEach((v,i)=>{if(typeof v=='string')cur[i].lerp(new T.Color(v),k);else cur[i]+=(v-cur[i])*k});U.top.value.copy(cur[0]);U.mid.value.copy(cur[1]);U.bot.value.copy(cur[2]);U.sunC.value.copy(cur[3]);U.cloudC.value.copy(cur[6]);sun.color.copy(cur[3]);sun.intensity=cur[4];hemi.color.copy(cur[5]);hemi.groundColor.set('#4a3f8c');hemi.intensity=.4};
smokeM.emissive.set('#3e3a44'); // 星球背光面也看得清白煙
/* ---------- 鏡頭：上方永遠是棋子腳下那一點的外側 ---------- */
const K={yaw:.05,pitch:.2,d:190,x:2,y:6,z:-5,nx:0,ny:1,nz:0},G={...K},AX=['pitch','d','x','y','z','nx','ny','nz'];let over=true,off=0,offP=0,follow=-1,snap=true,wide=0,zoom=1,duskTo=0,fly=0;
const near=(a,b)=>{let d=(b-a)%PI2;if(d>Math.PI)d-=PI2;if(d<-Math.PI)d+=PI2;return d};
const whole=as=>({yaw:.05,pitch:.2,d:Math.max(158,178/Math.max(.45,as)),x:2,y:as<1?2:6.8,z:-5,nx:0,ny:1,nz:0});
const aim=()=>{const as=cam.aspect;if(over||follow<0){moodTo=4;Object.assign(G,whole(as))}
 else{const q=pawns[follow],p=q.g.position,n=q.n||UP;moodTo=zone[q.cell||0];Object.assign(G,{yaw:SY,pitch:.4,d:Math.max(25,20/Math.max(.4,as)),x:p.x+n.x*1.6,y:p.y+n.y*1.6,z:p.z+n.z*1.6,nx:n.x,ny:n.y,nz:n.z});
  if(wide){const e=v3(...cells[wide]),D=e.distanceTo(p);if(zone[wide]!==zone[q.cell||0]){/* 選項在隔壁星球：退到兩顆都看得到 */const m=p.clone().lerp(e,.5);Object.assign(G,{pitch:.42,d:(D*1.6+17)/Math.min(1,as*1.15),x:m.x,y:m.y,z:m.z,nx:0,ny:1,nz:0})}
   else{const m=n.clone().add(nrm[wide]).normalize(),c=p.clone().lerp(e,.5).addScaledVector(m,1);Object.assign(G,{pitch:.86,d:Math.max(G.d*1.1,(D*1.8+13)/Math.min(1,as)),x:c.x,y:c.y,z:c.z,nx:m.x,ny:m.y,nz:m.z})}}if(fly)G.d*=1.75}G.d*=zoom}; // 飛往別的星球時鏡頭退後、跟緊
const ptr=new Map();let pinch=0;
cv.addEventListener('pointerdown',e=>{ptr.set(e.pointerId,[e.clientX,e.clientY]);cv.setPointerCapture(e.pointerId);pinch=0});
cv.addEventListener('pointermove',e=>{const p=ptr.get(e.pointerId);if(!p)return;if(ptr.size==1){off-=(e.clientX-p[0])*.006;offP=cl(offP+(e.clientY-p[1])*.004,-.35,.8)}ptr.set(e.pointerId,[e.clientX,e.clientY]);if(ptr.size==2){const[a,b]=[...ptr.values()],d=Math.hypot(a[0]-b[0],a[1]-b[1]);if(pinch)zoom=cl(zoom*pinch/d,.5,1.5);pinch=d}});
['pointerup','pointercancel'].forEach(k=>cv.addEventListener(k,e=>{ptr.delete(e.pointerId);pinch=0}));cv.addEventListener('wheel',e=>{e.preventDefault();zoom=cl(zoom*(1+e.deltaY*.001),.5,1.5)},{passive:false});
/* ---------- 動畫 ---------- */
let clock=0,last=0,busyUntil=0,ring=-1;const tw=new Set();
/* iPhone／iPad「減少動態效果」：隨時開關都會生效。保留走格，拿掉旋轉、漂浮、鏡頭滑動與彩帶 */
const mq=matchMedia('(prefers-reduced-motion:reduce)');let calm=mq.matches;const onCalm=()=>{calm=mq.matches;snap=true};mq.addEventListener?mq.addEventListener('change',onCalm):mq.addListener(onCalm);
const api={speed:1};
const tween=(ms,f)=>new Promise(ok=>{const o={t:0,ms:ms/api.speed,f,ok};tw.add(o)});
/* 棋子站在星球表面：位置之外，還要記住該處的「上方」n 與面向 r */
const SY=.08,Z1=v3(0,0,1),quat=n=>new T.Quaternion().setFromUnitVectors(UP,n),yq=a=>new T.Quaternion().setFromAxisAngle(UP,a);
const spot=(c,n=1,k=0)=>{const N=nrm[c],p=v3(...cells[c]);if(c==0&&n>1){const P=PL[0],[u,v]=P.p[0],q=at3(P,u-1.35+k*.98,v+(k==1?.1:.75),.05);return[q[0],q[1]]} // 起點一字排開
 if(n>1){const a=k/n*PI2+.6,r=c==Rules.LAST?.5:.46;p.add(v3(Math.cos(a)*r,0,Math.sin(a)*r).applyQuaternion(quat(N)))}return[p.addScaledVector(N,c==Rules.LAST?.35:.28),N.clone()]};
const stand=(p,pos,n,r,up=0)=>{p.n=n;p.r=r;p.g.position.copy(pos).addScaledVector(n,up);p.g.quaternion.copy(quat(n)).multiply(yq(r))};
const shade=(p,pos,n)=>{p.sh.position.copy(pos).addScaledVector(n,.03);p.sh.quaternion.setFromUnitVectors(Z1,n)};
const heading=(p,to,n)=>{const d=to.clone().sub(p.g.position).applyQuaternion(quat(n).invert());return Math.atan2(d.x,d.z)};
api.setPawns=list=>{pawns.forEach((p,i)=>{const s=list[i];p.g.visible=p.sh.visible=!!s;if(!s)return;p.cell=s.cell;const[a,n]=spot(s.cell,s.n,s.k);stand(p,a,n,SY);shade(p,a,n)})};
api.hop=async(i,c,n=1,k=0,ms=240)=>{const p=pawns[i],from=p.cell,a=p.g.position.clone(),na=p.n.clone(),[b,nb]=spot(c,n,k),r0=p.r,dir=heading(p,b,na),br=zone[from]!==zone[c]&&Math.abs(from-c)==1;p.cell=c;
 if(br){/* 走星橋到隔壁星球 */const C=BR[Math.min(zone[from],zone[c])],back=c<from;p.sh.visible=false;fly=calm?0:1;await tween(calm?700:1500,t=>{const e=t*t*(3-2*t),m=na.clone().lerp(nb,e).normalize(),q=C.getPointAt(back?1-e:e).addScaledVector(m,.35);if(e<.12)q.lerp(a,1-e/.12);if(e>.88)q.lerp(b,(e-.88)/.12);stand(p,q,m,r0+near(r0,dir)*Math.min(1,t*5)*(t<.8?1:(1-t)*5)+near(r0,SY)*Math.max(0,t-.8)*5)});fly=0;stand(p,b,nb,SY);shade(p,b,nb);p.sh.visible=true;return}
 await tween(ms,t=>{const m=na.clone().lerp(nb,t).normalize(),q=a.clone().lerp(b,t);shade(p,t<.5?q.clone().addScaledVector(m,Math.max(0,a.clone().sub(q).dot(m))):q.clone().addScaledVector(m,Math.max(0,b.clone().sub(q).dot(m))),m);stand(p,q,m,t<.7?r0+near(r0,dir)*Math.min(1,t*4)*.7:p.r+near(p.r,SY)*(t-.7)/.3,Math.sin(t*Math.PI)*.75);p.g.scale.set(1.3,1.3*(1+Math.sin(t*Math.PI)*.08),1.3)})};
/* 傳送門、黑洞、換位、滑回起點：沿著向外的弧線飛，繞開星球 */
api.lift=async(i,c,n,k,fall)=>{const p=pawns[i],a=p.g.position.clone(),na=p.n.clone(),[b,nb]=spot(c,n,k),r=p.r,far=zone[p.cell]!==zone[c],D=a.distanceTo(b),h=far?D*.45:Math.max(calm?.8:fall?1.6:2.6,D*.42),C=new T.CubicBezierCurve3(a,a.clone().addScaledVector(na,h),b.clone().addScaledVector(nb,h),b);p.cell=c;p.sh.visible=false;fly=far&&!calm?1:0;
 await tween(calm?700:far?2100:1500,t=>{const e=t*t*(3-2*t),s=calm?1:fall?1-.45*Math.sin(e*Math.PI):1;stand(p,C.getPoint(e),na.clone().lerp(nb,e).normalize(),r+near(r,SY)*e+(calm?0:e*PI2*2));p.g.scale.setScalar(1.3*s)});fly=0;stand(p,b,nb,SY);shade(p,b,nb);p.sh.visible=p.g.visible};
api.roll=async vals=>{placeDice();dice.forEach(({g},i)=>g.visible=i<vals.length);if(vals.length===1)dice[0].g.position.x=0; // 只擲一顆時放中間
 const tilt=new T.Quaternion().setFromEuler(new T.Euler(.98,0,0));
 const go=dice.slice(0,vals.length).map(({d,F},i)=>({d,end:tilt.clone().multiply(new T.Quaternion().setFromUnitVectors(F[vals[i]].clone(),v3(0,1,0))).multiply(new T.Quaternion().setFromAxisAngle(F[vals[i]],i?-.3:.35)),ax:v3(.8,.5+i*.4,.3*(i?-1:1)).normalize()}));
 await tween(calm?450:900,t=>go.forEach(({d,end,ax},i)=>{const e=calm?1:1-Math.pow(1-t,3);d.quaternion.setFromAxisAngle(ax,(1-e)*(i?-17:15)).multiply(end);d.position.set((1-e)*(i?2.2:-2.2),Math.abs(Math.cos(e*Math.PI*2.5))*(1-e)*2.4,0);d.scale.setScalar(1)}))};
/* 測試用：回報每顆骰子看得見的面之中，最高和最正對鏡頭的點數 */
api.readDice=()=>dice.map(({d,F})=>{const l=Object.keys(F).map(n=>[+n,F[n].clone().applyQuaternion(d.quaternion)]).filter(f=>f[1].z>.05);return['y','z'].map(a=>l.reduce((p,q)=>q[1][a]>p[1][a]?q:p)[0])});
api.useDie=sv=>dice.forEach(({d},i)=>d.scale.setScalar(sv===i?.62:1));
api.hideDice=()=>dice.forEach(({g})=>g.visible=false);
api.targets=list=>rings.forEach((o,i)=>{const c=list[i];o.visible=c!==undefined;if(o.visible){const N=nrm[c];o.position.set(...cells[c]).addScaledVector(N,.42);o.quaternion.copy(quat(N)).multiply(new T.Quaternion().setFromAxisAngle(v3(1,0,0),Math.PI/2))}});
api.highlight=i=>ring=i;
/* 白煙聚成異獸的形狀，再散開；顏色只帶一點牠的代表色 */
api.smoke=async(c,f,ms=1300)=>{const L=SHAPES[f]||[], foe=Rules.FOES[f]||{color:'#fff8ec'}, /* 沒有異獸時只冒一圈小煙 */ B=new T.Matrix4().compose(v3(...cells[c]),quat(nrm[c]),v3(1,1,1)),x=0,y=0,z=0,a=SY,X=Math.cos(a),Z=-Math.sin(a),S=FOE_S[f]||2.6,ox=x-Math.sin(a)*1.7,oz=z-Math.cos(a)*1.7,m=new T.Matrix4();smokeM.color.set('#fff8ec').lerp(new T.Color(foe.color),.12);smokeEye.forEach(o=>o.material.color.set(foe.color));smoke.visible=true;const head=FOE_EYE[f]||1.12;
 await tween(calm?ms*.7:ms,t=>{if(calm)t=.5;const g=Math.min(1,t/.38),e=1-Math.pow(1-g,3),out=Math.max(0,(t-.78)/.22),w=1+out*1.1;
  for(let i=0;i<PUFF;i++){const p=L[i],q=i-L.length;let u,v,r;if(p){const d=Math.sin(clock*4+i*1.7)*.018;u=p[0]*e*w+d;v=p[1]*e*w+d;r=p[2]*(.25+.75*e)*w}else{const n=q/(PUFF-L.length)*PI2;u=Math.cos(n)*(.35+t*1.1);v=.08+Math.abs(Math.sin(n*2))*.12;r=Math.max(.001,.24*(1-t*.8)*Math.min(1,t*8))}
   const k=p?0:Math.sin(q/(PUFF-L.length)*PI2)*(.35+t*1.1)*S;m.makeScale(r*S,r*S*.95,r*S);m.setPosition(ox+u*S*X+Math.sin(a)*k,y+.35+v*S,oz+u*S*Z+Math.cos(a)*k);smoke.setMatrixAt(i,m.premultiply(B))}
  smoke.instanceMatrix.needsUpdate=true;smokeEye.forEach((o,i)=>{o.visible=L.length&&FOE_EYE[f]!==0&&t>.3&&t<.82;const u=(i?1:-1)*.14*S;o.position.set(ox+u*X+Math.sin(a)*.36*S,y+.35+head*S,oz+u*Z+Math.cos(a)*.36*S).applyMatrix4(B);o.scale.setScalar(S*Math.min(1,(t-.3)*12))})})};
api.smokeOff=()=>{smoke.visible=false;smokeEye.forEach(o=>o.visible=false)};
/* 鐘面指針：每一輪前進，12 點結束 */
let hour=0,hourTo=0;api.clock=h=>hourTo=h;
/* 戰鬥與掌機畫面全程暫停 3D，不搶效能 */
let paused=false,held=false;api.pause=v=>paused=v;api.hold=v=>held=v;/* hold：連動畫一起停住 */
api.focus=i=>{if(calm&&i!==follow)snap=true;follow=i;off=offP=0};api.overview=v=>{if(calm&&v!==over)snap=true;over=v;off=offP=0};api.isOver=()=>over;
api.wide=v=>wide=v;api.dusk=t=>duskTo=t;api.saver=v=>{saver=v;q=1;size()};
api.ring=async()=>{await tween(2400,t=>{bell.rotation.z=Math.sin(t*(calm?8:26))*(calm?.18:.55)*(1-t)});bell.rotation.z=0};
api.party=()=>{if(calm)return;confT=0;const N=nrm[Rules.LAST],E=v3(...cells[Rules.LAST]).addScaledVector(N,2.4);conf.forEach(o=>{o.visible=true;o.position.copy(E);o.userData.v=v3((Math.random()-.5)*5,3+Math.random()*4,Math.random()*3).applyQuaternion(quat(N));o.userData.r=Math.random()*9})};
api.wait=ms=>tween(ms,()=>{});

const runTweens=dt=>{for(const o of[...tw]){o.t+=dt*1000;const t=Math.min(1,o.t/o.ms);o.f(t);if(t>=1){tw.delete(o);o.ok()}}};
const step=dt=>{clock+=dt;runTweens(dt);
 if(confT>=0){confT+=dt;conf.forEach(o=>{const s=o.userData;s.v.addScaledVector(nrm[Rules.LAST],-dt*5);s.v.multiplyScalar(1-dt*.9);o.position.addScaledVector(s.v,dt);o.rotation.set(clock*s.r,clock*3,s.r);if(confT>4.5)o.visible=false});if(confT>4.5)confT=-1}
 aim();const jump=snap,k=snap?1:1-Math.exp(-dt*(over?2.4:4)*Math.min(3,api.speed));snap=false;K.yaw+=near(K.yaw,G.yaw)*k;AX.forEach(a=>K[a]+=(G[a]-K[a])*(fly&&a!='d'?1-Math.pow(1-k,3.5):k));light(jump?1:1-Math.exp(-dt*1.6))};
const draw=()=>{const y=K.yaw+off,p=cl(K.pitch+offP,-.3,1.25),kn=v3(K.nx,K.ny,K.nz).normalize(),here=follow<0?0:zone[pawns[follow].cell||0];cam.up.copy(kn);cam.position.set(Math.sin(y)*Math.cos(p),Math.sin(p),Math.cos(y)*Math.cos(p)).multiplyScalar(K.d).applyQuaternion(quat(kn)).add(v3(K.x,K.y,K.z));
 PL.forEach(P=>{const d=cam.position.clone().sub(P.c),m=P.r+2.6;if(d.length()<m)cam.position.copy(P.c).addScaledVector(d.normalize(),m)});cam.lookAt(K.x,K.y,K.z);
 const w=ss(70,120,K.d);PL.forEach((P,k)=>groups[k].visible=w>0||k===here||(wide&&k===zone[wide])||cam.position.distanceTo(P.c)>P.r+15);
 if(!calm){ember(clock);spin.forEach(([o,s])=>o.rotation.z=clock*s);ring1.children.forEach(c=>c.type=='Group'&&(c.rotation.z=clock*.03));if(!tw.size)bell.rotation.z=Math.sin(clock*.7)*.04}
 const ct=calm?.12:(clock*.018+.1)%1;ship.position.copy(shipC.getPointAt(ct));ship.lookAt(ship.position.clone().add(shipC.getTangentAt(ct)));
 rings.forEach((o,i)=>{const s=calm?1:1+Math.sin(clock*5+i)*.09,f=s*Math.max(1,K.d/32);o.scale.set(f,f,f)}); // 鏡頭拉遠時光圈跟著放大
 cam.updateMatrixWorld();U.wide.value=w;U.time.value=calm?3:clock;U.line.value=.55-.25*w;U.fA.value=K.d+6;U.sh.value.set(y*1.1+K.x*.004+kn.x*.5,p*1.1-K.y*.003-kn.z*.4);M.gl.uniforms.t.value=calm?3:clock;M.gl.uniforms.k.value=cv.height/(2*Math.tan(.2618));
 R.setRenderTarget(rs);R.render(sky,oc);R.setRenderTarget(r1);R.clear();R.render(blit,oc);R.render(scene,cam);
 const vis=soft.map(c=>c.visible);soft.forEach(c=>c.visible=false);const sk=smoke.visible;smoke.visible=false;const cf=conf[0].visible;if(cf)conf.forEach(o=>o.visible=false);scene.overrideMaterial=nm;R.setRenderTarget(r2);R.clear();R.render(scene,cam);scene.overrideMaterial=null;smoke.visible=sk;if(cf)conf.forEach(o=>o.visible=true);soft.forEach((c,i)=>c.visible=vis[i]);
 R.setRenderTarget(null);R.render(comp,oc)};
let dead=false;let prev=0;const loop=t=>{if(dead)return;requestAnimationFrame(loop);if(held){last=t;prev=0;return}if(paused){runTweens(Math.min(.1,(t-last)/1000));last=t;prev=0;return}const dt=(t-last)/1000,moving=tw.size||ptr.size||confT>=0||Math.abs(G.x-K.x)+Math.abs(G.y-K.y)+Math.abs(G.z-K.z)+Math.abs(G.d-K.d)>.05;
 if(!moving&&dt<.03)return;                    // 沒有動作時降到約 30 fps，省電也不發燙
 last=t;if(W&&H){step(Math.min(.1,dt));draw();if(moving&&prev)watch(dt)}prev=moving};
const ro=new ResizeObserver(size);ro.observe(cv.parentElement);size();light(1);R.shadowMap.needsUpdate=true;requestAnimationFrame(loop);
api.stats=()=>{R.info.autoReset=false;R.info.reset();draw();const r={...R.info.render,w:cv.width,h:cv.height,q};R.info.autoReset=true;return r};
api.pose=()=>{snap=true;step(0);draw()};
api.destroy=()=>{dead=true;ro.disconnect();scene.traverse(o=>o.geometry&&o.geometry.dispose());[r1,r2,rs].forEach(t=>t.dispose());R.dispose();R.forceContextLoss()};
return api;
};
