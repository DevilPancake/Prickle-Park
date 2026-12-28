/* ===== Lógica del juego. Solo corre en el anfitrión; todos usan findTarget y los datos ===== */
const PROD = {
  food:   {n:'Cookies', cost:25,  sell:5,  lvl:1, x:2,   z:-6.2},
  toy:    {n:'Balls', cost:35,  sell:7,  lvl:1, x:4.7, z:-6.2},
  can:    {n:'Juice', cost:50,  sell:10, lvl:2, x:7.4, z:-6.2},
  bed:    {n:'Helmets', cost:85, sell:16, lvl:3, x:3.4, z:-1.6},
  scratch:{n:'Skateboards', cost:130, sell:24, lvl:4, x:6.4, z:-1.6}
};
const BOXN = 10, SHELF = 20;
/* cada erizo tiene un oficio y su zona favorita */
const BREED = {
  runner:  {n:'Runner',    cost:30,  sell:44,   lvl:1, z:'track'},
  soccer:  {n:'Soccer Star',cost:32, sell:47,  lvl:1, z:'soccer'},
  painter: {n:'Painter',   cost:35,  sell:52,  lvl:1, z:'art'},
  gardener:{n:'Gardener',  cost:50,  sell:67,  lvl:2, z:'garden'},
  swimmer: {n:'Swimmer',   cost:70, sell:90,  lvl:3, z:'pool'},
  skater:  {n:'Skater',    cost:95, sell:118,  lvl:4, z:'track'},
  dj:      {n:'DJ',        cost:130, sell:156,  lvl:5, z:'dance'},
  astro:   {n:'Astronaut', cost:190, sell:228, lvl:6, z:'moon'}
};
/* siete categorías: cuanto más rara, más pagan. Las tres primeras a veces intentan irse */
const RANK = [
  {n:'Normal',     c:'#aab6ba', x:1,    p:46},  {n:'Nice',      c:'#4fb85c', x:1.25, p:24}, {n:'Rare',    c:'#2f93e0', x:1.6, p:14},
  {n:'Super Rare', c:'#8f5fd6', x:2.1,  p:8.5}, {n:'Epic',      c:'#ff4f9a', x:2.8,  p:4.8}, {n:'Legendary',c:'#ffb01f', x:4,   p:2},
  {n:'Special',    c:'#ff6b5e', x:6,    p:.7}
];
function rollRank() { let r=Math.random()*100; for (let i=0;i<7;i++) if ((r-=RANK[i].p)<0) return i; return 0; }
const OLD = {naranja:'runner',gris:'soccer',negro:'painter',blanco:'gardener',siames:'swimmer',calico:'skater',esfinge:'dj',galaxia:'astro',
  cuy:'runner',tortuga:'soccer',pinguino:'painter',llama:'gardener',ajolote:'swimmer',carpincho:'skater',tucan:'dj',dragon:'astro'};
const ZONES = {
  track: {n:'Race Track', cost:150, col:-1, x:-5.6,  z:-3.35, w:5.6, d:4.6, v:"Let's race!"},
  soccer:{n:'Soccer', cost:450, col:0,     x:-11.4, z:-3.6,  w:3.2, d:5.2, v:"Let's play soccer!"},
  pool:  {n:'Pool', cost:1000, col:1,       x:-15,   z:-3.7,  w:3.2, d:4.6, v:"Let's go swimming!"},
  moon:  {n:'Moon Bounce', cost:2200, col:2,x:-18.6, z:-3.7,  w:3.2, d:4.6, v:"Let's bounce!"},
  garden:{n:'Garden', cost:300, col:0,     x:-11.4, z:3.2,   w:3.2, d:4.8, v:"Let's water the plants!"},
  art:   {n:'Art Corner', cost:700, col:1, x:-15,   z:3.2,   w:3.2, d:4.8, v:"Let's paint!"},
  dance: {n:'Dance Floor', cost:1500, col:2,x:-18.6, z:3.2,   w:3.2, d:4.8, v:"Let's dance!"}
};
/* el parque empieza pequeño: OWN son las zonas compradas; cada compra abre más terreno */
let OWN = {}, WEST = -9, worldKey = null;
const openCols = own => !own.track ? 0 : !(own.soccer||own.garden) ? 1 : !(own.pool||own.art) ? 2 : 3;
const forSale = own => Object.keys(ZONES).filter(z => !own[z] && ZONES[z].col < openCols(own));
const zoneAt = (x,z) => { for (const k in ZONES) { if (!OWN[k]) continue; const o=ZONES[k]; if (Math.abs(x-o.x)<o.w/2 && Math.abs(z-o.z)<o.d/2) return k; } return ''; };
/* un punto libre donde jugar dentro de cada zona */
function zoneSpot(k) { const o=ZONES[k], a=Math.random()*6.283, q=Math.random(), k1=K;
  if (k==='track') return [TRACK.x+Math.cos(a)*TRACK.a, TRACK.z+Math.sin(a)*TRACK.b];
  if (k==='moon') return [o.x+Math.cos(a)*.85*q*k1, o.z+Math.sin(a)*.85*q*k1];
  if (k==='pool') return [o.x+Math.cos(a)*.95*k1, o.z+Math.sin(a)*1.5*k1];
  if (k==='garden') return [o.x+(q-.5)*2.2*k1, o.z+(Math.random()<.5?.05:1.75)*k1];
  if (k==='art') return [o.x+[-1,0,1][q*3|0]*k1, o.z-.75*k1];
  return [o.x+(q-.5)*2.3*k1, o.z+((k==='dance'?.5:0)+(Math.random()-.5)*2.4)*k1]; }
const UPG = {
  cap1:  {n:'More Room', d:'Fits 10 hedgehogs', cost:400, lvl:2},
  shoes: {n:'Fast Shoes', d:'Everyone runs faster', cost:450, lvl:2},
  tub:   {n:'Super Shower', d:'Faster baths', cost:280, lvl:2},
  roomba:{n:'Cleaning Robot', d:'Cleans the floor', cost:750, lvl:3},
  sign:  {n:'Bright Sign', d:'More customers come', cost:600, lvl:3},
  tree:  {n:'Giant Tree', d:'Fewer runaways', cost:900, lvl:4},
  auto:  {n:'Cashier Robot', d:'Takes payments', cost:1600, lvl:4},
  cap2:  {n:'Champion Podium', d:'Fits 14 hedgehogs', cost:2400, lvl:5, req:'cap1'}
};
const PRICE = [0.8, 1, 1.3];
const NAMES = 'Pip Biscuit Pickle Ziggy Waffle Noodle Button Clover Peanut Maple Pogo Twig Bingo Sprout Jellybean Mango Cricket Tumble Nugget Fizz Doodle Marble Olive Pepper Toffee Bubbles Hazel Pudding Acorn Poppy'.split(' ');
const PEN = {x0:-8.7, x1:-2.6, z0:-6.6, z1:-0.7};
const TUB = {x:-1, z:-6.1}, FEED = {x:-8.1, z:-3.2}, REG = {x:-3.5, z:3.1}, PC = {x:-8.1, z:3.6},
      SIGN = {x:3.9, z:6.6}, DOOR = {x:5.5, z:7}, TRACK = {x:-5.6, z:-3.35, a:2.15, b:1.6};
