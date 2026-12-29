/* 畫面：場景模型、鏡頭、「暖光手繪 × Q 版棋子」後製。規則在 rules.js，流程在 main.js。 */
window.createScene = function (cv) {
const T=THREE,PI2=Math.PI*2;
const pal={grass:'#8cc152',rock:'#a9785c',wall:'#f4e3c3',stone:'#cdb8a4',roof:'#d8553f',roof2:'#3f7f9a',wood:'#94603b',gold:'#f3b63a',path:'#fff0c9',event:'#f08a5d',leaf:'#5fa04a',leaf2:'#e79a3c',cloud:'#fff1df',dark:'#4a3036',skin:'#ffdcb8',p1:'#d94b45',p2:'#2f86a6',p3:'#e2a12b',p4:'#7a57a8',cheek:'#f58f7f'};
/* 黃昏與入夜的天空：[上, 中, 下] */
const DAY=['#5f8fb8','#ffc98a','#ffe9bd'],NIGHT=['#1d2856','#7a5a92','#e58f7c'];

const R=new T.WebGLRenderer({canvas:cv,antialias:false,powerPreference:'low-power'});
R.autoClear=false;R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap;R.shadowMap.autoUpdate=false; // 陰影只算一次
const scene=new T.Scene(),cam=new T.PerspectiveCamera(30,1,5,330);scene.add(cam);
const sun=new T.DirectionalLight(0xffffff,1),hemi=new T.HemisphereLight(0xffffff,0xffffff,.4);
sun.castShadow=true;sun.shadow.mapSize.set(3072,3072);sun.shadow.bias=-.0015;sun.shadow.normalBias=.05;
Object.assign(sun.shadow.camera,{left:-27,right:27,top:27,bottom:-24,near:1,far:130});sun.target.position.set(0,8,0);sun.position.set(33,33.5,37.4);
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

/* 浮空島 */
const island=(x,y,z,r,h)=>{const g=grp(world,x,y,z),n=22,k=[];for(let i=0;i<n;i++)k.push(rr(.92,1.07));
 const ring=(rad,yy,j)=>k.map((v,i)=>{const a=i/n*Math.PI*2,q=rad*(v+(j?rr(-.1,.1):0));return[Math.cos(a)*q,yy+(j?rr(-.25,.25):0),Math.sin(a)*q]});
 const build=(rs,m,tip,top)=>{const v=[],t=(a,b,c)=>v.push(...a,...b,...c);
  for(let s=0;s<rs.length-1;s++)for(let i=0;i<n;i++){const j=(i+1)%n,A=rs[s],B=rs[s+1];t(A[i],A[j],B[i]);t(A[j],B[j],B[i])}
  if(tip)for(let i=0;i<n;i++)t(rs[rs.length-1][i],rs[rs.length-1][(i+1)%n],tip);
  if(top)for(let i=0;i<n;i++)t([0,0,0],rs[0][(i+1)%n],rs[0][i]);
  const b=new T.BufferGeometry();b.setAttribute('position',new T.Float32BufferAttribute(v,3));b.computeVertexNormals();mesh(b,m,g)};
 build([ring(r,0),ring(r*1.03,-.28),ring(r*.93,-.62)],'grass',null,true);
 build([ring(r*.94,-.5),ring(r*.84,-h*.3,1),ring(r*.55,-h*.6,1),ring(r*.25,-h*.85,1)],'rock',[rr(-.3,.3),-h,rr(-.3,.3)]);return g};
const A=island(-13,0,8,7,6.5),D=island(2,2.2,9,5.5,5.2),B=island(14,5,0,6,6.2),E=island(2,7.6,-7,5,5),C=island(-11,10.2,-6,5.5,6);
island(20,.5,8,1.3,1.9);island(-21,7,-3,1.4,2);island(-3.5,-2.5,15,1.2,1.7);island(9.5,12,-13,1.5,2.2);
/* 樹、灌木 */
const tree=(p,x,z,s=1,m='leaf')=>{const g=grp(p,x,0,z);g.scale.setScalar(s);mesh(cyl(.1,.16,.8,8),'wood',g,0,.4);mesh(ball(.55),m,g,0,1.15);mesh(ball(.4),m,g,.36,.92,.1);mesh(ball(.38),m,g,-.34,.95,.12)};
const TREES=[];const plant=(p,l)=>l.forEach(([x,z,s=1,m])=>{tree(p,x,z,s,m);TREES.push([p.position.x+x,p.position.z+z,s])});
plant(A,[[-4.4,-3.8,1.2,'leaf2'],[-3.6,-4.9,1.3],[-.4,-5.4,1.2],[.9,-4.9,1,'leaf2'],[5.2,-3.6,1.1],[-3.2,1.4,.9],[-2.4,2.3,.7,'leaf2'],[2.7,2.5,.8],[5.9,-1.7,.8,'leaf2']]);
plant(D,[[-3.9,-2.2,1,'leaf2'],[-2.9,-3.4,1.2],[1.2,-4.3,1.1],[0,-4.6,.9,'leaf2']]);
plant(B,[[4.9,-1.6,1.1],[4.4,-3,1.2,'leaf2'],[-1.9,-4.9,1.1],[-.8,-5.2,.9],[5.3,.2,.8]]);
plant(E,[[-3.4,-2.2,1,'leaf2'],[3.3,-2.4,1.1],[2.3,-3.7,.9]]);
plant(C,[[-4.2,-1.8,1.1,'leaf2'],[-3.6,-3.2,1.2],[3.9,-2,1.1],[3,-3.5,.9,'leaf2']]);
/* 齒輪 */
const gear=(p,x,y,z,r,sp,m='gold')=>{const s=new T.Shape(),n=Math.round(r*11),q=Math.PI*2/n;for(let i=0;i<n;i++)[[0,.82],[.22,.82],[.32,1],[.68,1],[.78,.82]].forEach(([f,k],j)=>{const a=(i+f)*q;s[i||j?'lineTo':'moveTo'](Math.cos(a)*r*k,Math.sin(a)*r*k)});
 for(let i=0;i<4;i++){const h=new T.Path(),a=i*Math.PI/2+.78;h.absarc(Math.cos(a)*r*.46,Math.sin(a)*r*.46,r*.19,0,7);s.holes.push(h)}
 const o=mesh(new T.ExtrudeGeometry(s,{depth:.2,bevelEnabled:false,curveSegments:10}),m,p,x,y,z);mesh(cyl(r*.15,r*.15,.34,12),'wood',o,0,0,.1).rotation.x=Math.PI/2;o.userData.dyn=1;spin.push([o,sp]);return o};
const spin=[];

/* 風車 */
{const g=grp(A,-1.8,0,-2.4);g.scale.setScalar(1.35);mesh(cyl(.78,1.15,2.7,10),'wall',g,0,1.35);mesh(cyl(1.18,1.25,.35,10),'stone',g,0,.17);mesh(cone(1.05,1.05,10),'roof',g,0,3.2);
 mesh(box(.5,.85,.15),'wood',g,.0,.6,1.06);mesh(box(.34,.4,.12),'glow',g,0,1.75,.9,false);
 const w=grp(g,0,2.6,1.08);mesh(cyl(.17,.17,.45,10),'wood',w).rotation.x=Math.PI/2;
 for(let i=0;i<4;i++){const b=grp(w,0,0,.12);b.rotation.z=i*Math.PI/2;mesh(box(.1,1.95,.08),'wood',b,0,1);mesh(box(.52,1.4,.05),i%2?'roof':'wall',b,.28,1.2)}w.userData.dyn=1;spin.push([w,-.55])}
/* 小屋、池塘、柵欄 */
{const g=grp(A,3.3,0,-2.6);g.scale.setScalar(1.35);mesh(box(1.3,.95,1.1),'wall',g,0,.47);const r=mesh(cone(1.12,.85,4),'roof2',g,0,1.35);r.rotation.y=Math.PI/4;mesh(box(.3,.32,.1),'glow',g,.3,.52,.54,false);mesh(box(.3,.58,.1),'wood',g,-.3,.3,.54);mesh(box(.22,.6,.22),'stone',g,.4,1.55,-.1);
 mesh(cyl(1.5,1.5,.05,28),'roof2',A,.2,.03,1.3);mesh(cyl(1.68,1.68,.03,28),'stone',A,.2,.02,1.3);
 for(let i=0;i<9;i++){const a=1.9+i*.1;mesh(box(.11,.5,.11),'wood',A,Math.cos(a)*6.45,.25,Math.sin(a)*6.45)}}

/* 城堡 */
const tower=(p,x,z,r,h,m)=>{const g=grp(p,x,0,z);mesh(cyl(r,r*1.12,h,14),'wall',g,0,h/2);mesh(cyl(r*1.22,r*1.05,.32,14),'stone',g,0,h);for(let i=0;i<7;i++){const a=i/7*6.283;mesh(box(.2,.24,.2),'stone',g,Math.cos(a)*r*1.08,h+.26,Math.sin(a)*r*1.08)}mesh(cone(r*1.05,r*2.1,14),m,g,0,h+.2+r*1.05);
 mesh(cyl(.03,.03,.7,6),'wood',g,0,h+r*2.5);mesh(box(.42,.24,.03),'p3',g,.22,h+r*2.5+.2);mesh(box(.2,.42,.1),'glow',g,0,h*.66,r*1.02,false);return g};
{const g=grp(B,.9,0,-1.9);g.scale.setScalar(1.3);mesh(box(3,1.9,1.9),'wall',g,0,.95);mesh(box(3.2,.25,2.1),'stone',g,0,1.98);for(let i=0;i<6;i++)mesh(box(.3,.3,.26),'stone',g,-1.35+i*.54,2.22,.92);
 mesh(box(1.5,1.5,1.3),'wall',g,0,2.7,-.2);const r=mesh(cone(1.25,1.25,4),'roof',g,0,4.05,-.2);r.rotation.y=Math.PI/4;mesh(box(.26,.42,.1),'glow',g,-.3,2.9,.47,false);mesh(box(.26,.42,.1),'glow',g,.3,2.9,.47,false);
 mesh(box(.86,.9,.12),'wood',g,0,.45,.97);const a=mesh(cyl(.43,.43,.12,18),'wood',g,0,.9,.97);a.rotation.x=Math.PI/2;
 tower(g,-1.75,.75,.55,2.9,'roof2');tower(g,1.75,.75,.55,2.6,'roof2');tower(g,1.3,-1,.6,3.7,'roof');
 gear(g,-.98,1.35,1,.42,.7);gear(g,.96,1.28,1,.48,-.6)}

/* 鐘塔 */
let hands=[];
{const g=grp(C,0,0,-.6);g.scale.setScalar(1.3);mesh(box(2.5,.6,2.5),'stone',g,0,.3);mesh(box(1.85,6.4,1.85),'wall',g,0,3.6);[-1,1].forEach(a=>[-1,1].forEach(b=>mesh(box(.3,6.4,.3),'stone',g,a*.88,3.6,b*.88)));
 mesh(box(2.35,.3,2.35),'stone',g,0,5.1);mesh(box(2.5,.35,2.5),'stone',g,0,7.35);
 for(let i=0;i<4;i++){const f=grp(g,0,6.22,0);f.rotation.y=i*Math.PI/2;const d=mesh(cyl(.84,.84,.12,28),'gold',f,0,0,.96);d.rotation.x=Math.PI/2;const e=mesh(cyl(.7,.7,.14,28),'face',f,0,0,.98,false);e.rotation.x=Math.PI/2;
  for(let j=0;j<12;j++){const a=j/12*6.283;mesh(box(.06,j%3?.07:.16,.03),'dark',f,Math.sin(a)*.57,Math.cos(a)*.57,1.06,false).rotation.z=-a}
  [[.07,.4,.9],[.05,.56,-.35]].forEach(([w,l,a],q)=>{const h=grp(f,0,0,1.08+q*.02);h.rotation.z=a;mesh(box(w,l,.03),'dark',h,0,l/2,0,false);h.userData.dyn=1;hands.push([h,q?-.5:-.0417,a])})}
 const r=mesh(cone(1.85,2.9,4),'roof',g,0,8.95);r.rotation.y=Math.PI/4;mesh(ball(.2),'gold',g,0,10.5);
 mesh(box(.3,.7,.1),'glow',g,0,3.9,.93,false);mesh(box(.3,.7,.1),'glow',g,0,2.2,.93,false);
 gear(g,1.28,1.15,1,.75,.45);gear(g,1.95,.62,1.02,.4,-.85,'wood')}

/* 吊橋 */
const bridge=(a,b,sag)=>{const n=17,pt=t=>new T.Vector3().lerpVectors(a,b,t).add(new T.Vector3(0,-Math.sin(t*Math.PI)*sag,0)),side=new T.Vector3().subVectors(b,a).setY(0).normalize().cross(new T.Vector3(0,1,0)),yaw=Math.atan2(b.x-a.x,b.z-a.z);
 for(let i=0;i<=n;i++){const p=pt(i/n),o=mesh(box(1.05,.1,.27),'wood',world,p.x,p.y,p.z);o.rotation.y=yaw}
 for(const s of[-.55,.55]){const c=[];for(let i=0;i<=14;i++)c.push(pt(i/14).addScaledVector(side,s).add(new T.Vector3(0,.62-Math.sin(i/14*Math.PI)*.12,0)));mesh(new T.TubeGeometry(new T.CatmullRomCurve3(c),24,.045,6),'dark',world);for(let i=1;i<14;i+=2)mesh(cyl(.022,.022,.6,5),'dark',world,c[i].x,c[i].y-.3,c[i].z);
  for(const e of[a,b]){const p=e.clone().addScaledVector(side,s);mesh(cyl(.1,.12,1.1,8),'wood',world,p.x,p.y+.4,p.z);mesh(ball(.15,10),'glow',world,p.x,p.y+1.05,p.z,false)}}};
const v3=(x,y,z)=>new T.Vector3(x,y,z);
const SPANS=[[v3(-6.5,.05,8.7),v3(-3,2.25,9.1)],[v3(6,2.25,6),v3(9.1,5.05,3.2)],[v3(9.7,5.05,-3.9),v3(6.6,7.65,-6.1)],[v3(-2.6,7.65,-6.6),v3(-5.8,10.25,-5.8)]];
SPANS.forEach(([a,b])=>bridge(a,b,.25));

/* 浮空集市：條紋攤位、水井、燈串 */
const stall=(x,z,rot,m,goods)=>{const g=grp(D,x,0,z);g.rotation.y=rot;mesh(box(1.7,.6,.7),'wood',g,0,.3,.2);mesh(box(1.8,.08,.8),'wall',g,0,.63,.2);
 [-.82,.82].forEach(a=>[-.45,.6].forEach(b=>mesh(cyl(.05,.05,1.9,6),'wood',g,a,.95,b)));
 for(let i=0;i<6;i++){const o=mesh(box(.33,.07,1.5),i%2?'wall':m,g,-.825+i*.33,1.95,.12);o.rotation.x=.28;mesh(cyl(.165,.165,.07,10),i%2?'wall':m,g,-.825+i*.33,1.72,.86).rotation.x=Math.PI/2}
 for(let i=0;i<7;i++)mesh(ball(.13,8),goods[i%goods.length],g,-.6+i*.2,.77,.2+(i%2)*.18)};
stall(-1.7,-1.5,.25,'roof',['p1','leaf','p3']);stall(.7,-2.1,0,'roof2',['p4','gold']);stall(-1.5,1.3,.3,'p3',['cheek','leaf2','leaf']);
{const g=grp(D,1.3,0,.9);mesh(cyl(.6,.68,.6,14),'stone',g,0,.3);mesh(cyl(.46,.46,.05,14),'roof2',g,0,.6);[-.5,.5].forEach(a=>mesh(cyl(.05,.05,1.5,6),'wood',g,a,1,0));const r=mesh(cone(.85,.6,4),'roof',g,0,1.95);r.rotation.y=Math.PI/4;
 for(const[x,z]of[[-3.6,-.9],[2.6,-3.1]])mesh(cyl(.06,.08,2.7,8),'wood',D,x,1.35,z);
 const c=[];for(let i=0;i<=12;i++){const t=i/12;c.push(v3(-3.6+6.2*t,2.65-Math.sin(t*Math.PI)*.35,-.9-2.2*t));if(i%2)mesh(ball(.11,8),'glow',D,c[i].x,c[i].y-.13,c[i].z,false)}mesh(new T.TubeGeometry(new T.CatmullRomCurve3(c),20,.025,5),'dark',D)
 for(const[x,z,h]of[[2.5,-1.2,.5],[2.6,-.7,.4],[-2.9,.1,.45]]){mesh(box(h,h,h),'wood',D,x,h/2,z).rotation.y=x;mesh(ball(h*.38,8),'gold',D,x,h+.05,z)}}

/* 雲上花園：玻璃溫室、花圃、發光水晶 */
{const g=grp(E,-.1,0,-1.5);mesh(cyl(1.75,1.85,.5,18),'stone',g,0,.25);mesh(new T.SphereGeometry(1.6,22,10,0,7,0,1.57),'roof2',g,0,.5);
 for(let i=0;i<4;i++){const o=mesh(new T.TorusGeometry(1.62,.06,6,24,Math.PI),'gold',g,0,.5);o.rotation.y=i*Math.PI/4+.2}mesh(ball(.22),'gold',g,0,2.2);mesh(box(.8,1.15,.3),'wood',g,0,.75,1.55);mesh(box(.5,.75,.1),'glow',g,0,.75,1.72,false);
 [[-2.4,.9],[-1.3,1.5],[1.2,1.6],[2.3,.5]].forEach(([x,z],k)=>{mesh(cyl(.5,.55,.16,12),'wood',E,x,.08,z);for(let i=0;i<6;i++){const a=i/6*6.28;mesh(cyl(.02,.02,.4,5),'leaf',E,x+Math.cos(a)*.28,.3,z+Math.sin(a)*.28);mesh(ball(.12,8),['p1','p3','p4','cheek'][k],E,x+Math.cos(a)*.28,.52,z+Math.sin(a)*.28)}});
 [[-2.7,-3.2,.9],[-2.2,-3.7,.6],[3.9,-1.1,.7],[-4,-1,.6]].forEach(([x,z,h])=>{const o=mesh(cyl(.02,.2,h,5),'glow',E,x,h/2,z,false);o.rotation.z=.15})}

/* 熱氣球 */
const balloon=grp(scene,9,15,-2);balloon.userData.dyn=1;for(let i=0;i<8;i++)mesh(new T.SphereGeometry(1.5,4,14,i*Math.PI/4,Math.PI/4),i%2?'wall':'roof',balloon,0,0,0,false);mesh(cone(.75,1,16),'roof',balloon,0,-1.6,0,false).rotation.x=Math.PI;mesh(box(.75,.6,.75),'wood',balloon,0,-2.7,0,false);[-1,1].forEach(a=>[-1,1].forEach(b=>mesh(cyl(.02,.02,.9,4),'dark',balloon,a*.33,-2.1,b*.33,false)));

/* 把不會動的零件依材質合併，大幅減少每格的繪製次數 */
const merge=(root,cast=true)=>{root.updateMatrixWorld(true);const inv=root.matrixWorld.clone().invert(),b={},gone=[];
 const walk=o=>o.children.forEach(c=>{if(c.userData.dyn)return;if(c.isMesh){const k=c.material.uuid+(c.castShadow?1:0);(b[k]=b[k]||[]).push(c);gone.push(c)}walk(c)});walk(root);
 for(const k in b){let n=0;const gs=b[k].map(o=>{const g=(o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone()).applyMatrix4(new T.Matrix4().multiplyMatrices(inv,o.matrixWorld));n+=g.attributes.position.count;return g});
  const P=new Float32Array(n*3),N=new Float32Array(n*3);let i=0;gs.forEach(g=>{P.set(g.attributes.position.array,i);N.set(g.attributes.normal.array,i);i+=g.attributes.position.array.length});
  const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(P,3));g.setAttribute('normal',new T.BufferAttribute(N,3));
  const m=new T.Mesh(g,b[k][0].material);m.castShadow=cast&&b[k][0].castShadow;m.receiveShadow=cast&&b[k][0].receiveShadow;root.add(m)}
 gone.forEach(o=>o.parent.remove(o))};

