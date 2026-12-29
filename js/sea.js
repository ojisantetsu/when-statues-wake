/* 海洋大地圖「深海沉鐘」：珊瑚礁 → 海帶森林與沉船 → 海底城鎮 → 發光海溝。介面和 scene.js 相同，由 main.js 依選擇的地圖載入。 */
window.createSea=function(cv){
const T=THREE,PI2=Math.PI*2;
const pal={grass:'#8cc152',rock:'#a9785c',wall:'#f4e3c3',stone:'#cdb8a4',roof:'#d8553f',roof2:'#3f7f9a',wood:'#94603b',gold:'#f3b63a',path:'#fff0c9',event:'#f08a5d',leaf:'#5fa04a',leaf2:'#e79a3c',cloud:'#fff1df',dark:'#4a3036',skin:'#ffdcb8',p1:'#d94b45',p2:'#2f86a6',p3:'#e2a12b',p4:'#7a57a8',cheek:'#f58f7f'};
/* 黃昏與入夜的天空：[上, 中, 下] */
const DAY=['#5f8fb8','#ffc98a','#ffe9bd'],NIGHT=['#1d2856','#7a5a92','#e58f7c'];

const R=new T.WebGLRenderer({canvas:cv,antialias:false,powerPreference:'low-power'});
R.autoClear=false;R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap;R.shadowMap.autoUpdate=false; // 陰影只算一次
const scene=new T.Scene(),cam=new T.PerspectiveCamera(30,1,5,900);scene.add(cam);
const sun=new T.DirectionalLight(0xffffff,1),hemi=new T.HemisphereLight(0xffffff,0xffffff,.4);
sun.castShadow=true;sun.shadow.mapSize.set(3072,3072);sun.shadow.bias=-.0015;sun.shadow.normalBias=.05;
Object.assign(sun.shadow.camera,{left:-64,right:64,top:56,bottom:-52,near:1,far:240});sun.target.position.set(0,6,-2);sun.position.set(58,86,72);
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
const tree=(p,x,z,s=1,m='leaf')=>{const g=grp(p,x,0,z);g.scale.setScalar(s);mesh(cyl(.1,.16,.8,8),'wood',g,0,.4);mesh(ball(.55,11),m,g,0,1.15);mesh(ball(.4,9),m,g,.36,.92,.1);mesh(ball(.38,9),m,g,-.34,.95,.12)};
const spin=[];
const gear=(p,x,y,z,r,sp,m='gold')=>{const s=new T.Shape(),n=Math.round(r*11),q=Math.PI*2/n;for(let i=0;i<n;i++)[[0,.82],[.22,.82],[.32,1],[.68,1],[.78,.82]].forEach(([f,k],j)=>{const a=(i+f)*q;s[i||j?'lineTo':'moveTo'](Math.cos(a)*r*k,Math.sin(a)*r*k)});
 for(let i=0;i<4;i++){const h=new T.Path(),a=i*Math.PI/2+.78;h.absarc(Math.cos(a)*r*.46,Math.sin(a)*r*.46,r*.19,0,7);s.holes.push(h)}
 const o=mesh(new T.ExtrudeGeometry(s,{depth:.2,bevelEnabled:false,curveSegments:10}),m,p,x,y,z);mesh(cyl(r*.15,r*.15,.34,12),'wood',o,0,0,.1).rotation.x=Math.PI/2;o.userData.dyn=1;spin.push([o,sp]);return o};
Object.assign(M,Object.fromEntries(Object.entries({cor1:'#f2786b',cor2:'#f7a35c',cor3:'#f4c95d',cor4:'#c77bc0',cor5:'#5fbfb0',cor6:'#f3a3b5',sand:'#f3dfb4',kelp:'#5f9a4a',kelp2:'#8fae3f',hull:'#8a5d42',plank:'#b98a5c',sail:'#f1e2c4',shell:'#fdeedd',shell2:'#f6c9b8',shell3:'#bfe0dc',tile1:'#e0705f',tile2:'#3f8fa6',tile3:'#e7ac45',tile4:'#8d6fb5',marble:'#e9e2d6',cobble:'#fff1cc',abyss:'#4a4684',abyss2:'#5d5599',bone:'#efe6d6',vent:'#5a4a66',deep:'#33548c',far1:'#3f86a8',far2:'#4f97b4',sharkA:'#6d8aa3',sharkB:'#dfeaf0',giant:'#93a7a4',giant2:'#6f8a86',rockD:'#5a5f7c',water:'#7fd6dc',fishA:'#f58a4b',fishB:'#f6c945',fishC:'#4f8fd0'}).map(([k,c])=>[k,new T.MeshToonMaterial({color:c,gradientMap:rampT})])));
M.hull.side=M.sail.side=M.shell.side=T.DoubleSide;
Object.assign(M,Object.fromEntries(Object.entries({lumA:'#7ff5ea',lumB:'#ff9fd6',lumC:'#b8f77a',lumD:'#9fb4ff'}).map(([k,c])=>[k,new T.MeshBasicMaterial({color:c})])));
const v3=(x,y,z)=>new T.Vector3(x,y,z),cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),ss=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)};

/* ---------- 路線：控制點 [x, 高, z]，再等距取格 ---------- */
const ZN=['珊瑚礁','海帶森林','海底城鎮','發光海溝'],COUNT=[24,22,24,20];
const LINE=[
 [[-44,20.4,-25],[-37,20.4,-30],[-28,20.2,-31],[-20,19.9,-26],[-11,19.6,-24],[-2,19.2,-29],[8,18.8,-30],[17,18.4,-25],[27,17.9,-24],[35,17.1,-26]],
 [[38.6,16.3,-24],[44.5,15,-17],[42,14,-9.5],[35,13.5,-8],[27,13.1,-10],[19,12.8,-13],[10,12.4,-10],[2,12,-7.5],[-8,11.6,-11],[-17,11.2,-12],[-26,10.6,-9]],
 [[-29.6,10,-7.4],[-37,8.9,-4],[-41.5,8.1,2],[-37,7.5,8],[-29,7.2,8.5],[-21,7,4.5],[-12,6.8,4],[-4,6.6,8.5],[4,6.4,9.5],[12,6.1,5],[21,5.6,4.5],[30,4.9,8],[36.5,4.1,11.5]],
 [[40,3,14.2],[41.5,1.2,20],[37,-.6,25.5],[29,-2,27.5],[21,-3,25],[13,-3.8,23.5],[5,-4.6,27],[-3,-5.3,30],[-10,-5.9,29.5],[-16,-6.2,27.6]]];
const cells=[],zone=[];
const all=new T.CatmullRomCurve3(LINE.flat().map(p=>v3(...p)),false,'centripetal');all.arcLengthDivisions=1200;
LINE.forEach((pts,z)=>{const c=new T.CatmullRomCurve3(pts.map(p=>v3(...p)),false,'centripetal');c.arcLengthDivisions=500;c.getSpacedPoints(COUNT[z]-1).forEach(p=>{cells.push([p.x,p.y,p.z]);zone.push(z)})});
const PATH=all.getSpacedPoints(280),EXT=[[-22,-6.6,29],[-27,-6.9,28],[-32,-7.2,27],[-37,-7.5,26],[-42,-7.8,25],[-47,-8,24]].map(p=>v3(...p)),PZ=PATH.map(p=>p.y>16.7?0:p.y>10.3?1:p.y>3.55?2:3);

/* ---------- 地形：四層階梯，由後往前越來越深 ---------- */
const hash=(x,z)=>{const s=Math.sin(x*127.1+z*311.7)*43758.5453;return s-Math.floor(s)},vn=(x,z)=>{const i=Math.floor(x),j=Math.floor(z),f=ss(0,1,x-i),g=ss(0,1,z-j);return(hash(i,j)*(1-f)+hash(i+1,j)*f)*(1-g)+(hash(i,j+1)*(1-f)+hash(i+1,j+1)*f)*g};
const hillN=(x,z)=>vn(x*.13+5,z*.13)*.65+vn(x*.31,z*.31+9)*.35;
const SHIP=[32.5,-16.6],PLAZA=[-13.5,10.4],BELL=[-17,23.6];
const FLAT=[[...SHIP,4.6,14.4],[...PLAZA,4.4,6.7],[-17,25.4,5.4,-6.2],[4,18.6,4.2,-1.6]]; // 平整處：沉船、廣場、沉鐘遺跡
const info=(x,z)=>{let w=0,h=0,d=1e9;const wz=[0,0,0,0];PATH.forEach((p,i)=>{const q=(p.x-x)**2+(p.z-z)**2,k=1/(q*q+1.2);w+=k;h+=p.y*k;if(q<d)d=q;wz[PZ[i]]+=1/(q*q*.05+q+4)});EXT.forEach(p=>{const q=(p.x-x)**2+(p.z-z)**2,k=2/(q*q+1.2);w+=k;h+=p.y*k;wz[3]+=2/(q*q*.05+q+4)});const s=wz[0]+wz[1]+wz[2]+wz[3];return{h:h/w,d:Math.sqrt(d),wz:wz.map(a=>a/s)}};
const height=(x,z,I=info(x,z))=>{const far=ss(2.2,8,I.d);let h=I.h+(hillN(x,z)-.42)*far*(3+I.wz[3]*2);
 h+=ss(-31,-40,z)*(4+hillN(x*1.5,z*1.5)*13);                         // 後方的礁岩
 h-=ss(29,37,z)*I.wz[3]*5*far;
 FLAT.forEach(([a,b,r,y])=>{const q=Math.hypot(x-a,z-b);h+=(y-h)*(1-ss(r,r+3.2,q))});
 const e=Math.pow(Math.pow(Math.abs(x+0)/57,3.2)+Math.pow(Math.abs(z+1)/43,3.2),1/3.2)+(vn(x*.16,z*.16+30)-.5)*.1;
 return h-ss(.95,1.7,e)*9};
const groups=[0,1,2,3].map(()=>grp(scene,0,0,0)),ground=(x,z)=>height(x,z);

