/* ===== Lógica del juego. Solo corre en el anfitrión; todos usan findTarget y los datos ===== */
const PROD = {
  food:   {n:'Food Bags', cost:25,  sell:5,  lvl:1, x:2,   z:-6.2},
  toy:    {n:'Run Wheels', cost:35,  sell:7,  lvl:1, x:4.7, z:-6.2},
  can:    {n:'Water Bottles', cost:50,  sell:10, lvl:2, x:7.4, z:-6.2},
  bed:    {n:'Cozy Beds', cost:85, sell:16, lvl:3, x:3.4, z:-1.6},
  scratch:{n:'Play Houses', cost:130, sell:24, lvl:4, x:6.4, z:-1.6}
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
  astro:   {n:'Astronaut', cost:190, sell:228, lvl:6, z:'moon'},
  chef:    {n:'Chef',      cost:260, sell:310, lvl:8, z:'kitchen'},
  pirate:  {n:'Pirate',    cost:360, sell:420, lvl:10, z:'beach'},
  ranger:  {n:'Ranger',    cost:480, sell:560, lvl:12, z:'garden'},
  melon:   {n:'Watermelon',cost:225, sell:268, lvl:7, z:'pool'},
  pine:    {n:'Pineapple', cost:310, sell:365, lvl:9, z:'beach'},
  coco:    {n:'Coconut',   cost:420, sell:490, lvl:11, z:'dance'},
  kiwi:    {n:'Kiwi',      cost:560, sell:650, lvl:13, z:'soccer'},
  wizard:  {n:'Wizard',    cost:640, sell:740, lvl:14, z:'dance'}
};
const JOBS = Object.keys(BREED);
/* 12 familias de 7 variantes: con las 16 de siempre son 100. Cada familia aparece desde un nivel */
const SETS = [ {n:'Classics',lvl:1,k:JOBS},
  {n:'Animals',lvl:1,z:['garden','track'],v:{bunny:'Bunny',bee:'Honey Bee',ladybug:'Ladybug',panda:'Panda',lion:'Lion',frog:'Frog',cow:'Cow'}},
  {n:'Sweets',lvl:2,z:['garden','art'],v:{cupcake:'Cupcake',donut:'Donut',candy:'Lollipop',choco:'Chocolate',icecream:'Ice Cream',cookie:'Cookie',gummy:'Gummy'}},
  {n:'Fruits',lvl:3,z:['garden','soccer'],v:{strawberry:'Strawberry',banana:'Banana',grape:'Grape',lemon:'Lemon',blueberry:'Blueberry',cherry:'Cherry',avocado:'Avocado'}},
  {n:'Helpers',lvl:4,z:['track','soccer'],v:{doctor:'Doctor',firefighter:'Firefighter',farmer:'Farmer',builder:'Builder',detective:'Detective',pilot:'Pilot',postman:'Mail Carrier'}},
  {n:'Weather',lvl:5,z:['art','garden'],v:{rainy:'Rainy',snowy:'Snowy',stormy:'Stormy',cloudy:'Cloudy',rainbow:'Rainbow',autumn:'Autumn',spring:'Spring'}},
  {n:'Ocean',lvl:6,z:['pool'],v:{octopus:'Octopus',crab:'Crab',shark:'Shark',turtle:'Turtle',starfish:'Starfish',diver:'Diver',whale:'Whale'}},
  {n:'Dinosaurs',lvl:7,z:['track','moon'],v:{trike:'Triceratops',stego:'Stegosaurus',rex:'T-Rex',ptero:'Pterodactyl',anky:'Ankylosaurus',raptor:'Raptor',egg:'Dino Egg'}},
  {n:'Party',lvl:8,z:['dance'],v:{clown:'Clown',party:'Birthday',cowboy:'Cowboy',ninja:'Ninja',magician:'Magician',mariachi:'Mariachi',popstar:'Pop Star'}},
  {n:'Peru',lvl:9,z:['soccer','pool'],v:{rooster:'Cock-of-the-Rock',condor:'Condor',jaguar:'Jaguar',dolphin:'River Dolphin',vicuna:'Vicuna',penguin:'Penguin',alpaca:'Alpaca'}},
  {n:'Fantasy',lvl:10,z:['dance','art'],v:{knight:'Knight',king:'King',fairy:'Fairy',dragon:'Dragon',unicorn:'Unicorn',mermaid:'Mermaid',gnome:'Gnome'}},
  {n:'Space',lvl:11,z:['moon'],v:{saturn:'Saturn',mars:'Mars',neptune:'Neptune',sun:'Sun',moon:'Moon',comet:'Comet',alien:'Alien'}},
  {n:'Mystery',lvl:12,z:['kitchen','beach'],v:{robot:'Robot',crystal:'Crystal',treasure:'Treasure',lava:'Lava',ghost:'Ghost',mummy:'Mummy',pumpkin:'Pumpkin'}} ];
{ const V=[0,46,62,86,120,165,230,310,400,500,610,730,860]; for (const s of SETS.slice(1)) { s.k=Object.keys(s.v); s.k.forEach((k,i)=>{ BREED[k]={n:s.v[k],cost:0,sell:Math.round(V[s.lvl]*(1+i*.012)),lvl:s.lvl,z:s.z[i%s.z.length],set:s.n}; }); } }
const ALL = Object.keys(BREED), POOL = l => ALL.filter(k=>BREED[k].lvl<=l), THEMED = l => ALL.filter(k=>BREED[k].set&&BREED[k].lvl<=l);
/* libro de colección: un carácter por variante. 0 = falta; 1..A = la mejor categoría conseguida. dexb: bebés criados */
const DEX0 = '0'.repeat(ALL.length), has = (S,k) => S.dex[ALL.indexOf(k)]!=='0', dexN = d => d.length-d.split('0').length+1;
const DEXGIFT = {10:3,25:4,50:5,75:6,100:9};
function dexAdd(S,k,q,baby) {
  const i=ALL.indexOf(k); if (i<0) return; if (baby) { if (S.dexb[i]==='0') S.dexb=S.dexb.slice(0,i)+'1'+S.dexb.slice(i+1); return; }
  const o=parseInt(S.dex[i],16), v=q+1; if (v>o) S.dex=S.dex.slice(0,i)+v.toString(16).toUpperCase()+S.dex.slice(i+1); if (o) return;
  const n=dexN(S.dex); ev(S,'dex',0,0,[k,n]); if (DEXGIFT[n]) { addBox(S,'cat:'+fresh(S),1,DEXGIFT[n]); ev(S,'dexgift',0,0,[n,DEXGIFT[n]]); }
}
const fresh = S => { const P=POOL(S.lvl), L=P.filter(k=>!has(S,k)); return pick(L.length?L:P); };
/* cajas sorpresa: una cualquiera, o una que seguro falta en el libro */
const MBOX = { any:{n:'Surprise Box',d:'Any hedgehog from the book',x:.9}, fresh:{n:'New Friend Box',d:'Always one you are missing',x:2.1} };
const missing = S => { const w=S.boxes.map(b=>b.k.slice(4)); return POOL(S.lvl).filter(k=>!has(S,k)&&!w.includes(k)); };
const mCost = (S,k) => { const P=THEMED(S.lvl); return Math.round(P.reduce((a,b)=>a+BREED[b].sell,0)/P.length*MBOX[k].x/5)*5; };
/* diez categorías: cuanto más rara, más pagan. Las tres primeras a veces intentan irse */
const RANK = [
  {n:'Normal',    c:'#aab6ba', x:1,    p:44},  {n:'Nice',      c:'#4fb85c', x:1.25, p:24},  {n:'Rare',   c:'#2f93e0', x:1.6, p:14},
  {n:'Super Rare',c:'#8f5fd6', x:2.1,  p:8},   {n:'Epic',      c:'#ff4f9a', x:2.8,  p:4.6}, {n:'Legendary',c:'#ffb01f', x:3.8, p:2.6},
  {n:'Mythic',    c:'#ff3d3d', x:5,    p:1.4}, {n:'Galactic',  c:'#5b4bff', x:7,    p:.8},  {n:'Divine', c:'#ffe98a', x:10,  p:.4},
  {n:'Special',   c:'#ff6b5e', x:15,   p:.2}
];
const TOP = RANK.length-1;
function rollRank(luck=0) { const w=RANK.map((k,i)=>k.p*(i>1?1+.08*luck:1)); let r=Math.random()*w.reduce((a,b)=>a+b); for (let i=0;i<w.length;i++) if ((r-=w[i])<0) return i; return 0; }
/* tres dificultades: ganancia, desgaste, ganas de escapar, velocidad al escapar, cuánto dudan en la vereda, paciencia y cuentas */
const DIFF = [ {n:'Easy', pay:.9, wear:.6, esc:.7, run:3, wait:5, pat:60, bill:0}, {n:'Normal', pay:1, wear:1, esc:1, run:3.8, wait:2.5, pat:60, bill:1}, {n:'Hard', pay:.88, wear:1.3, esc:1.7, run:4.4, wait:1, pat:44, bill:1.6} ];
const D = S => DIFF[S.diff]||DIFF[1];
/* libros: mejoras permanentes de 10 niveles */
const SKILL = { price:{n:'Better Prices',d:'+4% on every sale'}, charm:{n:'Charm',d:'More customers come'}, luck:{n:'Lucky Eye',d:'More rare hedgehogs'}, hands:{n:'Soft Hands',d:'Hedgehogs stay happy longer'}, calm:{n:'Nice Music',d:'Customers wait longer'} };
const skillCost = (S,k) => Math.round(260*Math.pow(1.62,S.sk[k]||0)/10)*10;
/* cosas de un día que venden las tiendas de la ciudad */
const GOODS = { cake:{n:'Berry Cake',d:'Everyone eats and feels loved',c:40,s:0}, honey:{n:'Honey Treats',d:'Nobody runs away today',c:60,s:0}, puzzle:{n:'Puzzle Balls',d:'Love lasts longer today',c:50,s:1}, whistle:{n:'Shiny Whistle',d:'Calls a special hedgehog now',c:150,s:1}, cocoa:{n:'Hot Cocoa',d:'Everyone runs faster today',c:50,s:2}, tea:{n:'Free Tea',d:'Customers wait longer today',c:70,s:2} };
const goodCost = (S,k) => Math.round(GOODS[k].c*(1+.15*(S.lvl-1))/5)*5;
const mult = S => evPay(S)*D(S).pay*(1+.03*(S.lvl-1))*(1+.04*(S.sk.price||0));
const nCats = S => S.cats.reduce((n,a)=>n+(a.sold||a.bud?0:1),0);
const RESID = ['Grandma Rose','Mr. Finn','Nina','Uncle Teo'];
/* grandes atracciones: la meta del tramo final hasta el día 100 */
const LAND = { statue:{n:'Golden Statue',cost:30000,x:-21.4,z:30.5,w:1.7,d:1.5}, mill:{n:'Windmill',cost:55000,x:-15,z:30.5,w:1.7,d:1.7}, merry:{n:'Carousel',cost:85000,x:15,z:30.5,w:2.5,d:2.3}, balloon:{n:'Hot Air Balloon',cost:125000,x:21.4,z:30.5,w:1.5,d:1.5}, wheel:{n:'Ferris Wheel',cost:180000,x:0,z:38.9,w:3.6,d:1.5} };
const nextLand = S => Object.keys(LAND).find(k=>!S.lm[k]);
const MILE = {10:4,25:5,50:6,75:7,100:9};      /* regalo al terminar esos días: un erizo de esa categoría */
const GOALS = { adopt:{n:'Find homes',ic:'cat',k:.34}, items:{n:'Sell products',ic:'food',k:2.2}, pet:{n:'Give cuddles',ic:'heart',k:.7}, wash:{n:'Give baths',ic:'tub',k:.2}, clean:{n:'Clean up',ic:'clean',k:.3}, play:{n:'Play in a zone',ic:'z:track',k:.3}, invite:{n:'Invite a neighbor',ic:'pc',k:.2}, feed:{n:'Fill the food bowl',ic:'feed',k:.1}, stock:{n:'Fill the shelves',ic:'box',k:1.6}, wild:{n:'Catch a special',ic:'coin',k:0} };
const OLD = {naranja:'runner',gris:'soccer',negro:'painter',blanco:'gardener',siames:'swimmer',calico:'skater',esfinge:'dj',galaxia:'astro',
  cuy:'runner',tortuga:'soccer',pinguino:'painter',llama:'gardener',ajolote:'swimmer',carpincho:'skater',tucan:'dj',dragon:'astro'};