/* ---------- 棋盤格（與 rules.js 的格子編號一一對應） ---------- */
/* 每座島的路線用幾個控制點畫曲線，再等距取格；數量加總必須等於 Rules.LAST + 1 */
const cells=[],yaws=[];
const trail=(isl,pts,n)=>{const c=new T.CatmullRomCurve3(pts.map(([x,z])=>v3(x,0,z)));c.arcLengthDivisions=400;c.getSpacedPoints(n-1).forEach(p=>{cells.push([isl.position.x+p.x,isl.position.y,isl.position.z+p.z]);yaws.push(.28)})};
const span=k=>[.3,.7].forEach(t=>{const p=new T.Vector3().lerpVectors(...SPANS[k],t);cells.push([p.x,p.y-Math.sin(t*Math.PI)*.25+.02,p.z]);yaws.push(.28)});
trail(A,[[-5.7,-1.4],[-5.6,1.5],[-3.7,4.4],[-.5,5.7],[2.8,5.1],[4.9,3],[5.5,.9]],12);span(0);        // 風車平原
trail(D,[[-4.1,.2],[-3,2.9],[0,4.2],[3,3.1],[4.2,.4],[3.4,-2.2]],11);span(1);                           // 浮空集市
trail(B,[[-4.2,2.6],[-2.2,4.3],[.6,4.9],[3.4,4],[4.6,2.1],[2.7,1.5],[0,2.2],[-2.6,1.2],[-4.2,-.7],[-3.8,-3.1]],16);span(2); // 齒輪堡壘
trail(E,[[3.9,.9],[2.6,3],[0,3.9],[-2.6,2.9],[-3.9,.7]],8);span(3);                                      // 雲上花園
trail(C,[[4.2,.8],[2.8,3.3],[0,4.3],[-2.9,3.3],[-4,1.2]],8);                                              // 鐘塔島
const SP=cells.length;for(let i=0;i<12;i++){const a=2.72-i*(2.72-Math.PI/2+PI2)/11,r=2.8;cells.push([C.position.x+Math.cos(a)*r,C.position.y+.55+i*6.25/11,C.position.z-.6+Math.sin(a)*r]);yaws.push(Math.PI/2-a+(i<11?.25:0))} // 盤旋上塔
if(cells.length!==Rules.LAST+1)throw Error('格子數不符：'+cells.length);
cells.forEach(([x,y,z],i)=>{const k=Rules.kind(i),spiral=i>=SP;
 if(k=='goal'){mesh(cyl(1,.8,.3,28),'gold',world,x,y+.02,z);mesh(cyl(.8,.8,.06,28),'path',world,x,y+.2,z);
  mesh(cyl(.06,.07,2.7,8),'wood',world,x+.98,y+1.4,z-.1);mesh(box(.75,.09,.09),'wood',world,x+1.28,y+2.7,z-.1);return}
 const top=(o,h=.15)=>{o.position.set(x,y+h,z);return o},disc=(m,R0=.5)=>mesh(cyl(R0,R0+.04,.16,20),m,world,x,y+.08,z);
 if(spiral)mesh(cone(.42,.5,10),'stone',world,x,y-.24,z).rotation.x=Math.PI;
 if(k=='energy'){disc('gold');const g=gear(world,x,y+.17,z,.4,0,'wood');spin.pop();g.userData.dyn=0;g.scale.z=.25;g.rotation.x=-Math.PI/2}
 else if(k=='event'){disc('event');const s=new T.Shape();for(let j=0;j<10;j++){const a=j/10*PI2,q=j%2?.14:.32;s[j?'lineTo':'moveTo'](Math.sin(a)*q,Math.cos(a)*q)}top(mesh(new T.ExtrudeGeometry(s,{depth:.06,bevelEnabled:false}),'path',world)).rotation.x=-Math.PI/2}
 else if(k=='monster'){disc('p4',.56);[[0,.1,.17],[-.2,-.13,.09],[0,-.22,.09],[.2,-.13,.09]].forEach(([a,b,q])=>mesh(cyl(q,q,.05,12),'path',world,x+a,y+.18,z-b))}
 else if(k=='up'){disc('p2');[.34,.72,1.14].forEach((h,j)=>{mesh(new T.TorusGeometry(.42-j*.09,.045,6,20),'path',world,x,y+h,z,false).rotation.x=Math.PI/2});mesh(cone(.2,.34,12),'gold',world,x,y+1.55,z,false)}
 else if(k=='down'){mesh(cyl(.52,.52,.05,20),'dark',world,x,y+.03,z);for(let j=0;j<8;j++){const a=j/8*PI2;mesh(ball(.19,8),'cloud',world,x+Math.cos(a)*.55,y+.08,z+Math.sin(a)*.55,false)}}
 else disc('path')});