/* 地面：頂點上色，沙地、海藻地、石板、深海岩自然漸變 */
{const NX=176,NZ=120,x0=-92,z0=-66,sx=184/NX,sz=126/NZ,pos=[],col=[],C=k=>new T.Color(k),A=['#c79f74','#6f9d78','#c3b6a6','#4f4c93'].map(C),B=['#b98a78','#528a78','#a69fbf','#3d3c7c'].map(C),ro=C('#7f6f9c'),r2=C('#8a6fae'),r3=C('#38326e'),co=C('#d9c6a4'),pk=C('#e08f80'),lm=C('#3f9fae');
 const H=[];for(let j=0;j<=NZ;j++)for(let i=0;i<=NX;i++){const x=x0+i*sx,z=z0+j*sz,I=info(x,z);H.push([x,height(x,z,I),z,I])}
 const at=(i,j)=>H[cl(j,0,NZ)*(NX+1)+cl(i,0,NX)];
 for(let j=0;j<=NZ;j++)for(let i=0;i<=NX;i++){const[x,y,z,I]=at(i,j),sl=Math.hypot((at(i+1,j)[1]-at(i-1,j)[1])/(2*sx),(at(i,j+1)[1]-at(i,j-1)[1])/(2*sz)),n=vn(x*.35,z*.35),n2=vn(x*.22+40,z*.22);
  const m=I.wz.map(a=>Math.pow(a,3)),s=m.reduce((a,b)=>a+b),c=new T.Color(0,0,0);m.forEach((w,k)=>c.add(A[k].clone().lerp(B[k],ss(.42,.6,n)).multiplyScalar(w/s)));
  if(m[0]/s>.4)c.lerp(pk,ss(.6,.75,n2)*.45);if(m[3]/s>.5)c.lerp(lm,ss(.66,.8,n2)*.55);if(m[2]/s>.5)c.lerp(co,(1-ss(1.8,4,I.d))*.6);c.lerp(co,(1-ss(3.6,5,Math.hypot(x-PLAZA[0],z-PLAZA[1])))*.9);
  const dk=m[3]/s;c.lerp((y>9?ro:r2).clone().lerp(r3,dk),ss(.7,1.3,sl)*.8);c.lerp(r3,ss(-7,-15,y)*.8);pos.push(x,y,z);col.push(c.r,c.g,c.b)}
 const mat=new T.MeshToonMaterial({color:'#fff',vertexColors:true,gradientMap:rampT});
 /* 切成小塊，鏡頭外的不畫 */
 for(let bj=0;bj<6;bj++)for(let bi=0;bi<8;bi++){const ix=[],i0=bi*22,j0=bj*20;for(let j=j0;j<j0+20;j++)for(let i=i0;i<i0+22;i++){const a=j*(NX+1)+i,b=a+1,c=a+NX+1,d=c+1;if(Math.hypot(pos[a*3]/94,(pos[a*3+2]+3)/66)>1)continue;ix.push(a,c,b,b,c,d)}
  if(!ix.length)continue;const map=new Map(),P=[],K=[],id=ix.map(q=>{if(!map.has(q)){map.set(q,P.length/3);P.push(pos[q*3],pos[q*3+1],pos[q*3+2]);K.push(col[q*3],col[q*3+1],col[q*3+2])}return map.get(q)});
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('color',new T.Float32BufferAttribute(K,3));
  /* 法線用整張高度圖算，區塊接縫才不會出現線 */
  const N=[];map.forEach((_,q)=>{const i=q%(NX+1),j=(q-i)/(NX+1),n=v3((at(i-1,j)[1]-at(i+1,j)[1])/(2*sx),1,(at(i,j-1)[1]-at(i,j+1)[1])/(2*sz)).normalize();N.push(n.x,n.y,n.z)});g.setAttribute('normal',new T.Float32BufferAttribute(N,3));g.setIndex(id);
  const o=new T.Mesh(g,mat);o.receiveShadow=o.castShadow=true;scene.add(o)}}
/* 道路 */
{const n=520,V=[],I=[],pts=all.getSpacedPoints(n);pts.forEach((p,i)=>{const a=pts[Math.max(0,i-1)],b=pts[Math.min(n,i+1)],d=v3(b.x-a.x,0,b.z-a.z).normalize(),w=.92+vn(i*.21,3)*.22;[-1,-.33,.33,1].forEach(s=>{const x=p.x-d.z*s*w,z=p.z+d.x*s*w;V.push(x,Math.max(ground(x,z),p.y-.25)+.12,z)});if(i<n)for(let k=0;k<3;k++){const q=i*4+k;I.push(q,q+1,q+4,q+1,q+5,q+4)}});
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(V,3));g.setIndex(I);g.computeVertexNormals();if(g.attributes.normal.getY(20)<0){g.setIndex(I.map((_,i)=>I[i-i%3+[0,2,1][i%3]]));g.computeVertexNormals()}const o=new T.Mesh(g,M.cobble);o.receiveShadow=true;scene.add(o)}


