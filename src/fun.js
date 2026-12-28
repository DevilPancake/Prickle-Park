/* --- mejor amigo, ropa y eventos sorpresa (reglas) --- */
/* s: h cabeza, f cara, b espalda. Se compra una vez y la puede usar cualquiera */
const CLO = {
  cap:{n:'Cool Cap',c:25,l:1,s:'h'}, bow:{n:'Big Bow',c:30,l:1,s:'h'}, flower:{n:'Flower Crown',c:45,l:1,s:'h'}, beanie:{n:'Warm Beanie',c:60,l:2,s:'h'}, party:{n:'Party Hat',c:70,l:2,s:'h'}, straw:{n:'Sun Hat',c:90,l:3,s:'h'}, top:{n:'Top Hat',c:180,l:4,s:'h'}, crown:{n:'Gold Crown',c:900,l:8,s:'h'},
  round:{n:'Round Glasses',c:35,l:1,s:'f'}, shades:{n:'Sunglasses',c:55,l:1,s:'f'}, stache:{n:'Mustache',c:60,l:2,s:'f'}, heart:{n:'Heart Glasses',c:80,l:2,s:'f'}, star:{n:'Star Glasses',c:120,l:3,s:'f'},
  loon:{n:'Balloon',c:40,l:1,s:'b'}, pack:{n:'Backpack',c:50,l:1,s:'b'}, cape:{n:'Hero Cape',c:110,l:2,s:'b'}, bfly:{n:'Fairy Wings',c:220,l:4,s:'b'}, angel:{n:'Fluffy Wings',c:500,l:6,s:'b'}, jet:{n:'Toy Rocket',c:650,l:7,s:'b'} };
