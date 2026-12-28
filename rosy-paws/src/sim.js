/* ===== Rosy Paws: reglas del juego. Corre en la compu del anfitrión; los amigos reciben el estado ===== */
const rnd=(a,b)=>a+Math.random()*(b-a), pick=a=>a[Math.random()*a.length|0], clamp=(v,a,b)=>Math.max(a,Math.min(b,v)), dist=(a,b,c,d)=>Math.hypot(a-c,b-d), num=v=>typeof v==='number'&&isFinite(v);
const int=(v,a,b)=>Number.isInteger(v)&&v>=a&&v<=b;

/* --- catálogo --- */
const SPEC={ cat:{n:'cat',N:'Cat',fee:40,l:1}, dog:{n:'dog',N:'Dog',fee:45,l:1}, bunny:{n:'bunny',N:'Bunny',fee:50,l:2}, guinea:{n:'guinea pig',N:'Guinea pig',fee:60,l:3}, alpaca:{n:'alpaca',N:'Alpaca',fee:90,l:5}, pony:{n:'pony',N:'Pony',fee:130,l:7} };
const KINDS=Object.keys(SPEC);
/* lo que necesita cada animal. ok(v) dice si la familia lo cumple; miss es lo que cuenta la postal */
const NEED={ yard:{n:'Needs a garden to run',ok:v=>v.home==='yard',miss:'misses having a garden'}, time:{n:'Hates being alone all day',ok:v=>v.time!=='away',miss:'feels alone all day'},
  quiet:{n:'Needs a quiet home',ok:v=>v.fam==='alone'||v.fam==='granny',miss:'gets scared of the noise'}, solo:{n:'Wants to be the only pet',ok:v=>v.fam!=='dog'&&v.fam!=='cat',miss:'does not get along with the other pet'},
  buddy:{n:'Loves kids and other pets',ok:v=>v.fam==='kids'||v.fam==='dog'||v.fam==='cat',miss:'has nobody to play with'} };
const FACT={ home:{yard:'House with a garden',flat:'Small apartment, no garden'}, time:{home:'At home all day',eve:'At home every evening',away:'Away from home all day'},
  fam:{kids:'Two little kids',alone:'Lives alone, very calm',granny:'Lives with grandma, very calm',dog:'Has a big dog',cat:'Has another cat'},
  past:{long:'Had a dog for 12 years',vet:'Always goes to the vet',first:'This is the first pet',lost:'Lost three pets this year',gave:'Gave away the last two pets',sick:'Never took a pet to the vet'} };
const PASTBAD=['lost','gave','sick'];
/* por qué quiere adoptar. bad = mala señal */
const PLAN={ life:{n:'I want a friend for life!'}, corner:{n:'I made a cozy corner at home.'}, always:{n:'I have loved animals since I was little.'}, walk:{n:'We will play together every day.'}, photos:{n:'I will send you photos every month!'},
  party:{n:'I only need it for a party this weekend.',bad:1}, rain:{n:'It will sleep outside, even in the rain.',bad:1}, bored:{n:'If I get bored, I will give it away.',bad:1}, photo:{n:'I just want it for my photos.',bad:1}, quick:{n:'No questions, please. I am in a hurry.',bad:1}, sell:{n:'How much could I sell it for?',bad:1}, trip:{n:'I travel tomorrow. Give it to me now.',bad:1} };
const isBad=v=>!!PLAN[v.plan].bad||PASTBAD.includes(v.past);
/* cartas malas: gone = no vuelve; si no, regresa lastimado o triste */
const FATE={ sickdied:{t:'{p} got very sick. {v} never went to the vet. {p} died.',gone:1,h:'Sad news'}, poison:{t:'{p} ate something bad on the street and died.',gone:1,h:'Sad news'}, cold:{t:'{p} slept outside in the rain and the cold. {p} died.',gone:1,h:'Sad news'}, car:{t:'{v} left the door open. A car hit {p}. {p} died.',gone:1,h:'Sad news'},
  peru:{t:'{v} took {p} to Peru. Nobody ever heard from them again.',gone:1,h:'{p} is gone'}, ran:{t:'{p} ran away and nobody went to look. {p} is lost.',gone:1,h:'{p} is lost'}, sold:{t:'{v} sold {p} at a market. Nobody knows who has {p} now.',gone:1,h:'{p} was sold'},
  hurt:{t:'{p} fell from a balcony and got hurt. A neighbor brought {p} back.',h:'{p} is hurt',ill:1}, bite:{t:'{v} left {p} alone with a big dog. {p} is hurt and came back.',h:'{p} is hurt',ill:1}, thin:{t:'{v} forgot to feed {p}. {p} came back thin and sick.',h:'{p} is back',ill:1}, box:{t:'{v} left {p} in a box on the street. {p} is back at our door.',h:'{p} is back'} };
const FOR={rain:['cold','sickdied','thin'],party:['box','ran','poison'],bored:['sold','box','peru'],photo:['ran','hurt','thin'],quick:['peru','sold','car'],sell:['sold','sold','peru'],trip:['peru','peru','ran'],lost:['ran','car','bite'],gave:['sold','box','peru'],sick:['sickdied','poison','thin']};
const BEDS=[{n:'Cushion',p:40,l:1},{n:'Cloud bed',p:110,l:2},{n:'Strawberry',p:220,l:3},{n:'Seashell',p:380,l:4},{n:'Canopy bed',p:620,l:6},{n:'Castle bed',p:1000,l:8}];
const UPS={ kitchen:{n:'Better food',d:'Pets stay full for longer',p:180,l:2}, spa:{n:'Bubble spa',d:'Baths are twice as fast',p:150,l:1}, clinic:{n:'Modern clinic',d:'Everything at the vet is faster',p:260,l:2}, toys:{n:'Big playground',d:'Pets run and play less often',p:240,l:3},
  sofa:{n:'Heart sofa',d:'Families wait longer',p:220,l:3}, row2:{n:'Second kennel row',d:'Space for 6 more kennels',p:500,l:4}, garden:{n:'Rose garden',d:'More people visit. See it from the windows!',p:450,l:4}, vol:{n:'Volunteer',d:'She brings food and water by herself',p:900,l:6} };
const STYLE={ wall:[{n:'Hearts',p:0},{n:'Lilac stripes',p:60},{n:'Pink gingham',p:80},{n:'Mint dots',p:80},{n:'Little stars',p:120},{n:'Roses',p:160}],
  floor:[{n:'Pink checks',p:0},{n:'Blush wood',p:70},{n:'Heart tiles',p:110},{n:'Lilac marble',p:150},{n:'Fluffy carpet',p:180}],
  curt:[{n:'Pink',p:0,c:'#ff8fbe'},{n:'Lilac',p:50,c:'#c3a0ee'},{n:'Peach',p:50,c:'#ffb59a'},{n:'Mint',p:50,c:'#9ddcc8'},{n:'White lace',p:90,c:'#fffafd'},{n:'Raspberry',p:90,c:'#e0447f'}] };
