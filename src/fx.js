/* --- ropa puesta --- */
const dkc='#2a2d44', CGEO={};
const CLOP={
  cap:()=>XTRA.cap('#3f8fd8','#ffcf3d').h, bow:()=>XTRA.bow('#ff6f9f','#ffffff').h, flower:()=>XTRA.wreath('#ff9dbd','#ffe066').h, beanie:()=>XTRA.beanie('#e2503f','#ffffff').h, party:()=>XTRA.cone('#ff7fb0','#ffe066').h, straw:()=>XTRA.straw('#efd58a','#ff7f6b').h, top:()=>XTRA.top('#2f2a40','#e2503f').h, crown:()=>XTRA.crown('#ffc933','#ff5b7f').h,
  round:()=>[...two(k=>[[to(.05,.0085),dkc,[k*.083,.022,.172],[0,k*.3,0]],[cy(.004,.004,.13,6),dkc,[k*.15,.028,.11],[1.57,0,0]]]),[cy(.007,.007,.05,8),dkc,[0,.03,.18],[0,0,1.57]]],
  shades:()=>[...two(k=>[[rb(.105,.07,.02,.022),dkc,[k*.08,.022,.176],[0,k*.3,0]],[bx(.03,.012,.004),'#ffffff',[k*.08-.02,.038,.189],[0,k*.3,-.5]],[cy(.004,.004,.13,6),dkc,[k*.15,.03,.11],[1.57,0,0]]]),[bx(.05,.014,.014),dkc,[0,.036,.18]]],
  heart:()=>[...two(k=>[...[-1,1].map(q=>[sp(.031,14,10),'#ff4f7a',[k*.083+q*.02,.034,.174],[0,k*.3,0],[1,1,.42]]),[cn(.043,.062,4),'#ff4f7a',[k*.083,.003,.174],[Math.PI,.785,0],[1,1,.4]]]),[cy(.007,.007,.05,8),'#ff4f7a',[0,.03,.18],[0,0,1.57]]],
  star:()=>[...two(k=>[[STAR,'#ffcf3d',[k*.083,.022,.166],[0,k*.3,0],[.62,.62,1]],[cy(.028,.028,.028,16),dkc,[k*.083,.022,.176],[1.57,0,-k*.3]]]),[cy(.007,.007,.05,8),'#ffcf3d',[0,.03,.178],[0,0,1.57]]],
  stache:()=>two(k=>[[sp(.032,14,10),'#5a3422',[k*.028,-.05,.2],[0,0,-k*.35],[1.35,.62,.6]],[sp(.018,12,8),'#5a3422',[k*.068,-.04,.188],[0,0,k*.5],[1.5,.6,.6]]]),
  loon:()=>XTRA.balloon('#ff5b6e').b,
  pack:()=>[[rb(.2,.17,.12,.045),'#3f8fd8',[0,.41,-.11]],[rb(.14,.08,.05,.02),'#ffcf3d',[0,.385,-.185]],[rb(.16,.035,.1,.015),'#2f6fae',[0,.5,-.11]],...two(k=>[[tube([[k*.075,.44,-.05],[k*.13,.38,.06],[k*.15,.24,.08]],.014),'#2f6fae']])],
  cape:()=>[[sp(.222,26,18),(x,y)=>y<.12?'#ffcf3d':'#d9333f',[0,.22,-.09],[.08,0,0],[1.05,.95,1.2]],[to(.13,.03),'#ffcf3d',[0,.25,.1],[.45,0,0]],[STAR,'#ffcf3d',[0,.425,-.1],[-1.5,0,0],[.9,.9,.8]]],
  bfly:()=>[...XTRA.fly('#c9a6ff').b,...two(k=>[[sp(.05),'#ff9dd0',[k*.17,.45,-.085],[.2,k*.5,k*-.75],[.6,1.2,.35]]])],
  angel:()=>XTRA.wings('#ffffff','#e8f1ff').b,
  jet:()=>[...two(k=>[[cy(.05,.05,.2,18),'#f4f6f8',[k*.062,.42,-.12],[-1.2,0,0]],[cn(.05,.08,18),'#e2503f',[k*.062,.47,.008],[1.95,0,0]],[cn(.036,.09,12),'#ffb03d',[k*.062,.365,-.255],[-1.95,0,0]]]),[rb(.12,.04,.08,.015),'#3f8fd8',[0,.41,-.12]]] };