/* 終點的鐘 */
const END=cells[Rules.LAST],bell=grp(world,END[0]+1.5,END[1]+2.65,END[2]-.1);bell.userData.dyn=1;
mesh(new T.LatheGeometry([[0,0],[.12,0],[.2,-.12],[.24,-.4],[.38,-.62],[.36,-.66],[0,-.6]].map(p=>new T.Vector2(...p)).reverse(),20),'gold',bell);mesh(ball(.09,10),'dark',bell,0,-.68);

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

/* 雲 */
const clouds=[],puff=(p,x,y,z,s)=>{const g=grp(p,x,y,z);for(let i=0;i<6;i++){const o=mesh(ball(1,12),'cloud',g,(i-2.5)*.72,rr(-.1,.25)+(i>0&&i<5?.3:0),rr(-.4,.4),false);const q=rr(.65,1)*(i>0&&i<5?1.1:.7);o.scale.set(q*1.15,q*.8,q)}g.scale.setScalar(s);return g};
const sea=grp(scene,0,.6,0);for(let i=0;i<44;i++)puff(sea,rr(-40,40),rr(-9.5,-7),rr(-38,16),rr(1.9,3.6));merge(sea,false);
[[-22,2,4,1.1],[20,2,5,1.1],[21,12,-7,1.4],[-20,15,-10,1.4],[-4,4.5,-3,.9],[8,-1,12,.8]].forEach(c=>{const g=puff(scene,...c);merge(g,false);clouds.push([g,c[0],rnd()*6])});
/* 整理：合併靜態模型 */
spin.forEach(([o])=>{if(o.isGroup)merge(o,false)});merge(world);merge(balloon,false);

