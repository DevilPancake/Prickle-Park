/* ===== decoración, muebles que se mueven y casas propias ===== */
/* n nombre, c precio, w ancho, d fondo, g grupo, l nivel, f:1 = alfombra (se pisa) */
const DECO = {
  plant:{n:'Plant',c:20,w:.7,d:.7,g:'Garden',l:1}, flowers:{n:'Flower Pot',c:30,w:.7,d:.7,g:'Garden',l:1}, cactus:{n:'Cactus',c:35,w:.6,d:.6,g:'Garden',l:1}, palm:{n:'Palm',c:70,w:.8,d:.8,g:'Garden',l:2}, bigtree:{n:'Apple Tree',c:260,w:1,d:1,g:'Garden',l:4}, gnome:{n:'Garden Gnome',c:90,w:.6,d:.6,g:'Garden',l:3},
  bench:{n:'Bench',c:45,w:2.2,d:.6,g:'Furniture',l:1}, chair:{n:'Chair',c:30,w:.7,d:.7,g:'Furniture',l:1}, table:{n:'Table',c:60,w:1.4,d:1,g:'Furniture',l:1}, lamp:{n:'Lamp',c:55,w:.6,d:.6,g:'Furniture',l:1}, sofa:{n:'Sofa',c:150,w:2.1,d:.95,g:'Furniture',l:2}, armchair:{n:'Armchair',c:95,w:1.05,d:.95,g:'Furniture',l:2}, shelf:{n:'Bookshelf',c:140,w:1.6,d:.55,g:'Furniture',l:3}, bed:{n:'Big Bed',c:220,w:1.6,d:2.1,g:'Furniture',l:3}, fridge:{n:'Fridge',c:240,w:.95,d:.85,g:'Furniture',l:4}, stove:{n:'Stove',c:260,w:1.1,d:.85,g:'Furniture',l:4}, clock:{n:'Tall Clock',c:180,w:.7,d:.5,g:'Furniture',l:3}, fire:{n:'Fireplace',c:480,w:1.8,d:.7,g:'Furniture',l:5},
  hbed:{n:'Hedgehog Bed',c:40,w:1,d:.9,g:'Fun',l:1}, balloons:{n:'Balloons',c:40,w:.6,d:.6,g:'Fun',l:1}, toybox:{n:'Toy Box',c:75,w:1.1,d:.7,g:'Fun',l:1}, tent:{n:'Play Tent',c:160,w:1.5,d:1.5,g:'Fun',l:2}, tunnel:{n:'Tunnel',c:130,w:1.9,d:.95,g:'Fun',l:2}, slide:{n:'Slide',c:300,w:2.1,d:.9,g:'Fun',l:4}, ballpit:{n:'Ball Pit',c:420,w:1.8,d:1.8,g:'Fun',l:5}, castle:{n:'Bouncy Castle',c:1200,w:2.4,d:2.1,g:'Fun',l:7}, train:{n:'Toy Train',c:650,w:2.3,d:1.7,g:'Fun',l:6},
  tv:{n:'TV',c:320,w:1.6,d:.55,g:'Special',l:4}, tank:{n:'Fish Tank',c:380,w:1.5,d:.65,g:'Special',l:4}, gum:{n:'Gumball Machine',c:190,w:.7,d:.7,g:'Special',l:3}, jukebox:{n:'Jukebox',c:560,w:1.1,d:.75,g:'Special',l:6}, piano:{n:'Piano',c:900,w:1.7,d:1.1,g:'Special',l:7}, arcade:{n:'Arcade Game',c:780,w:.95,d:.95,g:'Special',l:6}, scope:{n:'Telescope',c:680,w:.95,d:.95,g:'Special',l:8}, snowman:{n:'Snowman',c:350,w:.9,d:.9,g:'Special',l:5}, xtree:{n:'Christmas Tree',c:450,w:1.2,d:1.2,g:'Special',l:5}, fountain:{n:'Fountain',c:1500,w:1.7,d:1.7,g:'Special',l:9}, gold:{n:'Gold Trophy',c:4000,w:.9,d:.9,g:'Special',l:11},
  rstar:{n:'Star Rug',c:35,w:1.8,d:1.8,g:'Rugs',l:1,f:1}, rround:{n:'Round Rug',c:30,w:1.8,d:1.8,g:'Rugs',l:1,f:1}, rrain:{n:'Rainbow Rug',c:80,w:2.4,d:1.5,g:'Rugs',l:2,f:1}, rgrass:{n:'Grass Rug',c:60,w:2.4,d:1.8,g:'Rugs',l:2,f:1}, rheart:{n:'Heart Rug',c:55,w:1.8,d:1.7,g:'Rugs',l:2,f:1}, rroad:{n:'Road Rug',c:95,w:2.6,d:1.7,g:'Rugs',l:3,f:1}
};
/* muebles de la tienda que se pueden mover: posición original y tamaño */
const FIXT = { food:{n:'Food Bags shelf',w:2.4,d:.95}, toy:{n:'Run Wheels shelf',w:2.4,d:.95}, can:{n:'Water Bottles shelf',w:2.4,d:.95}, bed:{n:'Cozy Beds shelf',w:2.4,d:.95}, scratch:{n:'Play Houses shelf',w:2.4,d:.95}, reg:{n:'Counter',w:2.8,d:.95}, pc:{n:'Computer',w:1.4,d:1.9}, tub:{n:'Bathtub',w:1.8,d:1.15}, book:{n:'Book stand',w:1,d:.7} };
const fixO = k => PROD[k] || {reg:REG,pc:PC,tub:TUB,book:BOOK}[k];
for (const k in FIXT) { FIXT[k].x=fixO(k).x; FIXT[k].z=fixO(k).z; }
const HOME = { cabin:{n:'Cozy Cabin',cost:1500,cap:3,x:-14.5,z:47.6,w:7,d:6,h:2.7}, garden:{n:'Garden House',cost:9000,cap:5,x:0,z:47.4,w:9,d:7,h:2.9}, castle:{n:'Little Castle',cost:45000,cap:8,x:15,z:47.2,w:11,d:8,h:3.3} };
const bowlOf = k => { const o=HOME[k]; return {x:(o.x-o.w/2+1)*K,z:(o.z-o.d/2+.85)*K}; }, doorOf = k => { const o=HOME[k]; return {x:o.x*K,z:(o.z+o.d/2+.75)*K}; };
const homeAt = (x,z) => { for (const k in HOME) { const o=HOME[k]; if (Math.abs(x/K-o.x)<o.w/2-.1 && Math.abs(z/K-o.z)<o.d/2-.05) return k; } return ''; };
const DECO0 = () => [['bench',-1.4,6.3],['plant',8.4,-.1],['plant',-8.4,6.3],['plant',.35,-6.4],['plant',8.4,6.2]].map(([k,x,z])=>({i:nid++,k,x,z,r:0,at:'shop',o:1}));
const allCats = S => { let L=S.cats; for (const k in S.homes) L=L.concat(S.homes[k].hogs); return L; };
const hogN = S => { let n=0; for (const k in S.homes) n+=S.homes[k].hogs.length; return n; };
const dims = (o,r) => r%2 ? [o.d,o.w] : [o.w,o.d];
/* qué ocupa cada área, en medidas originales */
function solids(S,at,skip) {
  const L=[]; if (at==='shop') for (const k in FIXT) if (k!==skip) { const f=FIXT[k], q=S.lay[k]||[f.x,f.z]; L.push([q[0],q[1],f.w,f.d]); }
  for (const e of S.deco) if (e.at===at && e.i!==skip && !DECO[e.k].f) { const [w,d]=dims(DECO[e.k],e.r); L.push([e.x,e.z,w,d]); }
  if (at==='shop') L.push([5.5,5.9,2.2,2.3],[7.7,2.8,2.7,3.8],[-5.65,-3.65,6.5,6.5],[SIGN.x/K,SIGN.z/K,.9,.6]);
  else { const o=HOME[at], b=bowlOf(at); L.push([o.x,o.z+o.d/2-.6,1.9,1.5],[b.x/K,b.z/K,1,.7]); }
  return L;
}
const areaOf = at => at==='shop' ? [-8.88,8.88,-6.92,6.9] : (o=>[o.x-o.w/2+.2,o.x+o.w/2-.2,o.z-o.d/2+.2,o.z+o.d/2-.2])(HOME[at]);
/* ¿cabe aquí? flat: alfombra, solo tiene que estar dentro */
function fitsAt(S,at,w,d,x,z,flat,skip) {
  const [a,b,c,e]=areaOf(at); if (x-w/2<a||x+w/2>b||z-d/2<c||z+d/2>e) return false; if (flat) return true;
  return !solids(S,at,skip).some(([X,Z,W,D])=>Math.abs(x-X)<(w+W)/2-.02&&Math.abs(z-Z)<(d+D)/2-.02);
}
/* después de mover algo, todo lo importante tiene que seguir siendo alcanzable a pie */
function reachable(S,at) {
  const P=at==='shop'?[...Object.values(PROD).map(p=>[p.x,p.z+1]),[REG.x,REG.z-1.02],[REG.x,REG.z+1.05],[PC.x+1.05,PC.z],[TUB.x,TUB.z+1.05],[SIGN.x,SIGN.z-.75],[FEED.x+.7,FEED.z],[-3.6*K,-2.4*K],...(openCols(S.own)?[[WEST+1,0]]:[]),...SLOTS]:[[bowlOf(at).x,bowlOf(at).z+.75]];
  const s=at==='shop'?cell(DOOR.x,6.2*K):cell(HOME[at].x*K,(HOME[at].z+HOME[at].d/2-.9)*K), seen=new Uint8Array(GW*GH), q=[s]; seen[s]=1;
  for (let h=0;h<q.length;h++) { const c=q[h], i=c%GW; for (const n of [i>0?c-1:-1,i<GW-1?c+1:-1,c-GW,c+GW]) if (n>=0&&n<GW*GH&&!seen[n]&&!grid[n]) { seen[n]=1; q.push(n); } }
  const near=(x,z)=>{ const c=cell(x,z); return [0,1,-1,GW,-GW].some(k=>seen[c+k]); }; if (!P.every(p=>near(...p))) return false;
  return at!=='shop' || dist(BOOK.x,BOOK.z,0,0)>=0 && [[1,0],[-1,0],[0,1],[0,-1]].some(([a,b])=>near(BOOK.x+a*.9,BOOK.z+b*.9));
}
function decoMsg(S,id,m) {
  const no=w=>ev(S,'no',0,0,[+id,w]), e=num(m.i)?S.deco.find(e=>e.i===m.i):null, at=m.at==='shop'?'shop':Object.hasOwn(S.homes,m.at)?m.at:'';
  const area=e&&m.o!=='put'?e.at:at; if (S.phase==='open' && (area==='shop'||m.o==='fix'||m.o==='reset')) return no('Decorate the shop in the morning, before you open');
  const snap=v=>Math.round(v*4)/4, bad=w=>{ ev(S,'nofit',0,0,+id); no(w||'It does not fit there'); };
  const tryPut=(e,x,z,r,at)=>{ const o=DECO[e.k], [w,d]=dims(o,r); if (!fitsAt(S,at,w,d,x,z,o.f,e.i)) return false; const was=[e.x,e.z,e.r,e.at]; e.x=x; e.z=z; e.r=r; e.at=at; worldKey=null; syncWorld(S); if (o.f||reachable(S,at)) return true; [e.x,e.z,e.r,e.at]=was; worldKey=null; syncWorld(S); return false; };
  const auto=(e,at,px,pz)=>{ const [a,b,c,d]=areaOf(at), L=[]; for (let x=a+.4;x<b;x+=.5) for (let z=c+.4;z<d;z+=.5) L.push([snap(x),snap(z)]); L.sort((q,w)=>dist(q[0],q[1],px,pz)-dist(w[0],w[1],px,pz)); let n=0; for (const [x,z] of L) { const o=DECO[e.k], [w,h]=dims(o,e.r); if (!fitsAt(S,at,w,h,x,z,o.f,e.i)) continue; if (tryPut(e,x,z,e.r,at)) return true; if (++n>25) break; } return false; };
  const p=S.players[id], px=p.x/K, pz=p.z/K+.8;
  if (m.o==='buy') { if (!Object.hasOwn(DECO,m.k)||!at) return; const o=DECO[m.k]; if (S.lvl<o.l) return no('You need level '+o.l); if (S.money<o.c) return no('Not enough money'); if (S.deco.length>=150) return no('You have too many things'); const e={i:nid++,k:m.k,x:0,z:0,r:0,at:''}; S.money-=o.c; S.st.out+=o.c; S.deco.push(e); const ok=auto(e,at,px,pz); ev(S,'deco',0,0,[+id,e.i,ok?1:0]); gain(S,p,3); }
  else if (m.o==='put') { if (!e||!at) return; if (!auto(e,at,px,pz)) return bad('There is no space for it'); ev(S,'deco',0,0,[+id,e.i,1]); }
  else if (m.o==='mv') { if (!e||!e.at||!num(m.x)||!num(m.z)) return; const r=(m.r|0)&3; if (!tryPut(e,snap(m.x),snap(m.z),r,e.at)) return bad(); ev(S,'moved',e.x*K,e.z*K,+id); }
  else if (m.o==='rm') { if (!e) return; e.at=''; worldKey=null; syncWorld(S); }
  else if (m.o==='fix') { if (!Object.hasOwn(FIXT,m.k)||!num(m.x)||!num(m.z)) return; const f=FIXT[m.k], was=S.lay[m.k], x=snap(m.x), z=snap(m.z); if (!fitsAt(S,'shop',f.w,f.d,x,z,0,m.k)) return bad(); S.lay[m.k]=[x,z]; worldKey=null; syncWorld(S); if (!reachable(S,'shop')) { if (was) S.lay[m.k]=was; else delete S.lay[m.k]; worldKey=null; syncWorld(S); return bad('Leave space to walk around it'); } ev(S,'moved',x*K,z*K,+id); }
  else if (m.o==='reset') { S.lay={}; for (const e of S.deco) if (e.at==='shop') { const [w,d]=dims(DECO[e.k],e.r); if (!fitsAt(S,'shop',w,d,e.x,e.z,DECO[e.k].f,e.i)) e.at=''; } worldKey=null; syncWorld(S); if (!reachable(S,'shop')) { for (const e of S.deco) if (e.at==='shop'&&!DECO[e.k].f) e.at=''; worldKey=null; syncWorld(S); } }
}
/* cuántas cosas distintas adornan la tienda: atraen visitas */
const charm = S => Math.min(.25,.012*new Set(S.deco.filter(e=>e.at==='shop'&&!e.o).map(e=>e.k)).size);
function loadDeco(S,save) {
  const area=a=>a==='shop'||Object.hasOwn(S.homes,a);
  if (save.homes&&typeof save.homes==='object') for (const k in save.homes) if (Object.hasOwn(HOME,k)) { const q=save.homes[k], h=S.homes[k]={bowl:num(q.bowl)?clamp(q.bowl,0,100):80,hogs:[]}; for (const c of (Array.isArray(q.hogs)?q.hogs:[]).slice(0,HOME[k].cap)) if (c&&BREED[c.b]&&num(c.h)&&num(c.c)&&num(c.l)) { const a=addCat(S,c.b,...homeSpot(k),c); S.cats.pop(); cloLoad(a,c); a.hm=k; h.hogs.push(a); } }
  if (Array.isArray(save.deco)) S.deco=save.deco.filter(e=>e&&Object.hasOwn(DECO,e.k)&&num(e.x)&&num(e.z)).slice(0,150).map(e=>({i:nid++,k:e.k,x:e.x,z:e.z,r:(e.r|0)&3,at:area(e.at)?e.at:'',o:e.o?1:undefined}));
  if (save.lay&&typeof save.lay==='object') for (const k in FIXT) if (Array.isArray(save.lay[k])&&save.lay[k].every(num)) S.lay[k]=save.lay[k].slice(0,2);
}
const saveDeco = S => ({deco:S.deco.map(e=>({k:e.k,x:e.x,z:e.z,r:e.r,at:e.at,o:e.o})),lay:S.lay,homes:Object.fromEntries(Object.entries(S.homes).map(([k,h])=>[k,{bowl:h.bowl|0,hogs:h.hogs.map(c=>({n:c.n,b:c.b,h:c.h|0,c:c.c|0,l:c.l|0,q:c.q,...cloOf(c)}))}]))});
function homeSpot(k) { const o=HOME[k]; for (let n=0;n<12;n++) { const x=(o.x+rnd(-.4,.4)*o.w)*K, z=(o.z+rnd(-.38,.36)*o.d)*K; if (!blocked(x,z,.25)) return [x,z]; } return [o.x*K,(o.z+.6)*K]; }
/* los que viven en casa: pasean, duermen, hacen lo suyo y comen de su plato */
function stepHomes(S,dt,wear) {
  for (const k in S.homes) { const H=S.homes[k], b=bowlOf(k);
    for (const a of H.hogs) {
      a.h=Math.max(0,a.h-.3*dt*wear); a.l=Math.max(0,a.l-.12*dt*wear); if (a._hold>0) { a._hold-=dt; continue; } a._t-=dt;
      if (a.m==='idle'||a.m==='sleep') { if (a._t<=0) { if (a.h<60&&H.bowl>4) { a.m='toeat'; go(a,b.x+rnd(-.3,.3),b.z+.55); } else if (Math.random()<.22) { a.m='show'; a._t=3.6; } else { a.m='walk'; go(a,...homeSpot(k)); } } }
      else if (a.m==='show') { if (a._t<=0) { a.m='idle'; a._t=1; } }
      else if (a.m==='walk') { if (stepTo(a,1,dt)) { a.m=Math.random()<.25?'sleep':'idle'; a._t=a.m==='sleep'?rnd(5,10):rnd(.8,3); } }
      else if (a.m==='toeat') { if (stepTo(a,2.4,dt)) { a.m='eat'; a._t=3; a.r=Math.PI; } }
      else if (a.m==='eat') { if (a._t<=0) { if (H.bowl>4) { a.h=Math.min(100,a.h+60); H.bowl=Math.max(0,H.bowl-16); } a.m='idle'; a._t=1; ev(S,'yum',a.x,a.z); } }
      else { a.m='idle'; a._t=1; }
    } }
}
const hfeedCost = (S,k) => 4+2*S.homes[k].hogs.length;
/* cada mañana, los que están contentos en casa dejan unas monedas */
function homeGift(S) { let v=0,n=0; for (const k in S.homes) for (const a of S.homes[k].hogs) if (a.h>35) { v+=Math.round((5+1.5*S.lvl)*(1+.1*a.q)); n++; } if (v) { S.money+=v; ev(S,'homegift',0,0,[v,n]); } }