const BASE = [
  ...Object.values(PROD).map(p => [p.x, p.z, 2.3, .9]),
  [REG.x, REG.z, 2.7, .9], [PC.x, PC.z, 1.4, 1.9], [TUB.x, TUB.z, 1.7, 1.1], [-6.2, -6.2, 1.8, .7]
];
const ZOBST = {art:[[-15,1.5,3,.4]], dance:[[-18.6,1.35,1.9,.6]], garden:[[-11.4,2.35,2.5,.6],[-11.4,4.1,2.5,.6]]};
let OBST = BASE;
/* --- ciudad: del otro lado de la calle. Edificios [x,z,ancho,fondo,alto,color,techo,nombre] --- */
const CITY = {x:26, z:41, park:{x:0,z:30,w:20,d:17}, pond:{x:-4.6,z:32.6,a:3,b:2}, fount:{x:0,z:26.6}, coll:{x:7.6,z:23.2},
  shops:[[-21,23.4,5.4,3.8,3.3,'#f2b8a0','#d9573f','Sunny Bakery'],[-14.6,23.4,5.4,3.8,3.7,'#a9d6d2','#1f8f8a','Toy Corner'],[14.6,23.4,5.4,3.8,3.5,'#f5d98b','#8a5a3c','Cozy Cafe'],[21,23.4,5.4,3.8,3.9,'#c9b8e6','#6a55a8','Book Nook']],
  houses:[[-21.4,34.4,4.6,3.8,2.6,'#fbeed8','#c9553d'],[-15,34.4,4.6,3.8,2.9,'#bfe0c4','#4f7f5a'],[15,34.4,4.6,3.8,2.7,'#bcd8ee','#3f6a94'],[21.4,34.4,4.6,3.8,2.9,'#f7cfd8','#a8506e']],
  trees:[[-9,22.6],[-8.6,28.4],[-9,37.4],[-4.4,37.6],[4.6,37.4],[9,37.2],[8.8,28.2],[3.4,33.6],[-1.2,36],[-11.6,39],[11.6,39],[-25,29.6],[25,29.6]]};
const WSPOT = [[-6.5,25],[5.5,30],[1,35],[-7.4,36],[7,34.6],[13,29.4],[-13,29.4]];
BASE.push(...CITY.shops.map(b=>[b[0],b[1],b[2],b[3]]),...CITY.houses.map(b=>[b[0],b[1],b[2],b[3]]),...CITY.trees.map(t=>[t[0],t[1],.7,.7]),[CITY.pond.x,CITY.pond.z,5.2,3.2],[CITY.fount.x,CITY.fount.z,2.3,2.3],[CITY.coll.x,CITY.coll.z,2.2,1.1],[6.4,31.2,2.6,.8],[-25,14.6,.1,.1]);
const outside = z => z > 7*K+.2;
const SLOTS = [[7.1,1.6],[8.3,1.6],[7.1,2.8],[8.3,2.8],[7.1,4],[8.3,4]];
let K = 1;
function shrinkWorld(k) { if (K!==1) return; K=k; for (const o of [...Object.values(PROD),TUB,FEED,REG,PC,SIGN,DOOR]) { o.x*=k; o.z*=k; } for (const o of Object.values(ZONES)) for (const q of ['x','z','w','d']) o[q]*=k;
  for (const L of [CITY.shops,CITY.houses]) for (const b of L) for (let i=0;i<4;i++) b[i]*=k; for (const L of [CITY.trees,WSPOT]) for (const t of L) { t[0]*=k; t[1]*=k; } for (const o of [CITY.park,CITY.pond,CITY.fount,CITY.coll]) for (const q in o) o[q]*=k; CITY.x*=k; CITY.z*=k;
  for (const q in PEN) PEN[q]*=k; for (const q in TRACK) TRACK[q]*=k; for (const L of [BASE,SLOTS,...Object.values(ZOBST)]) for (const a of L) a.forEach((v,i)=>a[i]=v*k); worldKey=null; }
const DAYLEN = 180;
const dist = (ax,az,bx,bz) => Math.hypot(ax-bx, az-bz);
const clamp = (v,a,b) => v < a ? a : v > b ? b : v;
const rnd = (a,b) => a + Math.random()*(b-a);
const pick = a => a[Math.random()*a.length|0];
const inPen = (x,z) => x > WEST && x < PEN.x1 && z > PEN.z0 && (z < PEN.z1 || (x < -9.5*K && z < 6.6*K));
const need = l => Math.round(110 * Math.pow(l, 1.65));
const happy = c => (c.h + c.c + c.l) / 3;
const catCap = S => S.up.cap2 ? 14 : S.up.cap1 ? 10 : 6;
const speedOf = S => S.up.shoes ? 5.9 : 4.7;

function collide(x, z, r) {
  for (const [ox,oz,w,d] of OBST) {
    const hx = w/2 + r, hz = d/2 + r, dx = x-ox, dz = z-oz;
    if (Math.abs(dx) < hx && Math.abs(dz) < hz) {
      if (hx-Math.abs(dx) < hz-Math.abs(dz)) x = ox + Math.sign(dx||1)*hx; else z = oz + Math.sign(dz||1)*hz;
    }
  }
  const gap = x > 4.7*K && x < 6.3*K, S7 = 7*K;
  if (z > S7+.35) return [clamp(x,-CITY.x+r,CITY.x-r), clamp(z,gap?S7:S7+.36,CITY.z-r)];
  x = clamp(x, WEST+r, 9*K-r);
  z = clamp(z, -7*K+r, gap ? CITY.z : S7-r);
  if (z > S7-r && z < S7+.35) x = clamp(x, 4.6*K+r, 6.4*K-r);
  return [x, z];
}

/* --- rutas en cuadrícula --- */
const GW=88, GH=86, GX=-22, GZ=-7.5, CS=.5;
const grid = new Uint8Array(GW*GH);
function buildGrid() { for (let j=0;j<GH;j++) for (let i=0;i<GW;i++) {
  const x=GX+(i+.5)*CS, z=GZ+(j+.5)*CS; let b=0;
  for (const [ox,oz,w,d] of OBST) if (Math.abs(x-ox)<w/2+.28 && Math.abs(z-oz)<d/2+.28) b=1;
  if (z<-6.8*K || Math.abs(x)>CITY.x-.2 && z>7*K || z>CITY.z-.2) b=1;
  if (z<7*K+.3 && (x<WEST+.2||x>9*K-.2)) b=1;
  if (z>7*K-.3 && z<7*K+.3 && (x<4.75*K||x>6.25*K)) b=1;
  grid[j*GW+i]=b;
} }
function syncWorld(S) {
  const k=Object.keys(S.own).sort().join(); if (k===worldKey) return; worldKey=k;
  OWN=S.own; WEST=[-9,-13.1,-16.7,-20.7][openCols(OWN)]*K; OBST=[...BASE]; for (const z in OWN) OBST.push(...(ZOBST[z]||[])); buildGrid();
}
buildGrid();
const rugSpot = () => [rnd(-8.2,-3.2)*K, rnd(-5.1,-1.2)*K];
const favOf = a => BREED[a.b].z, loveCap = (S,a) => S.own[favOf(a)] ? 100 : 70;   /* sin su zona favorita no llega a ser del todo feliz */
const cell = (x,z) => clamp(Math.floor((z-GZ)/CS),0,GH-1)*GW + clamp(Math.floor((x-GX)/CS),0,GW-1);
function clear(ax,az,bx,bz) {
  const n = Math.ceil(dist(ax,az,bx,bz)/.2);
  for (let k=1;k<n;k++) if (grid[cell(ax+(bx-ax)*k/n, az+(bz-az)*k/n)]) return false;
  return true;
}
function route(ax,az,bx,bz) {
  if (clear(ax,az,bx,bz)) return [[bx,bz]];
  const s=cell(ax,az), g=cell(bx,bz), prev=new Int32Array(GW*GH).fill(-1), q=[g]; prev[g]=g;
  for (let h=0;h<q.length && prev[s]<0;h++) {
    const c=q[h], ci=c%GW, cj=c/GW|0;
    for (const [di,dj] of [[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]]) {
      const i=ci+di, j=cj+dj; if (i<0||j<0||i>=GW||j>=GH) continue;
      const n=j*GW+i; if (prev[n]>=0 || (grid[n]&&n!==s)) continue;
      if (di&&dj&&(grid[cj*GW+i]||grid[j*GW+ci])) continue;
      prev[n]=c; q.push(n);
    }
  }
  if (prev[s]<0) return [[bx,bz]];
  const pts=[]; let c=s;
  while (c!==g) { c=prev[c]; pts.push([GX+(c%GW+.5)*CS, GZ+((c/GW|0)+.5)*CS]); }
  pts.push([bx,bz]);
  const out=[]; let x=ax, z=az, k=0;
  while (k<pts.length) {
    let m=k; while (m+1<pts.length && clear(x,z,pts[m+1][0],pts[m+1][1])) m++;
    out.push(pts[m]); [x,z]=pts[m]; k=m+1;
  }
  return out;
}

