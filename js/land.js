/* 陸地大地圖「大地高塔」：草地 → 冰原 → 城鎮 → 高塔內部。介面和 scene.js 相同，由 main.js 依選擇的地圖載入。 */
window.createLand=function(cv){
const T=THREE,PI2=Math.PI*2;
const pal={grass:'#8cc152',rock:'#a9785c',wall:'#f4e3c3',stone:'#cdb8a4',roof:'#d8553f',roof2:'#3f7f9a',wood:'#94603b',gold:'#f3b63a',path:'#fff0c9',event:'#f08a5d',leaf:'#5fa04a',leaf2:'#e79a3c',cloud:'#fff1df',dark:'#4a3036',skin:'#ffdcb8',p1:'#d94b45',p2:'#2f86a6',p3:'#e2a12b',p4:'#7a57a8',cheek:'#f58f7f'};
/* 黃昏與入夜的天空：[上, 中, 下] */
const DAY=['#5f8fb8','#ffc98a','#ffe9bd'],NIGHT=['#1d2856','#7a5a92','#e58f7c'];

const R=new T.WebGLRenderer({canvas:cv,antialias:false,powerPreference:'low-power'});
R.autoClear=false;R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap;R.shadowMap.autoUpdate=false; // 陰影只算一次
const scene=new T.Scene(),cam=new T.PerspectiveCamera(30,1,5,460);scene.add(cam);
const sun=new T.DirectionalLight(0xffffff,1),hemi=new T.HemisphereLight(0xffffff,0xffffff,.4);
sun.castShadow=true;sun.shadow.mapSize.set(3072,3072);sun.shadow.bias=-.0015;sun.shadow.normalBias=.05;
Object.assign(sun.shadow.camera,{left:-64,right:64,top:56,bottom:-52,near:1,far:240});sun.target.position.set(0,8,-2);sun.position.set(58,86,72);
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
Object.assign(M,Object.fromEntries(Object.entries({snow:'#e8f0f8',ice:'#a9d8ea',pine:'#3f7f6a',brick:'#c9785a',cobble:'#d9c3a0',plaster:'#fbe9cf',plum:'#8a5a86',wheat:'#f0c95c',water:'#5fb3cf',far1:'#b9b6cf',far2:'#cfc6d4',hall:'#f0d6a8',hall2:'#e8bf98',hall3:'#bfd2c4',hall4:'#b3a8dc',rug:'#c4554a'}).map(([k,c])=>[k,new T.MeshToonMaterial({color:c,gradientMap:rampT})])));
const v3=(x,y,z)=>new T.Vector3(x,y,z),cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),ss=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)};

/* ---------- 路線：控制點 [x, 高, z]，再等距取格 ---------- */
const ZN=['草地','冰原','城鎮','高塔'],COUNT=[24,22,24,20];
const LINE=[
 [[-46,.6,27],[-39,.6,33],[-30,.9,31],[-25,1.2,23],[-16,1.5,20],[-9,1.9,26],[-2,2.3,33],[8,2.8,32],[14,3.6,26]],
 [[17.5,4.4,23],[24,5.2,25],[33,5.8,24],[41,6.4,18],[42,7.1,10],[35,7.8,6],[27,8.6,9],[19,9.6,8]],
 [[16.6,10,6.9],[7,11.2,6.6],[-3,11.8,9],[-12,12.2,7],[-15,12.6,0],[-23,13,-2],[-31,13.6,-5],[-29,14.4,-13],[-19,15,-13],[-10,15.6,-9],[-2,16.4,-9],[3,16.9,-10.5],[7.2,17.1,-13.6]]];
const cells=[],zone=[],roads=[];
const all=new T.CatmullRomCurve3(LINE.flat().map(p=>v3(...p)),false,'centripetal');all.arcLengthDivisions=1200;
LINE.forEach((pts,z)=>{const c=new T.CatmullRomCurve3(pts.map(p=>v3(...p)),false,'centripetal');c.arcLengthDivisions=500;c.getSpacedPoints(COUNT[z]-1).forEach(p=>{cells.push([p.x,p.y,p.z]);zone.push(z)})});
const PATH=all.getSpacedPoints(260);

/* ---------- 地形：高度由附近的路決定，離路越遠起伏越大，所以路一定貼著地面 ---------- */
const TX=14,TZ=-19,TY=17.2;                       // 高塔位置
const hash=(x,z)=>{const s=Math.sin(x*127.1+z*311.7)*43758.5453;return s-Math.floor(s)},vn=(x,z)=>{const i=Math.floor(x),j=Math.floor(z),f=ss(0,1,x-i),g=ss(0,1,z-j);return(hash(i,j)*(1-f)+hash(i+1,j)*f)*(1-g)+(hash(i,j+1)*(1-f)+hash(i+1,j+1)*f)*g};
const hillN=(x,z)=>vn(x*.13+5,z*.13)*.65+vn(x*.31,z*.31+9)*.35;
const FLAT=[[-22,29,5,.9],[34,15.2,5.6,6.3],[-21.5,-7.5,4.4,13.9],[5,13.5,4,11]]; // 平整處 [x,z,半徑,高]：麥田、冰湖、廣場、教堂前
const LAKE=FLAT[1];
const info=(x,z)=>{let w=0,h=0,d=1e9,zi=0;const wz=[0,0,0];PATH.forEach((p,i)=>{const q=(p.x-x)**2+(p.z-z)**2,k=1/(q*q+1.2);w+=k;h+=p.y*k;const n=x+z*0;void n;if(q<d){d=q;zi=i}
   wz[p.y<4?0:p.y<10?1:2]+=1/(q+6)});const s=wz[0]+wz[1]+wz[2];return{h:h/w,d:Math.sqrt(d),wz:wz.map(a=>a/s),near:zi}};