const cGeo=k=>CGEO[k]||(CGEO[k]=merge(CLOP[k]()));
const lookV=(S,a)=>a.q+(a.bb?'b':'')+(a.ht||'')+(a.fc||'')+(a.bc||'')+(S.evt&&S.evt.i===a.i?'*':'');
function dressUp(o,a,bday) {
  const ht=bday?'party':CLO[a.ht]?a.ht:'', add=(par,k)=>{ const m=new T3.Mesh(cGeo(k),MAT); m.castShadow=true; par.add(m); };
  if (ht) { o.head.geometry=catGeo(a.b,1).head; if (o.halo) o.halo.visible=false; add(o.head,ht); } if (CLO[a.fc]) add(o.head,a.fc); if (CLO[a.bc]) { add(o.body,a.bc); if (o.wing) o.wing.visible=false; } return o;
}
const dancing=S=>!!(S.evt&&S.evt.k==='music');
/* --- eventos: lluvia, nieve, noche, arcoíris y cosas que caen del cielo --- */
const FXN=230, FX2={w:{},P:[]}; let gDrop, mSnow;
const FXMEAN={ rain:{sky:'#6f8496',sun:.45,hemi:.78,tint:'#a9c4dc'}, snow:{sky:'#cfe2f2',sun:.95,hemi:1.3,tint:'#dcecff'}, stars:{sky:'#1c2550',sun:.16,hemi:.62,tint:'#7f93e0'} };
function fxInit() {
  gDrop={ coin:merge([[cy(.17,.17,.045,26),'#ffc933',[0,0,0],[1.57,0,0]],[cy(.13,.13,.055,26),'#ffe07a',[0,0,0],[1.57,0,0]],...bolt(0,0,.028,1.05,'#f0a010'),[STAR,'#f0a010',[0,0,-.028],[0,Math.PI,0],[1.05,1.05,1]]]),
    gift:merge([[rb(.36,.28,.36,.03),'#e2503f',[0,0,0]],[rb(.4,.08,.4,.02),'#ff7f6b',[0,.15,0]],[bx(.07,.31,.385),'#ffe066',[0,.015,0]],[bx(.385,.31,.07),'#ffe066',[0,.015,0]],...[-1,1].map(k=>[sp(.07),'#ffe066',[k*.07,.23,0],[0,0,k*.4],[1.2,.7,.6]])]),
    star:merge([[STAR,'#ffe066',[0,0,-.02],[0,0,0],[2.1,2.1,2.4]]]) };
  const L=FX2; L.gr=new T3.BoxGeometry(1,1,1); L.gs=new T3.IcosahedronGeometry(.5,1); L.m=new T3.InstancedMesh(L.gr,new T3.MeshBasicMaterial({color:'#ffffff',transparent:true,opacity:.75}),FXN); L.m.frustumCulled=false; L.m.count=0; SC.add(L.m); for (let i=0;i<FXN;i++) L.P.push([rnd(-11,11),rnd(0,5.4),rnd(-10,9),rnd(0,6)]);
  L.snow=new T3.Mesh(new T3.PlaneGeometry(120,49),new T3.MeshLambertMaterial({color:'#ffffff',transparent:true,opacity:0,depthWrite:false})); L.snow.receiveShadow=true; L.snow.rotation.x=-Math.PI/2; L.snow.position.set(0,.05,31.7); cityG.add(L.snow);
  L.arc=new T3.Group(); for (let i=0;i<6;i++) { const m=new T3.Mesh(new T3.TorusGeometry(3.6-i*.17,.09,8,60,Math.PI),new T3.MeshBasicMaterial({color:RAIN[i],transparent:true,opacity:0,depthTest:false,depthWrite:false})); m.renderOrder=20; L.arc.add(m); } L.arc.position.set(0,-1.75,-7); CAM.add(L.arc); SC.add(CAM);
}
const fxM=new T3.Matrix4(), fxQ=new T3.Quaternion(), fxC=new T3.Color();
function stepFx(S,t,dt) {
  const L=FX2, k=S.evt?S.evt.k:''; if (!L.m) fxInit(); for (const e of ['rain','snow','stars','rainbow','music']) L.w[e]=(L.w[e]||0)+((k===e?1:0)-(L.w[e]||0))*(1-Math.exp(-dt*1.6));
  HEMI.color.set('#fbf6f0'); for (const e in FXMEAN) { const w=L.w[e], q=FXMEAN[e]; if (w<.01) continue; SUN.intensity*=1+(q.sun-1)*w; HEMI.intensity*=1+(q.hemi-1)*w; HEMI.color.lerp(fxC.set(q.tint),w*.85); SC.background.lerp(fxC.set(q.sky),w); }
  if (L.w.music>.02) { HEMI.color.lerp(fxC.setHSL((t*.28)%1,.75,.68),L.w.music*.55); if (every(dt,6*L.w.music)) drop(cam.x+rnd(-5,5),rnd(.4,1.4),cam.z+rnd(-4,3),pick(RAIN),rnd(-.5,.5),2.6,0,.09,1.2); }
  if (L.w.stars>.3&&every(dt,9)) drop(cam.x+rnd(-6,6),rnd(.3,1.6),cam.z+rnd(-5,4),pick(['#ffe98a','#ffffff','#bfe0ff']),rnd(-.4,.4),1.3,rnd(-.4,.4),.045,1.1);
  /* gotas y copos: caen alrededor de la cámara; si estás dentro de la tienda se quedan arriba, en el techo */
  const wet=L.w.rain>=L.w.snow, W=Math.max(L.w.rain,L.w.snow), inn=me&&!outside(me.z), fl=inn?3.4*K:0; L.m.count=W>.03?FXN*Math.min(1,W)|0:0;
  if (L.m.count) { L.m.geometry=wet?L.gr:L.gs; L.m.material.color.set(wet?'#cfe8fa':'#ffffff'); for (let i=0;i<L.m.count;i++) { const p=L.P[i]; p[1]-=dt*(wet?11:1.5); if (p[1]<fl) { if (wet&&!inn&&Math.random()<.12) drop(cam.x+p[0],.08,cam.z+p[2],'#d9f0ff',rnd(-.5,.5),1.2,rnd(-.5,.5),.03,.25); p[1]=5.2+Math.random()*(wet?1.2:.6); p[0]=rnd(-11,11); p[2]=rnd(-10,9); }
      const x=cam.x+p[0]+(wet?0:Math.sin(t*1.2+p[3])*.5), s=wet?1:.7+p[3]*.08; fxM.compose(V(x,p[1],cam.z+p[2]),fxQ,wet?V(.022,.42,.022):V(.075*s,.075*s,.075*s)); L.m.setMatrixAt(i,fxM); } L.m.instanceMatrix.needsUpdate=true; }
  L.snow.material.opacity=L.w.snow*.86; L.snow.visible=L.w.snow>.02; L.arc.visible=L.w.rainbow>.02; if (L.arc.visible) L.arc.children.forEach(m=>{ m.material.opacity=L.w.rainbow*.4; });
  /* lo que cae: baja despacio, gira y brilla */
  for (const g of S.drops||[]) { if (g._t===99) continue; const e=ent('g'+g.i,()=>{ const o=new T3.Mesh(gDrop[g.k],g.k==='star'?RGLOW:MAT); o.castShadow=true; o.position.set(g.x,6,g.z); return o; }); e.a=(e.a||0)+dt; const u=Math.min(1,e.a/.8), h=5.6*(1-u*u); e.o.position.set(g.x,.42+h+(u>=1?Math.sin(t*3+g.i)*.07:0),g.z); e.o.rotation.y=t*(g.k==='gift'?.8:2.6)+g.i; e.o.scale.setScalar(e.a>13?.6+Math.abs(Math.sin(t*9))*.5:1.15); if (every(dt,g.k==='star'?9:3)) drop(g.x+rnd(-.2,.2),e.o.position.y+.1,g.z+rnd(-.2,.2),g.k==='gift'?'#ffffff':'#ffe98a',rnd(-.4,.4),1,rnd(-.4,.4),.045,.6); }
  if (S.evt&&S.evt.i&&every(dt,16)) { const e=ents['c'+S.evt.i]; if (e) drop(e.o.position.x+rnd(-.6,.6),1.7,e.o.position.z+rnd(-.5,.5),pick(RAIN),rnd(-.6,.6),.6,rnd(-.6,.6),.06,1.3); }
}
function fxThumbs(shot) {
  const X=(k,p,h=.25,z=1.5)=>{ TH[k]=shot(new T3.Mesh(merge(p),MAT),h,z); }, cl=(c,y=.3)=>[[sp(.14),c,[-.14,y,0]],[sp(.18),c,[.02,y+.06,0]],[sp(.13),c,[.18,y,0]]];
  X('e:rain',[...cl('#8fa6ba'),...[-1,0,1].map(i=>[rb(.03,.14,.03,.01),'#4bb4e6',[i*.12,.08,.02],[0,0,-.2]])]); X('e:snow',[...cl('#c4d8ea'),...[-1,0,1].map(i=>[sp(.036),'#ffffff',[i*.13,.07+(i&1)*.05,.05]])]);
  X('e:stars',[[STAR,'#ffe066',[0,.28,0],[0,.3,.15],[2.6,2.6,3]],[STAR,'#ffe98a',[.24,.08,0],[0,.3,0],[1,1,2]]]); X('e:rainbow',[...[0,1,2,3,4,5].map(i=>[new T3.TorusGeometry(.3-i*.036,.019,8,30,Math.PI),RAIN[i],[0,.12,0]]),...[-1,1].map(k=>[sp(.09),'#ffffff',[k*.22,.12,.02]])]);
  X('e:music',[[cy(.02,.02,.36),'#7a5ae0',[-.08,.3,0]],[cy(.02,.02,.36),'#7a5ae0',[.16,.33,0]],[rb(.28,.06,.04,.015),'#7a5ae0',[.04,.49,0],[0,0,.12]],[sp(.075),'#7a5ae0',[-.14,.12,0],[0,0,.3],[1.2,.8,.7]],[sp(.075),'#7a5ae0',[.1,.15,0],[0,0,.3],[1.2,.8,.7]]]);
  X('e:bday',[[cy(.2,.2,.17,26),'#ffe0ea',[0,.12,0]],[cy(.21,.21,.05,26),'#ff7fb0',[0,.21,0]],[cy(.022,.022,.14),'#4fb8e0',[0,.3,0]],[sp(.03),'#ffb03d',[0,.4,0],[0,0,0],[.8,1.4,.8]]]);
  for (const k in CLO) { const s=CLO[k].s, m=new T3.Mesh(cGeo(k),MAT), g=new T3.Group(); g.add(m); if (k==='jet'||k==='pack'||k==='cape'||k==='bfly'||k==='angel') g.rotation.y=2.6; TH['w:'+k]=shot(g,s==='h'?.2:s==='f'?.0:k==='loon'?.6:.37,s==='h'?1.15:s==='f'?.75:1.35); }
}