/* --- la única acción posible donde está parado cada jugador --- */
function frontCust(S) { return S.cust.find(c => c.st==='pay' && c.q===0 && c.at); }
const wildPrice = a => Math.round(BREED[a.b].sell*RANK[a.q].x*1.1);
function findTarget(S, p) {
  const c = p.carry;
  if (c && c.t==='box') {
    const b = S.boxes.find(b => b.i===c.i); if (!b) return null;
    if (b.k.startsWith('cat:')) return inPen(p.x,p.z) ? {k:'release',id:b.i,l:'Open',ic:b.k,d:1.1} : null;
    const o=PROD[b.k]; return dist(p.x,p.z,o.x,o.z) < 1.9 && S.shelf[b.k] < SHELF ? {k:'stock',id:b.k,l:'Stock',ic:b.k,d:.26} : null;
  }
  if (c && c.t==='cat') { const a=S.cats.find(a=>a.i===c.i); if (a && a.nw) return dist(p.x,p.z,CITY.coll.x,CITY.coll.z)<2 ? {k:'sell',id:a.i,l:'Sell $'+wildPrice(a),ic:'coin',d:.9} : inPen(p.x,p.z) ? {k:'settle',id:a.i,l:'Let go',ic:'cat:'+a.b,d:.4} : null; }
  if (c && c.t==='cat') return dist(p.x,p.z,TUB.x,TUB.z) < 2.1 ? {k:'wash',id:c.i,l:'Wash',ic:'tub',d:S.up.tub?2:3.6} : null;
  let best=null, bd=9;
  const tryIt = (x,z,lim,w,t) => { const d=dist(p.x,p.z,x,z); if (d<lim && d*w<bd) { bd=d*w; best=t; } };
  for (const w of S.wild||[]) tryIt(w.x,w.z,w.m==='tired'?1.7:1.05,.2,{k:'snatch',id:w.i,l:'Catch',ic:'cat:'+w.b,d:.05});
  if (S.phase==='prep') tryIt(SIGN.x,SIGN.z,1.9,.6,{k:'open',id:0,l:'Open',ic:'open',d:.3});
  const f = frontCust(S);
  if (p.z<REG.z && f) tryIt(REG.x,REG.z-1,2,.2,{k:'serve',id:f.i,l:'Checkout',ic:'coin',d:f.cat?1.6:.85});
  tryIt(PC.x+1.05,PC.z,1.4,.8,{k:'pc',id:0,l:'Shop',ic:'pc',d:0});
  if (S.feeder<75) tryIt(FEED.x+.4,FEED.z,1.5,.6,{k:'feed',id:0,l:'Feed',ic:'feed',d:2.2});
  for (const b of S.boxes) if (!b.by && b.y<=0) tryIt(b.x,b.z,1.6,.6,{k:'pick',id:b.i,l:'Pick up',ic:b.k.startsWith('cat:')?b.k:'box',d:.05});
  for (const m of S.mess) tryIt(m.x,m.z,1.4,.6,{k:'clean',id:m.i,l:'Clean',ic:'clean',d:1.7});
  for (const a of S.cats) if (!a.by && a.m!=='adopt') {
    if (a.m==='naughty'||a.m==='escape') tryIt(a.x,a.z,2,.3,{k:'catch',id:a.i,l:'Catch',ic:'cat:'+a.b,d:.08});
    else if (a.c<45) tryIt(a.x,a.z,1.6,.7,{k:'lift',id:a.i,l:'Bath time',ic:'tub',d:.08});
    else tryIt(a.x,a.z,1.6,a.l>85?1.8:1.1,{k:'pet',id:a.i,l:'Cuddle',ic:'heart',d:1.5});
  }
  for (const z of forSale(S.own)) if (S.money>=ZONES[z].cost) tryIt(ZONES[z].x,ZONES[z].z+.4,1.7,.3,{k:'build',id:z,l:'Build',ic:'z:'+z,d:2.6});
  /* jugar con los erizos en la zona donde estás */
  if (!best || best.k==='pet') { const z=zoneAt(p.x,p.z); if (z && !(S.zc[z]>0) && S.cats.some(a=>!a.by && zoneAt(a.x,a.z)===z)) best={k:'play',id:z,l:'Play',ic:'z:'+z,d:.35}; }
  return best;
}
function nearCat(S,p) { let b=null, bd=1.6; for (const a of S.cats) if (!a.by && a.m!=='adopt') { const d=dist(p.x,p.z,a.x,a.z); if (d<bd) { bd=d; b=a; } } return b; }
/* --- qué conviene hacer ahora: guía la flecha, el texto y la voz --- */
function objective(S, p, id) {
  const near = L => L.sort((a,b)=>dist(p.x,p.z,a.x,a.z)-dist(p.x,p.z,b.x,b.z))[0], O=(k,x,z,l,ic)=>({k,x,z,l,ic});
  const c=p.carry;
  if (c && c.t==='cat' && S.cats.some(a=>a.i===c.i&&a.nw)) return outside(p.z)&&dist(p.x,p.z,CITY.coll.x,CITY.coll.z)<9 ? O('coll',CITY.coll.x,CITY.coll.z+1.1,'Sell it to the Collector, or bring it home!','coin') : O('home',-3.6*K,-2.4*K,'Bring it home!','cat:runner');
  if (c && c.t==='cat') return O('tub',TUB.x,TUB.z+1.3,'Bath time! Go to the tub.','tub');
  if (c) { const b=S.boxes.find(b=>b.i===c.i); if (!b) return null; if (b.k.startsWith('cat:')) return O('pen',-3.6*K,-2.4*K,'Bring your new friend to the play area.',b.k); return S.shelf[b.k]>=SHELF ? O('full',SLOTS[4][0],SLOTS[4][1],'That shelf is full. Drop the box.','box') : O('sh'+b.k,PROD[b.k].x,PROD[b.k].z+1.1,'Take the box to '+PROD[b.k].n+'.',b.k); }
  const near0=(S.wild||[]).slice().sort((a,b)=>dist(p.x,p.z,a.x,a.z)-dist(p.x,p.z,b.x,b.z))[0]; if (outside(p.z) && near0 && !S.cats.some(a=>a.m==='escape')) return O('wild',near0.x,near0.z,'Catch the special hedgehog!','cat:'+near0.b);
  const free=S.boxes.filter(b=>!b.by && b.y<=0 && (b.k.startsWith('cat:')||S.shelf[b.k]<SHELF)), others=Object.keys(S.players).filter(i=>+i!==+id).map(i=>S.players[i]);
  const mine=(x,z)=>!others.some(o=>dist(o.x,o.z,x,z)<2);
  const box=()=>{ const b=near(free.filter(b=>mine(b.x,b.z))); return b && O('box',b.x,b.z,b.k.startsWith('cat:')?'A new friend is here! Pick it up.':'Pick up the box.',b.k.startsWith('cat:')?b.k:'box'); };
  const build=()=>{ const z=forSale(S.own).filter(z=>S.money>=ZONES[z].cost+(S.easy?0:80)&&mine(ZONES[z].x,ZONES[z].z)).sort((a,b)=>ZONES[a].cost-ZONES[b].cost)[0]; return z && O('build'+z,ZONES[z].x,ZONES[z].z+.7,'You can build the '+ZONES[z].n+'!','z:'+z); };
  if (S.phase==='prep') return box() || build() || O('open',SIGN.x,SIGN.z-.5,'Open the shop!','open');
  if (S.phase!=='open') return null;
  const x=S.cats.find(a=>a.m==='escape' && mine(a.x,a.z)); if (x) return O('escape',x.x,x.z,x.n+' is running away! Catch it!','cat:'+x.b);
  const n=S.cats.find(a=>a.m==='naughty' && mine(a.x,a.z)); if (n) return O('catch',n.x,n.z+.6,n.n+' ran away! Catch it!','cat:'+n.b);
  if (frontCust(S) && mine(REG.x,REG.z-1) && !(S.up.auto && S.cust.filter(c=>c.st==='pay').length<3)) return O('serve',REG.x,REG.z-1.05,'Help the customer at the counter!','coin');
  const b=box(); if (b) return b;
  const bz=build(); if (bz) return bz;
  if (S.feeder<30 && mine(FEED.x,FEED.z)) return O('feed',FEED.x+.8,FEED.z,'They are hungry. Fill the food bowl!','feed');
  const d=near(S.cats.filter(a=>!a.by && a.m!=='adopt' && a.c<40 && mine(a.x,a.z))); if (d) return O('dirty',d.x,d.z,d.n+' needs a bath.','tub');
  const m=near(S.mess.filter(m=>mine(m.x,m.z))); if (m && !S.up.roomba) return O('clean',m.x,m.z,'Clean the floor!','clean');
  if (!S.easy) { const l=Object.keys(PROD).find(k=>S.lvl>=PROD[k].lvl && S.shelf[k]<3 && S.money>=PROD[k].cost && !S.boxes.some(b=>b.k===k)); if (l) return O('buy',PC.x+1.05,PC.z,'Buy more '+PROD[l].n+'.','pc'); if (S.cats.length<3 && S.money>=45 && !S.boxes.some(b=>b.k.startsWith('cat:'))) return O('buy',PC.x+1.05,PC.z,'Buy more hedgehogs.','pc'); }
  if (frontCust(S)) return O('serve',REG.x,REG.z-1.05,'Help the customer at the counter!','coin');
  const w=near((S.wild||[]).filter(w=>mine(w.x,w.z)&&!S.cust.some(c=>c.st==='pay'))); if (w) return O('wild',w.x,w.z,'A special hedgehog is outside! Catch it!','cat:'+w.b);
  const zs=near(Object.keys(S.own).filter(z=>!(S.zc[z]>0) && S.cats.some(a=>!a.by && (a.m==='play' && a.zn===z || a.m==='race' && z==='track'))).map(z=>({x:ZONES[z].x+(z==='track'?1:0),z:ZONES[z].z+(z==='track'?0:.1),id:z})));
  if (zs) return O('z'+zs.id,zs.x,zs.z,ZONES[zs.id].v,'z:'+zs.id);
  const s=near(S.cats.filter(a=>!a.by && a.m!=='adopt' && a.l<70)); return s ? O('pet',s.x,s.z,'Give '+s.n+' a cuddle.','heart') : null;
}