const DECO={ rug:{n:'Heart rug',p:50}, lights:{n:'Fairy lights',p:70}, flowers:{n:'Window flowers',p:90}, bear:{n:'Giant teddy',p:180}, balloons:{n:'Balloon arch',p:220}, chand:{n:'Chandelier',p:400} };
const PNAMES='Luna,Coco,Bella,Mimi,Kira,Lola,Nube,Miel,Perla,Nala,Rosie,Daisy,Peach,Bonnie,Toffee,Cookie,Mochi,Honey,Pearl,Ruby,Sugar,Maple,Poppy,Olive,Pepper,Biscuit,Muffin,Candy,Willow,Teddy,Bubbles,Berry,Cherry,Pudding,Waffle,Clover,Star,Snow,Cinnamon,Marble'.split(',');
const VNAMES='Ana,Sofia,Valeria,Camila,Emma,Julia,Grace,Mateo,Diego,Clara,Lucia,Marta,Nora,Alice,Leo,Hugo,Elena,Paula,Rosa,Iris,Tom,Max,Zoe,Eva,Carla,Andrea,Bruno,Vera,Noah,Lily'.split(',');

/* --- lugar: clínica | cuidados | jaulitas | recepción | patio --- */
const X0=-19, X1=15, X2=25, DOORX=10.5, DOORZ=-5, ROOMS=[{k:'vet',n:'Vet clinic',a:-19,b:-13},{k:'care',n:'Bath & kitchen',a:-13,b:-6},{k:'ken',n:'Kennels',a:-6,b:6},{k:'rec',n:'Reception',a:6,b:15},{k:'yard',n:'Play yard',a:15,b:25}];
const DESK={x:13.05,z:-2.3}, FOOD={x:-7.75,z:-4.45}, SINK={x:-9.85,z:-4.45}, WASH={x:-11.8,z:-4.45}, TUB={x:-9.6,z:3}, TABLE={x:-16,z:-.9}, PHOTO={x:7.05,z:-4.2}, MEET={x:12.2,z:3.2}, SOFA={x:6.75,z:3.4}, RECO=[[-17.7,3.7],[-15.3,3.7]], YARD={x:20,z:0};
const BASK=[[8.9,-3.9],[8.9,-2.9],[12.2,-4.2],[8.9,-1.9]];
const SLOT=[...[-1,1,-3,3,-5,5].map(x=>[x,-3.9]),...[-1,1,-3,3,-5,5].map(x=>[x,3.9])], front=i=>[SLOT[i][0],i<6?-2.3:2.3], stand=i=>[SLOT[i][0]+.6,i<6?-2.3:2.3];
const QUEUE=[[11.9,-2.3],[11.2,-1.2],[10.1,-1.2]], PATH=[[19,-14.5],[DOORX,-12.5],[DOORX,-5.6],[DOORX,-4]];
const DAY=270, isNight=S=>S.t>.82, roomAt=x=>ROOMS.find(r=>x<r.b)||ROOMS[4];
const slotOpen=(S,i)=>i<6||!!S.up.row2, bedsN=S=>S.beds.filter(b=>b>=0).length, slotsN=S=>S.up.row2?12:6;
const HOME=['idle','walk','sleep'], home=a=>a.in&&HOME.includes(a.m);                 /* está en su jaulita */
const STEP=[{k:'exam',n:'Check-up',d:1.8},{k:'vax',n:'Vaccine',d:1.2},{k:'chip',n:'Microchip',d:1.2}];
const ready=a=>a.h>=3&&a.vt>=3&&!a.ill&&!['basket','leave'].includes(a.m);
const NK=['f','q','k','w','e','l'];                                                   /* comida, agua, jaula limpia, baño, paseo, cariño */
const need=a=>{ if (a.ill||a.vt<3) return 'v'; let b='',m=35; for (const k of NK) if (a[k]<m) { m=a[k]; b=k; } return b; };
const charm=S=>S.deco.length+['wall','floor','curt'].filter(k=>S.look[k]>0).length, stars=S=>S.rep/20, xpFor=l=>14+l*14;
const badness=(nd,v)=>nd.filter(k=>!NEED[k].ok(v)).length+(isBad(v)?2:0);
const feeOf=(S,a)=>Math.round((SPEC[a.s].fee+a.h*5+a.tr*8+(a.ph?12:0)+Math.max(0,S.beds[a.bed]||0)*5)*(1+charm(S)*.04));
const LEASH=['dog','alpaca','pony'];

function obst(S) {
  const o=[[DESK.x,DESK.z,.5,1],[FOOD.x,FOOD.z,1.05,.45],[SINK.x,SINK.z,.75,.45],[WASH.x,WASH.z,.95,.45],[TUB.x,TUB.z,1.05,.6],[TABLE.x,TABLE.z,.95,.5],[-16.6,-4.5,1.6,.4],[PHOTO.x,PHOTO.z-.45,.85,.25],[SOFA.x,SOFA.z,.45,.95],[0,-3.95,6,1.02],[-16.5,3.95,2.45,1.02],[X1,-3.05,.2,1.95],[X1,3.05,.2,1.95]];
  if (S.up.row2) o.push([0,3.95,6,1.02]); if (S.deco.includes('bear')) o.push([14.2,4.3,.5,.45]); for (const x of [-13,-6,6]) o.push([x,-3.4,.1,1.6],[x,3.6,.1,1.4]); o.push([18,-3.4,1.1,.45],[22.6,-3,.95,.8]);
  return o;
}
function collide(S,x,z,r=.32) {
  for (let k=0;k<3;k++) for (const [a,b,w,d] of obst(S)) { const dx=x-a, dz=z-b, ox=w+r-Math.abs(dx), oz=d+r-Math.abs(dz); if (ox>0&&oz>0) { if (ox<oz) x+=dx<0?-ox:ox; else z+=dz<0?-oz:oz; } }
  return [clamp(x,X0+.45,X2-.5),clamp(z,DOORZ+.5,4.75)];
}
/* camino que rodea muebles y jaulas */
function route(S,x0,z0,x1,z1) {
  const G=.4, W=111, H=25, X=i=>X0+i*G, Z=j=>-4.8+j*G, cl=(x,z)=>[clamp(Math.round((x-X0)/G),0,W-1),clamp(Math.round((z+4.8)/G),0,H-1)], O=obst(S);
  const bad=(x,z)=>x<X0+.4||x>X2-.45||z<-4.6||z>4.8||O.some(([a,b,w,d])=>Math.abs(x-a)<w+.31&&Math.abs(z-b)<d+.31), free=(x0,z0,x1,z1)=>{ const n=Math.ceil(dist(x0,z0,x1,z1)/.15); for (let i=1;i<n;i++) if (bad(x0+(x1-x0)*i/n,z0+(z1-z0)*i/n)) return false; return true; };
  [x1,z1]=collide(S,x1,z1,.34); if (free(x0,z0,x1,z1)) return [[x1,z1]];
  const [a,b]=cl(x0,z0), [c,d]=cl(x1,z1), prev=new Int32Array(W*H).fill(-2), Q=[c+d*W]; prev[Q[0]]=-1;
  for (let h=0;h<Q.length;h++) { const u=Q[h], i=u%W, j=u/W|0; if (i===a&&j===b) break; for (const [p,q] of [[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]]) { const e=i+p, f=j+q, w=e+f*W; if (e<0||f<0||e>=W||f>=H||prev[w]!==-2) continue; if (!(e===a&&f===b)&&bad(X(e),Z(f))) continue; prev[w]=u; Q.push(w); } }
  if (prev[a+b*W]===-2) return [[x1,z1]]; const P=[]; for (let u=prev[a+b*W];u>=0;u=prev[u]) P.push([X(u%W),Z(u/W|0)]); P.push([x1,z1]);
  const R=[]; let q=[x0,z0], i=0; while (i<P.length) { let j=P.length-1; while (j>i&&!free(q[0],q[1],...P[j])) j--; R.push(q=P[j]); i=j+1; } return R;
}