/* ---------- 擺設 ---------- */
const at=(z,x,q,s=1,ry=0,dy=0)=>{const g=grp(groups[z],x,ground(x,q)+dy,q);g.scale.setScalar(s);g.rotation.y=ry;return g};
const used=[];const clear=(x,z,r)=>info(x,z).d>r&&used.every(([a,b,q])=>Math.hypot(a-x,b-z)>q+r*.5),keep=(x,z,r)=>used.push([x,z,r]),_k=(used.push([4,18.6,6.2],[25.5,18.6,3.2]),0),open=(x,z,n)=>{for(let k=1;k<=n;k+=1.2)if(info(x,z-k).d<1.7)return false;return true}; // open：不擋住後方的路
const limb=(p,m,a,b,r0,r1,n=5)=>{const d=v3(b[0]-a[0],b[1]-a[1],b[2]-a[2]),L=d.length(),o=mesh(new T.CylinderGeometry(r1,r0,L,n,1,true),m,p,(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2);o.quaternion.setFromUnitVectors(v3(0,1,0),d.normalize());return o};
const COR=['cor1','cor2','cor3','cor4','cor6','cor5'];
/* 珊瑚五種：枝狀、腦狀、桌狀、管狀、扇狀 */
const coral=(zi,x,z,s,k,m)=>{const g=at(zi,x,z,s,k==4?rr(-.4,.4):x*3,-.08);
 if(k==0){for(let i=0;i<5;i++){const a=i/5*PI2+x,r=.42+rnd()*.2,h=.95+rnd()*.5,p=[Math.cos(a)*r,h,Math.sin(a)*r];limb(g,m,[0,0,0],p,.15,.1);const q=[p[0]*1.5,h+.42,p[2]*1.35];limb(g,m,p,q,.1,.07);mesh(ball(.11,5),m,g,...q);const t=[p[0]*.8+.12,h+.5,p[2]*.7];limb(g,m,p,t,.09,.07);mesh(ball(.1,5),m,g,...t)}}
 if(k==1){[[0,.36,0,.62],[.55,.2,.18,.42],[-.52,.22,.12,.45],[.1,.2,.55,.38],[-.15,.72,-.15,.36]].forEach(([a,b,c,q])=>mesh(ball(q,9),m,g,a,b,c));[[.12,.95,.12],[.34,.72,.42],[-.3,.66,.42],[.7,.44,.46],[-.74,.5,.4],[.05,.42,.9]].forEach(p=>mesh(ball(.1,4),'shell2',g,...p,false))}
 if(k==2){limb(g,m,[0,0,0],[0,.8,0],.26,.16,8);mesh(cyl(1.05,.5,.24,14),m,g,0,.88);mesh(cyl(.62,.28,.2,12),m,g,.34,1.34,-.1);limb(g,m,[.2,.8,0],[.34,1.3,-.1],.12,.12)}
 if(k==3)[[0,0,1.6,.24],[.42,.12,1.1,.2],[-.38,.16,1.25,.21],[.1,-.38,.85,.17]].forEach(([a,b,h,r])=>{mesh(cyl(r*1.15,r*.8,h,10),m,g,a,h/2,b);mesh(new T.TorusGeometry(r,r*.34,4,10),m,g,a,h,b).rotation.x=Math.PI/2;mesh(cyl(r*.8,r*.8,.05,10),'dark',g,a,h+.02,b,false)});
 if(k==4){limb(g,m,[0,0,0],[0,.5,0],.1,.08);for(let i=-3;i<=3;i++){const a=i*.3,l=1.55-Math.abs(i)*.12,e=[Math.sin(a)*l,.35+Math.cos(a)*l,0];limb(g,m,[0,.4,0],e,.07,.035,5);if(i<3)[.55,.95].forEach(q=>{const b=(i+1)*.3;limb(g,m,[Math.sin(a)*l*q,.35+Math.cos(a)*l*q,0],[Math.sin(b)*l*q,.35+Math.cos(b)*l*q,0],.03,.03,4)})}}};
const star5=(zi,x,z,s,m)=>{const S=new T.Shape();for(let j=0;j<10;j++){const a=j/10*PI2,q=j%2?.17:.42;S[j?'lineTo':'moveTo'](Math.sin(a)*q,Math.cos(a)*q)}const g=at(zi,x,z,s,x,.05),o=mesh(new T.ExtrudeGeometry(S,{depth:.1,bevelEnabled:false}),m,g);o.rotation.x=-Math.PI/2};
/* 扇貝：開口裡有珍珠 */
const fan=(p,r,m,ribs=7,w=1.25)=>{const S=new T.Shape();S.moveTo(-.16*r,0);for(let i=0;i<=ribs*4;i++){const a=-w+i/(ribs*4)*2*w,q=r*(1+.06*Math.abs(Math.sin(i/4*Math.PI)));S.lineTo(Math.sin(a)*q,Math.cos(a)*q)}S.lineTo(.16*r,0);const g=grp(p,0,0,0);mesh(new T.ExtrudeGeometry(S,{depth:.12*r,bevelEnabled:false}),m,g);for(let i=0;i<ribs;i++){const a=-w+(i+.5)/ribs*2*w;limb(g,'shell',[Math.sin(a)*r*.12,Math.cos(a)*r*.12,.12*r],[Math.sin(a)*r*.94,Math.cos(a)*r*.94,.12*r],.02*r,.035*r,5)}return g};
const clam=(zi,x,z,s,m,ry=0)=>{keep(x,z,1.1*s);const g=at(zi,x,z,s,ry,-.05),a=fan(g,1,m);a.rotation.x=-1.42;a.position.set(0,.16,.55);const b=fan(g,1,m);b.position.set(0,.2,-.42);b.rotation.x=-.42;mesh(ball(.27,14),'face',g,0,.45,-.02,false)};
/* 海葵 */
const anem=(zi,x,z,s,m)=>{const g=at(zi,x,z,s,x);mesh(cyl(.42,.5,.4,12),'cor2',g,0,.2);for(let i=0;i<13;i++){const a=i*2.4,r=.06+Math.sqrt(i/13)*.36,e=[Math.cos(a)*r*1.9,.8+rnd()*.2-r*.3,Math.sin(a)*r*1.9];limb(g,m,[Math.cos(a)*r,.36,Math.sin(a)*r],e,.07,.05,5);mesh(ball(.085,4),'shell',g,...e)}};
const rock=(zi,x,z,r,m)=>{const o=mesh(new T.DodecahedronGeometry(r),m,groups[zi],x,ground(x,z)+r*.25,z);o.rotation.set(x,z,0);o.scale.y=.8};

/* 礁岩拱門：起點 */
{const c=cells[2],n=cells[3],g=grp(groups[0],c[0],c[1]-.3,c[2]);g.rotation.y=Math.atan2(n[0]-c[0],n[2]-c[2])-.75;const o=mesh(new T.TorusGeometry(2.3,.6,7,14,Math.PI),'cor6',g,0,.2);o.scale.set(1,1.35,1.5);[-1,1].forEach(s=>{mesh(new T.DodecahedronGeometry(.95),'cor4',g,s*2.35,.3);mesh(ball(.45,10),'cor3',g,s*1.9,2.2)});mesh(ball(.55,10),'cor1',g,0,3.35);keep(c[0],c[2],2.6)}
clam(0,-31,-24.5,2,'cor6',.2);clam(0,3,-24,1.7,'cor4',-.2);clam(0,23,-29.5,1.5,'cor6',.1);
/* 沉船：船身斷成兩截 */
{const[X,Z]=SHIP;keep(X,Z,5.6);const S=at(1,X,Z,1.25,-.12,-.35);
 const hull=(p,a,b)=>{const n=7,V=[],I=[],k=9;for(let i=0;i<=n;i++){const t=a+(b-a)*i/n,w=1.55*Math.pow(Math.sin(Math.PI*Math.min(1,.16+t*.84)),.55)*(t>.97?.2:1),top=2+Math.pow(Math.abs(t-.45)*2,2.4)*1.15,bot=Math.pow(t,6)*1.3;for(let j=0;j<k;j++){const u=j/(k-1)*Math.PI,y=top-(top-bot)*Math.pow(Math.sin(u),.6);V.push(-4.6+t*9.2,y,-Math.cos(u)*w)}}for(let i=0;i<n;i++)for(let j=0;j<k-1;j++){const q=i*k+j;I.push(q,q+1,q+k,q+1,q+k+1,q+k)}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(V,3));g.setIndex(I);g.computeVertexNormals();const o=new T.Mesh(g,M.hull);o.castShadow=o.receiveShadow=true;p.add(o);
  for(let i=0;i<n;i++)[0,k-1,3].forEach(j=>{const q=(i*k+j)*3,r=q+k*3;limb(p,j==3?'plank':'wood',[V[q],V[q+1],V[q+2]],[V[r],V[r+1],V[r+2]],.09,.09,5)})};
 const st=grp(S,-1.1,0,0);st.rotation.z=.1;hull(st,.02,.46);mesh(box(3.1,.14,2.5),'plank',st,-2.5,1.75);mesh(box(2,1.5,2.5),'plank',st,-3.5,2.7);mesh(box(2.3,.2,2.8),'wood',st,-3.5,3.5);[-1,0,1].forEach(k=>mesh(box(.42,.5,.1),'glow',st,-3.5+k*.62,2.75,1.28,false));
 for(let i=0;i<5;i++)limb(st,'wood',[-4.5+i*.5,3.6,1.3],[-4.5+i*.5,4.1,1.3],.05,.05,5);limb(st,'wood',[-4.6,4.1,1.3],[-2.4,4.1,1.3],.06,.06,5);
 const bow=grp(S,1,-.15,.35);bow.rotation.set(.12,-.16,-.2);hull(bow,.56,1);mesh(box(2.7,.14,2.2),'plank',bow,1.9,1.75);limb(bow,'wood',[3.8,2.9,0],[6,4,0],.14,.07,7);
 limb(S,'wood',[-1.7,1.5,0],[-1.2,7.4,0],.2,.12,8);limb(S,'wood',[-1.3,5.6,-1.8],[-1.3,5.6,1.9],.09,.09,6);mesh(cyl(.5,.38,.45,12),'plank',S,-1.2,6.5);
 const sh=new T.Shape([[0,0],[2.5,.1],[2.3,-1.3],[1.8,-1],[1.5,-2.3],[.9,-1.6],[.5,-2.6],[0,-1.9]].map(p=>new T.Vector2(...p))),sl=mesh(new T.ShapeGeometry(sh),'sail',S,-1.25,5.5,.15);sl.rotation.y=-.35;
 limb(S,'wood',[2.6,1.7,.3],[3.2,4.3,.2],.16,.13,7);
 [[-4.2,3.1],[-3,3.5],[4,2.6]].forEach(([x,z],i)=>{const b=mesh(cyl(.38,.38,.9,12),'wood',S,x,.55,z);if(i)b.rotation.z=1.57;[-.25,.25].forEach(q=>{const t=mesh(cyl(.41,.41,.08,12),'gold',b,0,q);void t})});
 /* 寶箱與船錨 */
 const c=grp(S,.8,.35,3.4);c.rotation.y=.3;mesh(box(1.3,.7,.85),'wood',c,0,.35);const l=mesh(cyl(.43,.43,1.3,12,1),'plank',c,0,.95,-.42);l.rotation.z=Math.PI/2;mesh(box(1.1,.2,.66),'gold',c,0,.72);[-.45,0,.45].forEach(q=>mesh(ball(.13,8),'glow',c,q,.84,.1,false));[-.5,.5].forEach(q=>mesh(box(.1,.74,.9),'gold',c,q,.35))}
const anchor=(zi,x,z,s,ry)=>{keep(x,z,s);const g=at(zi,x,z,s,ry,.1);g.rotation.z=.3;limb(g,'vent',[0,.1,0],[0,2.2,0],.12,.1);limb(g,'vent',[-.6,1.8,0],[.6,1.8,0],.08,.08);mesh(new T.TorusGeometry(.22,.07,6,14),'vent',g,0,2.4);const o=mesh(new T.TorusGeometry(.95,.12,6,16,2.4),'vent',g,0,1.05);o.rotation.z=Math.PI+.37;[-1,1].forEach(d=>mesh(cone(.24,.5,5),'vent',g,d*.93,.78).rotation.z=-d*.35)};
anchor(1,14,-17,1.4,.3);
/* 海帶 */
const leafG=new T.SphereGeometry(.62,5,4);leafG.scale(.3,1.1,.13);
const kelp=(zi,x,z,s,h)=>{const g=at(zi,x,z,s,0,-.1),a=rnd()*6,P=[];for(let i=0;i<=5;i++)P.push(v3(Math.sin(a+i*.9)*.28*i/3,i*h/5,Math.cos(a+i*.8)*.2*i/3));const c=new T.CatmullRomCurve3(P),m=rnd()<.6?'kelp':'kelp2';mesh(new T.TubeGeometry(c,7,.075,4),m,g);
 for(let i=1;i<h*1.75;i++){const t=i/(h*1.75),p=c.getPoint(t),q=i*2.1+a,o=mesh(leafG,m,g,p.x+Math.cos(q)*.46,p.y+.34,p.z+Math.sin(q)*.46);o.scale.setScalar(1.25-t*.45);o.rotation.set(0,-q,-.72,'YXZ')}};

/* ---------- 海底城鎮 ---------- */
const WALLS=['shell','shell2','shell3','shell'],ROOF=['tile1','tile2','tile3','tile4','tile1'];
const house=(x,z,s,ry,k,wall,roof)=>{keep(x,z,1.5*s);const g=at(2,x,z,s,ry,-.15),win=(y,r,a=0,q=.24)=>{const w=grp(g,0,y,0);w.rotation.y=a;const o=mesh(cyl(q,q,.1,11),'glow',w,0,0,r,false);o.rotation.x=Math.PI/2;mesh(new T.TorusGeometry(q+.03,.06,4,11),'gold',w,0,0,r+.03)},door=r=>{mesh(box(.5,.62,.14),'wood',g,0,.42,r);const o=mesh(cyl(.25,.25,.14,12),'wood',g,0,.73,r);o.rotation.x=Math.PI/2};
 mesh(cyl(1.18,1.25,.25,16),'marble',g,0,.08);mesh(cyl(1.12,1.2,1.6,12),'stone',g,0,-.75);
 if(k==0){mesh(cyl(.95,1.08,1.5,16),wall,g,0,.85);const d=mesh(new T.SphereGeometry(1.12,14,6,0,7,0,1.57),roof,g,0,1.58);d.scale.y=.95;mesh(cyl(1.18,1.18,.14,16),'marble',g,0,1.58);mesh(ball(.17,10),'gold',g,0,2.72);door(1.02);win(1.12,.98,.72);win(1.12,.98,-.72)}
 if(k==1){mesh(cyl(.72,.92,2.5,14),wall,g,0,1.35);mesh(cyl(1,.8,.2,14),'marble',g,0,2.6);mesh(new T.LatheGeometry([[0,1.7],[.1,1.5],[.3,.9],[.72,.42],[1.02,0],[0,0]].map(p=>new T.Vector2(...p)).reverse(),14),roof,g,0,2.68);mesh(ball(.14,10),'gold',g,0,4.42);door(.9);win(1.45,.82);win(2.12,.76);win(1.7,.79,1)}
 if(k==2){mesh(cyl(1,1.1,1.35,16),wall,g,0,.78);mesh(cyl(1.12,1.12,.16,16),'marble',g,0,1.5);const f=fan(g,1.7,roof,7,1.32);f.position.set(0,1.42,-.1);door(1.04);win(1,1.02,.75);win(1,1.02,-.75)}};