const height=(x,z,I=info(x,z))=>{const far=ss(2.2,9,I.d);let h=I.h+(hillN(x,z)-.42)*far*(2.6+I.wz[1]*2.4);
 const t=Math.hypot((x-TX)/1.5,z-TZ);h+=(TY-h)*(1-ss(7.5,13,t));
 /* 後方的雪峰、外圍下降成懸崖 */
 const back=ss(-17,-34,z)*(1-ss(-8,6,x)*(1-ss(24,34,x)));h+=back*(9+hillN(x*1.4,z*1.4)*20);
 FLAT.forEach(([a,b,r,y])=>{const q=Math.hypot(x-a,z-b);h+=(y-h)*(1-ss(r,r+3.2,q))});
 const o=Math.max(Math.abs(x+1)/56,Math.abs(z-1)/43),e=Math.pow(Math.pow(Math.abs(x+1)/58,3.2)+Math.pow(Math.abs(z-1)/43,3.2),1/3.2)+(vn(x*.16,z*.16+30)-.5)*.1;void o;
 return h-ss(.88,1.0,e)*4-ss(.95,1.1,e)*26};
const groups=[0,1,2,3].map(()=>grp(scene,0,0,0)),ground=(x,z)=>height(x,z);

/* 地面：頂點上色，草地、雪地、石板自然漸變 */
{const NX=132,NZ=100,x0=-66,z0=-47,sx=130/NX,sz=96/NZ,pos=[],col=[],C=k=>new T.Color(k),g0=C('#88b957'),g1=C('#73a84f'),sn=C('#dde8f3'),s2=C('#c2d9ea'),t0=C('#b9bf62'),t1=C('#d6b066'),ro=C('#a9785c'),r2=C('#8a6a70'),co=C('#dcc6a2');
 const H=[];for(let j=0;j<=NZ;j++)for(let i=0;i<=NX;i++){const x=x0+i*sx,z=z0+j*sz,I=info(x,z);H.push([x,height(x,z,I),z,I])}
 const at=(i,j)=>H[cl(j,0,NZ)*(NX+1)+cl(i,0,NX)];
 for(let j=0;j<=NZ;j++)for(let i=0;i<=NX;i++){const[x,y,z,I]=at(i,j),sl=Math.hypot((at(i+1,j)[1]-at(i-1,j)[1])/(2*sx),(at(i,j+1)[1]-at(i,j-1)[1])/(2*sz)),n=vn(x*.35,z*.35);
  const m=I.wz.map(a=>Math.pow(a,3.2)),s=m[0]+m[1]+m[2],c=g0.clone().lerp(g1,ss(.45,.6,n)).multiplyScalar(m[0]/s),b=sn.clone().lerp(s2,ss(.5,.62,n)*.7).multiplyScalar(m[1]/s),t=t0.clone().lerp(t1,ss(.45,.6,n)).multiplyScalar(m[2]/s);c.add(b).add(t);
  c.lerp(sn,ss(18.5,21,y+n*2));if(m[2]/s>.5)c.lerp(co,(1-ss(1.8,4,I.d))*.6);c.lerp(co,(1-ss(3.4,5,Math.hypot(x+21.5,z+7.5)))*.9);
  const wheat=(1-ss(4.4,5,Math.hypot(x+22,z-29)))*.95;c.lerp(C('#e9c763'),wheat);c.lerp(y>21?r2:ro,ss(1.25,1.9,sl)*(y>21?.55:.95));pos.push(x,y,z);col.push(c.r,c.g,c.b)}
 const mat=new T.MeshToonMaterial({color:'#fff',vertexColors:true,gradientMap:rampT});
 /* 切成小塊，鏡頭外的不畫 */
 for(let bj=0;bj<5;bj++)for(let bi=0;bi<6;bi++){const ix=[],i0=bi*22,j0=bj*20;for(let j=j0;j<j0+20;j++)for(let i=i0;i<i0+22;i++){const a=j*(NX+1)+i,b=a+1,c=a+NX+1,d=c+1;if(Math.max(pos[a*3+1],pos[d*3+1])<-9.5)continue;ix.push(a,c,b,b,c,d)}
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
const used=[];const clear=(x,z,r)=>info(x,z).d>r&&used.every(([a,b,q])=>Math.hypot(a-x,b-z)>q+r*.5)&&Math.hypot((x-TX)/1.5,z-TZ)>8.5&&!(Math.abs(x-TX)<11&&z>TZ&&z<-2),keep=(x,z,r)=>used.push([x,z,r]),open=(x,z,n)=>{for(let k=1;k<=n;k+=1.2)if(info(x,z-k).d<1.7)return false;return true}; // open：不擋住後方的路
/* 草地：風車、農舍、麥田、小溪、羊 */
const windmill=(x,z,s)=>{keep(x,z,3*s);const g=at(0,x,z,s,.28);mesh(cyl(.78,1.15,2.7,10),'wall',g,0,1.35);mesh(cyl(1.18,1.25,.9,10),'stone',g,0,0);mesh(cone(1.05,1.05,10),'roof',g,0,3.2);mesh(box(.5,.85,.15),'wood',g,0,.8,1.06);mesh(box(.34,.4,.12),'glow',g,0,1.85,.9,false);
 const w=grp(g,0,2.6,1.08);mesh(cyl(.17,.17,.45,10),'wood',w).rotation.x=Math.PI/2;for(let i=0;i<4;i++){const b=grp(w,0,0,.12);b.rotation.z=i*Math.PI/2;mesh(box(.1,1.95,.08),'wood',b,0,1);mesh(box(.52,1.4,.05),i%2?'roof':'wall',b,.28,1.2)}w.userData.dyn=1;spin.push([w,-.55*(s>2?.7:1)])};
windmill(-34,22,2.7);windmill(-46,17,1.7);windmill(4.5,20.5,1.6);
const house=(zi,x,z,s,ry,wall,roof,h=1.5,w=1.7)=>{keep(x,z,1.5*s);const g=at(zi,x,z,s,ry,-.15);mesh(box(w,h+.3,1.5),wall,g,0,h/2);mesh(box(w+.12,.3,1.62),'stone',g,0,.1);
 const sh=new T.Shape([[-1.02,0],[1.02,0],[0,1.15]].map(p=>new T.Vector2(...p))),r=mesh(new T.ExtrudeGeometry(sh,{depth:w+.36,bevelEnabled:false}),roof,g,-(w+.36)/2,h+.1,0);r.rotation.y=Math.PI/2;
 mesh(box(.42,.75,.1),'wood',g,-w*.22,.5,.76);[[w*.22,.62]].concat(h>1.8?[[-w*.22,h-.42],[w*.22,h-.42]]:[]).forEach(([a,b])=>{mesh(box(.36,.4,.1),'glow',g,a,b,.76,false);mesh(box(.46,.08,.14),'wood',g,a,b-.24,.77)});
 mesh(box(.12,h,.06),'wood',g,-w/2+.08,h/2+.1,.76);mesh(box(.12,h,.06),'wood',g,w/2-.08,h/2+.1,.76);mesh(box(.28,.8,.28),'stone',g,w*.26,h+.95,-.3);return g};
house(0,-17,28,1.5,.5,'wall','roof2');house(0,-14.5,31.5,1.2,.1,'wall','roof');house(0,-41,26,1.4,-.3,'plaster','roof');
for(let i=0;i<46;i++){const a=rnd()*PI2,r=Math.sqrt(rnd())*4.4,x=-22+Math.cos(a)*r,z=29+Math.sin(a)*r;if(info(x,z).d<1.6)continue;const g=at(0,x,z,1);for(let k=0;k<3;k++)mesh(cone(.13,.95,5),'wheat',g,rr(-.25,.25),.45,rr(-.25,.25),false)}keep(-22,29,5);
const sheep=(x,z,ry)=>{if(info(x,z).d<1.3)return;const g=at(0,x,z,1.15,ry);const b=mesh(ball(.42,12),'path',g,0,.55);b.scale.z=1.25;[[0,.85,.1],[.2,.78,-.2],[-.2,.78,-.15]].forEach(p=>mesh(ball(.24,9),'path',g,...p));mesh(ball(.21,10),'dark',g,0,.68,.6);[-1,1].forEach(s=>[-.25,.25].forEach(q=>mesh(cyl(.05,.05,.35,5),'dark',g,s*.2,.17,q)))};
[[-33,28,.5],[-31.5,26.5,2],[-35,29,3],[-4,24,1],[-3,22.5,-.6],[2,28,.3],[-40,36.5,1.2]].forEach(p=>sheep(...p));
/* 冰湖、融冰瀑布、流過草地的小溪 */
mesh(cyl(5.9,5.9,.12,40),'ice',groups[1],LAKE[0],LAKE[3]+.07,LAKE[1]);keep(34,15.2,5.5);
[[32,14,.9],[36.4,16.8,.7],[34.8,12.2,.5]].forEach(([x,z,r])=>mesh(cyl(r,r*.9,.22,7),'snow',groups[1],x,LAKE[3]+.17,z));
{const S=[[-2,12.5],[-5,17],[-11,14],[-19,15],[-27,16.5],[-38,12],[-50,10]],c=new T.CatmullRomCurve3(S.map(([x,z])=>v3(x,0,z))),n=90,V=[],I=[];const P=c.getSpacedPoints(n);let lowY=99;P.forEach((p,i)=>{const a=P[Math.max(0,i-1)],b=P[Math.min(n,i+1)],d=v3(b.x-a.x,0,b.z-a.z).normalize();lowY=Math.min(lowY,ground(p.x,p.z)+.16);[-1.1,0,1.1].forEach(s=>{const x=p.x-d.z*s,z=p.z+d.x*s;V.push(x,ground(x,z)+.17,z)});if(i<n)for(let k=0;k<2;k++){const q=i*3+k;I.push(q,q+3,q+1,q+1,q+3,q+4,q,q+1,q+3,q+1,q+4,q+3)}});P.forEach(p=>keep(p.x,p.z,1));
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(V,3));g.setIndex(I);g.computeVertexNormals();const N=g.attributes.normal;for(let i=0;i<N.count;i++)N.setXYZ(i,0,1,0);const o=new T.Mesh(g,M.water);o.receiveShadow=true;groups[0].add(o)}
/* 冰原：雪松、冰晶、雪屋、雪人、冰拱門 */
const pine=(z,x,q,s,sn=1)=>{const g=at(z,x,q,s,x);mesh(cyl(.13,.18,.6,7),'wood',g,0,.2);[[.85,1.1,.95],[.66,1,1.6],[.44,.9,2.2]].forEach(([r,h,y])=>{mesh(cone(r,h,9),'pine',g,0,y);if(sn)mesh(cone(r*.62,h*.55,9),'snow',g,0,y+h*.27)})};
const crystal=(x,q,s)=>{const g=at(1,x,q,s,x);[[0,0,2.4,.34,0],[.5,.1,1.5,.25,-.35],[-.45,.15,1.7,.25,.32],[.1,-.4,1.2,.2,.1]].forEach(([a,b,h,r,t])=>{const o=mesh(cyl(r*.75,r,h,6),'ice',g,a,h/2-.1,b);o.rotation.z=t;const c=mesh(cone(r*.75,r*1.6,6),'snow',o,0,h/2+r*.8,0);void c})};
[[30,29.5,1.5],[46.5,13,1.7],[24,16.5,1.3],[38.5,24.5,1.1],[22,3,1.4],[31,1.5,1.6],[44,22,1.2]].forEach(p=>{keep(p[0],p[1],1.3);crystal(...p)});
{keep(27.5,19.5,2.4);const g=at(1,27.5,19.5,1.5,.6,-.1);mesh(new T.SphereGeometry(1.2,18,9,0,7,0,1.57),'snow',g);const d=mesh(cyl(.55,.55,1,14,1),'snow',g,0,.25,1.15);d.rotation.x=Math.PI/2;const e=mesh(cyl(.38,.38,1.04,14),'dark',g,0,.22,1.16);e.rotation.x=Math.PI/2;[.35,.72].forEach(y=>{const o=mesh(new T.TorusGeometry(Math.sqrt(1.44-y*y)+.01,.025,4,26),'ice',g,0,y);o.rotation.x=Math.PI/2})}
{keep(37.5,29,1);const g=at(1,37.5,28.5,1.35,-.2);mesh(ball(.55),'snow',g,0,.45);mesh(ball(.4),'snow',g,0,1.15);mesh(ball(.29),'snow',g,0,1.68);mesh(cone(.06,.3,7),'event',g,0,1.68,.36).rotation.x=Math.PI/2;[-1,1].forEach(s=>{mesh(ball(.04,6),'dark',g,s*.1,1.76,.26);mesh(cyl(.03,.03,.8,5),'wood',g,s*.6,1.3,0).rotation.z=-s*1})
 mesh(new T.TorusGeometry(.27,.08,7,16),'roof',g,0,1.42).rotation.x=Math.PI/2;mesh(cyl(.2,.2,.3,12),'p4',g,0,2.02);mesh(cyl(.33,.33,.05,14),'p4',g,0,1.9)}
{const c=cells[24+13],n=cells[24+14],a=Math.atan2(n[0]-c[0],n[2]-c[2]),g=grp(groups[1],c[0],c[1]-.3,c[2]);g.rotation.y=a;const o=mesh(new T.TorusGeometry(2.3,.5,7,16,Math.PI),'ice',g,0,.3);o.scale.y=1.35;[-1,1].forEach(s=>mesh(ball(.8,10),'snow',g,s*2.3,.2));mesh(ball(.62,10),'snow',g,0,3.55);keep(c[0],c[2],2.6)}
/* 纜車：由冰原底部通到城鎮（之後就是「捷徑」的樣子） */
{const A=v3(22.5,0,22.6),B=v3(24.6,0,12.4);[A,B].forEach(p=>{p.y=ground(p.x,p.z);keep(p.x,p.z,1.6);const g=grp(groups[1],p.x,p.y,p.z);g.rotation.y=Math.atan2(B.x-A.x,B.z-A.z);mesh(box(1.7,.3,1.7),'stone',g,0,.1);[-1,1].forEach(s=>mesh(box(.22,3.6,.22),'wood',g,s*.65,1.8));mesh(box(1.9,.28,.5),'wood',g,0,3.6);mesh(cone(1.35,.8,4),'roof',g,0,4.1).rotation.y=Math.PI/4});
 const a=A.clone().setY(A.y+3.4),b=B.clone().setY(B.y+3.4),c=[];for(let i=0;i<=12;i++)c.push(a.clone().lerp(b,i/12).add(v3(0,-Math.sin(i/12*Math.PI)*.7,0)));const k=new T.CatmullRomCurve3(c);mesh(new T.TubeGeometry(k,24,.04,5),'dark',groups[1]);
 var car=grp(scene,0,0,0),carC=k;car.userData.dyn=1;mesh(cyl(.03,.03,.9,5),'dark',car,0,-.45);mesh(box(1.1,.75,.8),'roof',car,0,-1.3);mesh(box(1.14,.3,.84),'glow',car,0,-1.18,0,false);mesh(box(1.25,.12,.95),'gold',car,0,-.88)}
/* 城鎮：層層房屋、鐘形噴泉廣場、市集、拱門、路燈 */
const WALLS=['plaster','wall','plaster','brick'],ROOF=['roof','roof2','p3','plum','roof'];
{const x=-21.5,z=-7.5,g=at(2,x,z,1.25);keep(x,z,5);mesh(cyl(1.7,1.85,.5,22),'stone',g,0,.2);mesh(cyl(1.45,1.45,.1,22),'water',g,0,.45);mesh(cyl(.25,.4,1.5,12),'stone',g,0,.9);mesh(cyl(.8,.35,.3,16),'stone',g,0,1.6);mesh(cyl(.68,.68,.06,16),'water',g,0,1.76);mesh(ball(.28),'gold',g,0,2)}
const stall=(x,z,ry,m)=>{if(info(x,z).d<1.5)return;keep(x,z,1.4);const g=at(2,x,z,1.25,ry);mesh(box(1.7,.7,.7),'wood',g,0,.3,.2);[-.82,.82].forEach(a=>[-.45,.6].forEach(b=>mesh(cyl(.05,.05,1.9,6),'wood',g,a,.95,b)));for(let i=0;i<6;i++){const o=mesh(box(.33,.07,1.5),i%2?'path':m,g,-.825+i*.33,1.95,.12);o.rotation.x=.28}for(let i=0;i<7;i++)mesh(ball(.13,8),['p1','leaf','p3'][i%3],g,-.6+i*.2,.77,.2+(i%2)*.18)};
stall(-25,-6,.7,'roof');stall(-18.2,-5.4,-.3,'roof2');stall(-18.5,-10.2,.1,'p3');
{let k=0;const put=(x,z,s,ry)=>{if(clear(x,z,1.35+s*.8)&&open(x,z,6.5)){const h=[1.5,2.3,1.9][k%3];house(2,x,z,s,ry,WALLS[k%4],ROOF[k%5],h,[1.7,1.5,2][k%3]);k++}};
 PATH.forEach((p,i)=>{if(p.y<11||p.y>16.6||i%5)return;const a=PATH[i-2],d=v3(p.x-a.x,0,p.z-a.z).normalize();[1,-1].forEach(s=>{for(const o of[3.6,7.4,11])put(p.x-d.z*s*o,p.z+d.x*s*o,1.25+rnd()*.35,.28+rr(-.25,.25))})})}
const lamp=(z,x,q)=>{const g=at(z,x,q);mesh(cyl(.06,.09,2.1,7),'dark',g,0,1.05);mesh(ball(.22,10),'glow',g,0,2.2,0,false);mesh(cone(.3,.25,8),'dark',g,0,2.45)};
for(let i=48;i<69;i+=3){const c=cells[i],n=cells[i+1],d=v3(n[0]-c[0],0,n[2]-c[2]).normalize();lamp(2,c[0]+d.z*1.35,c[2]-d.x*1.35)}
const arch=(c,n,m)=>{const g=grp(groups[2],c[0],c[1]-.2,c[2]);g.rotation.y=Math.atan2(n[0]-c[0],n[2]-c[2]);[-1,1].forEach(s=>{mesh(cyl(.6,.7,4,12),'wall',g,s*1.95,1.9);mesh(cyl(.75,.65,.3,12),'stone',g,s*1.95,3.9);mesh(cone(.8,1.5,12),m,g,s*1.95,4.8)});mesh(box(3.4,.9,.6),'wall',g,0,3.3);mesh(box(3.6,.22,.75),'stone',g,0,3.8)};
arch(cells[46],cells[47],'roof2');

/* ---------- 高塔：正面打開的娃娃屋剖面，五層，每層一個房間 ---------- */
const FH=4.6,TW=grp(groups[3],TX,TY,TZ),D=3.4,HW=7.2;
{const FL=['hall','hall2','hall3','hall4'];
 mesh(box(17.6,3,9.4),'stone',TW,0,-1.5);mesh(box(16.4,.5,8.6),'stone',TW,0,-.05);
 for(let f=0;f<4;f++){const y=f*FH,dir=f%2?-1:1;
  mesh(box(HW*2+.6,FH,.5),FL[f],TW,0,y+FH/2,-D-.2);[-1,1].forEach(s=>{mesh(box(.6,FH,D*2+.2),'wall',TW,s*(HW+.3),y+FH/2,0)});
  /* 上層地板：樓梯上方留洞 */
  const Y=y+FH,sx=dir*4.1;mesh(box(HW*2,.32,3.5),'wood',TW,0,Y-.16,D-1.85);mesh(box(HW*2+1.3,.42,.35),'stone',TW,0,Y-.16,D+.05);
  const a=dir>0?-HW:sx+1.9,b=dir>0?sx-1.9:HW;mesh(box(b-a,.32,3.3),'wood',TW,(a+b)/2,Y-.16,-1.75);const c0=dir>0?sx+1.9:-HW,c1=dir>0?HW:sx-1.9;if(c1-c0>.2)mesh(box(c1-c0,.32,3.3),'wood',TW,(c0+c1)/2,Y-.16,-1.75);
  for(let i=0;i<11;i++)mesh(box(.42,.2+i*.02,1.35),i%2?'path':'stone',TW,sx+dir*(-1.95+i*.39),y+.3+i*(FH-.4)/10,-1.9);
  /* 拱窗、壁燈、旗幟 */
  [-5.6,-2.3,.9].forEach((x,k)=>{const X=x*dir;mesh(box(.9,1.5,.12),'glow',TW,X,y+2.5,-D+.08,false);const q=mesh(cyl(.45,.45,.12,16),'glow',TW,X,y+3.25,-D+.08,false);q.rotation.x=Math.PI/2;mesh(box(1.15,.14,.25),'stone',TW,X,y+1.7,-D+.12);mesh(box(.07,1.9,.16),'wood',TW,X,y+2.6,-D+.12)})}
 const R0=(f,x,z=-2)=>grp(TW,x,f*FH+.02,z);
 /* 一樓：圖書大廳 */
 [[-6.2,0],[-4,1],[-.8,2]].forEach(([x])=>{const g=R0(0,x,-2.75);mesh(box(1.5,1.55,.5),'wood',g,0,.8);for(let r=0;r<2;r++)for(let i=0;i<7;i++)mesh(box(.15,.45+rnd()*.14,.35),['p1','p2','p3','plum','leaf'][Math.floor(rnd()*5)],g,-.55+i*.185,.45+r*.7,.14)});mesh(box(9,.05,1.7),'rug',TW,-1.5,.2,1.2);
 /* 二樓：鍊金廚房 */
 {let g=R0(1,4.6,-1.7);mesh(ball(.85,18),'dark',g,0,.85);mesh(cyl(.72,.72,.1,18),'leaf',g,0,1.45);mesh(new T.TorusGeometry(.74,.1,8,20),'dark',g,0,1.48).rotation.x=Math.PI/2;[[.2,1.75,.1],[-.25,1.95,.15],[.05,2.3,.12]].forEach(([x,y,r])=>mesh(ball(r*1.3,8),'leaf',g,x,y,0,false));g=R0(1,.9,-2.4);mesh(box(2.4,.12,.9),'wood',g,0,.95);[-1,1].forEach(s=>mesh(box(.14,.95,.7),'wood',g,s,.47));[['p1',-.8],['p2',-.3],['p3',.25],['plum',.8]].forEach(([m,x])=>{mesh(ball(.2,10),m,g,x,1.2);mesh(cyl(.07,.07,.3,8),'path',g,x,1.45)})}
 /* 三樓：齒輪工坊 */
 gear(TW,-5.4,2*FH+1.7,-2.9,1.35,.5);gear(TW,-3.1,2*FH+2.6,-2.9,1,-.68,'wood');gear(TW,-.6,2*FH+1.5,-2.9,1.15,.58,'event');{const g=R0(2,-6.1,-1.2);mesh(box(1.1,.9,1),'wood',g,0,.45);mesh(box(.8,.7,.8),'wood',g,0,1.2,-.1)}
 /* 四樓：觀星室 */
 {const g=R0(3,4.4,-1.6);mesh(cyl(.08,.5,1.3,3),'wood',g,0,.65);const t=mesh(cyl(.3,.42,2.3,16),'gold',g,0,1.8);t.rotation.z=.75;t.rotation.y=.4;const o=R0(3,.8,-2);mesh(cyl(.3,.45,.8,12),'stone',o,0,.4);mesh(ball(.5,14),'p2',o,0,1.45);const a=mesh(new T.TorusGeometry(.8,.05,6,26),'gold',o,0,1.45);a.rotation.x=1.2;for(let i=0;i<9;i++)mesh(ball(.1,7),'glow',TW,-1+i*.85-1.5,3*FH+3.9+Math.sin(i*2)*.25,-1.4,false)}
 /* 塔頂與四角尖塔 */
 const Y=4*FH;for(let i=0;i<10;i++)mesh(box(.8,.8,.5),'stone',TW,-6.75+i*1.5,Y+.4,-D-.2);
 [-1,1].forEach(s=>{for(const[z,r,h]of[[-D-.2,1.25,Y+3.4],[D+.3,.75,Y+.6]]){const g=grp(TW,s*(HW+.55),-1,z);mesh(cyl(r,r*1.1,h+1,14),'wall',g,0,(h+1)/2);for(let k=1;k<5;k++)mesh(cyl(r*1.13,r*1.13,.22,14),'stone',g,0,k*FH+.85);mesh(cyl(r*1.25,r*1.05,.35,14),'stone',g,0,h+1);mesh(cone(r*1.3,r*2.7,14),s>0?'roof':'roof2',g,0,h+1.1+r*1.35);mesh(ball(.16),'gold',g,0,h+1.2+r*2.7);if(r>1)[.35,.6,.85].forEach(q=>mesh(box(.35,.8,.12),'glow',g,0,h*q,r*1.05,false))}})}
TW.traverse(o=>{if(o.isMesh)o.receiveShadow=false}); // 室內不吃天花板的影子，房間才亮
/* 塔內 20 格：每層三格加樓梯一格，頂樓敲鐘 */
for(let f=0;f<5;f++){const d=f%2?-1:1;for(let k=0;k<4;k++){const roof=f==4,p=roof?[-4.6+k*3.1,.02,.9]:k<3?[(-4.8+k*3.1)*d,f?.02:.22,1.2]:[4*d,2.2,-1.75];cells.push([TX+p[0],TY+f*FH+p[1],TZ+p[2]]);zone.push(3)}}
/* 塔頂的鐘：高架鐘樓 */
const END=cells[89],bellG=grp(TW,4.7,4*FH,-1.7);[-1,1].forEach(a=>[-1,1].forEach(b=>mesh(cyl(.16,.2,5.4,8),'wood',bellG,a*1.35,2.7,b*1.1)));mesh(box(3.2,.3,2.7),'wood',bellG,0,5.4);const rf=mesh(cone(2.4,2.2,4),'roof',bellG,0,6.6);rf.rotation.y=Math.PI/4;mesh(ball(.25),'gold',bellG,0,7.8);
const bell=grp(bellG,0,5.1,0);bell.userData.dyn=1;bell.scale.setScalar(3);mesh(new T.LatheGeometry([[0,0],[.12,0],[.2,-.12],[.24,-.4],[.38,-.62],[.36,-.66],[0,-.6]].map(p=>new T.Vector2(...p)).reverse(),24),'gold',bell);mesh(ball(.09,10),'dark',bell,0,-.68);

/* 散布的樹木 */
{let n=0,t=0;while(n<170&&t++<2600){const x=rr(-54,52),z=rr(-36,42),I=info(x,z);if(!clear(x,z,2.1)||!open(x,z,3.6))continue;const y=height(x,z,I);if(y<I.h-2.5||y>22)continue;const e=1.2,sl=Math.abs(ground(x+e,z)-y)+Math.abs(ground(x,z+e)-y);if(sl>2.2)continue;const w=I.wz,k=w[0]>w[1]&&w[0]>w[2]?0:w[1]>w[2]?1:2,s=rr(1.1,1.9);keep(x,z,1.05);n++;
  if(k==1||z<-16)pine(k,x,z,s*.95);else{const g=grp(groups[k],0,y-.1,0);tree(g,x,z,s,k==2?(rnd()<.6?'leaf2':'leaf'):(rnd()<.2?'leaf2':'leaf'))}}
 /* 小花、石頭 */
 for(let i=0;i<150;i++){const x=rr(-52,16),z=rr(12,40),I=info(x,z);if(I.d<1.2||I.wz[0]<.5)continue;const y=height(x,z,I);if(y<-.6)continue;const g=grp(groups[0],x,y,z),m=['p1','p3','cheek','path'][i%4];for(let k=0;k<3;k++)mesh(ball(.13,6),m,g,rr(-.4,.4),.22,rr(-.4,.4),false)}
 for(let i=0;i<60;i++){const x=rr(-54,52),z=rr(-20,40),I=info(x,z);if(I.d<1.7||!clear(x,z,1.2))continue;const y=height(x,z,I);if(y<-1)continue;const o=mesh(new T.DodecahedronGeometry(rr(.3,.75)),I.wz[1]>.5?'snow':'stone',groups[0],x,y+.1,z);o.rotation.set(x,z,0)}}

/* 格子（種類由 rules.js 的 MAPS.land 決定） */
cells.forEach(([x,y,z],i)=>{const k=Rules.kind(i),W=groups[zone[i]],disc=(m,r=.55)=>mesh(cyl(r,r+.04,.3,20),m,W,x,y+.12,z);
 if(k=='goal'){mesh(cyl(1,1.05,.34,28),'gold',W,x,y+.12,z);mesh(cyl(.8,.8,.06,28),'path',W,x,y+.31,z)}
 else if(k=='energy'){disc('gold');mesh(cyl(.2,.2,.06,6),'wood',W,x,y+.3,z)}
 else if(k=='event'){disc('event');const s=new T.Shape();for(let j=0;j<10;j++){const a=j/10*PI2,q=j%2?.15:.34;s[j?'lineTo':'moveTo'](Math.sin(a)*q,Math.cos(a)*q)}const o=mesh(new T.ExtrudeGeometry(s,{depth:.06,bevelEnabled:false}),'path',W,x,y+.27,z);o.rotation.x=-Math.PI/2}
 else if(k=='monster'){disc('p4',.62);[[0,.1,.17],[-.2,-.13,.09],[0,-.22,.09],[.2,-.13,.09]].forEach(([a,b,q])=>mesh(cyl(q,q,.06,12),'path',W,x+a,y+.3,z-b))}
 else if(k=='up'){disc('p2');[.5,.88,1.3].forEach((h,j)=>{mesh(new T.TorusGeometry(.44-j*.09,.05,6,20),'path',W,x,y+h,z,false).rotation.x=Math.PI/2})}
 else if(k=='down'){disc('dark');for(let j=0;j<8;j++){const a=j/8*PI2;mesh(ball(.2,8),'snow',W,x+Math.cos(a)*.58,y+.24,z+Math.sin(a)*.58,false)}}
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
/* 遠山與雲海 */
for(let r=0;r<2;r++)for(let i=0;i<9;i++){const h=rr(24,42)+r*10,x=-112+i*28+rr(-6,6),o=mesh(cone(h*.62,h,7),r?'far2':'far1',scene,x,h/2-16,-72-r*28,false);o.rotation.y=rnd()*3;mesh(cone(h*.2,h*.33,7),'snow',o,0,h*.336,0,false)}
const clouds=[],puff=(p,x,y,z,s)=>{const g=grp(p,x,y,z);for(let i=0;i<6;i++){const o=mesh(ball(1,10),'cloud',g,(i-2.5)*.72,rr(-.1,.25)+(i>0&&i<5?.3:0),rr(-.4,.4),false);const q=rr(.65,1)*(i>0&&i<5?1.1:.7);o.scale.set(q*1.15,q*.8,q)}g.scale.setScalar(s);return g};
const sea=grp(scene,0,-9,0);for(let i=0;i<84;i++){const a=i/84*PI2;puff(sea,Math.cos(a)*rr(58,80),rr(-4,0),Math.sin(a)*rr(44,60),rr(5,8))}merge(sea,false);
[[-44,25,-14,2],[-24,31,-26,2.4],[46,24,-8,2.2],[34,40,-30,2.3],[-2,30,-22,1.7]].forEach(c=>{const g=puff(scene,...c);merge(g,false);clouds.push([g,c[0],rnd()*6])});
spin.forEach(([o])=>{if(o.isGroup)merge(o,false)});groups.forEach(g=>merge(g));merge(car,false);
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
let W=0,H=0,q=1,saver=false,slow=0;
const size=()=>{const b=cv.parentElement.getBoundingClientRect();W=b.width;H=b.height;if(!W||!H)return;
 let pr=Math.min(devicePixelRatio||1,saver?1:1.5)*q;pr=Math.min(pr,Math.sqrt(1.5e6/(W*H)));const w=Math.round(W*pr),h=Math.round(H*pr);
 R.setPixelRatio(1);R.setSize(w,h,false);r1.setSize(w,h);r2.setSize(w,h);rs.setSize(Math.ceil(w/2),Math.ceil(h/2));U.px.value.set(1/w,1/h);U.asp.value=W/H;cam.aspect=W/H;cam.updateProjectionMatrix();
 U.lw.value=1.1*pr*(H<520?.8:1);U.kuw.value=saver||q<.9?0:.72*pr;placeDice()};
const placeDice=()=>dice.forEach(({g},i)=>{const s=Math.min(1,cam.aspect*1.35);g.position.set((i-.5)*1.25*s,-1.75+(1-s)*.2,-10);g.scale.setScalar(s)});
/* iPhone 低耗電模式會把畫面鎖在每秒 30 格，那不是跑不動，所以慢於 24 格才降解析度 */
const watch=dt=>{if(document.hidden||dt>.3)return;slow=dt>1/24?slow+1:Math.max(0,slow-.5);if(slow>45&&q>.65){q=Math.max(.65,q*.82);slow=0;size()}};
/* 每一區的天色：[上,中,下,陽光,陽光強度,環境光] */
const MOOD=[['#5b9bc9','#bfe0e6','#ffe9bd','#ffe2a6',.9,'#d6e6ff','#ffe6a0'],['#5a86bd','#a9d3ea','#e9f1f5','#e6ecff',.86,'#cfe4ff','#ffe6a0'],['#6a7fb4','#ffc08c','#ffe0ac','#ffc98a',.88,'#d9d2ff','#ffd873'],['#252f63','#7d5f98','#ef9d83','#ffd2b0',.8,'#a9a4ee','#ffcf5c'],['#5f8fb8','#ffd0a0','#ffecc8','#ffdca0',.9,'#d3e0ff','#ffe6a0']];
let mood=[1,2,3,5,6].map(()=>0);const cur=MOOD[4].map(v=>typeof v=='string'?new T.Color(v):v);let moodTo=4;
const light=k=>{MOOD[moodTo].forEach((v,i)=>{if(typeof v=='string')cur[i].lerp(new T.Color(v),k);else cur[i]+=(v-cur[i])*k});U.top.value.copy(cur[0]);U.mid.value.copy(cur[1]);U.bot.value.copy(cur[2]);U.sunC.value.copy(cur[3]);sun.color.copy(cur[3]);sun.intensity=cur[4];hemi.color.copy(cur[5]);hemi.groundColor.set('#d0a08a');hemi.intensity=.42;M.glow.color.copy(cur[6]);U.night.value+=((moodTo==3?.75:0)-U.night.value)*k;U.sunP.value.set(.8,.72)};
/* ---------- 鏡頭 ---------- */
const yaws=cells.map((_,i)=>zone[i]==3?.06:.12);
const K={yaw:.1,pitch:.34,d:170,x:0,y:13,z:0},G={...K};let over=true,off=0,offP=0,follow=-1,snap=true,wide=0,zoom=1,duskTo=0,dusk=0;
const near=(a,b)=>{let d=(b-a)%PI2;if(d>Math.PI)d-=PI2;if(d<-Math.PI)d+=PI2;return d};
const aim=()=>{const as=cam.aspect;if(over||follow<0){moodTo=4;Object.assign(G,{yaw:.1,pitch:.34,d:Math.max(158,196/Math.max(.45,as)),x:0,y:as<1?14:13,z:0})}
 else{const q=pawns[follow],p=q.g.position,z=zone[q.cell||0];moodTo=z;Object.assign(G,z==3?{yaw:.06,pitch:.1,d:Math.max(24,19/Math.max(.4,as)),x:p.x*.6+TX*.4,y:p.y+1.1,z:p.z}:{yaw:.12,pitch:z==2?.56:.44,d:Math.max(z==2?26:22,18/Math.max(.4,as)),x:p.x,y:p.y+.7,z:p.z});
  if(wide){const e=cells[wide],D=Math.hypot(e[0]-p.x,e[1]-p.y,e[2]-p.z);Object.assign(G,{d:Math.max(G.d*1.1,(D*1.8+13)/Math.min(1,as)),x:(p.x+e[0])/2,y:(p.y+e[1])/2,z:(p.z+e[2])/2})}}G.d*=zoom};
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
const spot=(i,c,n=1,k=0)=>{const[x,y,z]=cells[c],a=k/n*PI2+.6,r=n>1?(c==Rules.LAST?.45:.42):0;if(c==0&&n>1)return v3(x-.2+k*1.05,y+(k==0?.28:.16),z+.15-k*.1); // 起點一字排開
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
 const big=K.d>75;groups[0].visible=big||follow<0||zone[pawns[follow].cell||0]<3||tw.size>0; // 人在塔裡就不畫草地
 if(!calm){spin.forEach(([o,s])=>o.rotation.z=clock*s);clouds.forEach(([g,x,o])=>g.position.x=x+Math.sin(clock*.07+o)*1.5)}
 car.position.copy(carC.getPoint(calm?.5:.5-.5*Math.cos(clock*.25)));clouds.forEach(([g])=>g.visible=big||cam.position.distanceTo(g.position)>K.d);
 rings.forEach((o,i)=>{const s=calm?1:1+Math.sin(clock*5+i)*.09;o.scale.set(s,s,1)});
 U.time.value=clock;U.line.value=big?.3:.62;U.fA.value=big?K.d+18:Math.max(44,K.d+16);if(++skyAge>8){skyAge=0;R.setRenderTarget(rs);R.render(sky,oc)}
 R.setRenderTarget(r1);R.clear();R.render(blit,oc);R.render(scene,cam);
 const vis=clouds.map(c=>c[0].visible);clouds.forEach(c=>c[0].visible=false);sea.visible=false;const sk=smoke.visible;smoke.visible=false;const cf=conf[0].visible;if(cf)conf.forEach(o=>o.visible=false);scene.overrideMaterial=nm;R.setRenderTarget(r2);R.clear();R.render(scene,cam);scene.overrideMaterial=null;sea.visible=true;smoke.visible=sk;if(cf)conf.forEach(o=>o.visible=true);clouds.forEach((c,i)=>c[0].visible=vis[i]);
 R.setRenderTarget(null);R.render(comp,oc)};
let skyAge=99;
let dead=false;let prev=0;const loop=t=>{if(dead)return;requestAnimationFrame(loop);if(held){last=t;prev=0;return}if(paused){runTweens(Math.min(.1,(t-last)/1000));last=t;prev=0;return}const dt=(t-last)/1000,moving=tw.size||ptr.size||confT>=0||Math.abs(G.x-K.x)+Math.abs(G.y-K.y)+Math.abs(G.d-K.d)>.05;
 if(!moving&&dt<.03)return;                    // 沒有動作時降到約 30 fps，省電也不發燙
 last=t;if(W&&H){step(Math.min(.1,dt));draw();if(moving&&prev)watch(dt)}prev=moving};
const ro=new ResizeObserver(size);ro.observe(cv.parentElement);size();light(1);R.shadowMap.needsUpdate=true;requestAnimationFrame(loop);
api.stats=()=>{R.info.autoReset=false;R.info.reset();draw();const r={...R.info.render,w:cv.width,h:cv.height,q};R.info.autoReset=true;return r};
api.pose=()=>{snap=true;step(0);draw()};
api.destroy=()=>{dead=true;ro.disconnect();scene.traverse(o=>o.geometry&&o.geometry.dispose());[r1,r2,rs].forEach(t=>t.dispose());R.dispose();R.forceContextLoss()};
return api;
};