/* --- partida --- */
let nid = 1;
function newGame(save, easy) {
  const S = {phase:'prep', easy:easy?1:0, day:1, t:DAYLEN, money:60, xp:0, lvl:1, rep:3, feeder:80,
    shelf:{food:8,toy:6,can:0,bed:0,scratch:0}, pr:{food:1,toy:1,can:1,bed:1,scratch:1,cats:1},
    cats:[], cust:[], boxes:[], mess:[], up:{}, players:{}, st:null, robot:null, wild:[], _wt:rnd(25,45), own:{}, zc:{}, ball:{x:ZONES.soccer.x,z:ZONES.soccer.z,vx:0,vz:0}, _spawn:3, _mis:35, _ev:[], _seen:{}};
  S.st = freshStats();
  if (save) {
    for (const k of ['day','money','xp','lvl','rep','feeder','shelf','pr','up']) if (save[k]!==undefined) S[k]=save[k];
    for (const z in save.own||{}) if (ZONES[z]) S.own[z]=1;
    for (const c of save.cats||[]) addCat(S, OLD[c.b]||c.b, ...rugSpot(), c);
    for (const b of save.boxes||[]) { const k=b.k.startsWith('cat:')&&OLD[b.k.slice(4)]?'cat:'+OLD[b.k.slice(4)]:b.k; if (PROD[k]||BREED[k.slice(4)]) addBox(S, k, b.n); }
  } else {
    ['runner','soccer','painter'].forEach((b,i)=>{ addCat(S,b,...rugSpot()).q=i===2?1:0; });
    addBox(S,'food',BOXN);
  }
  return S;
}
function saveOf(S) {
  const o={}; for (const k of ['day','money','xp','lvl','rep','feeder','shelf','pr','up','own']) o[k]=S[k];
  o.cats=S.cats.map(c=>({n:c.n,b:c.b,h:c.h|0,c:c.c|0,l:c.l|0,q:c.q,w:c.w})); o.boxes=S.boxes.map(b=>({k:b.k,n:b.n}));
  return o;
}
const freshStats = () => ({rent:0, inc:0, out:0, items:0, adopt:0, ok:0, bad:0});
const ev = (S,e,x,z,v) => { S._ev.push([e, +(x||0).toFixed(1), +(z||0).toFixed(1), v]); };
function addCat(S,b,x,z,o) {
  if (!BREED[b]) return;
  const used=S.cats.map(c=>c.n), free=NAMES.filter(n=>!used.includes(n));
  const c={i:nid++, n:o&&o.n||pick(free.length?free:NAMES), b, x, z, r:rnd(0,6), h:o?o.h:75, c:o?o.c:80, l:o?o.l:50, m:'idle', by:0, q:o?clamp(o.q|0,0,6):rollRank(), w:o&&o.w?1:0, _t:rnd(1,3), _p:null};
  if (o) c._age=99; S.cats.push(c); return c;
}
function addBox(S,k,n) {
  const s = SLOTS.map(s=>[s,S.boxes.filter(b=>!b.by&&dist(b.x,b.z,s[0],s[1])<.6).length]).sort((a,b)=>a[1]-b[1])[0][0];
  S.boxes.push({i:nid++, k, n, x:s[0]+rnd(-.1,.1), z:s[1]+rnd(-.1,.1), y:7, by:0, _v:0});
}
function addPlayer(S,id,o) {
  let c=clamp(o.c|0,0,7); while (Object.values(S.players).some(p=>p.c===c)) c=(c+1)%8;   /* un personaje distinto para cada uno */
  S.players[id] = {n:String(o.n||'Player').slice(0,14), c, hat:0, x:(3.4+id*.85)*K, z:5.4*K, r:Math.PI, mv:0,
    carry:null, fun:0, ak:'', ai:0, pg:0, tk:'', em:0, act:0, _a:'', _g:0, _emt:0, sc:0};
  ev(S,'join',5.5,5.6,S.players[id].n);
}
function dropCarry(S,p) {
  const c=p.carry; if (!c) return; p.carry=null;
  const out=outside(p.z), fx=clamp(p.x+Math.sin(p.r)*.7,out?-CITY.x:WEST+.4,out?CITY.x:8.6*K), fz=clamp(p.z+Math.cos(p.r)*.7,out?7*K+.4:-6.5*K,out?CITY.z:6.6*K), [x,z]=collide(fx,fz,.35);
  if (c.t==='box') { const b=S.boxes.find(b=>b.i===c.i); if (b) { b.by=0; b.x=x; b.z=z; b.y=0; p._a=''; } }
  else { const a=S.cats.find(a=>a.i===c.i); if (a) { a.by=0; a.nw=0; a.x=x; a.z=z; a._p=null; a.m=inPen(x,z)?'idle':'home'; a._t=1; } }
}
function dropPlayer(S,id) { const p=S.players[id]; if (!p) return; dropCarry(S,p); ev(S,'left',p.x,p.z,p.n); delete S.players[id]; }
function pay(S,v,x,z) { S.money+=v; S.st.inc+=v; ev(S,'coin',x,z,v); }
function gain(S,p,v) {
  if (p) p.sc+=v;
  S.xp+=v; while (S.xp>=need(S.lvl)) { S.xp-=need(S.lvl); S.lvl++; ev(S,'level',0,0,S.lvl); if (S.easy) { const b=Object.keys(BREED).find(k=>BREED[k].lvl===S.lvl); if (b && S.cats.length<catCap(S)) addBox(S,'cat:'+b,1); } }
}
const num = v => typeof v==='number' && isFinite(v);
function handle(S,id,m) {
  const p=S.players[id]; if (!p || !m) return;
  if (m.t==='p' && num(m.x)&&num(m.z)&&num(m.r)) { p.x=clamp(m.x,-CITY.x,CITY.x); p.z=clamp(m.z,-7*K,CITY.z); p.r=m.r; p.mv=m.mv?1:0; }
  else if (m.t==='a') { const t=findTarget(S,p); p._a=t&&t.k!=='pc'?t.k:'?'; p._g=.4; }   /* un toque: la acción se completa sola */
  else if (m.t==='q') { if (p.carry) dropCarry(S,p); }
  else if (m.t==='em') { p.em=clamp(m.k|0,1,6); p._emt=2.6; if (p.em===1) ev(S,'meow',p.x,p.z); }
  else if (m.t==='price' && Object.hasOwn(S.pr,m.k)) S.pr[m.k]=clamp(m.v|0,0,2);
  else if (m.t==='next' && S.phase==='end') { S.phase='prep'; S.day++; S.t=DAYLEN; S.st=freshStats(); for (const k in S.players) S.players[k].sc=0; ev(S,'day',0,0,S.day); }
  else if (m.t==='buy' && typeof m.k==='string') buy(S,id,m.k);
}
function buildZone(S,id,z,p) {
  const o=ZONES[z]; if (S.own[z] || !forSale(S.own).includes(z)) return; if (S.money<o.cost) return ev(S,'no',0,0,[+id,'You need $'+o.cost]);
  S.money-=o.cost; S.st.out+=o.cost; S.own[z]=1; syncWorld(S); ev(S,'built',o.x,o.z,z); gain(S,p,10);
  for (const a of S.cats) if (favOf(a)===z && (a.m==='idle'||a.m==='walk'||a.m==='sleep')) { a.m='idle'; a._t=0; a._rest=0; }   /* corren a estrenarla */
}
function buy(S,id,k) {
  if (k.startsWith('z:')) { const z=k.slice(2); if (Object.hasOwn(ZONES,z)) buildZone(S,id,z,S.players[id]); return; }
  const [t,key]=k.split(':'); const no=w=>ev(S,'no',0,0,[+id,w]);
  const T={p:PROD,c:BREED,u:UPG}[t]; if (!T || !Object.hasOwn(T,key)) return; const o=T[key];
  if (S.lvl<o.lvl) return no('You need level '+o.lvl);
  if (S.money<o.cost) return no('Not enough money');
  if (t==='u') { if (S.up[key]) return; if (o.req&&!S.up[o.req]) return no('Buy '+UPG[o.req].n+' first'); }
  else if (S.boxes.length>=12) return no('Too many boxes waiting');
  if (t==='c' && S.cats.length+S.boxes.filter(b=>b.k.startsWith('cat:')).length>=catCap(S)) return no('No more room for hedgehogs');
  S.money-=o.cost; S.st.out+=o.cost;
  if (t==='u') { S.up[key]=1; ev(S,'up',0,0,o.n); } else { addBox(S, t==='c'?'cat:'+key:key, t==='c'?1:BOXN); ev(S,'buy',0,0,+id); }
}