/* 廣場：大珍珠噴泉與透明氣泡罩 */
{const[x,z]=PLAZA,g=at(2,x,z,1.15);keep(x,z,5);mesh(cyl(1.7,1.85,.45,22),'marble',g,0,.2);mesh(cyl(1.45,1.45,.1,22),'water',g,0,.42);mesh(cyl(.28,.5,1,12),'marble',g,0,.8);for(let i=0;i<5;i++){const f=grp(g,0,1.15,0);f.rotation.y=i/5*PI2;const q=fan(f,.85,'shell2',5,.75);q.rotation.x=.75}mesh(ball(.5,18),'face',g,0,1.75,0,false)
 for(let i=0;i<6;i++){const a=i/6*PI2+.5,c=grp(g,Math.cos(a)*3.3,0,Math.sin(a)*3.3);mesh(cyl(.17,.2,2,9),'marble',c,0,1);mesh(cyl(.3,.24,.18,10),'marble',c,0,2.05);mesh(ball(.2,10),'glow',c,0,2.3,0,false)}}
const stall=(x,z,ry,m)=>{if(info(x,z).d<1.5)return;keep(x,z,1.4);const g=at(2,x,z,1.25,ry);mesh(box(1.7,.7,.7),'plank',g,0,.3,.2);[-.82,.82].forEach(a=>[-.45,.6].forEach(b=>mesh(cyl(.05,.05,1.9,6),'wood',g,a,.95,b)));for(let i=0;i<6;i++){const o=mesh(box(.33,.07,1.5),i%2?'shell':m,g,-.825+i*.33,1.95,.12);o.rotation.x=.28}for(let i=0;i<7;i++)mesh(ball(.13,8),i%3==1?'face':['cor1','','cor3'][i%3],g,-.6+i*.2,.77,.2+(i%2)*.18)};
stall(-8.3,12.8,-.3,'tile1');stall(-19.2,11.2,.4,'tile2');stall(-13.2,15.6,0,'tile3');
{let k=0;const put=(x,z,s,ry)=>{const y=ground(x,z),lv=[[1.6,0],[-1.6,0],[0,1.6],[0,-1.6]].every(([a,b])=>Math.abs(ground(x+a,z+b)-y)<1.15);if(lv&&clear(x,z,1.35+s*.8)&&open(x,z,6)){house(x,z,s,ry,k%3,WALLS[k%4],ROOF[k%5]);k++}};
 PATH.forEach((p,i)=>{if(PZ[i]!=2||p.y>9.4||p.y<4.4||i%4)return;const a=PATH[i-2],d=v3(p.x-a.x,0,p.z-a.z).normalize();[-1,1].forEach(s=>{for(const o of[3.7,7.3,10.6])put(p.x-d.z*s*o,p.z+d.x*s*o,1.2+rnd()*.35,rr(-.3,.3))})})}
const lamp=(z,x,q)=>{const g=at(z,x,q);mesh(cyl(.06,.09,2,7),'tile2',g,0,1);mesh(ball(.24,10),'glow',g,0,2.18,0,false);mesh(cyl(.26,.14,.16,8),'gold',g,0,1.96)};
for(let i=48;i<69;i+=3){const c=cells[i],n=cells[i+1],d=v3(n[0]-c[0],0,n[2]-c[2]).normalize();lamp(2,c[0]+d.z*1.35,c[2]-d.x*1.35)}
{const c=cells[47],n=cells[48],g=grp(groups[2],c[0],c[1]-.2,c[2]);g.rotation.y=Math.atan2(n[0]-c[0],n[2]-c[2]);[-1,1].forEach(s=>{mesh(cyl(.42,.5,3.8,12),'marble',g,s*1.9,1.9);mesh(cyl(.68,.5,.3,12),'marble',g,s*1.9,3.8);mesh(ball(.42,12),'gold',g,s*1.9,4.3)});mesh(box(4.6,.45,.8),'marble',g,0,3.95);const f=fan(g,1.35,'tile1',7,1.35);f.position.set(0,4.1,-.05);keep(c[0],c[2],2.6)}

/* ---------- 發光海溝 ---------- */
const LUM=['lumA','lumB','lumD','lumC'];
const crystal=(x,z,s,m)=>{keep(x,z,s*.8);const g=at(3,x,z,s,x,-.15);[[0,0,2.2,.3,0],[.45,.1,1.4,.22,-.35],[-.42,.15,1.6,.23,.32],[.05,-.4,1.1,.19,.1]].forEach(([a,b,h,r,t],i)=>{const o=mesh(cyl(r*.8,r,h,6),i%2?'abyss2':m,g,a,h/2,b,!!(i%2));o.rotation.z=t;mesh(cone(r*.8,r*1.7,6),m,o,0,h/2+r*.85,0,false)})};
/* 發光海筆：細桿頂著一顆光球 */
const pen=(x,z,s,m)=>{const g=at(3,x,z,s,x);for(let i=0;i<4;i++){const a=i*1.6+x,h=1+rnd()*1.3,e=[Math.cos(a)*.42,h,Math.sin(a)*.42];limb(g,'abyss2',[Math.cos(a)*.12,0,Math.sin(a)*.12],e,.06,.035,5);mesh(ball(.13+rnd()*.07,9),m,g,...e,false)}};
/* 熱泉煙囪與管蟲 */
const vents=[];const vent=(x,z,s)=>{keep(x,z,1.5*s);const g=at(3,x,z,s,x,-.2);[[0,0,2.8,.55],[.8,.3,1.7,.42],[-.7,.4,2,.42]].forEach(([a,b,h,r])=>{mesh(cyl(r*.55,r*1.25,h,9),'vent',g,a,h/2,b);mesh(cyl(r*.4,r*.4,.08,9),'event',g,a,h+.02,b,false);vents.push([x+a*s,g.position.y+h*s,z+b*s])});for(let i=0;i<9;i++){const a=i*.7,r=1.25+rnd()*.35,h=.5+rnd()*.6;mesh(cyl(.07,.07,h,6),'shell',g,Math.cos(a)*r,h/2,Math.sin(a)*r+.2);mesh(ball(.12,7),'cor1',g,Math.cos(a)*r,h+.06,Math.sin(a)*r+.2)}};
vent(-33,28,1.5);vent(-39.5,24.5,1.15);vent(-28,33,1.05);vent(13.5,31.4,1);
/* 巨大骨架：路從肋骨中間穿過 */
const RIB=[];for(let i=75;i<82;i++){const a=cells[i-1],n=cells[i];RIB.push([(a[0]+n[0])/2,(a[1]+n[1])/2,(a[2]+n[2])/2])}
for(let j=0;j<6;j++){const i=75+j,c=RIB[j],a=cells[i-1],n=cells[i],k=1-Math.abs(i-77.6)*.09,g=grp(groups[3],c[0],c[1]-.35,c[2]);g.rotation.y=Math.atan2(n[0]-a[0],n[2]-a[2]);const o=mesh(new T.TorusGeometry(2.25*k,.27,7,18,Math.PI),'bone',g,0,0);o.scale.y=1.45;mesh(ball(.5,9),'bone',g,0,2.25*k*1.45+.1);if(j<5){const m=RIB[j+1],k2=1-Math.abs(i+1-77.6)*.09;limb(groups[3],'bone',[c[0],c[1]-.25+2.25*k*1.45,c[2]],[m[0],m[1]-.25+2.25*k2*1.45,m[2]],.24,.24)}keep(c[0],c[2],2.7)}
/* 沉鐘遺跡：路的終點 */
{const[x,z]=BELL;keep(x,26.5,7);const g=at(3,x,z,1,0,-.1);mesh(cyl(4.7,5,.35,8),'marble',g,0,-.02,.4);mesh(cyl(3.7,3.9,.3,8),'marble',g,0,.25,-.2);
 [[-3,-1.6,5.8],[3,-1.6,5.8],[-3.7,1.6,2.2],[3.9,1.4,1.3]].forEach(([a,b,h],i)=>{mesh(cyl(.42,.5,h,10),'marble',g,a,h/2+.2,b);mesh(box(1.2,.3,1.2),'marble',g,a,.4,b);if(i<2)mesh(box(1.3,.35,1.3),'marble',g,a,h+.3,b)});mesh(box(8.2,.8,1.3),'marble',g,0,6.8,-1.6);
 const sh=new T.Shape([[-4,0],[4,0],[1.1,1.5],[.7,1],[-.1,1.85]].map(p=>new T.Vector2(...p)));mesh(new T.ExtrudeGeometry(sh,{depth:1,bevelEnabled:false}),'marble',g,0,7.2,-2.1);const f=mesh(cyl(.45,.45,3,10),'marble',g,5.4,.5,3);f.rotation.set(.2,.6,1.5);
 [[-2.2,6.4,'kelp'],[2.4,6.4,'kelp2']].forEach(([a,y,m])=>[0,.35,.7].forEach(q=>limb(g,m,[a+q,y,-.9],[a+q+.1,y-1.3-q,-.85],.08,.04,5)))
 var bellG=grp(g,0,6.5,-1.5)}