const SLOT = {h:'ht',f:'fc',b:'bc'};
const cloOf = c => ({ht:c.ht||undefined,fc:c.fc||undefined,bc:c.bc||undefined,bn:c.bn||undefined});
const cloLoad = (a,c) => { for (const s in SLOT) { const k=c[SLOT[s]]; if (typeof k==='string'&&Object.hasOwn(CLO,k)&&CLO[k].s===s) a[SLOT[s]]=k; } if (typeof c.bn==='string') a.bn=c.bn.slice(0,14); };
const cleanName = s => String(s||'').replace(/[^\p{L}\p{N} '-]/gu,'').trim().slice(0,12);
function wearMsg(S,id,m) {
  const a=allCats(S).find(a=>a.i===m.i); if (!a||a.sold||!Object.hasOwn(SLOT,m.s)) return; const f=SLOT[m.s];
  if (!m.k) a[f]=undefined; else if (Object.hasOwn(CLO,m.k)&&CLO[m.k].s===m.s&&S.clo[m.k]) a[f]=m.k; else return; ev(S,'dress',a.x,a.z,a.i);
}
function buyClo(S,id,k) {
  const no=w=>ev(S,'no',0,0,[+id,w]), o=CLO[k]; if (S.clo[k]) return; if (S.lvl<o.l) return no('You need level '+o.l); if (S.money<o.c) return no('Not enough money');
  S.money-=o.c; S.st.out+=o.c; S.clo[k]=1; ev(S,'clo',0,0,[+id,k]); gain(S,S.players[id],3);
}
/* mejor amigo: uno por jugador. No se vende, no se escapa y va contigo a todas partes */
function budMsg(S,id,m) {
  const p=S.players[id], old=S.cats.find(a=>a.bud===+id), a=S.cats.find(a=>a.i===m.i); if (m.i && (!a||a.sold||a.m==='adopt'||a.bud&&a.bud!==+id||a.by&&a.by!==+id)) return ev(S,'no',0,0,[+id,'Choose another hedgehog']);
  if (old && old!==a) { old.bud=0; old.bn=undefined; if (!old.by) { old.m='home'; old._p=null; } } if (!a) return;
  a.nw=0; a.bud=+id; a.bn=p.n; const n=cleanName(m.n); if (n) a.n=n; if (!a.by&&!['fly','bath','shake'].includes(a.m)) { a.m='pal'; a._p=null; } a._t=6; a.l=Math.max(a.l,80); if (old!==a) ev(S,'bud',a.x,a.z,[+id,a.n]);
}
/* al entrar, cada quien recupera a su amigo por el nombre; el dueño de la partida, aunque se lo haya cambiado */
function budBack(S,id) { const L=S.cats.filter(a=>a.bn&&!a.bud), p=S.players[id], a=L.find(a=>a.bn===p.n)||(+id===1?L[0]:null); if (a&&!S.cats.some(a=>a.bud===+id)) { a.bud=+id; a.bn=p.n; } }
function stepPal(S,a,dt) {
  const p=S.players[a.bud]; if (!p) { a.bud=0; a.m='home'; a._p=null; return; } a.zn=''; a.top=0; if (a.m!=='show') a.m='pal';
  if (a.h<50 && S.feeder>5 && !outside(a.z) && !outside(p.z)) { a.m='toeat'; go(a,FEED.x+.62,FEED.z+rnd(-.5,.5)); return; }
  const D=dist(a.x,a.z,p.x,p.z); if (D>9||a._stk>1.5) { [a.x,a.z]=collide(p.x-Math.sin(p.r)*.8,p.z-Math.cos(p.r)*.8,.25); a._stk=0; a._p=null; a._mv=0; ev(S,'poof',a.x,a.z); return; }
  const g=S.drops.find(g=>g._t>5&&g._t<90&&dist(g.x,g.z,p.x,p.z)<5.5&&clear(a.x,a.z,g.x,g.z)), x=g?g.x:p.x, z=g?g.z:p.z, d=g?dist(a.x,a.z,x,z):D;
  if (g || d>(a._mv?1.15:1.75)) {
    a._mv=1; a.m='pal'; const v=g?5.4:clamp(1.4+d*1.7,2.2,9.5), ox=a.x, oz=a.z;
    if (clear(a.x,a.z,x,z)) { a._p=null; const s=Math.min(d,v*dt); a.x+=(x-a.x)/d*s; a.z+=(z-a.z)/d*s; a.r=Math.atan2(x-ox,z-oz); }
    else { a._rt=(a._rt||0)-dt; if (a._rt<=0||!a._p||!a._p.length) { a._rt=.5; go(a,x,z); } stepTo(a,v,dt); }
    a._stk=dist(ox,oz,a.x,a.z)<v*dt*.2?(a._stk||0)+dt:0;
  } else { a._mv=0; a._stk=0; a._p=null; if (a.m==='pal') { a.r=Math.atan2(p.x-a.x,p.z-a.z); if (a._t<=0) { a.m='show'; a._t=3.4; } } else if (a._t<=0) { a.m='pal'; a._t=rnd(6,12); } }
  if (S.phase==='open' && (a._fd=(a._fd??rnd(30,55))-dt)<=0) { a._fd=rnd(40,70); const v=2+S.lvl; pay(S,v,a.x,a.z); ev(S,'found',a.x,a.z,[a.bud,a.n,v]); }
}
/* --- eventos sorpresa: en cualquier momento del día, uno al azar --- */
const EVT = { rain:{n:'Rainy day',d:'More people come inside!'}, snow:{n:'Snow and gifts',d:'Catch the gifts!',g:5}, stars:{n:'Starry night',d:'Catch the stars!',g:2.6}, rainbow:{n:'Rainbow',d:'Customers pay more!'}, coins:{n:'Coin shower',d:'Catch the coins!',g:1.3}, bday:{n:'Birthday party',d:'Everyone is happy!'}, music:{n:'Music time',d:'Everybody dance!'} };
const EVT_T = 42, evMore = S => !S.evt?0:S.evt.k==='rain'?.4:S.evt.k==='music'?.35:0, evPay = S => S.evt&&S.evt.k==='rainbow'?1.25:1;
function startEvent(S,k) {
  if (!k) { const L=Object.keys(EVT).filter(q=>!(S._evl||[]).includes(q)); k=pick(L); } const o={k};
  if (k==='bday') { const a=pick(S.cats.filter(a=>!a.sold&&a.m!=='adopt')); if (!a) return startEvent(S,'rainbow'); o.i=a.i; o.n=a.n; for (const c of S.cats) c.l=Math.min(100,c.l+30); }
  S._evl=[k,...(S._evl||[])].slice(0,3); S.evt=o; S._evt=EVT_T; S._dt=1.6; ev(S,'evt',0,0,o);
}
function endEvent(S) { const o=S.evt; S.evt=null; S._evt=rnd(40,80); if (o&&o.k==='bday') { const a=S.cats.find(a=>a.i===o.i); if (a&&S.phase==='open') { const v=15+5*S.lvl; pay(S,v,a.x,a.z); ev(S,'bdayend',a.x,a.z,[a.n,v]); } } }
function stepEvents(S,dt) {
  for (const g of S.drops) { g._t+=dt; if (g._t<.8) continue; let w=0; for (const id in S.players) { const p=S.players[id]; if (!p.off&&dist(p.x,p.z,g.x,g.z)<.85) { w=+id; break; } } if (!w) { const a=S.cats.find(a=>a.bud&&!a.by&&dist(a.x,a.z,g.x,g.z)<.5); if (a) w=a.bud; }
    if (w) { g._t=99; const L=Object.keys(CLO).filter(k=>!S.clo[k]&&CLO[k].l<=S.lvl+2&&CLO[k].c<=250); if (g.k==='gift'&&L.length&&Math.random()<.35) { const k=pick(L); S.clo[k]=1; ev(S,'got',g.x,g.z,[w,'gift',0,k]); } else { const v=g.k==='gift'?12+4*S.lvl:g.k==='star'?5+2*S.lvl:2+S.lvl; pay(S,v,g.x,g.z); ev(S,'got',g.x,g.z,[w,g.k,v]); } } }
  if (S.drops.some(g=>g._t>16)) S.drops=S.drops.filter(g=>g._t<=16);
  if (S.phase!=='open') { if (S.evt) endEvent(S); if (S.drops.length) S.drops=[]; return; }
  S._evt-=dt; if (!S.evt) { if (S._evt<=0 && S.t>22) startEvent(S); return; } if (S._evt<=0) return endEvent(S);
  const o=EVT[S.evt.k]; if (o.g && S._evt>8 && (S._dt-=dt)<=0 && S.drops.length<14) { S._dt=o.g*rnd(.7,1.3)/(1+.3*(Object.keys(S.players).length-1)); const p=pick(Object.values(S.players)); for (let n=0;n<14;n++) { const a=rnd(0,6.283), r=rnd(1.4,4.6), x=p.x+Math.sin(a)*r, z=p.z+Math.cos(a)*r; if (outside(z)!==outside(p.z)||Math.abs(x)>CITY.x-1||z>CITY.z-1||z<-6*K||blocked(x,z,.25)||!clear(p.x,p.z,x,z)) continue; S.drops.push({i:nid++,k:S.evt.k==='coins'?'coin':S.evt.k==='snow'?'gift':'star',x:+x.toFixed(2),z:+z.toFixed(2),_t:0}); break; } }
}