const ZONES = {
  track: {n:'Race Track', cost:150, col:-1, x:-5.6,  z:-3.35, w:5.6, d:4.6, v:"Let's race!"},
  soccer:{n:'Soccer', cost:900, col:0,     x:-11.4, z:-3.6,  w:3.2, d:5.2, v:"Let's play soccer!"},
  pool:  {n:'Pool', cost:4800, col:1,       x:-15,   z:-3.7,  w:3.2, d:4.6, v:"Let's go swimming!"},
  moon:  {n:'Moon Bounce', cost:19000, col:2,x:-18.6, z:-3.7,  w:3.2, d:4.6, v:"Let's bounce!"},
  garden:{n:'Garden', cost:400, col:0,     x:-11.4, z:3.2,   w:3.2, d:4.8, v:"Let's water the plants!"},
  art:   {n:'Art Corner', cost:2200, col:1, x:-15,   z:3.2,   w:3.2, d:4.8, v:"Let's paint!"},
  dance: {n:'Dance Floor', cost:10000, col:2,x:-18.6, z:3.2,   w:3.2, d:4.8, v:"Let's dance!"},
  kitchen:{n:'Kitchen', cost:36000, col:3, x:-22.5, z:-3.7, w:3.2, d:4.6, v:"Let's cook!"},
  beach: {n:'Beach', cost:60000, col:3,  x:-22.5, z:3.2,   w:3.2, d:4.8, v:"Let's dig for treasure!"}
};
/* el parque empieza pequeño: OWN son las zonas compradas; cada compra abre más terreno */
let OWN = {}, WEST = -9, worldKey = null;
const openCols = own => !own.track ? 0 : !(own.soccer||own.garden) ? 1 : !(own.pool||own.art) ? 2 : !(own.moon||own.dance) ? 3 : 4;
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
  cap1:  {n:'More Room', d:'Fits 10 hedgehogs', cost:500, lvl:2},
  shoes: {n:'Fast Shoes', d:'Everyone runs faster', cost:700, lvl:2},
  tub:   {n:'Super Shower', d:'Faster baths', cost:400, lvl:2},
  roomba:{n:'Cleaning Robot', d:'Cleans the floor', cost:1400, lvl:3},
  sign:  {n:'Bright Sign', d:'More customers come', cost:1200, lvl:3},
  tree:  {n:'Giant Tree', d:'Fewer runaways', cost:2200, lvl:4},
  auto:  {n:'Cashier Robot', d:'Takes payments', cost:5200, lvl:4},
  cap2:  {n:'Champion Podium', d:'Fits 14 hedgehogs', cost:7500, lvl:5, req:'cap1'},
  cap3:  {n:'Grand Park', d:'Fits 18 hedgehogs', cost:30000, lvl:10, req:'cap2'}
};
const PRICE = [0.8, 1, 1.3];
const NAMES = 'Pip Biscuit Pickle Ziggy Waffle Noodle Button Clover Peanut Maple Pogo Twig Bingo Sprout Jellybean Mango Cricket Tumble Nugget Fizz Doodle Marble Olive Pepper Toffee Bubbles Hazel Pudding Acorn Poppy'.split(' ');
const PEN = {x0:-8.7, x1:-2.6, z0:-6.6, z1:-0.7};
const TUB = {x:-1, z:-6.1}, FEED = {x:-8.1, z:-3.2}, REG = {x:-3.5, z:3.1}, PC = {x:-8.1, z:3.6}, BOOK = {x:-5.7, z:5.9},
      SIGN = {x:3.9, z:6.6}, DOOR = {x:5.5, z:7}, TRACK = {x:-5.6, z:-3.35, a:2.15, b:1.6};
const BASE = [
  [-6.2, -6.2, 1.8, .7]
];
const ZOBST = {art:[[-15,1.5,3,.4]], dance:[[-18.6,1.32,3.3,.6]], kitchen:[[-22.5,-5.3,2.6,.7]], beach:[[-23.72,1.25,.5,.5]], garden:[[-11.4,2.35,2.5,.6],[-11.4,4.1,2.5,.6]]};
let OBST = BASE;
/* --- ciudad: del otro lado de la calle. Edificios [x,z,ancho,fondo,alto,color,techo,nombre] --- */
const CITY = {x:26, z:55, park:{x:0,z:30,w:20,d:17}, pond:{x:-4.6,z:32.6,a:3,b:2}, fount:{x:0,z:26.6},
  shops:[[-21.2,23.7,6,5.2,3.2,'#f2b8a0','#d9573f','Sunny Bakery'],[-14.3,23.7,6,5.2,3.4,'#a9d6d2','#1f8f8a','Toy Corner'],[14.3,23.7,6,5.2,3.3,'#f5d98b','#8a5a3c','Cozy Cafe'],[21.2,23.7,6,5.2,3.5,'#c9b8e6','#6a55a8','Book Nook']],
  houses:[[-21.6,34.4,5.2,4.6,2.6,'#fbeed8','#c9553d'],[-15,34.4,5.2,4.6,2.9,'#bfe0c4','#4f7f5a'],[15,34.4,5.2,4.6,2.7,'#bcd8ee','#3f6a94'],[21.6,34.4,5.2,4.6,2.9,'#f7cfd8','#a8506e']],
  trees:[[-9,22.6],[-8.6,28.4],[-9,37.4],[-4.4,37.6],[4.6,37.4],[9,37.2],[8.8,28.2],[3.4,33.6],[-2.6,36.2],[-11.6,39.95],[11.6,39.95],[-25,29.6],[25,29.6]]};
const WSPOT = [[-6.5,25],[5.5,30],[1,35],[-7.4,36],[7,34.6],[13,29.4],[-13,29.4]];
const walls = (x,z,w,d,dx) => [[x,z-d/2,w,.3],[x-w/2,z,.3,d],[x+w/2,z,.3,d],[(x-w/2+dx-.9)/2,z+d/2,dx-.9-x+w/2,.3],[(x+w/2+dx+.9)/2,z+d/2,x+w/2-dx-.9,.3]];
const shopDoor = b => b[0]+b[2]*.25;
Object.assign(CITY,{ benches:[[-3,24.4],[3,24.4],[-3,31],[3.4,28],[-18,28.6],[18,28.6]], lamps:[[-8.9,20.9],[8.9,20.9],[-1.9,33.6],[1.9,24],[-24.6,28.9],[24.6,28.9]], cars:[[-19,12],[16,12],[-9,17.2]] });
BASE.push(...CITY.shops.flatMap(b=>[...walls(b[0],b[1],b[2],b[3],shopDoor(b)),[b[0]-.8,b[1]-1,3.12,.84],[b[0],b[1]-b[3]/2+.34,b[2]-1,.4]]),...CITY.houses.flatMap(b=>[...walls(b[0],b[1],b[2],b[3],b[0]),[b[0]-1.8,b[1]-1.1,1.1,1.8],[b[0]+1.75,b[1]-1.4,1.1,.9]]),
  [-17.75,23.7,.95,5.2],[17.75,23.7,.95,5.2],
  ...CITY.shops.map((b,i)=>i===0?[b[0]+2.4,b[1]-2,.6,.6]:i===1?[b[0]-2.45,b[1]+.9,.5,.45]:i===2?[b[0]-2.15,b[1]+1.2,.8,.8]:[b[0]-2.3,b[1]+1.1,.95,.85]),...CITY.houses.map(b=>[b[0]+b[2]/2-.6,b[1]+.6,.4,.75]),
  ...CITY.benches.map(b=>[b[0],b[1],1.5,.55]),...CITY.lamps.map(b=>[b[0],b[1],.2,.2]),...CITY.cars.map(b=>[b[0],b[1],2.3,1.05]),[5.1,35,.2,.8],[7.3,35,.2,.8],[-10.6,9.7,.35,.35],[10.6,9.7,.35,.35],...[[-5.2,.5],[1.1,.5],[8.75,.5],[-8.3,1.2],[12.9,1.2],[-13.4,.5],[16.6,.5],[-17,1.2],[20.6,.5]].map(([x,w])=>[x,9.95,w,.5]),...CITY.trees.map(t=>[t[0],t[1],.7,.7]),[CITY.pond.x,CITY.pond.z,5.2,3.2],[CITY.fount.x,CITY.fount.z,2.3,2.3],[6.4,31.2,2.6,.8]);
const inBox = (b,x,z) => Math.abs(x-b[0])<b[2]/2 && Math.abs(z-b[1])<b[3]/2;
const counterOf = i => { const b=CITY.shops[i]; return {x:b[0]-.8*K,z:b[1]-.1*K}; }, homeOf = i => { const b=CITY.houses[i]; return {x:b[0],z:b[1]-.65*K}; };
const outside = z => z > 7*K+.2;
const SLOTS = [[7.1,1.6],[8.3,1.6],[7.1,2.8],[8.3,2.8],[7.1,4],[8.3,4]];
let K = 1;
function shrinkWorld(k) { if (K!==1) return; K=k; for (const o of [FEED,SIGN,DOOR]) { o.x*=k; o.z*=k; } for (const o of Object.values(ZONES)) for (const q of ['x','z','w','d']) o[q]*=k;
  for (const L of [CITY.shops,CITY.houses]) for (const b of L) for (let i=0;i<4;i++) b[i]*=k; for (const L of [CITY.trees,WSPOT,CITY.benches,CITY.lamps,CITY.cars]) for (const t of L) { t[0]*=k; t[1]*=k; } for (const o of [CITY.park,CITY.pond,CITY.fount]) for (const q in o) o[q]*=k; CITY.x*=k; CITY.z*=k;
  for (const o of Object.values(LAND)) for (const q of ['x','z','w','d']) o[q]*=k;
  for (const q in PEN) PEN[q]*=k; for (const q in TRACK) TRACK[q]*=k; for (const L of [BASE,SLOTS,...Object.values(ZOBST)]) for (const a of L) a.forEach((v,i)=>a[i]=v*k); worldKey=null; }
const DAYLEN = 180;
const dist = (ax,az,bx,bz) => Math.hypot(ax-bx, az-bz);
const clamp = (v,a,b) => v < a ? a : v > b ? b : v;
const rnd = (a,b) => a + Math.random()*(b-a);
const pick = a => a[Math.random()*a.length|0];
const inPen = (x,z) => x > WEST && x < PEN.x1 && z > PEN.z0 && (z < PEN.z1 || (x < -9.5*K && z < 6.6*K));
const need = l => Math.round(120 * Math.pow(l, 1.7));
const happy = c => (c.h + c.c + c.l) / 3;
const catCap = S => S.up.cap3 ? 18 : S.up.cap2 ? 14 : S.up.cap1 ? 10 : 6;
const speedOf = S => (S.up.shoes ? 5.6 : 4.7)*(S.fx.cocoa ? 1.15 : 1);
/* camina en pasos cortos: ni el turbo atraviesa paredes */
function walkTo(x, z, dx, dz, r) { const n=Math.max(1,Math.ceil(Math.hypot(dx,dz)/.1)); for (let i=0;i<n;i++) { const [X,Z]=collide(x+dx/n,z+dz/n,r); if (dist(x,z,X,Z)>.22&&!blocked(x,z,r)) break; x=X; z=Z; } return [x,z]; }

function collide(x, z, r) {
  for (let n=0;n<3;n++) { let hit=false;
    for (const [ox,oz,w,d] of OBST) {
      const hx = w/2 + r, hz = d/2 + r, dx = x-ox, dz = z-oz;
      if (Math.abs(dx) < hx-1e-6 && Math.abs(dz) < hz-1e-6) {
        hit=true; if (hx-Math.abs(dx) < hz-Math.abs(dz)) x = ox + Math.sign(dx||1)*hx; else z = oz + Math.sign(dz||1)*hz;
      }
    }
    if (z < 7*K) { x = clamp(x, WEST+r, 9*K-r); z = Math.max(z, -7*K+r); } else { x = clamp(x, -CITY.x+r, CITY.x-r); z = Math.min(z, CITY.z-r); }
    if (!hit) return [x, z];
  }
  /* quedó apretado entre dos cosas: busca el sitio libre más cercano */
  if (blocked(x,z,r)) for (let d=.12;d<4;d+=.12) for (let i=0;i<16;i++) { const X=x+Math.cos(i*.3927)*d, Z=z+Math.sin(i*.3927)*d; if (!blocked(X,Z,r)) return [X,Z]; }
  return [x, z];
}
/* cosas chicas que solo frenan al jugador (los erizos juegan entre ellas): carteles, arcos, baldes, platos... */

