/* ===== Modelos y escena 3D ===== */
const T3 = THREE, V = (x,y,z) => new T3.Vector3(x,y,z);
const MAT = new T3.MeshLambertMaterial({vertexColors:true});
const col = h => new T3.Color(h);
/* une piezas en una sola malla con color por vértice: pocas llamadas de dibujo */
function merge(parts) {
  const P=[],N=[],C=[], m=new T3.Matrix4(), q=new T3.Quaternion(), e=new T3.Euler(), nm=new T3.Matrix3(), v=V(), n=V();
  for (const [g0,c,p=[0,0,0],r=[0,0,0],s=[1,1,1]] of parts) {
    const g=g0.index?g0.toNonIndexed():g0, a=g.attributes.position, b=g.attributes.normal, sc=Array.isArray(s)?s:[s,s,s];
    m.compose(V(...p),q.setFromEuler(e.set(...r)),V(...sc)); nm.getNormalMatrix(m);
    const fn=typeof c==='function', cc=fn?null:col(c);
    for (let i=0;i<a.count;i++) {
      v.fromBufferAttribute(a,i).applyMatrix4(m); n.fromBufferAttribute(b,i).applyMatrix3(nm).normalize();
      P.push(v.x,v.y,v.z); N.push(n.x,n.y,n.z); const k=fn?col(c(v.x,v.y,v.z)):cc; C.push(k.r,k.g,k.b);
    }
  }
  const g=new T3.BufferGeometry();
  g.setAttribute('position',new T3.Float32BufferAttribute(P,3)); g.setAttribute('normal',new T3.Float32BufferAttribute(N,3)); g.setAttribute('color',new T3.Float32BufferAttribute(C,3));
  return g;
}
const mesh = (parts,recv) => { const m=new T3.Mesh(Array.isArray(parts)?merge(parts):parts,MAT); m.castShadow=true; m.receiveShadow=!!recv; return m; };
function rb(w,h,d,r=.08) {               /* caja de bordes redondeados */
  r=Math.min(r,w/2,h/2,d/2); const g=new T3.BoxGeometry(1,1,1,5,5,5), p=g.attributes.position, n=g.attributes.normal, v=V(), k=V();
  const lv=(t,s)=>[-s/2,-s/2+r*.35,-s/2+r,s/2-r,s/2-r*.35,s/2][Math.round((t+.5)*5)];
  for (let i=0;i<p.count;i++) {
    v.set(lv(p.getX(i),w),lv(p.getY(i),h),lv(p.getZ(i),d));
    k.set(clamp(v.x,-w/2+r,w/2-r),clamp(v.y,-h/2+r,h/2-r),clamp(v.z,-d/2+r,d/2-r));
    v.sub(k); if (v.lengthSq()>1e-9) { v.normalize(); n.setXYZ(i,v.x,v.y,v.z); k.addScaledVector(v,r); }
    p.setXYZ(i,k.x,k.y,k.z);
  }
  return g;
}
const bx=(w,h,d)=>new T3.BoxGeometry(w,h,d), sp=(r,a=18,b=12)=>new T3.SphereGeometry(r,a,b), cy=(a,b,h,s=16)=>new T3.CylinderGeometry(a,b,h,s), cn=(r,h,s=14)=>new T3.ConeGeometry(r,h,s), to=(R,r)=>new T3.TorusGeometry(R,r,8,20);
const tube=(pts,r)=>new T3.TubeGeometry(new T3.CatmullRomCurve3(pts.map(p=>V(...p))),12,r,8);

/* --- los erizos: diseño propio, como de cuento. Redondos, bajitos, púas cortas por toda la espalda y ropa de su oficio --- */
const hash=(x,y,z)=>{ const s=Math.sin(x*127.1+y*311.7+z*74.7)*43758.5; return s-Math.floor(s); };
const HERO=['painter','gardener','soccer','swimmer','runner','skater','dj','astro','chef','pirate','ranger','wizard','melon','pine','coco','kiwi'];
/* a: púas, t: puntas, s: color de su ropa (también para las chispas) */
const LOOK={ painter:{a:'#e8c27a',t:'#ff7f6b',s:'#8a4fa8'}, gardener:{a:'#f0b92c',t:'#fff0a8',s:'#3f6fb0'}, soccer:{a:'#5fae48',t:'#d8f0a0',s:'#ffcf3d'}, swimmer:{a:'#58cdb4',t:'#e6fff4',s:'#ff8a3d'},
  runner:{a:'#ef7f2e',t:'#ffd9a0',s:'#128a86'}, skater:{a:'#8f62cf',t:'#e6d0ff',s:'#ffb52e'}, dj:{a:'#d8508f',t:'#ffe06b',s:'#2a2d44'}, astro:{a:'#1f7f86',t:'#ffd76b',s:'#f4f6f8'},
  chef:{a:'#d9a77c',t:'#fff6e2',s:'#e2502f'}, pirate:{a:'#7a4b34',t:'#ffcf3d',s:'#2a2d44'}, ranger:{a:'#8aa04a',t:'#eef5b8',s:'#a4673f'}, wizard:{a:'#6a55c8',t:'#ffe98a',s:'#3b2f86'},
  melon:{a:'#3f9a4c',t:'#fff6e2',s:'#f0566a'}, pine:{a:'#dc9a2c',t:'#8a5a20',s:'#4f9e52'}, coco:{a:'#6b4a35',t:'#fff6e6',s:'#ff9d5c'}, kiwi:{a:'#a08050',t:'#a9dc5a',s:'#7cb83a'} };
const SCARF=Object.fromEntries([...HERO.map(k=>[k,LOOK[k].s]),...Object.keys(VAR).map(k=>[k,VAR[k].c])]);
const RAIN=['#ff6b5e','#ffb03d','#ffe066','#6ccf70','#4fb8e0','#a878e0'], SKN='#fbe3c2';
/* estrella redondeada: emblema del parque en monedas, delantales, cuadros y podio */
const STAR=(()=>{ const h=new T3.Shape(); for (let i=0;i<10;i++) { const a=i*Math.PI/5, q=i%2?.052:.1; h[i?'lineTo':'moveTo'](Math.sin(a)*q,Math.cos(a)*q); } h.closePath(); return new T3.ExtrudeGeometry(h,{depth:.012,bevelEnabled:true,bevelSize:.012,bevelThickness:.008,bevelSegments:3}); })();
const bolt=(x,y,z,s,c='#fffdf2')=>[[STAR,c,[x,y,z],[0,0,0],[s,s,Math.min(s,1.6)]]];
/* lomo suave y redondito, como de peluche, con perlitas en vez de púas. keep decide dónde va; ca y ct son el color del lomo y de las perlitas */
const BLOBS=Array.from({length:15},(_,i)=>{ const y=1-2*(i+.5)/15, w=Math.sqrt(1-y*y), a=i*2.39996+.7; return [Math.cos(a)*w,y,Math.sin(a)*w]; }), blob=(d,k=.945)=>BLOBS.some(b=>b[0]*d.x+b[1]*d.y+b[2]*d.z>k);
const gore=d=>Math.floor((Math.atan2(d.x,d.y)/(2*Math.PI)+.5)*20);
function dome(keep) {
  const g=new T3.SphereGeometry(1,46,32).toNonIndexed(), P=g.attributes.position, A=[]; for (let i=0;i<P.count;i+=3) { let x=0,y=0,z=0; for (let j=0;j<3;j++) { x+=P.getX(i+j)/3; y+=P.getY(i+j)/3; z+=P.getZ(i+j)/3; } if (keep(x,y,z)) for (let j=0;j<3;j++) A.push(P.getX(i+j),P.getY(i+j),P.getZ(i+j)); }
  const o=new T3.BufferGeometry(); o.setAttribute('position',new T3.Float32BufferAttribute(A,3)); o.setAttribute('normal',new T3.Float32BufferAttribute(A,3)); return o;
}
function spines(n,rad,c,keep,ca,ct,len=.095) {
  const R3=rad.map(v=>v+len*.34), col3=typeof ca==='function'?(x,y,z)=>{ const d=V((x-c[0])/R3[0],(y-c[1])/R3[1],(z-c[2])/R3[2]).normalize(); return ca(gore(d),d); }:ca, out=[[dome(keep),col3,c,[0,0,0],R3]], N=Math.round(n*.3), d=V();
  for (let i=0;i<N;i++) { const y=1-2*(i+.5)/N, w=Math.sqrt(1-y*y), a=i*2.39996; d.set(Math.cos(a)*w,y,Math.sin(a)*w); if (!keep(d.x,d.y,d.z)||n<100&&d.z>-.12+d.y*.2) continue; out.push([sp(.0135,8,6),typeof ct==='function'?ct(i,d):ct,[c[0]+d.x*R3[0],c[1]+d.y*R3[1],c[2]+d.z*R3[2]]]); }
  return out;
}
const gCat={}, gBald={};
function catGeo(b,bald) {
  if (bald) { if (gBald[b]) return gBald[b]; if (VAR[b]) return gBald[b]=varGeo(b,1); } else if (gCat[b]) return gCat[b]; if (VAR[b]) return gCat[b]=varGeo(b);
  const L=LOOK[b], ca=b==='dj'?(i,d)=>RAIN[Math.min(5,Math.max(0,(d.x+1)*3|0))]:b==='melon'?i=>i%3?'#2f7d3c':'#8fd06a':L.a, ct=b==='painter'?i=>RAIN[i%6]:L.t, hat=['gardener','skater','painter','chef','pirate','ranger','wizard','melon','pine','coco','kiwi'].includes(b);
  /* carita grande: ojos brillantes, hociquito y mejillas; el cuerpo va en cuatro patas */
  const H=[[sp(.165,26,18),(x,y,z)=>z>.01+Math.max(0,y-.07)*1.1?SKN:(typeof ca==='function'?L.a:ca),[0,0,0],[0,0,0],[1.1,.95,1]],[sp(.066,18,14),SKN,[0,-.04,.14],[0,0,0],[1.15,.8,1.1]],[sp(.027),'#2b1c22',[0,-.018,.213],[0,0,0],[1.15,.85,.8]],
    ...[-1,1].flatMap(k=>[[sp(.041),'#2a1a20',[k*.083,.022,.133],[0,k*.3,0],[.92,1.2,.6]],[sp(.0145),'#ffffff',[k*.085+.01,.042,.152],[0,0,0],[1,1,.5]],[sp(.007),'#ffffff',[k*.085-.012,.006,.156],[0,0,0],[1,1,.5]],[sp(.032),'#ff9c96',[k*.118,-.042,.108],[0,k*.5,0],[1,.6,.45]],[sp(.05),'#e9b48c',[k*.135,.12,.03],[0,k*.4,0],[1,1,.5]],[sp(.031),'#f9cfc0',[k*.138,.12,.05],[0,k*.4,0],[1,1,.4]]]),
    ...[-1,1].map(k=>[new T3.TorusGeometry(.018,.005,6,10,Math.PI),'#7a4438',[k*.018,-.062,.2],[.35,0,Math.PI]]),
    ...spines(80,[.165,.15,.155],[0,0,-.005],(x,y,z)=>z<.02+y*.3&&y>-.45,ca,ct,.056)];
  if (bald) return gBald[b]={head:merge(H)};
  const cl={painter:'#8a4fa8',gardener:'#3f6fb0',soccer:'#ffcf3d',swimmer:'#ff8a3d',runner:'#ffffff',skater:'#2f3a4a',dj:'#2a2d44',astro:'#f4f6f8',chef:'#ffffff',pirate:'#2a2d44',ranger:'#a4673f',wizard:'#3b2f86',melon:'#3f9a4c',pine:'#4f9e52',coco:'#ff9d5c',kiwi:'#7cb83a'}[b];
  /* chalequito en el pecho; atrás, el lomo redondo de púas */
  const vest=(x,y,z)=>{ if (z<-.01||y<.115) return y<.15?SKN:(typeof ca==='function'?L.a:ca);
    if (b==='soccer') return Math.sin(x*62)>0?'#ffcf3d':'#7b3fa0'; if (b==='swimmer') return Math.sin(z*75)>0?'#ff8a3d':'#ffffff';
    if (b==='runner') return Math.abs(z-.07)<.02?'#128a86':'#ffffff'; if (b==='painter') return hash(Math.round(x*24),Math.round(y*24),Math.round(z*24))>.8?RAIN[Math.abs(Math.round(x*90+y*50))%6]:'#f6f1ff';
    if (b==='skater') return Math.abs(z-.07)<.02?'#ffb52e':'#2f3a4a'; if (b==='melon'||b==='kiwi') return hash(Math.round(x*26),Math.round(y*26),Math.round(z*26))>.82?'#2b1c22':b==='melon'?'#f0566a':'#9bd04a'; if (b==='pine') return (Math.sin((x+y)*60)*Math.sin((x-y)*60))>0?'#ffd45e':'#e8a92e'; if (b==='coco') return Math.sin(x*50+z*20)>.3?'#ffe066':'#ff7f6b'; if (b==='pirate') return Math.sin(z*75)>0?'#ffffff':'#2f8f86'; if (b==='wizard') return hash(Math.round(x*22),Math.round(y*22),Math.round(z*22))>.86?'#ffe98a':'#3b2f86'; return cl; };
  const B=[[sp(.17,28,20),vest,[0,.2,-.02],[0,0,0],[1.02,.92,1.22]],...spines(150,[.165,.15,.195],[0,.205,-.05],(x,y,z)=>y>-.12&&z<.38,ca,ct,.062),[sp(.03),SKN,[0,.17,-.24]],[to(.105,.024),b==='chef'?'#e2502f':cl==='#ffffff'?'#128a86':cl==='#2f3a4a'?'#ffb52e':cl==='#2a2d44'?'#ffcf3d':cl,[0,.215,.135],[.35,0,0]]];
  if (b==='astro') B.push([rb(.17,.1,.17,.04),'#f4f6f8',[0,.4,-.07]],[rb(.1,.03,.1,.012),'#ff8a3d',[0,.455,-.07]]);
  if (b==='dj') B.push([sp(.03),'#ff7f9f',[-.03,.125,.235],[0,0,.5],[1.1,.7,.6]],[sp(.03),'#ff7f9f',[.03,.125,.235],[0,0,-.5],[1.1,.7,.6]]);
  if (b==='gardener') B.push(...[0,1,2,3,4].map(j=>[sp(.02),'#ffffff',[.09+Math.cos(j*1.257)*.026,.16+Math.sin(j*1.257)*.026,.215]]),[sp(.016),'#ffcf3d',[.09,.16,.232]]);
  if (b==='painter') H.push([sp(.14,20,12),'#8a4fa8',[-.035,.155,-.015],[0,0,.22],[1.15,.42,1.1]],[sp(.018),'#8a4fa8',[-.055,.222,-.015]]);
  if (b==='gardener') H.push([cy(.235,.245,.016,28),'#f2dc9a',[0,.115,-.01],[-.08,0,0]],[cy(.11,.135,.085,24),'#f2dc9a',[0,.158,-.013],[-.08,0,0]],[cy(.134,.137,.028,24),'#ff7f6b',[0,.132,-.01],[-.08,0,0]]);
  if (b==='swimmer') H.push([rb(.25,.022,.024,.01),'#ff8a3d',[0,.105,.09],[-.5,0,0]],...[-1,1].flatMap(k=>[[cy(.044,.044,.034,18),'#ff8a3d',[k*.053,.117,.11],[1.05,0,0]],[cy(.034,.034,.039,18),'#9fe6ff',[k*.053,.119,.113],[1.05,0,0]]]));
  if (b==='runner') H.push([cy(.168,.176,.036,28),'#ffffff',[0,.07,.008],[.05,0,0]],[cy(.17,.177,.012,28),'#128a86',[0,.07,.008],[.05,0,0]]);
  if (b==='soccer') H.push([cy(.168,.176,.026,28),'#7b3fa0',[0,.072,.008],[.05,0,0]]);
  if (b==='skater') H.push([new T3.SphereGeometry(.192,24,12,0,7,0,1.3),(x,y,z)=>Math.abs(x)<.023?'#ffffff':'#ffb52e',[0,.03,-.015],[-.12,0,0]],[rb(.24,.024,.05,.011),'#d98f12',[0,.082,.14],[.1,0,0]]);
  if (b==='dj') H.push([new T3.TorusGeometry(.2,.016,8,20,Math.PI),'#2a2d44',[0,.015,-.01]],...[-1,1].flatMap(k=>[[cy(.06,.06,.045,20),'#2a2d44',[k*.192,.005,0],[0,0,1.57]],[cy(.04,.04,.051,20),'#ffcf3d',[k*.195,.005,0],[0,0,1.57]]]));
  if (b==='astro') H.push(...[-1,1].flatMap(k=>[[cy(.006,.006,.12,6),'#c9d3da',[k*.07,.215,0],[0,0,-k*.25]],[sp(.026),'#ff8a3d',[k*.087,.28,0]]]),[cy(.17,.177,.022,28),'#f4f6f8',[0,.075,.008],[.05,0,0]]);
  if (b==='chef') H.push([cy(.125,.13,.09,24),'#ffffff',[0,.165,-.015],[-.08,0,0]],...[0,1,2,3,4].map(j=>[sp(.075,14,10),'#ffffff',[Math.cos(j*1.257)*.075,.24,-.02+Math.sin(j*1.257)*.075]]),[sp(.085,14,10),'#ffffff',[0,.265,-.02]]);
  if (b==='pirate') H.push([cy(.12,.15,.08,24),'#2a2d44',[0,.16,-.01]],[cy(.23,.215,.024,3),'#2a2d44',[0,.125,-.005],[0,Math.PI,0]],[to(.128,.011),'#ffcf3d',[0,.15,-.01],[1.57,0,0]],...bolt(0,.175,.128,.42,'#fff6e2'),[sp(.05,14,10),'#2a2d44',[.083,.024,.142],[0,.3,0],[1,1.1,.45]],[to(.168,.008),'#2a2d44',[0,.045,0],[1.75,.28,0]]);
  if (b==='ranger') H.push([cy(.23,.235,.018,28),'#c98d52',[0,.118,-.01],[-.06,0,0]],[cy(.075,.125,.12,24),'#c98d52',[0,.18,-.013],[-.06,0,0]],[cy(.124,.128,.026,24),'#4f7f3a',[0,.138,-.01],[-.06,0,0]],[sp(.02),'#ffcf3d',[0,.142,.118],[0,0,0],[1,1.2,.5]]);
  if (b==='wizard') H.push([cy(.215,.22,.018,28),'#3b2f86',[0,.115,-.01],[-.08,0,0]],[cn(.135,.32,24),'#3b2f86',[0,.275,-.035],[-.16,0,0]],[cy(.128,.133,.028,24),'#ffcf3d',[0,.137,-.012],[-.08,0,0]],[sp(.026),'#ffe98a',[0,.44,-.062]],...bolt(-.03,.235,.075,.38,'#ffe98a'),...bolt(.045,.3,.045,.28,'#ffe98a'));
  if (b==='melon') H.push([cy(.13,.13,.035,24,1),'#3f9a4c',[0,.215,-.02],[1.45,0,0],[1,1,.62]],[cy(.115,.115,.04,24),'#fff6e2',[0,.217,-.018],[1.45,0,0],[1,1,.6]],[cy(.1,.1,.046,24),'#f0566a',[0,.219,-.016],[1.45,0,0],[1,1,.58]],...[-.05,0,.05].map(x=>[sp(.011),'#2b1c22',[x,.225,.012]]));
  if (b==='pine') H.push(...[0,1,2,3,4,5,6].map(i=>[cn(.035,.17+(i%2)*.05,8),i%2?'#5cae57':'#3f8f4a',[Math.cos(i*.9)*.045,.225,-.02+Math.sin(i*.9)*.045],[Math.sin(i*.9)*.5,0,-Math.cos(i*.9)*.5]]),[cn(.035,.24,8),'#5cae57',[0,.255,-.02]]);
  if (b==='coco') H.push([cn(.15,.075,10),(x,y,z)=>Math.sin(Math.atan2(z+.02,x-.05)*5)>0?'#ff7f6b':'#ffe066',[.05,.275,-.02],[0,0,-.25]],[cy(.007,.007,.17,6),'#fff6e6',[.03,.21,-.02],[0,0,-.25]],...[0,1,2,3,4].map(j=>[sp(.024),'#ffffff',[-.115+Math.cos(j*1.257)*.027,.15+Math.sin(j*1.257)*.027,.06]]),[sp(.018),'#ffcf3d',[-.115,.15,.078]]);
  if (b==='kiwi') H.push([cy(.115,.115,.04,24),'#8a6a3f',[0,.195,-.01],[.35,0,0]],[cy(.103,.103,.046,24),'#9bd04a',[0,.196,-.009],[.35,0,0]],[cy(.035,.035,.052,16),'#f3f7d8',[0,.198,-.008],[.35,0,0]],...[0,1,2,3,4,5,6,7].map(j=>[sp(.009),'#2b1c22',[Math.cos(j*.785)*.06,.222-Math.sin(j*.785)*.021,-.002+Math.sin(j*.785)*.056]]));
  if (b==='ranger') B.push([sp(.022),'#ffcf3d',[.07,.2,.2]]);
  const sock={painter:'#ff7f6b',gardener:'#4f9e52',soccer:'#7b3fa0',swimmer:SKN,runner:'#ffcf3d',skater:'#5fc0c8',dj:'#ffcf3d',astro:'#ff8a3d',chef:'#4a4458',pirate:'#8a5a34',ranger:'#5b4030',wizard:'#ffcf3d',melon:'#f0566a',pine:'#4f9e52',coco:'#fff6e6',kiwi:'#7cb83a'}[b];
  const leg=[[cy(.036,.034,.07,10),SKN,[0,-.02,0]],[sp(.043),sock,[0,-.062,.008],[0,0,0],[1,.72,1.25]]];
  return gCat[b]={body:merge(B),head:merge(H),leg:merge(leg),hy:.265};
}
function makeCat(b,size=1.12) {
  const g=catGeo(b), o=new T3.Group(), k=new T3.Group(); o.add(k);
  for (const [n,x,q] of [['body','body',[0,0,0]],['head','head',[0,g.hy,.19]],['fl','leg',[-.085,.09,.11]],['fr','leg',[.085,.09,.11]],['bl','leg',[-.085,.09,-.13]],['br','leg',[.085,.09,-.13]]]) { const m=new T3.Mesh(g[x],MAT); m.castShadow=true; m.position.set(...q); k.add(m); o[n]=m; }
  o.k=k; o.hy=g.hy; o.ph=Math.random()*9; o.scale.setScalar(size); o.lift=0;
  return o;
}
/* categoría: cuanto más rara, más grande y llamativa. Desde Legendary cambia el erizo entero */
const QSIZE=[1,1,1.05,1.1,1.16,1.26,1.32,1.38,1.46,1.6];
const RMAT=Object.fromEntries([[5,'#ffe9a8',55],[6,'#ffc9b0',50],[7,'#cfc4ff',75],[8,'#ffffff',60],[9,'#ffffff',95]].map(([q,c,n])=>[q,new T3.MeshPhongMaterial({vertexColors:true,color:'#ffffff',emissive:'#0d0b0a',specular:c,shininess:n})]));   /* solo brillo: los colores son los de su tipo */
const RGLOW=new T3.MeshBasicMaterial({vertexColors:true});
const qColor=(q,a)=>q===TOP?RAIN[Math.min(5,((a+Math.PI)/6.2832*6)|0)]:RANK[q].c;
function stepRanks(t) { RMAT[9].specular.setHSL((t*.22)%1,.7,.6); const g=.045+Math.sin(t*3)*.02; for (const q of [7,8,9]) RMAT[q].emissive.setRGB(g,g,g); }
const gRank={};
function rankGeo(q) {
  if (gRank[q]) return gRank[q]; const G={}, paint=(g,f)=>{ const P=g.attributes.position, C=[], c=new T3.Color(); for (let i=0;i<P.count;i++) { f(c,P.getX(i),P.getY(i),P.getZ(i)); C.push(c.r,c.g,c.b); } g.setAttribute('color',new T3.Float32BufferAttribute(C,3)); return g; };
  if (q===5||q===TOP) { const c=q===5?'#ffc933':'#ff5f9a', A=[[cy(.1,.09,.05,20),'#ffc933',[0,0,0]]]; for (let i=0;i<6;i++) A.push([cn(.028,.085,8),'#ffc933',[Math.cos(i*1.047)*.088,.05,Math.sin(i*1.047)*.088]],[sp(.016),q===5?'#ff5b5b':RAIN[i],[Math.cos(i*1.047)*.088,.1,Math.sin(i*1.047)*.088]]); G.top=merge(A); }
  if (q===6) G.back=merge([[0,.42,-.1,.2],[-.07,.38,-.2,.15],[.07,.38,-.2,.15],[0,.36,-.28,.13]].flatMap(([x,y,z,h])=>[[cn(.055,h,10),'#ff5a1f',[x,y,z],[-.35,0,-x*3]],[cn(.03,h*.7,10),'#ffe066',[x,y+.02,z+.02],[-.35,0,-x*3]]]));
  if (q===7) G.orb=merge([0,1,2,3].flatMap(i=>{ const a=i*1.571; return i%2?[[sp(.045),'#ffd76b',[Math.cos(a)*.42,.05,Math.sin(a)*.42]],[to(.07,.01),'#fff0d6',[Math.cos(a)*.42,.05,Math.sin(a)*.42],[1.2,.3,0]]]:[[STAR,'#ffffff',[Math.cos(a)*.42,.05,Math.sin(a)*.42],[0,a,0],[.6,.6,.6]]]; }));
  if (q===8) { G.back=merge([-1,1].flatMap(k=>[0,1,2].map(i=>[sp(.12,14,10),'#ffffff',[k*(.2+i*.075),.36-i*.05,-.08-i*.035],[0,k*.3,k*(.95-i*.3)],[.42,1.15-i*.18,.22]]))); }
  return gRank[q]=G;
}
function rankLook(o,q) {
  o.q=q; if (!q) return o; const G=rankGeo(q), add=(p,g,m)=>{ const x=new T3.Mesh(g,m); p.add(x); return x; }; o.scale.multiplyScalar(QSIZE[q]);
  if (RMAT[q]) for (const n of ['body','head','fl','fr','bl','br']) o[n].material=RMAT[q];
  if (G.top) { o.halo=add(o.head,G.top,RGLOW); o.hh=q===TOP?.4:.37; } if (G.back) o.wing=add(o.body,G.back,q===6?RGLOW:RMAT[8]); if (G.orb) { o.orb=add(o,G.orb,RGLOW); o.orb.position.y=.34; }
  return o;
}
/* bebé: chiquito, cabezón, con chupón y lazo; crece a medida que lo cuidan */
let gBaby; const bigness=a=>a.bb?.5+.3*a.bb/100:1;
function babyLook(o) {
  gBaby=gBaby||merge([...[-1,1].flatMap(k=>[[sp(.047,18,14),'#2a1a20',[k*.083,.006,.132],[0,k*.3,0],[.95,1.18,.72]],[sp(.0185,10,8),'#ffffff',[k*.083+.012,.03,.163],[0,0,0],[1,1.1,.5]],[sp(.0105,8,6),'#ffffff',[k*.083-.015,-.016,.163],[0,0,0],[1,1,.5]],[sp(.034,12,8),'#ff8fa6',[k*.128,-.058,.106],[0,k*.55,0],[1.15,.72,.45]]]),
    [sp(.034,14,10),'#ffffff',[0,-.062,.216],[0,0,0],[1.25,.95,.5]],[to(.026,.0085),'#ff9dbd',[0,-.07,.242]],[sp(.014),'#ff9dbd',[0,-.062,.236]],...[-1,1].map(k=>[sp(.034),'#ff9dbd',[.115+k*.033,.125,.085],[0,.5,k*.5],[1.15,.8,.5]]),[sp(.016),'#ffffff',[.117,.127,.1]]]);
  const m=new T3.Mesh(gBaby,MAT); o.head.add(m); o.head.scale.setScalar(1.36); o.hy+=.055; o.head.position.y=o.hy; o.head.position.z+=.02; o.bab=1; for (const n of ['fl','fr','bl','br']) o[n].scale.setScalar(.92); return o; }