/* ---------- 後製 ---------- */
const quad=new T.PlaneGeometry(2,2),oc=new T.OrthographicCamera(-1,1,1,-1,0,1),U={},u=(k,v)=>U[k]={value:v};
u('px',new T.Vector2());u('asp',1);u('time',0);u('lift',0);['top','mid','bot','sunC'].forEach(k=>u(k,new T.Color()));u('sunP',new T.Vector2());u('cs',new T.Vector2(.5,.72));u('cloudC',new T.Color('#fff1df'));u('line',.62);u('lw',1);u('lc',new T.Color('#5b2f33'));u('kuw',.8);u('fA',48);u('fog',.75);u('night',0);['tC','tN','dC','dN','tS'].forEach(k=>u(k,null));u('near',cam.near);u('far',cam.far);
const noise=`float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){return n(p)*.5+n(p*2.1+3.)*.27+n(p*4.3+7.)*.15+n(p*8.7)*.08;}`;
const vs='varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}';
const pass=fs=>{const s=new T.Scene(),m=new T.Mesh(quad,new T.ShaderMaterial({uniforms:U,vertexShader:vs,fragmentShader:noise+fs,depthTest:false,depthWrite:false}));m.frustumCulled=false;s.add(m);return s};
const sky=pass(`varying vec2 v;uniform vec3 top,mid,bot,sunC,cloudC;uniform vec2 sunP,cs;uniform float asp,time,night;uniform float lift;
void main(){vec3 c=mix(bot,mid,smoothstep(.0,.42,v.y));c=mix(c,top,smoothstep(.38,1.,v.y));vec2 a=vec2(asp,1.);float d=length((v-sunP)*a);
c=mix(c,sunC,exp(-d*4.)*.6*(1.-night*.5));c=mix(c,vec3(1.,.97,.86),(1.-smoothstep(.055,.065,d))*(1.-night*.4));
vec2 q=v*a*vec2(1.7,3.6)+vec2(time*.006,lift);float f=fb(q+fb(q*1.3)*.6),k=smoothstep(cs.x,cs.y,f)*smoothstep(.12,.5,v.y);
float l=smoothstep(-.03,.09,f-fb(q+vec2(.12,.22)+fb((q+vec2(.12,.22))*1.3)*.6));
vec3 cc=mix(mix(mid,top,.35),mix(cloudC,sunC,.3),l);cc=mix(cc,mix(mid,cc,.5),night);c=mix(c,cc,k*.85);
float st=step(.9965,h(floor(v*a*170.)))*smoothstep(.45,.8,night)*smoothstep(.45,.9,v.y)*(1.-k);c+=st*.8;gl_FragColor=vec4(c,1.);}`);
const blit=pass(`varying vec2 v;uniform sampler2D tS;void main(){gl_FragColor=texture2D(tS,v);}`);
const comp=pass(`varying vec2 v;uniform sampler2D tC,tN,dC,dN;uniform vec2 px,sunP;uniform vec3 lc,mid,bot,sunC;uniform float fA,asp,line,lw,kuw,fog,near,far,night;
float ld(sampler2D t,vec2 p){float z=texture2D(t,p).r*2.-1.;return 2.*near*far/(far+near-z*(far-near));}
vec3 K(vec2 p){vec3 best=vec3(0.);float mv=9.;for(int q=0;q<4;q++){vec2 s=vec2(q==0||q==2?-1.:1.,q<2?-1.:1.);vec3 m=vec3(0.),w=vec3(0.);for(int i=0;i<4;i++)for(int j=0;j<4;j++){vec3 c=texture2D(tC,p+s*vec2(float(i),float(j))*px*kuw).rgb;m+=c;w+=c*c;}m/=16.;w=abs(w/16.-m*m);float e=w.r+w.g+w.b;if(e<mv){mv=e;best=m;}}return best;}
float edge(vec2 p){vec2 o=px*lw;float c=ld(dN,p);if(ld(dC,p)<c-.6)return 0.;vec3 a=texture2D(tN,p+o*vec2(1,1)).rgb,b=texture2D(tN,p-o*vec2(1,1)).rgb,d=texture2D(tN,p+o*vec2(1,-1)).rgb,e=texture2D(tN,p+o*vec2(-1,1)).rgb;float N=length(a-b)+length(d-e);
float s=ld(dN,p+o*vec2(1,1))+ld(dN,p-o*vec2(1,1))+ld(dN,p+o*vec2(1,-1))+ld(dN,p+o*vec2(-1,1))-4.*c;return clamp(max(smoothstep(.5,.85,N)*.75,smoothstep(.35,.9,abs(s))),0.,1.);}
void main(){vec2 p=v;vec3 c=kuw>0.?K(p):texture2D(tC,p).rgb;float d=ld(dC,p);
float f=smoothstep(fA,fA+46.,d)*step(d,far*.97)*fog;c=mix(c,mix(mid,bot,.4),f*.75);
float low=(1.-smoothstep(.0,.42,v.y))*fog*step(d,far*.97);c=mix(c,mix(bot,mid,.4),low*.32);
if(line>0.)c=mix(c,mix(lc,c*lc,.35),edge(p)*line*(1.-f*.7));
c+=sunC*exp(-length((v-sunP)*vec2(asp,1.))*3.2)*.17*(1.-night*.6);
gl_FragColor=vec4(c,1.);}`);
const mkRT=d=>{const t=new T.WebGLRenderTarget(4,4,{minFilter:T.LinearFilter,magFilter:T.LinearFilter,depthBuffer:!!d});if(d)t.depthTexture=new T.DepthTexture(4,4,T.UnsignedIntType);return t};
const r1=mkRT(1),r2=mkRT(1),rs=mkRT(),nm=new T.MeshNormalMaterial();U.tC.value=r1.texture;U.dC.value=r1.depthTexture;U.tN.value=r2.texture;U.dN.value=r2.depthTexture;U.tS.value=rs.texture;