function stepTo(o, sp, dt) {           /* avanza por o._p; true al llegar */
  if (!o._p || !o._p.length) return true;
  const [tx,tz]=o._p[0], d=dist(o.x,o.z,tx,tz), s=sp*dt;
  if (d<=s) { o.x=tx; o.z=tz; o._p.shift(); return !o._p.length; }
  o.x+=(tx-o.x)/d*s; o.z+=(tz-o.z)/d*s; o.r=Math.atan2(tx-o.x,tz-o.z); return false;
}
const go = (o,x,z) => { o._p=route(o.x,o.z,x,z); };

function doAct(S,p,t) {
  const at=(a)=>ev(S,a,p.x,p.z);
  if (t.k==='open') { S.phase='open'; S.t=DAYLEN; S._spawn=1.5; ev(S,'open',SIGN.x,SIGN.z); }
  else if (t.k==='pick') { const b=S.boxes.find(b=>b.i===t.id); b.by=p._id; p.carry={t:'box',i:b.i}; at('pop'); }
  else if (t.k==='release') {
    const b=S.boxes.find(b=>b.i===t.id); S.boxes.splice(S.boxes.indexOf(b),1); p.carry=null;
    const c=addCat(S,b.k.slice(4),p.x+Math.sin(p.r)*.6,p.z+Math.cos(p.r)*.6); [c.x,c.z]=collide(c.x,c.z,.3); if (c.x>PEN.x1-.4) c.x=PEN.x1-.4;
    ev(S,'newcat',c.x,c.z,[c.n,c.q]); gain(S,p,3);
  }
  else if (t.k==='stock') {
    const b=S.boxes.find(b=>b.i===p.carry.i); S.shelf[t.id]++; b.n--; ev(S,'stock',p.x,p.z,t.id); p.sc+=.5;
    if (b.n<=0) { S.boxes.splice(S.boxes.indexOf(b),1); p.carry=null; gain(S,p,2); }
  }
  else if (t.k==='clean') { const gone=S.mess.find(m=>m.i===t.id); S.mess=S.mess.filter(m=>m.i!==t.id); ev(S,'clean',...(m=>m?[m.x,m.z]:[p.x,p.z])(gone)); gain(S,p,2); }
  else if (t.k==='pet') { const a=S.cats.find(a=>a.i===t.id); const low=a.l<80; a.l=Math.max(a.l,Math.min(loveCap(S,a),a.l+28)); ev(S,'heart',a.x,a.z); if (low) gain(S,p,1); }
  else if (t.k==='play') { const z=ZONES[t.id]; S.zc[t.id]=30; p.fun=1.4; for (const a of S.cats) if (!a.by && zoneAt(a.x,a.z)===t.id) a.l=Math.max(a.l,Math.min(loveCap(S,a),a.l+22));
    if (t.id==='soccer') { const q=Math.atan2(z.x-S.ball.x,(S.ball.z>z.z?1:-1)*z.d/2+z.z-S.ball.z); S.ball.vx=Math.sin(q)*6; S.ball.vz=Math.cos(q)*6; } ev(S,'play',p.x,p.z,t.id); pay(S,1,p.x,p.z); gain(S,p,3); }
  else if (t.k==='snatch') { const w=S.wild.find(w=>w.i===t.id); S.wild=S.wild.filter(q=>q!==w); const c=addCat(S,w.b,w.x,w.z,{h:70,c:80,l:45,q:w.q,w:1}); c.nw=1; c.by=p._id; c.m='held'; p.carry={t:'cat',i:c.i}; ev(S,'snatch',w.x,w.z,[c.n,c.q]); gain(S,p,8+w.q*4); }
  else if (t.k==='sell') { const a=S.cats.find(a=>a.i===t.id); S.cats.splice(S.cats.indexOf(a),1); p.carry=null; pay(S,wildPrice(a),CITY.coll.x,CITY.coll.z); ev(S,'sold',p.x,p.z,a.n); gain(S,p,6); }
  else if (t.k==='settle') { const a=S.cats.find(a=>a.i===t.id); a.by=0; a.nw=0; a.m='idle'; a._t=1; a._p=null; p.carry=null; [a.x,a.z]=collide(p.x+Math.sin(p.r)*.6,p.z+Math.cos(p.r)*.6,.25); ev(S,'heart',a.x,a.z); }
  else if (t.k==='build') buildZone(S,p._id,t.id,p);
  else if (t.k==='catch') { const a=S.cats.find(a=>a.i===t.id); a.m='home'; a._p=null; a.top=0; ev(S,'caught',a.x,a.z,a.n); gain(S,p,3); }
  else if (t.k==='lift') { const a=S.cats.find(a=>a.i===t.id); a.by=p._id; a.m='held'; a._p=null; p.carry={t:'cat',i:a.i}; ev(S,'meow',a.x,a.z); }
  else if (t.k==='wash') { const a=S.cats.find(a=>a.i===t.id); a.c=100; a.l=Math.min(100,a.l+10); a.by=0; p.carry=null; a.x=TUB.x; a.z=TUB.z+1; a.r=0; a.m='shake'; a._t=1.3; a._p=null; ev(S,'wash',TUB.x,TUB.z); gain(S,p,3); }
  else if (t.k==='feed') { const v=S.easy?0:4; if (S.money<v) { ev(S,'no',0,0,[p._id,'Not enough money']); return; } S.money-=v; S.st.out+=v; S.feeder=100; ev(S,'feed',FEED.x,FEED.z); S.cats.filter(a=>!a.by&&a.h<88&&['idle','walk','sleep','play','race','going'].includes(a.m)).sort((a,b)=>a.h-b.h).slice(0,4).forEach((a,i)=>{ a.m='toeat'; a.zn=''; go(a,FEED.x+.62,FEED.z+(i-1.5)*.36); }); gain(S,p,1); }
  else if (t.k==='serve') scan(S,S.cust.find(c=>c.i===t.id),p);
}
function scan(S,c,p) {
  if (!c) return;
  if (c.cat) {
    const a=S.cats.find(a=>a.i===c.cat), v=Math.round(BREED[a.b].sell*RANK[a.q].x*(a.w?1.4:1)*(.55+.6*happy(a)/100)*PRICE[S.pr.cats]);
    S.cats.splice(S.cats.indexOf(a),1); pay(S,v,REG.x,REG.z); S.st.adopt++; ev(S,'adopt',c.x,c.z,a.n); gain(S,p,12+BREED[a.b].lvl*5+a.q*6);
    c.cat=0; c.got=a.b;
  } else {
    const k=c.bag.pop(); if (k) { ev(S,'scan',c.x,c.z,k); pay(S,Math.round(PROD[k].sell*PRICE[S.pr[k]]),REG.x,REG.z); S.st.items++; gain(S,p,2+PROD[k].lvl); }
  }
  if (!c.cat && !c.bag.length) leave(S,c,true);
}
function leave(S,c,ok,why) {
  const a=c.cat&&S.cats.find(a=>a.i===c.cat); if (a) { a.m='home'; a._p=null; c.cat=0; }
  c.st='out'; c.at=0; c.mood=ok?1:2; c.say=why||''; go(c, (Math.random()<.5?-14:14)*K, rnd(8.6,9.4)*K);
  if (ok) S.st.ok++; else { S.st.bad++; ev(S,'angry',c.x,c.z); }
  const score=ok ? 3.4+1.6*clamp(c.p/60,0,1) : 1; S.rep+=(score-S.rep)*.12;
}