/* --- partida --- */
const ev=(S,...a)=>S._ev.push(a);
function newPet(S,s) {
  const L=KINDS.filter(k=>SPEC[k].l<=S.lvl); s=s||(S.first<2?['cat','dog'][S.first]:pick(L)); S.first++;
  const used=S.pets.map(a=>a.n), nm=PNAMES.filter(n=>!used.includes(n)); let K=Object.keys(NEED); const nd=[];
  if ((s==='pony'||s==='alpaca'||s==='dog'&&Math.random()<.4)) nd.push('yard'); else nd.push(pick(K));
  if (S.lvl>=3&&Math.random()<.55) { K=K.filter(k=>!nd.includes(k)&&!(k==='buddy'&&(nd.includes('quiet')||nd.includes('solo')))&&!((k==='quiet'||k==='solo')&&nd.includes('buddy'))&&!(k==='solo'&&nd.includes('quiet'))); nd.push(pick(K)); }
  return {i:S.nid++,n:pick(nm.length?nm:PNAMES),s,c:Math.random()*4|0,b:Math.random()*6|0,nd,bed:-1,f:rnd(20,30),q:rnd(18,30),w:rnd(24,60),l:rnd(20,45),e:rnd(40,80),k:100,h:0,vt:0,ill:0,tr:0,ph:0,bl:0,in:0,x:0,z:0,r:0,m:'basket',by:0};
}
const freeBeds=S=>{ const u=S.pets.map(a=>a.bed); return S.beds.map((b,i)=>i).filter(i=>S.beds[i]>=0&&!u.includes(i)); };
const SAVE=['day','t','money','xp','lvl','rep','beds','up','look','own','deco','album','homes','nid','first','post'];
function newGame(o) {
  const S={v:2,day:1,t:.1,money:100,xp:0,lvl:1,rep:50,beds:Array(12).fill(-1),up:{},look:{wall:0,floor:0,curt:0},own:{wall:[0],floor:[0],curt:[0]},deco:[],pets:[],vis:[],post:[],album:[],homes:0,nid:1,first:0,players:{},vol:null,_ev:[],_arr:1,_vis:25};
  S.beds[0]=S.beds[1]=0; if (o) { for (const k of [...SAVE,'pets']) S[k]=JSON.parse(JSON.stringify(o[k])); for (const a of S.pets) { a.by=0; if (a.m!=='basket') toCage(S,a); } S._arr=6; }
  return S;
}
function toCage(S,a) { if (a.bed<0) { const f=freeBeds(S); a.bed=f.length?f[0]:-1; } a.m='idle'; a.by=0; a.in=a.bed>=0?1:0; if (a.in) { a.x=SLOT[a.bed][0]; a.z=SLOT[a.bed][1]; } a._w=1.5; }
const saveOf=S=>{ const o={v:2}; for (const k of SAVE) o[k]=S[k]; o.pets=S.pets.filter(a=>a.m!=='leave'); return JSON.parse(JSON.stringify(o,(k,v)=>k[0]==='_'?undefined:typeof v==='number'&&v%1?Math.round(v*100)/100:v)); };
const okPet=a=>a&&Object.hasOwn(SPEC,a.s)&&typeof a.n==='string'&&Array.isArray(a.nd)&&a.nd.every(k=>NEED[k])&&['i','c','b','bed','h','vt','ill','tr','x','z',...NK].every(k=>num(a[k])), okPet0=a=>a&&Object.hasOwn(SPEC,a.s)&&num(a.c)&&num(a.b);
const okSave=o=>!!(o&&typeof o==='object'&&o.v===2&&['day','t','money','xp','lvl','rep','homes','nid','first'].every(k=>num(o[k]))&&Array.isArray(o.beds)&&o.beds.length===12&&o.beds.every(b=>int(b,-1,5))&&o.up&&o.look&&['wall','floor','curt'].every(k=>int(o.look[k],0,STYLE[k].length-1)&&Array.isArray(o.own?.[k]))&&Array.isArray(o.deco)&&o.deco.every(k=>DECO[k])&&Array.isArray(o.album)&&o.album.every(okPet0)&&Array.isArray(o.pets)&&o.pets.every(okPet)&&Array.isArray(o.post)&&o.post.every(q=>q&&okPet(q.a)&&num(q.t)));
function addPlayer(S,id,o) { S.players[id]={n:String(o.n||'Friend').slice(0,14),c:int(o.c,0,7)?o.c:3,x:rnd(7.6,9),z:.6,r:0,mv:0,carry:null,act:null}; ev(S,'join',0,0,S.players[id].n); }
const byId=(S,i)=>S.pets.find(a=>a.i===i);
/* camina solo hasta su jaulita */
function goHome(S,a) { a.by=0; if (a.bed<0) { const f=freeBeds(S); if (f.length) a.bed=f[0]; } if (a.bed<0) { a.m='idle'; a.in=0; a._w=2; return; } a.m='home'; a.in=0; a._p=route(S,a.x,a.z,...front(a.bed)); a._t=0; }
function letGo(S,id) { const p=S.players[id]; if (!p) return; if (p.carry&&p.carry.t==='pet') { const a=byId(S,p.carry.i); if (a) { [a.x,a.z]=collide(S,p.x+Math.sin(p.r)*.5,p.z+Math.cos(p.r)*.5,.3); goHome(S,a); } } p.carry=null; }
function dropPlayer(S,id) { const p=S.players[id]; if (!p) return; if (p.act) { const a=byId(S,p.act.id); p.act=null; if (a&&a.by===id) { a.by=0; if (a.m==='bath'||a.m==='pose') goHome(S,a); else if (a.m!=='table') a.m='idle'; } } letGo(S,id); for (const v of S.vis) if (v.by===id) { v.by=0; v.m='wait'; } delete S.players[id]; ev(S,'left',0,0,p.n); }