/* ---------- 畫質：量測每格時間，跑不順就自動降解析度 ---------- */
let W=0,H=0,q=1,saver=false,slow=0,skyAge=99;
const size=()=>{const b=cv.parentElement.getBoundingClientRect();W=b.width;H=b.height;if(!W||!H)return;
 let pr=Math.min(devicePixelRatio||1,saver?1:1.5)*q;pr=Math.min(pr,Math.sqrt(1.5e6/(W*H)));const w=Math.round(W*pr),h=Math.round(H*pr);
 R.setPixelRatio(1);R.setSize(w,h,false);r1.setSize(w,h);r2.setSize(w,h);rs.setSize(Math.ceil(w/2),Math.ceil(h/2));U.px.value.set(1/w,1/h);U.asp.value=W/H;cam.aspect=W/H;cam.updateProjectionMatrix();
 U.lw.value=1.1*pr*(H<520?.8:1);U.kuw.value=saver||q<.9?0:.72*pr;skyAge=99;placeDice()};
const placeDice=()=>dice.forEach(({g},i)=>{const s=Math.min(1,cam.aspect*1.35);g.position.set((i-.5)*1.25*s,-1.75+(1-s)*.2,-10);g.scale.setScalar(s)});
/* iPhone 低耗電模式會把畫面鎖在每秒 30 格，那不是跑不動，所以慢於 24 格才降解析度 */
const watch=dt=>{if(document.hidden||dt>.3)return;slow=dt>1/24?slow+1:Math.max(0,slow-.5);if(slow>45&&q>.65){q=Math.max(.65,q*.82);slow=0;size()}};