function bump(S,x,z,r,s) {
  const L=[], add=(a,b,w,d)=>L.push([a,b,w*K,d*K]), sale=forSale(S.own);
  for (const k of sale) { const o=ZONES[k]; add(o.x,o.z-(k==='track'?1.1:.4)*K,1.5,.16); }
  for (const k in LAND) if (!(S.lm&&S.lm[k])) add(LAND[k].x,LAND[k].z,1.5,.16);
  const Z=(k,...q)=>{ if (S.own[k]) for (const [a,b,w,d] of q) add(ZONES[k].x+a*K,ZONES[k].z+b*K,w,d); };
  Z('soccer',[0,-2.3,1.5,.2],[0,2.3,1.5,.2]); Z('art',[0,1.95,2.3,.25]); Z('kitchen',[-1.1,1.55,.5,.5],[0,1.55,.5,.5],[1.1,1.55,.5,.5]); Z('beach',[-.8,1.5,.12,.12],[-.1,1.72,.55,.42],[-.35,-1.6,.6,.35]); Z('moon',[1.15,-1.85,.5,.5]);
  for (const [ox,oz,w,d] of L) { const hx=w/2+r, hz=d/2+r, dx=x-ox, dz=z-oz; if (Math.abs(dx)>=hx||Math.abs(dz)>=hz) continue; let X=x, Q=z; if (hx-Math.abs(dx)<hz-Math.abs(dz)) { X=ox+Math.sign(dx||1)*hx; Q+=Math.sign(dz||1)*s*.8; } else { Q=oz+Math.sign(dz||1)*hz; X+=Math.sign(dx||1)*s*.8; } if (!blocked(X,Q,r-.02)) { x=X; z=Q; } }
  return [x,z];
}
function blocked(x, z, r) {
  if (z < 7*K ? x < WEST+r-1e-6 || x > 9*K-r+1e-6 || z < -7*K+r-1e-6 : Math.abs(x) > CITY.x-r+1e-6 || z > CITY.z-r+1e-6) return true;
  for (const [ox,oz,w,d] of OBST) if (Math.abs(x-ox) < w/2+r-1e-5 && Math.abs(z-oz) < d/2+r-1e-5) return true; return false;
}