const bell=grp(bellG,0,-.2,0);bell.userData.dyn=1;bell.scale.setScalar(4.1);mesh(new T.LatheGeometry([[0,0],[.12,0],[.2,-.12],[.24,-.4],[.38,-.62],[.36,-.66],[0,-.6]].map(p=>new T.Vector2(...p)).reverse(),24),'gold',bell);mesh(ball(.09,10),'dark',bell,0,-.68);[-.14,-.46].forEach(y=>mesh(new T.TorusGeometry(y<-.3?.268:.212,.018,6,24),'event',bell,0,y).rotation.x=Math.PI/2);

/* 沉在海底的巨大石像：半身埋在沙裡，一隻手伸出來 */
{const g=at(3,4,18.6,1.15,.12,-.5);const E=(m,x,y,z,a,b,c,n=14)=>{const o=mesh(ball(1,n),m,g,x,y,z);o.scale.set(a,b,c);return o};
 E('giant',0,.1,-.2,4,2.1,1.9,16);E('giant',0,2,.1,1.05,1.3,1);E('giant',0,4.3,.2,1.75,2.15,1.65,20);E('giant',0,3,.75,.95,.7,.8);
 const nose=mesh(new T.CylinderGeometry(.16,.42,1.25,4),'giant',g,0,4.2,1.9);nose.rotation.set(-.12,.78,0);
 [-1,1].forEach(d=>{const b=mesh(new T.TorusGeometry(.5,.13,5,10,2.2),'giant',g,d*.68,4.62,1.62);b.rotation.set(-.1,d*.35,.47);const l=E('giant2',d*.68,4.5,1.6,.42,.24,.22,10);l.rotation.y=d*.35;E('giant',d*1.72,4.2,.1,.25,.55,.4,8)});
 const m1=E('giant2',0,3.22,1.62,.5,.12,.16,9);void m1;E('giant',0,3.02,1.6,.42,.13,.16,9);
 for(let i=0;i<15;i++){const a=-1.75+i*.25;E(i%2?'giant2':'giant',Math.sin(a)*1.75,5.25+Math.cos(a)*1.0,.55-Math.abs(a)*.25,.48,.48,.55,8)}for(let i=0;i<8;i++){const a=i/8*PI2;E('giant2',Math.sin(a)*1.1,6,Math.cos(a)*1-.2,.6,.5,.6,8)}
 for(let i=0;i<6;i++)limb(g,'giant2',[-3+i*.95,1.4-Math.abs(i-2.5)*.2,1.2],[-1.3+i*.9,-.2,1.75],.13,.1);
 [[-2.9,1.6,.5,'cor1'],[2.6,1.7,.3,'cor3'],[1.2,6.2,0,'cor5']].forEach(([x,y,z,m])=>{for(let i=0;i<5;i++){const a=i*1.25;limb(g,m,[x,y,z],[x+Math.cos(a)*.4,y+.8+(i%2)*.25,z+Math.sin(a)*.35],.1,.07);mesh(ball(.1,5),m,g,x+Math.cos(a)*.4,y+.8+(i%2)*.25,z+Math.sin(a)*.35)}});
 const h=at(3,25.5,18.6,1.15,-.35,-.6);h.rotation.z=.2;limb(h,'giant',[0,-.6,0],[0,1.6,0],1,.8,10);const pm=mesh(ball(1,12),'giant',h,0,2.5,0);pm.scale.set(1.15,1.25,.55);[[-.85,3.1,-1.25,4.7],[-.32,3.5,-.42,5.4],[.24,3.5,.36,5.3],[.76,3.2,1.12,4.7]].forEach(([a,b,c,e])=>{limb(h,'giant',[a,b,0],[c,e,.25],.27,.22,7);mesh(ball(.23,7),'giant',h,c,e,.25)});limb(h,'giant',[.9,2.1,.1],[1.85,3.1,.35],.3,.24,7);mesh(ball(.25,7),'giant',h,1.85,3.1,.35)}
/* 桌狀珊瑚石柱 */
const pillar=(zi,x,z,s,k)=>{keep(x,z,2*s);const g=at(zi,x,z,s,k,-.4),m=COR[k%6];let y=0;[[1.25,1.5],[.95,1.6],[.75,1.5]].forEach(([q,h],i)=>{const o=mesh(new T.CylinderGeometry(q*.72,q,h,8),'rockD',g,(i%2)*.15,y+h/2);o.rotation.y=i;y+=h-.05});
 [[.9,1.5,1.35,.5],[2.4,-.9,1.1,-.35],[4.1,.1,2.1,0]].forEach(([h,dx,q,t],i)=>{const o=mesh(new T.LatheGeometry([[0,-.35],[.35,-.25],[.8,-.02],[1,.12],[.93,.16],[0,.02]].map(p=>new T.Vector2(p[0]*q,p[1]*q)),14),i==1?COR[(k+2)%6]:m,g,dx,h+.3,t);o.rotation.set(t*.15,i,-dx*.06)});
 for(let i=0;i<4;i++){const a=i*1.7;limb(g,COR[(k+4)%6],[Math.cos(a)*.6,4.6,Math.sin(a)*.6],[Math.cos(a)*.95,5.5+(i%2)*.4,Math.sin(a)*.95],.13,.08)}};
[[-47,-35,1.5,0],[-35.5,-36.6,1.25,1],[-24,-32.5,1.3,3],[-6.5,-34.5,1.5,5],[14,-35.5,1.35,2],[31,-31,1.5,0],[46,-30,1.6,4],[-49,-16,1.5,1],[-27.5,-17.5,1.1,4],[5,-18.5,1.05,0]].forEach(p=>pillar(p[1]<-20?0:1,...p));
/* ---------- 散布 ---------- */
{let n=0,t=0;while(n<125&&t++<2600){const x=rr(-54,53),z=rr(-39,-17),I=info(x,z);if(I.wz[0]<.5||!clear(x,z,1.7)||!open(x,z,2.6))continue;const y=height(x,z,I);if(y<I.h-4)continue;const s=rr(.85,1.7);keep(x,z,.8*s);coral(0,x,z,s,n%5,COR[Math.floor(rnd()*6)]);n++}
 n=t=0;while(n<34&&t++<900){const x=rr(-50,48),z=rr(-36,-18),I=info(x,z);if(I.wz[0]<.5||!clear(x,z,1.1))continue;n%3?star5(0,x,z,rr(1,1.6),COR[n%5]):anem(0,x,z,rr(.9,1.3),COR[(n+3)%6]);keep(x,z,.6);n++}
 n=t=0;while(n<104&&t++<4200){const x=rr(-54,53),z=rr(-23,4),I=info(x,z);if(I.wz[1]<.42||!clear(x,z,1.6)||!open(x,z,4))continue;keep(x,z,x>36?1:.7);open(x,z,11)?kelp(1,x,z,rr(1,1.3),rr(3.6,6.2)):kelp(1,x,z,1,rr(1.6,2.4));n++}
 n=t=0;while(n<34&&t++<900){const x=rr(-52,50),z=rr(-22,16),I=info(x,z);if(I.wz[0]>.4||I.wz[3]>.35||!clear(x,z,1.5)||!open(x,z,2.5))continue;keep(x,z,1);coral(I.wz[1]>I.wz[2]?1:2,x,z,rr(.8,1.3),n%5,COR[(n*5+2)%6]);n++}
 n=t=0;while(n<26&&t++<1200){const x=rr(-50,38),z=rr(11,21),I=info(x,z),y=height(x,z,I);if(y>5.8||y<-1.5||!clear(x,z,2)||!open(x,z,3))continue;keep(x,z,1.2);if(n%3==2)pen(x,z,rr(1.1,1.5),LUM[n%4]);else coral(2,x,z,rr(1,1.6),[2,4,0,3][n%4],['cor4','cor5','cor6','cor1'][n%4]);n++}
 n=t=0;while(n<30&&t++<1500){const x=rr(-52,53),z=rr(13,38),I=info(x,z);if(I.wz[3]<.5||!clear(x,z,1.8)||!open(x,z,5))continue;const y=height(x,z,I);if(y<-10.5)continue;crystal(x,z,rr(.8,1.5),LUM[n%3]);n++}
 n=t=0;while(n<64&&t++<2000){const x=rr(-52,53),z=rr(13,38),I=info(x,z);if(I.wz[3]<.5||!clear(x,z,1.2)||!open(x,z,3))continue;const y=height(x,z,I);if(y<-10.5)continue;keep(x,z,.6);pen(x,z,rr(.8,1.3),LUM[n%4]);n++}
 for(let i=0;i<130;i++){const x=rr(-54,53),z=rr(-36,36),I=info(x,z);if(I.d<1.7||!clear(x,z,1))continue;const y=height(x,z,I);if(y<-10.5)continue;rock(I.wz.indexOf(Math.max(...I.wz)),x,z,rr(.3,.95),['rockD','rockD','giant2','abyss'][I.wz.indexOf(Math.max(...I.wz))])}}

/* 格子（種類先排位置給你看，之後再接規則） */
cells.forEach(([x,y,z],i)=>{const k=Rules.kind(i),W=groups[zone[i]],disc=(m,r=.55)=>mesh(cyl(r,r+.04,.3,20),m,W,x,y+.12,z);
 if(k=='goal'){mesh(cyl(1,1.05,.34,28),'gold',W,x,y+.12,z);mesh(cyl(.8,.8,.06,28),'path',W,x,y+.31,z)}
 else if(k=='energy'){disc('gold');mesh(cyl(.2,.2,.06,6),'wood',W,x,y+.3,z)}
 else if(k=='event'){disc('event');const s=new T.Shape();for(let j=0;j<10;j++){const a=j/10*PI2,q=j%2?.15:.34;s[j?'lineTo':'moveTo'](Math.sin(a)*q,Math.cos(a)*q)}const o=mesh(new T.ExtrudeGeometry(s,{depth:.06,bevelEnabled:false}),'path',W,x,y+.27,z);o.rotation.x=-Math.PI/2}
 else if(k=='monster'){disc('p4',.62);[[0,.1,.17],[-.2,-.13,.09],[0,-.22,.09],[.2,-.13,.09]].forEach(([a,b,q])=>mesh(cyl(q,q,.06,12),'path',W,x+a,y+.3,z-b))}
 else if(k=='up'){disc('p2');[.5,.88,1.3].forEach((h,j)=>{mesh(new T.TorusGeometry(.44-j*.09,.05,6,20),'path',W,x,y+h,z,false).rotation.x=Math.PI/2})}
 else if(k=='down'){disc('deep');for(let j=0;j<14;j++){const a=j*.85,q=.08+j*.034;mesh(ball(.085+j*.003,4),'water',W,x+Math.cos(a)*q,y+.28,z+Math.sin(a)*q,false)}for(let j=0;j<7;j++){const a=j/7*PI2;const o=mesh(ball(.17,5),'water',W,x+Math.cos(a)*.62,y+.24,z+Math.sin(a)*.62,false);o.scale.y=.7}}
 else disc('path')});