const RGLOW2=new T3.MeshBasicMaterial({vertexColors:true,transparent:true,opacity:.92,depthWrite:false});
/* mueve los adornos y suelta destellos */
function rankMove(o,q,t,dt,hide) {
  if (!q) return; const p=o.position, z=o.scale.x; if (o.halo) o.halo.position.y=o.hh+Math.sin(t*2.4)*.02;
  if (o.orb) { o.orb.rotation.y=t*1.6; o.orb.position.y=.34+Math.sin(t*1.7)*.06; } if (o.wing&&q===6) o.wing.scale.y=1+Math.sin(t*17)*.07; 
  if (q>2&&every(dt,(q-2)*1.3)) drop(p.x+rnd(-.35,.35)*z,p.y+.2+rnd(0,.35),p.z+rnd(-.35,.35)*z,q===TOP?pick(RAIN):q===7?pick(['#ffffff','#a89cff','#ffd76b']):q===6?pick(['#ff8a3d','#ffd23d','#ff4a3d']):RANK[q].c,0,q>5?2.6:1.9,0,q>5?.065:.045,.85);
}
/* zn: zona donde juega, para nadar, rebotar, bailar, pintar o regar */
function poseCat(o,t,mode,mv,sp=0,zn='') {
  const fast=sp>3, w=t*(fast?24:15)+o.ph, s=Math.sin(w), T=t+o.ph, sl=mode==='sleep', held=mode==='held', top=mode==='naughty'&&!mv, {fl,fr,bl,br,head,body,k}=o;
  let y=mv?Math.abs(Math.cos(w))*(fast?.05:.018):top?Math.abs(Math.sin(t*9))*.12:0, rx=0, rz=mv?s*.035:0, A=mv?s*(fast?1:.7):0, B=-A, C=B, D=A, hx=mode==='eat'?.4+Math.sin(t*12)*.12:0, hz=Math.sin(T*.9)*.09, hr=mv?0:Math.sin(T*.7)*.4, lift=0;
  if (held) { A=B=C=D=.5+Math.sin(t*7)*.25; hr=0; }
  if (mode==='bath') { A=Math.sin(t*10)*.6; B=-A; C=-A; D=A; rz=Math.sin(t*6)*.08; hz=Math.sin(t*4)*.2; hx=-.18; hr=Math.sin(t*1.7)*.4; }
  if (mode==='shake') { rz=Math.sin(t*52)*.3; hz=-Math.sin(t*52)*.35; hr=0; y=.02; }
  if (mode==='petted') { rz=.13+Math.sin(t*6)*.07; hz=.28+Math.sin(t*3)*.08; hx=-.12; hr=0; y=Math.abs(Math.sin(t*5))*.025; }
  if (mode==='eat') { rx=.1; y=Math.abs(Math.sin(t*12))*.012; hr=0; rz=Math.sin(t*6)*.03; }
  if (zn==='pool') { lift=-.02; y=Math.sin(T*3)*.025; A=Math.sin(T*8)*.9; B=-A; C=-A; D=A; hx=-.2; }
  else if (zn==='moon') { const b=Math.abs(Math.sin(T*3.1)); lift=.3*K; y=b*.95; A=B=-.9*b; C=D=.9*b; rx=(b-.5)*-.3; hr=0; }
  else if (zn==='dance') { y=Math.abs(Math.sin(T*5))*.1; rz=Math.sin(T*5)*.22; A=Math.sin(T*5)*.5; B=-A; hz=-rz; hr=0; }
  else if (zn==='art') { rx=-.32; A=-1.1+Math.sin(T*4)*.5; B=-.5; hx=.2; hr=0; }
  else if (zn==='kitchen') { rx=-.2; A=-.9+Math.sin(T*6)*.45; B=-.9+Math.cos(T*6)*.45; hx=.2; hz=Math.sin(T*6)*.1; hr=0; }
  else if (zn==='beach') { rx=.14; A=-.4+Math.sin(T*13)*.9; B=-.4-Math.sin(T*13)*.9; hx=.2; hr=Math.sin(T*1.3)*.2; }
  else if (zn==='garden') { hx=.25+Math.sin(T*2.2)*.2; hr=Math.sin(T*1.1)*.3; }
  o.lift+=(lift-o.lift)*.2; k.position.y=y+o.lift/o.scale.x-(sl?.055:0); k.rotation.x=rx; k.rotation.z=rz;
  fl.rotation.x=A; fr.rotation.x=B; bl.rotation.x=C; br.rotation.x=D; fl.visible=fr.visible=bl.visible=br.visible=!sl;
  const br8=1+(mv?0:Math.sin(t*(sl?1.6:2.6)+o.ph)*.025); body.scale.set(1,br8,1); if (o.bab) body.scale.set(.94,.94*br8,.76);
  head.rotation.set(sl?.55:hx,hr*(sl?0:1),hz); head.position.set(0,o.hy-(sl?.055:0)+(o.bab?.005:0),(sl?.13:.19)-(o.bab?.045:0)); if (o.bab&&!sl) head.rotation.z+=Math.sin(T*2.1)*.09;   /* dormido se hace bolita */
}

/* --- personas --- */
const SKIN=['#f6cfae','#e3a97c','#c4845a','#8d5a3b'], HAIR=['#2b2024','#5a3422','#a3622e','#e0b35a','#8a8590','#b5432f'], WEAR=['#3f7fb8','#d9573f','#e7b43a','#5c9e6a','#8c5fa8','#e58aa5','#39505f','#f0efe9'];
const PCOL=['#2f6fde','#1f8f7a','#e0475f','#8a4fa8','#d9661a','#7547b8','#c43f7b','#1f7f86'];
const HATN=['Orejas','Gorra','Lazo','Corona','Chef'];
/* cada persona viste según lo que hace. B: cuerpo, H: cabeza, A: brazo derecho */
const ROLES=['mom','worker','police','doctor','office','grandma','student','firefighter','farmer','painter','athlete','dad'];
function roleKit(r,o) {
  const c=o.wear, sh=(y,c2,h=.06)=>[rb(.515,h,.335,.02),c2,[0,y,0]], glasses=c2=>[...[-1,1].map(s=>[to(.058,.009),c2,[s*.105,-.003,.292]]),[bx(.09,.012,.012),c2,[0,0,.298]]], cap=(c2,y=.08)=>[[new T3.SphereGeometry(.328,22,10,0,7,0,1.36),c2,[0,y,-.01],[-.08,0,0]],[cy(.2,.2,.028,20),c2,[0,y+.055,.25],[.16,0,0],[1,1,.95]]];
  const K0={
    mom:()=>({style:1,wear:pickR(['#e58aa5','#8c5fa8','#d9573f','#2f9a8f'],o.h2),skirt:1,B:[[rb(.34,.3,.2,.1),'#fff0d6',[0,.7,.22],[0,0,.12]],[sp(.115,16,12),o.skin,[-.05,.89,.27]],[sp(.12,16,12),'#8fd3e8',[-.05,.915,.255],[-.3,0,0],[1,.85,1]],...[-1,1].map(s=>[sp(.014,8,6),'#231a1c',[-.05+s*.04,.885,.378]]),[bx(.07,.62,.012),'#fff0d6',[.03,.8,-.166],[0,0,.7]],...[[rb(.3,.26,.13,.05),'#a4673f',[.33,.5,.06]],[rb(.1,.05,.02,.01),'#ffcf3d',[.33,.53,.13]]]],H:[[sp(.022),'#ffcf3d',[-.285,-.1,.03]],[sp(.022),'#ffcf3d',[.285,-.1,.03]],[sp(.03),'#d8475c',[0,-.085,.27],[0,0,0],[1.2,.5,.5]],[sp(.05),'#ffffff',[.2,.2,.14],[0,0,0],[1,1,.6]],[sp(.024),'#ffcf3d',[.21,.205,.17]]]}),
    worker:()=>({wear:'#3f6fa8',pants:'#4d5a6b',B:[[rb(.53,.44,.35,.12),'#ff8a1f',[0,.76,0]],sh(.7,'#e9f56a'),...[-1,1].map(s=>[bx(.055,.42,.355),'#e9f56a',[s*.15,.77,0]]),[bx(.02,.4,.01),'#7a4a1a',[0,.76,.178]],sh(.52,'#7b4a33',.05)],H:[[new T3.SphereGeometry(.345,22,12,0,7,0,1.5),'#ffcf2e',[0,.075,-.01]],[cy(.385,.395,.03,26),'#ffcf2e',[0,.1,.02]],[rb(.07,.05,.56,.02),'#ffdf6b',[0,.385,-.01],[0,0,0],[1,1,.8]]],A:[[cy(.018,.018,.3,8),'#c98552',[.03,-.38,.08],[1.3,0,0]],[rb(.09,.09,.2,.02),'#8c98a2',[.03,-.42,.22],[0,1.57,0]]]}),
    police:()=>({wear:'#2b4a86',pants:'#1f2f55',B:[sh(.5,'#1a1d28',.07),[rb(.08,.06,.02,.01),'#ffcf3d',[0,.5,.172]],[STAR,'#ffcf3d',[-.13,.82,.165],[0,0,0],[.85,.85,1]],[bx(.055,.26,.02),'#141a2c',[0,.83,.163]],[rb(.08,.13,.06,.02),'#1a1d28',[.14,.84,.17]],...[-1,1].map(s=>[rb(.13,.03,.18,.012),'#ffcf3d',[s*.2,.985,0]])],H:[[cy(.355,.325,.12,26),'#2b4a86',[0,.31,-.01],[-.05,0,0]],[cy(.335,.335,.07,26),'#141a2c',[0,.215,-.01]],[cy(.2,.2,.025,20),'#141a2c',[0,.185,.25],[.2,0,0]],[STAR,'#ffcf3d',[0,.325,.355],[-.1,0,0],[1,1,1]]]}),
    doctor:()=>({wear:'#ffffff',pants:'#5fb7b0',B:[[rb(.52,.34,.34,.08),'#ffffff',[0,.45,0]],[bx(.13,.34,.012),'#5fb7b0',[0,.82,.163]],[to(.12,.014),'#38455a',[0,.9,.15],[-.25,0,0]],[cy(.035,.035,.02),'#c7cfd4',[.05,.72,.178],[1.57,0,0]],[bx(.013,.13,.013),'#38455a',[.05,.79,.172]],[bx(.09,.025,.012),'#e2502f',[-.15,.76,.166]],[bx(.025,.09,.012),'#e2502f',[-.15,.76,.166]]],H:[[to(.3,.012),'#38455a',[0,.12,0],[1.35,0,0]],[cy(.062,.062,.02,18),'#dfe6ea',[0,.17,.29],[1.35,0,0]]]}),
    office:()=>({wear:'#39455c',pants:'#2c3547',B:[[bx(.16,.36,.012),'#ffffff',[0,.81,.162]],[rb(.06,.28,.02,.01),'#d9573f',[0,.79,.172]],[rb(.08,.06,.03,.01),'#d9573f',[0,.95,.172]],...[-1,1].map(s=>[bx(.07,.34,.015),'#2c3547',[s*.095,.81,.166],[0,0,s*.16]])],H:glasses('#231a1c'),A:[[rb(.09,.24,.34,.03),'#7b4a33',[.04,-.5,.02]],[rb(.03,.05,.12,.012),'#5b3420',[.04,-.36,.02]],[bx(.1,.04,.05),'#ffcf3d',[.04,-.45,.17]]]}),
    grandma:()=>({style:2,hair:'#d8d4dc',wear:'#9a7bc0',skirt:1,skirtC:'#6b5a8f',B:[[cy(.2,.34,.24,22),'#f0c9d8',[0,.9,0],[0,0,0],[1,1,.78]],[sp(.035),'#ffcf3d',[0,.84,.215]]],H:[...glasses('#b8862f'),...[-1,1].map(s=>[sp(.09),'#d8d4dc',[s*.22,.14,.12]])],A:[[cy(.02,.02,.62,10),'#8a5a3c',[.05,-.58,.08]],[to(.055,.018),'#8a5a3c',[.05,-.28,.13],[0,1.57,0]]]}),
    student:()=>({wear:pickR(['#e7b43a','#5c9e6a','#d9573f'],o.h2),pants:'#3f6fa8',B:[[rb(.38,.44,.2,.07),'#3f7fb8',[0,.74,-.24]],[rb(.28,.18,.06,.03),'#ffcf3d',[0,.64,-.35]],...[-1,1].map(s=>[bx(.06,.4,.345),'#2f5f90',[s*.16,.8,0]])],H:o.h2>.78?[]:cap(['#d9573f','#3fa9e0','#ffcf3d','#6cb552'][o.h2*5|0]||'#8c5fa8'),A:[[rb(.05,.24,.2,.012),'#6cb552',[.04,-.4,.08]],[rb(.055,.21,.18,.005),'#fff6e6',[.055,-.4,.08]]]}),
    firefighter:()=>({wear:'#c9a24a',pants:'#c9a24a',B:[sh(.62,'#f4f06a',.05),sh(.84,'#f4f06a',.05),[bx(.04,.5,.012),'#4a4030',[0,.72,.164]],sh(.5,'#4a4030',.05)],H:[[new T3.SphereGeometry(.345,22,12,0,7,0,1.5),'#d93a2b',[0,.08,-.01]],[cy(.35,.39,.04,26),'#d93a2b',[0,.12,-.05],[-.1,0,0]],[rb(.05,.07,.5,.02),'#b52c20',[0,.4,-.02]],[rb(.16,.17,.03,.02),'#ffcf3d',[0,.24,.31],[-.35,0,0]]]}),
    farmer:()=>({wear:'#d9573f',pants:'#4a6fa8',B:[[rb(.4,.3,.03,.02),'#4a6fa8',[0,.7,.165]],...[-1,1].flatMap(s=>[[bx(.07,.36,.345),'#4a6fa8',[s*.15,.84,0]],[sp(.024),'#ffcf3d',[s*.15,.82,.185]]]),[rb(.16,.1,.02,.01),'#3a588a',[0,.68,.184]],[rb(.51,.2,.33,.06),'#4a6fa8',[0,.53,0]]],H:[[cy(.41,.43,.03,28),'#ecc872',[0,.17,-.01],[-.06,0,0]],[cy(.23,.3,.22,24),'#ecc872',[0,.29,-.02]],[cy(.3,.305,.06,24),'#c0503a',[0,.2,-.02]]]}),
    painter:()=>({wear:'#ffffff',pants:'#5a6a86',B:[...[['#e2502f',-.12,.8],['#3fa9e0',.1,.7],['#ffcf3d',-.04,.62],['#6cb552',.15,.86]].map(([c2,x,y])=>[sp(.035,10,8),c2,[x,y,.16],[0,0,0],[1.2,1,.3]]),[to(.13,.035),'#e2502f',[0,1,0],[1.57,0,0]]],H:[[sp(.3,22,14),'#3a4a86',[.05,.25,-.02],[0,0,-.2],[1.12,.42,1.1]],[cy(.02,.02,.06),'#3a4a86',[.09,.39,-.02]]],A:[[cy(.013,.02,.28,8),'#c98552',[.03,-.4,.12],[1.2,0,0]],[sp(.03),'#e2502f',[.03,-.35,.26]]]}),
    athlete:()=>({wear:'#2fb36a',pants:'#22303a',B:[[bx(.04,.44,.325),'#ffffff',[-.24,.72,0]],[bx(.04,.44,.325),'#ffffff',[.24,.72,0]],[rb(.14,.16,.012,.005),'#ffffff',[0,.76,.163]]],H:[[to(.305,.03),'#e2502f',[0,.12,-.01],[1.4,0,0]]],A:[[cy(.045,.045,.2,14),'#4bb4e6',[.03,-.38,.08]],[cy(.03,.03,.05,12),'#ffffff',[.03,-.26,.08]]]}),
    dad:()=>({wear:pickR(['#5c9e6a','#3f7fb8','#d98a4a'],o.h2),pants:'#6b5a45',B:[sh(.86,'#fff6e6',.05),sh(.74,'#fff6e6',.05)],H:[[sp(.2,18,12),o.hair,[0,-.12,.13],[0,0,0],[1.1,.62,.72]],[sp(.06,12,8),'#e0907a',[0,-.085,.275],[0,0,0],[1,.35,.4]],[sp(.03),o.skin,[0,-.045,.292]]]}) };
  return K0[r]?K0[r]():null;
}
function makeHuman(o) { const kit=o.role?roleKit(o.role,o):null; if (kit) o={...o,...kit,style:kit.style??(o.style===2&&!/doctor|athlete|dad|office/.test(o.role)?3:o.style),hat:-1}; const tc=o.trim||o.apron;   /* o:{skin,hair,wear,pants,apron,hat,style} */
  const g=new T3.Group(), k=new T3.Group(), pv=(y,x,parts)=>{ const m=mesh(parts); m.position.set(x,y,0); k.add(m); return m; }; g.add(k);
  const B=[[rb(.5,.56,.32,.15),o.wear,[0,.72,0]],[rb(.46,.16,.3,.07),o.pants,[0,.46,0]],[cy(.07,.08,.12),o.skin,[0,1.02,0]]];
  if (o.apron) B.push([rb(.4,.5,.08,.04),o.apron,[0,.64,.15]],[rb(.2,.13,.04,.02),'#fff4e0',[0,.56,.2]],[bx(.05,.24,.35),o.apron,[-.14,.92,.0]],[bx(.05,.24,.35),o.apron,[.14,.92,.0]],...bolt(0,.56,.216,.55,tc)); if (o.trim) B.push(...bolt(0,.72,-.178,1.55,'#fff4e0'),[bx(.42,.05,.02),'#fff4e0',[0,.5,-.165]]);
  if (kit) { B.push(...(kit.B||[])); if (kit.skirt) B.push([cy(.24,.36,.36,22),kit.skirtC||o.wear,[0,.4,0],[0,0,0],[1,1,.8]]); }
  g.body=mesh(B); k.add(g.body);
  const H=[[sp(.29,26,18),o.skin,[0,0,0],[0,0,0],[1,.96,.95]],[sp(.04),'#231a1c',[-.105,-.005,.262],[0,0,0],[.85,1.25,.5]],[sp(.04),'#231a1c',[.105,-.005,.262],[0,0,0],[.85,1.25,.5]],
    [sp(.012),'#fff',[-.095,.02,.285]],[sp(.012),'#fff',[.115,.02,.285]],[sp(.045),'#f08f7f',[-.18,-.085,.21],[0,0,0],[1,.6,.4]],[sp(.045),'#f08f7f',[.18,-.085,.21],[0,0,0],[1,.6,.4]],
    [new T3.TorusGeometry(.045,.011,6,12,Math.PI),'#8a3b35',[0,-.075,.262],[0,0,Math.PI]],[sp(.028),o.skin,[0,-.045,.285]],
    [new T3.SphereGeometry(.31,24,12,0,7,0,1.5),o.hair,[0,.03,-.03],[-.42,0,0]]];
  if (o.style===1) H.push([sp(.2),o.hair,[0,-.1,-.2],[0,0,0],[1.25,1.5,.7]]);
  if (o.style===2) H.push([sp(.12),o.hair,[0,.3,-.12]]);
  if (o.style===3) H.push([sp(.1),o.hair,[-.29,-.05,-.05],[0,0,0],[.8,1.3,.8]],[sp(.1),o.hair,[.29,-.05,-.05],[0,0,0],[.8,1.3,.8]]);
  const brows=()=>{ for (const s of [-1,1]) H.push([rb(.085,.022,.03,.01),o.hair,[s*.105,.075,.262],[0,s*.35,-s*.1]]); };
  if (o.style===4) { brows(); for (let i=0;i<6;i++) H.push([sp(.085,12,10),o.hair,[-.17+i*.068,.225+Math.sin(i*.65)*.045,.165],[0,0,-.5],[1.15,.75,1]]); H.push([sp(.13),o.hair,[.06,.28,.03],[0,0,-.3],[1.4,.6,1.2]]); }            /* Ian: copete de lado */
  if (o.style===5) { brows(); for (let i=0;i<13;i++) { const a=i*2.4, q=.05+i*.016; H.push([sp(.075,12,10),o.hair,[Math.cos(a)*q,.3-q*.25,Math.sin(a)*q-.01]]); } for (let i=0;i<5;i++) H.push([sp(.06,12,10),o.hair,[-.15+i*.075,.225,.17]]); for (const s of [-1,1]) H.push([rb(.03,.13,.07,.014),o.hair,[s*.277,.0,.05]]); }   /* Omar: pelo corto ondulado */
  if (o.style===6) { H.push([sp(.25),o.hair,[0,-.17,-.13],[0,0,0],[1.2,1.55,.7]]); for (const s of [-1,1]) H.push([sp(.09),o.hair,[s*.265,-.16,.03],[0,0,s*.08],[.75,2.4,.9]],[sp(.12),o.hair,[s*.12,.2,.14],[0,0,-s*.55],[1.45,.6,.9]],[rb(.075,.016,.03,.007),o.hair,[s*.105,.075,.264],[0,s*.35,-s*.18]],[bx(.03,.012,.01),'#231a1c',[s*.145,.03,.262],[0,0,s*.6]],[sp(.02),'#ffcf3d',[s*.295,-.09,.08]]); H.push([sp(.032),'#d8475c',[0,-.09,.268],[0,0,0],[1.2,.5,.5]]); }   /* Scar: pelo largo y aretes */
  if (o.hat===0) for (const s of [-1,1]) H.push([sp(.1),tc,[s*.22,.25,0],[0,0,0],[1,1,.6]],[sp(.06),'#ffe1cf',[s*.22,.25,.045],[0,0,0],[1,1,.5]]);
  if (o.hat===1) H.push([new T3.SphereGeometry(.325,20,10,0,7,0,1.4),tc,[0,.06,-.01],[-.12,0,0]],[cy(.2,.2,.03),tc,[0,.13,.27],[.12,0,0],[1,1,.9]]);
  if (o.hat===2) for (const s of [-1,1]) H.push([sp(.11),tc,[s*.1,.31,.06],[0,0,s*.5],[1.1,.75,.5]],[sp(.045),'#fff4e0',[0,.3,.08]]);
  if (o.hat===3) { H.push([cy(.17,.16,.09,20),'#ffc933',[0,.31,0]]); for (let i=0;i<6;i++) H.push([cn(.045,.11,8),'#ffc933',[Math.cos(i*1.047)*.15,.4,Math.sin(i*1.047)*.15]]); }
  if (o.hat===4) H.push([cy(.2,.19,.14),'#ffffff',[0,.33,-.02]],[sp(.25),'#ffffff',[0,.46,-.02],[0,0,0],[1,.62,1]]);
  if (kit) H.push(...(kit.H||[])); g.head=pv(1.27,0,H);
  const arm=s=>[[rb(.14,.36,.15,.07),o.wear,[s*.02,-.14,0]],[sp(.075),o.skin,[s*.03,-.34,0]]], leg=[[rb(.17,.34,.19,.07),o.pants,[0,-.17,0]],[rb(.19,.12,.28,.055),'#3a2c2c',[0,-.36,.035]]];
  g.al=pv(.93,-.31,arm(-1)); g.ar=pv(.93,.31,[...arm(1),...(kit&&kit.A||[])]); g.ll=pv(.42,-.12,leg); g.lr=pv(.42,.12,leg); g.k=k; g.ph=Math.random()*9;
  return g;
}
function poseHuman(o,t,mv,carry,work) {
  const s=Math.sin(t*11+o.ph);
  o.ll.rotation.x=mv?s*.8:0; o.lr.rotation.x=mv?-s*.8:0; o.k.position.y=mv?Math.abs(Math.cos(t*11+o.ph))*.05:Math.sin(t*2+o.ph)*.006;
  o.al.rotation.x=carry?-1.35:work?-1.1+Math.sin(t*15)*.4:mv?-s*.7:0; o.ar.rotation.x=carry?-1.35:work?-1.1-Math.sin(t*15)*.4:mv?s*.7:0;
  o.al.rotation.z=carry?.18:-.12; o.ar.rotation.z=carry?-.18:.12; o.head.rotation.z=mv?s*.03:Math.sin(t*1.1+o.ph)*.03;
}
const customerLook=k=>{ const r=n=>hash(k,n,3); return {skin:pickR(SKIN,r(1)),hair:pickR(HAIR,r(2)),wear:pickR(WEAR,r(3)),pants:pickR(['#38455a','#6b5144','#4d4a58','#7d8a94'],r(4)),style:r(5)*4|0,hat:-1,role:ROLES[k%ROLES.length],h2:r(6)}; };
const pickR=(a,r)=>a[Math.min(a.length-1,r*a.length|0)];
const KIDS=['Ian','Omar','Scar','Lily','Mia','Sam','Ruby','Kai'];
const playerLook=p=>({skin:SKIN[[0,1,2,0,1,3,0,2][p.c]],hair:HAIR[[2,0,0,1,2,0,5,1][p.c]],wear:PCOL[p.c],trim:PCOL[p.c],pants:['#33415c','#2f3640','#4a3f63'][p.c]||'#3c4a63',apron:'#fff4e0',hat:[-1,-1,-1,2,4,1,2,0][p.c],style:[4,5,6,1,3,0,1,0][p.c]});