/* --- rutas en cuadrícula --- */
const GW=88, GH=108, GX=-22, GZ=-7.5, CS=.5;
const grid = new Uint8Array(GW*GH);
/* cada obstáculo marca solo sus casillas: mover un mueble no frena el juego */
function buildGrid() {
  for (let j=0;j<GH;j++) { const z=GZ+(j+.5)*CS, out=z<-6.8*K||z>CITY.z-.2; for (let i=0;i<GW;i++) { const x=GX+(i+.5)*CS; grid[j*GW+i]=out||Math.abs(x)>CITY.x-.2&&z>7*K||z<7*K+.3&&(x<WEST+.2||x>9*K-.2)?1:0; } }
  for (const [ox,oz,w,d] of OBST) { const a=w/2+.28, b=d/2+.28, i0=Math.max(0,Math.floor((ox-a-GX)/CS-.5)), i1=Math.min(GW-1,Math.ceil((ox+a-GX)/CS-.5)), j0=Math.max(0,Math.floor((oz-b-GZ)/CS-.5)), j1=Math.min(GH-1,Math.ceil((oz+b-GZ)/CS-.5));
    for (let j=j0;j<=j1;j++) if (Math.abs(GZ+(j+.5)*CS-oz)<b) for (let i=i0;i<=i1;i++) if (Math.abs(GX+(i+.5)*CS-ox)<a) grid[j*GW+i]=1; }
}
function syncWorld(S) {
  const k=K+Object.keys(S.own).sort().join()+'|'+Object.keys(S.lm||{})+JSON.stringify([S.lay,S.homes&&Object.keys(S.homes),S.deco&&S.deco.map(e=>DECO[e.k].f?0:[e.x,e.z,e.r,e.at,e.k])]); if (k===worldKey) return; worldKey=k;
  for (const k in FIXT) { const q=S.lay&&S.lay[k]||[FIXT[k].x,FIXT[k].z], o=fixO(k); o.x=q[0]*K; o.z=q[1]*K; }
  const more=[]; for (const k in FIXT) { const o=fixO(k), f=FIXT[k]; more.push([o.x,o.z,(f.w-.1)*K,(f.d-.05)*K]); } for (const e of S.deco||[]) if (e.at&&!DECO[e.k].f) { const [w,d]=dims(DECO[e.k],e.r); more.push([e.x*K,e.z*K,(w-.08)*K,(d-.08)*K]); }
  for (const k in HOME) { const o=HOME[k]; for (const b of walls(o.x,o.z,o.w,o.d,o.x)) more.push(b.map(v=>v*K)); if (S.homes&&S.homes[k]) { const b=bowlOf(k); more.push([b.x,b.z,.75,.4]); } else more.push([o.x*K,(o.z+o.d/2)*K,1.9*K,.3*K],[(o.x+1.95)*K,(o.z+o.d/2+.9)*K,1.9*K,.16*K]); if (k==='castle') for (const s of [-1,1]) more.push([(o.x+s*o.w/2)*K,(o.z+o.d/2-.2)*K,1.9*K,1.9*K]); }
  OWN=S.own; WEST=[-9,-13.1,-16.7,-20.7,-24.6][openCols(OWN)]*K; OBST=[...BASE,...more,[(4.6*K-CITY.x)/2,7*K,4.6*K+CITY.x,.3],[(6.4*K+CITY.x)/2,7*K,CITY.x-6.4*K,.3]]; for (const k in S.lm||{}) { const o=LAND[k]; OBST.push([o.x,o.z,o.w,o.d]); } for (const z in OWN) OBST.push(...(ZOBST[z]||[])); buildGrid();
}
const rugSpot = () => [rnd(-8.2,-3.2)*K, rnd(-5.1,-1.2)*K];
const favOf = a => BREED[a.b].z, loveCap = (S,a) => S.own[favOf(a)] ? 100 : 70;   /* sin su zona favorita no llega a ser del todo feliz */
const cell = (x,z) => clamp(Math.floor((z-GZ)/CS),0,GH-1)*GW + clamp(Math.floor((x-GX)/CS),0,GW-1);
/* ¿el tramo recto pasa sin rozar nada? cuenta exacta contra cada obstáculo; si un extremo ya está pegado a uno, solo cuenta el cuerpo del obstáculo */
function clear(ax,az,bx,bz) {
  const vx=bx-ax, vz=bz-az, x0=Math.min(ax,bx)-.3, x1=Math.max(ax,bx)+.3, z0=Math.min(az,bz)-.3, z1=Math.max(az,bz)+.3;
  for (const [ox,oz,w,d] of OBST) {
    let hx=w/2+.29, hz=d/2+.29; if (ox+w/2<x0||ox-w/2>x1||oz+d/2<z0||oz-d/2>z1) continue;
    if (Math.abs(ax-ox)<hx&&Math.abs(az-oz)<hz || Math.abs(bx-ox)<hx&&Math.abs(bz-oz)<hz) { hx=w/2-.02; hz=d/2-.02; }
    let t0=0, t1=1;
    for (const [a,v,h] of [[ax-ox,vx,hx],[az-oz,vz,hz]]) { if (Math.abs(v)<1e-9) { if (Math.abs(a)>=h) t1=-1; continue; } const p=(-h-a)/v, q=(h-a)/v; t0=Math.max(t0,Math.min(p,q)); t1=Math.min(t1,Math.max(p,q)); }
    if (t0<t1) return false;
  }
  return true;
}
/* casilla libre desde la que se llega en línea recta a un punto pegado a algo */
function nearCell(x,z) {
  const c=cell(x,z); if (!grid[c]) return c; const ci=c%GW, cj=c/GW|0; let best=c, bd=9;
  for (let j=Math.max(0,cj-2);j<=Math.min(GH-1,cj+2);j++) for (let i=Math.max(0,ci-2);i<=Math.min(GW-1,ci+2);i++) { const n=j*GW+i; if (grid[n]) continue; const X=GX+(i+.5)*CS, Z=GZ+(j+.5)*CS, d=dist(x,z,X,Z); if (d<bd&&clear(x,z,X,Z)) { bd=d; best=n; } }
  return best;
}
function route(ax,az,bx,bz,near) {
  if (clear(ax,az,bx,bz)) return [[bx,bz]];
  const s=nearCell(ax,az), g=nearCell(bx,bz), prev=new Int32Array(GW*GH).fill(-1), q=[g]; prev[g]=g;
  for (let h=0;h<q.length && prev[s]<0;h++) {
    const c=q[h], ci=c%GW, cj=c/GW|0;
    for (const [di,dj] of [[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]]) {
      const i=ci+di, j=cj+dj; if (i<0||j<0||i>=GW||j>=GH) continue;
      const n=j*GW+i; if (prev[n]>=0 || (grid[n]&&n!==s)) continue;
      if (di&&dj&&(grid[cj*GW+i]||grid[j*GW+ci])) continue;
      prev[n]=c; q.push(n);
    }
  }
  if (prev[s]<0) { if (!near) return [[bx,bz]];
    /* tocó un sitio encerrado: camina hasta lo más cerca que se pueda */
    const seen=new Uint8Array(GW*GH), Q=[s]; seen[s]=1; let best=s, bd=1e9;
    for (let h=0;h<Q.length;h++) { const c=Q[h], ci=c%GW, cj=c/GW|0, d=dist(GX+(ci+.5)*CS,GZ+(cj+.5)*CS,bx,bz); if (d<bd) { bd=d; best=c; } for (const [i,j] of [[ci+1,cj],[ci-1,cj],[ci,cj+1],[ci,cj-1]]) { const n=j*GW+i; if (i<0||j<0||i>=GW||j>=GH||seen[n]||grid[n]) continue; seen[n]=1; Q.push(n); } }
    return route(ax,az,GX+(best%GW+.5)*CS,GZ+((best/GW|0)+.5)*CS); }
  const pts=[[GX+(s%GW+.5)*CS, GZ+((s/GW|0)+.5)*CS]]; let c=s;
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
const LOCAL = {pc:1, store:1, ask:1, book:1, home:1};          /* abren una ventana solo en tu pantalla */
const locked = (S,p,i) => { for (const k in S.players) { const o=S.players[k]; if (o.id!==p.id && o.act && o.ai===i) return true; } return false; };   /* otro jugador ya está con eso */
const fits = (q,a) => !!q && !a.bud && !a.bb && q.b===a.b && a.q>=q.q, wants = (S,a) => S.req.findIndex(q => fits(q,a));   /* si dos vecinos quieren el mismo, vale en las dos casas */
function queueAt(i) { const n=Math.max(1,Math.floor((8.3*K-REG.x)/.95)+1), row=i/n|0, c=row%2?n-1-i%n:i%n, x=REG.x+c*.95, z=REG.z+1.05+(i?.1:0)+row*.8; return i?collide(x,Math.min(z,6.4*K),.3):[x,z]; }
function frontCust(S) { return S.cust.find(c => c.st==='pay' && c.q===0 && c.at); }
const wildPrice = a => Math.round(BREED[a.b].sell*RANK[a.q].x*1.1);
const salePrice = (S,a) => Math.round(wildPrice(a)*mult(S));
/* only: la acción que ya empezó. Se mantiene aunque te muevas un poco o aparezca otra cosa más cerca */
function findTarget(S, p, only) {
  const c = p.carry, M = only ? 1.7 : 1;
  if (c && c.t==='box') {
    const b = S.boxes.find(b => b.i===c.i); if (!b) return null;
    if (b.k.startsWith('cat:')) return inPen(p.x,p.z) ? {k:'release',id:b.i,l:'Open',ic:b.my?'mystery':b.k,d:1.1} : null;
    const o=PROD[b.k]; return dist(p.x,p.z,o.x,o.z) < 1.9*M && S.shelf[b.k] < SHELF ? {k:'stock',id:b.k,l:'Stock',ic:b.k,d:.26} : null;
  }
  if (c) {
    const a=S.cats.find(a=>a.i===c.i); if (!a) return null;
    for (let w=0;w<4;w++) if (fits(S.req[w],a)) { const h=homeOf(w); if (dist(p.x,p.z,h.x,h.z)<1.7*M && (!only||only.k==='give'&&only.id===w)) return {k:'give',id:w,l:'Give $'+S.req[w].pay,ic:'coin',d:.9}; }
    { const h=homeAt(p.x,p.z); if (h&&S.homes[h]) return !a.bb&&!a.bud&&S.homes[h].hogs.length<HOME[h].cap?{k:'movein',id:h,l:'Move in',ic:'heart',d:.5}:null; }
    if (a.c<95 && dist(p.x,p.z,TUB.x,TUB.z)<2.1*M) return {k:'wash',id:c.i,l:'Wash',ic:'tub',d:S.up.tub?2:3.6};
    return a.nw && inPen(p.x,p.z) ? {k:'settle',id:a.i,l:'Let go',ic:'cat:'+a.b,d:.3} : null;
  }
  const hm=homeAt(p.x,p.z);
  let best=null, bd=9;
  const tryIt = (x,z,lim,w,t) => { const d=dist(p.x,p.z,x,z); if (only) { if (t.k===only.k && t.id===only.id && d<lim*M) best=t; } else if (d<lim && d*w<bd && !locked(S,p,t.id)) { bd=d*w; best=t; } };
  for (const w of S.wild||[]) tryIt(w.x,w.z,w.m==='tired'?1.7:1.05,.2,{k:'snatch',id:w.i,l:'Catch',ic:'cat:'+w.b,d:.05});
  if (S.phase==='prep') tryIt(SIGN.x,SIGN.z,1.9,.6,{k:'open',id:0,l:'Open',ic:'open',d:.3});
  for (let i=0;i<4;i++) { const q=counterOf(i), h=homeOf(i); tryIt(q.x,q.z,1.5,.5,{k:'store',id:'s'+i,l:'Shop',ic:'coin',d:0}); tryIt(h.x,h.z,1.6,.5,{k:'ask',id:'h'+i,l:'Talk',ic:'heart',d:0}); }
  for (const k in HOME) { if (S.homes[k]) { const b=bowlOf(k); if (hm===k&&(S.homes[k].bowl<85||only)) tryIt(b.x,b.z,1.5,.4,{k:'hfeed',id:k,l:'Feed $'+hfeedCost(S,k),ic:'feed',d:2}); } else { const d=doorOf(k); tryIt(d.x,d.z,1.6,.4,{k:'home',id:k,l:'Buy',ic:'h:'+k,d:0}); } }
  if (hm&&S.homes[hm]) for (const a of S.homes[hm].hogs) tryIt(a.x,a.z,1.5,1.1,{k:'pet',id:a.i,l:'Cuddle',ic:'heart',d:1.5});
  const f = frontCust(S);
  if ((p.z<REG.z||only) && f) tryIt(REG.x,REG.z-1,2,.2,{k:'serve',id:f.i,l:'Checkout',ic:'coin',d:f.cat?1.6:.85});
  tryIt(BOOK.x,BOOK.z,1.35,.6,{k:'book',id:'book',l:'Book',ic:'book',d:0});
  tryIt(PC.x+1.05,PC.z,1.4,.8,{k:'pc',id:0,l:'Shop',ic:'pc',d:0});
  if (S.feeder<75||only) tryIt(FEED.x+.4,FEED.z,1.5,.6,{k:'feed',id:0,l:'Feed',ic:'feed',d:2.2});
  for (const b of S.boxes) if (!b.by && b.y<=0) tryIt(b.x,b.z,1.6,.6,{k:'pick',id:b.i,l:'Pick up',ic:b.my?'mystery':b.k.startsWith('cat:')?b.k:'box',d:.05});
  for (const m of S.mess) tryIt(m.x,m.z,1.4,.6,{k:'clean',id:m.i,l:'Clean',ic:'clean',d:1.7});
  for (const a of S.cats) if (!a.by && a.m!=='adopt' && a.m!=='fly' && a.m!=='bath') {
    if (only) { if (only.id===a.i) tryIt(a.x,a.z,1.6,1,only); }
    else if (a.m==='naughty'||a.m==='escape') tryIt(a.x,a.z,1.7,.3,{k:'catch',id:a.i,l:'Catch',ic:'cat:'+a.b,d:.08});
    else if (a.c<45) tryIt(a.x,a.z,1.6,.7,{k:'lift',id:a.i,l:'Bath time',ic:'tub',d:.08});
    else tryIt(a.x,a.z,a.bud?1.05:1.6,a.bud?2.6:a.l>85?1.8:1.1,{k:'pet',id:a.i,l:'Cuddle',ic:'heart',d:1.5});
  }
  for (const z of forSale(S.own)) if (S.money>=ZONES[z].cost) tryIt(ZONES[z].x,ZONES[z].z+.4,1.7,.3,{k:'build',id:z,l:'Build',ic:'z:'+z,d:2.6});
  /* jugar con los erizos en la zona donde estás */
  if (only ? only.k==='play' : !best || best.k==='pet') { const z=zoneAt(p.x,p.z); if (z && !(S.zc[z]>0) && S.cats.some(a=>!a.by && zoneAt(a.x,a.z)===z)) best={k:'play',id:z,l:'Play',ic:'z:'+z,d:.35}; }
  return best;
}
function nearCat(S,p) { let b=null, bd=1.6; for (const a of allCats(S)) if (!a.by && a.m!=='adopt' && a.m!=='fly' && a.m!=='shake' && a.m!=='bath' && !locked(S,p,a.i)) { const d=dist(p.x,p.z,a.x,a.z)*(a.bud?1.6:1); if (a.bud&&a.bud!==p.id) continue; if (d<bd) { bd=d; b=a; } } return b; }
/* --- qué conviene hacer ahora: guía la flecha, el texto y la voz --- */
function objective(S, p, id) {
  const near = L => L.sort((a,b)=>dist(p.x,p.z,a.x,a.z)-dist(p.x,p.z,b.x,b.z))[0], O=(k,x,z,l,ic,id)=>({k,x,z,l,ic,id});
  const c=p.carry;
  if (c && c.t==='cat' && homeAt(p.x,p.z) && S.homes[homeAt(p.x,p.z)]) return null;
  if (c && c.t==='cat' && S.cats.some(a=>a.i===c.i&&a.nw)) return O('home',-3.6*K,-2.4*K,'Take '+S.cats.find(a=>a.i===c.i).n+' to the shop!','heart');
  if (c && c.t==='cat') { const a=S.cats.find(a=>a.i===c.i); if (!a) return null; const w=wants(S,a); if (w>=0) { const h=homeOf(w); return O('give',h.x,h.z+.9,RESID[w]+' wants this hedgehog!','coin'); } return a.c<70 ? O('tub',TUB.x,TUB.z+1.2,'Bath time! Go to the tub.','tub') : null; }
  if (c) { const b=S.boxes.find(b=>b.i===c.i); if (!b) return null; if (b.k.startsWith('cat:')) return O('pen',-3.6*K,-2.4*K,'Bring your new friend to the play area.',b.my?'mystery':b.k); return S.shelf[b.k]>=SHELF ? O('full',SLOTS[4][0],SLOTS[4][1],'That shelf is full. Drop the box.','box') : O('sh'+b.k,PROD[b.k].x,PROD[b.k].z+1.1,'Take the box to '+PROD[b.k].n+'.',b.k); }
  const near0=(S.wild||[]).slice().sort((a,b)=>dist(p.x,p.z,a.x,a.z)-dist(p.x,p.z,b.x,b.z))[0]; if (outside(p.z) && near0 && !S.cats.some(a=>a.m==='escape')) return O('wild',near0.x,near0.z,'Catch the special hedgehog!','cat:'+near0.b,near0.i);
  const free=S.boxes.filter(b=>!b.by && b.y<=0 && (b.k.startsWith('cat:')||S.shelf[b.k]<SHELF)), others=Object.keys(S.players).filter(i=>+i!==+id).map(i=>S.players[i]);
  const mine=(x,z)=>!others.some(o=>dist(o.x,o.z,x,z)<2);
  const box=()=>{ const b=near(free.filter(b=>mine(b.x,b.z))); return b && O('box',b.x,b.z,b.bb?'A baby hedgehog! Pick it up carefully.':b.k.startsWith('cat:')?'A new friend is here! Pick it up.':'Pick up the box.',b.my?'mystery':b.k.startsWith('cat:')?b.k:'box'); };
  const build=()=>{ const z=forSale(S.own).filter(z=>S.money>=ZONES[z].cost+(S.easy?0:80)&&mine(ZONES[z].x,ZONES[z].z)).sort((a,b)=>ZONES[a].cost-ZONES[b].cost)[0]; return z && O('build'+z,ZONES[z].x,ZONES[z].z+.7,'You can build the '+ZONES[z].n+'!','z:'+z); };
  if (S.phase==='prep') return box() || build() || O('open',SIGN.x,SIGN.z-.5,'Open the shop!','open');
  if (S.phase!=='open') return null;
  const x=S.cats.find(a=>a.m==='escape' && mine(a.x,a.z)); if (x) return O('escape',x.x,x.z,x.n+' is running away! Catch it!','cat:'+x.b,x.i);
  const n=S.cats.find(a=>a.m==='naughty' && mine(a.x,a.z)); if (n) return O('catch',n.x,n.z+.6,n.n+' is being naughty! Catch it!','cat:'+n.b,n.i);
  if (frontCust(S) && mine(REG.x,REG.z-1) && !(S.up.auto && S.cust.filter(c=>c.st==='pay').length<3)) return O('serve',REG.x,REG.z-1.05,'Help the customer at the counter!','coin');
  const b=box(); if (b) return b;
  const bz=build(); if (bz) return bz;
  if (S.feeder<30 && mine(FEED.x,FEED.z)) return O('feed',FEED.x+.8,FEED.z,'They are hungry. Fill the food bowl!','feed');
  const d=near(S.cats.filter(a=>!a.by && a.m!=='adopt' && a.c<40 && mine(a.x,a.z))); if (d) return O('dirty',d.x,d.z,d.n+' needs a bath.','tub',d.i);
  const by=near(S.cats.filter(a=>a.bb&&!a.by&&a.l<70&&a.c>=45&&mine(a.x,a.z))); if (by) return O('pet',by.x,by.z,'Baby '+by.n+' needs a cuddle!','heart',by.i);
  const m=near(S.mess.filter(m=>mine(m.x,m.z))); if (m && !S.up.roomba) return O('clean',m.x,m.z,'Clean the floor!','clean');
  if (!S.easy) { const l=Object.keys(PROD).find(k=>S.lvl>=PROD[k].lvl && S.shelf[k]<3 && S.money>=PROD[k].cost && !S.boxes.some(b=>b.k===k)); if (l) return O('buy',PC.x+1.05,PC.z,'Buy more '+PROD[l].n+'.','pc'); if (nCats(S)<3 && S.money>=45 && !S.boxes.some(b=>b.k.startsWith('cat:'))) return O('buy',PC.x+1.05,PC.z,'Buy more hedgehogs.','pc'); }
  if (frontCust(S)) return O('serve',REG.x,REG.z-1.05,'Help the customer at the counter!','coin');
  for (const k in S.homes) if (S.homes[k].bowl<8 && S.homes[k].hogs.some(a=>a.h<45)) { const b=bowlOf(k), q=homeAt(p.x,p.z)===k?b:doorOf(k); if (mine(b.x,b.z)) return O('hfeed'+k,q.x,q.z,'Your hedgehogs at home are hungry!','feed'); }
  const w=near((S.wild||[]).filter(w=>mine(w.x,w.z)&&!S.cust.some(c=>c.st==='pay'))); if (w) return O('wild',w.x,w.z,'A special hedgehog is outside! Catch it!','cat:'+w.b,w.i);
  const zs=near(Object.keys(S.own).filter(z=>!(S.zc[z]>0) && S.cats.some(a=>!a.by && (a.m==='play' && a.zn===z || a.m==='race' && z==='track'))).map(z=>({x:ZONES[z].x+(z==='track'?1:0),z:ZONES[z].z+(z==='track'?0:.1),id:z})));
  if (zs) return O('z'+zs.id,zs.x,zs.z,ZONES[zs.id].v,'z:'+zs.id);
  const s=near(S.cats.filter(a=>!a.by && a.m!=='adopt' && a.l<70)); return s ? O('pet',s.x,s.z,'Give '+s.n+' a cuddle.','heart') : null;
}

/* --- partida --- */
let nid = 1;
function newGame(save, diff=1) {
  const S = {phase:'prep', diff, easy:diff===0?1:0, sk:{price:0,charm:0,luck:0,hands:0,calm:0}, fx:{}, inv:[], lm:{}, dex:DEX0, dexb:DEX0, req:[null,null,null,null], goals:[], lay:{}, deco:[], homes:{}, day:1, t:DAYLEN, money:60, xp:0, lvl:1, rep:3, feeder:80,
    shelf:{food:8,toy:6,can:0,bed:0,scratch:0}, pr:{food:1,toy:1,can:1,bed:1,scratch:1,cats:1},
    cats:[], cust:[], boxes:[], mess:[], up:{}, players:{}, st:null, robot:null, wild:[], evt:null, drops:[], clo:{}, _evt:rnd(45,80), _wt:rnd(25,45), own:{}, zc:{}, ball:{x:ZONES.soccer.x,z:ZONES.soccer.z,vx:0,vz:0}, _spawn:3, _mis:35, _ev:[], _seen:{}};
  S.st = freshStats();
  if (save) {
    loadDeco(S,save);
    for (const k of ['day','money','xp','lvl','rep','feeder','shelf','pr','up']) if (save[k]!==undefined) S[k]=save[k];
    for (const k in S.sk) if (save.sk&&num(save.sk[k])) S.sk[k]=clamp(save.sk[k]|0,0,10);
    for (const k of ['dex','dexb']) if (typeof save[k]==='string'&&/^[0-9A]+$/.test(save[k])) S[k]=(save[k]+DEX0).slice(0,ALL.length);
    for (const k in save.lm||{}) if (LAND[k]) S.lm[k]=1;
    if (Array.isArray(save.req)) S.req=[0,1,2,3].map(i=>{ const q=save.req[i]; return q&&BREED[q.b]&&num(q.q)&&num(q.pay)?{b:q.b,q:clamp(q.q|0,0,3),pay:q.pay,d:q.d|0}:null; });
    for (const z in save.own||{}) if (ZONES[z]) S.own[z]=1;
    for (const c of save.cats||[]) { const a=addCat(S, OLD[c.b]||c.b, ...rugSpot(), save.ver?c:{...c,q:c.q===6?TOP:c.q}); if (a) cloLoad(a,c); }
    for (const k of Array.isArray(save.clo)?save.clo:[]) if (typeof k==='string'&&Object.hasOwn(CLO,k)) S.clo[k]=1;
    for (const b of save.boxes||[]) { const k=b.k.startsWith('cat:')&&OLD[b.k.slice(4)]?'cat:'+OLD[b.k.slice(4)]:b.k; if (PROD[k]||BREED[k.slice(4)]) addBox(S, k, b.n, num(b.q)?clamp(b.q|0,0,TOP):undefined); if (b.bb&&k.startsWith('cat:')) S.boxes.at(-1).bb=1; if (b.my) S.boxes.at(-1).my=1; }
  } else {
    ['runner','soccer','painter'].forEach((b,i)=>{ addCat(S,b,...rugSpot()).q=i===2?1:0; });
    addBox(S,'food',BOXN);
  }
  for (const c of S.cats) dexAdd(S,c.b,c.bb?0:c.q,!!c.bb); if (!save||save.dex===undefined) S._ev=S._ev.filter(e=>e[0]!=='dex');
  if (!save||save.deco===undefined) S.deco=DECO0();
  syncWorld(S);
  if (save&&Array.isArray(save.goals)&&save.goals.length===3&&save.goals.every(g=>g&&Object.hasOwn(GOALS,g.k)&&num(g.n)&&num(g.h)&&num(g.r)&&g.r<=goalPay(S)*2)) S.goals=save.goals.map(g=>({k:g.k,n:g.n,h:g.h,r:g.r,ok:g.ok?1:0})); else if (save) newGoals(S); else newDay(S);
  return S;
}
function saveOf(S) {
  const o={ver:2,diff:S.diff,dex:S.dex,dexb:S.dexb,goals:S.goals,...saveDeco(S),lm:S.lm,sk:S.sk,req:S.req}; for (const k of ['day','money','xp','lvl','rep','feeder','shelf','pr','up','own']) o[k]=S[k];
  o.cats=S.cats.filter(c=>!c.sold).map(c=>({n:c.n,b:c.b,h:c.h|0,c:c.c|0,l:c.l|0,q:c.q,w:c.w,bb:c.bb?Math.max(1,c.bb|0):undefined,...cloOf(c)})); o.clo=Object.keys(S.clo); o.boxes=S.boxes.map(b=>({k:b.k,n:b.n,q:b.q,bb:b.bb,my:b.my}));
  return o;
}
/* cada mañana: meta del día y pedidos de los vecinos */
/* tres misiones por día, distintas entre sí. Cada una paga y completar las tres paga un extra */
const goalPay = S => Math.round((12+6*S.lvl)/5)*5;
function newGoals(S) {
  const was=(S.goals||[]).map(g=>g.k), L=Object.keys(GOALS).filter(k=>(k!=='play'||Object.keys(S.own).length)&&(k!=='invite'&&k!=='wild'||S.day>2)).sort(()=>Math.random()-.5).sort((a,b)=>was.includes(a)-was.includes(b)).slice(0,3);
  S.goals=L.map(k=>({k,h:0,ok:0,r:Math.round(goalPay(S)*(k==='wild'?1.6:1)/5)*5,n:k==='wild'||k==='invite'?1:k==='feed'?2:k==='items'?Math.min(22,6+S.lvl*2):k==='stock'?Math.min(24,8+S.lvl*2):Math.min(9,Math.max(2,Math.round((3+S.lvl)*GOALS[k].k+1)))}));
}
function newDay(S) {
  S.fx={}; S.inv=[]; newGoals(S);
  S.req=S.req.map(q=>q&&--q.d>0?q:null); const open=S.day<3?1:S.day<8?2:S.day<20?3:4;
  for (let i=0;i<open;i++) if (!S.req[i] && (S.day===1||Math.random()<.6)) { const own=S.cats.map(a=>a.b).filter(k=>BREED[k].lvl<=S.lvl), b=own.length&&Math.random()<.35?pick(own):pick(JOBS.filter(k=>BREED[k].lvl<=S.lvl)), q=Math.random()<.5?0:Math.random()<.65?1:Math.random()<.7||S.lvl<6?2:3; S.req[i]={b,q,pay:Math.round(BREED[b].sell*RANK[q].x*2.2*mult(S)/5)*5,d:5}; }
}
/* de vez en cuando, por la mañana, llega un bebé: hay que criarlo en la tienda hasta que crezca */
function babyDay(S,luck=.15) {
  if (S.day<3 || Math.random()>luck || S.cats.some(a=>a.bb) || S.boxes.some(b=>b.bb) || nCats(S)>=catCap(S)) return;
  addBox(S,'cat:'+pick(POOL(S.lvl+1)),1); S.boxes.at(-1).bb=1; ev(S,'babybox',0,0,0);
}
function babyGrow(S,a,v) {
  if (!a.bb) return; a.bb=Math.min(100,a.bb+v); if (a.bb<100) return;
  a.bb=undefined; a.q=Math.max(2,rollRank(S.sk.luck),rollRank(S.sk.luck),rollRank(S.sk.luck)); a.l=100; a._age=99; ev(S,'grown',a.x,a.z,[a.n,a.q]); dexAdd(S,a.b,a.q); gain(S,null,25);
}
function goalTick(S,k) { const g=S.goals.find(g=>g.k===k&&!g.ok); if (!g||++g.h<g.n) return; g.ok=1; const all=S.goals.every(g=>g.ok), v=g.r, x=all?goalPay(S):0; S.money+=v+x; S.st.inc+=v+x; ev(S,'goaldone',0,0,[v,x]); gain(S,null,6+S.lvl*2); }
const freshStats = () => ({rent:0, inc:0, out:0, items:0, adopt:0, ok:0, bad:0});
const ev = (S,e,x,z,v) => { S._ev.push([e, +(x||0).toFixed(1), +(z||0).toFixed(1), v]); };
function addCat(S,b,x,z,o) {
  if (!BREED[b]) return;
  const used=S.cats.map(c=>c.n), free=NAMES.filter(n=>!used.includes(n));
  const c={i:nid++, n:o&&o.n||pick(free.length?free:NAMES), b, x, z, r:rnd(0,6), h:o?o.h:75, c:o?o.c:80, l:o?o.l:50, m:'idle', by:0, q:o?clamp(o.q|0,0,TOP):rollRank(S.sk.luck), w:o&&o.w?1:0, bb:o&&num(o.bb)&&o.bb>0?clamp(o.bb,1,99):undefined, _t:rnd(1,3), _p:null};
  if (o) c._age=99; S.cats.push(c); return c;
}
function addBox(S,k,n,q) {
  const s = SLOTS.map(s=>[s,S.boxes.filter(b=>!b.by&&dist(b.x,b.z,s[0],s[1])<.6).length]).sort((a,b)=>a[1]-b[1])[0][0];
  S.boxes.push({i:nid++, k, n, q, x:s[0]+rnd(-.1,.1), z:s[1]+rnd(-.1,.1), y:7, by:0, _v:0});
}
function addPlayer(S,id,o) {
  const c=clamp(o.c|0,0,7);            /* cada uno se ve exactamente como eligió, aunque se repita */
  S.players[id] = {id:+id, n:String(o.n||'Player').slice(0,14), c, hat:0, x:(3.4+id*.85)*K, z:5.4*K, r:Math.PI, mv:0,
    carry:null, fun:0, ak:'', ai:0, pg:0, tk:'', em:0, act:0, _a:'', _g:0, _emt:0, sc:0};
  budBack(S,id); ev(S,'join',5.5,5.6,S.players[id].n);
}
/* un erizo que se muda a una casa deja de estar en venta */
function moveIn(S,p,k) { const a=S.cats.find(a=>p.carry&&a.i===p.carry.i), H=S.homes[k]; if (!a||!H||a.bb||a.bud||H.hogs.length>=HOME[k].cap) return false; S.cats.splice(S.cats.indexOf(a),1); p.carry=null; a.by=0; a.nw=0; a.hm=k; a.m='idle'; a._t=1; a._p=null; [a.x,a.z]=collide(p.x+Math.sin(p.r)*.5,p.z+Math.cos(p.r)*.5,.25); H.hogs.push(a); ev(S,'movein',a.x,a.z,[a.n,k]); gain(S,p,8); return true; }
function dropCarry(S,p) {
  { const k=homeAt(p.x,p.z); if (p.carry&&p.carry.t==='cat'&&S.homes[k]&&moveIn(S,p,k)) return; }
  const c=p.carry; if (!c) return; p.carry=null;
  const out=outside(p.z), fx=clamp(p.x+Math.sin(p.r)*.7,out?-CITY.x:WEST+.4,out?CITY.x:8.6*K), fz=clamp(p.z+Math.cos(p.r)*.7,out?7*K+.4:-6.5*K,out?CITY.z:6.6*K), [x,z]=collide(fx,fz,.35);
  if (c.t==='box') { const b=S.boxes.find(b=>b.i===c.i); if (b) { b.by=0; b.x=x; b.z=z; b.y=0; p._a=''; } }
  else { const a=S.cats.find(a=>a.i===c.i); if (a) { a.by=0; a.nw=0; a.x=x; a.z=z; a._p=null; a.m=inPen(x,z)?'idle':'home'; a._t=1; } }
}
function dropPlayer(S,id) { const p=S.players[id]; if (!p) return; dropCarry(S,p); ev(S,'left',p.x,p.z,p.n); delete S.players[id]; }
function pay(S,v,x,z) { S.money+=v; S.st.inc+=v; ev(S,'coin',x,z,v); }
function gain(S,p,v) {
  if (p) p.sc+=v;
  S.xp+=v; while (S.xp>=need(S.lvl)) { S.xp-=need(S.lvl); S.lvl++; ev(S,'level',0,0,S.lvl); if (S.easy) { const b=JOBS.find(k=>BREED[k].lvl===S.lvl); if (b && nCats(S)<catCap(S)) addBox(S,'cat:'+b,1); } }
}
const num = v => typeof v==='number' && isFinite(v);
function handle(S,id,m) {
  const p=S.players[id]; if (!p || !m) return; const busy=p.act && p.ak!=='stock' && p._T;   /* mientras trabaja, un toque de más no le cancela nada */
  if (m.t==='p' && num(m.x)&&num(m.z)&&num(m.r)) { [p.x,p.z]=collide(clamp(m.x,-CITY.x,CITY.x),clamp(m.z,-7*K,CITY.z),.24); p.r=m.r; p.mv=m.mv?1:0; }
  else if (m.t==='stop') { p._a=''; p._T=null; }
  else if (busy && (m.t==='a'||m.t==='q'||m.t==='throw')) return;
  else if (m.t==='a') { p._T=null; const t=m.b?findTarget(S,p,{k:'build',id:m.b}):findTarget(S,p); if (t&&t.k==='build'&&!m.b) return; if (m.b&&t) p._T=t; p._a=t&&!LOCAL[t.k]?t.k:'?'; p._g=.4; }   /* un toque: la acción se completa sola */
  else if (m.t==='q') { if (p.carry) dropCarry(S,p); else { const a=nearCat(S,p); if (a) grab(S,p,a); } }
  else if (m.t==='throw') throwCat(S,p,num(m.r)?m.r:p.r,num(m.d)?clamp(m.d,1.6,4.7):4.7);
  else if (m.t==='deco') decoMsg(S,id,m);
  else if (m.t==='bud') budMsg(S,id,m);
  else if (m.t==='wear') wearMsg(S,id,m);
  else if (m.t==='invite') inviteNpc(S,p,m);
  else if (m.t==='em') { p.em=clamp(m.k|0,1,6); p._emt=2.6; if (p.em===1) ev(S,'meow',p.x,p.z); }
  else if (m.t==='price' && Object.hasOwn(S.pr,m.k)) S.pr[m.k]=clamp(m.v|0,0,2);
  else if (m.t==='next' && S.phase==='end') { S.phase='prep'; const q=MILE[S.day]; S.day++; homeGift(S); newDay(S); if (q) { addBox(S,'cat:'+fresh(S),1,q); ev(S,'gift',0,0,q); } babyDay(S); S.t=DAYLEN; S.st=freshStats(); for (const k in S.players) S.players[k].sc=0; ev(S,'day',0,0,S.day); }
  else if (m.t==='buy' && typeof m.k==='string') buy(S,id,m.k);
}
function grab(S,p,a) { if (a.hm) { if (nCats(S)>=catCap(S)) return ev(S,'no',0,0,[p.id,'No more room for hedgehogs in the shop']); const H=S.homes[a.hm]; H.hogs=H.hogs.filter(b=>b!==a); a.hm=undefined; S.cats.push(a); } a.by=p.id; a.m='held'; a.top=0; a._p=null; p.carry={t:'cat',i:a.i}; p._a=''; ev(S,'meow',a.x,a.z); }
/* lanzar un erizo: vuela en arco; otro jugador con las manos libres lo atrapa en el aire */
const FLY = .62, BATH = 4.2;
function throwCat(S,p,r,d) {
  const c=p.carry; if (!c||c.t!=='cat') return; const a=S.cats.find(a=>a.i===c.i); if (a&&a.bb) return ev(S,'no',0,0,[p.id,'Babies need gentle hands!']); p.carry=null; p._a=''; if (!a) return;
  a.by=0; a.m='fly'; a.ft=0; a.thr=p.id; a.x=p.x; a.z=p.z; a.r=r; a._vx=Math.sin(r)*d/FLY; a._vz=Math.cos(r)*d/FLY; a._p=null; ev(S,'throw',p.x,p.z);
}
function flying(S,a,dt) {
  a.ft+=dt; const out=outside(a.z), hall=a.x>WEST&&a.x<9*K; let x=clamp(a.x+a._vx*dt,-CITY.x+.4,CITY.x-.4), z=clamp(a.z+a._vz*dt,-7*K+.4,CITY.z-.4);
  if (!out) x=clamp(x,WEST+.35,9*K-.35); else if (!hall||x<WEST+.3||x>9*K-.3) z=Math.max(z,7*K+.6);
  a.x=x; a.z=z; a.r+=dt*9;
  if (a.ft>FLY*.3) for (const k in S.players) { const p=S.players[k]; if (p.id!==a.thr && !p.carry && dist(p.x,p.z,x,z)<1) { grab(S,p,a); ev(S,'aircatch',x,z,p.n); return; } }
  if (a.ft<FLY) return;
  if (Math.abs(z-7*K)<.5) z=7*K+(out?.7:-.5);
  [a.x,a.z]=collide(x,z,.25); a.m='idle'; a._t=.6; ev(S,'land',a.x,a.z);
  if (a.c<95 && dist(x,z,TUB.x,TUB.z)<1.35) { if (S.cats.some(b=>b!==a&&b.m==='bath')||Object.values(S.players).some(p=>p.ak==='wash')) { [a.x,a.z]=collide(TUB.x+rnd(-.8,.8),TUB.z+1.1,.25); } else { a.m='bath'; a._t=BATH; a.bt=0; a.x=TUB.x; a.z=TUB.z; a.r=0; a.nw=0; ev(S,'splash',TUB.x,TUB.z); } }
  else if (outside(a.z)) { if (a.nw && S.phase==='open') { S.wild.push({i:nid++,b:a.b,q:a.q,n:a.n,x:a.x,z:a.z,r:0,m:'tired',_t:1.4,_life:60,_st:0,_p:null}); a._gone=1; } else { a.nw=0; a.m='home'; a._p=null; } }
  else a.nw=0;
}
/* cada día, solo tres vecinos tienen ganas de ir a la tienda; son los mismos en todas las pantallas */
const TALK=[...Array(17).keys(),23,24], WILLING=3;
function willing(S) { const f=k=>{ const v=Math.sin(S.day*12.9898+k*78.233)*43758.5453; return v-Math.floor(v); }; return [...TALK].sort((a,b)=>f(a)-f(b)).slice(0,WILLING); }
/* un vecino convencido se convierte en cliente y camina hasta la tienda */
function inviteNpc(S,p,m) {
  if (S.phase!=='open'||S.t<12||!num(m.i)||!num(m.x)||!num(m.z)||S.inv.includes(m.i)||!willing(S).includes(m.i)||S.cust.length>=15||dist(p.x,p.z,m.x,m.z)>4) return ev(S,'no',0,0,[p.id,'The shop is too busy right now']);
  const [x,z]=collide(m.x,m.z,.3); S.inv.push(m.i|0); const w=m.w==='cat'?(S.cats.some(a=>!a.by&&!a.bb&&!a.bud&&!(a._hold>0)&&!a.sold&&a.m!=='adopt'&&(a._age||0)>70&&happy(a)>=45)?'cat':'food'):Object.hasOwn(PROD,m.w)&&S.lvl>=PROD[m.w].lvl?m.w:'food', c=spawn(S,{x,z,k:(m.i|0)*37+11,w}); c.ni=m.i|0; c.tip=1; c.p=90; ev(S,'invited',x,z,m.i|0); goalTick(S,'invite'); gain(S,p,4);
}
function buyGood(S,id,k) {
  const o=GOODS[k], no=w=>ev(S,'no',0,0,[+id,w]), v=goodCost(S,k); if (S.fx[k]) return no('Only once a day'); if (S.money<v) return no('Not enough money'); if (k==='whistle' && (S.phase!=='open'||S.t<35)) return no('Use it while the shop is open');
  S.money-=v; S.st.out+=v; S.fx[k]=1; if (k==='cake') { for (const a of S.cats) if (!a.sold) { a.h=100; a.l=Math.max(a.l,Math.min(loveCap(S,a),a.l+25)); } } if (k==='whistle') { S._wt=0; S._call=1; } ev(S,'good',0,0,k);
}
function buildZone(S,id,z,p) {
  const o=ZONES[z]; if (S.own[z] || !forSale(S.own).includes(z)) return; if (S.money<o.cost) return ev(S,'no',0,0,[+id,'You need $'+o.cost]);
  S.money-=o.cost; S.st.out+=o.cost; S.own[z]=1; syncWorld(S); ev(S,'built',o.x,o.z,z); gain(S,p,10);
  for (const a of S.cats) if (favOf(a)===z && (a.m==='idle'||a.m==='walk'||a.m==='sleep')) { a.m='idle'; a._t=0; a._rest=0; }   /* corren a estrenarla */
}
function buy(S,id,k) {
  if (k.startsWith('z:')) { const z=k.slice(2); if (Object.hasOwn(ZONES,z)) buildZone(S,id,z,S.players[id]); return; }
  if (k.startsWith('h:')) { const q=k.slice(2), o=HOME[q]; if (!Object.hasOwn(HOME,q)||S.homes[q]) return; if (S.money<o.cost) return ev(S,'no',0,0,[+id,'You need $'+o.cost.toLocaleString('en-US')]); S.money-=o.cost; S.st.out+=o.cost; S.homes[q]={bowl:60,hogs:[]}; syncWorld(S); ev(S,'house',doorOf(q).x,doorOf(q).z,q); gain(S,S.players[id],30); return; }
  if (k.startsWith('l:')) { const q=k.slice(2), o=LAND[q]; if (!Object.hasOwn(LAND,q)||S.lm[q]||q!==nextLand(S)) return; if (S.money<o.cost) return ev(S,'no',0,0,[+id,'Not enough money']); S.money-=o.cost; S.st.out+=o.cost; S.lm[q]=1; syncWorld(S); for (const e of [...Object.values(S.players),...S.cust,...S.wild]) { [e.x,e.z]=collide(e.x,e.z,.3); if (e._p&&e._p.length) go(e,...e._p.at(-1)); } ev(S,'landmark',o.x,o.z,q); gain(S,S.players[id],60); return; }
  if (k.startsWith('m:')) { const q=k.slice(2), no=w=>ev(S,'no',0,0,[+id,w]); if (!Object.hasOwn(MBOX,q)) return; const v=mCost(S,q); if (S.money<v) return no('Not enough money'); if (S.boxes.length>=12) return no('Too many boxes waiting'); if (nCats(S)+S.boxes.filter(b=>b.k.startsWith('cat:')).length>=catCap(S)) return no('No more room for hedgehogs');
    const L=q==='any'?THEMED(S.lvl):missing(S); if (!L.length) return no('You have all of them! Level up for more'); S.money-=v; S.st.out+=v; addBox(S,'cat:'+pick(L),1); S.boxes.at(-1).my=1; ev(S,'buy',0,0,+id); return; }
  if (k.startsWith('w:')) { if (Object.hasOwn(CLO,k.slice(2))) buyClo(S,id,k.slice(2)); return; }
  if (k.startsWith('g:')) { const g=k.slice(2); if (Object.hasOwn(GOODS,g)) buyGood(S,id,g); return; }
  if (k.startsWith('s:')) { const q=k.slice(2); if (!Object.hasOwn(SKILL,q)) return; const v=skillCost(S,q), l=S.sk[q]||0; if (l>=10) return; if (S.money<v) return ev(S,'no',0,0,[+id,'Not enough money']); S.money-=v; S.st.out+=v; S.sk[q]=l+1; ev(S,'skill',0,0,[q,l+1]); gain(S,S.players[id],8); return; }
  const [t,key]=k.split(':'); const no=w=>ev(S,'no',0,0,[+id,w]);
  const T={p:PROD,c:BREED,u:UPG}[t]; if (!T || !Object.hasOwn(T,key) || t==='c'&&BREED[key].set) return; const o=T[key];
  if (S.lvl<o.lvl) return no('You need level '+o.lvl);
  if (S.money<o.cost) return no('Not enough money');
  if (t==='u') { if (S.up[key]) return; if (o.req&&!S.up[o.req]) return no('Buy '+UPG[o.req].n+' first'); }
  else if (S.boxes.length>=12) return no('Too many boxes waiting');
  if (t==='c' && nCats(S)+S.boxes.filter(b=>b.k.startsWith('cat:')).length>=catCap(S)) return no('No more room for hedgehogs');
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
    const c=addCat(S,b.k.slice(4),p.x+Math.sin(p.r)*.6,p.z+Math.cos(p.r)*.6,b.bb?{h:70,c:90,l:60,q:0,bb:1}:b.q===undefined?undefined:{h:85,c:90,l:60,q:b.q}); [c.x,c.z]=collide(c.x,c.z,.3); if (c.x>PEN.x1-.4) c.x=PEN.x1-.4;
    ev(S,'newcat',c.x,c.z,[c.n,c.q,c.bb?1:0,c.b]); dexAdd(S,c.b,c.q,!!c.bb); gain(S,p,3);
  }
  else if (t.k==='stock') { goalTick(S,'stock');
    const b=S.boxes.find(b=>b.i===p.carry.i); S.shelf[t.id]++; b.n--; ev(S,'stock',p.x,p.z,t.id); p.sc+=.5;
    if (b.n<=0) { S.boxes.splice(S.boxes.indexOf(b),1); p.carry=null; gain(S,p,2); }
  }
  else if (t.k==='clean') { const gone=S.mess.find(m=>m.i===t.id); S.mess=S.mess.filter(m=>m.i!==t.id); ev(S,'clean',...(m=>m?[m.x,m.z]:[p.x,p.z])(gone)); goalTick(S,'clean'); gain(S,p,2); }
  else if (t.k==='movein') moveIn(S,p,t.id);
  else if (t.k==='hfeed') { const H=S.homes[t.id], v=hfeedCost(S,t.id); if (S.money<v) return ev(S,'no',0,0,[p.id,'Not enough money']); S.money-=v; S.st.out+=v; H.bowl=100; const b=bowlOf(t.id); ev(S,'feed',b.x,b.z); H.hogs.filter(a=>a.h<85).forEach((a,i)=>{ a.m='toeat'; go(a,b.x+(i-1)*.36,b.z+.55); }); gain(S,p,2); }
  else if (t.k==='pet') { const a=allCats(S).find(a=>a.i===t.id); if (!a) return; const low=a.l<80; a.l=Math.max(a.l,Math.min(a.hm?100:loveCap(S,a),a.l+28)); ev(S,'heart',a.x,a.z); goalTick(S,'pet'); babyGrow(S,a,5); if (low) gain(S,p,1); }
  else if (t.k==='play') { const z=ZONES[t.id]; S.zc[t.id]=30; p.fun=1.4; for (const a of S.cats) if (!a.by && zoneAt(a.x,a.z)===t.id) a.l=Math.max(a.l,Math.min(loveCap(S,a),a.l+22));
    if (t.id==='soccer') { const q=Math.atan2(z.x-S.ball.x,(S.ball.z>z.z?1:-1)*z.d/2+z.z-S.ball.z); S.ball.vx=Math.sin(q)*6; S.ball.vz=Math.cos(q)*6; } ev(S,'play',p.x,p.z,t.id); goalTick(S,'play'); pay(S,1,p.x,p.z); gain(S,p,3); }
  else if (t.k==='snatch') { const w=S.wild.find(w=>w.i===t.id); if (!w) return; if (nCats(S)>=Math.min(26,catCap(S)+3)) return ev(S,'no',0,0,[p._id,'The shop is full! Find homes for your hedgehogs first']); S.wild=S.wild.filter(q=>q!==w); const c=addCat(S,w.b,w.x,w.z,{n:w.n,h:70,c:80,l:45,q:w.q,w:1}); c.nw=1; goalTick(S,'wild'); c.by=p._id; c.m='held'; p.carry={t:'cat',i:c.i}; ev(S,'snatch',w.x,w.z,[c.n,c.q]); dexAdd(S,c.b,c.q); gain(S,p,8+w.q*4); }
  else if (t.k==='give') { const a=S.cats.find(a=>a.i===p.carry.i), q=S.req[t.id]; S.cats.splice(S.cats.indexOf(a),1); p.carry=null; S.req[t.id]=null; pay(S,q.pay,p.x,p.z); S.st.adopt++; ev(S,'given',p.x,p.z,[a.n,t.id]); goalTick(S,'adopt'); gain(S,p,15+BREED[a.b].lvl*4); }
  else if (t.k==='settle') { const a=S.cats.find(a=>a.i===t.id); a.by=0; a.nw=0; a.m='idle'; a._t=1; a._p=null; p.carry=null; [a.x,a.z]=collide(p.x+Math.sin(p.r)*.6,p.z+Math.cos(p.r)*.6,.25); ev(S,'heart',a.x,a.z); }
  else if (t.k==='build') buildZone(S,p._id,t.id,p);
  else if (t.k==='catch') { const a=S.cats.find(a=>a.i===t.id); a.m='home'; a._p=null; a.top=0; ev(S,'caught',a.x,a.z,a.n); gain(S,p,3); }
  else if (t.k==='lift') { const a=S.cats.find(a=>a.i===t.id); if (a) grab(S,p,a); }
  else if (t.k==='wash') { const a=S.cats.find(a=>a.i===t.id); a.c=100; a.l=Math.min(100,a.l+10); a.by=0; p.carry=null; a.x=TUB.x; a.z=TUB.z+1; a.r=0; a.m='shake'; a._t=1.3; a._p=null; ev(S,'wash',TUB.x,TUB.z); goalTick(S,'wash'); babyGrow(S,a,6); gain(S,p,3); }
  else if (t.k==='feed') { const v=S.easy?0:4; if (S.money<v) { ev(S,'no',0,0,[p._id,'Not enough money']); return; } S.money-=v; S.st.out+=v; S.feeder=100; goalTick(S,'feed'); ev(S,'feed',FEED.x,FEED.z); S.cats.filter(a=>!a.by&&a.h<88&&['idle','walk','sleep','play','race','going','show'].includes(a.m)).sort((a,b)=>a.h-b.h).slice(0,4).forEach((a,i)=>{ a.m='toeat'; a.zn=''; go(a,FEED.x+.62,FEED.z+(i-1.5)*.36); }); gain(S,p,1); }
  else if (t.k==='serve') scan(S,S.cust.find(c=>c.i===t.id),p);
}
function scan(S,c,p) {
  if (!c) return;
  if (c.cat) {
    const a=S.cats.find(a=>a.i===c.cat), v=Math.round(BREED[a.b].sell*RANK[a.q].x*(a.w?1.4:1)*(.55+.6*happy(a)/100)*PRICE[S.pr.cats]*mult(S)*(c.tip?1.2:1));
    a.sold=1; c.took=a.i;            /* se va caminando con su nueva familia */ pay(S,v,REG.x,REG.z); S.st.adopt++; ev(S,'adopt',c.x,c.z,a.n); goalTick(S,'adopt'); gain(S,p,12+BREED[a.b].lvl*5+a.q*6);
    c.cat=0; c.got=a.b;
  } else {
    const k=c.bag.pop(); if (k) { ev(S,'scan',c.x,c.z,k); pay(S,Math.round(PROD[k].sell*PRICE[S.pr[k]]*mult(S)*(c.tip?1.2:1)),REG.x,REG.z); S.st.items++; goalTick(S,'items'); gain(S,p,2+PROD[k].lvl); }
  }
  if (!c.cat && !c.bag.length) leave(S,c,true);
}
function leave(S,c,ok,why) {
  const a=c.cat&&S.cats.find(a=>a.i===c.cat); if (a) { a.m='home'; a._p=null; c.cat=0; }
  c.st='out'; c.at=0; c.mood=ok?1:2; c.say=why||''; go(c, (Math.random()<.5?-1:1)*(CITY.x-.5), rnd(8.6,9.4)*K);
  if (ok) S.st.ok++; else { S.st.bad++; ev(S,'angry',c.x,c.z); }
  const score=ok ? 3.4+1.6*clamp(c.p/D(S).pat,0,1) : 1; S.rep+=(score-S.rep)*.12;
}