const merge=(root,cast=true)=>{root.updateMatrixWorld(true);const inv=root.matrixWorld.clone().invert(),b={},gone=[];
 const walk=o=>o.children.forEach(c=>{if(c.userData.dyn)return;if(c.isMesh){const k=c.material.uuid+(c.castShadow?1:0);(b[k]=b[k]||[]).push(c);gone.push(c)}walk(c)});walk(root);
 for(const k in b){let n=0;const gs=b[k].map(o=>{const g=(o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone()).applyMatrix4(new T.Matrix4().multiplyMatrices(inv,o.matrixWorld));n+=g.attributes.position.count;return g});
  const P=new Float32Array(n*3),N=new Float32Array(n*3);let i=0;gs.forEach(g=>{P.set(g.attributes.position.array,i);N.set(g.attributes.normal.array,i);i+=g.attributes.position.array.length});
  const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(P,3));g.setAttribute('normal',new T.BufferAttribute(N,3));
  const m=new T.Mesh(g,b[k][0].material);m.castShadow=cast&&b[k][0].castShadow;m.receiveShadow=cast&&b[k][0].receiveShadow;root.add(m)}
 gone.forEach(o=>o.parent.remove(o))};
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
/* 遠方的海底山、腳下的深海霧、光束、氣泡、魚群、潛水艇 */
for(let r=0;r<2;r++)for(let i=0;i<9;i++){const h=rr(24,40)+r*10,x=-112+i*28+rr(-6,6),o=mesh(new T.LatheGeometry([[0,1],[.09,.97],[.2,.8],[.3,.52],[.46,.25],[.62,0]].map(p=>new T.Vector2(p[0]*h,p[1]*h)).reverse(),8),r?'far2':'far1',scene,x,-24,-80-r*28,false);o.rotation.y=rnd()*3}
const soft=[]; // 半透明的東西：不畫輪廓線
M.film=new T.MeshBasicMaterial({color:'#d9fbff',transparent:true,opacity:.17,depthWrite:false});M.bub=new T.MeshBasicMaterial({color:'#e8ffff',transparent:true,opacity:.6,depthWrite:false});
const dome=grp(scene,PLAZA[0],6.6,PLAZA[1]);soft.push(dome);mesh(new T.SphereGeometry(5.1,26,12,0,7,0,1.57),'film',dome,0,0,0,false);{const o=mesh(ball(.55,10),'bub',dome,-1.9,3.9,2.1,false);o.scale.set(1.5,.5,.4);o.rotation.z=.7}merge(dome,false);
const SRC=[...vents,[-31,20.6,-24.5],[3,19.4,-24],[23,18.6,-29.5],[...[32.5,16,-14]],[-13.5,9,10.4],[8,13,-13],[-30,11,-12]],BN=64,bubs=new T.InstancedMesh(ball(.16,7),M.bub,BN),bm=new T.Matrix4();bubs.frustumCulled=false;scene.add(bubs);soft.push(bubs);
const bubble=t=>{for(let i=0;i<BN;i++){const s=SRC[i%SRC.length],k=(t*(.07+(i%5)*.012)+i*.377)%1,q=(.5+(i%4)*.3)*Math.sin(Math.min(1,k*6)*1.57)*(k>.9?(1-k)*10:1);bm.makeScale(q,q,q);bm.setPosition(s[0]+Math.sin(t*1.2+i)*.3+(i%3-1)*.35,s[1]+k*9,s[2]+Math.cos(i)*.35);bubs.setMatrixAt(i,bm)}bubs.instanceMatrix.needsUpdate=true};bubble(3);
const fishG=(p,x,y,z,s,m)=>{const g=grp(p,x,y,z);g.scale.setScalar(s);const b=mesh(ball(.4,8),m,g,0,0,0,false);b.scale.set(1.25,.8,.42);const t=mesh(cone(.32,.45,4),m,g,-.66,0,0,false);t.rotation.z=-Math.PI/2;t.scale.z=.3;const w=mesh(ball(.41,8),'shell',g,.08,0,0,false);w.scale.set(.2,.8,.44);const f=mesh(cone(.18,.4,4),m,g,-.05,.38,0,false);f.scale.z=.3;[-1,1].forEach(d=>mesh(ball(.06,4),'dark',g,.34,.08,d*.13,false))};
const schools=[['fishA',-16,27.5,-27,9,4,.16,9],['fishB',22,26.5,-22,10,4,-.13,9],['fishC',4,20.5,-10,13,3,.12,10],['cor4',-30,16.5,1,8,4,-.15,7],['fishB',18,15,6,9,3,.14,8]].map(([m,x,y,z,a,b,s,n])=>{const g=grp(scene,x,y,z);g.userData.dyn=1;for(let i=0;i<n;i++)fishG(g,(i%4)*-1.15+rr(-.3,.3),(i%3)*.75+rr(-.2,.2),Math.floor(i/3)*.8-1+rr(-.2,.2),rr(.85,1.15),m);merge(g,false);return{g,x,y,z,a,b,s,o:rnd()*6}});
const swim=t=>schools.forEach(q=>{const w=t*q.s+q.o,dx=-Math.sin(w)*q.a*Math.sign(q.s),dz=Math.cos(w)*q.b*Math.sign(q.s);q.g.position.set(q.x+Math.cos(w)*q.a,q.y+Math.sin(w*2.3)*.6,q.z+Math.sin(w)*q.b);q.g.rotation.y=Math.atan2(-dz,dx)});swim(3);
/* 鯊魚：遠遠巡游的大剪影 */
const sharkG=(p,s)=>{const g=grp(p,0,0,0);g.scale.setScalar(s);const F=(P,m,x,y,z,rx=0,ry=0,rz=0)=>{const o=mesh(new T.ExtrudeGeometry(new T.Shape(P.map(q=>new T.Vector2(...q))),{depth:.1,bevelEnabled:false}),m,g,x,y,z,false);o.rotation.set(rx,ry,rz)};
 const b=mesh(new T.LatheGeometry([[0,-2.4],[.16,-2.2],[.42,-1.2],[.62,-.1],[.6,.7],[.4,1.5],[.16,2.05],[0,2.2]].map(p=>new T.Vector2(...p)),12),'sharkA',g,0,0,0,false);b.rotation.z=-1.571;b.scale.z=.85;const w=mesh(ball(1,10),'sharkB',g,.35,-.2,0,false);w.scale.set(1.6,.46,.47);
 F([[-.55,0],[.5,0],[-.35,.95]],'sharkA',.1,.5,-.05);F([[-.3,0],[.2,0],[-.25,.4]],'sharkA',-1.4,.28,-.05);F([[.3,0],[-.75,1.15],[-.35,0],[-.7,-.75]],'sharkA',-2.35,0,-.05);[-1,1].forEach(d=>{F([[-.3,0],[.45,0],[-.55,1.2]],'sharkA',.6,-.2,d*.45,d*1.95)});[-1,1].forEach(d=>mesh(ball(.07,6),'dark',g,1.5,.1,d*.32,false));return g};
[[-8,31.5,-30,15,4,.1,1.5],[24,23,-15,12,4,-.09,1.25],[2,8,16,17,4,.075,1.35],[-34,3,19,10,5,-.085,1.15]].forEach(([x,y,z,a,b,q,c])=>{const g=grp(scene,x,y,z);g.userData.dyn=1;sharkG(g,c);merge(g,false);schools.push({g,x,y,z,a,b,s:q,o:rnd()*6})});swim(3);
/* 全景用的前景剪影：像從礁石縫裡往外看 */
M.sil=new T.MeshBasicMaterial({color:'#0b2f52'});const frameG=grp(cam,0,0,-42);const fr=[-1,1].map(d=>{const g=grp(frameG,0,0,0);
 [[-.4,-10.6,4.2,3],[3.6,-11.6,3.6,2],[-1.6,-6.8,2,3.4],[1.6,-9.8,2,2.2]].forEach(([x,y,a,b])=>{const o=mesh(ball(1,18),'sil',g,-d*x,y,0,false);o.scale.set(a,b,1)});
 const br=(x,y,a,l,w,n)=>{const X=x+Math.sin(a)*l,Y=y+Math.cos(a)*l;limb(g,'sil',[-d*x,y,0],[-d*X,Y,0],w,w*.72,6).castShadow=false;mesh(ball(w*.74,7),'sil',g,-d*X,Y,0,false);if(n){br(X,Y,a-.42,l*.74,w*.7,n-1);br(X,Y,a+.38,l*.8,w*.7,n-1)}};
 br(.4,-8.4,.12,1.9,.3,3);br(3,-10,.35,1.5,.24,3);br(-.9,-4,.2,1.5,.24,2);
 merge(g,false);return g});