/* --- productos --- */
const PCOLR={food:'#e2502f',toy:'#1fa3a3',can:'#f0b323',bed:'#e27aa4',scratch:'#8f6bc9'};
const G={}, PROP={};
function buildGeo() {
  /* productos para erizos: comida, rueda, bebedero, camita y casita */
  const hog=(x,y,z,k)=>[[sp(.1*k,16,12),'#8a5a3c',[x,y,z],[0,0,0],[1.2,.95,.35]],[sp(.062*k,12,10),'#ffe0b8',[x+.075*k,y-.02*k,z+.012*k],[0,0,0],[1.1,.9,.5]],[sp(.014*k,8,6),'#2a1a20',[x+.142*k,y-.018*k,z+.03*k]],[sp(.011*k,8,6),'#2a1a20',[x+.085*k,y+.008*k,z+.045*k]]];
  G.food=merge([[rb(.3,.36,.17,.045),'#e2502f',[0,.18,0]],[rb(.31,.05,.1,.02),'#ffcf3d',[0,.365,0]],[rb(.24,.2,.02,.01),'#fff3d9',[0,.19,.083]],...hog(-.02,.2,.096,.85)]);
  G.toy=merge([[to(.165,.022),'#1fa3a3',[0,.205,.06]],[to(.165,.022),'#1fa3a3',[0,.205,-.06]],...Array.from({length:14},(_,i)=>{ const a=i*.4488; return [rb(.062,.012,.13,.005),i%2?'#ffc933':'#fff6e2',[Math.cos(a)*.165,.205+Math.sin(a)*.165,0],[0,0,a+1.57]]; }),...[0,1,2].map(i=>[bx(.32,.018,.012),'#1fa3a3',[0,.205,-.06],[0,0,i*1.047]]),[cy(.03,.03,.05),'#ffc933',[0,.205,-.075],[1.57,0,0]],[bx(.03,.2,.02),'#e2502f',[-.06,.1,-.1],[0,0,-.35]],[bx(.03,.2,.02),'#e2502f',[.06,.1,-.1],[0,0,.35]],[rb(.3,.03,.24,.012),'#e2502f',[0,.015,-.01]]]);
  G.can=merge([[cy(.1,.1,.24,18),'#8fd8f5',[0,.23,0]],[cy(.102,.102,.13,18),'#4bb4e6',[0,.17,0]],[sp(.1,18,10),'#8fd8f5',[0,.35,0],[0,0,0],[1,.45,1]],[cy(.108,.108,.055,18),'#f0b323',[0,.095,0]],[cn(.09,.05,16),'#f0b323',[0,.05,0],[3.14,0,0]],[cy(.02,.02,.15,10),'#c7cfd4',[0,.035,.06],[1.1,0,0]],[sp(.022,10,8),'#e2502f',[0,.012,.125]],[rb(.12,.11,.02,.008),'#ffffff',[0,.24,.095]],[sp(.03,10,8),'#4bb4e6',[0,.232,.106],[0,0,0],[1,1.15,.3]],[cn(.024,.045,10),'#4bb4e6',[0,.27,.106],[0,0,0],[1,1,.3]]]);
  G.bed=merge([[to(.145,.062),'#e27aa4',[0,.07,0],[1.57,0,0],[1,1,1.15]],[cy(.15,.15,.05,22),'#fff0f5',[0,.045,0]],[rb(.17,.055,.1,.027),'#ffffff',[0,.09,-.05]],...[0,1,2,3,4,5].map(i=>[sp(.02,8,6),'#ffffff',[Math.cos(i*1.047+.5)*.15,.137,Math.sin(i*1.047+.5)*.15]])]);
  G.scratch=merge([[rb(.32,.2,.26,.02),'#c9955c',[0,.12,0]],[bx(.24,.025,.34),'#8f6bc9',[-.095,.285,0],[0,0,.62]],[bx(.24,.025,.34),'#8f6bc9',[.095,.285,0],[0,0,-.62]],[bx(.2,.1,.24),'#c9955c',[0,.24,0]],[cy(.075,.075,.02,20),'#4a2f22',[0,.115,.13],[1.57,0,0]],[bx(.15,.085,.02),'#4a2f22',[0,.075,.13]],[sp(.028,10,8),'#ffcf3d',[0,.245,.128],[0,0,0],[1,1,.4]],[rb(.38,.03,.34,.01),'#6cb552',[0,.012,0]]]);
  const box=(c)=>merge([[rb(.62,.5,.52,.03),'#cf9b62',[0,.25,0]],[bx(.63,.02,.12),'#ecd3ab',[0,.5,0]],[bx(.12,.2,.01),'#ecd3ab',[0,.42,.262]],[bx(.4,.18,.012),c,[0,.2,.262]],[bx(.012,.18,.34),c,[.311,.2,0]],[bx(.012,.18,.34),c,[-.311,.2,0]]]);
  for (const k in PROD) G['box_'+k]=box(PCOLR[k]);
  const bars=[]; for (let i=-2;i<3;i++) bars.push([cy(.012,.012,.26,6),'#e8ecee',[i*.075,.27,.33]]);
  G.box_cat=merge([[rb(.56,.5,.62,.1),'#27a39a',[0,.26,0]],[rb(.58,.14,.64,.05),'#f2ede2',[0,.1,0]],[bx(.42,.3,.02),'#22303a',[0,.27,.302]],...bars,[to(.1,.02),'#f2ede2',[0,.52,0]],[bx(.012,.1,.3),'#f2ede2',[.283,.33,0]],[bx(.012,.1,.3),'#f2ede2',[-.283,.33,0]]]);
  G.box_my=merge([[rb(.62,.5,.52,.05),'#8a5fc0',[0,.25,0]],[rb(.68,.12,.58,.04),'#ffcf3d',[0,.5,0]],[bx(.1,.5,.54),'#ffcf3d',[0,.25,0]],...[-1,1].map(k=>[sp(.12),'#ffcf3d',[k*.12,.62,0],[0,0,k*.4],[1.2,.7,.6]])]);
  G.poop=merge([[to(.1,.055),'#8a5a38',[0,.05,0],[1.57,0,0]],[sp(.1),'#8a5a38',[0,.05,0],[0,0,0],[1,.55,1]],[to(.062,.046),'#9a6842',[0,.115,0],[1.57,0,0]],[sp(.05),'#9a6842',[0,.115,0]],[cn(.05,.1,14),'#a97650',[0,.185,0],[0,0,-.25]],...[-1,1].flatMap(k=>[[sp(.017),'#2a1a20',[k*.04,.085,.135]],[sp(.006),'#ffffff',[k*.04+.004,.092,.15]]])]);
  G.foam=merge(Array.from({length:22},(_,i)=>{ const a=i*2.4, y=.08+(i/22)*.36, q=.25-Math.abs(y-.2)*.32; return [sp(.07+hash(i,1,1)*.05,10,8),i%5?'#ffffff':'#d9f3ff',[Math.cos(a)*q,y,Math.sin(a)*q*1.15-.03]]; }));
  PROP.sponge=[[rb(.24,.11,.15,.04),'#ffd23d',[0,-.4,.1]],[rb(.24,.04,.15,.02),'#5fc06a',[0,-.35,.1]],[sp(.05),'#ffffff',[-.07,-.47,.12]],[sp(.06),'#ffffff',[.05,-.47,.08]]];
  PROP.shovel=[[cy(.018,.018,.42,8),'#c98552',[0,-.42,.16],[-1.25,0,0]],[rb(.2,.03,.2,.012),'#4fb8e0',[0,-.49,.42],[.1,0,0]],[rb(.2,.08,.025,.01),'#4fb8e0',[0,-.46,.32]]];
  PROP.mop=[[cy(.018,.018,.8,8),'#c98552',[0,-.45,.22],[-.75,0,0]],...[-2,-1,0,1,2].map(k=>[sp(.055),k%2?'#ffffff':'#d9f3ff',[k*.045,-.75,.5],[0,0,0],[.7,1,1]])];
  PROP.trash=[[sp(.17),'#5a6a78',[0,-.52,.08],[0,0,0],[1,1.05,1]],[cn(.07,.1),'#5a6a78',[0,-.36,.08]],[to(.035,.012),'#ffcf3d',[0,-.38,.08],[1.57,0,0]]];
  PROP.kibble=[[rb(.27,.4,.17,.05),'#e2502f',[0,-.38,.16],[2.3,0,0]],[bx(.18,.13,.01),'#fff3d9',[0,-.3,.23],[2.3,0,0]]];
  PROP.hammer=[[cy(.02,.02,.42,8),'#c98552',[0,-.4,.18],[-1.4,0,0]],[rb(.12,.13,.24,.03),'#8c98a2',[0,-.42,.38],[0,1.57,0]]];
  PROP.brush=[[rb(.09,.03,.2,.012),'#c98552',[0,-.4,.1]],[rb(.08,.04,.16,.01),'#ffffff',[0,-.43,.1]]];
  for (const k in PROP) PROP[k]=merge(PROP[k]);
  G.hair=merge([[sp(.26),'#8a5a35',[0,.0,0],[0,0,0],[1.2,.16,.9]],[sp(.13),'#a06d43',[.24,.0,.16],[0,0,0],[1,.25,1]],[sp(.1),'#a06d43',[-.26,.0,-.12],[0,0,0],[1,.25,1]]]);
}
/* --- tienda --- */
const GUIDE={}, ZC={track:'#e2603a',soccer:'#3f9a45',pool:'#2f94c4',moon:'#5a4aa8',garden:'#6a9a35',art:'#d9668a',dance:'#8a3fa0',kitchen:'#c9682f',beach:'#1f9aa8'}; let ballO, disco, tiles, tileAt=0, wallW; const cols=[], zoneG={}, plotG={};
function buildZones(OUT) {
  let P; const mat=(k,c,h=.06)=>{ const o=ZONES[k]; P=OUT[k]=[]; P.push([rb(o.w+.1,h,o.d+.1,.02),ZC[k],[o.x,.01,o.z]],[rb(o.w-.12,h,o.d-.12,.02),c,[o.x,.016,o.z]]); return o; };
  { const o=mat('soccer','#6cc36a'), y=.055, W='#ffffff'; for (let i=0;i<5;i+=2) P.push([bx(o.w-.14,.006,o.d/5),'#62b860',[o.x,y-.006,o.z-o.d/2+(i+.5)*o.d/5]]);
    P.push([bx(o.w-.2,.008,.05),W,[o.x,y,o.z]],[new T3.TorusGeometry(.55,.025,4,30),W,[o.x,y,o.z],[1.57,0,0],[1,1,.15]]); for (const k of [-1,1]) { const z=o.z+k*(o.d/2-.12); P.push([bx(.06,.008,o.d-.2),W,[o.x+k*(o.w/2-.12),y,o.z]],[bx(o.w-.2,.008,.05),W,[o.x,y,z]],[bx(1.7,.008,.05),W,[o.x,y,z-k*.7]],...[-.66,.66].flatMap(x=>[[cy(.045,.045,.78),W,[o.x+x,.42,z]],[bx(.05,.008,.7),W,[o.x+x*1.29,y,z-k*.35]]]),[cy(.045,.045,1.4),W,[o.x,.8,z],[0,0,1.57]]); for (let i=0;i<9;i++) P.push([bx(.012,.74,.012),'#e8f3ea',[o.x-.6+i*.15,.42,z+k*.02]]); for (let i=0;i<4;i++) P.push([bx(1.3,.012,.012),'#e8f3ea',[o.x,.16+i*.17,z+k*.02]]); } }
  { const o=mat('pool','#f6ead2'); for (const k of [-1,1]) P.push([rb(.24,.26,o.d-.1,.11),'#ffffff',[o.x+k*(o.w/2-.16),.12,o.z]],[rb(o.w-.1,.26,.24,.11),'#ffffff',[o.x,.12,o.z+k*(o.d/2-.16)]]); for (let i=0;i<9;i++) P.push([bx(.5+hash(i,1,4)*.4,.004,.03),'#a8e4fa',[o.x-1+hash(i,2,4)*2,.143,o.z-1.7+i*.42]]);
    P.push([to(.26,.1),(x,y,z)=>Math.sin(Math.atan2(z-o.z+.9,x-o.x-.6)*4)>0?'#ff8a3d':'#ffffff',[o.x+.6,.17,o.z-.9],[1.57,0,0]],[sp(.2),'#ffd23d',[o.x-.65,.24,o.z+1.1],[0,0,0],[1.1,.75,1.3]],[sp(.13),'#ffd23d',[o.x-.65,.45,o.z+1.27]],[cn(.04,.1),'#ff8a3d',[o.x-.65,.44,o.z+1.43],[1.57,0,0]],[sp(.018),'#222',[o.x-.7,.48,o.z+1.38]],[sp(.018),'#222',[o.x-.6,.48,o.z+1.38]]); for (const k of [-.18,.18]) P.push([tube([[o.x+k,.1,o.z+1.95],[o.x+k,.7,o.z+2.05],[o.x+k,.75,o.z+2.3],[o.x+k,.1,o.z+2.4]],.03),'#c7cfd4']); }
  { const o=mat('moon','#2f2a63'); for (let i=0;i<34;i++) P.push([cy(.025+hash(i,1,9)*.03,.03,.008,5),'#fff3b0',[o.x-1.45+hash(i,2,9)*2.9,.053,o.z-2.15+hash(i,3,9)*4.3]]); P.push([to(1.28,.1),(x,y,z)=>Math.sin(Math.atan2(z-o.z,x-o.x)*8)>0?'#ffcf3d':'#ff7f6b',[o.x,.32,o.z],[1.57,0,0]],[cy(1.22,1.22,.03,36),'#4d63c9',[o.x,.29,o.z]],[cy(.4,.4,.034,30),'#8fa2ff',[o.x,.29,o.z]]); for (let i=0;i<8;i++) P.push([cy(.05,.05,.3),'#c7cfd4',[o.x+Math.cos(i*.785)*1.28,.15,o.z+Math.sin(i*.785)*1.28]]);
    P.push([cy(.2,.24,.7,20),'#ffffff',[o.x+1.15,.5,o.z-1.85]],[cn(.21,.36,20),'#ff7f6b',[o.x+1.15,1.03,o.z-1.85]],[cy(.09,.09,.02),'#7fd6ff',[o.x+1.15,.62,o.z-1.63],[1.57,0,0]],...[0,2.1,4.2].map(a=>[rb(.05,.26,.2,.02),'#ff7f6b',[o.x+1.15+Math.sin(a)*.25,.2,o.z-1.85+Math.cos(a)*.25],[0,a,0]]),[sp(.32),'#ffb52e',[o.x-1.45,2.5,-6.6]],[to(.48,.04),'#fff0d6',[o.x-1.45,2.5,-6.6],[1.2,.3,0]]); }
  { const o=mat('garden','#a8cf6a'); for (const [k,z] of [[0,2.35],[1,4.1]]) { P.push([rb(2.5,.24,.6,.05),'#a4673f',[o.x,.12,z]],[rb(2.36,.05,.46,.02),'#5b3a28',[o.x,.235,z]]); for (let i=0;i<7;i++) { const x=o.x-1.02+i*.34; if (k) P.push([cy(.012,.016,.32,6),'#4f9e52',[x,.42,z]],...[0,1,2,3,4].map(j=>[sp(.055),RAIN[i%6],[x+Math.cos(j*1.257)*.07,.6,z+Math.sin(j*1.257)*.07],[0,0,0],[1,.6,1]]),[sp(.045),'#fff3b0',[x,.61,z]]); else P.push([cn(.07,.16,10),'#ff8a3d',[x,.28,z],[Math.PI,0,0]],...[0,1,2].map(j=>[cn(.03,.24,6),'#5cae57',[x+(j-1)*.04,.45,z],[0,0,-(j-1)*.35]])); } }
    P.push([cy(.13,.15,.24,18),'#4fb8e0',[o.x+1.3,.17,o.z+.05]],[cy(.02,.03,.26,8),'#4fb8e0',[o.x+1.12,.24,o.z+.05],[0,0,.8]],[to(.1,.018),'#3a94bb',[o.x+1.42,.24,o.z+.05]]); for (let i=0;i<8;i++) P.push([rb(.12,.36,.05,.02),'#ffffff',[o.x-1.4+i*.4,.2,o.z+2.3]]); P.push([bx(3.05,.05,.03),'#ffffff',[o.x,.24,o.z+2.32]]); }
  { const o=mat('art','#fff6ea'); for (let i=0;i<20;i++) P.push([cy(.07+hash(i,5,1)*.14,.1,.008,12),RAIN[i%6],[o.x-1.35+hash(i,6,1)*2.7,.053,o.z-2+hash(i,7,1)*4.2],[0,i,0],[1,1,.7]]);
    [-1,0,1].forEach((k,i)=>{ const x=o.x+k, z=1.5; P.push(...[-.22,.22].map(q=>[cy(.022,.022,1,8),'#a4673f',[x+q,.48,z],[-.12,0,q*.35]]),[rb(.72,.6,.05,.02),'#ffffff',[x,.72,z+.06],[-.12,0,0]]);
      const at=(a,b,g,c,s2)=>[g,c,[x+a,.72+b,z+.095-b*.12],[-.12,0,0],s2]; if (i===0) P.push(at(0,-.17,bx(.62,.16,.012),'#6cc36a'),at(.16,.12,cy(.08,.08,.012),'#ffcf3d',[1,1,1])); if (i===0) P.push([sp(.08),'#ffcf3d',[x+.16,.84,z+.09],[0,0,0],[1,1,.2]]); if (i===1) for (let j=0;j<6;j++) P.push([sp(.09),RAIN[j],[x-.2+(j%3)*.2,.62+(j/3|0)*.2,z+.1-(j/3|0)*.02],[0,0,0],[1,1,.2]]); if (i===2) P.push([sp(.15),'#ff7f6b',[x-.055,.77,z+.09],[0,0,.5],[.75,1,.15]],[sp(.15),'#ff7f6b',[x+.055,.77,z+.09],[0,0,-.5],[.75,1,.15]]); });
    for (let i=0;i<5;i++) P.push([cy(.12,.1,.2,16),'#dfe6ea',[o.x-1+i*.5,.13,o.z+1.95]],[cy(.105,.105,.02,16),RAIN[i],[o.x-1+i*.5,.235,o.z+1.95]]); }
  { const o=mat('dance','#2a2d44'); P.push([rb(1.9,.8,.6,.08),'#8a3fa0',[o.x,.4,1.35]],[rb(2,.07,.7,.03),'#2a2d44',[o.x,.83,1.35]],...[-.5,.5].flatMap(k=>[[cy(.24,.24,.03,26),'#14151f',[o.x+k,.88,1.35]],[cy(.08,.08,.035,20),k<0?'#ffcf3d':'#ff7f6b',[o.x+k,.885,1.35]]]),...[-1.35,1.35].flatMap(k=>[[rb(.5,1.1,.45,.06),'#14151f',[o.x+k,.55,1.3]],[cy(.16,.16,.02,22),'#5a5f7a',[o.x+k,.38,1.535],[1.57,0,0]],[cy(.1,.1,.02,20),'#5a5f7a',[o.x+k,.8,1.535],[1.57,0,0]]]),...[-1.62,1.62].map(k=>[cy(.035,.035,2.5),'#c7cfd4',[o.x+k,1.25,1.12]]),[cy(.035,.035,3.28),'#c7cfd4',[o.x,2.5,1.12],[0,0,1.57]],...[-1.2,-.6,.6,1.2].map((k,i)=>[cn(.1,.16,10),RAIN[i],[o.x+k,2.38,1.14]]),[cy(.012,.012,.3),'#c7cfd4',[o.x,2.35,1.12]]); }
  { const o=mat('kitchen','#fbe6cf'); for (let i=0;i<4;i++) for (let j=0;j<6;j++) if ((i+j)%2) P.push([bx(.76,.008,.73),'#f0b98a',[o.x-1.16+i*.77,.05,o.z-1.86+j*.74]]);
    P.push([rb(2.6,.8,.7,.05),'#ffffff',[o.x,.4,-5.3]],[rb(2.7,.08,.8,.03),'#a4673f',[o.x,.84,-5.3]],[rb(.8,.52,.04,.03),'#39424e',[o.x-.7,.4,-4.94]],[bx(.6,.3,.02),'#ffb03d',[o.x-.7,.38,-4.92]],[cy(.2,.18,.22,22),'#c7cfd4',[o.x-.75,.99,-5.3]],[cy(.18,.18,.02,22),'#ff7f6b',[o.x-.75,1.09,-5.3]],[rb(.5,.05,.4,.02),'#e8c89a',[o.x+.15,.9,-5.25]],...[0,1,2].map(i=>[cy(.075,.075,.035,14),'#c98238',[o.x+.02+i*.13,.945,-5.25]]),[cy(.17,.1,.16,20),'#4fb8e0',[o.x+.85,.96,-5.3]],[sp(.15),'#fff3d9',[o.x+.85,1.02,-5.3],[0,0,0],[1,.5,1]]);
    for (const [k,c] of [[-1.1,'#e2502f'],[0,'#ffc933'],[1.1,'#5cae57']]) P.push([cy(.34,.34,.06,26),'#fff6e2',[o.x+k,.3,o.z+1.55]],[cy(.05,.05,.28),'#a4673f',[o.x+k,.15,o.z+1.55]],[cn(.17,.14,18),c,[o.x+k,.4,o.z+1.55]],[sp(.045),'#ffffff',[o.x+k,.49,o.z+1.55]]); }
  { const o=mat('beach','#f7dfa6'); P.push([bx(.1,.016,o.d-.2),'#ffffff',[o.x+.86,.057,o.z]]); for (let i=0;i<9;i++) P.push([sp(.06),pick(['#ff9dbd','#ffffff','#ffb03d']),[o.x-1.2+hash(i,4,2)*1.9,.06,o.z-1.9+hash(i,5,2)*3.8],[0,0,0],[1.2,.5,1]]);
    P.push([tube([[-23.75,0,1.2],[-23.8,.8,1.25],[-23.65,1.6,1.35]],.085),'#a4673f'],...[0,1,2,3,4,5].map(i=>[sp(.42,12,8),i%2?'#5cae57':'#3f8f4a',[-23.65+Math.cos(i*1.05)*.36,1.62,1.35+Math.sin(i*1.05)*.36],[Math.sin(i*1.05)*.4,-i*1.05,-.32],[1,.14,.34]]),[sp(.08),'#7b4a33',[-23.55,1.52,1.42]],
      [cy(.03,.03,1.5),'#ffffff',[o.x-.8,.75,o.z+1.5]],[cn(.85,.36,8),(x,y,z)=>Math.sin(Math.atan2(z-o.z-1.5,x-o.x+.8)*4)>0?'#ff7f6b':'#ffffff',[o.x-.8,1.55,o.z+1.5]],[rb(.55,.3,.38,.05),'#a4673f',[o.x-.1,.2,o.z+1.75]],[rb(.55,.14,.38,.06),'#8a5230',[o.x-.1,.42,o.z+1.66],[-.6,0,0]],[bx(.44,.06,.28),'#ffcf3d',[o.x-.1,.35,o.z+1.76]],...[-.16,.16].map(k=>[cy(.1,.13,.26,14),'#eccb86',[o.x-.35+k*1.3,.18,o.z-1.55]]),[cy(.13,.17,.4,14),'#eccb86',[o.x-.35,.24,o.z-1.65]],[cn(.05,.12,8),'#ff5b35',[o.x-.35,.5,o.z-1.65]]); }
}
const FX={}; let DMO=null; /* DMO: lo que se está arrastrando en modo decoración */
let WG; /* local, calle y zonas: se arma en grande y se encoge a escala K */
let R, SC, CAM, SUN, HEMI, stat, upObj={}, inst={}, feederFill, signMesh, robotO;
function shelfGeo(x,z,c,isl) {
  const p=[[rb(2.3,.16,.9,.04),'#7b4a33',[x,.1,z]],[rb(.1,1.75,.86,.03),'#a4673f',[x-1.11,.9,z]],[rb(.1,1.75,.86,.03),'#a4673f',[x+1.11,.9,z]],[bx(2.2,1.7,.06),'#f4dfbd',[x,.9,z-.38]],
    [rb(2.2,.07,.8,.02),'#c98552',[x,.62,z]],[rb(2.2,.07,.62,.02),'#c98552',[x,1.16,z-.08]],[rb(2.4,.36,.16,.06),c,[x,1.86,z+(isl?.05:.1)]]];
  return p;
}
function initView(cv) {
  R=new T3.WebGLRenderer({canvas:cv,antialias:true,powerPreference:'high-performance',preserveDrawingBuffer:false});
  R.shadowMap.enabled=true; R.shadowMap.type=T3.PCFSoftShadowMap; R.outputColorSpace=T3.SRGBColorSpace;
  SC=new T3.Scene(); WG=new T3.Group(); SC.add(WG); CAM=new T3.PerspectiveCamera(38,1,.5,90);
  HEMI=new T3.HemisphereLight('#fbf6f0','#c08e6c',1.62); SC.add(HEMI);
  SUN=new T3.DirectionalLight('#fff0d0',2.1); SUN.position.set(9,17,11); SUN.castShadow=true; SUN.shadow.mapSize.set(2048,2048);
  Object.assign(SUN.shadow.camera,{left:-15,right:15,top:14,bottom:-13,near:1,far:46}); SUN.shadow.bias=-.0006; SUN.shadow.normalBias=.03; SC.add(SUN);
  buildGeo();
  const P=[], wall='#1f8a86', wall2='#17706e';
  /* piso */
  const PF=[]; for (let i=0;i<18;i++) for (let j=0;j<14;j++) PF.push([bx(1,.1,1),(i+j)%2?'#fbe9cf':'#f4c9a8',[i-8.5,-.05,j-6.5]]);
  const OUT={}; buildZones(OUT);
  P.push([rb(6.3,.06,6.1,.02),'#f2a33a',[-5.65,.02,-3.65]],[rb(5.9,.07,5.7,.02),'#ffd27a',[-5.65,.022,-3.65]]);
  { const P=OUT.track=[], seg=44, el=(k,i)=>[TRACK.x+Math.cos(i/seg*6.2832)*(TRACK.a+k),TRACK.z+Math.sin(i/seg*6.2832)*(TRACK.b+k)];
    for (let i=0;i<seg;i++) for (const [k,w,c,y] of [[0,.72,'#e2603a',.064],[.36,.05,'#fff6e2',.067],[-.36,.05,'#fff6e2',.067]]) { const [x,z]=el(k,i),[x2,z2]=el(k,i+1); P.push([bx(Math.hypot(x2-x,z2-z)+.06,.008,w),c,[(x+x2)/2,y,(z+z2)/2],[0,-Math.atan2(z2-z,x2-x),0]]); }
    for (let i=0;i<6;i++) for (let j=0;j<2;j++) P.push([bx(.12,.01,.12),(i+j)%2?'#2c2430':'#ffffff',[TRACK.x-.06+j*.12,.07,TRACK.z+TRACK.b-.3+i*.12]]);
    P.push([STAR,'#f2a33a',[TRACK.x,.06,TRACK.z],[-Math.PI/2,0,0],[6,6,.6]]); }
  P.push([rb(2.9,.05,3.6,.02),'#8b8f97',[7.7,.02,2.8]]); for (let i=0;i<5;i++) P.push([bx(.3,.012,.5),'#ffc933',[6.55+i*.58,.05,1.15],[0,.5,0]],[bx(.3,.012,.5),'#ffc933',[6.55+i*.58,.05,4.42],[0,.5,0]]);
  P.push([rb(2,.03,1,.01),'#b5432f',[5.5,.015,6.2]]);
  stat=mesh(P,1); stat.castShadow=false; WG.add(stat); WG.add(kmesh(PF,MFLOOR));
  const Q=[];
  Q.push([bx(18.2,3.2,.2),wall,[.1,1.6,-7.1]],[bx(18.2,.9,.06),wall2,[.1,.45,-6.98]],[bx(18.2,.08,.1),'#fff0d6',[.1,.92,-6.97]]);
  for (const [x,q] of [[9.1,-1]]) Q.push([bx(.2,3.2,14.2),wall,[x,1.6,0]],[bx(.06,.9,14),wall2,[x+q*.12,.45,0]],[bx(.1,.08,14),'#fff0d6',[x+q*.13,.92,0]]);
  Q.push([bx(18.3,.14,.34),'#fff0d6',[.1,3.24,-7.1]],[bx(.34,.14,14.4),'#fff0d6',[9.1,3.24,0]]);
  Q.push([rb(13.5,.55,.26,.06),wall,[-2.25,.27,7.1]],[rb(2.7,.55,.26,.06),wall,[7.75,.27,7.1]],[bx(13.5,.08,.36),'#fff0d6',[-2.25,.57,7.1]],[bx(2.7,.08,.36),'#fff0d6',[7.75,.57,7.1]]);
  for (const x of [4.5,6.5]) Q.push([rb(.24,1.5,.3,.06),'#e2502f',[x,.75,7.1]],[sp(.17),'#ffc933',[x,1.62,7.1]]);
  const FQ={reg:[],pc:[],tub:[],book:[]}; for (const k in PROD) FQ[k]=shelfGeo(PROD[k].x,PROD[k].z,PCOLR[k],PROD[k].z>-5);
  /* caja */
  FQ.reg.push([rb(2.7,.95,.86,.1),'#e2502f',[REG.x,.48,REG.z]],[rb(2.86,.1,1,.04),'#fff0d6',[REG.x,.98,REG.z]],[rb(.55,.24,.46,.05),'#39424e',[REG.x+.55,1.14,REG.z-.05]],[rb(.46,.34,.06,.03),'#27303a',[REG.x+.55,1.4,REG.z+.1],[.25,0,0]],[bx(.36,.22,.01),'#8fe3c8',[REG.x+.55,1.41,REG.z+.065],[.25,Math.PI,0]],[cy(.16,.18,.03),'#ffc933',[REG.x-.75,1.05,REG.z]],[sp(.12,16,8),'#ffc933',[REG.x-.75,1.08,REG.z],[0,0,0],[1,.75,1]]);
  for (const i of [0,4]) FQ.reg.push([cy(.055,.055,.012),'#fff0d6',[REG.x-1+i*.5,.5,REG.z+.435],[1.57,0,0]]);
  /* computadora */
  FQ.pc.push([rb(1.3,.08,1.9,.03),'#c98552',[PC.x,.78,PC.z]],[rb(1.1,.74,.1,.03),'#a4673f',[PC.x,.38,PC.z-.85]],[rb(1.1,.74,.1,.03),'#a4673f',[PC.x,.38,PC.z+.85]],[rb(.08,.62,.95,.03),'#2c3440',[PC.x-.25,1.25,PC.z]],[bx(.01,.5,.84),'#7fd6ff',[PC.x-.2,1.26,PC.z]],[rb(.1,.3,.12,.03),'#2c3440',[PC.x-.28,.9,PC.z]],[rb(.22,.03,.6,.01),'#f1ede4',[PC.x+.2,.83,PC.z]],[rb(.5,.1,.5,.05),'#1fa3a3',[PC.x+1.25,.48,PC.z]],[cy(.04,.04,.46),'#39424e',[PC.x+1.25,.23,PC.z]],[cy(.22,.24,.04),'#39424e',[PC.x+1.25,.03,PC.z]]);
  /* bañera */
  FQ.tub.push([rb(1.7,.62,1.05,.2),'#ffffff',[TUB.x,.42,TUB.z]],[rb(1.42,.06,.78,.03),'#79cdea',[TUB.x,.72,TUB.z]]);
  for (const a of [-1,1]) for (const b of [-1,1]) FQ.tub.push([sp(.09),'#ffc933',[TUB.x+a*.65,.08,TUB.z+b*.35]]);
  for (let i=0;i<9;i++) FQ.tub.push([sp(.08+hash(i,1,1)*.07),'#fdfdff',[TUB.x-.55+hash(i,2,1)*1.1,.77,TUB.z-.3+hash(i,3,2)*.55]]);
  FQ.tub.push([tube([[TUB.x+.7,.7,TUB.z-.4],[TUB.x+.7,1.5,TUB.z-.4],[TUB.x+.45,1.65,TUB.z-.25],[TUB.x+.3,1.5,TUB.z-.2]],.03),'#c7cfd4'],[cn(.12,.12),'#c7cfd4',[TUB.x+.3,1.44,TUB.z-.2]]);
  /* comedero */
  Q.push([rb(.6,.2,1.7,.09),'#1fa3a3',[FEED.x-.25,.13,FEED.z]]); 
  /* podio */
  Q.push([rb(.62,.62,.6,.05),'#ffc933',[-6.2,.31,-6.25]],[rb(.6,.42,.6,.05),'#dfe5ea',[-6.82,.21,-6.25]],[rb(.6,.3,.6,.05),'#d98a4a',[-5.58,.15,-6.25]],...bolt(-6.2,.34,-5.94,2.2,'#ffffff'),[cy(.13,.07,.16),'#ffdf6b',[-6.2,.78,-6.25]],[cy(.03,.03,.1),'#ffdf6b',[-6.2,.67,-6.25]],[to(.1,.018),'#ffdf6b',[-6.2,.79,-6.25]]);
  shopDetail(Q);
  /* cojines que bordean la zona */
  for (let i=0;i<6;i++) Q.push([rb(.86,.2,.3,.1),i%2?'#e2502f':'#fff0d6',[-7.9+i*.95,.12,-.55]]); for (const z of [-6.1,-1.3]) Q.push([rb(.3,.2,.86,.1),'#e27aa4',[-2.45,.12,z]]);
  /* cuadros y repisas de pared */
  for (const [x,c1,c2] of [[-7.7,'#ffd27a','#e2502f'],[-3.6,'#bfe8e2','#f0a010']]) Q.push([rb(1.1,1.1,.08,.03),'#fff0d6',[x,2.2,-6.95]],[bx(.92,.92,.02),c1,[x,2.2,-6.9]],...bolt(x,2.2,-6.88,4.2,c2));
  /* atril con el libro de colección */
  FQ.book.push([rb(.9,.08,.6,.03),'#7b4a33',[BOOK.x,.04,BOOK.z]],[cy(.09,.14,.72,14),'#a4673f',[BOOK.x,.4,BOOK.z]],[rb(1.02,.07,.62,.03),'#7b4a33',[BOOK.x,.82,BOOK.z],[.38,0,0]],[rb(.92,.05,.54,.02),'#c0503a',[BOOK.x,.87,BOOK.z+.01],[.38,0,0]],...[-1,1].flatMap(k=>[[rb(.42,.05,.48,.02),'#fffdf2',[BOOK.x+k*.215,.91,BOOK.z+.02],[.38,0,k*.07]],[sp(.07),k<0?'#ff8f5c':'#6cb552',[BOOK.x+k*.2,.97,BOOK.z-.08],[.38,0,0],[1,.25,1]],...[0,1].map(i=>[bx(.24,.006,.03),'#c9b79a',[BOOK.x+k*.2,.915-i*.03,BOOK.z+.1+i*.075],[.38,0,0]])]),[bx(.03,.02,.62),'#ffc933',[BOOK.x,.93,BOOK.z+.03],[.38,0,0]]);
  const fur=mesh(Q,1); WG.add(fur); for (const k in FQ) { FX[k]=new T3.Group(); FX[k].add(mesh(FQ[k],1),soft([[fixO(k).x/K,fixO(k).z/K,FIXT[k].w*(k==='book'?.8:1),FIXT[k].d]])); WG.add(FX[k]); }
  /* calle */
  const O=[], LF=[], PN=[], NB=[]; WG.add(kmesh([[bx(120,.1,3.2),'#dccfbd',[0,-.12,8.8]],[bx(120,.12,.3),'#bfb19e',[0,-.1,10.4]]],MWALK),kmesh([[bx(120,.1,8.2),'#5d616e',[0,-.2,14.5]]],MROAD),kmesh([[bx(120,.1,42),'#7dbb60',[0,-.3,-13]]],MGRASS));
  for (let i=-16;i<17;i++) if (Math.abs(i*3.4-5.35)>4.4) O.push([bx(1.6,.02,.16),'#f5e6b8',[i*3.4,-.14,14.5]]); for (let i=-29;i<30;i++) O.push([bx(.05,.02,3.04),'#c2b5a3',[i*2,-.065,8.72]]);
  for (const s of [-1,1]) {
    for (const [d,c,h,rf,k] of [[14.8,'#f0b98a',5.2,'#b5432f',1],[25,'#8fb7c9',6.4,'#39505f',4]]) { const [L,W]=nbHouse(s<0?-d-15.4:d,c,h,rf,k); NB.push(...L); PN.push(...W); }
    { const q=treeParts(s*10.6,9.7,.2+s*.1,1.02); O.push(...q.T,[rb(1.05,.07,1.05,.03),'#b8a088',[s*10.6,-.05,9.7]],[bx(.86,.02,.86),'#6b4a33',[s*10.6,-.005,9.7]]); LF.push(...q.L); }
  }
  streetDetail(O,LF); WG.add(kmesh(NB,MHOUSE,1,1),kmesh(LF,MLEAF,1,1),panes(PN),soft(PROPS.map(([k,x])=>[x,9.95,k==='planter'?1.3:.6,.6,-.06])));
  const out=mesh(O,1); WG.add(out);
  for (const k in PROD) { const m=new T3.InstancedMesh(G[k],MAT,SHELF); m.castShadow=true; m.count=0; m.frustumCulled=false; const M4=new T3.Matrix4();
    for (let i=0;i<SHELF;i++) { const row=i/10|0, c=i%10, x=PROD[k].x-.9+(c%5)*.45, z=PROD[k].z+(row?.02:.1)+(c<5?.16:-.17); M4.makeRotationY((hash(i,2,k.length)-.5)*.3); M4.setPosition(x,row?1.2:.66,z); m.setMatrixAt(i,M4); } FX[k].add(m); inst[k]=m; }
  feederFill=mesh([[rb(.42,.12,1.5,.05),(x,y,z)=>hash(x*40|0,y*9|0,z*40|0)>.5?'#a8652f':'#8a4f22']]); feederFill.position.set(FEED.x-.25,.2,FEED.z); WG.add(feederFill);
  signMesh=mesh([[cy(.05,.05,1.1),'#7b4a33',[0,.55,0]],[cy(.28,.3,.06),'#7b4a33',[0,.03,0]],[rb(.95,.5,.08,.04),'#fff0d6',[0,1.25,0]]]); signMesh.position.set(SIGN.x,0,SIGN.z-.05); WG.add(signMesh);
  /* el texto se achica solo hasta entrar completo en su cartel */
  const lbl=(t,c,w,h,fs)=>{ const cv=document.createElement('canvas'), q=h/w<.16?2:1; cv.width=512*q; cv.height=Math.round(512*q*h/w); const x=cv.getContext('2d'), F=n=>{ x.font='800 '+n+'px "Baloo 2","Trebuchet MS",sans-serif'; }; let n=Math.min(fs*q,cv.height*.8); F(n); const m=x.measureText(t).width; if (m>cv.width*.93) F(n*=cv.width*.93/m); x.fillStyle=c; x.textAlign='center'; x.textBaseline='middle'; x.fillText(t,cv.width/2,cv.height/2+n*.05); const tx=new T3.CanvasTexture(cv); tx.colorSpace=T3.SRGBColorSpace; tx.anisotropy=4; return new T3.Mesh(new T3.PlaneGeometry(w,h),new T3.MeshBasicMaterial({map:tx,transparent:true})); };
  signMesh.a=lbl('CLOSED','#b5432f',.9,.44,104); signMesh.b=lbl('OPEN','#2c7d3a',.9,.44,104); for (const l of [signMesh.a,signMesh.b]) { l.position.set(0,1.25,.05); signMesh.add(l); }
  for (const k in PROD) { const l=lbl(PROD[k].n,'#ffffff',2.2,.34,72); l.position.set(PROD[k].x,1.87,PROD[k].z+(PROD[k].z>-5?.14:.19)); FX[k].add(l); const L=lbl('Level '+PROD[k].lvl,'#7b4a33',1.6,.5,120); L.position.set(PROD[k].x,1.1,PROD[k].z+.42); FX[k].add(L); inst[k].lock=L; }
  { const l=lbl('MY BOOK','#ffffff',.95,.24,96); const m=mesh([[rb(1.05,.3,.06,.03),'#c0503a',[0,0,0]]]); m.position.set(BOOK.x,.52,BOOK.z+.3); l.position.set(0,0,.035); m.add(l); FX.book.add(m); }
  const caja=lbl('PAY HERE','#ffffff',1.6,.5,96); caja.position.set(REG.x,.5,REG.z+.46); FX.reg.add(caja);
  const logo=lbl('Prickle Park','#ffe9b8',5.4,.9,78); logo.position.set(4.7,2.7,-6.97); WG.add(logo);
  const web=lbl('SHOP','#2c3440',.84,.2,70); web.rotation.y=Math.PI/2; web.position.set(PC.x-.19,1.4,PC.z); FX.pc.add(web);
  /* cada tramo del ala nueva aparece cuando se abre; la pared del oeste se corre */
  [[-9,-13.2],[-13.2,-16.8],[-16.8,-20.9],[-20.9,-24.8]].forEach(([a,b],c)=>{ const w=a-b, x=(a+b)/2, LL=[], L=[...battens(a,b,-6.98),...bunting(a,b,3.02,-6.9,Math.round(w*2.1),c),[bx(w,3.2,.2),wall,[x,1.6,-7.1]],[bx(w,.9,.06),wall2,[x,.45,-6.98]],[bx(w,.08,.1),'#fff0d6',[x,.92,-6.97]],[bx(w,.14,.34),'#fff0d6',[x,3.24,-7.1]],[bx(w,.55,.24),wall,[x,.27,7.1]],[bx(w,.08,.36),'#fff0d6',[x,.57,7.1]]];
    for (let q=Math.floor(b);q<a;q++) { const x0=Math.max(q,b), x1=Math.min(q+1,a); if (x1-x0>.01) for (let j=0;j<14;j++) LL.push([bx(x1-x0,.1,1),(q+61+j)%2?'#f4c9a8':'#fbe9cf',[(x0+x1)/2,-.05,j-6.5]]); } cols[c]=mesh(L,1); cols[c].add(kmesh(LL,MFLOOR)); WG.add(cols[c]); });
  wallW=mesh([...Array.from({length:15},(_,i)=>[bx(.05,.78,.07),'#1c7f7c',[.135,.46,-6.6+i*.95]]),[bx(.07,.09,13.9),'#125f5d',[.13,.05,0]],[bx(.2,3.2,14.2),wall,[0,1.6,0]],[bx(.06,.9,14),wall2,[.12,.45,0]],[bx(.1,.08,14),'#fff0d6',[.13,.92,0]],[bx(.34,.14,14.4),'#fff0d6',[0,3.24,0]]],1); wallW.position.x=-9.1; WG.add(wallW);
  for (const z in ZONES) { const o=ZONES[z], n=o.z<0, y=n?1.62:.1, zz=n?-6.94:o.z-(z==='dance'||z==='art'?3.02:2.74), c=ZC[z], g=zoneG[z]=new T3.Group(); g.add(mesh(OUT[z],1)); WG.add(g);
    if (z!=='track') { const l=lbl(o.n,'#ffffff',2,.46,84); if (n) { g.add(mesh([[rb(2.1,.5,.09,.05),c,[o.x,y,zz]]])); l.position.set(o.x,y,zz+.055); } else { g.add(mesh([[rb(2.2,.09,.56,.04),'#fff0d6',[o.x,.04,zz],[.12,0,0]],[rb(2.08,.09,.46,.04),c,[o.x,.06,zz],[.12,0,0]]],1)); l.rotation.x=-1.45; l.position.set(o.x,.112,zz); } g.add(l); }
    /* terreno en venta */
    const q=plotG[z]=new T3.Group(), T=z==='track', X=o.x, Z=o.z-(T?1.1:.4), W=o.w/2-.1, D=o.d/2-.1; const E=[[rb(1.7,1,.08,.05),'#ffffff',[X,1.12,Z]],[rb(1.7,.34,.1,.05),c,[X,1.46,Z]],...[-.6,.6].map(k=>[cy(.04,.04,1),'#c98552',[X+k,.45,Z-.03]])];
    if (!T) { E.push([rb(o.w,.05,o.d,.02),'#d9c4a2',[X,.01,o.z]]); for (let i=0;i<5;i++) for (const k of [-1,1]) E.push([bx(.36,.02,.07),'#ffffff',[X-W+.18+i*(2*W-.36)/4,.045,o.z+k*D]],[bx(.07,.02,.5),'#ffffff',[X+k*W,.045,o.z-D+.25+i*(2*D-.5)/4]]); }
    q.add(mesh(E,1)); const a=lbl(o.n,'#ffffff',1.6,.32,88), b=lbl('$'+o.cost.toLocaleString('en-US'),'#12343b',1.56,.56,170); a.position.set(X,1.46,Z+.056); b.position.set(X,1.0,Z+.046); q.add(a,b); WG.add(q); }
  zoneG.pool.add(kmesh([[bx(ZONES.pool.w-.35,.04,ZONES.pool.d-.35),'#3fb1e0',[ZONES.pool.x,.12,ZONES.pool.z]]],MWATER)); zoneG.beach.add(kmesh([[bx(.62,.012,ZONES.beach.d-.2),'#4fc3e8',[ZONES.beach.x+1.18,.056,ZONES.beach.z]]],MWATER));
  ballO=mesh([[sp(.19,24,16),(x,y,z)=>Math.sin(x*26)+Math.sin(y*26)+Math.sin(z*26)>1.35?'#2a2d44':'#ffffff',[0,0,0]]]); zoneG.soccer.add(ballO);
  disco=mesh([[sp(.27,18,12),(x,y,z)=>['#ffffff','#bfe6ff','#ffd0e6','#fff3b0'][hash(x*20|0,y*20|0,z*20|0)*4|0]]]); disco.position.set(ZONES.dance.x,1.98,1.12); zoneG.dance.add(disco);
  tiles=new T3.InstancedMesh(new T3.BoxGeometry(.74,.02,.6),new T3.MeshBasicMaterial(),24); { const m=new T3.Matrix4(); for (let i=0;i<24;i++) { m.setPosition(ZONES.dance.x-1.2+(i%4)*.8,.075,ZONES.dance.z-1.32+(i/4|0)*.66); tiles.setMatrixAt(i,m); tiles.setColorAt(i,col(RAIN[i%6])); } } zoneG.dance.add(tiles);
  /* mejoras visibles */
  upObj.tree=mesh([[cy(.16,.2,2.6),'#8a5a3c',[-3.6,1.3,-6.1]],[rb(1,.1,.8,.04),'#8a5a3c',[-3.7,.07,-6.3]],[cy(.5,.5,.1),'#1fa3a3',[-3.9,1.1,-6]],[cy(.45,.45,.1),'#ffc933',[-3.3,1.75,-6.1]],...[0,1,2,3,4,5,6].map(i=>[sp(.45),i%2?'#5cae57':'#3f8f4a',[-3.6+Math.cos(i)*.45,2.55+hash(i,1,2)*.4,-6.1+Math.sin(i*2)*.3]])],1);
  upObj.sign=mesh([[rb(5.8,.12,.12,.04),'#ffef9a',[4.7,3.14,-6.94]],[rb(5.8,.12,.12,.04),'#ffef9a',[4.7,2.27,-6.94]],...Array.from({length:13},(_,i)=>[sp(.09),i%2?'#ff7a5c':'#fff6c8',[1.8+i*.483,3.14,-6.86]])]);
  upObj.auto=mesh([[rb(.5,.55,.4,.12),'#dfe6ea',[0,.95,0]],[rb(.56,.44,.42,.16),'#ffffff',[0,1.48,0]],[rb(.42,.24,.05,.05),'#22303a',[0,1.48,.2]],[sp(.045),'#7ff0e0',[-.1,1.49,.225]],[sp(.045),'#7ff0e0',[.1,1.49,.225]],[cy(.015,.015,.2,8),'#8c98a2',[0,1.78,0]],[sp(.05),'#e2502f',[0,1.9,0]],[cy(.1,.24,.6),'#8c98a2',[0,.35,0]]]); upObj.auto.position.set(REG.x-1.05,0,REG.z-.85);
  upObj.roomba=mesh([[cy(.36,.38,.14,24),'#39424e',[0,.1,0]],[cy(.2,.2,.03),'#8fe3c8',[0,.18,0]]]);
  upObj.cap2=mesh([[rb(1.5,.3,.8,.06),'#7a5ae0',[-7.9,.15,-1.1]],[rb(.7,.3,.7,.06),'#ffc933',[-7.9,.42,-1.1]],...bolt(-7.9,.44,-.73,2.4,'#fff')]);
  { const ar=(k,c,z)=>{ const h=new T3.Shape(); [[0,-.62*k-.02*k],[.5*k,0],[.2*k,0],[.2*k,.5*k],[-.2*k,.5*k],[-.2*k,0],[-.5*k,0]].forEach(([x,y],i)=>i?h.lineTo(x,y):h.moveTo(x,y)); return [new T3.ExtrudeGeometry(h,{depth:.04,bevelEnabled:true,bevelSize:.05,bevelThickness:.03,bevelSegments:3}),c,[0,0,z]]; }; GUIDE.arrow=mesh([ar(.82,'#12343b',-.1),ar(.68,'#ffcb3d',0)]); }
  GUIDE.arrow.castShadow=false; GUIDE.box=new T3.Mesh(new T3.PlaneGeometry(1,1),new T3.MeshBasicMaterial({color:'#4fd06a',transparent:true,opacity:.6,depthWrite:false})); GUIDE.box.rotation.x=-Math.PI/2; GUIDE.box.visible=false; SC.add(GUIDE.box); GUIDE.arrow.material=new T3.MeshBasicMaterial({vertexColors:true}); SC.add(GUIDE.arrow);
  GUIDE.dots=new T3.InstancedMesh(merge([[bx(.13,.02,.36),'#ffffff',[-.1,0,-.02],[0,.75,0]],[bx(.13,.02,.36),'#ffffff',[.1,0,-.02],[0,-.75,0]]]),new T3.MeshBasicMaterial({color:'#ffffff',transparent:true,opacity:.9}),14); GUIDE.dots.frustumCulled=false; GUIDE.dots.count=0; SC.add(GUIDE.dots);
  buildCity(lbl); buildEdge(lbl); buildLand(lbl); buildFront(lbl);
  for (const k in upObj) { upObj[k].visible=false; WG.add(upObj[k]); }
}
/* --- ciudad --- */
let cityG; const cityB=[];
function buildCity(lbl) {
  cityG=new T3.Group(); WG.add(cityG); const A=[], LF=[], WT=[], SH=[], PR=[], PS=[];
  const PATH='#e6d3b6', STEP='#d8c09c', p=(x0,x1,z0,z1)=>{ PR.push([x0,x1,z0,z1]); };
  p(-26.2,26.2,51.7,54.4); p(-9.1,-6.1,40.4,51.8); p(5.4,8.4,40.4,51.8); p(-12.1,12.1,40.4,42.3); p(-1.2,1.2,20.8,40.5); p(-10,10,28.6,30.6);
  for (const s of [-1,1]) { const q=(a,b,c,d)=>s>0?p(a,b,c,d):p(-b,-a,c,d); q(9.9,12.1,20.8,40.5); q(12,26.2,25.5,28.9); q(12,26.2,36.9,39.4); }
  for (const k in HOME) { const o=HOME[k]; p(o.x-.9,o.x+.9,o.z+o.d/2,51.8); }
  const onPath=(x,z,m=.25)=>PR.some(([a,b,c,d])=>x>a-m&&x<b+m&&z>c-m&&z<d+m)||z<21.1||dist(x,z,0,26.6)<3.3+m;
  /* los caminos se arman sin encimarse: una sola superficie con borde de piedra */
  { const X=[...new Set(PR.flatMap(q=>[q[0],q[1]]))].sort((a,b)=>a-b), Z=[...new Set(PR.flatMap(q=>[q[2],q[3]]))].sort((a,b)=>a-b), IN=(x,z)=>PR.some(([a,b,c,d])=>x>a&&x<b&&z>c&&z<d);
    for (let j=0;j<Z.length-1;j++) { let st=null; for (let i=0;i<X.length;i++) { const on=i<X.length-1&&IN((X[i]+X[i+1])/2,(Z[j]+Z[j+1])/2); if (on&&st===null) st=X[i]; if (!on&&st!==null) { PS.push([bx(X[i]-st,.1,Z[j+1]-Z[j]),PATH,[(st+X[i])/2,-.03,(Z[j]+Z[j+1])/2]]); st=null; } } }
    const curb=(x,z,w,d)=>A.push([bx(w,.12,d),STEP,[x,-.02,z]]), free=(x,z)=>!IN(x,z)&&z>21&&dist(x,z,0,26.6)>3.2;
    for (let i=0;i<X.length;i++) for (let j=0;j<Z.length-1;j++) { const x=X[i], z=(Z[j]+Z[j+1])/2, l=IN(x-.01,z), r=IN(x+.01,z), n=Math.max(1,Math.ceil((Z[j+1]-Z[j])/.8)), h=(Z[j+1]-Z[j])/n; if (l!==r) for (let k=0;k<n;k++) { const q=Z[j]+(k+.5)*h; if (free(x+(l?.06:-.06),q)) curb(x+(l?.06:-.06),q,.12,h-.02); } }
    for (let j=0;j<Z.length;j++) for (let i=0;i<X.length-1;i++) { const z=Z[j], x=(X[i]+X[i+1])/2, l=IN(x,z-.01), r=IN(x,z+.01), n=Math.max(1,Math.ceil((X[i+1]-X[i])/.8)), h=(X[i+1]-X[i])/n; if (l!==r) for (let k=0;k<n;k++) { const q=X[i]+(k+.5)*h; if (free(q,z+(l?.06:-.06))) curb(q,z+(l?.06:-.06),h-.02,.12); } } }
  cityG.add(kmesh([[bx(120,.1,48),'#7dbb60',[0,-.1,43]]],MGRASS),kmesh(PS,MPATH),kmesh([[bx(120,.1,2.24),'#dccfbd',[0,-.03,19.8]]],MWALK));
  A.push([bx(120,.12,.24),'#bfb19e',[0,-.045,18.6]]); for (let i=-29;i<30;i++) A.push([bx(.05,.02,2.1),'#c2b5a3',[i*2,.0125,19.85]]);
  /* plaza de la fuente, con anillos de piedra */
  cityG.add(kmesh([[cy(3.1,3.1,.06,48),'#ecdcc2',[0,.0,26.6]]],MWALK)); A.push([to(3.02,.09),STEP,[0,.0,26.6],[1.57,0,0],[1,1,.7]],[to(2.1,.05),'#d0a98a',[0,.012,26.6],[1.57,0,0],[1,1,.5]]); for (let i=0;i<16;i++) A.push([bx(.05,.012,.8),'#d0a98a',[Math.sin(i*.3927)*2.55,.03,26.6+Math.cos(i*.3927)*2.55],[0,i*.3927,0]]);
  for (let i=0;i<7;i++) A.push([bx(.62,.02,6.6),'#fff6e2',[2.2+i*1.05,-.13,14.5]]);          /* cruce peatonal */
  /* flores, matas de pasto, piedras y hongos */
  const inB=(x,z,m)=>[...CITY.shops,...CITY.houses,...Object.values(HOME).map(o=>[o.x,o.z,o.w+(o.cap>7?2:0),o.d])].some(b=>Math.abs(x-b[0])<b[2]/2+m&&Math.abs(z-b[1])<b[3]/2+m)||((x-CITY.pond.x)/3.3)**2+((z-CITY.pond.z)/2.3)**2<1||dist(x,z,6.4,31.4)<3.1||Math.abs(x)>25.7||z>54.6||Object.values(LAND).some(o=>Math.abs(x-o.x)<o.w/2+.4&&Math.abs(z-o.z)<o.d/2+.4);
  for (let i=0;i<900;i++) { const x=(hash(i,1,5)-.5)*52, z=21+hash(i,2,5)*33.6; if (onPath(x,z)||inB(x,z,.25)) continue; const k=i%9, s=.7+hash(i,3,5)*.6;
    if (k<5) for (let j=0;j<4;j++) LF.push([cn(.028*s,.2*s,4),j%2?'#6db552':'#8fce6a',[x+(j-1.5)*.05,.06*s-.02,z+(j%2)*.05],[(j%2-.5)*.4,0,(j-1.5)*-.28]]);
    else if (k<8) { const c=['#ffffff','#ff9dbd','#ffe066','#c9a6ff','#ff8a6b'][i%5]; LF.push([cn(.014,.2*s,4),'#5cae57',[x,.06,z]],...[0,1,2,3,4].map(j=>[sp(.034*s,6,4),c,[x+Math.cos(j*1.257)*.042*s,.17*s,z+Math.sin(j*1.257)*.042*s],[0,0,0],[1,.55,1]]),[sp(.026*s,6,4),c==='#ffe066'?'#ff9a3d':'#ffcf3d',[x,.185*s,z]]); }
    else if (i%2) A.push([ball(.1*s,i,1),'#c4bcb0',[x,0,z],[0,i,0],[1.4,.8,1]]); else A.push([cy(.03,.04,.11,7),'#fff6e6',[x,.03,z]],[sp(.085,10,6),'#e2503f',[x,.09,z],[0,0,0],[1,.7,1]],[sp(.018,5,4),'#ffffff',[x+.03,.145,z+.03]],[sp(.015,5,4),'#ffffff',[x-.04,.135,z+.03]]); }
  /* arbustos pegados a las paredes */
  { let n=0; for (const b of CITY.houses) for (const s of [-1,1]) LF.push(...bushParts(b[0]+s*(b[2]/2-.55),b[1]+b[3]/2+.18,.2,n++,RAIN[n%6])); for (const b of CITY.shops) for (const s of [-1,1]) if (Math.abs(b[0]+s*3.6)<25&&Math.abs(Math.abs(b[0]+s*3.6)-17.75)>.6) LF.push(...bushParts(b[0]+s*3.35,b[1]+2.2,.26,n++,RAIN[n%6])); for (const [x,z] of [[-19.4,45],[-9.9,46],[-5.4,46.5],[4.9,44.5]]) LF.push(...bushParts(x,z,.34,n++,'#ffffff')); }
  /* laguna con patitos */
  { const p=CITY.pond; A.push([cy(1,1,.08,40),'#d9c7a0',[p.x,.03,p.z],[0,0,0],[2.95,1,1.95]],...Array.from({length:22},(_,i)=>[ball(.17+hash(i,1,6)*.1,i,1),i%2?'#c9bfae':'#b3aa9a',[p.x+Math.cos(i*.2856)*2.82,.07,p.z+Math.sin(i*.2856)*1.82],[0,i,0],[1.2,.75,1]]),...[[-1.5,-.6],[1.4,.8],[.1,-1]].flatMap(([a,b],i)=>[[cy(.24,.24,.02,16),'#5cae57',[p.x+a,.1,p.z+b]],[sp(.07,8,6),['#ff9dbd','#ffffff','#ffe066'][i],[p.x+a+.05,.14,p.z+b],[0,0,0],[1.2,.8,1.2]]])); WT.push([cy(1,1,.09,40),'#4fb8e2',[p.x,.04,p.z],[0,0,0],[2.65,1,1.65]]); for (const [a,b] of [[-.9,.3],[.9,-.4],[.2,.7]]) A.push([sp(.2),'#ffd23d',[p.x+a,.2,p.z+b],[0,a,0],[1.25,.75,.9]],[sp(.12),'#ffd23d',[p.x+a+.17,.38,p.z+b]],[cn(.04,.1,8),'#ff8a3d',[p.x+a+.31,.37,p.z+b],[0,0,-1.57]]); for (let i=0;i<7;i++) A.push([cn(.05,.5,6),'#4f9e52',[p.x-2.5+hash(i,3,3)*.5,.25,p.z-.6+i*.2]]); }
  /* fuente */
  { const f=CITY.fount; A.push([cy(1.1,1.2,.36,30),'#e9e2d4',[f.x,.18,f.z]],[to(1.03,.07),'#fffaf0',[f.x,.38,f.z],[1.57,0,0]],...Array.from({length:12},(_,i)=>[rb(.16,.22,.05,.02),'#d8cdb8',[f.x+Math.sin(i*.5236)*1.16,.18,f.z+Math.cos(i*.5236)*1.16],[0,i*.5236,0]]),[cy(.13,.2,.9),'#e9e2d4',[f.x,.6,f.z]],[cy(.5,.2,.14,24),'#e9e2d4',[f.x,1.05,f.z]],[sp(.11),'#ffcf3d',[f.x,1.3,f.z]],[cy(.05,.05,.2),'#e9e2d4',[f.x,1.18,f.z]]); WT.push([cy(.95,.95,.04,30),'#6fd0f0',[f.x,.37,f.z]],[cy(.42,.42,.03,24),'#6fd0f0',[f.x,1.13,f.z]]); }
  /* juegos: resbaladera, columpio y arenero */
  A.push([rb(.9,.1,.8,.03),'#ffcf3d',[5.6,1.2,31.2]],...[[-.4,-.35],[.4,-.35],[-.4,.35],[.4,.35]].map(([a,b])=>[cy(.04,.04,1.2),'#e2502f',[5.6+a,.6,31.2+b]]),[rb(1.75,.07,.6,.03),'#3fa9e0',[6.85,.66,31.2],[0,0,-.72]],[cy(3,3,.05,40),'#d2a878',[6.4,.02,31.4],[0,0,0],[.79,1,.645]],[cy(3,3,.06,40),'#f0dca8',[6.4,.025,31.4],[0,0,0],[.75,1,.6]],...[0,1,2,3,4].map(i=>[rb(.44,.05,.14,.02),'#ffffff',[5.16,.2+i*.24,31.2]]),...[-.36,.36].map(b=>[rb(1.75,.16,.05,.02),'#2b8cc0',[6.88,.72,31.2+b*.85],[0,0,-.72]]),[cn(.62,.45,4),'#e2503f',[5.6,2.15,31.2],[0,.785,0]],...[[-.4,-.35],[.4,-.35],[-.4,.35],[.4,.35]].map(([a,b])=>[cy(.03,.03,.75),'#ffcf3d',[5.6+a,1.6,31.2+b]]),[cn(.1,.16,10),'#e8c98a',[7.3,.12,32.2]],[cy(.09,.07,.14,10),'#3f8fd8',[7.6,.12,32]]);
  A.push(...[-1,1].flatMap(k=>[-.35,.35].map(q=>[cy(.045,.045,2),'#7a5ae0',[6.2+k*1.1,1,35+q],[q*1,0,0]])),[cy(.045,.045,2.3),'#7a5ae0',[6.2,1.95,35],[0,0,1.57]]);
  /* bancas, faroles, buzones */
  for (const [x,z] of [[-3,24.4],[3,24.4],[-3,31],[3.4,28],[-18,28.6],[18,28.6]]) A.push([rb(1.5,.1,.5,.04),'#c98552',[x,.42,z]],[rb(1.5,.36,.08,.03),'#c98552',[x,.72,z-.24],[-.15,0,0]],...[-.6,.6].map(k=>[rb(.08,.42,.42,.02),'#5a5f6b',[x+k,.21,z]]));
  for (const [x,z] of CITY.lamps) A.push([cy(.05,.08,2.6),'#3a4a56',[x,1.3,z]],[cy(.14,.18,.14,12),'#3a4a56',[x,.07,z]],[cy(.16,.09,.08,12),'#3a4a56',[x,2.56,z]],[cn(.2,.14,12),'#3a4a56',[x,2.93,z]],[cy(.03,.03,.5,8),'#3a4a56',[x,2.2,z],[0,0,1.57]]); { const b=new T3.Mesh(merge(CITY.lamps.map(([x,z])=>[sp(.19,16,12),'#ffffff',[x,2.72,z]])),BULB); cityG.add(b,glows(CITY.lamps.map(([x,z])=>[x,z,5.4,5.4,.07]))); }
  for (const [x,z,c,q] of [[-19,12,'#e2624a',1],[16,12,'#4fa3d8',1],[-9,17.2,'#ffcf3d',-1]]) { A.push(...carParts(x,z,c,q)); SH.push([x,z,2.3,1.1,-.1]); }
  for (const [x,z] of CITY.benches) SH.push([x,z,1.5,.6,.035]); for (const b of [...CITY.shops,...CITY.houses]) SH.push([b[0],b[1],b[2]+.9,b[3]+.9,-.035]); for (const k in HOME) { const o=HOME[k]; SH.push([o.x,o.z,o.w+1,o.d+1,-.035]); }
  const TR=CITY.trees.map(([x,z])=>{ const q=treeParts(x,z,hash(x,z,1)); A.push(...q.T); SH.push([x,z,1.5,1.5,-.03]); return [x,z,q.L]; });
  const base=mesh(A,1); cityG.add(base,kmesh(LF,MLEAF,1,1),kmesh(WT,MWATER),soft(SH));
  /* edificios: cada uno en su malla, para volverse transparente si te tapa */
  let PN=[]; const put=(b,P,l,lid,mat=MHOUSE)=>{ const wl=!lid&&b[4]>1; let hg=null; if (wl) { const F=P.slice(4), up=F.filter(q=>q[2]&&q[2][1]>1.3); IN.push(...F.filter(q=>!(q[2]&&q[2][1]>1.3))); P=P.slice(0,4); if (up.length) { hg=mesh(up,1); cityG.add(hg); } } const m=mesh(P,1); m.material=copyMat(mat); if (PN.length&&lid) { m.add(panes(PN)); PN=[]; } cityG.add(m); if (l) cityG.add(l); cityB.push({m,l,lid,wl,hg,bld:b[4]>1,x:b[0],z:b[1],w:b[2],d:b[3],far:b[4]>1?3.6:1.9}); };
  const IN=[]; for (const [x,z,P] of TR) put([x,z,1.5,1],P,null,0,MLEAF);
  const win=(x,y,z,w=.8,h=.8)=>{ PN.push([bx(w,h,.01),'#ffffff',[x,y,z+.062]]); return [[rb(w+.18,h+.18,.1,.03),'#ffffff',[x,y,z]],[bx(w,h,.03),'#a9dcf2',[x,y,z+.045]],[bx(w*.12,h*.8,.005),'#e8f8ff',[x-w*.22,y,z+.062],[0,0,-.35]],[bx(.05,h,.04),'#ffffff',[x,y,z+.05]],[bx(w,.05,.04),'#ffffff',[x,y+h*.08,z+.05]],[rb(w+.34,.07,.2,.02),'#ffffff',[x,y-h/2-.1,z+.06]]]; };
  /* se puede entrar: el cascarón (piso, muros, muebles) y la tapa (fachada y techo) que se abre cuando estás dentro */
  const FL=[], shell=(x,z,w,d,h,c,fl)=>{ FL.push([bx(w,.08,d),fl,[x,.015,z]]); return [[bx(w,h,.24),c,[x,h/2,z-d/2]],[bx(.24,h,d),c,[x-w/2,h/2,z]],[bx(.24,h,d),c,[x+w/2,h/2,z]],[bx(w-.2,.5,.04),'#fff6e6',[x,.27,z-d/2+.14]]]; };
  const face=(x,z,w,d,h,c,dx)=>{ const f=z+d/2, a=x-w/2-.12, b=dx-.85, e=dx+.85, g=x+w/2+.12; return [[bx(b-a,h,.24),c,[(a+b)/2,h/2,f]],[bx(g-e,h,.24),c,[(e+g)/2,h/2,f]],[bx(1.7,h-2.05,.24),c,[dx,(h+2.05)/2,f]],...[b,e].map(q=>[bx(.1,2.1,.3),'#fff6e6',[q,1.05,f]]),[bx(1.8,.1,.3),'#fff6e6',[dx,2.1,f]]]; };
  CITY.shops.forEach((b,si)=>{ const [x,z,w,d,h,c,r,n]=b, f=z+d/2, dx=shopDoor(b), cx=x-.8, cz=z-1, P=shell(x,z,w,d,h,c,'#ecd2ac');
    P.push([rb(3,.86,.7,.07),r,[cx,.45,cz]],[rb(3.12,.09,.84,.03),'#fff6e6',[cx,.92,cz]],[rb(.34,.2,.3,.04),'#39424e',[cx+1.15,1.06,cz]],[bx(1.5,.02,1.1),r,[dx,.065,f-.75]],...bolt(cx,.45,cz+.36,2,'#ffe98a'));
    for (const y of [1.45,2.05]) P.push([rb(w-1,.07,.4,.02),'#a4673f',[x,y,z-d/2+.34]]);
    const row=(y,m)=>{ for (let i=0;i<7;i++) P.push(...m(x-w/2+.95+i*(w-1.9)/6,y,z-d/2+.36,i)); };
    if (si===0) { row(1.49,(a,y,q,i)=>[[sp(.15),i%2?'#d99a52':'#b9763a',[a,y+.1,q],[0,0,0],[1.3,.75,.9]]]); row(2.09,(a,y,q,i)=>[[cy(.12,.1,.12,16),'#fff6e6',[a,y+.06,q]],[sp(.12),RAIN[i%6],[a,y+.15,q],[0,0,0],[1,.75,1]]]); P.push([cy(.24,.24,.16,24),'#ff9dbd',[cx-.7,1.05,cz]],[sp(.05),'#e2502f',[cx-.7,1.16,cz]],[rb(.55,.5,.5,.06),'#8c98a2',[x+w/2-.6,.27,z-d/2+.6]],[bx(.4,.24,.02),'#ffb03d',[x+w/2-.6,.3,z-d/2+.86]]); }
    if (si===1) { row(1.49,(a,y,q,i)=>[[sp(.14),RAIN[i%6],[a,y+.14,q]]]); row(2.09,(a,y,q,i)=>[[rb(.22,.22,.22,.03),RAIN[(i+2)%6],[a,y+.11,q],[0,i,0]]]); P.push([cy(.13,.13,.06,20),'#ffcf3d',[cx-.7,1,cz]],[sp(.24),'#c98a4f',[x-w/2+.55,.3,z+.9]],[sp(.17),'#c98a4f',[x-w/2+.55,.62,z+.95]],...[-1,1].map(k=>[sp(.07),'#c98a4f',[x-w/2+.55+k*.13,.76,z+.95]]),[sp(.03),'#2a1a20',[x-w/2+.55,.6,z+1.12]]); }
    if (si===2) { row(1.49,(a,y,q,i)=>[[cy(.09,.07,.16,16),i%2?'#ffffff':'#ffd98a',[a,y+.08,q]],[to(.05,.014),i%2?'#ffffff':'#ffd98a',[a+.1,y+.08,q]]]); row(2.09,(a,y,q,i)=>[[cy(.08,.08,.24,14),RAIN[(i+1)%6],[a,y+.12,q]],[cy(.05,.05,.05,12),'#7b4a33',[a,y+.26,q]]]); P.push([rb(.5,.6,.4,.08),'#c94f3d',[cx-.8,1.24,cz]],[cy(.09,.07,.12,14),'#ffffff',[cx-.3,1.02,cz]],[cy(.42,.42,.06,24),'#a4673f',[x-w/2+.85,.62,z+1.2]],[cy(.05,.05,.6),'#5a5f6b',[x-w/2+.85,.3,z+1.2]],[cy(.08,.07,.12,14),'#ffffff',[x-w/2+.85,.71,z+1.2]]); }
    if (si===3) { for (const y of [1.49,2.09]) for (let i=0;i<24;i++) P.push([bx(.11,.3+hash(i,y,3)*.12,.24),RAIN[(i*5+(y>2?3:0))%6],[x-w/2+.75+i*(w-1.5)/23,y+.19,z-d/2+.36]]); P.push([rb(.4,.08,.3,.02),'#3f7fb8',[cx-.6,1,cz]],[rb(.4,.08,.3,.02),'#ffcf3d',[cx-.58,1.08,cz],[0,.3,0]],[rb(.9,.4,.8,.12),'#d9668a',[x-w/2+.75,.24,z+1.1]],[rb(.25,.7,.8,.1),'#d9668a',[x-w/2+.4,.5,z+1.1]]); }
    put(b,P,null);
    const q=dx-.85, a=x-w/2, mid=(a+q)/2, L=[...face(x,z,w,d,h,c,dx),[rb(w+.5,.25,d+.5,.06),r,[x,h+.1,z]],[rb(q-a-.5,1.2,.1,.04),'#ffffff',[mid,1.2,f+.12]],[bx(q-a-.7,1.02,.03),'#d9f3ff',[mid,1.2,f+.175]],[rb(w*.9,.72,.12,.05),r,[x,h-.33,f+.17]]];
    for (let i=0;i<9;i++) L.push([rb(w/9,.08,.85,.03),i%2?'#ffffff':r,[x-w/2+(i+.5)*w/9,2.2,f+.48],[.38,0,0]]); for (let i=0;i<4;i++) L.push([sp(.14),RAIN[(i+(x|0)+60)%6],[mid-.7+i*.46,.76,f+.2]]);
    PN.push([bx(q-a-.7,1.02,.01),'#ffffff',[mid,1.2,f+.197]]);
    const l=lbl(n,'#ffffff',w*.82,.66,84); l.position.set(x,h-.33,f+.235); put(b,L,l,1); });
  CITY.houses.forEach((b,hi)=>{ const [x,z,w,d,h,c,r]=b, f=z+d/2, s=new T3.Shape(); s.moveTo(-w/2-.3,0); s.lineTo(w/2+.3,0); s.lineTo(0,1.5); s.closePath(); const roof=new T3.ExtrudeGeometry(s,{depth:d+.5,bevelEnabled:false}), P=shell(x,z,w,d,h,c,'#dcb98c');
    P.push([rb(1.1,.34,1.8,.08),'#a4673f',[x-1.8,.18,z-1.1]],[rb(1.02,.2,1.7,.09),'#ffffff',[x-1.8,.42,z-1.1]],[rb(1.06,.22,1.1,.09),r,[x-1.8,.45,z-.78]],[rb(.7,.14,.34,.06),'#fff6e6',[x-1.8,.55,z-1.7]],[rb(1.1,.09,.9,.03),'#c98552',[x+1.75,.68,z-1.4]],...[-.42,.42].map(k=>[cy(.05,.05,.65),'#a4673f',[x+1.75+k,.33,z-1.4]]),[cy(.12,.09,.16),'#e2502f',[x+1.75,.8,z-1.4]],...[0,1,2,3].map(i=>[sp(.09),RAIN[(i+hi)%6],[x+1.75+Math.cos(i*1.57)*.1,.98,z-1.4+Math.sin(i*1.57)*.1]]),[cy(1.05,1.05,.03,32),r,[x,.07,z+.2]],[cy(.8,.8,.035,32),'#fff0d6',[x,.07,z+.2]],
      [rb(.9,.75,.06,.03),'#fff6e6',[x,1.75,z-d/2+.16]],[bx(.74,.58,.02),['#ffd27a','#bfe8e2','#ffc9d6','#cfe6a8'][hi],[x,1.75,z-d/2+.2]],[sp(.15),'#d9a77c',[x,1.7,z-d/2+.21],[0,0,0],[1.2,1,.15]],[rb(.7,1.3,.35,.05),'#a4673f',[x+w/2-.6,.68,z+.6],[0,1.57,0]],
      ...[0,1,2,3].map(i=>[sp(.12),RAIN[i],[x-w*.42+i*.24,.18,f+.35]])); put(b,P,null);
    put(b,[...face(x,z,w,d,h,c,x),[roof,r,[x,h,z-d/2-.25]],[rb(.45,1.1,.45,.04),'#b8674a',[x+w*.27,h+1.05,z-.4]],...win(x-w*.335,1.4,f+.14),...win(x+w*.335,1.4,f+.14),...win(x,h+.5,f+.27,.5,.45)],null,1); });
  buildHomes(put,shell,face,win,lbl); cityG.add(kmesh(FL,MWOOD),mesh(IN,1));
}
/* setos, arcos y portones: el mundo queda cerrado por los cuatro lados */
const hedgeW=[];
function buildEdge(lbl) {
  const P=[], X=26.35, HF=shade(['#2f7a3e','#4c9d4c','#7cc266'],0,1.15), block=(L,x,z,w,d,i)=>{ const n=5, L0=w>d; L.push([rb(w,.92,d,.22),HF,[x,.45,z]]); for (let j=0;j<n;j++) { const u=(j+.5)/n-.5; L.push([ball(.3,i*5+j,1),HF,[x+(L0?u*w:0),.86,z+(L0?0:u*d)],[0,0,0],[L0?1:1.05,.8,L0?1.05:1]]); } for (let j=0;j<4;j++) { const u=hash(i,j,7)-.5; L.push([sp(.062,7,5),RAIN[(i+j)%6],[x+(L0?u*w:(x>0?-1:1)*d*0+(hash(i,j,8)-.5)*.5),.78+hash(i,j,9)*.34,z+(L0?d*.5-.02:u*d)]]); } };
  const LV=[]; for (const s of [-1,1]) { let i=0; for (let z=20;z<55;z+=1.9) block(LV,s*X,z+.95,.7,1.95,i++);
    for (const [z,n] of [[8.9,2.6],[14.5,8]]) P.push(...[-1,1].flatMap(k=>[[rb(.42,2.9,.42,.08),'#fff6e6',[s*X,1.45,z+k*n/2]],[sp(.26),'#ffc933',[s*X,3.05,z+k*n/2]]]),[rb(.3,.42,n+.3,.1),'#e2502f',[s*X,2.75,z]]);
    P.push([bx(.16,.5,7.6),'#ffffff',[s*X,.75,14.5]],...[0,1,2,3,4,5].map(j=>[bx(.18,.52,.62),'#e2502f',[s*X,.75,11.3+j*1.28],[.5,0,0]]),[rb(.7,1.1,1.1,.2),'#4a9a50',[s*X,.5,19.3]]);
    const l=lbl('Prickle Park','#ffffff',4,.36,70); l.position.set(s*(X-.17),2.75,14.5); l.rotation.y=-s*Math.PI/2; WG.add(l); }
  for (const s of [-1,1]) for (let i=0;i<3;i++) block(LV,s*17.75,22+i*1.7,.72,1.7,i);
  { let i=0; for (let x=-26;x<26.3;x+=1.95) block(LV,x+.6,55.35,2,.7,i++); }
  { let i=0; for (let x=9.6;x<26;x+=1.9) block(LV,x+.7,7.2,1.95,.6,i++); }
  const TK=[]; for (let i=0;i<34;i++) { const s=i%2?1:-1, x=i<24?s*(28.2+hash(i,2,2)*2.4):-24+(i-24)*5.3, z=i<24?19+(i>>1)*3:57.4+hash(i,3,3)*.8; const q=treeParts(x,z,hash(i,4,4),1.15); TK.push(...q.T); LV.push(...q.L); }
  WG.add(mesh([...P,...TK],1),kmesh(LV,MLEAF,1,1));
  [[-9.3,-13.2],[-13.2,-16.8],[-16.8,-20.9],[-20.9,-24.8],[-24.8,-26.4]].forEach(([a,b],c)=>{ const L=[], n=Math.max(1,Math.round((a-b)/1.9)), w=(a-b)/n; for (let i=0;i<n;i++) block(L,a-(i+.5)*w,7.2,w+.05,.6,i+c); { const T=[], mx=(a+b)/2; if (c<4) for (const [dx,z,k] of [[.2,3.6,.1],[-.3,-1.2,.5],[.3,-5,.3]]) { const q=treeParts(mx+dx,z,hash(c,k,3),1.1); T.push(...q.T); L.push(...q.L); } for (let i=0;i<7;i++) { const x=b+.6+hash(i,c,1)*(a-b-1.2), z=5.6-hash(i,c,2)*11; if (i<3) L.push(...bushParts(x,z,.32,i,RAIN[(i+c)%6])); else L.push(...flowerRow(x,-.25,z,i)); } L.tk=T; } WG.add(hedgeW[c]=kmesh(L,MLEAF,1,1)); if (L.tk) hedgeW[c].add(mesh(L.tk,1)); });
}
/* --- tu tienda vista desde la calle: un edificio con techo y fachada, que se desvanece al cruzar la puerta --- */
const FRONT={op:0,cols:[],txt:[]};
function buildFront(lbl) {
  const g=FRONT.g=new T3.Group(), M=FRONT.m=copyMat(MHOUSE), wall='#1f8a86', trim='#fff0d6', red='#e2502f'; WG.add(g); g.visible=false;
  const put=(P,par=g)=>{ const m=mesh(P,1); m.material=M; par.add(m); return m; }, A=.32, L=8.05;
  const roof=(a,b)=>{ const w=a-b, x=(a+b)/2, P=[]; for (let i=0;i<7;i++) for (const s of [-1,1]) { const q=(i+.5)/7, z=s*(7.62*(1-q)), y=3.32+2.52*q; P.push([bx(w,.2,L/7+.12),i%2?'#d9573f':'#e8694d',[x,y,z],[s*A,0,0]]); } P.push([bx(w,.26,.5),trim,[x,5.92,0]],[bx(w,.2,.22),trim,[x,3.2,7.72]]); return P; };
  const PN=FRONT.pn=[]; const win=(x,w=1.7)=>[...(PN.push([bx(w,1.2,.01),'#ffffff',[x,1.5,7.395]]),[]),[bx(w*.1,1,.005),'#eefaff',[x-w*.25,1.5,7.375],[0,0,-.3]],[bx(w*.05,1,.005),'#eefaff',[x-w*.12,1.5,7.375],[0,0,-.3]],[rb(w+.22,1.42,.1,.04),trim,[x,1.5,7.3]],[bx(w,1.2,.04),'#bfe6f7',[x,1.5,7.35]],[bx(.07,1.2,.06),trim,[x,1.5,7.37]],[bx(w,.07,.06),trim,[x,1.5,7.37]],[rb(w+.3,.26,.34,.06),'#a4673f',[x,.68,7.44]],...[0,1,2,3,4].map(i=>[sp(.12),RAIN[(i+Math.round(x*3)+60)%6],[x-w/2+.15+i*(w-.3)/4,.86,7.46]])];
  const awn=(x,w)=>Array.from({length:Math.round(w/.42)},(_,i,n=Math.round(w/.42))=>[rb(w/n,.08,.8,.03),i%2?'#ffffff':red,[x-w/2+(i+.5)*w/n,2.42,7.62],[.42,0,0]]);
  const base=(a,b)=>[[bx(a-b,.5,.06),'#17706e',[(a+b)/2,.25,7.26]]];
  put([...roof(9.4,-9.1),[bx(13.6,3.2,.24),wall,[-2.3,1.6,7.12]],[bx(2.75,3.2,.24),wall,[7.85,1.6,7.12]],[bx(2,.95,.24),wall,[5.5,2.73,7.12]],...base(4.5,-9.1),...base(9.2,6.5),
    ...[-7,-4,-1,2].flatMap(x=>[...win(x),...awn(x,2.3)]),...win(7.95,1.4),...awn(7.95,1.9),
    /* puertas de vidrio */
    ...[4.98,6.02].flatMap((x,i)=>[[rb(.98,2.2,.12,.04),red,[x,1.1,7.16]],[bx(.72,1.6,.04),'#cfeefa',[x,1.26,7.23]],[cy(.03,.03,.42,10),'#ffc933',[x+(i?-.36:.36),1.1,7.29]]]),[rb(2.5,.14,1.1,.05),red,[5.5,2.44,7.6]],[bx(2.2,.03,1),'#b5432f',[5.5,.02,7.8]],
    /* letrero, chimenea y ventanas del techo */
    [rb(7.4,1.25,.24,.12),'#12343b',[-1.6,3.98,7.66]],[rb(7.1,.98,.06,.1),red,[-1.6,3.98,7.79]],...[-1,1].flatMap(k=>bolt(-1.6+k*3.12,3.98,7.82,3,'#ffcf3d')),
    [rb(.8,1.5,.8,.06),'#b8674a',[7,5.6,-1.6]],[rb(1,.2,1,.05),trim,[7,6.35,-1.6]],...[-6,4.6].flatMap(x=>[[rb(1.6,.12,1.5,.04),trim,[x,4.85,3.5],[A,0,0]],[bx(1.36,.14,1.26),'#bfe6f7',[x,4.88,3.51],[A,0,0]]])]);
  const tri=new T3.Shape(); tri.moveTo(-7.2,0); tri.lineTo(7.2,0); tri.lineTo(0,2.5); tri.closePath(); const gab=new T3.ExtrudeGeometry(tri,{depth:.2,bevelEnabled:false}); put([[gab,wall,[9.1,3.18,0],[0,Math.PI/2,0]]]); FRONT.w=put([[gab,wall,[-.1,3.18,0],[0,Math.PI/2,0]]]); FRONT.w.position.x=-9.1;
  [[-9.1,-13.2],[-13.2,-16.8],[-16.8,-20.9],[-20.9,-24.8]].forEach(([a,b],i)=>{ FRONT.cols[i]=put([...roof(a,b),[bx(a-b,3.2,.24),wall,[(a+b)/2,1.6,7.12]],...base(a,b),...win((a+b)/2,2),...awn((a+b)/2,2.6)]); });
  g.add(FRONT.pm=panes(PN));
  const t=(m,x,y,z)=>{ m.position.set(x,y,z); m.material.transparent=true; g.add(m); FRONT.txt.push(m); return m; }; t(lbl('Prickle Park','#ffffff',5.2,.95,84),-1.6,3.98,7.83);
  FRONT.o=t(lbl('OPEN','#ffffff',1.5,.42,110),5.5,2.72,7.27); FRONT.c=t(lbl('CLOSED','#ffd9cc',1.5,.42,100),5.5,2.72,7.27);
}
const shutIn=(x,z)=>FRONT.op>.5&&z<7*K&&x>WEST-.3&&x<9.3*K;      /* lo que queda tapado por la fachada */
function stepFront(S,on,dt) {
  const F=FRONT, T=on?1:0; F.op+=(T-F.op)*(1-Math.exp(-dt*7)); if (Math.abs(T-F.op)<.015) F.op=T; F.g.visible=F.op>.02; if (!F.g.visible) return;
  const solid=F.op>.985; if (F.m.transparent===solid) { F.m.transparent=!solid; F.m.needsUpdate=true; } F.m.opacity=F.op; F.m.depthWrite=F.op>.5; for (const t of F.txt) t.material.opacity=F.op; F.o.visible=S.phase==='open'; F.c.visible=!F.o.visible;
  const n=openCols(S.own); F.cols.forEach((c,i)=>{ c.visible=i<n; }); F.w.position.x=[-9.1,-13.2,-16.8,-20.9,-24.8][n];
}
/* --- grandes atracciones --- */
const GOLD=new T3.MeshPhongMaterial({vertexColors:true,color:'#ffcf52',emissive:'#7a4a00',specular:'#fff2b0',shininess:70});
const landO={}, landS={};
function landModel(k) {
  const g=new T3.Group(), add=(P,x=0,y=0,z=0)=>{ const m=mesh(P,1); m.position.set(x,y,z); g.add(m); return m; };
  if (k==='statue') { add([[rb(1.7,.35,1.5,.06),'#e9e2d4',[0,.17,0]],[rb(1.25,.55,1.1,.05),'#cfc6b4',[0,.6,0]],...bolt(0,.6,.57,2.4,'#ffc933')]); const c=makeCat('gardener',2.9); for (const n of ['body','head','fl','fr','bl','br']) c[n].material=GOLD; c.position.y=.86; c.rotation.y=.35; g.add(c); }
  if (k==='mill') { add([[cy(.5,.85,2.9,10),'#fff6e6',[0,1.45,0]],[cn(.68,.75,10),'#d9573f',[0,3.25,0]],[rb(.5,.95,.08,.04),'#8a5a3c',[0,.5,.79]],[cy(.16,.16,.06,18),'#bfe6f7',[0,1.75,.64],[1.57,0,0]]]); g.spin=add([[sp(.14),'#ffc933',[0,0,.06]],...[0,1,2,3].flatMap(i=>{ const a=i*1.571+.4; return [[bx(.09,1.5,.05),'#a4673f',[Math.sin(a)*.75,Math.cos(a)*.75,0],[0,0,-a]],[bx(.42,1.05,.03),i%2?'#ffffff':'#ffd98a',[Math.sin(a)*.92+Math.cos(a)*.2,Math.cos(a)*.92-Math.sin(a)*.2,.02],[0,0,-a]]]; })],0,2.75,.72); g.ax='z'; }
  if (k==='merry') { add([[cy(1.25,1.3,.2,36),'#d9668a',[0,.1,0]],[cy(1.12,1.12,.03,36),'#fff0d6',[0,.215,0]]]); const P=[[cy(.14,.14,2,16),'#ffc933',[0,1.2,0]],[cn(1.35,.7,24),(x,y,z)=>Math.sin(Math.atan2(z,x)*6)>0?'#ff7f6b':'#ffffff',[0,2.5,0]],[cy(1.3,1.3,.14,36),'#ffc933',[0,2.12,0]],[sp(.13),'#ffc933',[0,2.92,0]]]; for (let i=0;i<5;i++) { const a=i*1.257, x=Math.cos(a)*.86, z=Math.sin(a)*.86, q=.62+(i%2)*.2; P.push([cy(.025,.025,1.9,8),'#ffffff',[x,1.15,z]],[sp(.2,16,10),RAIN[i],[x,q,z],[0,-a,0],[.8,.8,1.25]],[sp(.12,14,10),SKN,[x-Math.sin(a)*.22,q+.1,z+Math.cos(a)*.22]]); } g.spin=add(P); g.ax='y'; }
  if (k==='balloon') { add([[cy(.75,.75,.06,30),'#ffffff',[0,.04,0]],[cy(.6,.6,.07,30),'#ff7f6b',[0,.04,0]]]); g.spin=add([[new T3.SphereGeometry(1.15,28,20),(x,y,z)=>RAIN[Math.min(5,((Math.atan2(z,x)+Math.PI)/6.2832*12|0)%6)],[0,2.95,0],[0,0,0],[1,1.12,1]],[cy(.42,.24,.4,20),'#ffc933',[0,1.72,0]],[rb(.6,.45,.6,.08),'#a4673f',[0,.75,0]],[rb(.66,.08,.66,.03),'#7b4a33',[0,.98,0]],...[-1,1].flatMap(a=>[-1,1].map(b=>[cy(.012,.012,.75,6),'#7b4a33',[a*.25,1.3,b*.25]]))]); g.ax='bob'; }
  if (k==='wheel') { add([...[-1,1].flatMap(s=>[-1,1].map(q=>[bx(.12,2.75,.12),'#7a5ae0',[s*.62,1.25,q*.42],[0,0,s*.47]])),[rb(3.4,.16,1.4,.05),'#e9e2d4',[0,.08,0]],[cy(.1,.1,1,14),'#ffc933',[0,2.35,0],[1.57,0,0]]]); g.spin=add([...[-.3,.3].flatMap(z=>[[new T3.TorusGeometry(1.75,.05,8,40),'#ff7f6b',[0,0,z]],...[0,1,2,3].map(i=>[bx(.05,3.5,.05),'#ffffff',[0,0,z],[0,0,i*Math.PI/4]])])],0,2.35,0); g.cab=[]; for (let i=0;i<8;i++) g.cab.push(add([[rb(.46,.3,.5,.08),RAIN[i%6],[0,-.32,0]],[cn(.34,.18,10),'#ffffff',[0,.02,0]],[cy(.015,.015,.32),'#5a5f6b',[.18,-.12,0]],[cy(.015,.015,.32),'#5a5f6b',[-.18,-.12,0]]])); g.ax='z'; }
  return g;
}
function landMove(g,t) { if (!g.spin) return; if (g.ax==='bob') { g.spin.position.y=.25+Math.sin(t*.8)*.22; g.spin.rotation.y=t*.25; } else g.spin.rotation[g.ax]=t*(g.ax==='y'?.6:g.cab?.3:.9); if (g.cab) g.cab.forEach((c,i)=>{ const a=t*.3+i*Math.PI/4; c.position.set(Math.cos(a)*1.75,2.35+Math.sin(a)*1.75,0); }); }
function buildLand(lbl) {
  for (const k in LAND) { const o=LAND[k], g=landO[k]=landModel(k); landMove(g,0); g.position.set(o.x,.02,o.z); g.visible=false; cityG.add(g);
    const q=landS[k]=new T3.Group(); q.add(mesh([[rb(o.w+.3,.05,o.d+.3,.02),'#e8d3ac',[0,.02,0]],[rb(1.7,.85,.08,.05),'#ffffff',[0,1.05,0]],[rb(1.7,.34,.1,.05),'#7a5ae0',[0,1.35,0]],...[-.6,.6].map(s=>[cy(.04,.04,.9),'#c98552',[s,.42,-.03]])],1)); const a=lbl(o.n,'#ffffff',1.6,.3,74), b=lbl('$'+o.cost.toLocaleString('en-US'),'#12343b',1.5,.46,130); a.position.set(0,1.35,.056); b.position.set(0,.94,.046); q.add(a,b); q.position.set(o.x,0,o.z); q.visible=false; cityG.add(q); }
}
/* --- vecinos: se mueven solo en tu pantalla; pasean, se saludan, conversan, juegan y compran --- */
const NP=[], npcBall={a:0,b:1,t:0}; let npcOn=false, nBall;
const NWAY=[[-24,27],[-18,27],[-10.3,27.2],[-10.25,20],[0,20.2],[10.25,20],[10.3,27.2],[18,27],[24,27],[-10.8,29.6],[0,29.6],[10.8,29.6],[-11,38],[11,38],[-18,38.2],[18,38.2],[-22,20],[22,20],[-2.7,28.5],[1.8,29.2]];
const NLINK=[[1],[0,2],[1,3,9],[2,4,16],[3,5],[4,6,17],[5,7,11],[6,8],[7],[2,10,12],[9,11,18,19],[10,6,13],[9,14],[11,15],[12],[13],[3],[5],[10,9],[10,11]];
function dogGeo() { const c='#c98a4f', w='#fff3de'; return {b:merge([[sp(.17),c,[0,.3,0],[0,0,0],[.95,.9,1.5]],[sp(.15),c,[0,.5,.26]],[sp(.075),w,[0,.46,.39]],[sp(.03),'#2a1a20',[0,.48,.46]],...[-1,1].flatMap(k=>[[sp(.02),'#2a1a20',[k*.06,.54,.39]],[sp(.07),'#8a5a34',[k*.14,.5,.24],[0,0,k*.3],[.5,1.3,.8]]]),[to(.11,.02),'#e2475f',[0,.41,.17],[1.1,0,0]],[cn(.035,.24,8),c,[0,.44,-.26],[-.7,0,0]]]),l:merge([-1,1].flatMap(k=>[.14,-.14].map(z=>[cy(.035,.035,.22,8),w,[k*.08,.11,z]])))}; }
function initNpcs() {
  const add=(o)=>{ o.k=NP.length; o.o=makeHuman(o.look||{...customerLook(o.k*37+11),hat:o.hat??-1,apron:o.apron,...(o.apron?{role:''}:o.kid?{role:'student'}:{})}); if (o.kid) o.o.scale.setScalar(.72); o.t=rnd(0,4); o.busy=0; SC.add(o.o); NP.push(o); o.o.position.set(o.x*K,0,o.z*K); return o; };
  for (let i=0;i<9;i++) { const n=(i*2+1)%NWAY.length; add({role:'walk',n,p:n,x:NWAY[n][0]+(i%3-1)*.5,z:NWAY[n][1],v:rnd(.9,1.35),dog:i===2}); }
  for (const [x,z,s] of [[-20,27.6,.7],[15.4,27.4,.7],[2.6,22.6,.7],[-16,38.6,.7]]) { const a=add({role:'chat',x:x-s,z,r:Math.PI/2}), b=add({role:'chat',x:x+s,z,r:-Math.PI/2}); a.mate=b; b.mate=a; a.lead=1; }
  add({role:'ball',x:-7.6,z:34.9,r:Math.PI/2,kid:1}); add({role:'ball',x:-7.6+4.6,z:35.6,r:-Math.PI/2,kid:1});
  for (let i=0;i<3;i++) add({role:'tag',x:3,z:32,kid:1,i});
  add({role:'swing',x:5.7,z:35,r:0,kid:1}); add({role:'sit',x:3.4,z:28.1,r:0}); add({role:'sit',x:-3,z:31.1,r:0}); CITY.shops.forEach((b,i)=>add({role:'sell',x:b[0]/K-.8,z:b[1]/K-1.85,r:0,in:1,look:sellerLook(i)})); CITY.houses.forEach((b,i)=>add({role:'home',x:b[0]/K,z:b[1]/K-1.8,r:0,in:1,look:RLOOK[i]}));
  const D=dogGeo(); for (const n of NP) if (n.dog) { n.d=new T3.Group(); for (const q of ['b','l']) { const m=new T3.Mesh(D[q],MAT); m.castShadow=true; n.d.add(m); } SC.add(n.d); }
  nBall=new T3.Mesh(G.toy,MAT); nBall.castShadow=true; SC.add(nBall);
}
const sellerLook=i=>({...customerLook([5,23,41,67][i]),role:'',hat:[4,1,4,-1][i],apron:CITY.shops[i][6]});
const RLOOK=[{skin:SKIN[0],hair:'#d9d5dd',wear:'#c77fb0',pants:'#6b5b7a',apron:'#fff4e0',hat:-1,style:2},{skin:SKIN[2],hair:HAIR[0],wear:'#4f9e8a',pants:'#38455a',hat:-1,style:0},{skin:SKIN[1],hair:HAIR[1],wear:'#ffb03d',pants:'#4d4a58',hat:2,apron:'#e2502f',style:1},{skin:SKIN[3],hair:'#8a8590',wear:'#3f7fb8',pants:'#5b4a3a',hat:1,apron:'#d9573f',style:0}];
const talkable=n=>!n.gone&&!n.kid&&(n.role==='walk'||n.role==='chat'||n.role==='sit');
const SAY={chat:['heart','z:dance','coin','cat:runner','z:garden','can','food'],hi:'wave'};
function stepNpcs(t,dt,on) {
  if (!NP.length) initNpcs(); if (on!==npcOn||!NP.vis) { npcOn=on; NP.vis=1; for (const n of NP) { n.o.visible=on; if (n.d) n.d.visible=on; } nBall.visible=on; } if (!on) return;
  for (const n of NP) {
    const gone=!!(S&&S.inv&&S.inv.includes(n.k)); if (gone!==!!n.gone) { n.gone=gone; n.o.visible=!gone; if (n.d) n.d.visible=!gone; n.busy=0; } if (gone) { n.say=''; continue; }
    const o=n.o, P=o.position; let mv=false, say='', arm=0; n.t-=dt;
    if (n.role==='walk') {
      if (n.busy>0) { n.busy-=dt; if (n.mate) { o.rotation.y=angle(o.rotation.y,Math.atan2(n.mate.o.position.x-P.x,n.mate.o.position.z-P.z),dt*6); const a=((t*.45+n.k*.5)|0)%2; if (a===(n.first?0:1)) { say=SAY.chat[(n.k+(t*.45|0))%7]; arm=1; } } if (n.busy<=0) { n.mate=null; n.rest=rnd(9,16); } }
      else if (me&&dist(P.x,P.z,me.x,me.z)<1.55) n.rest=2; else { n.rest=(n.rest||0)-dt; const q=NWAY[n.n], ox=((n.k%3)-1)*.45, tx=(q[0]+ox)*K, tz=(q[1]+((n.k%2)-.5)*.7)*K, d=dist(P.x,P.z,tx,tz); mv=true;
        if (d<.25) { const L=NLINK[n.n].filter(i=>i!==n.p), w=pick(L.length?L:NLINK[n.n]); n.p=n.n; n.n=w; } else { P.x+=(tx-P.x)/d*n.v*dt; P.z+=(tz-P.z)/d*n.v*dt; o.rotation.y=angle(o.rotation.y,Math.atan2(tx-P.x,tz-P.z),dt*7); }
        if (n.rest<=0) for (const m of NP) if (m!==n&&!m.gone&&m.role==='walk'&&m.busy<=0&&(m.rest||0)<=0&&dist(P.x,P.z,m.o.position.x,m.o.position.z)<1.15) { n.busy=m.busy=rnd(4.5,8); n.mate=m; m.mate=n; n.first=1; m.first=0; break; } }
      if (n.d) { const a=o.rotation.y, D=n.d; const X=P.x+Math.cos(a)*.6+Math.sin(a)*.35, Z=P.z-Math.sin(a)*.6+Math.cos(a)*.35; D.position.x+=(X-D.position.x)*Math.min(1,dt*6); D.position.z+=(Z-D.position.z)*Math.min(1,dt*6); D.rotation.y=angle(D.rotation.y,a,dt*6); D.children[0].rotation.z=Math.sin(t*(mv?16:9))*.05; D.position.y=mv?Math.abs(Math.sin(t*11))*.05:0; }
    } else if (n.role==='chat') { o.rotation.y=n.r; const a=((t*.4+(n.x|0))|0)%2; if (a===(n.lead?0:1)) { say=SAY.chat[Math.abs((n.x|0)+(t*.4|0))%7]; arm=1; } }
    else if (n.role==='tag') { const a=t*1.15+n.i*(n.i?.62:0)-n.i*1.1, w=1+Math.sin(t*.7)*.12, ox=P.x, oz=P.z; P.x=(.7+Math.cos(a)*1.9*w)*K; P.z=(33.9+Math.sin(a)*1.5*w)*K; P.x-=0; o.rotation.y=Math.atan2(P.x-ox,P.z-oz); mv=true; arm=n.i?1:0; if (n.i===0&&(t|0)%6===0) say='heart'; }
    else if (n.role==='swing') { const s=Math.sin(t*2.3); P.set(n.x*K,(.35+(1-Math.cos(s*.6))*1.2)*K,(n.z+Math.sin(s*.6)*1.5)*K); o.rotation.y=0; if ((t|0)%9===0) say='heart'; }
    else if (n.role==='sit') { P.y=-.02; o.rotation.y=n.r; if (((t+n.k*3)|0)%11<2) say=SAY.chat[n.k%7]; }
    else { o.rotation.y=n.r; if (n.role==='sell'&&!n.in&&((t+n.k)|0)%8<2) { say='coin'; arm=1; } if (n.role==='buy'&&((t+4)|0)%8<2) { say='toy'; arm=1; } }
    let near=me&&dist(P.x,P.z,me.x,me.z)<1.7; if (near&&n.role!=='tag'&&n.role!=='swing'&&!(n.busy>0)) { arm=2; say=n.role==='walk'||n.role==='chat'||n.role==='sit'?'talk':'wave'; if (n.role!=='chat') o.rotation.y=angle(o.rotation.y,Math.atan2(me.x-P.x,me.z-P.z),.2); if (n.role==='walk') mv=false; }
    poseHuman(o,t*(n.role==='tag'?1.25:1),mv,false,false);
    if (n.role==='sit'||n.role==='swing') { o.ll.rotation.x=o.lr.rotation.x=n.role==='swing'?-1.2+Math.sin(t*2.3)*.5:-1.45; if (n.role==='swing') o.al.rotation.x=o.ar.rotation.x=-2.2; }
    if (arm===1) { o.ar.rotation.x=-1+Math.sin(t*7+n.k)*.35; o.ar.rotation.z=.25; } else if (arm===2) { o.ar.rotation.x=-2.75; o.ar.rotation.z=.25+Math.sin(t*10)*.35; }
    n.say=say;
  }
  const B=NP.filter(n=>n.role==='ball'), q=npcBall; q.t+=dt/1.15; if (q.t>=1) { q.t=0; [q.a,q.b]=[q.b,q.a]; } const a=B[q.a], b=B[q.b], e=Math.min(1,q.t*1.35); a.o.rotation.y=a.r; b.o.rotation.y=b.r; nBall.position.set((a.x+(b.x-a.x)*e)*K,.6+Math.sin(e*Math.PI)*1.1,(a.z+(b.z-a.z)*e)*K); nBall.rotation.x=t*8; if (q.t<.18) a.o.ar.rotation.x=a.o.al.rotation.x=-2; if (q.t>.55) b.o.ar.rotation.x=b.o.al.rotation.x=-1.5;
  if (me) for (const c of cityB) { const x=c.x*K, z=c.z*K, w=c.w*K/2+.5, inn=c.lid&&Math.abs(me.x-x)<c.w*K/2&&Math.abs(me.z-z)<c.d*K/2+.12, mine=c.bld&&Math.abs(me.x-x)<c.w*K/2&&Math.abs(me.z-z)<c.d*K/2+.12, hide=!mine&&me.z<(c.bld?z+c.d*K/2-.25:z)&&me.z>z-c.d*K/2-c.far&&Math.abs(me.x-x)<w+(c.bld?.75:.4), M=c.m.material, T=inn?0:hide?(c.lid?0:.28):1; if (c.wl) { const q=hide?.09:1; c.m.scale.y+=(q-c.m.scale.y)*Math.min(1,dt*9); if (c.hg) c.hg.visible=c.m.scale.y>.8; } else { M.opacity+=(T-M.opacity)*Math.min(1,dt*9); c.m.visible=M.opacity>.03; const tr=M.opacity<.98; if (M.transparent!==tr) { M.transparent=tr; M.needsUpdate=true; } M.depthWrite=M.opacity>.5; } if (c.l) c.l.visible=!hide&&!inn; }
  if (Math.random()<dt*26) drop(CITY.fount.x,1.2*K+.1,CITY.fount.z,pick(['#a8e4fa','#ffffff']),rnd(-.9,.9),rnd(2.2,3),rnd(-.9,.9),.05,.75);
}
/* miniaturas de los modelos para los menús */
const PEND='data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7#', thQ=[]; let thShot=null;
const TH=new Proxy({},{ get(o,k) { if (o[k]||typeof k!=='string'||!/^(cat|baby|look):/.test(k)||!BREED[k.slice(k.indexOf(':')+1).split(',')[0]]) return o[k]; if (!thQ.includes(k)) thQ.push(k); return PEND+k; } });
/* devuelve true si usó el lienzo: hay que recuperar su tamaño antes de dibujar el juego */
function thumbStep() {
  if (!thQ.length||!thShot) return false; const k=thQ.splice(Math.max(0,thQ.findIndex(q=>q[0]==='c')),1)[0], A=k.slice(k.indexOf(':')+1).split(','), b=A[0], had=!!gCat[b], o=makeCat(b), bb=k[0]==='b'||A[1]==='1', lk=k[0]==='l'; if (bb) babyLook(o); if (lk) dressUp(o,{b,ht:A[2],fc:A[3],bc:A[4]}); o.rotation.y=bb?.2:-.1; TH[k]=lk?thShot(o,bb?.45:.36,bb?2.1:1.75):thShot(o,bb?.42:.35,bb?2.15:1.72);
  if (!had) { for (const g of ['body','head','leg']) gCat[b][g].dispose(); delete gCat[b]; } document.querySelectorAll('img[src$="#'+k+'"]').forEach(i=>{ i.src=TH[k]; }); return true;
}
function purgeCats(S) { const K=Object.keys(gCat); if (K.length<26) return; const U=new Set([...allCats(S),...S.wild||[]].map(a=>a.b).concat('gardener','painter')); for (const b of K) if (!U.has(b)) { for (const g of ['body','head','leg']) gCat[b][g].dispose(); delete gCat[b]; } }
function thumbs() {
  const s=new T3.Scene(), c=new T3.PerspectiveCamera(28,1,.1,20); s.add(new T3.HemisphereLight('#ffffff','#c9a68a',2.2)); const d=new T3.DirectionalLight('#fff',2); d.position.set(2,4,4); s.add(d);
  R.setPixelRatio(1); R.setSize(150,150,false); R.setClearColor(0,0);
  const shot=(o,h,z)=>{ R.setPixelRatio(1); R.setSize(150,150,false); R.setClearColor(0,0); s.add(o); c.position.set(z*.45,h+z*.35,z); c.lookAt(0,h,0); R.render(s,c); const u=R.domElement.toDataURL(); s.remove(o); return u; }; thShot=shot;
  for (const k in PROD) TH[k]=shot(new T3.Mesh(G[k],MAT),k==='food'||k==='can'?.2:.13,1.25);
  for (let i=0;i<25;i++) if (i<17||i>22) { const o=makeHuman({...customerLook(i*37+11),hat:-1}); o.rotation.y=.2; TH['np:'+i]=shot(o,1.3,1.75); }
  for (let i=0;i<4;i++) { TH['home:'+i]=shot(makeHuman(RLOOK[i]),1.3,1.75); TH['shop:'+i]=shot(makeHuman(sellerLook(i)),1.3,1.75); }
  for (const k in LAND) { const o=landModel(k); landMove(o,.4); TH['l:'+k]=shot(o,k==='statue'?1:1.9,k==='statue'?6:11); }
  { const o=babyLook(makeCat('gardener')); o.rotation.y=.45; TH.baby=shot(o,.36,1.7); }
  { const o=makeCat('painter'); o.rotation.y=-.1; TH.cat=TH['cat:painter']=shot(o,.29,1.5); }
  for (let i=0;i<8;i++) { const o=makeHuman(playerLook({c:i})); o.rotation.y=.25; TH['face:'+i]=shot(o,1.3,1.75); }
  const o=new T3.Mesh(merge([[rb(1.7,.62,1.05,.2),'#ffffff',[0,.35,0]],[rb(1.42,.06,.78,.03),'#79cdea',[0,.65,0]],...[0,1,2,3,4,5].map(i=>[sp(.15),'#e9f6ff',[-.5+i*.2,.72+(i%2)*.1,.1]])]),MAT); TH.tub=shot(o,.45,3.2);
  fxThumbs(shot);
  const X=(k,p,h,z)=>{ TH[k]=shot(new T3.Mesh(merge(p),MAT),h,z); };
  X('z:track',[[cy(.025,.025,.9),'#c7cfd4',[-.3,.45,0]],...Array.from({length:20},(_,i)=>[bx(.12,.11,.02),(i+(i/5|0))%2?'#ffffff':'#2a2d44',[-.22+(i%5)*.12,.8-(i/5|0)*.11,0]])],.45,2.1); X('z:soccer',[[sp(.3,26,18),(x,y,z)=>Math.sin(x*17)+Math.sin(y*17)+Math.sin(z*17)>1.3?'#2a2d44':'#ffffff',[0,.3,0]]],.3,1.5);
  X('z:pool',[[to(.28,.12),(x,y,z)=>Math.sin(Math.atan2(y-.35,x)*4)>0?'#ff8a3d':'#ffffff',[0,.35,0]]],.35,1.9); X('z:moon',[[cy(.16,.2,.55,20),'#ffffff',[0,.35,0]],[cn(.17,.3,20),'#ff7f6b',[0,.77,0]],[cy(.08,.08,.02),'#7fd6ff',[0,.42,.19],[1.57,0,0]],...[0,2.1,4.2].map(a=>[rb(.05,.24,.2,.02),'#ff7f6b',[Math.sin(a)*.22,.15,Math.cos(a)*.22],[0,a,0]])],.46,2.2);
  X('z:garden',[[cy(.02,.025,.45),'#4f9e52',[0,.25,0]],...[0,1,2,3,4].map(j=>[sp(.12),'#ff7f6b',[Math.cos(j*1.257)*.15,.6+Math.sin(j*1.257)*.15,0],[0,0,0],[1,1,.5]]),[sp(.1),'#ffcf3d',[0,.6,.06]]],.45,1.9); X('z:art',[[cy(.34,.34,.05,28),'#c98552',[0,.35,0],[1.4,0,0],[1.15,1,1]],...RAIN.map((c,i)=>[sp(.07),c,[Math.cos(i)*.22,.36+Math.sin(i)*.2,.05],[0,0,0],[1,1,.5]])],.35,1.7);
  X('z:dance',[[new T3.TorusGeometry(.27,.035,8,24,Math.PI),'#2a2d44',[0,.35,0]],...[-1,1].flatMap(k=>[[rb(.13,.26,.2,.05),'#8a3fa0',[k*.27,.27,0]],[rb(.05,.2,.16,.02),'#ffcf3d',[k*.2,.27,0]]])],.36,1.75);
  X('z:kitchen',[[cy(.3,.27,.3,26),'#c7cfd4',[0,.25,0]],[to(.3,.025),'#8c98a2',[0,.4,0],[1.57,0,0]],[cy(.28,.28,.02,26),'#ff7f6b',[0,.38,0]],[cy(.025,.025,.6),'#a4673f',[.12,.62,0],[0,0,-.4]],...[-1,1].map(k=>[to(.07,.02),'#39424e',[k*.35,.3,0]])],.4,1.9);
  X('z:beach',[[cy(.5,.5,.05,30),'#f7dfa6',[0,.03,0]],[cy(.025,.025,.9),'#ffffff',[0,.45,0]],[cn(.5,.26,8),(x,y,z)=>Math.sin(Math.atan2(z,x)*4)>0?'#ff7f6b':'#ffffff',[0,.95,0]],[sp(.1),'#ffcf3d',[.28,.13,.2]]],.5,2.4);
  X('cap3',[[rb(1,.08,.8,.03),'#7fc069',[0,.04,0]],[rb(.4,.4,.35,.04),'#e2502f',[-.2,.26,0]],[cn(.33,.26,4),'#fff0d6',[-.2,.58,0],[0,.78,0]],[cy(.03,.04,.3),'#7b4a33',[.28,.2,0]],[sp(.18),'#4f9e52',[.28,.46,0]]],.32,2.1);
  X('s:price',[[cy(.3,.3,.1,30),'#ffc933',[-.1,.2,0],[1.2,0,0]],[cy(.3,.3,.1,30),'#ffd860',[.1,.45,-.05],[1.2,0,0]]],.35,1.8); X('s:charm',[...bolt(0,.4,0,4.2,'#ff5f9a')],.4,1.9); X('s:luck',[...[0,1,2,3].map(i=>[sp(.17),'#5cae57',[Math.cos(i*1.57+.78)*.18,.45+Math.sin(i*1.57+.78)*.18,0],[0,0,0],[1,1,.4]]),[cy(.02,.03,.4),'#3f8f4a',[.05,.12,0],[0,0,.2]]],.38,1.7);
  X('s:hands',[[sp(.2),'#ffb3c4',[-.14,.42,0],[0,0,.5],[1,1.2,.6]],[sp(.2),'#ffb3c4',[.14,.42,0],[0,0,-.5],[1,1.2,.6]],[cn(.28,.4,20),'#ffb3c4',[0,.17,0],[Math.PI,0,0],[1,1,.55]],[sp(.06),'#ffffff',[-.16,.52,.12]]],.3,1.7); X('s:calm',[[sp(.13),'#3b2f86',[-.17,.17,0],[0,0,.4],[1.2,.85,.7]],[sp(.13),'#3b2f86',[.2,.24,0],[0,0,.4],[1.2,.85,.7]],[cy(.022,.022,.5),'#3b2f86',[-.06,.4,0]],[cy(.022,.022,.5),'#3b2f86',[.31,.47,0]],[bx(.4,.09,.05),'#3b2f86',[.125,.68,0],[0,0,.19]]],.4,1.7);
  X('g:cake',[[cy(.34,.34,.24,30),'#fff0d6',[0,.14,0]],[cy(.35,.35,.07,30),'#ff7fa6',[0,.28,0]],...[0,1,2,3,4,5].map(i=>[sp(.05),'#c0253f',[Math.cos(i*1.05)*.24,.34,Math.sin(i*1.05)*.24]])],.2,1.7); X('g:honey',[[cy(.24,.22,.4,24),'#ffb52e',[0,.22,0]],[cy(.25,.25,.08,24),'#fff6e2',[0,.46,0]],[bx(.3,.16,.02),'#fff6e2',[0,.22,.23]]],.26,1.6);
  X('g:puzzle',[[sp(.26,22,16),(x,y,z)=>(Math.floor(x*9)+Math.floor(y*9)+Math.floor(z*9))%2?'#1fa3a3':'#ffcf3d',[0,.28,0]]],.28,1.5); X('g:whistle',[[cy(.18,.18,.16,24),'#ffc933',[0,.25,0],[1.57,0,0]],[rb(.34,.12,.15,.03),'#ffc933',[.2,.36,0]],[to(.06,.015),'#e79a00',[-.2,.38,0]]],.28,1.4);
  X('g:cocoa',[[cy(.22,.18,.32,24),'#e2502f',[0,.18,0]],[to(.09,.025),'#e2502f',[.24,.19,0]],[cy(.19,.19,.02,24),'#6b3f2a',[0,.34,0]],[sp(.06),'#ffffff',[-.05,.37,.04]],[sp(.05),'#ffffff',[.07,.36,-.02]]],.22,1.5); X('g:tea',[[sp(.24),'#7fc0b0',[0,.24,0],[0,0,0],[1.1,.9,1.1]],[cy(.03,.05,.24),'#7fc0b0',[-.3,.3,0],[0,0,.9]],[to(.11,.025),'#7fc0b0',[.28,.26,0]],[sp(.05),'#ffc933',[0,.49,0]]],.26,1.6);
  for (const k in DECO) { const o=new T3.Mesh(decoGeo(k),MAT), q=DECO[k], m=Math.max(q.w,q.d); o.rotation.y=-.35; o.geometry.computeBoundingBox(); const h=q.f?.1:o.geometry.boundingBox.max.y; TH['d:'+k]=q.f?(()=>{ o.rotation.set(.75,0,0); return shot(o,.05,m*2); })():shot(o,h*.46,Math.max(h*1.95,m*2.1)); }
  for (const k in HOME) { const c={cabin:['#e8c290','#8a5a3c'],garden:['#cfe8c4','#d9668a'],castle:['#d9d4ee','#6a55a8']}[k]; X('h:'+k,[[rb(1.2,.8,.9,.05),c[0],[0,.4,0]],...(k==='castle'?[-1,1].flatMap(s=>[[cy(.22,.24,1.3,16),c[0],[s*.6,.65,.2]],[cn(.3,.5,16),c[1],[s*.6,1.55,.2]]]):[[cn(1.02,.65,4),c[1],[0,1.12,0],[0,.785,0],[1,1,.8]]]),[rb(.3,.5,.05,.02),c[1],[0,.26,.46]],...[-1,1].map(s=>[rb(.22,.24,.05,.02),'#bfe6f7',[s*.38,.5,.46]])],.6,3.6); }
  X('deco',[[cy(.045,.045,.55,10),'#c98552',[.1,.25,0],[0,0,-.3]],[rb(.55,.24,.24,.08),'#4fb8e0',[-.02,.66,0],[0,0,-.3]]],.42,1.9);
  X('mystery',[[rb(.62,.5,.52,.05),'#8a5fc0',[0,.25,0]],[rb(.68,.12,.58,.04),'#ffcf3d',[0,.5,0]],[bx(.1,.5,.54),'#ffcf3d',[0,.25,0]],...[-1,1].map(k=>[sp(.12),'#ffcf3d',[k*.12,.62,0],[0,0,k*.4],[1.2,.7,.6]]),[to(.075,.028),'#ffffff',[.17,.3,.27],[0,0,-.6],[1,1,.6]],[sp(.03),'#ffffff',[.17,.13,.27]]],.32,2);
  X('freshbox',[[rb(.62,.5,.52,.05),'#2f9a8a',[0,.25,0]],[rb(.68,.12,.58,.04),'#ff8fb5',[0,.5,0]],[bx(.1,.5,.54),'#ff8fb5',[0,.25,0]],...[-1,1].map(k=>[sp(.12),'#ff8fb5',[k*.12,.62,0],[0,0,k*.4],[1.2,.7,.6]]),[STAR,'#ffffff',[.18,.24,.27],[0,0,0],[1.1,1.1,1]]],.32,2);
  X('book',[[rb(.8,.07,.56,.02),'#c0503a',[0,.05,0]],...[-1,1].flatMap(k=>[[rb(.36,.06,.5,.02),'#fffdf2',[k*.185,.11,0],[0,0,k*.12]],...[0,1,2].map(i=>[bx(.2,.008,.03),'#c9b79a',[k*.2,.155,-.1+i*.1],[0,0,k*.12]])]),[STAR,'#ffc933',[-.18,.17,-.14],[-1.57,0,0],[.6,.6,.4]]],.06,1.75);
  X('box',[[rb(.62,.5,.52,.03),'#cf9b62',[0,.25,0]],[bx(.63,.02,.12),'#ecd3ab',[0,.5,0]],[bx(.12,.2,.01),'#ecd3ab',[0,.42,.262]]],.25,1.7);
  X('coin',[[cy(.3,.3,.08,30),'#ffc933',[0,.3,0],[1.57,0,0]],[to(.27,.035),'#e79a00',[0,.3,.04]],...bolt(0,.3,.05,2.1,'#fff6d0')],.3,1.45);
  X('heart',[[sp(.17),'#ff4f74',[-.12,.38,0],[0,0,.5],[1,1.2,.7]],[sp(.17),'#ff4f74',[.12,.38,0],[0,0,-.5],[1,1.2,.7]],[cn(.235,.36,20),'#ff4f74',[0,.16,0],[Math.PI,0,0],[1,1,.65]]],.28,1.55);
  X('clean',[[cy(.03,.03,.7),'#c98552',[.12,.55,0],[0,0,-.35]],[rb(.42,.12,.14,.04),'#1fa3a3',[-.02,.2,0],[0,0,-.35]],[rb(.4,.2,.12,.03),'#ffdf6b',[-.07,.06,0],[0,0,-.35]]],.42,2.2);
  X('feed',[[cy(.36,.26,.2,26),'#1fa3a3',[0,.1,0]],[sp(.3),(x,y,z)=>hash(x*30|0,y*30|0,z*30|0)>.5?'#c98238':'#a4622b',[0,.18,0],[0,0,0],[1,.4,1]]],.14,1.75);
  X('pc',[[rb(.9,.62,.08,.04),'#2c3440',[0,.55,0]],[bx(.78,.5,.01),'#7fd6ff',[0,.55,.045]],[rb(.12,.25,.08,.03),'#2c3440',[0,.16,0]],[rb(.4,.05,.25,.02),'#2c3440',[0,.03,0]],...bolt(0,.55,.06,2.6,'#ffffff')],.4,2.4);
  X('open',[[rb(1,.56,.08,.05),'#38a257',[0,.45,0]],[cn(.17,.28,3),'#ffffff',[.03,.45,.06],[0,0,-1.57],[1,1,.3]]],.45,2.2);
  X('drop',[[rb(.7,.16,.5,.05),'#cf9b62',[0,.08,0]],[cn(.2,.26,20),'#e2502f',[0,.4,0],[Math.PI,0,0]],[cy(.08,.08,.3),'#e2502f',[0,.66,0]]],.36,2);
  X('cap1',[[rb(1,.06,.8,.02),'#ffd27a',[0,.03,0]],[to(.3,.05),'#e2603a',[0,.07,0],[1.57,0,0]]],.05,2.1); X('shoes',[[rb(.24,.14,.5,.06),'#e2502f',[-.17,.13,0]],[rb(.25,.06,.52,.03),'#fff',[-.17,.04,0]],[sp(.11),'#e2502f',[-.17,.2,-.13]],[rb(.24,.14,.5,.06),'#e2502f',[.17,.13,.06]],[rb(.25,.06,.52,.03),'#fff',[.17,.04,.06]],[sp(.11),'#e2502f',[.17,.2,-.07]]],.12,1.6);
  X('roomba',[[cy(.36,.38,.14,24),'#39424e',[0,.1,0]],[cy(.2,.2,.03),'#8fe3c8',[0,.18,0]]],.1,1.8); X('sign',[[rb(1,.5,.08,.05),'#e2502f',[0,.35,0]],...bolt(0,.35,.06,3,'#ffef9a'),...[0,1,2,3,4,5].map(i=>[sp(.045),'#fff3a8',[-.4+i*.16,.62,.03]])],.36,2);
  X('tree',[[cy(.08,.1,.7),'#8a5a3c',[0,.35,0]],[sp(.34),'#5cae57',[0,.85,0]],[sp(.22),'#3f8f4a',[.25,.7,.05]],[sp(.22),'#3f8f4a',[-.25,.7,.05]]],.6,2.6); const ro=upObj.auto.clone(); ro.position.set(0,0,0); ro.visible=true; TH.auto=shot(ro,1.05,3.8);
  X('cap2',[[rb(.3,.5,.3,.04),'#ffc933',[0,.25,0]],[rb(.3,.34,.3,.04),'#dfe5ea',[-.31,.17,0]],[rb(.3,.22,.3,.04),'#d98a4a',[.31,.11,0]]],.25,2);
}