/* ---------- 黃昏深淺：越接近鐘塔，天色越晚 ---------- */
let dusk=.2,duskTo=.2;const mix=(a,b,t)=>new T.Color(a).lerp(new T.Color(b),t);
const light=()=>{const t=dusk;['top','mid','bot'].forEach((k,i)=>U[k].value.copy(mix(DAY[i],NIGHT[i],Math.min(1,t*1.05))));U.sunC.value.copy(mix('#ffd993','#ff8f6a',t));U.night.value=t;U.sunP.value.set(.8,.66-t*.42);
 sun.color.copy(mix('#ffd993','#8f8fe0',t*t));sun.intensity=.86-t*.36;hemi.color.copy(mix('#cfe0ff','#7c8ae0',t));hemi.groundColor.copy(mix('#d99a78','#6a4a80',t));hemi.intensity=.42;
 M.glow.color.copy(mix('#ffe6a0','#ffc84a',t));M.face.color.copy(mix('#fff6d8','#ffe39a',t));skyAge=99};

/* ---------- 鏡頭 ---------- */
const K={yaw:.28,pitch:.2,d:80,x:0,y:9.5,z:0},G={...K};let over=true,off=0,offP=0,follow=-1,snap=true,wide=0;
const near=(a,b)=>{let d=(b-a)%PI2;if(d>Math.PI)d-=PI2;if(d<-Math.PI)d+=PI2;return d};
const aim=()=>{if(over||follow<0)Object.assign(G,{yaw:.28,pitch:.2,d:Math.max(70,84/Math.max(.35,cam.aspect)),x:0,y:9.5,z:0});
 else{const p=pawns[follow].g.position;Object.assign(G,{yaw:pawns[follow].yaw,pitch:.3,d:Math.max(17,14.5/Math.max(.4,cam.aspect)),x:p.x,y:p.y+.6,z:p.z});
  if(wide){const e=cells[wide],D=Math.hypot(e[0]-p.x,e[1]-p.y,e[2]-p.z);Object.assign(G,{d:Math.max(G.d*1.2,(D*1.9+11)/Math.min(1,cam.aspect)),x:(p.x+e[0])/2,y:(p.y+e[1])/2-.4,z:(p.z+e[2])/2})}}};
let drag=null;cv.addEventListener('pointerdown',e=>{drag=[e.clientX,e.clientY];cv.setPointerCapture(e.pointerId)});
cv.addEventListener('pointermove',e=>{if(!drag)return;off-=(e.clientX-drag[0])*.006;offP=Math.min(.6,Math.max(-.28,offP+(e.clientY-drag[1])*.004));drag=[e.clientX,e.clientY]});
['pointerup','pointercancel'].forEach(k=>cv.addEventListener(k,()=>drag=null));

/* ---------- 動畫 ---------- */
let clock=0,last=0,busyUntil=0,ring=-1;const tw=new Set();
/* iPhone／iPad「減少動態效果」：隨時開關都會生效。保留走格，拿掉旋轉、漂浮、鏡頭滑動與彩帶 */
const mq=matchMedia('(prefers-reduced-motion:reduce)');let calm=mq.matches;const onCalm=()=>{calm=mq.matches;snap=true};mq.addEventListener?mq.addEventListener('change',onCalm):mq.addListener(onCalm);
const api={speed:1};
const tween=(ms,f)=>new Promise(ok=>{const o={t:0,ms:ms/api.speed,f,ok};tw.add(o)});
const spot=(i,c,n=1,k=0)=>{const[x,y,z]=cells[c],a=k/n*PI2+.6,r=n>1?(c==Rules.LAST?.45:.42):0;if(c==0&&n>1)return v3(x-.7+k*1.02,y+(k==0?.17:.02),z+.15-k*.1); // 起點一字排開
 return v3(x+Math.cos(a)*r,y+(c==Rules.LAST?.23:.17),z+Math.sin(a)*r)};