/* 小潛水艇：在海帶森林和城鎮之間來回（之後就是「捷徑」的樣子） */
const car=grp(scene,0,0,0),carC=new T.CatmullRomCurve3([[2,20.5,-6],[8,18.5,-3],[17,15.5,-1],[25,14.5,1]].map(p=>v3(...p)));car.userData.dyn=1;
{const b=mesh(ball(.95,18),'tile3',car,0,0,0,false);b.scale.set(1.5,1,1);mesh(cyl(.42,.5,.65,14),'tile1',car,.1,1.1,0,false);mesh(cyl(.52,.52,.1,14),'gold',car,.1,1.42,0,false);limb(car,'gold',[.35,1.4,0],[.35,2.05,0],.06,.06).castShadow=false;limb(car,'gold',[.35,2.02,0],[.65,2.02,0],.07,.07).castShadow=false;[-.55,.15,.85].forEach((x,i)=>{[-1,1].forEach(d=>{const r=i==1?.95:.86;const o=mesh(cyl(.21,.21,.1,14),'glow',car,x,.1,d*r,false);o.rotation.x=Math.PI/2;mesh(new T.TorusGeometry(.23,.06,6,16),'tile1',car,x,.1,d*(r+.03),false)})});[-1,1].forEach(d=>{mesh(box(.5,.08,.5),'tile1',car,-1.25,0,d*.45,false);mesh(box(.5,.45,.08),'tile1',car,-1.25,d*.45,0,false)});mesh(cyl(.09,.09,.4,8),'gold',car,-1.55,0,0,false).rotation.z=1.57}
groups.forEach(g=>merge(g));merge(car,false);
/* ---------- 後製 ---------- */
const quad=new T.PlaneGeometry(2,2),oc=new T.OrthographicCamera(-1,1,1,-1,0,1),U={},u=(k,v)=>U[k]={value:v};
u('px',new T.Vector2());u('asp',1);u('time',0);u('lift',0);['top','mid','bot','sunC'].forEach(k=>u(k,new T.Color()));u('sunP',new T.Vector2());u('cs',new T.Vector2(.5,.72));u('cloudC',new T.Color('#fff1df'));u('line',.62);u('lw',1);u('lc',new T.Color('#1d3560'));u('kuw',.8);u('fA',48);u('fog',.75);u('night',0);['tC','tN','dC','dN','tS'].forEach(k=>u(k,null));u('near',cam.near);u('far',cam.far);
const noise=`float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){return n(p)*.5+n(p*2.1+3.)*.27+n(p*4.3+7.)*.15+n(p*8.7)*.08;}`;
const vs='varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}';
const pass=fs=>{const s=new T.Scene(),m=new T.Mesh(quad,new T.ShaderMaterial({uniforms:U,vertexShader:vs,fragmentShader:noise+fs,depthTest:false,depthWrite:false}));m.frustumCulled=false;s.add(m);return s};
u('iV',new T.Matrix4());u('upV',new T.Vector3(0,1,0));u('hz',.8);u('wide',0);u('fx',1);u('ed',new T.Vector4(64,46,1.3,0));
/* 海水：上方是晃動的水面波光，往下越來越深 */
const sky=pass(`varying vec2 v;uniform vec3 top,mid,bot,sunC;uniform vec2 sunP;uniform float asp,time,night,hz;
void main(){float y=v.y;vec3 c=mix(bot,mid,smoothstep(.0,hz*.92,y));c=mix(c,mix(mid,top,.45),smoothstep(hz*.7,hz+.1,y));
float x=(v.x-.5)*asp,w=n(vec2(x*3.,y*2.4+time*.03))-.5;c*=1.+w*.14;
float g=length((v-sunP)*vec2(asp*.75,1.));c=mix(c,mix(top,sunC,.35),exp(-g*g*5.)*.55*(1.-night*.45));
float s=y-hz;if(s>0.){vec2 q=vec2(x/(s+.07),1.7/(s+.07));float a=n(q*vec2(1.1,1.)+vec2(time*.25,time*.5)),b=n(q*vec2(1.7,1.6)-vec2(time*.3,-time*.2)+9.);float r=pow(1.-min(1.,abs(a-b)*2.6),3.);float k=smoothstep(0.,.12,s);
c=mix(c,mix(mid,top,.35+.65*a),k*.6);c+=mix(top,sunC,.5)*r*k*(.22+.75*exp(-g*3.2))*(1.-night*.4);}
gl_FragColor=vec4(c,1.);}`);
const blit=pass(`varying vec2 v;uniform sampler2D tS;void main(){gl_FragColor=texture2D(tS,v);}`);
const comp=pass(`varying vec2 v;uniform sampler2D tC,tN,dC,dN,tS;uniform mat4 iV;uniform vec3 upV,top;uniform vec4 ed;uniform float wide,fx,time;uniform vec2 px,sunP;uniform vec3 lc,mid,bot,sunC;uniform float fA,asp,line,lw,kuw,fog,near,far,night;
float ld(sampler2D t,vec2 p){float z=texture2D(t,p).r*2.-1.;return 2.*near*far/(far+near-z*(far-near));}
vec3 K(vec2 p){vec3 best=vec3(0.);float mv=9.;for(int q=0;q<4;q++){vec2 s=vec2(q==0||q==2?-1.:1.,q<2?-1.:1.);vec3 m=vec3(0.),w=vec3(0.);for(int i=0;i<4;i++)for(int j=0;j<4;j++){vec3 c=texture2D(tC,p+s*vec2(float(i),float(j))*px*kuw).rgb;m+=c;w+=c*c;}m/=16.;w=abs(w/16.-m*m);float e=w.r+w.g+w.b;if(e<mv){mv=e;best=m;}}return best;}
float edge(vec2 p){vec2 o=px*lw;float c=ld(dN,p);if(ld(dC,p)<c-.6)return 0.;vec3 a=texture2D(tN,p+o*vec2(1,1)).rgb,b=texture2D(tN,p-o*vec2(1,1)).rgb,d=texture2D(tN,p+o*vec2(1,-1)).rgb,e=texture2D(tN,p+o*vec2(-1,1)).rgb;float N=length(a-b)+length(d-e);
float s=ld(dN,p+o*vec2(1,1))+ld(dN,p-o*vec2(1,1))+ld(dN,p+o*vec2(1,-1))+ld(dN,p+o*vec2(-1,1))-4.*c;return clamp(max(smoothstep(.5,.85,N)*.75,smoothstep(.35,.9,abs(s))),0.,1.);}
void main(){vec2 p=v;vec3 c=kuw>0.?K(p):texture2D(tC,p).rgb;float d=ld(dC,p);vec3 W=texture2D(tS,p).rgb;float solid=step(d,far*.97);vec2 A=vec2(asp,1.);
vec4 h4=iV*vec4(p*2.-1.,texture2D(dC,p).r*2.-1.,1.);vec3 w=solid>.5?clamp(h4.xyz/h4.w,vec3(-400.),vec3(400.)):vec3(0.);
float frame=step(30.,d)*step(d,60.)*wide;float body=solid*(1.-frame)*step(11.5,d);
float ln=line>0.?edge(p)*line:0.;
/* 海底光紋 */
if(fx>0.){vec3 nn=texture2D(tN,p).rgb*2.-1.;float up=smoothstep(.35,.9,dot(normalize(nn+1e-4),upV));vec2 q=w.xz*mix(.62,.34,wide)+w.y*.12;float a=n(q+vec2(time*.28,time*.12)),b=n(q*1.35-vec2(time*.2,time*.26)+5.);float ca=pow(1.-min(1.,abs(a-b)*3.4),4.);
c+=(c*.75+.1)*mix(sunC,vec3(.8,1.,1.),.4)*ca*up*body*mix(.14,.5,smoothstep(-6.,20.,w.y))*mix(1.,.8,wide)*(1.-smoothstep(fA,fA+30.,d));}
c=mix(c,mix(lc,c*lc,.35),ln*(1.-smoothstep(fA,fA+22.,d)*.9));
/* 越遠、越深，紅光越先被海水吃掉 */
float dp=1.-smoothstep(-12.,22.,w.y),fr=max(d-fA,0.),ab=clamp(fr*mix(.07,.02,wide)+dp*.35*wide+.12,0.,1.);c=mix(c,c*vec3(.42,.86,1.06)+W*.06,ab*body);
float gy=dot(c,vec3(.3,.55,.15));c=mix(c,max(vec3(0.),mix(vec3(gy),c,1.28)),body*(1.-ab));float f=1.-exp(-fr*fog);
float e=pow(pow(abs(w.x)/ed.x,ed.z*2.)+pow(abs(w.z+1.)/ed.y,ed.z*2.),.5/ed.z)+(n(w.xz*.07+3.)-.5)*.22;
float ef=max(smoothstep(.72,1.12,e),smoothstep(-6.,-17.,w.y)*.9);f=max(f,ef*mix(.6,1.,wide));
c=mix(c,W,clamp(f,0.,1.)*body);c=mix(c,W*.42+bot*.12,frame*.96);
/* 從水面照下來的光束 */
vec2 r=(p-vec2(sunP.x,1.35))*A;float an=atan(r.x,-r.y),be=n(vec2(an*9.+time*.05,time*.09))*.65+n(vec2(an*23.-time*.08,3.+time*.12))*.35;be=smoothstep(.5,.86,be)*smoothstep(1.75,.35,length(r));
c+=mix(top,sunC,.5)*be*mix(.16,.42,max(f,1.-solid))*(1.-night*.55)*(1.-frame*.8);
/* 漂浮的小微粒 */
if(fx>0.){vec2 g=(p*A+vec2(sin(time*.2)*.02,time*.012))*26.,ig=floor(g);float hh=h(ig);vec2 o=fract(g)-vec2(.2+.6*h(ig+7.),.2+.6*h(ig+13.));c+=vec3(.7,.95,1.)*smoothstep(.055,.0,length(o))*step(.72,hh)*(.2+.35*hh);}
vec2 vg=(p-.5)*vec2(1.,.9);c*=1.-dot(vg,vg)*.42;
gl_FragColor=vec4(c,1.);}`);
const mkRT=d=>{const t=new T.WebGLRenderTarget(4,4,{minFilter:T.LinearFilter,magFilter:T.LinearFilter,depthBuffer:!!d});if(d)t.depthTexture=new T.DepthTexture(4,4,T.UnsignedIntType);return t};
const r1=mkRT(1),r2=mkRT(1),rs=mkRT(),nm=new T.MeshNormalMaterial();U.tC.value=r1.texture;U.dC.value=r1.depthTexture;U.tN.value=r2.texture;U.dN.value=r2.depthTexture;U.tS.value=rs.texture;