/* --- animaciones de trabajo: cada tarea tiene su herramienta y su gesto --- */
function hold(o,side,k) { const n='h'+side; if (o[n+'k']===k) return; o[n+'k']=k; if (o[n]) { o[side].remove(o[n]); o[n]=null; } if (k) { const m=new T3.Mesh(PROP[k],MAT); m.castShadow=true; o[side].add(m); o[n]=m; } }
function drop(x,y,z,c,vx,vy,vz,s,l) { pGeo=pGeo||new T3.IcosahedronGeometry(1,0); if (parts.length>200) return; const m=new T3.Mesh(pGeo,new T3.MeshBasicMaterial({color:c})); m.position.set(x,y,z); m.scale.setScalar(s); m.v=V(vx,vy,vz); m.l=l; SC.add(m); parts.push(m); }
const every=(dt,n)=>Math.random()<dt*n;
function actSpot(S,p) {        /* hacia dónde mirar mientras trabaja */
  const f=(L,i)=>L.find(q=>q.i===i); if (p.ak==='wash') return TUB; if (p.ak==='feed') return {x:FEED.x-.2,z:FEED.z}; if (p.ak==='clean') return f(S.mess,p.ai); if (p.ak==='pet') return f(allCats(S),p.ai); if (p.ak==='hfeed') return bowlOf(p.ai); if (p.ak==='serve') return {x:REG.x,z:REG.z}; if (p.ak==='build') return {x:ZONES[p.ai].x,z:ZONES[p.ai].z-.8}; if (p.ak==='stock') return PROD[p.ai]; return null;
}
function workPose(S,p,o,t,dt,mv) {
  const k=p.act?p.ak:'', g=p.pg, x=o.position.x, z=o.position.z, r=o.rotation.y, sx=Math.sin(r), cz=Math.cos(r), m=k==='clean'&&S.mess.find(q=>q.i===p.ai);
  hold(o,'ar',k==='wash'?'sponge':k==='clean'?(m&&m.k?'shovel':'mop'):k==='feed'||k==='hfeed'?'kibble':k==='build'?'hammer':k==='pet'?'brush':''); hold(o,'al',k==='clean'&&m&&m.k?'trash':'');
  let low=0; if (!k||mv&&k!=='wash') { o.low=(o.low||0)*.8; o.k.position.y-=o.low; return; }
  if (k==='wash') { const q=Math.sin(t*11); o.al.rotation.x=-1.15-q*.35; o.ar.rotation.x=-1.15+q*.35; o.al.rotation.z=.25; o.ar.rotation.z=-.25+q*.2; o.k.rotation.x=.16; o.head.rotation.z=q*.06;
    if (every(dt,34)) drop(TUB.x+.3*K+rnd(-.09,.09),1.36*K,TUB.z-.2*K+rnd(-.08,.08),pick(['#a8e4fa','#d9f3ff','#7fd0f0']),rnd(-.25,-.05),-1,rnd(0,.25),.035,.45);
    if (every(dt,13)) drop(TUB.x+rnd(-.4,.4),.75*K,TUB.z+rnd(-.2,.3),pick(['#ffffff','#e6f7ff']),rnd(-.5,.5),rnd(1.4,2.4),rnd(-.2,.7),rnd(.04,.085),.9); }
  else if (k==='clean') { low=.2; o.k.rotation.x=.34;
    if (m&&m.k) { const u=clamp((g-.45)/.5,0,1); o.ar.rotation.x=g<.45?-.45-Math.sin(g*14)*.25:-.5-u*1.1; o.ar.rotation.z=u*-.5; o.al.rotation.x=-1; o.al.rotation.z=-.35; if (u>0) { o.k.rotation.x=.34-u*.3; low=.2*(1-u); } if (every(dt,3)) drop(m.x,.4,m.z,'#b8d977',rnd(-.2,.2),.9,0,.035,.7); }
    else { const q=Math.sin(t*9); o.ar.rotation.x=-.75; o.al.rotation.x=-.9; o.ar.rotation.z=q*.5; o.al.rotation.z=.4+q*.4; o.k.rotation.y=q*.16; if (m&&every(dt,12)) drop(m.x+rnd(-.25,.25),.12,m.z+rnd(-.2,.2),pick(['#ffffff','#a8e4fa']),rnd(-.5,.5),rnd(.8,1.6),rnd(-.4,.4),.045,.5); } }
  else if (k==='feed'||k==='hfeed') { const F=k==='feed'?{x:FEED.x-.2,z:FEED.z}:bowlOf(p.ai), q=Math.sin(t*13)*.08; o.ar.rotation.x=-1.5+q; o.al.rotation.x=-1.35+q; o.al.rotation.z=.45; o.ar.rotation.z=-.2; o.k.rotation.x=.12;
    if (every(dt,40)) drop(F.x+rnd(-.12,.12),.85,F.z+rnd(-.3,.3)*K,pick(['#c98238','#a4622b','#e0a050']),rnd(-.2,.2),rnd(-.6,.2),rnd(-.3,.3),.04,.55); }
  else if (k==='pet') { const q=Math.sin(t*6); low=.27; o.ll.rotation.x=-1.35; o.lr.rotation.x=.5; o.k.rotation.x=.3; o.ar.rotation.x=-.95+q*.28; o.al.rotation.x=-.55; o.head.rotation.z=.12+q*.04; const a=allCats(S).find(a=>a.i===p.ai); if (a&&every(dt,4)) drop(a.x+rnd(-.2,.2),.6,a.z,pick(['#ff6f91','#ffb3c4']),rnd(-.3,.3),2.1,0,.06,.8); }
  else if (k==='build') { const q=(t*2.3)%1, h=q<.6?-2.5+q*.4:-2.3+(q-.6)*4.6; o.ar.rotation.x=h; o.al.rotation.x=-.7; o.k.rotation.x=.1+(q>.6?.16:0); if (every(dt,26)) { const Z=ZONES[p.ai]; drop(Z.x+rnd(-.5,.5)*Z.w,.1,Z.z+rnd(-.5,.5)*Z.d,pick(['#e8d3ac','#d9c4a2','#ffffff']),rnd(-.5,.5),rnd(1,2.6),rnd(-.4,.4),rnd(.07,.15),.8); } if (q>.93&&every(dt,30)) drop(x+sx*.6,.35,z+cz*.6,'#ffcf3d',rnd(-1.4,1.4),2,rnd(-1.4,1.4),.04,.4); }
  else if (k==='serve') { const q=Math.sin(t*8); o.al.rotation.x=-1.1-Math.max(0,q)*.35; o.ar.rotation.x=-1.1-Math.max(0,-q)*.35; o.k.rotation.x=.06; }
  else if (k==='stock') { const q=Math.sin(g*Math.PI); o.k.position.y+=q*.05; o.k.rotation.x=q*.08; }
  else if (k==='release') { low=.18; o.k.rotation.x=.2; }
  o.low=(o.low||0)+(low-(o.low||0))*Math.min(1,dt*10); o.k.position.y-=o.low;
}
/* objetos que vuelan de un lado a otro: caja a repisa, cliente a caja */
const flies=[];
function toss(k,a,b,dur,h) { const m=new T3.Mesh(G[k],MAT); m.castShadow=true; m.scale.setScalar(K); m.position.set(...a); SC.add(m); flies.push({m,a,b,t:0,dur,h}); }
function stepFlies(dt) { for (let i=flies.length;i--;) { const f=flies[i]; f.t+=dt/f.dur; const q=Math.min(1,f.t); f.m.position.set(f.a[0]+(f.b[0]-f.a[0])*q,f.a[1]+(f.b[1]-f.a[1])*q+Math.sin(q*Math.PI)*f.h,f.a[2]+(f.b[2]-f.a[2])*q); f.m.rotation.y+=dt*7; if (q>=1) { SC.remove(f.m); flies.splice(i,1); } } }