/* todo lo que se le puede hacer a un animal que tienes al lado */
const DO={ clean:{l:'Clean the kennel',ic:'poop',d:1.6,k:'k'}, cuddle:{l:'Cuddle',ic:'heart',d:1.3,k:'l'}, brush:{l:'Brush',ic:'brush',d:1.5}, play:{l:'Play ball',ic:'ball',d:1.6}, train:{l:'Teach a trick',ic:'train',d:1.8}, out:{l:'Take out',ic:'leash'} };
const near=(S,p)=>{ let b=null,m=9; for (const a of S.pets) { if (a.by||['leave','basket','meet','home'].includes(a.m)) continue; const c=a.in?front(a.bed):[a.x,a.z], d=dist(p.x,p.z,...c)+(a.in?dist(p.x,p.z,a.x,a.z)*.05:0); if (d<(a.in?1.15:1.6)&&d<m) { m=d; b=a; } } return b; };
function findTarget(S,p) {
  const L=[], add=(k,id,l,ic,pr)=>L.push({k,id,l,ic,pr}), D=o=>dist(p.x,p.z,o.x,o.z), cnt=o=>Math.abs(p.x-o.x)<1.05&&p.z<-3.1, a=near(S,p), T=S.pets.find(a=>a.m==='table');
  if (p.carry&&p.carry.t!=='pet') { const t=p.carry.t;
    if (a&&a.in&&t==='food'&&a.f<80) add('give',a.i,'Feed '+a.n,'food',5); if (a&&a.in&&t==='water'&&a.q<80) add('give',a.i,'Give water to '+a.n,'water',5); if (a&&a.in&&t==='blanket'&&!a.bl) add('give',a.i,'Give '+a.n+' a blanket','blanket',5);
    if (t==='food'&&cnt(FOOD)||t==='water'&&cnt(SINK)||t==='blanket'&&cnt(WASH)) add('back',0,'Put it back',t,3);
  } else if (p.carry) { const c=byId(S,p.carry.i); if (!c) return null;
    if (D(TABLE)<1.75&&!T&&(c.vt<3||c.ill)) add('table',c.i,'Put '+c.n+' on the table','vet',9);
    if (D(TUB)<2&&c.w<85&&!S.pets.some(q=>q.m==='bath')) add('bath',c.i,'Give '+c.n+' a bath','tub',8);
    if (p.x>X1+.5&&c.e<85) add('run',c.i,'Let '+c.n+' run!','ball',8);
    if (D(PHOTO)<1.7&&!c.ph) add('photo',c.i,'Take a photo of '+c.n,'photo',7);
    add('put',c.i,c.bed>=0?'Take '+c.n+' to the kennel':'Let '+c.n+' go','leash',1);
  } else {
    const v=S.vis.find(v=>v.m==='wait'&&v.q===0&&v.at); if (v&&(D(DESK)<1.75||D(v)<1.4)) add('talk',v.i,'Meet '+v.n,'letter',9);
    for (const b of S.pets) if (b.m==='basket'&&!b.by&&D(b)<1.5) add('open',b.i,'Open the basket','basket',8-D(b)*.1);
    if (T&&!T.by&&D(TABLE)<1.8) { const s=T.vt<3?STEP[T.vt]:T.ill?{k:'cure',n:'Medicine'}:null; if (s) add('vet',T.i,s.n+' for '+T.n,s.k,9); }
    if (a&&a.m==='yard') add('play',a.i,'Throw the ball','ball',4);
    else if (a&&a.in&&a.m!=='eat') { const q=need(a); if (q==='v') add('out',a.i,'Take out '+a.n,'leash',7); else if (q==='k') add('clean',a.i,DO.clean.l,'poop',6); else if (q==='w'||q==='e') add('out',a.i,'Take out '+a.n,q==='w'?'tub':'leash',5); else add('cuddle',a.i,'Cuddle '+a.n,'heart',q==='l'?5:1); }
    else if (a&&!a.in&&a.m==='idle') add('out',a.i,'Pick up '+a.n,'leash',4);
    if (cnt(FOOD)) add('food',0,'Take food','food',4); if (cnt(SINK)) add('water',0,'Take water','water',4); if (cnt(WASH)) add('blanket',0,'Take a clean blanket','blanket',4);
  }
  return L.sort((a,b)=>b.pr-a.pr)[0]||null;
}
function xp(S,n) { S.xp+=n; while (S.xp>=xpFor(S.lvl)) { S.xp-=xpFor(S.lvl); S.lvl++; ev(S,'level',0,0,S.lvl); } }
const rep=(S,n)=>{ S.rep=clamp(S.rep+n,5,100); };
function cared(S,a,k,to=100) { const was=a[k]<35, r0=ready(a); a[k]=Math.max(a[k],to); if (was) { a.h=Math.min(5,a.h+1); xp(S,1); ev(S,'heart',a.x,a.z,a.h); } else ev(S,'love',a.x,a.z,0); if (!r0&&ready(a)) ev(S,'ready',a.x,a.z,a.n); }
const START=(S,id,k,a,d,m)=>{ const p=S.players[id]; a.by=id; if (m) a.m=m; p.act={k,id:a.i,t:0,d}; };
/* acción directa sobre el animal: botón principal o rueda de "More" */
function doPet(S,id,k,a) {
  const p=S.players[id]; if (!Object.hasOwn(DO,k)||p.act||p.carry||!a||near(S,p)!==a&&!(k==='play'&&a.m==='yard')) return;
  if (k==='out') { if (a.m==='eat') return; a.by=id; a.m='held'; a.in=0; p.carry={t:'pet',i:a.i}; a.x=p.x; a.z=p.z; ev(S,'voice',a.x,a.z,a.s); return; }
  if (k==='clean'&&!a.in) return; if (k==='train'&&(a.tr>=3||a._tr>0)) return ev(S,'no',0,0,[id,a.tr>=3?a.n+' knows every trick!':a.n+' is tired. Try again soon']);
  a.r=Math.atan2(p.x-a.x,p.z-a.z); START(S,id,k,a,DO[k].d,k==='clean'?'idle':k); if (k!=='clean') ev(S,'voice',a.x,a.z,a.s); else ev(S,'scrub',a.x,a.z,0);
}
function doAct(S,id) {
  const p=S.players[id]; if (!p||p.act) return; const t=findTarget(S,p); if (!t) return; const a=byId(S,t.id);
  if (Object.hasOwn(DO,t.k)) return doPet(S,id,t.k,a);
  if (['food','water','blanket'].includes(t.k)) { p.carry={t:t.k}; ev(S,'pop',p.x,p.z,0); }
  else if (t.k==='back') { p.carry=null; ev(S,'pop',p.x,p.z,0); }
  else if (t.k==='give') { const c=p.carry.t; p.carry=null; if (c==='blanket') { a.bl=1; cared(S,a,'l',Math.min(100,a.l+30)); } else { a.m='eat'; a._e=c==='food'?'f':'q'; a._w=2.2; [a.x,a.z]=[SLOT[a.bed][0]+.1,SLOT[a.bed][1]+(a.bed<6?.35:-.35)]; a.r=a.bed<6?0:Math.PI; ev(S,c==='food'?'pour':'splash2',a.x,a.z,0); } }
  else if (t.k==='open') { const fb=freeBeds(S); if (a.bed<0) a.bed=fb.length?fb[0]:-1; a.m='held'; a.by=id; p.carry={t:'pet',i:a.i}; ev(S,'hello',a.x,a.z,{i:a.i,n:a.n,s:a.s,by:id}); }
  else if (t.k==='put') { letGo(S,id); ev(S,'pop',p.x,p.z,0); }
  else if (t.k==='table') { p.carry=null; a.by=0; a.m='table'; a.x=TABLE.x; a.z=TABLE.z; a.r=0; ev(S,'pop',a.x,a.z,0); }
  else if (t.k==='vet') { const s=a.vt<3?STEP[a.vt]:{k:'cure',d:2}; START(S,id,s.k,a,s.d*(S.up.clinic?.55:1)); ev(S,s.k,a.x,a.z,0); }
  else if (t.k==='bath') { p.carry=null; a.x=TUB.x; a.z=TUB.z; a.r=0; START(S,id,'bath',a,S.up.spa?1.5:3,'bath'); ev(S,'splash',TUB.x,TUB.z,0); }
  else if (t.k==='run') { p.carry=null; a.by=0; a.m='yard'; a._w=0; ev(S,'voice',a.x,a.z,a.s); }
  else if (t.k==='photo') { p.carry=null; a.x=PHOTO.x; a.z=PHOTO.z+.25; a.r=0; START(S,id,'photo',a,1.5,'pose'); }
  else if (t.k==='talk') { const v=S.vis.find(v=>v.i===t.id); v.by=id; v.m='talk'; ev(S,'bell',v.x,v.z,0); }
}
function finish(S,id) {
  const p=S.players[id], c=p.act, a=byId(S,c.id); p.act=null; if (!a) return; a.by=0;
  if (STEP.some(s=>s.k===c.k)) { const r0=ready(a); a.vt++; xp(S,1); ev(S,'done',a.x,a.z,STEP.find(s=>s.k===c.k).n+' done!'); if (c.k==='exam'&&a.ill) ev(S,'done',a.x,a.z,a.n+' needs medicine'); if (!r0&&ready(a)) ev(S,'ready',a.x,a.z,a.n); if (a.vt>=3&&!a.ill) goHome(S,a); }
  else if (c.k==='cure') { a.ill=0; a._im=200; for (const k of NK) a[k]=Math.max(a[k],60); xp(S,2); ev(S,'done',a.x,a.z,a.n+' will rest and get better'); const u=S.pets.filter(q=>q.m==='rec').map(q=>q._b); a._b=u.includes(0)?1:0; if (u.length>=2) goHome(S,a); else { a.m='rec'; [a.x,a.z]=RECO[a._b]; a._w=14; a.r=Math.PI; } }
  else if (c.k==='bath') { a.x=TUB.x+1.5; a.z=TUB.z-.6; ev(S,'clean',a.x,a.z,0); cared(S,a,'w'); goHome(S,a); }
  else if (c.k==='photo') { a.ph=1; xp(S,1); ev(S,'flash',a.x,a.z,a.n); goHome(S,a); }
  else { const y=c.k==='play'&&!a.in; a.m=y?'yard':'idle'; a._w=1.2; if (c.k==='clean') cared(S,a,'k'); if (c.k==='cuddle') cared(S,a,'l'); if (c.k==='brush') { cared(S,a,'l',Math.min(100,a.l+25)); a.w=Math.min(100,a.w+20); } if (c.k==='play') { cared(S,a,'e',Math.min(100,a.e+(y?45:20))); a.l=Math.min(100,a.l+10); } if (c.k==='train') { a.tr++; a._tr=45; xp(S,2); ev(S,'trick',a.x,a.z,[a.n,a.tr]); } }
}
function buy(S,id,k,v) {
  const no=t=>ev(S,'no',0,0,[id,t]), pay=(o,f)=>{ if (S.lvl<(o.l||1)) return no('You need level '+o.l); if (S.money<o.p) return no('You need $'+Math.ceil(o.p-S.money)+' more'); S.money-=o.p; f(); ev(S,'bought',0,0,[id,o.n]); };
  if (k==='bed'&&int(v,0,5)) { let i=SLOT.findIndex((_,j)=>S.beds[j]<0&&slotOpen(S,j)); if (i<0) { let m=9; S.beds.forEach((b,j)=>{ if (slotOpen(S,j)&&b<m) { m=b; i=j; } }); if (m>=v) return no(S.up.row2?'All your beds are nicer than this one':'Every kennel is full. Open the second row!'); }
    pay(BEDS[v],()=>{ S.beds[i]=v; for (const a of S.pets) if (a.bed<0&&a.m!=='leave') { a.bed=i; if (a.m==='idle') goHome(S,a); break; } ev(S,'built',SLOT[i][0],SLOT[i][1],0); }); }
  else if (k==='up'&&Object.hasOwn(UPS,v)&&!S.up[v]) pay(UPS[v],()=>{ S.up[v]=1; ev(S,'built',DOORX,-1,1); });
  else if (k==='deco'&&Object.hasOwn(DECO,v)&&!S.deco.includes(v)) pay(DECO[v],()=>S.deco.push(v));
  else if (Object.hasOwn(STYLE,k)&&int(v,0,STYLE[k].length-1)) { if (S.own[k].includes(v)) S.look[k]=v; else pay(STYLE[k][v],()=>{ S.own[k].push(v); S.look[k]=v; }); }
}
const canGo=a=>ready(a)&&!a.by&&!['meet','table','bath','pose'].includes(a.m);
/* tu decisión: sin animal es "hoy no" */
function decide(S,id,vid,pid) {
  const v=S.vis.find(v=>v.i===vid); if (!v||v.by!==id||v.m!=='talk') return; const R=S.pets.filter(canGo);
  if (!pid) {
    const bad=isBad(v), fit=R.some(a=>badness(a.nd,v)===0); leave(S,v); v.sad=bad||fit?1:0;
    if (bad) { rep(S,3); xp(S,3); ev(S,'said',v.x,v.z,[id,'Good call! That was not a safe home.',1]); } else if (fit) { rep(S,-3); ev(S,'said',v.x,v.z,[id,v.n+' was a good family. Look at the pictures!',0]); } else { xp(S,2); ev(S,'said',v.x,v.z,[id,'Good idea. That was not the right home.',1]); }
    return;
  }
  const a=R.find(a=>a.i===pid); if (!a) return; const b=badness(a.nd,v), $=feeOf(S,a); S.money+=$; xp(S,4); leave(S,v); v.pet=a.i; a.m='leave'; a.vi=v.i; const pos=a.in?front(a.bed):[a.x,a.z]; a.x=v.x-.9; a.z=v.z+.5; a.in=0; a.bed=-1; a.by=0; ev(S,'adopt',v.x,v.z,[a.n,v.n,$]);
  let fate=''; if (b>1) fate=isBad(v)?pick(FOR[PASTBAD.includes(v.past)&&(!PLAN[v.plan].bad||Math.random()<.5)?v.past:v.plan]):pick(['box','hurt','ran','thin']);
  const why=(NEED[a.nd.find(k=>!NEED[k].ok(v))]||{}).miss||'';
  S.post.push({t:rnd(30,50),v:v.n,k:v.k,res:b===0?2:b===1?1:0,fate,why,$:Math.round($*.5),a:{...JSON.parse(JSON.stringify(a)),m:'basket',by:0}});
}
function leave(S,v) { v.by=0; v.m='out'; v._p=[...route(S,v.x,v.z,DOORX,-4),[DOORX,-5.6],[DOORX,-12.5],[19,-14.5]]; }
/* conocerse antes: el animal muestra si se siente bien con esa familia */
function meet(S,id,vid,pid) { const v=S.vis.find(v=>v.i===vid), a=S.pets.find(a=>a.i===pid&&canGo(a)); if (!v||v.by!==id||v.m!=='talk'||!a||v.met[pid]) return; v.by=0; v.m='meet'; v.mp=pid; v._w=5; v._p=route(S,v.x,v.z,MEET.x+.7,MEET.z); a.m='meet'; a.in=0; a.by=0; const f=a.bed>=0?front(a.bed):[a.x,a.z]; [a.x,a.z]=f; a._p=route(S,...f,MEET.x-.6,MEET.z); a._t=0; }
function handle(S,id,m) {
  const p=S.players[id]; if (!p||!m) return;
  if (m.t==='p') { if (num(m.x)&&num(m.z)&&!p.act) { [p.x,p.z]=collide(S,m.x,m.z); p.r=num(m.r)?m.r:0; p.mv=m.mv?1:0; } else p.mv=0; }
  else if (m.t==='a') doAct(S,id);
  else if (m.t==='do') doPet(S,id,m.k,byId(S,m.i));
  else if (m.t==='buy') buy(S,id,m.k,m.v);
  else if (m.t==='dec') decide(S,id,m.v,m.p);
  else if (m.t==='meet') meet(S,id,m.v,m.p);
  else if (m.t==='later') { for (const v of S.vis) if (v.by===id) { v.by=0; v.m='wait'; } }
  else if (m.t==='name') { const a=byId(S,m.i), n=typeof m.n==='string'?m.n.replace(/[^\p{L}\p{N} ]/gu,'').trim().slice(0,12):''; if (a&&n) a.n=n; }
  else if (m.t==='em'&&int(m.k,1,4)) { p.em=m.k; p._em=2.6; }
}
function newVisitor(S) {
  const R=S.pets.filter(ready), aim=R.length?pick(R):null; let v;
  for (let n=0;n<40;n++) { v={home:Math.random()<.5?'yard':'flat',time:pick(['home','eve','away']),fam:pick(['kids','alone','granny','dog','cat']),plan:'life',past:'first'}; if (!aim||Math.random()>.62||badness(aim.nd,v)===0) break; }
  const red=Math.random()<.3&&S.homes>0, w=Math.random(); v.plan=pick(Object.keys(PLAN).filter(k=>!!PLAN[k].bad===(red&&w<.65))); v.past=pick(Object.keys(FACT.past).filter(k=>PASTBAD.includes(k)===(red&&w>.4)));
  /* recorre las jaulitas antes de decidir a quién quiere */
  const inn=S.pets.filter(a=>a.in&&a.bed>=0), T=inn.sort(()=>Math.random()-.5).slice(0,3); if (aim&&aim.in&&!T.includes(aim)) T.splice(T.length>2?2:T.length,1,aim); const just=!aim||Math.random()<.22, u=S.vis.map(q=>q.n);
  return Object.assign(v,{i:S.nid++,n:pick(VNAMES.filter(n=>!u.includes(n))),k:Math.random()*1e4|0,fav:just||!aim?0:aim.i,just:just?1:0,tour:T.map(a=>a.i),x:PATH[0][0],z:PATH[0][1],r:0,m:'in',q:0,pat:100,by:0,mv:1,at:0,met:{},_p:PATH.slice(1)});
}
function walk(o,x,z,sp,dt) { const d=dist(o.x,o.z,x,z); if (d<.06) { o.mv=0; return true; } const k=Math.min(d,sp*dt); o.r=Math.atan2(x-o.x,z-o.z); o.x+=(x-o.x)/d*k; o.z+=(z-o.z)/d*k; o.mv=1; return d-k<.06; }
const trail=(o,sp,dt)=>{ if (!o._p||!o._p.length) { o.mv=0; return true; } if (walk(o,...o._p[0],sp,dt)) o._p.shift(); if (!o._p.length) { o.mv=0; return true; } return false; };