/* ---------- 畫質：量測每格時間，跑不順就自動降解析度 ---------- */
let W=0,H=0,q=1,saver=false,slow=0;
const size=()=>{const b=cv.parentElement.getBoundingClientRect();W=b.width;H=b.height;if(!W||!H)return;
 let pr=Math.min(devicePixelRatio||1,saver?1:1.5)*q;pr=Math.min(pr,Math.sqrt(1.5e6/(W*H)));const w=Math.round(W*pr),h=Math.round(H*pr);
 R.setPixelRatio(1);R.setSize(w,h,false);r1.setSize(w,h);r2.setSize(w,h);rs.setSize(Math.ceil(w/2),Math.ceil(h/2));U.px.value.set(1/w,1/h);U.asp.value=W/H;cam.aspect=W/H;cam.updateProjectionMatrix();
 U.lw.value=1.1*pr*(H<520?.8:1);U.kuw.value=saver||q<.9?0:.72*pr;U.fx.value=q<.7?0:1;placeDice()};
const placeDice=()=>dice.forEach(({g},i)=>{const s=Math.min(1,cam.aspect*1.35);g.position.set((i-.5)*1.25*s,-1.75+(1-s)*.2,-10);g.scale.setScalar(s)});
/* iPhone 低耗電模式會把畫面鎖在每秒 30 格，那不是跑不動，所以慢於 24 格才降解析度 */
const watch=dt=>{if(document.hidden||dt>.3)return;slow=dt>1/24?slow+1:Math.max(0,slow-.5);if(slow>45&&q>.65){q=Math.max(.65,q*.82);slow=0;size()}};
/* 每一區的水色：[上,中,下,陽光,陽光強度,環境光,燈光]。越深越暗 */
const MOOD=[['#c4fbf0','#17a3bd','#0a5f90','#fff0c8',.95,'#c9f3ff','#ffe6a0'],['#cdf6d8','#2a94a0','#0c5068','#f6f4c4',.92,'#c4f0e0','#ffe6a0'],['#bfeaff','#2b80bf','#103c80','#ffeccf',.93,'#c9dcff','#ffdf85'],['#6f9fe8','#1f419a','#0a1444','#c3d2ff',.84,'#aebcff','#ffd873'],['#c4f8f4','#1f8cba','#0b3470','#fff0cc',.88,'#bfe8ff','#ffe6a0']];
const cur=MOOD[4].map(v=>typeof v=='string'?new T.Color(v):v);let moodTo=4;
const light=k=>{MOOD[moodTo].forEach((v,i)=>{if(typeof v=='string')cur[i].lerp(new T.Color(v),k);else cur[i]+=(v-cur[i])*k});U.top.value.copy(cur[0]);U.mid.value.copy(cur[1]);U.bot.value.copy(cur[2]);U.sunC.value.copy(cur[3]);sun.color.copy(cur[3]);sun.intensity=cur[4];hemi.color.copy(cur[5]);hemi.groundColor.set('#6f8fc0');hemi.intensity=.46;M.glow.color.copy(cur[6]);U.night.value+=((moodTo==3?.8:0)-U.night.value)*k;U.sunP.value.set(.6,1.04)};
/* ---------- 鏡頭 ---------- */
const END=cells[89],yaws=cells.map(()=>.1);
const K={yaw:.08,pitch:.36,d:170,x:0,y:8,z:0},G={...K};let over=true,off=0,offP=0,follow=-1,snap=true,wide=0,zoom=1,duskTo=0;
const near=(a,b)=>{let d=(b-a)%PI2;if(d>Math.PI)d-=PI2;if(d<-Math.PI)d+=PI2;return d};
const aim=()=>{const as=cam.aspect;if(over||follow<0){moodTo=4;Object.assign(G,{yaw:.08,pitch:.36,d:Math.max(150,205/Math.max(.45,as)),x:0,y:as<1?6:8,z:-1})}
 else{const q=pawns[follow],p=q.g.position,z=zone[q.cell||0];moodTo=z;Object.assign(G,{yaw:.1,pitch:z==2?.38:z==1?.27:.25,d:Math.max(z==2?26:24,19/Math.max(.4,as)),x:p.x,y:p.y+(as<1?1.4:2),z:p.z});
  if(wide){const e=cells[wide],D=Math.hypot(e[0]-p.x,e[1]-p.y,e[2]-p.z);Object.assign(G,{d:Math.max(G.d*1.1,(D*1.8+13)/Math.min(1,as)),x:(p.x+e[0])/2,pitch:.62,y:(p.y+e[1])/2+1,z:(p.z+e[2])/2})}}G.d*=zoom};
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
const spot=(i,c,n=1,k=0)=>{const[x,y,z]=cells[c],a=k/n*PI2+.6,r=n>1?(c==Rules.LAST?.45:.42):0;if(c==0&&n>1)return v3(x-.3+k*.98,y+.28,z+.1-k*.66); // 起點一字排開
 return v3(x+Math.cos(a)*r,y+(c==Rules.LAST?.35:.28),z+Math.sin(a)*r)};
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
api.targets=list=>rings.forEach((o,i)=>{const c=list[i];o.visible=c!==undefined;if(o.visible){const[x,y,z]=cells[c];o.position.set(x,y+.4,z)}});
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
 aim();const jump=snap,k=snap?1:1-Math.exp(-dt*(over?2.4:4)*Math.min(3,api.speed));snap=false;K.yaw+=near(K.yaw,G.yaw)*k;['pitch','d','x','y','z'].forEach(a=>K[a]+=(G[a]-K[a])*k);light(jump?1:1-Math.exp(-dt*1.6))};
const draw=()=>{const y=K.yaw+off,p=cl(K.pitch+offP,.03,1.2);cam.position.set(K.x+Math.sin(y)*Math.cos(p)*K.d,K.y+Math.sin(p)*K.d,K.z+Math.cos(y)*Math.cos(p)*K.d);if(K.d<60){const gy=ground(cam.position.x,cam.position.z)+1.5;if(cam.position.y<gy)cam.position.y=gy}cam.lookAt(K.x,K.y,K.z);
 const w=ss(95,140,K.d); // 0 近看、1 全景，中間平順過渡
 if(!calm){swim(clock);bubble(clock);if(!tw.size)bell.rotation.z=Math.sin(clock*.6)*.03}
 const ct=calm?.5:.5-.5*Math.cos(clock*.22),tg=carC.getTangent(ct);car.position.copy(carC.getPoint(ct));car.position.y+=calm?0:Math.sin(clock*1.3)*.15;car.rotation.y=Math.atan2(-tg.z,tg.x)+(Math.sin(clock*.22)<0&&!calm?Math.PI:0);
 rings.forEach((o,i)=>{const s=calm?1:1+Math.sin(clock*5+i)*.09;o.scale.set(s,s,1)});
 frameG.visible=w>.6;if(w>.6){const hw=11.25*cam.aspect,k=cl(cam.aspect/1.5,.42,1);fr.forEach((g,i)=>{g.scale.setScalar(k);g.position.set((i?1:-1)*(hw+.3),-11.2*(1-k),0)})}
 cam.updateMatrixWorld();U.iV.value.multiplyMatrices(cam.matrixWorld,new T.Matrix4().copy(cam.projectionMatrix).invert());U.upV.value.set(0,1,0).transformDirection(cam.matrixWorldInverse.copy(cam.matrixWorld).invert());
 U.wide.value=w;U.hz.value=.8;U.fog.value=.075+(.011-.075)*w;U.time.value=calm?3:clock;U.line.value=.55-.29*w;U.fA.value=K.d+2.5+1.5*w;
 R.setRenderTarget(rs);R.render(sky,oc);R.setRenderTarget(r1);R.clear();R.render(blit,oc);R.render(scene,cam);
 const vis=soft.map(c=>c.visible);soft.forEach(c=>c.visible=false);const sk=smoke.visible;smoke.visible=false;const cf=conf[0].visible;if(cf)conf.forEach(o=>o.visible=false);scene.overrideMaterial=nm;R.setRenderTarget(r2);R.clear();R.render(scene,cam);scene.overrideMaterial=null;smoke.visible=sk;if(cf)conf.forEach(o=>o.visible=true);soft.forEach((c,i)=>c.visible=vis[i]);
 R.setRenderTarget(null);R.render(comp,oc)};
let dead=false;let prev=0;const loop=t=>{if(dead)return;requestAnimationFrame(loop);if(held){last=t;prev=0;return}if(paused){runTweens(Math.min(.1,(t-last)/1000));last=t;prev=0;return}const dt=(t-last)/1000,moving=tw.size||ptr.size||confT>=0||Math.abs(G.x-K.x)+Math.abs(G.y-K.y)+Math.abs(G.d-K.d)>.05;
 if(!moving&&dt<.03)return;                    // 沒有動作時降到約 30 fps，省電也不發燙
 last=t;if(W&&H){step(Math.min(.1,dt));draw();if(moving&&prev)watch(dt)}prev=moving};
const ro=new ResizeObserver(size);ro.observe(cv.parentElement);size();light(1);R.shadowMap.needsUpdate=true;requestAnimationFrame(loop);
api.stats=()=>{R.info.autoReset=false;R.info.reset();draw();const r={...R.info.render,w:cv.width,h:cv.height,q};R.info.autoReset=true;return r};
api.pose=()=>{snap=true;step(0);draw()};
api.destroy=()=>{dead=true;ro.disconnect();scene.traverse(o=>o.geometry&&o.geometry.dispose());[r1,r2,rs].forEach(t=>t.dispose());R.dispose();R.forceContextLoss()};
return api;
};