/* --- sincroniza la escena con el estado --- */
const ents={};
function ent(key,make) { let e=ents[key]; if (!e) { e=ents[key]={o:make(),n:1}; SC.add(e.o); } e.seen=1; return e; }
const angle=(a,b,k)=>{ let d=(b-a)%(Math.PI*2); if (d>Math.PI) d-=Math.PI*2; if (d<-Math.PI) d+=Math.PI*2; return a+d*k; };
function follow(e,x,z,r,k,dt) {
  const o=e.o, p=o.position; if (e.n||dist(p.x,p.z,x,z)>4) { p.x=x; p.z=z; o.rotation.y=r; e.n=0; e.sp=0; return; }
  const ox=p.x, oz=p.z; p.x+=(x-p.x)*k; p.z+=(z-p.z)*k; o.rotation.y=angle(o.rotation.y,r,k);
  e.sp=(e.sp||0)*.8+dist(ox,oz,p.x,p.z)/Math.max(dt,.001)*.2;
}
let me=null;                              /* posición propia, sin esperar a la red */
let lastS='';
function sync(S,myId,t,dt) {
  for (const i in ents) ents[i].seen=0; stepRanks(t); stepHomesView(S);
  for (const k in FIXT) { const o=fixO(k), d=DMO&&DMO.f===k?DMO:null, g=FX[k], X=(d?d.x:o.x/K)-FIXT[k].x, Z=(d?d.z:o.z/K)-FIXT[k].z; g.position.x+=(X-g.position.x)*Math.min(1,dt*18); g.position.z+=(Z-g.position.z)*Math.min(1,dt*18); g.position.y=d?.12:0; }
  upObj.auto.position.x=FIXT.reg.x+FX.reg.position.x-1.05; upObj.auto.position.z=FIXT.reg.z+FX.reg.position.z-.85;
  for (const q of S.deco||[]) if (q.at) { const e=ent('d'+q.i,()=>{ const o=new T3.Mesh(decoGeo(q.k),MAT); o.castShadow=!DECO[q.k].f; o.receiveShadow=true; o.scale.setScalar(K); o.position.set(q.x*K,0,q.z*K); o.rotation.y=q.r*Math.PI/2; return o; }), d=DMO&&DMO.i===q.i?DMO:null, k=Math.min(1,dt*18); e.o.position.x+=((d?d.x:q.x)*K-e.o.position.x)*k; e.o.position.z+=((d?d.z:q.z)*K-e.o.position.z)*k; e.o.position.y=(d?.12:0)+(q.at==='shop'?0:.03); e.o.rotation.y=angle(e.o.rotation.y,(d?d.r:q.r)*Math.PI/2,k); } for (const k in LAND) { const on=!!(S.lm&&S.lm[k]); landO[k].visible=on; landS[k].visible=!on&&S.lm&&nextLand(S)===k&&S.lvl>7; if (on) landMove(landO[k],t); }
  const tag=S.phase==='demo'?'demo':'play', fresh=tag!==lastS; lastS=tag;
  syncWorld(S);
  const k=1-Math.exp(-dt*13); 
  for (const id in S.players) {
    const p=S.players[id], mine=+id===myId&&me, e=ent('p'+id+p.c+p.hat,()=>makeHuman(playerLook(p)));
    if (mine) { e.o.position.set(me.x,0,me.z); e.o.rotation.y=angle(e.o.rotation.y,me.r,1-Math.exp(-dt*18)); } else follow(e,p.x,p.z,p.r,k,dt);
    { const mv=mine?me.mv:p.mv, o=e.o, q=o.position, dash=mine&&me.dash>0, zn=zoneAt(q.x,q.z), wet=zn==='pool'&&Math.abs(q.x-ZONES.pool.x)<1.35*K&&Math.abs(q.z-ZONES.pool.z)<2*K, bou=zn==='moon'&&dist(q.x,q.z,ZONES.moon.x,ZONES.moon.z)<1.2*K;
      poseHuman(o,t*(dash?1.7:1),mv,!!p.carry,false); o.k.rotation.x=dash?.24:0;
      workPose(S,p,o,t,dt,mv);
      if (o.gt>0) { o.gt=Math.max(0,o.gt-dt); const u=Math.sin((1-o.gt/.3)*Math.PI); o.k.position.y-=u*.3; o.k.rotation.x=u*.55; o.al.rotation.x=o.ar.rotation.x=-1.35+u*.75; }   /* se agacha y recoge */
      if (o.tt>0) { o.tt=Math.max(0,o.tt-dt); const u=1-o.tt/.32; o.al.rotation.x=o.ar.rotation.x=u<.3?-1.35-u*4.4:-2.7+(u-.3)*2.6; o.k.rotation.x=u<.3?-u*.5:.3*(1-u); }       /* lanza */
      if (!p.carry&&(p.fun>0||bou||(zn==='dance'||dancing(S))&&!mv&&!p.act)) { o.al.rotation.x=o.ar.rotation.x=-2.6+Math.sin(t*9)*.35; o.k.position.y=Math.abs(Math.sin(t*6))*.12; }
      e.lift=(e.lift||0)+((wet?-.5:bou?.3*K+Math.abs(Math.sin(t*3.1))*1:0)-(e.lift||0))*Math.min(1,dt*(bou?18:8)); q.y=e.lift;
      if (wet&&mv&&Math.random()<dt*14) burst(q.x,.2,q.z,['#ffffff','#a8e4fa'],2,1.8,.08); } e.p=p;
  }
  const who={}; for (const id in S.players) { const p=S.players[id]; if (p.act&&p.ak==='clean') for (const i in ents) if (i.startsWith('p'+id)&&ents[i].seen) who[p.ai]={pg:p.pg,o:ents[i].o}; }
  const holder=id=>{ for (const i in ents) if (i.startsWith('p'+id) && ents[i].seen) return ents[i].o; };
  for (const b of S.boxes) {
    const e=ent('b'+b.i,()=>{ const m=new T3.Mesh(b.my?G.box_my:b.k.startsWith('cat:')?G.box_cat:G['box_'+b.k],MAT); m.castShadow=true; m.scale.setScalar(.85); return m; }), h=b.by&&holder(b.by);
    if (h) { const r=h.rotation.y; e.o.position.set(h.position.x+Math.sin(r)*.55,.62+h.position.y,h.position.z+Math.cos(r)*.55); e.o.rotation.y=r; } else { e.o.position.set(b.x,b.y,b.z); } if (h&&!e.h) h.gt=.3; e.h=!!h;
  }
  const petW={}, opening={}; for (const id in S.players) { const p=S.players[id]; if (p.act&&p.ak==='pet') petW[p.ai]=1; if (p.act&&p.ak==='release') opening[p.ai]=p.pg; }
  for (const b of S.boxes) if (b.i in opening) { const o=ents['b'+b.i]?.o; if (o) { o.rotation.z=Math.sin(t*34)*.09*(1+opening[b.i]); o.position.y=.12; o.scale.setScalar(.85*(1+opening[b.i]*.18)); if (every(dt,8)) drop(o.position.x,.7,o.position.z,'#ffcf3d',rnd(-1,1),2,rnd(-1,1),.04,.5); } } else { const o=ents['b'+b.i]?.o; if (o) o.rotation.z=0; }
  for (const a of allCats(S)) {
    { const z=ents['c'+a.i], v=lookV(S,a); if (z&&z.v!==v) { SC.remove(z.o); delete ents['c'+a.i]; } } const e=ent('c'+a.i,()=>{ const o=rankLook(makeCat(a.b),a.q); o.s0=o.scale.x; if (a.bb) babyLook(o); return dressUp(o,a,S.evt&&S.evt.i===a.i); }), h=a.by&&holder(a.by), wp=a.by&&S.players[a.by], solo=a.m==='bath', bath=solo||wp&&wp.act&&wp.ak==='wash', petted=petW[a.i]; e.v=lookV(S,a); e.o.scale.setScalar(e.o.s0*bigness(a));
    rankMove(e.o,a.q,t,dt,!!h||a.m==='fly'||a.m==='play'&&(a.zn==='pool'||a.zn==='moon'));
    if (bath) { const f=ent('foam'+a.i,()=>new T3.Mesh(G.foam,MAT)), q=solo?a.bt||0:wp.pg; if (solo) { e.n=0; e.fy=0; e.fh=0; e.o.rotation.x=0; e.h=false; actOff(e.o); if (every(dt,9)) drop(TUB.x+rnd(-.35,.35),.95,TUB.z+rnd(-.15,.25),pick(['#ff5f7e','#ff9db0','#ffb3c4']),rnd(-.3,.3),2.1,rnd(0,.3),.075,.95); if (every(dt,16)) drop(TUB.x+rnd(-.45,.45),.75,TUB.z+rnd(-.2,.3),pick(['#ffffff','#c4f0ff']),rnd(-.7,.7),rnd(1.4,2.6),rnd(-.2,.8),rnd(.04,.09),.9); if (every(dt,30)) drop(TUB.x+.3*K,1.36*K,TUB.z-.2*K,pick(['#a8e4fa','#d9f3ff']),rnd(-.25,0),-1,rnd(0,.25),.035,.45); } e.o.position.set(TUB.x-.12+Math.sin(t*5)*.03,.5*K+Math.abs(Math.sin(t*7))*.035,TUB.z+.02); e.o.rotation.y=.35+Math.sin(t*2.4)*.5; e.sp=0; f.o.position.copy(e.o.position); f.o.rotation.y=e.o.rotation.y; f.o.scale.setScalar(Math.min(1,q*2.2)*(q>.8?Math.max(.05,(1-q)/.2):1)+.02); poseCat(e.o,t,'bath',false,0,''); continue; }
    
    if (h) { const r=h.rotation.y, X=h.position.x+Math.sin(r)*.42, Y=.72+h.position.y, Z=h.position.z+Math.cos(r)*.42; if (!e.h) { e.pk=0; e.fr=e.o.position.clone(); e.r0=e.o.rotation.y; h.gt=.3; }
      if (e.pk<1) { e.pk=Math.min(1,e.pk+dt/.28); const u=e.pk<.35?0:(e.pk-.35)/.65, v=u*u*(3-2*u); e.o.position.set(e.fr.x+(X-e.fr.x)*v,e.fr.y+(Y-e.fr.y)*v+Math.sin(v*Math.PI)*.28,e.fr.z+(Z-e.fr.z)*v); e.o.rotation.y=angle(e.r0,r+1.1,v); } else { e.o.position.set(X,Y,Z); e.o.rotation.y=r+1.1; } e.sp=0; e.fy=0; }
    else if (a.m==='fly') { const u=clamp((a.ft||0)/FLY,0,1); if (!e.fy) { e.fy=1; for (const i in ents) if (i.startsWith('p'+a.thr)&&ents[i].seen) ents[i].o.tt=.32; } const q=1-Math.exp(-dt*22); e.o.position.x+=(a.x-e.o.position.x)*q; e.o.position.z+=(a.z-e.o.position.z)*q; e.fh=(e.fh||0)+(u-(e.fh||0))*q; e.o.position.y=.85*(1-e.fh)+Math.sin(e.fh*Math.PI)*1.15; e.o.rotation.y+=dt*3; e.o.rotation.x=e.fh*Math.PI*2; e.n=0; e.sp=0; if (every(dt,40)) drop(e.o.position.x,e.o.position.y+.15,e.o.position.z,pick(['#ffffff',SCARF[a.b]]),0,.4,0,.06,.45); }
    else { const top=a.m==='naughty'&&a.top; e.o.rotation.x=0; e.fh=0; follow(e,a.x,top?PROD[a.tg].z:a.z,a.r,k,dt); e.o.position.y+=((top?1.98*K:0)-e.o.position.y)*Math.min(1,dt*9); }
    e.h=!!h; if (a.m==='shake'&&every(dt,45)) drop(e.o.position.x,.3,e.o.position.z,pick(['#a8e4fa','#ffffff']),rnd(-2.4,2.4),rnd(1.2,2.8),rnd(-2.4,2.4),.045,.6); if (a.m==='eat'&&every(dt,9)) drop(e.o.position.x+Math.sin(a.r)*.36,.16,e.o.position.z+Math.cos(a.r)*.36,pick(['#c98238','#e0a050']),rnd(-.6,.6),rnd(.8,1.7),rnd(-.6,.6),.03,.5);
    poseCat(e.o,t,petted?'petted':a.m==='fly'?'held':a.m,!h&&e.sp>.3&&!(a.m==='play'&&a.zn==='pool'),h?0:e.sp,a.m==='play'?a.zn:dancing(S)&&!h&&e.sp<.4&&['idle','pal','show','walk','sleep'].includes(a.m)?'dance':''); if ((a.m==='play'?a.zn:a.m==='race'?'track':'')===BREED[a.b].z&&Math.random()<dt*.45) burst(e.o.position.x,.75,e.o.position.z,['#ff6f91','#ffb3c4'],2,1.6,.075);
    { const own=(a.m==='play'?a.zn:a.m==='race'?'track':'')===BREED[a.b].z; if (!h&&(a.m==='show'&&!dancing(S)||own)) actMove(e.o,a.b,t,dt,a.m==='show'); else actOff(e.o); }
    if (!h&&e.sp>2.6&&Math.random()<dt*16) burst(e.o.position.x,.15,e.o.position.z,[SCARF[a.b],'#fff6e2'],1,1,.1); 
  }
  for (const w of S.wild||[]) { const e=ent('w'+w.i,()=>rankLook(makeCat(w.b),w.q)); follow(e,w.x,w.z,w.r,k,dt); poseCat(e.o,t,w.m==='tired'?'petted':w.m,w.m!=='tired'&&e.sp>.3,w.m==='flee'?5:e.sp); rankMove(e.o,w.q,t,dt,false); if (w.m==='tired'&&every(dt,9)) drop(e.o.position.x+rnd(-.2,.2),.55,e.o.position.z,'#ffffff',rnd(-.4,.4),1.6,0,.05,.6); if (w.m==='flee'&&every(dt,16)) drop(e.o.position.x,.1,e.o.position.z,pick(['#ffffff',RANK[w.q].c]),rnd(-.5,.5),1.3,rnd(-.5,.5),.08,.5); }
  for (const c of S.cust) { const e=ent('k'+c.i,()=>makeHuman(customerLook(c.k))); follow(e,c.x,c.z,c.r,k,dt); poseHuman(e.o,t,e.sp>.3,false,false); }
  for (const m of S.mess) { const e=ent('m'+m.i,()=>{ const o=new T3.Mesh(m.k?G.poop:G.hair,MAT); o.castShadow=true; o.position.set(m.x,.05,m.z); o.rotation.y=m.k?0:m.i; return o; }), w=who[m.i]; { const o=e.o; let q=m.k?1:1; o.position.set(m.x,.05,m.z); if (w) { const g=w.pg; if (m.k) { const u=clamp((g-.45)/.5,0,1), h=w.o, a=h.rotation.y, cs=Math.cos(a), sn=Math.sin(a); o.position.x+=(h.position.x-cs*.34+sn*.5-m.x)*u; o.position.z+=(h.position.z+sn*.34+cs*.5-m.z)*u; o.position.y=.05+Math.sin(u*Math.PI)*.75+u*.6; q=u<.8?1:Math.max(.05,(1-u)*5); o.rotation.x=u*2; } else q=1-g*.95; } else if (m.k) q=1+Math.sin(t*3+m.i)*.04; o.scale.set(q,m.k&&!w?2-q:q,q); } }
  
  if (S.phase!=='demo') for (const g of S.drops||[]) if (ents['g'+g.i]) ents['g'+g.i].seen=1;
  for (const i in ents) if (!ents[i].seen) { SC.remove(ents[i].o); delete ents[i]; }
  for (const q in PROD) { inst[q].count=S.shelf[q]; inst[q].lock.visible=S.lvl<PROD[q].lvl; }
  { let f=S.feeder; for (const id in S.players) { const p=S.players[id]; if (p.act&&p.ak==='feed') f=f+(100-f)*p.pg; } feederFill.visible=f>4; feederFill.scale.set(.4+.6*f/100,.5+f/200,.25+.75*f/100); }
  signMesh.b.visible=S.phase==='open'; signMesh.a.visible=S.phase!=='open';
  for (const u in upObj) upObj[u].visible=!!S.up[u];
  if (S.robot&&S.up.roomba) { const o=upObj.roomba; o.position.x+=(S.robot.x/K-o.position.x)*k; o.position.z+=(S.robot.z/K-o.position.z)*k; } upObj.auto.rotation.y=Math.sin(t*1.5)*.2;
  /* luz según la hora */
  const f=S.phase==='open'?1-S.t/DAYLEN:S.phase==='end'?1:0, dusk=Math.max(0,(f-.6)/.4), dawn=Math.max(0,1-f*5);
  SUN.color.set('#fff0d0').lerp(col('#ff9257'),dusk*.75).lerp(col('#ffd9c0'),dawn*.4); SUN.intensity=2.42-dusk*.85; HEMI.intensity=1.62-dusk*.42; { const cz=Math.round(Math.max(0,cam.z-3)), cx=Math.round(cam.x), fq=Math.round(f*160)/160; SUN.position.set(cx+9-18*fq,17,11+cz); SUN.target.position.set(cx,0,cz); } stepDetail(S,t,dt,dusk); SUN.target.updateMatrixWorld();
  ballO.position.set(ballO.position.x+(S.ball.x/K-ballO.position.x)*k,.24,ballO.position.z+(S.ball.z/K-ballO.position.z)*k); ballO.rotation.x+=S.ball.vz*dt*3; ballO.rotation.z-=S.ball.vx*dt*3; disco.rotation.y=t;
  { const n=openCols(S.own), sale=forSale(S.own); { const wx=WEST/K-.1; wallW.position.x+=(wx-wallW.position.x)*Math.min(1,dt*3); } cols.forEach((c,i)=>{ c.visible=i<n; }); hedgeW.forEach((c,i)=>{ c.visible=i>=n; }); for (const z in ZONES) { const g=zoneG[z], on=!!S.own[z], u=g.userData; plotG[z].visible=sale.includes(z)&&S.phase!=='demo';
      if (on&&!g.visible) u.a=u.boot&&!fresh?0:1; g.visible=on; u.boot=1; if (on&&u.a<1) u.a=Math.min(1,u.a+dt/1.1);   /* al construirse, la zona aparece con un rebote */
      const q=u.a===undefined?1:u.a, e=q>=1?1:1+2.4*Math.pow(q-1,3)+1.4*Math.pow(q-1,2), X=ZONES[z].x/K, Z=ZONES[z].z/K; g.scale.set(Math.max(.01,e),Math.max(.01,q>=1?1:e*(1+.35*Math.sin(q*9)*(1-q))),Math.max(.01,e)); g.position.set(X*(1-e),0,Z*(1-e)); } }
  if (S.own.dance&&t-tileAt>.45) { tileAt=t; for (let i=0;i<24;i++) tiles.setColorAt(i,col(RAIN[(i*7+(t/.45|0)*5)%6])); tiles.instanceColor.needsUpdate=true; }
  const sky=col('#ffd9b8').lerp(col('#8fd3e8'),1-dawn).lerp(col('#7d4f86'),dusk); if (!SC.background) SC.background=sky; else SC.background.copy(sky);
}
/* --- partículas --- */
const parts=[]; let pGeo;
function burst(x,y,z,c,n=10,up=3,s=.09) {
  pGeo=pGeo||new T3.IcosahedronGeometry(1,0);
  for (let i=0;i<n&&parts.length<160;i++) { const m=new T3.Mesh(pGeo,new T3.MeshBasicMaterial({color:pick(c)})); m.position.set(x,y,z); m.scale.setScalar(s*rnd(.6,1.3)); m.v=V(rnd(-1.6,1.6),rnd(.5,1)*up,rnd(-1.6,1.6)); m.l=rnd(.5,1); SC.add(m); parts.push(m); }
}
function stepParts(dt) { for (let i=parts.length;i--;) { const m=parts[i]; m.l-=dt; m.v.y-=7*dt; m.position.addScaledVector(m.v,dt); if (m.position.y<.05) { m.position.y=.05; m.v.y*=-.4; } m.scale.multiplyScalar(1-dt*1.2); m.rotation.x+=dt*5; if (m.l<=0) { SC.remove(m); m.material.dispose(); parts.splice(i,1); } } stepFlies(dt); }