function step(S,dt) {
  syncWorld(S);
  const ids=Object.keys(S.players), np=Math.max(1,ids.length);
  /* jugadores */
  let served=false;
  for (const id of ids) {
    const p=S.players[id]; p._id=+id;
    if (p.fun>0) p.fun=Math.max(0,p.fun-dt); if (p._emt>0 && (p._emt-=dt)<=0) p.em=0;
    let t=null; if (p._a && p._T) { t=findTarget(S,p,p._T); if (!t) { if (p._T.k!=='serve'&&p._T.k!=='stock') p._a=''; p._T=null; } } if (!t && p._a) t=findTarget(S,p);
    const atReg=p._a==='serve'&&dist(p.x,p.z,REG.x,REG.z-1)<2; p._g-=dt;
    if (t && p._a==='?' && !LOCAL[t.k] && t.k!=='build') p._a=t.k;
    if (t && t.k===p._a) {
      const key=t.k+t.id; if (p.tk!==key) { p.tk=key; p.pg=0; }
      p.pg+=dt/t.d; p.act=1; p.ak=t.k; p.ai=t.id; p._T=t; if (t.k==='pet') { const a=allCats(S).find(a=>a.i===t.id); if (a) { a._hold=.25; a.r=Math.atan2(p.x-a.x,p.z-a.z)+.9; } } if (t.k==='serve') served=true;
      if (p.pg>=1) { p.pg=0; doAct(S,p,t); if (t.k!=='stock'&&t.k!=='serve') { p._a=''; p._T=null; } }
    } else { p.pg=0; p.tk=''; p.act=0; p.ak=''; if (!atReg && p._g<=0) p._a=''; }
  }
  /* modo fácil: el camión repone solo y siempre hay amigos */
  if (S.easy && S.phase!=='end' && (S._aid=(S._aid||0)-dt)<=0) {
    S._aid=2; const n=S.boxes.length;
    for (const k in PROD) if (S.lvl>=PROD[k].lvl && S.shelf[k]<4 && S.boxes.length<4 && !S.boxes.some(b=>b.k===k)) { ev(S,'paid',0,0,k); addBox(S,k,BOXN); break; }   /* en fácil es regalo: tu dinero solo baja si tú compras */
    if (S.boxes.length===n && n<5 && nCats(S)+S.boxes.filter(b=>b.k.startsWith('cat:')).length<3+(S.lvl>2)+(S.lvl>4)) addBox(S,'cat:'+pick(POOL(S.lvl)),1);
  }
  { const w=S.phase==='end'?0:(S.phase==='open'?1:.35)*D(S).wear; stepHomes(S,dt,w); }
  /* cajas */
  for (const b of S.boxes) if (!b.by && b.y>0) { b._v+=18*dt; b.y=Math.max(0,b.y-b._v*dt); if (!b.y) ev(S,'thud',b.x,b.z); }
  /* gatos */
  const calm=S.up.tree?.55:1, open=S.phase==='open';
  const wear=S.phase==='end'?0:(open?1:.35)*D(S).wear, soft=(1-.05*(S.sk.hands||0))*(S.fx.puzzle?.5:1);
  for (const a of S.cats) {
    a._age=(a._age||0)+dt; if (a._rest===undefined) a._rest=rnd(5,30); a._rest-=dt;
    if (a.m!=='adopt') {
      a.h=Math.max(0,a.h-.55*dt*wear); a.c=Math.max(0,a.c-(.35+S.mess.length*.06)*dt*wear); { const fun=a.m==='race'?'track':a.m==='play'?a.zn:''; if (fun) a.l=Math.max(a.l,Math.min(fun===favOf(a)?100:loveCap(S,a),a.l+(fun===favOf(a)?4:1.2)*dt)); else a.l=Math.max(0,a.l-.5*calm*soft*dt*wear); }
      if (Math.random()<dt*wear/75 && S.mess.length<10 && a.m!=='held' && a.m!=='sleep' && a.m!=='play' && a.m!=='race' && a.m!=='fly' && a.m!=='escape' && !outside(a.z)) S.mess.push({i:nid++,x:+a.x.toFixed(2),z:+a.z.toFixed(2),k:Math.random()*2|0});
    }
    if (a.bb && open) babyGrow(S,a,.17*happy(a)/100*dt);
    if (a.by) { const p=S.players[a.by]; if (p) { a.x=p.x; a.z=p.z; } else { a.by=0; a.m='home'; } continue; }
    if (a._hold>0) { a._hold-=dt; continue; }
    a._t-=dt;
    if (a.m==='fly') { flying(S,a,dt); continue; }
    if (a.bud && !['bath','shake'].includes(a.m) && (!['toeat','eat'].includes(a.m) || !S.players[a.bud] || outside(S.players[a.bud].z))) { stepPal(S,a,dt); continue; }
    if (a.m==='bath') { a.bt=clamp(1-a._t/BATH,0,1); if (a._t<=0) { a.bt=undefined; a.c=100; a.l=Math.min(100,a.l+14); a.x=TUB.x; a.z=TUB.z+1; a.m='shake'; a._t=1.3; ev(S,'wash',TUB.x,TUB.z); goalTick(S,'wash'); babyGrow(S,a,6); } }
    else if (a.m==='shake') { if (a._t<=0) { a.m='home'; a._p=null; } }
    else if (a.m==='idle'||a.m==='sleep') {
      if (a._t<=0) {
        if (a.h<55 && S.feeder>5) { a.m='toeat'; go(a,FEED.x+.62,FEED.z+rnd(-.55,.55)); }
        else if (Object.keys(S.own).length && !(a._rest>0) && Math.random()<.4) { a._rest=rnd(28,50);   /* de vez en cuando se anima a jugar; el resto del tiempo pasea */
          a.zn=S.own[favOf(a)]&&Math.random()<.8?favOf(a):pick(Object.keys(S.own)); a.m='going'; go(a,...zoneSpot(a.zn)); }
        else if ((a._sh=(a._sh??rnd(0,3))-1)<=0) { a._sh=rnd(3,7); a.m='show'; a._t=3.6; }
        else { a.m='walk'; go(a,...(openCols(S.own)&&Math.random()<.3?[rnd(WEST+.8,-9*K),rnd(-.35,.35)]:rugSpot())); }
      }
    } else if (a.m==='show') { if (a._t<=0) { a.m='idle'; a._t=rnd(.6,1.6); } }
    else if (a.m==='walk') { if (stepTo(a,1,dt)) { a.m=Math.random()<.18?'sleep':'idle'; a._t=a.m==='sleep'?rnd(5,9):rnd(.6,2.6); } }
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
    else if (a.m==='eat') { if (a._t<=0) { if (S.feeder>5) { a.h=Math.min(100,a.h+55); babyGrow(S,a,6); S.feeder=Math.max(0,S.feeder-13); } a.m='idle'; a._t=1; ev(S,'yum',a.x,a.z); } }
    else if (a.m==='home') { if (!a._p) go(a,...rugSpot()); if (stepTo(a,2.6,dt)) { a.m='idle'; a._t=2; } }
    else if (a.m==='escape') {            /* 1: corre a la puerta, 1.5: duda en la vereda, 2: se va por la calle */
      if (a._st===1) { if (stepTo(a,D(S).run,dt)) { a._st=1.5; a._t=D(S).wait; a.r=Math.PI; ev(S,'meow',a.x,a.z); } }
      else if (a._st===1.5) { if (a._t<=0) { if (S.easy) { a.m='home'; a._p=null; ev(S,'back',a.x,a.z,a.n); } else { a._st=2; a._p=[[(Math.random()<.5?-1:1)*(CITY.x-.5),9*K]]; } } }
      else if (stepTo(a,D(S).run,dt)) { a._gone=1; ev(S,'lost',0,0,a.n); }
    }
    else if (a.m==='naughty') {
      if (!a.top) { if (stepTo(a,3,dt)) { a.top=1; a._t=2; a._life=26; a.r=0; ev(S,'meow',a.x,a.z); } }
      else { a._life-=dt; if (a._t<=0) { a._t=2.6; if (S.shelf[a.tg]>0) { S.shelf[a.tg]--; ev(S,'knock',a.x,a.z,a.tg); } else a._life=0; } if (a._life<=0) a.m='home'; }
    }
    else if (a.m==='adopt') {
      const c=S.cust.find(c=>c.cat===a.i||c.took===a.i); if (!c) { if (a.sold) a._gone=1; else { a.m='home'; a._p=null; } continue; }
      const d=dist(a.x,a.z,c.x,c.z); if (d>.8) { const v=d>3?6.5:2.9; a.x+=(c.x-a.x)/d*v*dt; a.z+=(c.z-a.z)/d*v*dt; a.r=Math.atan2(c.x-a.x,c.z-a.z); }
    }
    if (a.m!=='naughty') a.top=0; if (a.m!=='play'&&a.m!=='going') a.zn='';
  }
  /* erizos especiales de la ciudad: pasean, huyen al verte y se cansan */
  if (S.phase!=='open') S.wild=[];
  else {
    if ((S._wt-=dt)<=0 && S.t>30) { S._wt=rnd(70,105); if (S.wild.length<(np>2?2:1)) { const s=pick(WSPOT), r=Math.random()-(S._call?.12:0)-.012*(S.sk.luck||0), q=r>.58?3:r>.31?4:r>.16?5:r>.08?6:r>.035?7:r>.01?8:TOP, L=POOL(S.lvl+1); S._call=0; const w={i:nid++,b:pick(L),q,x:s[0],z:s[1],r:0,m:'idle',_t:1,_life:85,_st:3.2,_p:null}; S.wild.push(w); ev(S,'wild',w.x,w.z,q); } }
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
  stepEvents(S,dt);
  if (S.cats.some(a=>a._gone)) S.cats=S.cats.filter(a=>!a._gone);
  /* intento de escape: poca probabilidad, y casi nula si está bien querido */
  if (open && S.t>20 && (S._esc=(S._esc??45)-dt)<=0) {
    S._esc=rnd(25,37); const L=S.cats.filter(a=>a.q<3&&!a.bud&&!a.by&&!a.bb&&!(a._hold>0)&&!S.fx.honey&&['idle','walk'].includes(a.m)&&(a._age||0)>40), a=pick(L);
    if (a && nCats(S)>1 && !S.cats.some(a=>a.m==='escape') && Math.random()<.54*D(S).esc*(1.25-a.l/100)*(S.up.tree?.5:1)) { a.m='escape'; a._st=1; go(a,DOOR.x,8.3*K); ev(S,'escape',a.x,a.z,a.n); }
  }
  const push=a=>!a.by && inPen(a.x,a.z) && a.m!=='naughty' && a.m!=='escape' && a.m!=='adopt' && a.m!=='fly' && a.m!=='shake' && a.m!=='bath' && !(a.m==='play' && (a.zn==='pool'||a.zn==='moon'));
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
      const cs=S.cats.filter(a=>!a.bb&&!a.bud&&!(a._hold>0)&&['idle','walk','race','play','show'].includes(a.m)), sh=Object.keys(PROD).filter(k=>S.shelf[k]>1);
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
    if (S._spawn<=0 && S.t>12 && S.cust.filter(c=>c.st!=='out'&&!c.ni).length<(S.easy?3+2*np:9)+(S.lvl/4|0)) {
      S._spawn=rnd(.75,1.25)*(S.easy?14:14.5)/(1+.05*(S.lvl-1)+.05*Object.keys(S.own).length+.3*(np-1)+(S.rep-3)*.12+(S.up.sign?.3:0)+.05*(S.sk.charm||0)+.07*Object.keys(S.lm).length+charm(S)+evMore(S));
      spawn(S);
    }
    if (S.t<=0) { S.t=0; for (const c of S.cust) if (c.st!=='out'&&c.st!=='pay') { const r=S.rep; leave(S,c,true); S.st.ok--; c.mood=0; S.rep=r; } if (!S.cust.some(c=>c.st==='pay')) { S.phase='end'; if (!S.easy) { const v=Math.min(Math.floor(S.money),Math.round((12+9*Object.keys(S.own).length+S.day*1.6)*D(S).bill)); S.money-=v; S.st.out+=v; S.st.rent=v; } ev(S,'end',0,0); for (const a of S.cats) if (a.m==='naughty'||a.m==='escape'||a.nw&&!a.by) { a.m='home'; a.nw=0; a._p=null; } } }
  }
  const line=S.cust.filter(c=>c.st==='pay').sort((a,b)=>a._q-b._q);
  line.forEach((c,i)=>{ if (c.q!==i) { c.q=i; c.at=0; go(c,...queueAt(i)); } });
  const slow=(1-.05*(S.sk.calm||0))*(S.fx.tea?.5:1);
  for (const c of [...S.cust]) {
    c._t-=dt;
    if (c.st==='out') { if (stepTo(c,2.7,dt)) S.cust.splice(S.cust.indexOf(c),1); continue; }
    if (c.st==='go') { if (stepTo(c,2.3,dt)) { c.st='look'; c.r=c.want[0]==='cat'?-Math.PI/2:Math.PI; c._t=.9; if (!c._in) c._in=1; } continue; }
    if (c.st==='look') {
      if (c._t>0) continue;
      const w=c.want[0];
      if (w==='cat') {
        if (S.pr.cats===2 && !c._ok && Math.random()<.35) { leave(S,c,false,'Too expensive!'); continue; } c._ok=1;
        const a=S.cats.filter(a=>['idle','walk','sleep','eat','race','play','going','show'].includes(a.m)&&!a.by&&!a.bb&&!a.bud&&!(S.evt&&S.evt.i===a.i)&&!(a._hold>0)&&(a._age||0)>70&&happy(a)>=45).sort((a,b)=>happy(b)-happy(a))[0];
        if (a) { a.m='adopt'; a._p=null; c.cat=a.i; c.want.shift(); c.no=0; ev(S,'heart',a.x,a.z); toPay(S,c); } else { c.no=1; c._w=(c._w||0)+dt; if (!S.easy) c.p-=dt*1.6*slow; else if (c._w>25) { const q=S.rep; leave(S,c,true,'See you later!'); S.st.ok--; c.mood=0; S.rep=q; } }
      } else {
        const f=S.pr[w];
        if (f===2 && !c._ok && Math.random()<.38) { c.want.shift(); if (!c.want.length&&!c.bag.length) leave(S,c,false,'Too expensive!'); else next(S,c); continue; } c._ok=1;
        if (S.shelf[w]>0) { S.shelf[w]--; c.bag.push(w); if (f===0&&S.shelf[w]>0&&Math.random()<.35) { S.shelf[w]--; c.bag.push(w); } c.want.shift(); c.no=0; ev(S,'pop',c.x,c.z); next(S,c); }
        else { c.no=1; if (!S.easy) c.p-=dt*1.6*slow; }
      }
      if (c.p<=0 && c.st==='look') { if (c.bag.length) toPay(S,c), c.p=25, c.no=0; else leave(S,c,false,w==='cat'?'No happy hedgehogs':'Nothing left!'); }
    } else if (c.st==='pay') {
      if (!c.at) { if (stepTo(c,2.3,dt)) { c.at=1; c.r=c.q?-Math.PI/2:Math.PI; } }
      if (!S.easy) c.p-=dt*slow; if (c.p<=0) { for (const k of c.bag) S.shelf[k]=Math.min(SHELF,S.shelf[k]+1); c.bag=[]; leave(S,c,false,'Too slow!'); }
    }
  }
  /* cajero robot */
  if (S.up.auto && !served) { const c=frontCust(S); if (c) { S._auto=(S._auto||0)+dt/(c.cat?4:2); if (S._auto>=1) { S._auto=0; scan(S,c,null); } } }
}
let qn=1;
function toPay(S,c) { c.st='pay'; c._q=qn++; c.q=-1; c.at=0; c.p=Math.max(c.p,35); }
function next(S,c) { c._ok=0; if (!c.want.length) return toPay(S,c); const w=c.want[0]; c.st='go'; w==='cat'?go(c,PEN.x1+.55,rnd(-4.6,-1.4)*K):go(c,PROD[w].x+rnd(-.65,.65),PROD[w].z+rnd(.9,1.1)); }
function spawn(S,at) {
  const s=(Math.random()<.5?-1:1)*(CITY.x-.5), c={i:nid++,x:s,z:rnd(8.4,9.4)*K,r:0,st:'go',want:[],bag:[],cat:0,p:D(S).pat,q:-1,at:0,k:Math.random()*1000|0,no:0,mood:0,say:'',_t:0};
  const ks=Object.keys(PROD).filter(k=>S.lvl>=PROD[k].lvl), busy=S.cust.filter(c=>c.want[0]==='cat').length;
  const ready=S.cats.filter(a=>!a.by&&!a.bb&&!a.bud&&a.m!=='adopt'&&(a._age||0)>70&&happy(a)>=(S.easy?45:50)).length; if (ready>busy && nCats(S)>2 && Math.random()<.2+.015*Object.keys(S.own).length) c.want=['cat'];
  else { let n=1+(Math.random()<(S.easy?.2:.45))+(!S.easy&&S.lvl>2&&Math.random()<.4); while (n--) c.want.push(pick(ks)); }
  S.cust.push(c); if (at) { c.x=at.x; c.z=at.z; c.k=at.k; c.want=[at.w]; } next(S,c); ev(S,'bell',DOOR.x,DOOR.z);
  return c;
}