const put=(i,p)=>{const{g,sh}=pawns[i];g.position.copy(p);sh.position.set(p.x,p.y+.015,p.z)};
api.setPawns=list=>{pawns.forEach((p,i)=>{const s=list[i];p.g.visible=p.sh.visible=!!s;if(!s)return;p.cell=s.cell;p.yaw=yaws[s.cell];put(i,spot(i,s.cell,s.n,s.k));p.g.rotation.y=yaws[s.cell]});};
api.hop=async(i,c,n=1,k=0,ms=240)=>{const p=pawns[i],a=p.g.position.clone(),b=spot(i,c,n,k),r0=p.g.rotation.y,dir=Math.atan2(b.x-a.x,b.z-a.z),rest=yaws[c];p.yaw=rest;p.cell=c;
 await tween(ms,t=>{p.g.position.lerpVectors(a,b,t);p.sh.position.set(p.g.position.x,(t<.5?a.y:b.y)+.015,p.g.position.z);p.g.position.y+=Math.sin(t*Math.PI)*.75;p.g.rotation.y=t<.7?r0+near(r0,dir)*Math.min(1,t*4)*.7:p.g.rotation.y+near(p.g.rotation.y,rest)*(t-.7)/.3;const s=1.3*(1+Math.sin(t*Math.PI)*.08);p.g.scale.set(1.3,s,1.3)})};
/* 氣流與掉落：畫一道弧線移動 */
api.lift=async(i,c,n,k,fall)=>{const p=pawns[i],a=p.g.position.clone(),b=spot(i,c,n,k),r=p.g.rotation.y;p.yaw=yaws[c];p.cell=c;
 await tween(calm?700:1500,t=>{const e=t*t*(3-2*t);p.g.position.lerpVectors(a,b,e);p.g.position.y+=Math.sin(e*Math.PI)*(calm?.4:fall?.6:2.2);p.g.rotation.y=r+near(r,yaws[c])*e+(calm?0:e*PI2*2);p.sh.position.set(b.x,b.y+.015,b.z)})};
api.roll=async vals=>{placeDice();dice.forEach(({g},i)=>g.visible=i<vals.length);if(vals.length===1)dice[0].g.position.x=0; // 只擲一顆時放中間
 const tilt=new T.Quaternion().setFromEuler(new T.Euler(.98,0,0));
 const go=dice.slice(0,vals.length).map(({d,F},i)=>({d,end:tilt.clone().multiply(new T.Quaternion().setFromUnitVectors(F[vals[i]].clone(),v3(0,1,0))).multiply(new T.Quaternion().setFromAxisAngle(F[vals[i]],i?-.3:.35)),ax:v3(.8,.5+i*.4,.3*(i?-1:1)).normalize()}));
 await tween(calm?450:900,t=>go.forEach(({d,end,ax},i)=>{const e=calm?1:1-Math.pow(1-t,3);d.quaternion.setFromAxisAngle(ax,(1-e)*(i?-17:15)).multiply(end);d.position.set((1-e)*(i?2.2:-2.2),Math.abs(Math.cos(e*Math.PI*2.5))*(1-e)*2.4,0);d.scale.setScalar(1)}))};
/* 測試用：回報每顆骰子看得見的面之中，最高和最正對鏡頭的點數 */
api.readDice=()=>dice.map(({d,F})=>{const l=Object.keys(F).map(n=>[+n,F[n].clone().applyQuaternion(d.quaternion)]).filter(f=>f[1].z>.05);return['y','z'].map(a=>l.reduce((p,q)=>q[1][a]>p[1][a]?q:p)[0])});
api.useDie=sv=>dice.forEach(({d},i)=>d.scale.setScalar(sv===i?.62:1));
api.hideDice=()=>dice.forEach(({g})=>g.visible=false);
api.targets=list=>rings.forEach((o,i)=>{const c=list[i];o.visible=c!==undefined;if(o.visible){const[x,y,z]=cells[c];o.position.set(x,y+.3,z)}});
api.highlight=i=>ring=i;
/* 白煙聚成異獸的形狀，再散開；顏色只帶一點牠的代表色 */
api.smoke=async(c,f,ms=1300)=>{const L=SHAPES[f]||[], foe=Rules.FOES[f]||{color:'#fff8ec'}, /* 沒有異獸時只冒一圈小煙 */ [x,y,z]=cells[c],a=yaws[c],X=Math.cos(a),Z=-Math.sin(a),S=FOE_S[f]||2.6,ox=x-Math.sin(a)*1.7,oz=z-Math.cos(a)*1.7,m=new T.Matrix4();smokeM.color.set('#fff8ec').lerp(new T.Color(foe.color),.12);smokeEye.forEach(o=>o.material.color.set(foe.color));smoke.visible=true;const head=FOE_EYE[f]||1.12;
 await tween(calm?ms*.7:ms,t=>{if(calm)t=.5;const g=Math.min(1,t/.38),e=1-Math.pow(1-g,3),out=Math.max(0,(t-.78)/.22),w=1+out*1.1;
  for(let i=0;i<PUFF;i++){const p=L[i],q=i-L.length;let u,v,r;if(p){const d=Math.sin(clock*4+i*1.7)*.018;u=p[0]*e*w+d;v=p[1]*e*w+d;r=p[2]*(.25+.75*e)*w}else{const n=q/(PUFF-L.length)*PI2;u=Math.cos(n)*(.35+t*1.1);v=.08+Math.abs(Math.sin(n*2))*.12;r=Math.max(.001,.24*(1-t*.8)*Math.min(1,t*8))}
   const k=p?0:Math.sin(q/(PUFF-L.length)*PI2)*(.35+t*1.1)*S;m.makeScale(r*S,r*S*.95,r*S);m.setPosition(ox+u*S*X+Math.sin(a)*k,y+.35+v*S,oz+u*S*Z+Math.cos(a)*k);smoke.setMatrixAt(i,m)}
  smoke.instanceMatrix.needsUpdate=true;smokeEye.forEach((o,i)=>{o.visible=L.length&&FOE_EYE[f]!==0&&t>.3&&t<.82;const u=(i?1:-1)*.14*S;o.position.set(ox+u*X+Math.sin(a)*.36*S,y+.35+head*S,oz+u*Z+Math.cos(a)*.36*S);o.scale.setScalar(S*Math.min(1,(t-.3)*12))})})};