function step(S,dt) {
  S.t+=dt/DAY; if (S.t>=1) { S.t-=1; S.day++; const g=10+Math.round(stars(S)*6); S.money+=g; ev(S,'day',0,0,[S.day,g]); }
  const fb=freeBeds(S), bk=S.pets.filter(a=>a.m==='basket').length; S._arr-=dt;
  if (S._arr<=0) { S._arr=rnd(20,32); if (fb.length&&bk<4) { const a=newPet(S); if (S.lvl>=2&&Math.random()<.25) a.ill=1; basket(S,a,fb[0]); ev(S,'arrive',a.x,a.z,0); if (S.first<2) S._arr=30; } }
  S._vis-=dt; if (S._vis<=0) { S._vis=rnd(20,30)-S.rep*.08-(S.up.garden?6:0); if (S.vis.filter(v=>v.m!=='out').length<4&&!isNight(S)&&S.pets.some(a=>a.in)&&(S.pets.some(ready)||Math.random()<.35)) { S.vis.push(newVisitor(S)); ev(S,'visitor',DOORX,-5,0); } }
  let q=0; for (const v of S.vis) if (['wait','talk'].includes(v.m)) v.q=q++;
  for (const v of [...S.vis]) {
    if (v.m==='in') { if (trail(v,1.9,dt)) { v.m='tour'; v._w=0; v._p=null; } }
    else if (v.m==='tour') { v.look=0; if (v._go) { if (trail(v,1.9,dt)) { const a=byId(S,v.tour[0]); if (a&&a.in) { v.r=a.bed<6?Math.PI:0; v.look=a.i===v.fav?2:1; } v._w-=dt; if (v._w<=0||!a||!a.in) { v._go=0; v.tour.shift(); } } }
      else { const a=byId(S,v.tour[0]); if (a&&a.in) { const f=front(a.bed); v._p=route(S,v.x,v.z,f[0]+rnd(-.25,.25),f[1]+(a.bed<6?.55:-.55)); v._go=1; v._w=a.i===v.fav?4.5:rnd(2.5,4); } else if (v.tour.length) v.tour.shift(); else if (v.just) { const g=5+Math.round(stars(S)*2); S.money+=g; ev(S,'tip',v.x,v.z,g); leave(S,v); } else { v.m='wait'; v.q=9; v._q=-1; } } }
    else if (v.m==='wait') { if (v._q!==v.q) { v._q=v.q; v._p=route(S,v.x,v.z,...QUEUE[Math.min(2,v.q)]); } v.at=trail(v,1.9,dt)?1:0; if (v.at) { v.r=v.q?1:1.57; if (v.q===0) v.pat-=dt*(S.up.sofa?.6:1); if (v.pat<=0) { leave(S,v); v.sad=1; rep(S,-2); ev(S,'tired',v.x,v.z,v.n); } } }
    else if (v.m==='talk') { v.mv=0; const p=S.players[v.by]; if (p) v.r=Math.atan2(p.x-v.x,p.z-v.z); else { v.by=0; v.m='wait'; } }
    else if (v.m==='meet') { const a=byId(S,v.mp); if (!a||a.m!=='meet') { v.m='wait'; v._q=-1; continue; } const u=trail(v,1.9,dt); if (u&&!a._p.length) { v.r=-1.57; a.r=1.57; const b=badness(a.nd,v); if (v._w===5) ev(S,'voice',a.x,a.z,a.s); v._w-=dt; v.mood=b===0?2:b===1?1:0; if (v._w<=0) { v.met[a.i]=v.mood+1; v.mood=undefined; ev(S,'met',a.x,a.z,[a.n,v.n,b===0?2:b===1?1:0]); goHome(S,a); v.m='wait'; v._q=-1; v.pat=Math.max(v.pat,50); } } }
    else if (v.m==='out') { const a=v.pet&&byId(S,v.pet); if (a&&dist(a.x,a.z,v.x,v.z)>1.7) { v.mv=0; v.r=Math.atan2(a.x-v.x,a.z-v.z); } else if (trail(v,1.8,dt)) { S.vis.splice(S.vis.indexOf(v),1); if (a) S.pets.splice(S.pets.indexOf(a),1); } }
  }
  for (const o of [...S.post]) { o.t-=dt; if (o.t>0) continue; S.post.splice(S.post.indexOf(o),1); const a=o.a, F=FATE[o.fate], put=x=>{ S.album.push({n:a.n,s:a.s,c:a.c,b:a.b,v:o.v,k:o.k,ok:x}); if (S.album.length>90) S.album.shift(); };
    if (o.res===2) { S.homes++; put(2); S.money+=o.$; rep(S,5); xp(S,6); } else if (o.res===1) { S.homes++; put(1); rep(S,-1); } else if (F&&F.gone) { put(0); rep(S,-10); } else { rep(S,-6); a.h=1; a.f=a.q=a.l=22; a.ill=F&&F.ill?1:0; const f=freeBeds(S); basket(S,a,f.length?f[0]:-1); }
    ev(S,'post',0,0,{res:o.res,fate:o.fate,n:a.n,s:a.s,c:a.c,b:a.b,v:o.v,k:o.k,why:o.why,$:o.$}); }
  /* animales */
  const ease=clamp(4.5/Math.max(1,S.pets.length)*(1+.5*(Object.keys(S.players).length-1)),.35,1);      /* con más animales, cada uno pide menos seguido */
  for (const a of [...S.pets]) {
    if (a.m==='basket') continue;
    if (a.m==='leave') { const v=S.vis.find(v=>v.i===a.vi); if (!v) { S.pets.splice(S.pets.indexOf(a),1); continue; } const d=dist(a.x,a.z,v.x,v.z); if (d>1.05) walk(a,v.x,v.z,d>1.5?3.2:1.85,dt); else a.mv=0; continue; }
    const cm=a.bed>=0?S.beds[a.bed]:0, k=dt*(a.m==='sleep'?.5:1)*(1-cm*.05)*ease; if (a._im>0) a._im-=dt; if (a._tr>0) a._tr-=dt; a.f=Math.max(0,a.f-k*.42*(S.up.kitchen?.7:1)); a.q=Math.max(0,a.q-k*.48*(S.up.kitchen?.8:1)); a.w=Math.max(0,a.w-k*.16); a.l=Math.max(0,a.l-k*.3*(a.bl?.65:1)); if (a.m!=='yard') a.e=Math.max(0,a.e-k*.22*(S.up.toys?.65:1)); if (a.in) { const o=a.k; a.k=Math.max(0,a.k-k*.4); if (o>=35&&a.k<35) a.bl=0; }
    if (!a.ill&&a.vt>=3&&(a.k<=0||a.f<=0||a.q<=0)&&!(a._im>0)&&S.pets.filter(q=>q.ill).length<2&&Math.random()<dt/90) { a.ill=1; ev(S,'ill',a.x,a.z,a.n); }
    if (a.m==='held') { const p=S.players[a.by]; if (!p) goHome(S,a); else if (LEASH.includes(a.s)) { const d=dist(a.x,a.z,p.x,p.z); if (d>5) { a.x=p.x; a.z=p.z; } else if (d>1.05) walk(a,p.x,p.z,Math.min(5.4,2.2+d*2),dt); else a.mv=0; } else { a.x=p.x; a.z=p.z; a.r=p.r; } continue; }
    if (a.m==='home'||a.m==='meet') { a._t=(a._t||0)+dt; const done=trail(a,2.3,dt); if (a.m==='home'&&(done||a._t>25)) { if (a.bed>=0) { a.m='idle'; a.in=1; a.x=SLOT[a.bed][0]; a.z=SLOT[a.bed][1]+(a.bed<6?.4:-.4); a._w=1; ev(S,'pop',a.x,a.z,0); } else { a.m='idle'; } } continue; }
    if (a.m==='rec') { a.mv=0; a._w-=dt; if (a._w<=0) { ev(S,'done',a.x,a.z,a.n+' feels great again!'); [a.x,a.z]=[RECO[a._b][0],2.4]; goHome(S,a); } continue; }
    if (a.m==='yard') { if (a.by) continue; a.e=Math.min(100,a.e+dt*6); a._w-=dt; if (a._w<=0||walk(a,a.tx,a.tz,2.6,dt)) { a._w=3; const c=collide(S,rnd(16.2,24),rnd(-4,4.2),.35); a.tx=c[0]; a.tz=c[1]; } [a.x,a.z]=collide(S,a.x,a.z,.26); a.x=Math.max(15.7,a.x); if (a.e>=100) { a.e=30; cared(S,a,'e'); goHome(S,a); } continue; }
    if (a.by||a.m==='table'||a.m==='pose') { a.mv=0; continue; }
    if (a.m==='eat') { a.mv=0; a._w-=dt; if (a._w<=0) { a.m='idle'; a._w=1; cared(S,a,a._e||'f'); } continue; }
    if (!a.in) { a.mv=0; if (a.bed>=0) goHome(S,a); else { const f=freeBeds(S); if (f.length) goHome(S,a); } continue; }
    /* dentro de la jaulita */
    const [cx,cz]=SLOT[a.bed], fz=a.bed<6?1:-1; a._w=(a._w??rnd(1,3))-dt; const vis=S.vis.some(v=>v.m==='tour'&&v._go&&v.look&&v.tour[0]===a.i);
    if (vis&&a.m!=='walk'&&a._see!==1) { a._see=1; a.m='walk'; a.tx=cx+.1; a.tz=cz+fz*.5; a._goal=''; a._w=5; } else if (!vis) a._see=0;
    if (a.m==='walk') { if (walk(a,a.tx,a.tz,.75,dt)) { a.m=a._goal||'idle'; a._w=a._goal?rnd(10,20):rnd(2,6); a.r=a._goal?(fz>0?0:Math.PI):fz>0?rnd(-.6,.6):Math.PI+rnd(-.6,.6); a._goal=''; } }
    else if (a._w<=0) { a.m='walk'; if (Math.random()<(isNight(S)?.85:.28)) { a._goal='sleep'; a.tx=cx-.3; a.tz=cz-fz*.25; } else { a._goal=''; a.tx=cx+rnd(-.5,.5); a.tz=cz+rnd(.15,.55)*fz; } }
    else a.mv=0;
  }
  /* voluntaria: reparte comida y agua */
  if (S.up.vol) { const o=S.vol=S.vol||{x:-7.5,z:1,r:0,mv:0,c:''}; if (o._id) { const a=byId(S,o._id); if (!a||!a.in||a.by||a.m==='eat') { o._id=0; o.c=''; } else if (o._s===0) { if (trail(o,2.4,dt)) { o._s=1; o.c=o._k==='f'?'food':'water'; o._p=route(S,o.x,o.z,...front(a.bed)); } } else if (trail(o,2.4,dt)) { a.m='eat'; a._e=o._k; a._w=2.2; a.x=SLOT[a.bed][0]+.1; a.z=SLOT[a.bed][1]+(a.bed<6?.35:-.35); a.r=a.bed<6?0:Math.PI; o._id=0; o.c=''; o._w=3; } } else { o.mv=0; o._w=(o._w||0)-dt; if (o._w<=0) { o._w=1; const a=S.pets.filter(a=>a.in&&!a.by&&a.m!=='eat'&&Math.min(a.f,a.q)<34).sort((a,b)=>Math.min(a.f,a.q)-Math.min(b.f,b.q))[0]; if (a) { o._id=a.i; o._k=a.f<a.q?'f':'q'; o._s=0; const g=o._k==='f'?FOOD:SINK; o._p=route(S,o.x,o.z,g.x,g.z+.9); } } } }
  for (const i in S.players) { const p=S.players[i]; if (p._em>0&&(p._em-=dt)<=0) p.em=0; if (p.act) { p.mv=0; p.act.t+=dt; if (p.act.t>=p.act.d) finish(S,i); } }
}
function basket(S,a,bed) { const u=S.pets.filter(q=>q.m==='basket'&&q!==a).map(q=>q.x+','+q.z), b=BASK.find(b=>!u.includes(b.join()))||BASK[0]; a.m='basket'; a.by=0; a.in=0; a.bed=bed; a.mv=0; a.x=b[0]; a.z=b[1]; a.r=0; S.pets.push(a); }
/* qué conviene hacer ahora: texto, icono y a dónde ir */
function advice(S,p) {
  const P=S.pets.filter(a=>a.m!=='leave'), H=P.filter(a=>a.in&&!a.by&&a.m!=='eat'), at=a=>a.in?stand(a.bed):[a.x,a.z];
  if (p.carry&&p.carry.t!=='pet') { const t=p.carry.t, k={food:'f',water:'q'}[t], a=k?H.filter(a=>a[k]<35).sort((a,b)=>a[k]-b[k])[0]:H.filter(a=>!a.bl)[0], g={food:FOOD,water:SINK,blanket:WASH}[t]; return a?[{food:'Feed ',water:'Give water to ',blanket:'Give the blanket to '}[t]+a.n,'pet:'+a.i,...at(a)]:['Put it back',t,g.x,g.z+.9]; }
  if (p.carry) { const a=byId(S,p.carry.i); if (!a) return null; if (a.vt<3||a.ill) return S.pets.some(q=>q.m==='table')?['The vet table is busy. Take '+a.n+' home','pet:'+a.i,...(a.bed>=0?stand(a.bed):[p.x,p.z])]:['Take '+a.n+' to the vet','vet',TABLE.x+1.4,TABLE.z]; const w=a.w<35, e=a.e<35; return w&&(!e||a.w<a.e)?['Take '+a.n+' to the bath','tub',TUB.x,TUB.z-1]:e?['Take '+a.n+' to the play yard','ball',17,.6]:['Take '+a.n+' to the kennel','pet:'+a.i,...(a.bed>=0?stand(a.bed):[p.x,p.z])]; }
  const T=P.find(a=>a.m==='table'&&!a.by); if (T) { const s=T.vt<3?STEP[T.vt]:{k:'cure',n:'Medicine'}; return [T.n+': '+s.n,s.k,TABLE.x+1.4,TABLE.z]; }
  const v=S.vis.find(v=>v.m==='wait'&&v.q===0&&v.at); if (v) return [v.n+' wants to adopt! Go to the desk','letter',DESK.x+1,DESK.z];
  const ill=H.find(a=>a.ill||a.vt<3), L=()=>{ const n=H.filter(a=>need(a)&&need(a)!=='v').sort((a,b)=>Math.min(...NK.map(k=>a[k]))-Math.min(...NK.map(k=>b[k])))[0]; if (!n) return null; const q=need(n), f=stand(n.bed); return q==='f'?[n.n+' is hungry. Take the food','food',FOOD.x,FOOD.z+.9]:q==='q'?[n.n+' is thirsty. Take the water','water',SINK.x,SINK.z+.9]:q==='k'?["Clean "+n.n+"'s kennel",'poop',...f]:q==='w'?[n.n+' needs a bath','tub',...f]:q==='e'?[n.n+' wants to go out and play','ball',...f]:[n.n+' wants a cuddle','heart',...f]; };
  { const u=H.filter(a=>Math.min(a.f,a.q)<8&&a.vt>=3)[0]; if (u&&!(ill&&ill.vt<3)) { const o=L(); if (o) return o; } }
  if (ill) return [ill.ill&&ill.vt>=3?ill.n+' is sick! Take out for the vet':ill.n+' needs the vet','vet',...stand(ill.bed)];
  const b=P.find(a=>a.m==='basket'&&!a.by); if (b) return ['Someone is at the door! Open the basket','basket',b.x,b.z];
  return L()||(bedsN(S)<slotsN(S)&&S.money>=BEDS[0].p&&!freeBeds(S).length?['Buy a bed to open another kennel','bed0',null,null]:null);
}
if (typeof module!=='undefined') module.exports={newGame,addPlayer,step,handle,findTarget,decide,badness,need,ready,saveOf,okSave,BEDS,UPS,STYLE,DECO,advice,bedsN,slotsN,PLAN,NEED,FATE,collide,dist,freeBeds,dropPlayer,feeOf,SPEC,route,canGo,front};