function step(S,dt) {
  syncWorld(S);
  const ids=Object.keys(S.players), np=Math.max(1,ids.length);
  /* jugadores */
  let served=false;
  for (const id of ids) {
    const p=S.players[id]; p._id=+id;
    if (p.fun>0) p.fun=Math.max(0,p.fun-dt); if (p._emt>0 && (p._emt-=dt)<=0) p.em=0;
    const t=p._a ? findTarget(S,p) : null, atReg=p._a==='serve'&&dist(p.x,p.z,REG.x,REG.z-1)<2; p._g-=dt;
    if (t && p._a==='?' && t.k!=='pc') p._a=t.k;
    if (t && t.k===p._a) {
      const key=t.k+t.id; if (p.tk!==key) { p.tk=key; p.pg=0; }
      p.pg+=dt/t.d; p.act=1; p.ak=t.k; p.ai=t.id; if (t.k==='pet') { const a=S.cats.find(a=>a.i===t.id); if (a) { a._hold=.25; a.r=Math.atan2(p.x-a.x,p.z-a.z)+.9; } } if (t.k==='serve') served=true;
      if (p.pg>=1) { p.pg=0; doAct(S,p,t); if (t.k!=='stock'&&t.k!=='serve') p._a=''; }
    } else { p.pg=0; p.tk=''; p.act=0; p.ak=''; if (!atReg && p._g<=0) p._a=''; }
  }
  /* modo fácil: el camión repone solo y siempre hay amigos */
  if (S.easy && S.phase!=='end' && (S._aid=(S._aid||0)-dt)<=0) {
    S._aid=2; const n=S.boxes.length;
    for (const k in PROD) if (S.lvl>=PROD[k].lvl && S.shelf[k]<4 && S.boxes.length<4 && !S.boxes.some(b=>b.k===k)) { const v=PROD[k].cost; if (S.money>=v) { S.money-=v; S.st.out+=v; ev(S,'paid',0,0,[k,v]); } addBox(S,k,BOXN); break; }
    if (S.boxes.length===n && n<5 && S.cats.length+S.boxes.filter(b=>b.k.startsWith('cat:')).length<3+(S.lvl>2)+(S.lvl>4)) addBox(S,'cat:'+pick(Object.keys(BREED).filter(k=>S.lvl>=BREED[k].lvl && BREED[k].lvl<6)),1);
  }
  /* cajas */
  for (const b of S.boxes) if (!b.by && b.y>0) { b._v+=18*dt; b.y=Math.max(0,b.y-b._v*dt); if (!b.y) ev(S,'thud',b.x,b.z); }
  /* gatos */
  const calm=S.up.tree?.55:1, open=S.phase==='open';
  const wear=S.phase==='end'?0:(open?1:.35)*(S.easy?.6:1);
  for (const a of S.cats) {
    a._age=(a._age||0)+dt; if (a._rest===undefined) a._rest=rnd(5,30); a._rest-=dt;
    if (a.m!=='adopt') {
      a.h=Math.max(0,a.h-.55*dt*wear); a.c=Math.max(0,a.c-(.35+S.mess.length*.06)*dt*wear); { const fun=a.m==='race'?'track':a.m==='play'?a.zn:''; if (fun) a.l=Math.max(a.l,Math.min(fun===favOf(a)?100:loveCap(S,a),a.l+(fun===favOf(a)?4:1.2)*dt)); else a.l=Math.max(0,a.l-.5*calm*dt*wear); }
      if (Math.random()<dt*wear/75 && S.mess.length<10 && a.m!=='held' && a.m!=='sleep' && a.m!=='play' && a.m!=='race') S.mess.push({i:nid++,x:+a.x.toFixed(2),z:+a.z.toFixed(2),k:Math.random()*2|0});
    }
    if (a.by) { const p=S.players[a.by]; if (p) { a.x=p.x; a.z=p.z; } else { a.by=0; a.m='home'; } continue; }
    if (a._hold>0) { a._hold-=dt; continue; }
    a._t-=dt;
    if (a.m==='shake') { if (a._t<=0) { a.m='home'; a._p=null; } }
    else if (a.m==='idle'||a.m==='sleep') {
      if (a._t<=0) {
        if (a.h<55 && S.feeder>5) { a.m='toeat'; go(a,FEED.x+.62,FEED.z+rnd(-.55,.55)); }
        else if (Object.keys(S.own).length && !(a._rest>0) && Math.random()<.4) { a._rest=rnd(28,50);   /* de vez en cuando se anima a jugar; el resto del tiempo pasea */
          a.zn=S.own[favOf(a)]&&Math.random()<.8?favOf(a):pick(Object.keys(S.own)); a.m='going'; go(a,...zoneSpot(a.zn)); }
        else { a.m='walk'; go(a,...(openCols(S.own)&&Math.random()<.3?[rnd(WEST+.8,-9*K),rnd(-.35,.35)]:rugSpot())); }
      }
    } else if (a.m==='walk') { if (stepTo(a,1,dt)) { a.m=Math.random()<.18?'sleep':'idle'; a._t=a.m==='sleep'?rnd(5,9):rnd(.6,2.6); } }
    else if (a.m==='going') { if (stepTo(a,2.6,dt)) { if (a.zn==='track') { a.m='race'; a._w=Math.atan2((a.z-TRACK.z)/TRACK.b,(a.x-TRACK.x)/TRACK.a); a._t=rnd(4,7); a._v=a.b==='skater'?5:rnd(3.4,4.6); } else { a.m='play'; a._t=rnd(5,9); a._w=rnd(0,6); a.r=a.zn==='art'||a.zn==='garden'?Math.PI:0; } } }
    else if (a.m==='play') {              /* cada zona se juega distinto */
      const o=ZONES[a.zn]; if (a._t<=0 || (a.h<30&&S.feeder>5)) { a.m='idle'; a._t=.5; }
      else if (a.zn==='soccer') { const B=S.ball, d=dist(a.x,a.z,B.x,B.z); if (d>.35) { a.x+=(B.x-a.x)/d*2.1*dt; a.z+=(B.z-a.z)/d*2.1*dt; a.r=Math.atan2(B.x-a.x,B.z-a.z); } }
      else if (a.zn==='pool') { a._w+=dt*.75; const x=o.x+Math.cos(a._w)*.95*K, z=o.z+Math.sin(a._w)*1.5*K, k=Math.min(1,dt*2), ox=a.x, oz=a.z; a.x+=(x-a.x)*k; a.z+=(z-a.z)*k; a.r=Math.atan2(a.x-ox,a.z-oz); }
      else if (a.zn==='dance') a.r+=dt*2.2;
    }
    else if (a.m==='race') {              /* vueltas a la pista */
      a._w-=a._v*dt/1.9; const tx=TRACK.x+Math.cos(a._w)*TRACK.a, tz=TRACK.z+Math.sin(a._w)*TRACK.b, k=Math.min(1,dt*7), ox=a.x, oz=a.z; a.x+=(tx-a.x)*k; a.z+=(tz-a.z)*k; a.r=Math.atan2(a.x-ox,a.z-oz);
      if (a._t<=0) { a.m='idle'; a._t=rnd(1.5,4); }
    }
    else if (a.m==='toeat') { if (stepTo(a,3.2,dt)) { a.m='eat'; a._t=3.2; a.r=-Math.PI/2; } }
    else if (a.m==='eat') { if (a._t<=0) { if (S.feeder>5) { a.h=Math.min(100,a.h+55); S.feeder=Math.max(0,S.feeder-13); } a.m='idle'; a._t=1; ev(S,'yum',a.x,a.z); } }
    else if (a.m==='home') { if (!a._p) go(a,...rugSpot()); if (stepTo(a,2.6,dt)) { a.m='idle'; a._t=2; } }
    else if (a.m==='escape') {            /* 1: corre a la puerta, 1.5: duda en la vereda, 2: se va por la calle */
      if (a._st===1) { if (stepTo(a,S.easy?1.7:2.2,dt)) { a._st=1.5; a._t=S.easy?6:3.5; a.r=Math.PI; ev(S,'meow',a.x,a.z); } }
      else if (a._st===1.5) { if (a._t<=0) { if (S.easy) { a.m='home'; a._p=null; ev(S,'back',a.x,a.z,a.n); } else { a._st=2; a._p=[[(Math.random()<.5?-14:14)*K,9*K]]; } } }
      else if (stepTo(a,3,dt)) { a._gone=1; ev(S,'lost',0,0,a.n); }
    }
    else if (a.m==='naughty') {
      if (!a.top) { if (stepTo(a,3,dt)) { a.top=1; a._t=2; a._life=26; a.r=0; ev(S,'meow',a.x,a.z); } }
      else { a._life-=dt; if (a._t<=0) { a._t=2.6; if (S.shelf[a.tg]>0) { S.shelf[a.tg]--; ev(S,'knock',a.x,a.z,a.tg); } else a._life=0; } if (a._life<=0) a.m='home'; }
    }
    else if (a.m==='adopt') {
      const c=S.cust.find(c=>c.cat===a.i); if (!c) { a.m='home'; a._p=null; continue; }
      const d=dist(a.x,a.z,c.x,c.z); if (d>.8) { const v=d>3?6.5:2.5; a.x+=(c.x-a.x)/d*v*dt; a.z+=(c.z-a.z)/d*v*dt; a.r=Math.atan2(c.x-a.x,c.z-a.z); a.w=1; } else a.w=0;
    }
    if (a.m!=='naughty') a.top=0; if (a.m!=='play'&&a.m!=='going') a.zn='';
  }
  /* erizos especiales de la ciudad: pasean, huyen al verte y se cansan */
  if (S.phase!=='open') S.wild=[];
  else {
    if ((S._wt-=dt)<=0 && S.t>30) { S._wt=rnd(70,105); if (S.wild.length<(np>2?2:1)) { const s=pick(WSPOT), r=Math.random(), q=r<.56?3:r<.84?4:r<.96?5:6, L=Object.keys(BREED).filter(k=>BREED[k].lvl<=S.lvl+1); const w={i:nid++,b:pick(L),q,x:s[0],z:s[1],r:0,m:'idle',_t:1,_life:85,_st:3.2,_p:null}; S.wild.push(w); ev(S,'wild',w.x,w.z,q); } }
    for (const w of S.wild) {
      let P=null, d=99; for (const id of ids) { const p=S.players[id], e=dist(p.x,p.z,w.x,w.z); if (e<d) { d=e; P=p; } } w._life-=dt; w._t-=dt;
      if (w.m==='tired') { if (w._t<=0) { w.m='idle'; w._st=3.2; w._t=.2; } }
      else if (P && d<4.3 && !P.carry) {
        w.m='flee'; w._st-=dt; let best=-1, a0=w.r; for (let k=0;k<12;k++) { const a=k*Math.PI/6, X=w.x+Math.sin(a)*1.3, Z=w.z+Math.cos(a)*1.3; if (Z<20*K || grid[cell(X,Z)] || !clear(w.x,w.z,X,Z)) continue; const v=dist(P.x,P.z,X,Z)-Math.max(0,dist(X,Z,0,CITY.park.z)-9)*.25+Math.cos(a-w.r)*.35; if (v>best) { best=v; a0=a; } }
        const v=4.5+(w.q-3)*.2; w.r=a0; [w.x,w.z]=collide(w.x+Math.sin(a0)*v*dt,w.z+Math.cos(a0)*v*dt,.2); w._p=null; if (w._st<=0) { w.m='tired'; w._t=1.7; ev(S,'puff',w.x,w.z); }
      } else if (w._p) { w.m='walk'; w._st=Math.min(3.2,w._st+dt*.5); if (stepTo(w,1.1,dt)) { w._p=null; w.m='idle'; w._t=rnd(.8,2.4); } }
      else { w.m='idle'; if (w._t<=0) { const s=pick(WSPOT); go(w,s[0]+rnd(-.8,.8),s[1]+rnd(-.8,.8)); } }
      if (w._life<=0 && d>5) w._gone=1;
    }
    S.wild=S.wild.filter(w=>!w._gone);
  }
  if (S.cats.some(a=>a._gone)) S.cats=S.cats.filter(a=>!a._gone);
  /* intento de escape: poca probabilidad, y casi nula si está bien querido */
  if (open && S.t>20 && (S._esc=(S._esc??45)-dt)<=0) {
    S._esc=rnd(35,50); const L=S.cats.filter(a=>a.q<3&&!a.by&&['idle','walk'].includes(a.m)&&(a._age||0)>40), a=pick(L);
    if (a && S.cats.length>1 && !S.cats.some(a=>a.m==='escape') && Math.random()<.24*(1.25-a.l/100)*(S.up.tree?.5:1)) { a.m='escape'; a._st=1; go(a,DOOR.x,8.3*K); ev(S,'escape',a.x,a.z,a.n); }
  }
  const push=a=>!a.by && inPen(a.x,a.z) && a.m!=='naughty' && a.m!=='escape' && a.m!=='adopt' && !(a.m==='play' && (a.zn==='pool'||a.zn==='moon'));
  for (const a of S.cats) for (const b of S.cats) if (a.i<b.i && push(a) && push(b)) {
    const d=dist(a.x,a.z,b.x,b.z); if (d<.65) { const s=(.65-d)*4*dt, ux=d>.01?(a.x-b.x)/d:1, uz=d>.01?(a.z-b.z)/d:0; [a.x,a.z]=collide(a.x+ux*s,a.z+uz*s,.2); [b.x,b.z]=collide(b.x-ux*s,b.z-uz*s,.2); }
  }
  /* pelota: la patea quien la toca; meterla al arco es gol */
  for (const z in S.zc) S.zc[z]=Math.max(0,S.zc[z]-dt);
  if (S.own.soccer) { const B=S.ball, o=ZONES.soccer; for (const q of [...S.cats.filter(a=>a.m==='play'&&a.zn==='soccer'),...Object.values(S.players)]) { const d=dist(q.x,q.z,B.x,B.z); if (d<.5) { const v=q.mv?6:3.4, a=d>.02?Math.atan2(B.x-q.x,B.z-q.z)+rnd(-.35,.35):rnd(0,6); if (Math.hypot(B.vx,B.vz)<1.5) ev(S,'kick',B.x,B.z); B.vx=Math.sin(a)*v; B.vz=Math.cos(a)*v; } }
    B.x+=B.vx*dt; B.z+=B.vz*dt; const f=Math.exp(-dt*1.3); B.vx*=f; B.vz*=f; const w=o.w/2-.2, h=o.d/2-.3;
    if (Math.abs(B.x-o.x)>w) { B.x=o.x+Math.sign(B.x-o.x)*w; B.vx*=-.8; }
    if (Math.abs(B.z-o.z)>h) { if (Math.abs(B.x-o.x)<.62*K) { ev(S,'goal',B.x,B.z); for (const a of S.cats) if (a.m==='play'&&a.zn==='soccer') a.l=Math.min(100,a.l+10); B.x=o.x; B.z=o.z; B.vx=B.vz=0; } else { B.z=o.z+Math.sign(B.z-o.z)*h; B.vz*=-.8; } } }
  if (open) {
    S._mis-=dt;
    if (S._mis<=0) {
      S._mis=rnd(32,55)*(S.easy?1.3:1)*(S.up.tree?1.7:1)/(1+.12*(np-1));
      const cs=S.cats.filter(a=>a.m==='idle'||a.m==='walk'||a.m==='race'||a.m==='play'), sh=Object.keys(PROD).filter(k=>S.shelf[k]>1);
      if (cs.length && sh.length) { cs.sort((a,b)=>a.l-b.l); const a=cs[0], k=pick(sh); a.m='naughty'; a.tg=k; a.top=0; go(a,PROD[k].x+rnd(-.6,.6),PROD[k].z+.85); ev(S,'naughty',a.x,a.z,a.n); }
    }
  }
  /* aspiradora */
  if (S.up.roomba) {
    const R=S.robot||(S.robot={x:0,z:0,r:0,_p:null}); const m=S.mess[0];
    if (m && R._m!==m.i) { R._m=m.i; go(R,m.x,m.z); }
    if (stepTo(R,1.5,dt)) { if (m && dist(R.x,R.z,m.x,m.z)<.5) { S.mess.shift(); ev(S,'clean',R.x,R.z); R._m=0; } if (!m) go(R,rnd(-7,7)*K,rnd(-4,5.5)*K); }
  }
  /* clientes */
  if (open) {
    S.t-=dt; S._spawn-=dt;
    if (S._spawn<=0 && S.t>12 && S.cust.length<(S.easy?3+2*np:9)) {
      S._spawn=rnd(.75,1.25)*(S.easy?14:14.5)/(1+.05*(S.lvl-1)+.05*Object.keys(S.own).length+.3*(np-1)+(S.rep-3)*.12+(S.up.sign?.3:0));
      spawn(S);
    }
    if (S.t<=0) { S.t=0; for (const c of S.cust) if (c.st!=='out'&&c.st!=='pay') { const r=S.rep; leave(S,c,true); S.st.ok--; c.mood=0; S.rep=r; } if (!S.cust.some(c=>c.st==='pay')) { S.phase='end'; if (!S.easy) { const v=Math.min(Math.floor(S.money),12+8*Object.keys(S.own).length); S.money-=v; S.st.out+=v; S.st.rent=v; } ev(S,'end',0,0); for (const a of S.cats) if (a.m==='naughty'||a.m==='escape') { a.m='home'; a._p=null; } } }
  }
  const line=S.cust.filter(c=>c.st==='pay').sort((a,b)=>a._q-b._q);
  line.forEach((c,i)=>{ if (c.q!==i) { c.q=i; c.at=0; go(c,REG.x+i*.95,REG.z+1.05+(i?.1:0)); } });
  for (const c of [...S.cust]) {
    c._t-=dt;
    if (c.st==='out') { if (stepTo(c,2.7,dt)) S.cust.splice(S.cust.indexOf(c),1); continue; }
    if (c.st==='go') { if (stepTo(c,2.3,dt)) { c.st='look'; c.r=c.want[0]==='cat'?-Math.PI/2:Math.PI; c._t=.9; if (!c._in) c._in=1; } continue; }
    if (c.st==='look') {
      if (c._t>0) continue;
      const w=c.want[0];
      if (w==='cat') {
        if (S.pr.cats===2 && !c._ok && Math.random()<.35) { leave(S,c,false,'Too expensive!'); continue; } c._ok=1;
        const a=S.cats.filter(a=>['idle','walk','sleep','eat','race','play','going'].includes(a.m)&&!a.by&&(a._age||0)>70&&happy(a)>=45).sort((a,b)=>happy(b)-happy(a))[0];
        if (a) { a.m='adopt'; a._p=null; c.cat=a.i; c.want.shift(); c.no=0; ev(S,'heart',a.x,a.z); toPay(S,c); } else { c.no=1; c._w=(c._w||0)+dt; if (!S.easy) c.p-=dt*1.6; else if (c._w>25) { const q=S.rep; leave(S,c,true,'See you later!'); S.st.ok--; c.mood=0; S.rep=q; } }
      } else {
        const f=S.pr[w];
        if (f===2 && !c._ok && Math.random()<.38) { c.want.shift(); if (!c.want.length&&!c.bag.length) leave(S,c,false,'Too expensive!'); else next(S,c); continue; } c._ok=1;
        if (S.shelf[w]>0) { S.shelf[w]--; c.bag.push(w); if (f===0&&S.shelf[w]>0&&Math.random()<.35) { S.shelf[w]--; c.bag.push(w); } c.want.shift(); c.no=0; ev(S,'pop',c.x,c.z); next(S,c); }
        else { c.no=1; if (!S.easy) c.p-=dt*1.6; }
      }
      if (c.p<=0 && c.st==='look') { if (c.bag.length) toPay(S,c), c.p=25, c.no=0; else leave(S,c,false,w==='cat'?'No happy hedgehogs':'Nothing left!'); }
    } else if (c.st==='pay') {
      if (!c.at) { if (stepTo(c,2.3,dt)) { c.at=1; c.r=c.q?-Math.PI/2:Math.PI; } }
      if (!S.easy) c.p-=dt; if (c.p<=0) { for (const k of c.bag) S.shelf[k]=Math.min(SHELF,S.shelf[k]+1); c.bag=[]; leave(S,c,false,'Too slow!'); }
    }
  }
  /* cajero robot */
  if (S.up.auto && !served) { const c=frontCust(S); if (c) { S._auto=(S._auto||0)+dt/(c.cat?4:2); if (S._auto>=1) { S._auto=0; scan(S,c,null); } } }
}
let qn=1;
function toPay(S,c) { c.st='pay'; c._q=qn++; c.q=-1; c.at=0; c.p=Math.max(c.p,35); }
function next(S,c) { c._ok=0; if (!c.want.length) return toPay(S,c); const w=c.want[0]; c.st='go'; w==='cat'?go(c,PEN.x1+.55,rnd(-4.6,-1.4)*K):go(c,PROD[w].x+rnd(-.65,.65),PROD[w].z+rnd(.9,1.1)); }
function spawn(S) {
  const s=(Math.random()<.5?-14:14)*K, c={i:nid++,x:s,z:rnd(8.4,9.4)*K,r:0,st:'go',want:[],bag:[],cat:0,p:60,q:-1,at:0,k:Math.random()*1000|0,no:0,mood:0,say:'',_t:0};
  const ks=Object.keys(PROD).filter(k=>S.lvl>=PROD[k].lvl), busy=S.cust.filter(c=>c.want[0]==='cat').length;
  const ready=S.cats.filter(a=>!a.by&&a.m!=='adopt'&&(a._age||0)>70&&happy(a)>=(S.easy?45:50)).length; if (ready>busy && S.cats.length>2 && Math.random()<.2+.015*Object.keys(S.own).length) c.want=['cat'];
  else { let n=1+(Math.random()<(S.easy?.2:.45))+(!S.easy&&S.lvl>2&&Math.random()<.4); while (n--) c.want.push(pick(ks)); }
  S.cust.push(c); next(S,c); ev(S,'bell',DOOR.x,DOOR.z);
}