api.smokeOff=()=>{smoke.visible=false;smokeEye.forEach(o=>o.visible=false)};
/* 鐘面指針：每一輪前進，12 點結束 */
let hour=0,hourTo=0;api.clock=h=>hourTo=h;
/* 戰鬥與掌機畫面全程暫停 3D，不搶效能 */
let paused=false,held=false;api.pause=v=>paused=v;api.hold=v=>held=v;/* hold：連動畫一起停住 */
api.focus=i=>{if(calm&&i!==follow)snap=true;follow=i;off=offP=0};api.overview=v=>{if(calm&&v!==over)snap=true;over=v;off=offP=0};api.isOver=()=>over;
api.wide=v=>wide=v;api.dusk=t=>duskTo=t;api.saver=v=>{saver=v;q=1;size()};
api.ring=async()=>{await tween(2400,t=>{bell.rotation.z=Math.sin(t*(calm?8:26))*(calm?.18:.55)*(1-t)});bell.rotation.z=0};
api.party=()=>{if(calm)return;confT=0;const[x,y,z]=END;conf.forEach(o=>{o.visible=true;o.position.set(x,y+2,z+.6);o.userData.v=v3((Math.random()-.5)*5,3+Math.random()*4,Math.random()*3);o.userData.r=Math.random()*9})};
api.wait=ms=>tween(ms,()=>{});

const runTweens=dt=>{for(const o of[...tw]){o.t+=dt*1000;const t=Math.min(1,o.t/o.ms);o.f(t);if(t>=1){tw.delete(o);o.ok()}}};
const step=dt=>{clock+=dt;runTweens(dt);
 if(confT>=0){confT+=dt;conf.forEach(o=>{const s=o.userData;s.v.y-=dt*5;s.v.multiplyScalar(1-dt*.9);o.position.addScaledVector(s.v,dt);o.rotation.set(clock*s.r,clock*3,s.r);if(confT>4.5)o.visible=false});if(confT>4.5)confT=-1}
 if(Math.abs(hourTo-hour)>.001)hour+=(hourTo-hour)*Math.min(1,dt*2.2);
 if(Math.abs(duskTo-dusk)>.002){dusk+=(duskTo-dusk)*Math.min(1,dt*1.2);light()}
 aim();const k=snap?1:1-Math.exp(-dt*(over?2.6:4)*Math.min(3,api.speed));snap=false;K.yaw+=near(K.yaw,G.yaw)*k;['pitch','d','x','y','z'].forEach(a=>K[a]+=(G[a]-K[a])*k)};
const draw=()=>{const y=K.yaw+off+(over&&!calm?Math.sin(clock*.12)*.1:0),p=Math.min(.95,Math.max(.02,K.pitch+offP));
 cam.position.set(K.x+Math.sin(y)*Math.cos(p)*K.d,K.y+Math.sin(p)*K.d,K.z+Math.cos(y)*Math.cos(p)*K.d);cam.lookAt(K.x,K.y,K.z);
 if(!calm){spin.forEach(([o,s])=>o.rotation.z=clock*s);clouds.forEach(([g,x,o])=>g.position.x=x+Math.sin(clock*.07+o)*.9);sea.position.x=Math.sin(clock*.04)*1.2;balloon.position.set(9+Math.sin(clock*.05)*3,15+Math.sin(clock*.4)*.4,-2)}
 hands.forEach(([h],i)=>h.rotation.z=i%2?-hour*PI2:-hour*Math.PI/6);
 clouds.forEach(([g])=>g.visible=over||cam.position.distanceTo(g.position)>K.d*.8);
 rings.forEach((o,i)=>{const s=calm?1:1+Math.sin(clock*5+i)*.09;o.scale.set(s,s,1)});
 U.time.value=clock;U.lift.value=(K.y-9.5)*.02;U.fA.value=Math.max(48,K.d+4);
 if(++skyAge>8){skyAge=0;R.setRenderTarget(rs);R.render(sky,oc)}
 R.setRenderTarget(r1);R.clear();R.render(blit,oc);R.render(scene,cam);
 const vis=clouds.map(c=>c[0].visible);clouds.forEach(c=>c[0].visible=false);sea.visible=false;const sk=smoke.visible;smoke.visible=false;const cf=conf[0].visible;if(cf)conf.forEach(o=>o.visible=false);scene.overrideMaterial=nm;R.setRenderTarget(r2);R.clear();R.render(scene,cam);scene.overrideMaterial=null;sea.visible=true;smoke.visible=sk;if(cf)conf.forEach(o=>o.visible=true);clouds.forEach((c,i)=>c[0].visible=vis[i]);
 R.setRenderTarget(null);R.render(comp,oc)};
let dead=false;let prev=0;const loop=t=>{if(dead)return;requestAnimationFrame(loop);if(held){last=t;prev=0;return}if(paused){runTweens(Math.min(.1,(t-last)/1000));last=t;prev=0;return}const dt=(t-last)/1000,moving=tw.size||drag||confT>=0||Math.abs(G.x-K.x)+Math.abs(G.y-K.y)+Math.abs(G.d-K.d)>.05;
 if(!moving&&dt<.03)return;                    // 沒有動作時降到約 30 fps，省電也不發燙
 last=t;if(W&&H){step(Math.min(.1,dt));draw();if(moving&&prev)watch(dt)}prev=moving};
const ro=new ResizeObserver(size);ro.observe(cv.parentElement);size();light();R.shadowMap.needsUpdate=true;requestAnimationFrame(loop);
api.stats=()=>{R.info.autoReset=false;R.info.reset();draw();const r={...R.info.render,w:cv.width,h:cv.height,q};R.info.autoReset=true;return r};
api.layoutCheck=()=>{const w=[],n=cells.length;for(let i=0;i<n;i++){for(let j=i+1;j<n;j++){const d=Math.hypot(cells[i][0]-cells[j][0],cells[i][1]-cells[j][1],cells[i][2]-cells[j][2]);if(d<1.15||(j===i+1&&d>2.4))w.push(['cells',i,j,+d.toFixed(2)])}if(i<SP)TREES.forEach(([x,z,s])=>{const d=Math.hypot(cells[i][0]-x,cells[i][2]-z);if(d<.5+.5*s)w.push(['tree',i,+x.toFixed(1),+z.toFixed(1),+d.toFixed(2)])})}return w};
api.pose=()=>{snap=true;step(0);draw()};
/* 換地圖時釋放顯示卡資源 */
api.destroy=()=>{dead=true;ro.disconnect();scene.traverse(o=>o.geometry&&o.geometry.dispose());[r1,r2,rs].forEach(t=>t.dispose());R.dispose();R.forceContextLoss()};
return api;
};
