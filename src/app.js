/* ===== Interfaz, controles, sonido y red ===== */
const $=i=>document.getElementById(i);
const el=(t,p={},...k)=>{ const e=document.createElement(t); for (const a in p) a==='on'?e.onclick=p.on:a==='style'?e.style.cssText=p.style:a in e?e[a]=p[a]:e.setAttribute(a,p[a]); e.append(...k.filter(x=>x!=null)); return e; };
const store={get(k){ try { return JSON.parse(localStorage.getItem('michis_'+k)); } catch { return null; } }, set(k,v){ try { localStorage.setItem('michis_'+k,JSON.stringify(v)); } catch {} }};
const soles=v=>'$'+Math.round(v).toLocaleString('en-US');
let S=null, myId=0, role='', roomCode='', peer=null, conns={}, link=null, demo=null, snd=store.get('snd')!==false;
const isTouch=matchMedia('(pointer:coarse)').matches; if (isTouch) document.body.classList.add('touch');

/* --- sonido --- */
let AC, master, musicG, bus=null; const vol=(k,d)=>{ const v=store.get(k); return typeof v==='number'&&v>=0&&v<=1?v:d; }; let vMusic=vol('vMusic',.4), vVoice=vol('vVoice',.45);
function audio() { if (AC) { AC.resume(); return; } const A=window.AudioContext||window.webkitAudioContext; if (!A) return; AC=new A(); master=AC.createGain(); master.gain.value=snd?.5:0; master.connect(AC.destination); musicG=AC.createGain(); musicG.gain.value=vMusic; musicG.connect(master); tune(); loadVoice(); }
function tone(f,d=.12,type='sine',v=.2,f2,when=0) { if (!AC) return; const t=AC.currentTime+when,o=AC.createOscillator(),g=AC.createGain(); o.type=type; o.frequency.setValueAtTime(f,t); if (f2) o.frequency.exponentialRampToValueAtTime(f2,t+d); g.gain.setValueAtTime(0,t); g.gain.linearRampToValueAtTime(v,t+.008); g.gain.exponentialRampToValueAtTime(.0008,t+d); o.connect(g).connect(bus||master); o.start(t); o.stop(t+d+.02); }
function meow() { const b=rnd(700,950); tone(b,.09,'sine',.13,b*1.5); tone(b*1.3,.13,'sine',.13,b*1.9,.09); }
function whoosh() { tone(300,.28,'triangle',.12,1300); }
let bar=0;
function tune() {                       /* música suave generada, compás a compás */
  if (AC.state==='running' && snd && S && S.phase && !document.hidden) {
    bus=musicG; const ch=[[262,330,392,494],[220,262,330,392],[294,349,440,523],[196,247,294,349]][bar%4], up=[523,587,659,784,880];
    tone(ch[0]/2,.9,'triangle',.09); tone(ch[0]/2,.5,'triangle',.06,null,1.2);
    ch.forEach((f,i)=>{ tone(f,.35,'sine',.03,null,.3); tone(f,.3,'sine',.025,null,1.5); });
    for (let i=0;i<8;i++) if (Math.random()<.38) tone(pick(up),.22,'sine',.035,null,i*.3);
    bus=null; } bar++; setTimeout(tune,2400);
}

/* --- avisos --- */
function toast(t,c='',ms=2600) { const e=el('div',{className:'toast '+c,textContent:t}); $('toasts').append(e); while ($('toasts').children.length>3) $('toasts').firstChild.remove(); setTimeout(()=>e.remove(),ms); }
const vec=new T3.Vector3();
function proj(x,y,z) { vec.set(x,y,z).project(CAM); return [(vec.x+1)/2*innerWidth,(1-vec.y)/2*innerHeight,vec.z<1]; }
function fly(t,x,y,z) { const [a,b]=proj(x,y,z), e=el('div',{className:'fly',textContent:t,style:`left:${a|0}px;top:${b|0}px`}); $('labels').append(e); setTimeout(()=>e.remove(),1200); }
const rankCss=q=>'background:'+(q===TOP?'linear-gradient(90deg,'+RAIN.join()+')':q===7?'linear-gradient(90deg,#4a35d8,#a35bff)':RANK[q].c)+';color:'+(q===5||q===8||q===TOP?'#12343b':'#fff');
const CONF=['#ffc933','#ff7a5c','#1fa3a3','#fff4e0','#ef6fae'];
function onEvents(L) {
  for (const [e,x,z,v] of L) {
    if (e==='coin') { tone(1050,.07,'square',.05); tone(1400,.18,'square',.05,null,.07); fly('+'+soles(v),x+.5,1.7,z); }
    else if (e==='pop') tone(420,.07,'sine',.16,700);
    else if (e==='stock') { tone(480,.06,'sine',.12,820); const p=PROD[v]; toss(v,[x,.8,z],[p.x+rnd(-.6,.6),.95,p.z+.05],.34,.35); }
    else if (e==='scan') { tone(1250,.07,'square',.045); toss(v,[x,1,z-.2],[REG.x-.75*K,.95*K,REG.z-.05],.5,.25); }
    else if (e==='yum') { tone(600,.07,'sine',.08,900); tone(900,.09,'sine',.08,1200,.08); burst(x,.6,z,['#ff6f91','#ffb3c4'],4,2,.07); }
    else if (e==='paid') toast('The truck brought '+PROD[v].n+'. It is free!','',2200);
    else if (e==='thud') { tone(120,.16,'sine',.35,55); burst(x,.1,z,['#e8d8c0','#cbb698'],7,1.4,.08); }
    else if (e==='meow') meow();
    else if (e==='caught') { meow(); burst(x,1,z,CONF,16,3.4); toast('You caught '+v+'!'); saveNow(); }
    else if (e==='bell') { tone(1318,.3,'sine',.05); tone(1046,.45,'sine',.05,null,.16); }
    else if (e==='heart') { tone(660,.1,'sine',.09); tone(880,.16,'sine',.09,null,.08); burst(x,1,z,['#ff5f7e','#ff9db0'],7,2.4); }
    else if (e==='clean') { tone(900,.16,'triangle',.08,1500); burst(x,.2,z,['#ffffff','#a8e6f5'],8,2); }
    else if (e==='wash') { tone(500,.25,'sine',.1,1200); burst(x,1,z,['#ffffff','#9fdcf2','#d6f3ff'],22,3,.12); }
    else if (e==='feed') { for (let i=0;i<4;i++) tone(200+i*30,.05,'square',.05,null,i*.05); }
    else if (e==='knock') { tone(240,.13,'square',.08,90); burst(x,1.4,z+.7,[PCOLR[v]],7,2,.1); }
    else if (e==='naughty') meow();
    else if (e==='adopt') { [523,659,784,1046].forEach((f,i)=>tone(f,.25,'triangle',.1,null,i*.09)); burst(x,1.5,z,CONF,26,4.5); toast(v+' has a new family!'); saveNow(); }
    else if (e==='newcat') { const [n,q,bb]=v; if (bb) { meow(); burst(x,.5,z,['#ff9dbd','#ffffff'],20,3); toast('Hello, baby '+n+'!','big');  saveNow(); continue; } meow(); burst(x,.5,z,q>2?[RANK[q].c,'#ffffff','#ffcf3d']:CONF,14+q*7,3.4+q*.4); toast('Hello, '+n+'!'); if (q) { toast(RANK[q].n+(q>2?'!!':'!'),q>2?'big':'',q>2?3400:2400); $('toasts').lastChild.style.cssText=rankCss(q); if (q>2) {  [659,784,988,1318].forEach((f,i)=>tone(f,.28,'triangle',.11,null,i*.09)); } } saveNow(); }
    else if (e==='wild') { [784,988,1175,1568].forEach((f,i)=>tone(f,.2,'triangle',.09,null,i*.11)); toast((v===4?'An ':'A ')+RANK[v].n+' hedgehog is in the city!','big',4200); $('toasts').lastChild.style.cssText=rankCss(v);  }
    else if (e==='snatch') { meow(); burst(x,.8,z,[RANK[v[1]].c,'#ffffff','#ffcf3d'],26,4.4); [659,784,988,1318].forEach((f,i)=>tone(f,.24,'triangle',.11,null,i*.08)); toast('You caught '+v[0]+'! '+RANK[v[1]].n,'big',3000);  saveNow(); }
    else if (e==='throw') { whoosh(); meow(); }
    else if (e==='land') { tone(170,.12,'sine',.2,90); burst(x,.1,z,['#ffffff','#e8d8c0'],7,1.6,.08); }
    else if (e==='aircatch') { [784,1046].forEach((f,i)=>tone(f,.15,'triangle',.11,null,i*.07)); burst(x,1,z,CONF,14,3); toast('Nice catch, '+v+'!'); }
    else if (e==='goaldone') { [659,784,988,1318].forEach((f,i)=>tone(f,.22,'triangle',.11,null,i*.09)); toast('Mission complete! +'+soles(v[0]),'big',3000); if (v[1]) setTimeout(()=>{ toast('All 3 missions! Bonus +'+soles(v[1]),'big',3800); [784,988,1175,1568].forEach((f,i)=>tone(f,.3,'triangle',.12,null,i*.1)); if (me) burst(me.x,1.6,me.z,CONF,34,5); },1100); saveNow(); }
    else if (e==='splash') { tone(420,.3,'sine',.14,1200); burst(x,.8,z,['#ffffff','#9fdcf2','#d6f3ff'],26,3.6,.11); }
    else if (e==='movein') { [523,659,784].forEach((f,i)=>tone(f,.22,'triangle',.1,null,i*.09)); burst(x,1,z,['#ff5f7e','#ffffff','#ffcf3d'],20,3.4); toast(v[0]+' lives here now!','big',2800); saveNow(); }
    else if (e==='house') { [523,659,784,1046,1318].forEach((f,i)=>tone(f,.35,'triangle',.12,null,i*.12)); burst(x,1.6,z,CONF,40,5); toast('The '+HOME[v].n+' is yours! Come in!','big',4600); saveNow(); }
    else if (e==='homegift') setTimeout(()=>{ toast('Your '+(v[1]>1?v[1]+' hedgehogs':'hedgehog')+' at home left you '+soles(v[0])+'!','',4200); },1200);
    else if (e==='deco') { if (v[0]===myId&&DM) { DM.sel={i:v[1]}; DMO=null; const q=S.deco.find(e=>e.i===v[1]); if (q&&q.at) { DM.cx=q.x*K; DM.cz=q.z*K; } if (v[2]) tone(700,.16,'triangle',.11,1100); else toast('No free space. It is in My things','bad'); DM.sig=''; } saveNow(); }
    else if (e==='moved') { tone(300,.08,'sine',.2,170); burst(x,.1,z,['#ffffff','#e8d8c0'],7,1.4,.07); if (v===myId) DMO=null; saveNow(); }
    else if (e==='nofit') { if (v===myId) DMO=null; }
    else if (e==='evt') { evSaid=''; const o=EVT[v.k]; [523,784,1046,1318].forEach((f,i)=>tone(f,.28,'triangle',.11,null,i*.1)); toast((v.k==='bday'?v.n+"'s birthday party":o.n)+'! '+o.d,'big',4200); if (v.k==='music') for (let i=0;i<16;i++) tone([523,659,784,659,587,740,880,740][i%8],.16,'triangle',.07,null,.6+i*.19); }
    else if (e==='bdayend') { toast('Thank you! '+v[0]+' got '+soles(v[1])+' in gifts','big',3400); burst(x,1.2,z,CONF,30,4.6); }
    else if (e==='got') { tone(v[1]==='star'?1175:988,.12,'triangle',.12,1568); burst(x,.5,z,v[1]==='gift'?CONF:['#ffcf3d','#fff6c8'],v[1]==='gift'?24:10,3.2,.08); if (v[3]) { toast('New clothes: '+CLO[v[3]].n+'!','big',3400); saveNow(); } else if (v[1]==='gift') toast('Gift! +'+soles(v[2])); }
    else if (e==='bud') { if (v[0]===myId&&budWait&&performance.now()-budWait<8000&&!$('modal').hidden) setTimeout(buddyM,0); if (v[0]===myId) budWait=0; [659,784,1046].forEach((f,i)=>tone(f,.24,'triangle',.11,null,i*.1)); burst(x,.9,z,['#ff5f7e','#ff9db0','#ffffff'],26,3.4); toast(v[1]+(v[0]===myId?' is your best friend now!':' has a new best friend!'),'big',3200); saveNow(); }
    else if (e==='poof') burst(x,.3,z,['#ffffff','#e8f1ff'],12,2,.1);
    else if (e==='found') { if (v[0]===myId) toast(v[1]+' found '+soles(v[2])+'!'); burst(x,.6,z,['#ffcf3d','#fff6c8'],12,3); }
    else if (e==='clo') { tone(700,.16,'triangle',.11,1100); if (v[0]===myId&&DR) { const o=CLO[v[1]]; send({t:'wear',i:DR.i,s:o.s,k:v[1]}); } saveNow(); }
    else if (e==='dress') { tone(880,.12,'triangle',.09,1240); burst(x,.8,z,['#ffe066','#ffffff','#ff9dbd'],12,2.4,.07); saveNow(); }
    else if (e==='gift') { toast('A gift for you: '+(v===4?'an ':'a ')+RANK[v].n+' hedgehog!','big',5200); $('toasts').lastChild.style.cssText=rankCss(v);  }
    else if (e==='dex') { const k=v[0]; setTimeout(()=>{ if (!role) return; const t=el('div',{className:'toast dexT'},el('img',{src:TH['cat:'+k],alt:''}),el('span',{},el('b',{textContent:'New in your book!'}),BREED[k].n+' · '+v[1]+' of '+ALL.length)); $('toasts').append(t); while ($('toasts').children.length>3) $('toasts').firstChild.remove(); setTimeout(()=>t.remove(),3600); tone(988,.12,'triangle',.09); tone(1319,.25,'triangle',.09,null,.1); },700); }
    else if (e==='dexgift') { setTimeout(()=>{ toast(v[0]===ALL.length?'You found all '+v[0]+' hedgehogs! WOW!':v[0]+' hedgehogs in your book! A '+RANK[v[1]].n+' gift is here!','big',5600);  },1500); }
    else if (e==='babybox') { toast('A baby hedgehog is here!','big',4600); $('toasts').lastChild.style.cssText='background:#ff9dbd;color:#4a1428';  }
    else if (e==='grown') { [523,659,784,1046,1318].forEach((f,i)=>tone(f,.3,'triangle',.12,null,i*.1)); burst(x,.8,z,CONF,34,4.6); toast(v[0]+' is all grown up! '+RANK[v[1]].n+'!','big',4600); $('toasts').lastChild.style.cssText=rankCss(v[1]);  saveNow(); }
    else if (e==='given') { [523,659,784,1046].forEach((f,i)=>tone(f,.25,'triangle',.1,null,i*.09)); burst(x,1.4,z,CONF,26,4.4); toast(RESID[v[1]]+' loves '+v[0]+'!','big',3200); saveNow(); }
    else if (e==='invited') { [659,880].forEach((f,i)=>tone(f,.18,'triangle',.1,null,i*.1)); burst(x,1.5,z,CONF,14,3); }
    else if (e==='good') { toast(GOODS[v].n+': '+GOODS[v].d,'big',3000); [600,800,1000].forEach((f,i)=>tone(f,.16,'triangle',.1,null,i*.08)); saveNow(); }
    else if (e==='skill') { toast(SKILL[v[0]].n+' is now level '+v[1]+'!','big',2600); [600,900].forEach((f,i)=>tone(f,.2,'triangle',.1,null,i*.1)); saveNow(); }
    else if (e==='landmark') { [523,659,784,1046,1318].forEach((f,i)=>tone(f,.35,'triangle',.12,null,i*.12)); for (let i=0;i<6;i++) burst(x+rnd(-1.5,1.5),1.4,z+rnd(-1,1),CONF,16,5); toast('The '+LAND[v].n+' is open in the city!','big',4600);  saveNow(); }
    else if (e==='puff') tone(500,.25,'sine',.06,220);
    else if (e==='escape') { meow(); [880,660,880].forEach((f,i)=>tone(f,.12,'square',.05,null,i*.14)); toast(v+' is running to the door!','bad',3200); }
    else if (e==='back') toast(v+' came back to the shop');
    else if (e==='lost') { toast(v+' ran away','bad',3600); tone(300,.5,'triangle',.1,150); saveNow(); }
    else if (e==='angry') tone(230,.3,'sawtooth',.06,120);
    else if (e==='level') { [523,659,784,1046,1318].forEach((f,i)=>tone(f,.3,'triangle',.12,null,i*.1)); const n=[...Object.values(PROD),...JOBS.map(k=>BREED[k]),...SETS.slice(1).map(s=>({n:s.n+' hedgehogs',lvl:s.lvl}))].filter(o=>o.lvl===v).map(o=>o.n); toast('Level '+v+'!','big',3600); if (n.length) toast('New: '+n.join(', '),'',4200);  saveNow(); }
    else if (e==='built') { [523,659,784,1046,1318].forEach((f,i)=>tone(f,.3,'triangle',.12,null,i*.1)); for (let i=0;i<5;i++) burst(x+rnd(-1.4,1.4),.6,z+rnd(-1.8,1.8),CONF,14,4.6); toast(ZONES[v].n+' is open!','big',3200);  saveNow(); }
    else if (e==='kick') tone(170,.1,'sine',.25,90);
    else if (e==='goal') { [784,988,1175].forEach((f,i)=>tone(f,.2,'triangle',.11,null,i*.08)); burst(x,.6,z,CONF,26,4.2); if (me&&dist(me.x,me.z,x,z)<8) { toast('Goal!','big',1500);  } }
    else if (e==='play') { meow(); burst(x,1.1,z,[ZC[v],'#ffffff','#ffcf3d'],22,4); }
    else if (e==='up') { toast('New! '+v); saveNow(); tone(700,.3,'triangle',.12,1400); }
    else if (e==='buy') { if (v===myId) toast('Your box is on its way!'); tone(800,.09,'triangle',.1); }
    else if (e==='no') { if (v[0]===myId) { toast(v[1],'bad'); tone(180,.2,'square',.05); } }
    else if (e==='open') { toast('Shop open!','big'); [659,784,988].forEach((f,i)=>tone(f,.25,'triangle',.1,null,i*.1)); }
    else if (e==='join') toast(v+' joined!'); else if (e==='left') toast(v+' left');
    else if (e==='day') { toast('Day '+v,'big'); saveNow(); }
  }
}

/* --- red --- */
const ABC='ABCDEFGHJKLMNPQRSTUVWXYZ23456789', PRE='pricklepark-v7-', SELF=(()=>{ try { let t=sessionStorage.getItem('pp_tk'); if (!t) sessionStorage.setItem('pp_tk',t=Math.random().toString(36).slice(2,12)); return t; } catch { return Math.random().toString(36).slice(2,12); } })();
const mkCode=()=>Array.from(crypto.getRandomValues(new Uint8Array(5)),b=>ABC[b%32]).join('');
const local=/^(localhost|127\.0\.0\.1)$/.test(location.hostname), srv=local&&new URLSearchParams(location.search).get('srv');
const peerOpts=()=>srv?{host:'127.0.0.1',port:+srv,path:'/',secure:false,config:{iceServers:[]}}:{};
const say=t=>{ $('msg').textContent=t; };
const busy=b=>{ for (const i of ['bPlay','bJoin']) $(i).disabled=b; };
function prof() { const o={n:$('name').value.trim().slice(0,14)||'Player',c:myCol,h:myHat}; store.set('me',o); return o; }
function host(save) {
  audio(); const me0=prof(); role='host'; myId=1; roomCode=''; S=newGame(save,diff); addPlayer(S,1,me0); enter(); saveNow();
  if (typeof Peer==='undefined') return; let tries=0;
  const open=again=>{                       /* again: la sala ya existía; se vuelve a registrar con el mismo código */
    const code=again||mkCode(), p=peer=new Peer(PRE+code,peerOpts());
    p.on('open',()=>{ roomCode=code; tries=0; $('bInv').hidden=false; });
    p.on('connection',accept);
    p.on('error',e=>{ if (peer!==p||role!=='host') return; if (roomCode&&!p.destroyed) return; if (!roomCode&&tries++>30) return; const w=e.type==='unavailable-id'?(roomCode?4000:50):8000; setTimeout(()=>{ if (peer!==p||role!=='host') return; if (roomCode&&!p.destroyed&&p.open) return; try { p.destroy(); } catch {} open(roomCode); },w); });
  };
  open();
  setInterval(()=>{ if (role!=='host'||!peer||!roomCode) return; if (peer.destroyed) { if (!Object.keys(conns).length||!navigator.onLine) { if (navigator.onLine) open(roomCode); } } else if (peer.disconnected) try { peer.reconnect(); } catch {} },5000);
}
/* un amigo que se corta tiene un rato para volver: conserva su lugar y su personaje */
const GRACE=60000;
function accept(c) {
  const seat={c,at:performance.now(),last:{},evs:[]}; let id=0;
  c.on('open',()=>{});
  c.on('data',d=>{
    let m; try { if (typeof d!=='string'||d.length>400) return; m=JSON.parse(d); } catch { return; } if (!m||typeof m!=='object') return;
    if (!id) { if (m.t!=='hi') return; const tk=typeof m.tk==='string'?m.tk.slice(0,16):'';
      for (let i=2;i<=4;i++) if (tk&&conns[i]&&conns[i].tk===tk) id=i;
      if (id) { const old=conns[id].c; conns[id]=Object.assign(seat,{tk}); if (old!==c) try { old.close(); } catch {} if (S.players[id]) S.players[id].off=undefined; else addPlayer(S,id,m); if (num(m.x)&&num(m.z)) handle(S,id,{t:'p',x:m.x,z:m.z,r:0}); }
      else { for (let i=2;i<=4;i++) if (!conns[i]) { id=i; break; } if (!id) for (let i=2;i<=4;i++) if (conns[i].gone) { dropSeat(i); id=i; break; }
        if (!id) { try { c.send('{"t":"full"}'); } catch {} setTimeout(()=>c.close(),600); return; } conns[id]=Object.assign(seat,{tk}); addPlayer(S,id,m); }
      c.send(JSON.stringify({t:'w',id})); return; }
    if (!conns[id]||conns[id].c!==c) return; conns[id].at=performance.now(); if (m.t==='bye') return dropSeat(id); if (m.t!=='hb') handle(S,id,m);
  });
  const off=()=>{ if (id&&conns[id]&&conns[id].c===c&&!conns[id].gone) { conns[id].gone=performance.now(); const p=S.players[id]; if (p) { p.off=1; p.mv=0; p._a=''; p._T=null; } } }; c.on('close',off); c.on('error',off);
}
function dropSeat(id) { const q=conns[id]; if (!q) return; delete conns[id]; dropPlayer(S,id); setTimeout(()=>{ try { q.c.close(); } catch {} },300); }
let joinName=null;
function join(code) {
  audio(); code=code.trim().toUpperCase(); if (!/^[A-Z0-9]{5}$/.test(code)) return say('The code has 5 characters.');
  joinName=prof(); busy(true); say('Looking for the room…'); let done=false;
  const fail=t=>{ if (done) return; done=true; busy(false); say(t); try { peer.destroy(); } catch {} };
  if (typeof Peer==='undefined') return fail('Could not load the connection.');
  peer=new Peer(peerOpts());
  const to1=setTimeout(()=>fail('Could not connect. Check the code, or try another wifi network.'),30000);
  peer.on('error',e=>fail(e.type==='peer-unavailable'?'Room not found. Check the code.':'The room server is not responding.'));
  let n=0; const dial=()=>{            /* si la conexión no abre, vuelve a intentar */
    if (done||myId||peer.destroyed||n++>=4) return; if (n>1) say('Looking for the room… try '+n);
    const l=wire(code,m=>{ clearTimeout(to1); if (m==='full') fail('This room already has 4 players.'); else done=true; }); if (l) setTimeout(()=>{ if (!l.open&&!done) { l.close(); dial(); } },7000);
  };
  peer.on('open',dial);
}
/* conexión con el anfitrión, la primera vez y cada vez que hay que volver */
function wire(code,ok) {
  const l=peer.connect(PRE+code,{serialization:'raw',reliable:true}); if (!l) return null; link=l; let got=false;
  l.on('open',()=>{ if (link!==l) return l.close(); const o=joinName||prof(); l.send(JSON.stringify({t:'hi',n:o.n,c:o.c,h:o.h,tk:SELF,...(role==='guest'&&me?{x:+me.x.toFixed(2),z:+me.z.toFixed(2)}:{})})); });
  l.on('data',d=>{
    if (link!==l) return; let m; try { m=JSON.parse(d); } catch { return; }
    if (m.t==='full') ok('full');
    else if (m.t==='end') lost();
    else if (m.t==='w') { got=true; myId=m.id; roomCode=code; lastMsg=performance.now(); ok('w'); }
    else if (m.t==='s'&&got) { lastMsg=performance.now(); if (!role&&!S0) S0={}; const T=role==='guest'?S:S0; Object.assign(T,m.d); if (m.x) for (const k of m.x) delete T[k]; if (!role) { S=T; role='guest'; enter(); } else if (retry) { retry=0; $('net').hidden=true; toast('You are back!'); } if (m.ev.length) onEvents(m.ev); }
  });
  const end=()=>{ if (link===l&&role==='guest'&&!retry) again(); }; l.on('close',end); l.on('error',end); return l;
}
let lastMsg=0, S0=null, retry=0;
/* se cortó: vuelve a entrar sola, sin sacar a nadie de la partida, durante 3 minutos */
function again() {
  if (role!=='guest'||retry) return; retry=performance.now(); $('net').hidden=false; const code=roomCode, t0=retry;
  const go=()=>{
    if (role!=='guest'||retry!==t0) return; if (performance.now()-t0>180000) return lost();
    const dial=()=>{ if (retry!==t0) return; try { link&&link.close(); } catch {} wire(code,m=>{ if (m==='full') lost(); }); };
    if (peer&&!peer.destroyed&&peer.open) dial(); else if (peer&&!peer.destroyed&&peer.disconnected) { try { peer.reconnect(); } catch {} setTimeout(dial,1200); }
    else { try { peer.destroy(); } catch {} const p=peer=new Peer(peerOpts()); p.on('open',()=>{ if (peer===p) dial(); }); p.on('error',()=>{}); }
    setTimeout(go,6000);
  }; go();
}
function lost() { if (role!=='guest') return; saveNow(); role='lost'; retry=0; $('net').hidden=true; const c=roomCode; modal('The room closed',el('p',{textContent:'The host left the game. Your copy is saved, and you can continue it from the start screen.'}),el('div',{className:'seg',style:'margin-top:14px'},el('button',{className:'main',textContent:'Join again',on(){ location.hash=c; location.reload(); }}),el('button',{textContent:'Go to start',on(){ location.hash=''; location.reload(); }})),true); }
/* la pantalla no se apaga mientras se juega: al apagarse, el celular corta la conexión */
let wake=null; const stayOn=async()=>{ try { if ((role==='host'||role==='guest')&&!document.hidden&&navigator.wakeLock&&(!wake||wake.released)) wake=await navigator.wakeLock.request('screen'); } catch {} };
document.addEventListener('visibilitychange',()=>{ if (!document.hidden) { stayOn(); lastMsg=Math.max(lastMsg,performance.now()-7000); } }); addEventListener('online',()=>{ if (role==='guest'&&!retry&&performance.now()-lastMsg>3000) again(); });
const send=m=>{ if (role==='host') handle(S,1,m); else if (role==='guest'&&link&&link.open) link.send(JSON.stringify(m)); };
const pack=S=>JSON.stringify(S,(k,v)=>k[0]==='_'?undefined:typeof v==='number'&&v%1?Math.round(v*100)/100:v);
/* --- guardado: el anfitrión guarda su tienda; cada invitado guarda una copia para seguirla después --- */
let saveBad=false, savedAt=0;
function saveNow() {
  if (!S||!role||role==='lost') return; const o=saveOf(S); o.at=Date.now();
  if (role==='guest') { o.from=S.players[1]?S.players[1].n:'a friend'; store.set('copy',o); } else store.set('save',o);
  try { localStorage.setItem('michis_t','1'); savedAt=performance.now(); } catch { if (!saveBad) toast('This browser is blocking saves. Use a normal window, not a private one','bad',6000); saveBad=true; }
}
const okSave=o=>o&&typeof o==='object'&&num(o.day)&&num(o.money)&&num(o.xp)&&num(o.lvl)&&num(o.rep)&&num(o.feeder)&&Array.isArray(o.cats)&&o.cats.length<42&&o.shelf&&Object.keys(PROD).every(k=>num(o.shelf[k]))&&o.pr&&o.up&&(o.boxes||[]).every(b=>typeof b.k==='string'&&num(b.n))&&o.cats.every(c=>typeof c.n==='string'&&num(c.h)&&num(c.c)&&num(c.l));
addEventListener('pagehide',()=>{ saveNow(); if (role==='guest') { try { link.send('{"t":"bye"}'); } catch {} } else if (role==='host') for (const i in conns) try { conns[i].c.send('{"t":"end"}'); } catch {} });
document.addEventListener('visibilitychange',()=>{ if (document.hidden) { saveNow(); hushVoice(); } });

/* --- bucle de simulación en un Worker: sigue aunque cambien de pestaña --- */
let last=performance.now(), nSnap=0, nPos=0, nSave=0;
function tick() {
  const now=performance.now(); let dt=Math.min(.25,(now-last)/1000); last=now;
  if (role==='host') {
    while (dt>0) { const d=Math.min(dt,1/30); step(S,d); dt-=d; }
    if (now-nSnap>80) { nSnap=now; const evs=S._ev; S._ev=[]; if (evs.length) onEvents(evs);
      let P=null;                             /* a cada amigo solo se le manda lo que cambió desde su último envío */
      for (const i in conns) { const q=conns[i], c=q.c; if (q.gone) { if (now-q.gone>GRACE) dropSeat(i); continue; } if (now-q.at>20000) { try { c.close(); } catch {} q.gone=now; if (S.players[i]) S.players[i].off=1; continue; }
        if (evs.length) q.evs=q.evs.concat(evs).slice(-60); if (!c.open||(c.dataChannel?.bufferedAmount||0)>48000) continue;
        if (!P) { P={}; for (const k in S) if (k[0]!=='_'&&S[k]!==undefined) P[k]=pack(S[k]); }
        const d=[], x=[]; for (const k in P) if (q.last[k]!==P[k]) d.push(JSON.stringify(k)+':'+P[k]); for (const k in q.last) if (!(k in P)) x.push(k);
        try { c.send('{"t":"s","ev":'+JSON.stringify(q.evs)+(x.length?',"x":'+JSON.stringify(x):'')+',"d":{'+d.join()+'}}'); q.last=P; q.evs=[]; } catch {} } }
  } else if (role==='guest') { if (now-lastMsg>9000&&!retry) again(); }
  else if (demo) { while (dt>0) { const d=Math.min(dt,1/30); step(demo,d); dt-=d; } demo._ev=[]; }
  if ((role==='host'||role==='guest')&&now-nSave>5000) { nSave=now; saveNow(); }
  if ((role==='host'||role==='guest')&&me&&now-nPos>60) { nPos=now; send({t:'p',x:+me.x.toFixed(2),z:+me.z.toFixed(2),r:+me.r.toFixed(2),mv:me.mv}); }
}
try { const w=new Worker(URL.createObjectURL(new Blob(['setInterval(()=>postMessage(0),33)']))); w.onmessage=tick; w.onerror=()=>setInterval(tick,33); } catch { setInterval(tick,33); }

/* --- voz guía: grabada, natural. Solo avisa una tarea pendiente, y una sola vez cada una --- */
const synth=window.speechSynthesis; let voiceOn=store.get('voiceEn')!==false, VP=null, vpState=0, vSrc=null, vNext='', vCand='', vCandAt=0; const told=new Set(), clips={};
async function loadVoice() {
  if (vpState) return; vpState=1; try { if (!/^http/.test(location.protocol)) throw 0; const b=await (await fetch('voice.bin?v=3')).arrayBuffer(), n=new DataView(b).getUint32(0,true); VP={i:JSON.parse(new TextDecoder().decode(new Uint8Array(b,4,n))),b,o:4+n}; vpState=2; } catch { vpState=3; }
}
/* un nombre que no está grabado se dice de forma general */
const spoken=t=>!VP||VP.i[t]?t:t.replace(/^Baby .+ needs a cuddle!$/,'Your baby needs a cuddle!').replace(/^Take .+ to the shop!$/,'Take your hedgehog to the shop!').replace(/^.+ (is running away! Catch it!|is being naughty! Catch it!|needs a bath\.)$/,'Your hedgehog $1');
async function speak(t) {
  if (!voiceOn||document.hidden||vVoice<=0||!t) return; loadVoice(); if (vSrc) { vNext=t; return; } t=spoken(t);
  if (VP&&AC) { const q=VP.i[t]; if (!q) return; vSrc=1; try { const B=clips[t]||(clips[t]=await AC.decodeAudioData(VP.b.slice(VP.o+q[0],VP.o+q[0]+q[1]))), n=AC.createBufferSource(), g=AC.createGain(); n.buffer=B; g.gain.value=vVoice*1.5; n.connect(g).connect(AC.destination); if (musicG) musicG.gain.setTargetAtTime(vMusic*.45,AC.currentTime,.1); n.onended=()=>{ vSrc=null; if (musicG) musicG.gain.setTargetAtTime(vMusic,AC.currentTime,.3); const k=vNext; vNext=''; if (k) speak(k); }; vSrc=n; n.start(); } catch { vSrc=null; } }
  else if (vpState===3&&synth&&!synth.speaking) { const V=synth.getVoices().filter(v=>/^en/i.test(v.lang)), u=new SpeechSynthesisUtterance(t); u.voice=V.find(v=>/natural|online|premium|enhanced/i.test(v.name)&&/jenny|aria|ava|samantha|zoe/i.test(v.name))||V.find(v=>/jenny|aria|ava|samantha|zoe|female|google us/i.test(v.name))||V[0]||null; u.lang='en-US'; u.rate=.95; u.volume=vVoice; synth.speak(u); }   /* copia sin internet: la voz del equipo */
}
const hushVoice=()=>{ vNext=''; if (vSrc&&vSrc.stop) try { vSrc.stop(); } catch {} synth?.cancel(); };
function tellTask(o,now) {
  if (!o||!playing()||o.k[0]==='z'||o.l.startsWith('Give ')) { vCand=''; return; } const k=o.k+(o.id??'')+'@'+S.day; if (told.has(k)) return; if (vCand!==k) { vCand=k; vCandAt=now; return; } if (now-vCandAt<650) return; told.add(k); speak(o.l);
}

/* --- controles: moverse, un botón de acción y uno de turbo. También basta con tocar las cosas --- */
const keys={}, joy={x:0,z:0}; let zoom=store.get('zoom2')||1, ptr=null, target=null;
const typing=()=>/INPUT/.test(document.activeElement?.tagName), playing=()=>(role==='host'||role==='guest')&&$('modal').hidden&&!DM;
const ghost=()=>({...S.players[myId],x:me.x,z:me.z});
/* lo que harías aquí: la regla del juego o, si no hay nada, conversar con un vecino */
let talkTo=null;
function here() { const p=ghost(), t=findTarget(S,p); talkTo=null; if (t||p.carry||!outside(p.z)) return t; let d=1.75; for (const n of NP) if (talkable(n)&&!(n.no>performance.now())&&n.noDay!==S.day) { const q=n.o.position, e=dist(q.x,q.z,p.x,p.z); if (e<d) { d=e; talkTo=n; } } return talkTo?{k:'talk',id:talkTo.k,l:'Talk',ic:'np:'+talkTo.k,d:0}:null; }
function act() { if (!playing()) return; const t=here(); if (t&&t.k==='pc') return shop(); if (t&&t.k==='book') return book(); if (t&&t.k==='store') return store_(+t.id[1]); if (t&&t.k==='ask') return askHome(+t.id[1]); if (t&&t.k==='talk') return chat(talkTo); if (t&&t.k==='build') return askBuild(t.id); if (t&&t.k==='home') return askHouse(t.id); if (t) me.path=null; if (t) { send({t:'p',x:me.x,z:me.z,r:me.r,mv:me.mv}); send({t:'a'}); tone(520,.06,'sine',.08,700); } }
/* lanzar: hacia donde miras; si hay un amigo con las manos libres o la bañera por ahí, apunta solo */
function throwIt() { if (!playing()) return; const c=S.players[myId]?.carry; if (!c||c.t!=='cat'||S.cats.find(a=>a.i===c.i)?.bb) return; let r=me.r, d=4.7, best=.62; const aim=(x,z)=>{ const e=dist(me.x,me.z,x,z), a=Math.atan2(x-me.x,z-me.z), q=Math.abs(angle(0,a-me.r,1)); if (e>1.6&&e<4.9&&q<best) { best=q; r=a; d=Math.min(4.7,e); } };
  for (const i in S.players) if (+i!==myId&&!S.players[i].carry) aim(S.players[i].x,S.players[i].z); const a=S.cats.find(a=>a.i===c.i); if (a&&a.c<95) aim(TUB.x,TUB.z+.2); me.r=r; send({t:'p',x:me.x,z:me.z,r:+r.toFixed(2),mv:me.mv}); send({t:'throw',r:+r.toFixed(3),d:+d.toFixed(2)}); }
const dropIt=()=>{ if (!playing()) return; send({t:'p',x:me.x,z:me.z,r:me.r,mv:me.mv}); send({t:'q'}); };
function turbo() { if (!playing()||me.cd>0) return; me.dash=.75; me.cd=2; whoosh(); }
const EMO=['Hello!','Great job!','To the counter!','Help!'];
addEventListener('keydown',e=>{
  if (typing()) return; const c=e.code; if (DM&&$('modal').hidden) { if (c==='Escape') decoOff(); else if (c==='KeyR'&&!e.repeat) dmRotate(); return; } if (c==='Escape'&&role&&!lockM) return $('modal').hidden?pause():closeM();
  if (/^(Arrow|Space|Enter)/.test(c)&&playing()) e.preventDefault(); if (e.repeat) return; keys[c]=1;
  if (c==='KeyE'||c==='Space'||c==='Enter') act(); else if (/^Shift/.test(c)) turbo(); else if (c==='KeyQ') dropIt(); else if (c==='KeyF') throwIt(); else if (/^Digit[1-4]$/.test(c)&&playing()) send({t:'em',k:+c[5]});
});
addEventListener('keyup',e=>{ keys[e.code]=0; });
const calmKeys=()=>{ for (const k in keys) keys[k]=0; joy.x=joy.z=0; ptr=null; $('stick').hidden=true; };
addEventListener('blur',calmKeys);
addEventListener('wheel',e=>{ if (playing()||DM&&e.target===$('cv')) { zoom=clamp(zoom*(1+e.deltaY*.0008),.65,1.6); store.set('zoom2',zoom); } },{passive:true});
addEventListener('contextmenu',e=>{ if (e.target.tagName!=='INPUT') e.preventDefault(); });
const ray=new T3.Raycaster(), plane=new T3.Plane(V(0,1,0),-.4), hit=V();
function ground(e) { ray.setFromCamera({x:e.clientX/innerWidth*2-1,y:1-e.clientY/innerHeight*2},CAM); return ray.ray.intersectPlane(plane,hit)?[hit.x,hit.z]:null; }
/* tocar una cosa: camina hasta ella y la usa al llegar */
function tapAt(x,z) {
  { const p=S.players[myId]; if (p.act&&p.ak!=='stock') { const q=actSpot(S,p)||me; if (dist(x,z,me.x,me.z)<1.9||dist(x,z,q.x,q.z)<1.6) return; send({t:'stop'}); me.quit=1; } }   /* tocar otra vez lo mismo no cancela */
  if (shutIn(x,z)) { x=DOOR.x; z=5.6*K; me.path=route(me.x,me.z,x,z,1); me.auto=false; me.go=[x,z]; return; }
  const L=[]; const add=(x0,z0,rad,gx,gz)=>{ const d=dist(x,z,x0,z0); if (d<rad) L.push([d,gx,gz]); };
  for (const b of S.boxes) if (!b.by) add(b.x,b.z,1,b.x,b.z); for (const a of S.cats) if (!a.by&&a.m!=='adopt'&&a.m!=='bath') add(a.x,a.z-(a.top?1:0),1.1,a.x,a.z); for (const m of S.mess) add(m.x,m.z,.7,m.x,m.z);
  for (const k in PROD) add(PROD[k].x,PROD[k].z+.1,1.6,PROD[k].x,PROD[k].z+.95); add(REG.x,REG.z,1.6,REG.x,REG.z-1.05); add(PC.x,PC.z,1.3,PC.x+1.05,PC.z); add(BOOK.x,BOOK.z-.2,1.1,BOOK.x,BOOK.z-.85*K); add(TUB.x,TUB.z,1.3,TUB.x,TUB.z+1.1); add(FEED.x,FEED.z,.9,FEED.x+.65,FEED.z); add(SIGN.x,SIGN.z-.8,1.2,SIGN.x,SIGN.z-.5);
  for (const q of forSale(S.own)) add(ZONES[q].x,ZONES[q].z-.6,1.2,ZONES[q].x,ZONES[q].z+.7);
  for (const w of S.wild||[]) add(w.x,w.z,1.1,w.x,w.z);
  for (const n of NP) if (talkable(n)) { const q=n.o.position; add(q.x,q.z-.3,.8,q.x,q.z+.7); }
  for (const k in HOME) { const o=HOME[k], own=S.homes[k], b=bowlOf(k), d=doorOf(k); if (own&&homeAt(me.x,me.z)===k) { add(b.x,b.z,.9,b.x,b.z+.6); for (const a of own.hogs) add(a.x,a.z,1,a.x,a.z); } else if (!own) add(d.x,d.z-.6,2.4,d.x,d.z); else add(d.x,d.z-.6,1.6,d.x,(o.z+o.d/2-1)*K); }
  CITY.shops.forEach((b,i)=>{ const c=counterOf(i); add(b[0],b[1]-.6,2.5,c.x,c.z); }); CITY.houses.forEach((b,i)=>{ const c=homeOf(i); add(b[0],b[1]-.6,2.1,c.x,c.z); });
  if (ob) add(ob.x,ob.z,1.3,ob.x,ob.z);
  L.sort((a,b)=>a[0]-b[0]); const g=L[0]?[L[0][1],L[0][2]]:collide(x,z,.3); me.path=route(me.x,me.z,...g,1); me.auto=!!L[0]; me.go=g; burst(g[0],.1,g[1],['#ffffff'],5,1.2,.07);
}
{ const cv=$('cv'), st=$('stick'), kn=st.firstElementChild;
  cv.onpointerdown=e=>{ if (!playing()||ptr) return; e.preventDefault(); document.activeElement?.blur(); cv.setPointerCapture(e.pointerId); ptr={id:e.pointerId,x:e.clientX,y:e.clientY,t:performance.now(),m:e.pointerType==='mouse',drag:false,e}; };
  cv.onpointermove=e=>{ if (!ptr||e.pointerId!==ptr.id) return; const dx=e.clientX-ptr.x, dy=e.clientY-ptr.y, d=Math.hypot(dx,dy); ptr.e=e; if (d>14) { ptr.drag=true; me.path=null; }
    if (ptr.drag&&!ptr.m) { const n=Math.min(1,d/54); joy.x=dx/d*n; joy.z=dy/d*n; st.hidden=false; st.style.left=ptr.x+'px'; st.style.top=ptr.y+'px'; kn.style.transform=`translate(${joy.x*42}px,${joy.z*42}px)`; } };
  cv.onpointerup=cv.onpointercancel=e=>{ if (!ptr||e.pointerId!==ptr.id) return; if (!ptr.drag&&!ptr.held&&e.type==='pointerup'&&playing()) { const g=ground(e); if (g) tapAt(...g); } ptr=null; joy.x=joy.z=0; st.hidden=true; }; }
$('bE').onpointerdown=e=>{ e.preventDefault(); act(); }; $('bT').onpointerdown=e=>{ e.preventDefault(); turbo(); }; $('bD').onpointerdown=e=>{ e.preventDefault(); dropIt(); }; $('bF').onpointerdown=e=>{ e.preventDefault(); throwIt(); };
for (const [i,f] of [['bE',act],['bT',turbo],['bD',dropIt],['bF',throwIt]]) $(i).onclick=e=>{ if (e.detail===0) f(); };
$('bEm').onclick=()=>{ $('emoL').hidden=!$('emoL').hidden; }; EMO.forEach((t,i)=>$('emoL').append(el('button',{textContent:t,on(){ send({t:'em',k:i+1}); $('emoL').hidden=true; }})));
$('bPause').onclick=()=>pause(); $('bDeco').onclick=decoOn; $('bBud').onclick=buddyM; $('bInv').onclick=()=>invite();
function invite() {
  if (!roomCode) return; const web=/^http/.test(location.protocol), t=web?location.href.split('#')[0]+'#'+roomCode:roomCode, b=el('button',{className:'main',textContent:web?'Copy link':'Copy code',style:'width:100%;margin-top:14px'});
  b.onclick=()=>(navigator.clipboard?.writeText(t)||Promise.reject()).then(()=>{ b.textContent='Copied!'; },()=>{ b.textContent='Write it down: '+roomCode; });
  modal('Invite a friend',el('p',{textContent:'Up to 4 people can play together. Your code is:'}),el('p',{className:'code',textContent:roomCode}),b);
}

/* --- ventanas --- */
let lockM=false, shopTab=0, shopOpen=false, drawFn=null;
function modal(title,...k) { k=k.filter(x=>x!=null); const lock=k.at(-1)===true; if (lock) k.pop(); lockM=lock; calmKeys(); if (me) me.path=null; $('modal').replaceChildren(el('div',{className:'card'},el('div',{className:'hd'},el('h2',{textContent:title}),lock?null:el('button',{className:'x','aria-label':'Close',on:closeM,innerHTML:'<svg viewBox="0 0 24 24"><path d="M5 5l14 14M19 5L5 19"/></svg>'})),...k)); $('modal').hidden=false; }
function closeM() { $('modal').hidden=true; DR=null; shopOpen=false; lockM=false; endShown=0; document.activeElement?.blur(); }
$('modal').onclick=e=>{ if (e.target===$('modal')&&!lockM) closeM(); };
/* volumen: música y voz por separado, en la pausa y en Options del inicio */
function sliders() {
  const one=(n,get,set,test)=>{ const o=el('output',{textContent:Math.round(get()*100)+'%'}), i=el('input',{type:'range',min:0,max:100,step:5,'aria-label':n+' volume'}); i.value=Math.round(get()*100); const paint=()=>i.style.setProperty('--f',i.value+'%'); paint();
    const go=d=>{ i.value=+i.value+d; ch(); test(); }, ch=()=>{ set(i.value/100); o.textContent=i.value+'%'; paint(); }; i.oninput=ch; i.onchange=test;
    return el('div',{className:'vol'},el('b',{textContent:n}),el('button',{textContent:'−','aria-label':n+' down',on:()=>go(-10)}),i,el('button',{textContent:'+','aria-label':n+' up',on:()=>go(10)}),o); };
  return el('div',{className:'vols'},one('Music',()=>vMusic,v=>{ vMusic=v; store.set('vMusic',v); if (musicG) musicG.gain.value=v; },()=>audio()),one('Voice',()=>vVoice,v=>{ vVoice=v; store.set('vVoice',v); },()=>{ audio(); setTimeout(()=>speak('Hello! This is my voice.'),60); }));
}
function pause() {
  const tog=(n,g,f)=>{ const b=el('button',{on(){ f(); d(); }}), d=()=>{ b.textContent=n+(g()?': on':': off'); b.className=g()?'on':''; }; d(); return b; };
  const sv=savedAt?'Progress saved':'Not saved yet';
  modal('Paused',el('button',{className:'main',textContent:'Keep playing',style:'width:100%',on:closeM}),sliders(),role==='host'?el('div',{className:'vol dfr'},el('b',{textContent:'Mode'}),diffSeg(()=>S.diff,i=>{ S.diff=i; S.easy=i===0?1:0; diff=i; saveNow(); })):null,
    el('div',{className:'opts'},tog('Sound',()=>snd,()=>{ audio(); snd=!snd; store.set('snd',snd); if (master) master.gain.value=snd?.5:0; }),tog('Voice',()=>voiceOn,()=>{ voiceOn=!voiceOn; store.set('voiceEn',voiceOn); if (!voiceOn) hushVoice(); else speak('Hello! This is my voice.'); }),
      el('button',{textContent:'My book: '+dexN(S.dex)+' of '+ALL.length,on:book}), el('button',{textContent:'How to play',on:help}), el('button',{textContent:'Exit to start',on(){ saveNow(); if (role==='guest') { try { link.send('{"t":"bye"}'); } catch {} } role=''; location.hash=''; location.reload(); }})),
    el('p',{className:'sv',textContent:sv+'. Day '+S.day+', level '+S.lvl+', '+soles(S.money)+'.'}),
    el('div',{className:'opts sm'},el('button',{textContent:'Download backup',on(){ const a=el('a',{href:URL.createObjectURL(new Blob([JSON.stringify(saveOf(S))],{type:'application/json'})),download:'prickle-park-day-'+S.day+'.json'}); a.click(); setTimeout(()=>URL.revokeObjectURL(a.href),4000); }})));
}
function help() {
  const c=(img,t)=>el('div',{className:'how'},typeof img==='string'?el('img',{src:img,alt:''}):img, el('b',{textContent:t}));
  const ar=el('div',{className:'harr',innerHTML:'<svg viewBox="0 0 40 40"><path d="M20 36L4 16h9V4h14v12h9z"/></svg>'});
  
  modal('How to play',el('div',{className:'hows'},c(ar,'Follow the arrow'),c(el('div',{className:'hbtn',textContent:'Go'}),'Press the button'),c(TH.heart,'Care for hedgehogs')),el('p',{textContent:isTouch?'Drag your finger to walk, or tap where you want to go.':'Walk with the arrow keys, or click where you want to go. Action: space. Turbo: Shift. Pick up or drop: Q. Throw: F.',style:'margin:12px 0;text-align:center'}),el('button',{className:'main',textContent:'Play',style:'width:100%',on:closeM}));
}
const diffSeg=(get,set)=>{ const w=el('div',{className:'seg dif',role:'group','aria-label':'Difficulty'}), d=()=>w.replaceChildren(...DIFF.map((o,i)=>el('button',{textContent:o.n,className:i===get()?'on':'',on(){ set(i); d(); }}))); d(); return w; };
/* nada se compra por accidente: ignora toques pegados a la apertura y dobles toques */
let buyT=0; const buyIt=m=>{ const n=performance.now(); if (n<buyT) return; buyT=n+450; send(m); };
function askBuild(z) { const o=ZONES[z]; buyT=performance.now()+450; 
  modal('Build the '+o.n+'?',el('div',{className:'reqs'},el('img',{src:TH['z:'+z],alt:''}),el('div',{},el('b',{textContent:o.n}),el('span',{className:'pay'},el('img',{src:TH.coin,alt:''}),soles(o.cost)),el('small',{textContent:'You have '+soles(S.money)}))),
    el('div',{className:'opts'},el('button',{className:'main',textContent:'Yes, build it!',on(){ if (performance.now()<buyT) return; closeM(); send({t:'p',x:me.x,z:me.z,r:me.r,mv:0}); send({t:'a',b:z}); }}),el('button',{textContent:'Not now',on:closeM}))); }
function askHouse(k) { const o=HOME[k]; buyT=performance.now()+450; const no=S.money<o.cost;
  modal(o.n,el('div',{className:'reqs'},el('img',{src:TH['h:'+k],alt:''}),el('div',{},el('b',{textContent:'Room for '+o.cap+' hedgehogs'}),el('span',{className:'pay'},el('img',{src:TH.coin,alt:''}),soles(o.cost)),el('small',{textContent:'You have '+soles(S.money)}))),el('p',{textContent:'Decorate it as you like and bring hedgehogs to live here. Remember to visit and fill their food bowl!'}),
    el('div',{className:'opts'},el('button',{className:'main',disabled:no,textContent:no?'Not enough money yet':'Yes, buy it!',on(){ if (performance.now()<buyT) return; closeM(); send({t:'buy',k:'h:'+k}); }}),el('button',{textContent:'Not now',on:closeM}))); }
function shop() { buyT=performance.now()+450; shopOpen=true; drawFn=drawShop; drawShop(); }
/* tiendas de la ciudad */
const HI=['Fresh from the oven! What would you like?','Toys make happy hedgehogs!','Something warm for you?','Read a little every day and your park gets better!'];
function store_(i) { buyT=performance.now()+450; shopOpen=true; drawFn=()=>drawStore(i); drawStore(i);  }
const who=(img,t)=>el('div',{className:'who'},el('img',{src:img,alt:''}),el('p',{textContent:t}));
function drawStore(i) {
  const L=el('div',{className:'grid '+(i===3?'g3':'g2')}), price=v=>[el('img',{src:TH.coin,alt:''}),soles(v)];
  if (i===3) for (const k in SKILL) { const l=S.sk[k]||0, v=skillCost(S,k), mx=l>=10; L.append(el('button',{className:'it'+(mx?' has':''),disabled:mx||S.money<v,on(){ buyIt({t:'buy',k:'s:'+k}); }},el('img',{src:TH['s:'+k],alt:''}),el('b',{textContent:SKILL[k].n}),el('small',{textContent:SKILL[k].d}),el('span',{className:'dots','aria-label':'Level '+l+' of 10'},...Array.from({length:10},(_,j)=>el('i',{className:j<l?'y':''}))),el('span',{className:'pr'},...(mx?['Complete']:price(v))))); }
  else for (const k in GOODS) if (GOODS[k].s===i) { const v=goodCost(S,k), has=S.fx[k]; L.append(el('button',{className:'it'+(has?' has':''),disabled:!!has||S.money<v,on(){ buyIt({t:'buy',k:'g:'+k}); }},el('img',{src:TH['g:'+k],alt:''}),el('b',{textContent:GOODS[k].n}),el('small',{textContent:GOODS[k].d}),el('span',{className:'pr'},...(has?['Used today']:price(v))))); }
  modal(CITY.shops[i][7],who(TH['shop:'+i],HI[i]),L); $('modal').querySelector('.hd').insertBefore(el('span',{className:'purse'},el('img',{src:TH.coin,alt:''}),soles(S.money)),$('modal').querySelector('.x')); shopOpen=true; shopKey=sKey();
}
/* vecinos en su casa: piden un erizo y pagan más */
function askHome(i) {
  const q=S.req[i], n=RESID[i]; if (!q) {  return modal(n,who(TH['home:'+i],'Hello! I do not need anything today. Come back another day!'),el('button',{className:'main',textContent:'Bye!',style:'width:100%;margin-top:14px',on:closeM})); }
  const t='I am looking for a '+BREED[q.b].n+' hedgehog'+(q.q?', '+RANK[q.q].n+' or better':'')+'. Can you bring me one?'; 
  modal(n,who(TH['home:'+i],t),el('div',{className:'reqs'},el('img',{src:TH['cat:'+q.b],alt:''}),el('div',{},el('b',{textContent:BREED[q.b].n}),el('span',{className:'tag',textContent:RANK[q.q].n+(q.q?' or better':''),style:rankCss(q.q)}),el('span',{className:'pay'},el('img',{src:TH.coin,alt:''}),soles(q.pay)),el('small',{textContent:q.d>1?'You have '+q.d+' days':'Last day!'}))),el('p',{textContent:'Pick up the hedgehog in your park and carry it here.'}),el('button',{className:'main',textContent:'I will bring it!',style:'width:100%;margin-top:14px',on:closeM}));
}
/* conversar: dice lo que quiere y hay que ofrecerle lo correcto para convencerlo */
const WISH={food:['My hedgehog is so hungry!','My hedgehog ate all its food!'],toy:['My hedgehog wants to run!','My hedgehog needs exercise!'],can:['My hedgehog is very thirsty!','It is so hot for my hedgehog!'],bed:['My hedgehog is very sleepy!','My hedgehog sleeps on the floor!'],scratch:['My hedgehog wants a place to hide!','My hedgehog needs a little home!'],cat:['I feel a little lonely.','I would love a tiny friend!']};
const OFFER={food:'We have food bags!',toy:'We have running wheels!',can:'We have water bottles!',bed:'We have cozy beds!',scratch:'We have play houses!',cat:'Adopt a hedgehog!'};
/* libro de colección */
let bookSet=0;
function book() { const n=dexN(S.dex); shopOpen=true; drawFn=drawBook; drawBook();  }
function drawBook() {
  const n=dexN(S.dex), old=$('modal').querySelector('.card'), sc=old?.classList.contains('bk')?old.scrollTop:0, tx=$('modal').querySelector('.sets')?.scrollLeft||0, s=SETS[bookSet], next=Object.keys(DEXGIFT).find(d=>+d>n);
  const L=el('div',{className:'grid bookg'},...s.k.map(k=>{ const i=ALL.indexOf(k), q=parseInt(S.dex[i],16), bb=S.dexb[i]==='1', lk=BREED[k].lvl>S.lvl;
    return el('div',{className:'it bc'+(q?'':' miss')},el('img',{src:TH['cat:'+k],alt:q?BREED[k].n:'Missing: '+BREED[k].n}),el('img',{className:'bbi'+(bb?'':' miss'),src:TH['baby:'+k],alt:bb?'Baby found':'Baby missing'}),el('b',{textContent:BREED[k].n}),q?el('span',{className:'rar',textContent:RANK[q-1].n,style:rankCss(q-1)}):el('small',{textContent:lk?'From level '+BREED[k].lvl:'Not found yet'})); }));
  modal('My Hedgehog Book',el('div',{className:'bkh'},el('b',{textContent:n+' of '+ALL.length}),el('div',{className:'pb'},el('i',{style:'width:'+n/ALL.length*100+'%;background:#ff5b35'})),el('span',{textContent:next?'Gift at '+next:'Complete!'})),
    el('div',{className:'sets'},...SETS.map((q,i)=>{ const h=q.k.filter(k=>has(S,k)).length; return el('button',{className:(i===bookSet?'on':'')+(h===q.k.length?' full':''),on(){ bookSet=i; drawBook(); $('modal').querySelector('.card').scrollTop=0; }},q.n,el('small',{textContent:h+'/'+q.k.length})); })),L,
    el('p',{className:'bkp',textContent:'Find new ones in surprise boxes, in the city, or raise a baby. Babies in the book: '+dexN(S.dexb)+'.'}));
  const c=$('modal').querySelector('.card'); c.classList.add('bk'); c.scrollTop=sc; const T=$('modal').querySelector('.sets'); T.scrollLeft=tx; { const o=T.querySelector('.on'); if (o.offsetLeft-T.offsetLeft<T.scrollLeft||o.offsetLeft-T.offsetLeft+o.offsetWidth>T.scrollLeft+T.clientWidth) T.scrollLeft=o.offsetLeft-T.offsetLeft-20; } shopOpen=true; drawFn=drawBook; shopKey=sKey();
}
const BUSY=['Hello! I am just taking a walk today.','What a nice day! I do not need anything.','Your park is so cute! Maybe another day.','Sorry, I am waiting for a friend.','I already went shopping today. Thank you!','I have to go home soon. See you!','Hedgehogs are so funny! Have a nice day!'];
function chat(n) {
  if (!n) return; const img=TH['np:'+n.k], bye=(t,ms)=>{  modal('Neighbor',who(img,t)); const c=$('modal').firstChild; setTimeout(()=>{ if ($('modal').firstChild===c&&!$('modal').hidden) closeM(); },ms||2200); };
  if (S.phase!=='open'||S.t<14) { n.no=performance.now()+9000; return bye('Hello! Is your shop closed now? Invite me when it is open!',3000); } if (!willing(S).includes(n.k)) { n.noDay=S.day; return bye(pick(BUSY),2600); }
  const all=Object.keys(WISH).filter(k=>k==='cat'?nCats(S)>1:S.lvl>=PROD[k].lvl), w=pick(all); let L=[w]; const rest=Object.keys(WISH).filter(k=>k!==w); while (L.length<3) L.push(rest.splice(Math.random()*rest.length|0,1)[0]); L.sort(()=>Math.random()-.5);
  let tries=2; const line=pick(WISH[w]);
  const draw=(t,out)=>{  modal('Neighbor',who(img,t),el('div',{className:'grid g3 say'},...L.map(k=>el('button',{className:'it',disabled:out.includes(k),on(){
    if (k===w) { const q=n.o.position; send({t:'invite',i:n.k,x:+q.x.toFixed(2),z:+q.z.toFixed(2),w}); n.no=performance.now()+3000; return bye('That sounds great! I am going to your shop!',1500); }
    if (--tries) draw('Hmm, not that. '+line,[...out,k]); else { n.no=performance.now()+40000; bye('No, thank you. Maybe later!'); } }},el('img',{src:TH[k],alt:''}),el('b',{textContent:OFFER[k]}))))); };
  draw(line,[]);
}
function drawShop() {
  const T=['Places','Hedgehogs','Supplies','Upgrades',...(S.easy?[]:['Prices'])], L=el('div',{className:shopTab<4?'grid':''}), sc=$('modal').querySelector('.card')?.scrollTop||0; if (shopTab>=T.length) shopTab=0;
  const card=(img,n,d,o,key)=>{ const lk=S.lvl<o.lvl, has=key[0]==='u'&&S.up[key.slice(2)], no=lk||S.money<o.cost; return el('button',{className:'it'+(lk?' lk':'')+(has?' has':''),disabled:no||!!has,on(){ buyIt({t:'buy',k:key}); }},el('img',{src:img,alt:''}),el('b',{textContent:n}),d?el('small',{textContent:d}):null,el('span',{className:'pr'},...(has?['Owned']:lk?['Level '+o.lvl]:[el('img',{src:TH.coin,alt:''}),soles(o.cost)]))); };
  if (shopTab===0) { const sale=forSale(S.own); for (const k of Object.keys(ZONES).sort((a,b)=>ZONES[a].cost-ZONES[b].cost)) { const o=ZONES[k], has=S.own[k], op=sale.includes(k);
    L.append(el('button',{className:'it'+(has?' has':op?'':' lk'),disabled:has||!op||S.money<o.cost,on(){ closeM(); buyIt({t:'buy',k:'z:'+k}); }},el('img',{src:TH['z:'+k],alt:''}),el('b',{textContent:o.n}),el('small',{textContent:'For: '+Object.values(BREED).filter(b=>b.z===k&&!b.set).map(b=>b.n).join(', ')}),el('span',{className:'pr'},...(has?['Open']:op?[el('img',{src:TH.coin,alt:''}),soles(o.cost)]:['Later'])))); } }
  if (shopTab===0) { L.append(el('h3',{className:'sep',textContent:'Houses in the city: decorate them and bring hedgehogs home'})); for (const k in HOME) { const o=HOME[k], has=!!S.homes[k]; L.append(el('button',{className:'it'+(has?' has':''),disabled:has,on(){ askHouse(k); }},el('img',{src:TH['h:'+k],alt:''}),el('b',{textContent:o.n}),el('small',{textContent:'Fits '+o.cap+' hedgehogs'}),el('span',{className:'pr'},...(has?['Yours']:[el('img',{src:TH.coin,alt:''}),soles(o.cost)])))); } }
  if (shopTab===0) { L.append(el('h3',{className:'sep',textContent:'City attractions: each one brings more visitors'})); const nx=nextLand(S); for (const k in LAND) { const o=LAND[k], has=S.lm[k], op=k===nx; L.append(el('button',{className:'it'+(has?' has':op?'':' lk'),disabled:has||!op||S.money<o.cost,on(){ closeM(); buyIt({t:'buy',k:'l:'+k}); }},el('img',{src:TH['l:'+k],alt:''}),el('b',{textContent:o.n}),el('span',{className:'pr'},...(has?['Open']:[el('img',{src:TH.coin,alt:''}),soles(o.cost)])))); } }
  if (shopTab===1) { for (const k in MBOX) { const v=mCost(S,k), full=k==='fresh'&&!missing(S).length; L.append(el('button',{className:'it my',disabled:full||S.money<v,on(){ buyIt({t:'buy',k:'m:'+k}); }},el('img',{src:TH[k==='any'?'mystery':'freshbox'],alt:''}),el('b',{textContent:MBOX[k].n}),el('small',{textContent:full?'You have all of them for now!':MBOX[k].d}),el('span',{className:'pr'},...(full?['Level '+Math.min(14,S.lvl+1)]:[el('img',{src:TH.coin,alt:''}),soles(v)])))); } }
  if (shopTab===1) for (const k of JOBS) L.append(card(TH['cat:'+k],BREED[k].n,'Loves: '+ZONES[BREED[k].z].n,BREED[k],'c:'+k));
  if (shopTab===2) for (const k in PROD) L.append(card(TH[k],PROD[k].n,'You have '+(S.shelf[k]+S.boxes.filter(b=>b.k===k).reduce((a,b)=>a+b.n,0)),PROD[k],'p:'+k));
  if (shopTab===3) for (const k in UPG) L.append(card(TH[k],UPG[k].n,UPG[k].d,UPG[k],'u:'+k));
  if (shopTab===4) { L.append(el('p',{textContent:'Low: some buy extra. High: you earn more, but some leave upset.',style:'padding-bottom:8px'})); for (const k in S.pr) { if (PROD[k]&&S.lvl<PROD[k].lvl) continue; L.append(el('div',{className:'row3'},el('img',{src:TH[k==='cats'?'cat':k],alt:''}),el('b',{textContent:k==='cats'?'Hedgehogs':PROD[k].n}),el('div',{className:'seg'},...['Low','Normal','High'].map((t,i)=>el('button',{textContent:t,className:S.pr[k]===i?'on':'',on(){ send({t:'price',k,v:i}); }}))))); } }
  modal('Shop',el('div',{className:'tabs'},...T.map((t,i)=>el('button',{textContent:t,className:i===shopTab?'on':'',on(){ shopTab=i; drawShop(); }})),el('span',{className:'purse'},el('img',{src:TH.coin,alt:''}),soles(S.money))),shopTab===1?el('div',{},el('button',{className:'main',textContent:'Hedgehog clothes',style:'width:100%;margin-bottom:10px',on(){ shopOpen=false; dress(0); }}),el('p',{textContent:`You have ${nCats(S)} of ${catCap(S)} hedgehogs. Each one is a surprise:`}),el('div',{className:'rk'},...RANK.map((r,q)=>el('span',{textContent:r.n,style:rankCss(q)})))):null,L); shopOpen=true; $('modal').querySelector('.card').scrollTop=sc; shopKey=sKey();
}
let budK='', shopKey='', endShown=0; const sKey=()=>[S.money|0,S.lvl,S.cats.length,S.boxes.map(b=>b.k+b.n),JSON.stringify([S.up,S.pr,S.shelf,S.own,S.lm,S.sk,S.fx,S.dex,S.dexb,Object.keys(S.homes)])].join();
function endCard() {
  endShown=S.day; const t=S.st, ps=Object.values(S.players).sort((a,b)=>b.sc-a.sc), n=Math.max(0,t.ok), st=n>=(S.easy?8:12)?3:n>=(S.easy?3:6)?2:1;
  const c=(img,v,l)=>el('div',{},el('img',{src:img,alt:''}),el('b',{textContent:v}),l);
  const q=MILE[S.day], gn=S.goals.filter(g=>g.ok).length;
  modal(S.day===100?'100 days! You did it!':'Day '+S.day+' complete!',el('div',{className:'st3','aria-label':st+' out of 3 stars',innerHTML:[0,1,2].map(i=>`<svg viewBox="0 0 24 24" class="${i<st?'y':''}" style="animation-delay:${i*.25}s"><path d="M12 1.8l3.1 6.6 7.2.9-5.3 5 1.4 7.1L12 17.9l-6.4 3.5L7 14.3l-5.3-5 7.2-.9z"/></svg>`).join('')}),
    el('div',{className:'tot'},c(TH.coin,soles(t.inc),'Earned'),c(TH.heart,String(n),'Happy customers'),c(TH.cat,String(t.adopt),'Adopted')),
    S.day===100?el('p',{className:'mile',textContent:'You built the best hedgehog park in the world. You can keep playing as long as you want!'}):null,
    q?el('p',{className:'mile',style:rankCss(q),textContent:'Gift tomorrow: '+(q===4?'an ':'a ')+RANK[q].n+' hedgehog!'}):S.day<100?el('p',{className:'nxt',textContent:'Next gift: day '+Object.keys(MILE).find(d=>+d>S.day)}):null,
    el('p',{textContent:'Daily missions: '+gn+' of 3'+(gn===3?'. All complete!':'')}),
    t.rent?el('p',{textContent:`Park bills: ${soles(t.rent)}. Total spent today: ${soles(t.out)}.`}):null,
    S.easy||!t.bad?null:el('p',{textContent:`${t.bad} customers left upset.`}),
    ...(ps.length>1?ps.map((p,i)=>el('div',{className:'pl'},el('span',{},el('i',{className:'dot',style:'background:'+PCOL[p.c]}),p.n),el('span',{textContent:(i?'':'Champion! ')+Math.round(p.sc)+' points'}))):[]),
    el('button',{className:'main nx',textContent:'Next day',on(){ send({t:'next'}); }}),true);
   saveNow(); [523,659,784,1046].forEach((f,i)=>tone(f,.3,'triangle',.1,null,i*.25));
}

/* --- mejor amigo y ropa --- */
let DR=null, evSaid='', budWait=0; const myBud=()=>S.cats.find(a=>a.bud===myId), lookKey=(a,o={})=>'look:'+[a.b,a.bb?1:'',o.ht??a.ht??'',o.fc??a.fc??'',o.bc??a.bc??''].join(',');
function buddyM() {
  if (!role) return; const a=myBud(); if (!a) return pickBud(); DR=null;
  const i=el('input',{maxLength:12,value:a.n,'aria-label':'Name',autocomplete:'off'}); i.onchange=()=>send({t:'bud',i:a.i,n:i.value}); i.onkeydown=e=>{ if (e.key==='Enter') i.blur(); };
  modal('My best friend',el('div',{className:'bud'},el('img',{src:TH[lookKey(a)],alt:''}),el('div',{},el('label',{textContent:'Name'}),i,el('p',{textContent:a.n+' follows you everywhere, catches gifts and finds coins.'}))),
    el('div',{className:'opts bopt'},el('button',{className:'main',textContent:'Clothes',on(){ if (i.value!==a.n) send({t:'bud',i:a.i,n:i.value}); dress(a.i); }}),el('button',{textContent:'Choose another',on:pickBud}),el('button',{textContent:'Stay in the shop',on(){ send({t:'bud',i:0}); closeM(); }})));
}
function pickBud() {
  DR=null; const L=S.cats.filter(a=>!a.sold&&a.m!=='adopt'&&(!a.bud||a.bud===myId)&&(!a.by||a.by===myId));
  modal('Choose your best friend',el('p',{textContent:L.length?'It will follow you everywhere!':'You need a hedgehog first.',style:'padding-bottom:10px'}),el('div',{className:'grid'},...L.map(a=>el('button',{className:'it'+(a.bud===myId?' has':''),on(){ if (a.bud===myId) return buddyM(); budWait=performance.now(); send({t:'bud',i:a.i,n:a.n}); }},el('img',{src:TH[lookKey(a)],alt:''}),el('b',{textContent:a.n}),el('small',{textContent:a.bb?'Baby':RANK[a.q].n})))));
}
const drSig=()=>{ const a=DR&&allCats(S).find(a=>a.i===DR.i); return a?JSON.stringify([a.ht,a.fc,a.bc,a.n,S.money|0,S.lvl,Object.keys(S.clo),S.cats.length]):''; };
function dress(id,tab) {
  const all=allCats(S).filter(a=>!a.sold&&a.m!=='adopt').sort((a,b)=>(b.bud===myId)-(a.bud===myId)), a=all.find(a=>a.i===id)||all[0]; if (!a) return pickBud(); const card=$('modal').querySelector('.card'), sc=DR&&card?card.scrollTop:0, sx=$('modal').querySelector('.who2')?.scrollLeft||0; tab=tab||(DR&&DR.tab)||'h';
  const f=SLOT[tab], L=[el('button',{className:'it'+(a[f]?'':' on'),on(){ send({t:'wear',i:a.i,s:tab,k:''}); }},el('b',{textContent:'Nothing',style:'margin:auto'}))];
  for (const k of Object.keys(CLO).filter(k=>CLO[k].s===tab)) { const o=CLO[k], own=S.clo[k], lk=!own&&S.lvl<o.l, on=a[f]===k; L.push(el('button',{className:'it'+(on?' on':lk?' lk':''),disabled:!own&&(lk||S.money<o.c),on(){ if (own) return send({t:'wear',i:a.i,s:tab,k:on?'':k}); buyIt({t:'buy',k:'w:'+k}); }},el('img',{src:TH['w:'+k],alt:''}),el('b',{textContent:o.n}),el('span',{className:'pr'},...(own?[on?'Wearing':'Wear']:lk?['Level '+o.l]:[el('img',{src:TH.coin,alt:''}),soles(o.c)])))); }
  modal('Clothes',el('div',{className:'who2'},...all.map(c=>el('button',{className:c===a?'on':'','aria-label':c.n,on(){ dress(c.i,tab); }},el('img',{src:TH['cat:'+c.b],alt:''}),el('span',{textContent:c.n})))),
    el('div',{className:'drs'},el('div',{className:'pv'},el('img',{src:TH[lookKey(a)],alt:''}),el('b',{textContent:a.n}),el('span',{className:'purse'},el('img',{src:TH.coin,alt:''}),soles(S.money))),el('div',{},el('div',{className:'tabs'},...[['h','Hats'],['f','Glasses'],['b','Back']].map(([k,n])=>el('button',{textContent:n,className:k===tab?'on':'',on(){ dress(a.i,k); }}))),el('div',{className:'grid g3'},...L))));
  DR={i:a.i,tab}; DR.sig=drSig(); $('modal').querySelector('.card').scrollTop=sc; $('modal').querySelector('.who2').scrollLeft=sx;
}

/* --- modo decoración: se arrastran los muebles con el dedo o el mouse --- */
let DM=null, dmP=null; const canDeco=()=>{ const h=homeAt(me.x,me.z); return h&&S.homes[h]?h:!outside(me.z)?'shop':''; };
function decoOn() { if (!playing()) return; const at=canDeco(); if (!at) return; if (at==='shop'&&S.phase==='open') return toast('Decorate the shop in the morning, before you open','bad',3600); calmKeys(); me.path=null; DM={at,sel:null,tab:S.deco.some(e=>!e.at)?'My things':'Furniture',cx:me.x,cz:me.z,sig:''}; document.body.classList.add('dmode'); $('dm').hidden=false; drawDM(); }
function decoOff() { DM=null; DMO=null; dmP=null; document.body.classList.remove('dmode'); $('dm').hidden=true; GUIDE.box.visible=false; saveNow(); }
const dmSig=()=>JSON.stringify([DM.at,DM.sel,DM.tab,S.money|0,S.lvl,S.deco.map(e=>[e.i,e.at,e.r])]);
function drawDM() {
  const sc=$('dm').querySelector('.dmi')?.scrollLeft||0, tb=DM.tab, stored=S.deco.filter(e=>!e.at), sel=DM.sel, q=sel&&sel.i&&S.deco.find(e=>e.i===sel.i&&e.at===DM.at); if (sel&&sel.i&&!q) DM.sel=null;
  const G=['My things','Furniture','Garden','Fun','Special','Rugs'], L=[];
  if (tb==='My things') { const N={}; for (const e of stored) (N[e.k]=N[e.k]||[]).push(e); for (const k in N) L.push(el('button',{className:'it',on(){ if (performance.now()<buyT) return; buyT=performance.now()+300; send({t:'deco',o:'put',i:N[k][0].i,at:DM.at}); }},el('img',{src:TH['d:'+k],alt:''}),el('b',{textContent:DECO[k].n}),el('span',{className:'pr',textContent:'x'+N[k].length}))); if (!L.length) L.push(el('p',{className:'dme',textContent:'Nothing stored. Choose a group and buy something new!'})); }
  else for (const k of Object.keys(DECO).filter(k=>DECO[k].g===tb).sort((a,b)=>DECO[a].l-DECO[b].l||DECO[a].c-DECO[b].c)) { const o=DECO[k], lk=S.lvl<o.l; L.push(el('button',{className:'it'+(lk?' lk':''),disabled:lk||S.money<o.c,on(){ if (performance.now()<buyT) return; buyT=performance.now()+450; send({t:'deco',o:'buy',k,at:DM.at}); }},el('img',{src:TH['d:'+k],alt:''}),el('b',{textContent:o.n}),el('span',{className:'pr'},...(lk?['Level '+o.l]:[el('img',{src:TH.coin,alt:''}),soles(o.c)])))); }
  const nm=q?DECO[q.k].n:sel&&sel.f?FIXT[sel.f].n:'Drag things to move them';
  const kids=[el('div',{className:'dmh'},el('b',{textContent:nm}),q?el('button',{textContent:'Rotate',on:dmRotate}):null,q?el('button',{textContent:'Put away',on(){ send({t:'deco',o:'rm',i:q.i}); DM.sel=null; }}):null,el('span',{className:'purse'},el('img',{src:TH.coin,alt:''}),soles(S.money)),el('button',{className:'main',textContent:'Done',on:decoOff})),
    el('div',{className:'dmt'},...G.map(g=>el('button',{textContent:g+(g==='My things'&&stored.length?' '+stored.length:''),className:g===tb?'on':'',on(){ DM.tab=g; drawDM(); $('dm').querySelector('.dmi').scrollLeft=0; }}))),el('div',{className:'dmi'},...L)];
  $('dm').replaceChildren(...kids); $('dm').querySelector('.dmi').scrollLeft=sc; DM.sig=dmSig();
}
function dmRotate() { const q=DM&&DM.sel&&S.deco.find(e=>e.i===DM.sel.i); if (q) send({t:'deco',o:'mv',i:q.i,x:q.x,z:q.z,r:(q.r+1)&3}); }
function dmPick(x,z) {
  const L=[]; for (const e of S.deco) if (e.at===DM.at) { const [w,d]=dims(DECO[e.k],e.r); L.push({i:e.i,x:e.x,z:e.z,r:e.r,w,d,f1:DECO[e.k].f?1:0}); } if (DM.at==='shop') for (const k in FIXT) { const o=fixO(k); L.push({f:k,x:o.x/K,z:o.z/K,r:0,w:FIXT[k].w,d:FIXT[k].d,f1:0}); }
  return L.filter(q=>Math.abs(x-q.x)<q.w/2+.2&&z>q.z-q.d/2-.75*(1-q.f1)&&z<q.z+q.d/2+.2).sort((a,b)=>a.f1-b.f1||dist(a.x,a.z,x,z+.2)-dist(b.x,b.z,x,z+.2))[0];
}
const dmFits=q=>fitsAt(S,DM.at,q.w,q.d,q.x,q.z,q.f1,q.i||q.f);
{ const cv=$('cv');
  cv.addEventListener('pointerdown',e=>{ if (!DM||dmP) return; e.preventDefault(); const g=ground(e); if (!g) return; cv.setPointerCapture(e.pointerId); const q=dmPick(g[0]/K,g[1]/K); dmP={id:e.pointerId,gx:g[0]/K,gz:g[1]/K,sx:e.clientX,sy:e.clientY,cx:DM.cx,cz:DM.cz,q:q&&{...q,ox:q.x,oz:q.z}}; DM.sel=q?(q.i?{i:q.i}:{f:q.f}):null; drawDM(); });
  cv.addEventListener('pointermove',e=>{ if (!DM||!dmP||e.pointerId!==dmP.id) return; if (Math.hypot(e.clientX-dmP.sx,e.clientY-dmP.sy)<6&&!dmP.mv) return; dmP.mv=1;
    if (dmP.q) { const g=ground(e); if (!g) return; const s=v=>Math.round(v*4)/4; dmP.q.x=s(dmP.q.ox+g[0]/K-dmP.gx); dmP.q.z=s(dmP.q.oz+g[1]/K-dmP.gz); DMO=dmP.q; } else { const u=.017*zoom; DM.cx=dmP.cx-(e.clientX-dmP.sx)*u; DM.cz=dmP.cz-(e.clientY-dmP.sy)*u*1.25; } });
  const up=e=>{ if (!dmP||e.pointerId!==dmP.id) return; const q=dmP.q, mv=dmP.mv; dmP=null; if (!DM||!q||!mv) return; if (e.type!=='pointerup'||q.x===q.ox&&q.z===q.oz) { DMO=null; return; } if (!dmFits(q)) { DMO=null; tone(180,.2,'square',.05); return toast('It does not fit there','bad'); } send(q.i?{t:'deco',o:'mv',i:q.i,x:q.x,z:q.z,r:q.r}:{t:'deco',o:'fix',k:q.f,x:q.x,z:q.z}); const was=DMO; setTimeout(()=>{ if (DMO===was) DMO=null; },900); };
  cv.addEventListener('pointerup',up); cv.addEventListener('pointercancel',up); }
function stepDM(dt) {
  const B=GUIDE.box; if (!DM) { if (B) B.visible=false; return; } if (DM.at==='shop'&&S.phase==='open'||DM.at!=='shop'&&!S.homes[DM.at]) return decoOff(); if (!dmP&&DM.sig!==dmSig()) drawDM();
  const [a,b,c,d]=areaOf(DM.at); DM.cx=clamp(DM.cx,a*K,b*K); DM.cz=clamp(DM.cz,c*K,d*K); let q=DMO; if (!q&&DM.sel) { if (DM.sel.i) { const e=S.deco.find(e=>e.i===DM.sel.i); if (e&&e.at===DM.at) { const [w,h]=dims(DECO[e.k],e.r); q={x:e.x,z:e.z,w,d:h,i:e.i,f1:DECO[e.k].f?1:0}; } } else { const o=fixO(DM.sel.f); q={x:o.x/K,z:o.z/K,w:FIXT[DM.sel.f].w,d:FIXT[DM.sel.f].d,f:DM.sel.f,f1:0}; } }
  B.visible=!!q; if (q) { B.position.set(q.x*K,.085,q.z*K); B.scale.set((q.w+.12)*K,(q.d+.12)*K,1); B.material.color.set(!DMO||dmFits(q)?'#4fd06a':'#ff4a3d'); }
}

/* --- etiquetas sobre la escena --- */
const LB={};
function label(k,x,y,z,sig,build) { let l=LB[k]; if (!l) { l=LB[k]={e:el('div',{className:'lb'},el('div'))}; $('labels').append(l.e); } l.seen=1; if (l.sig!==sig) { l.sig=sig; l.e.firstChild.replaceChildren(...build()); } const [a,b,v]=proj(x,y,z); l.e.style.transform=`translate(${a.toFixed(1)}px,${b.toFixed(1)}px)`; l.e.style.display=v?'':'none'; }
const pbar=(v,c)=>el('div',{className:'pb'},el('i',{style:`width:${v}%;background:${c||(v<30?'#d9452a':v<60?'#e7a21a':'#3f9e4d')}`}));
const tag=(k,a,x,y,z,sig,top)=>label(k,x,y,z,sig+a.q+a.n+(a.bud||'')+(a.bb?a.bb/5|0:''),()=>[el('div',{className:'hn'},...[...top().filter(Boolean).map(t=>el('div',{},t)),a.q>2?el('span',{className:'rar'+(a.q>5?' hot':''),textContent:RANK[a.q].n,style:rankCss(a.q)}):null,a.bud&&a.bud===myId?el('span',{className:'rar bby',textContent:'Best friend'}):null,a.bb?el('span',{className:'rar bby',textContent:'Baby'}):null,el('i',{textContent:a.n||BREED[a.b].n,style:a.q&&a.q<3?'color:'+['','#b9f7bf','#b5deff'][a.q]:''}),a.bb?pbar(a.bb,'#ff8fb5'):null].filter(Boolean))]);
function labels() {
  for (const k in LB) LB[k].seen=0;
  if (role) {
    if (npcOn) for (const n of NP) if (n.say&&(n.say!=='talk'||n===talkTo)) { const q=n.o.position; label('n'+n.k,q.x,q.y+(n.kid?1.35:1.85),q.z,n.say,()=>[n.say==='wave'||n.say==='talk'?el('span',{className:'bub',textContent:'Hello!'}):el('span',{className:'bub wish'},el('img',{src:TH[n.say]||TH.heart,alt:''}))]); }
    for (const i in S.players) { const p=S.players[i], e=ents['p'+i+p.c+p.hat]; if (!e||shutIn(e.o.position.x,e.o.position.z)) continue; const q=e.o.position;
      label('p'+i,q.x,p.carry?2:1.95,q.z,p.n+p.em+p.c+!!p.carry,()=>[p.em?el('div',{},el('span',{className:'bub',textContent:EMO[p.em-1]})):'',+i===myId?'':el('span',{className:'nm',textContent:p.n,style:'background:'+PCOL[p.c]})]); }
    for (const c of S.cust) { const e=ents['k'+c.i]; if (!e||shutIn(e.o.position.x,e.o.position.z)) continue; const q=e.o.position, wait=c.st==='pay'||c.no, pp=Math.round(clamp(c.p/D(S).pat,0,1)*10)*10;
      if (c.st==='out') { if (c.say) label('k'+c.i,q.x,1.95,q.z,c.say,()=>[el('span',{className:'bub bad',textContent:c.say})]); else if (c.mood===1&&c.got) label('k'+c.i,q.x,1.95,q.z,'g',()=>[el('span',{className:'bub'},el('img',{src:TH['cat:'+c.got],alt:''}))]); continue; }
      const its=c.st==='pay'?(c.cat?['cat']:c.bag):c.want; label('k'+c.i,q.x,1.95,q.z,its+'|'+(wait?pp:'')+c.no+c.st,()=>[el('span',{className:'bub'+(c.no?' bad no':'')},...(c.st==='pay'&&!c.cat&&its.length>1?[el('img',{src:TH[its[0]],alt:''}),'x'+its.length]:its.map(k=>el('img',{src:TH[k],alt:''}))),c.st==='pay'?el('img',{src:TH.coin,alt:'',className:'mini'}):''),wait?pbar(pp):'']); }
    const busyMe=!!S.players[myId]?.act, pc=S.players[myId]?.carry, hold=pc&&pc.t==='cat'?pc.i:0;
    const inH=homeAt(me.x,me.z); for (const a of allCats(S)) { const e=ents['c'+a.i]; if (a.hm&&a.hm!==inH) continue; if (!e||a.m==='adopt'||shutIn(e.o.position.x,e.o.position.z)) continue; const q=e.o.position;
      if (hold===a.i&&busyMe) continue;
      /* su nombre en chiquito, la categoría si es especial, y arriba el dibujo de lo que más le urge */
      { const z=QSIZE[a.q]*bigness(a), y=q.y+.3+.36*z+(a.q>4?.12:0), need=[['food',a.h,40],['tub',a.c,45],['l',a.l,35]].filter(n=>n[1]<n[2]).sort((x,y)=>x[1]/x[2]-y[1]/y[2])[0], low=a.m==='naughty'||a.m==='escape'?'n':a.m==='eat'||a.m==='toeat'||a.m==='fly'||a.m==='bath'?'':need?need[0]:''; const f=BREED[a.b].z, wish=!low&&!a.hm&&!S.own[f]&&!a.by&&!(busyMe&&S.players[myId].ai===a.i)&&((performance.now()/2600|0)+a.i)%9===0, ask=!a.hm&&wants(S,a)>=0;
        tag('c'+a.i,a,q.x,y,q.z,low+(wish?f:'')+(ask?'$':''),()=>[wish?el('span',{className:'bub wish'},el('img',{src:TH['z:'+f],alt:'Wants: '+ZONES[f].n})):null,low?el('span',{className:'bub'+(low==='n'?' bad no':' wish')},...(low==='n'?['Catch me!']:[el('img',{src:TH[low==='l'?'heart':low==='food'?'feed':'tub'],alt:''})])):null,ask&&!low?el('span',{className:'bub wish'},el('img',{src:TH.coin,alt:'A neighbor wants this one'})):null]); } }
    for (const w of S.wild||[]) { const e=ents['w'+w.i]; if (e) { const q=e.o.position; tag('w'+w.i,w,q.x,q.y+.42+.36*QSIZE[w.q],q.z,'',()=>[]); } }
  }
  for (const k in LB) if (!LB[k].seen) { LB[k].e.remove(); delete LB[k]; }
}
/* --- panel --- */
let goalK='', faceC=-1, placeI=-1, hudAt=0, tSig='', ob=null, line=[], zAt=0;
let monWas=null;
function hud(now) {
  if (now-hudAt<100) return; hudAt=now; if (monWas!==null&&S.money<monWas-.5) { const e=el('div',{className:'spent',textContent:'-'+soles(monWas-S.money)}); $('hud').append(e); setTimeout(()=>e.remove(),1500); } monWas=S.money; const np=Object.keys(S.players).length;
  { const sm=innerWidth<960; $('mon').textContent=S.money>=1e6?'$'+(S.money/1e6).toFixed(2)+'M':sm&&S.money>=1e5?'$'+Math.floor(S.money/1e3)+'K':soles(S.money); $('lvn').textContent=(sm?'Lv ':'Level ')+S.lvl; } $('xp').style.width=clamp(S.xp/need(S.lvl)*100,0,100)+'%';
  $('ph').textContent='Day '+S.day; { const k=JSON.stringify([S.goals,S.evt]); if (k!==goalK) { goalK=k; $('goal').replaceChildren(el('b',{className:'gt',textContent:'Daily missions'}),...S.goals.map(g=>el('div',{className:g.ok?'ok':''},el('img',{src:TH[GOALS[g.k].ic]||TH.cat,alt:''}),el('span',{textContent:GOALS[g.k].n}),el('b',{textContent:g.ok?'✓':g.h+'/'+g.n}),el('i',{textContent:'$'+g.r}))),...(S.evt?[el('div',{className:'ev'},el('img',{src:TH['e:'+S.evt.k]||TH.coin,alt:''}),el('span',{textContent:EVT[S.evt.k].n}),el('small',{textContent:EVT[S.evt.k].d}))]:[])); } const c=S.players[myId]?.c; if (c!==faceC&&c!==undefined) { faceC=c; $('meI').src=TH['face:'+c]; $('meI').style.background=PCOL[c]; } let pl=-1; CITY.shops.forEach((b,i)=>{ if (inBox(b,me.x,me.z)) pl=i; }); CITY.houses.forEach((b,i)=>{ if (inBox(b,me.x,me.z)) pl=10+i; }); if (pl!==placeI) { placeI=pl; if (pl>=0) toast(pl<10?CITY.shops[pl][7]:RESID[pl-10]+'\'s house','',1800); } } $('tm').style.width=(S.phase==='open'?S.t/DAYLEN*100:S.phase==='prep'?100:0)+'%'; $('emo').hidden=np<2||!!DM; { const a=canDeco(), ok=!!a&&!DM&&(a!=='shop'||S.phase!=='open'); if ($('bDeco').hidden===ok) $('bDeco').hidden=!ok; } $('ok').hidden=performance.now()-savedAt>1300;
  if (DR&&DR.sig!==drSig()) dress(DR.i); { const b=myBud(), k=b?lookKey(b):'?'; if (k!==budK) { budK=k; $('bBudI').src=b?TH[k]:TH.heart; $('bBudT').textContent=b?'My friend':'Choose a friend'; $('bBud').classList.toggle('new',!b); } if ($('bBud').hidden!==!!DM) $('bBud').hidden=!!DM; }
  { const o=S.evt, g=o&&EVT[o.k]; if (o&&g.g&&S.drops.length&&playing()&&evSaid!==o.k) { evSaid=o.k; speak(g.d); } }
  if (S.phase==='end'&&endShown!==S.day) endCard(); if (S.phase!=='end'&&endShown) closeM();
  if (shopOpen&&shopKey!==sKey()) (drawFn||drawShop)();
  /* objetivo */
  let o=objective(S,ghost(),myId); if (o&&ob&&o.k[0]==='z'&&ob.k[0]==='z'&&o.k!==ob.k&&!(S.zc[ob.k.slice(1)]>0)&&now-zAt<15000) o=ob; else if (!ob||!o||o.k!==ob.k) zAt=now; ob=o;   /* no cambia de zona a cada rato */ if ($('tipT').textContent!==(o?o.l:'')) { $('tipT').textContent=o?o.l:''; $('tip').hidden=!o; if (o) $('tipI').src=TH[o.ic]||TH.box; }
  tellTask(o,now); if (o&&playing()) { line=route(me.x,me.z,o.x,o.z); } else line=[];
}
/* flecha que rebota y camino de puntas en el piso */
const M4=new T3.Matrix4();
function guide(t,dt) {
  const A=GUIDE.arrow, D=GUIDE.dots; A.visible=!!ob&&playing()&&!(S.players[myId]?.act&&S.players[myId].ak!=='stock'); D.count=0; if (!A.visible) return;
  const hi=ob.k==='serve'?1.9:ob.k==='catch'?3.2:ob.k.startsWith('sh')?2.6:1.7; const hid=shutIn(ob.x,ob.z), ox=hid?DOOR.x:ob.x, oz=hid?7.9*K:ob.z; if (dist(A.position.x,A.position.z,ox,oz)>1.5) A.position.set(ox,hi,oz); A.position.x+=(ox-A.position.x)*Math.min(1,dt*10); A.position.z+=(oz-A.position.z)*Math.min(1,dt*10); A.position.y=hi+.45+Math.abs(Math.sin(t*4))*.35; A.rotation.set(-.62,Math.sin(t*2)*.35,0);
  let x=me.x, z=me.z, off=.9+(t*1.6)%.9, n=0; for (const [px,pz] of line) { const d=dist(x,z,px,pz), a=Math.atan2(px-x,pz-z); while (off<d-.35&&n<14) { M4.makeRotationY(a); M4.setPosition(x+(px-x)*off/d,.09,z+(pz-z)*off/d); D.setMatrixAt(n++,M4); off+=.9; } off-=d; x=px; z=pz; if (off<0) off=.2; } D.count=n; D.instanceMatrix.needsUpdate=true;
}
function buttons() {
  const p=ghost(), t=p.act&&p.ak&&findTarget(S,p,{k:p.ak,id:p.ai})||here(), sig=t?t.k+t.ic:'', b=$('bE'); target=t;
  if (sig!==tSig) { tSig=sig; $('bEi').hidden=!t; if (t) $('bEi').src=TH[t.ic]||TH.box; $('bEt').textContent=t?t.l:''; b.classList.toggle('on',!!t); }
  const pg=S.players[myId]?.pg||0; b.style.setProperty('--p',Math.min(1,pg)*360+'deg'); { const cat=p.carry&&p.carry.t==='cat', nc=!p.carry&&!p.act&&nearCat(S,p); $('bD').hidden=!(p.carry||nc)||!!p.act; const x=p.carry?'Drop':'Pick up'; if ($('bD').textContent!==x) $('bD').textContent=x; $('bF').hidden=!cat||!!p.act||!!S.cats.find(a=>a.i===p.carry.i)?.bb; } $('bT').style.setProperty('--p',(1-clamp(me.cd/2,0,1))*360+'deg');
}

/* --- versión nueva publicada: en el inicio se carga sola; jugando solo avisa, para no cortar la partida --- */
const BUILD='/*BUILD*/'; let toldNew='';
async function checkNew() {
  if (local||!/^http/.test(location.protocol)) return;
  try { const v=(await (await fetch('version.json?t='+Date.now(),{cache:'no-store'})).json()).v; if (typeof v!=='string'||!/^\d+$/.test(v)||v===BUILD) return;
    if (!role) { if (sessionStorage.getItem('pp_v')===v) return; sessionStorage.setItem('pp_v',v); location.replace(location.pathname+'?v='+v+location.hash); }
    else if (toldNew!==v) { toldNew=v; toast('New update ready! Exit to start to get it','',6000); } } catch {}
}
setTimeout(checkNew,800); setInterval(checkNew,120000);

/* --- entrar y dibujar --- */
function enter() { monWas=null; stayOn();
  const p=S.players[myId]; me={x:p.x,z:p.z,r:p.r,mv:0,dash:0,cd:0,path:null,auto:false}; demo=null; $('menu').hidden=true; $('hud').hidden=false; $('bInv').hidden=!roomCode; $('coinI').src=TH.coin; say(''); document.activeElement?.blur();
  for (const i in ents) { SC.remove(ents[i].o); delete ents[i]; }
  if (!store.get('seen2')) { store.set('seen2',1); help(); }
}
const cam=V(0,0,0); let lowS=false, W=0,H=0,tp=performance.now(), slow=0, pr=Math.min(devicePixelRatio||1,isTouch?1.6:2);
function size() { if (W===innerWidth&&H===innerHeight) return; W=innerWidth; H=innerHeight; R.setPixelRatio(pr); R.setSize(W,H,false); CAM.aspect=W/H; CAM.updateProjectionMatrix(); }
function frame(now) {
  requestAnimationFrame(frame); const dt=Math.min(.1,(now-tp)/1000), t=now/1000; tp=now; size();
  if (dt>.034) slow++; else slow=Math.max(0,slow-.5); if (slow>90&&pr>.8) { slow=0; pr=Math.max(.8,pr*.75); W=0; if (!lowS&&(isTouch||pr<1.2)) { lowS=true; SUN.shadow.mapSize.set(1024,1024); SUN.shadow.map?.dispose(); SUN.shadow.map=null; R.shadowMap.autoUpdate=false; } }
  if (lowS&&(frame.s=!frame.s)) R.shadowMap.needsUpdate=true;
  const D=role?S:demo; if (!D) return;
  if (role&&S.players[myId]) {
    let x=joy.x, z=joy.z; const pl=playing();
    if (pl) { x+=(keys.KeyD||keys.ArrowRight?1:0)-(keys.KeyA||keys.ArrowLeft?1:0); z+=(keys.KeyS||keys.ArrowDown?1:0)-(keys.KeyW||keys.ArrowUp?1:0); } else x=z=0;
    if (pl&&ptr&&ptr.m&&(ptr.drag||now-ptr.t>260)) { ptr.held=true; const g=ground(ptr.e); if (g&&dist(g[0],g[1],me.x,me.z)>.35) { x=g[0]-me.x; z=g[1]-me.z; } }
    let d=Math.hypot(x,z), walk=false; if (d>.12) me.path=null; else if (pl&&me.path&&me.path.length) { const [px,pz]=me.path[0]; x=px-me.x; z=pz-me.z; d=Math.hypot(x,z); walk=true; }
    /* mientras trabaja se queda en su sitio: solo un empujón nuevo y claro lo detiene */
    { const A=S.players[myId], job=A.act&&A.ak!=='stock'; if (!job) { me.job=0; me.push=0; me.quit=0; me.held=d>.12; } else if (!me.quit) {
        if (!me.job) { me.job=1; me.push=0; } if (d<=.12||walk) { me.held=false; me.push=0; } else { me.push+=dt; if (me.push>(me.held?(A.ak==='serve'?.9:4.5):.3)) { me.quit=1; send({t:'stop'}); } }
        if (!me.quit) { x=z=d=0; walk=false; me.path=null; } } }
    me.cd=Math.max(0,me.cd-dt); me.dash=Math.max(0,me.dash-dt); let s=speedOf(S)*(me.dash>0?2:1)*dt; me.mv=0;
    if (walk) { const near=me.auto&&dist(me.x,me.z,...me.go)<.25; if (d<=s||near) { me.path.shift(); if (near) me.path=[]; if (!me.path.length) { me.path=null; if (me.auto) { me.auto=false; act(); } } else me.mv=1; } else { const ox=me.x, oz=me.z; [me.x,me.z]=walkTo(me.x,me.z,x/d*s,z/d*s,.3); me.r=Math.atan2(x,z); me.mv=1; if (dist(ox,oz,me.x,me.z)<s*.15&&(me.stk=(me.stk||0)+1)>12) { me.stk=0; if (me.free>0) me.path=null; else me.free=1.5; } } }
    else if (d>.12) { s*=Math.min(1,d*1.15)/d; [me.x,me.z]=walkTo(me.x,me.z,x*s,z*s,.3); me.r=Math.atan2(x,z); me.mv=1; }
    me.free=Math.max(0,(me.free||0)-dt);   /* si algo chico le corta el paso, lo deja pasar un momento: nunca queda pegado */
    if (me.mv) { const ox=me.x, oz=me.z; if (!me.free) [me.x,me.z]=bump(S,ox,oz,.26,s); if (me.path&&dist(ox,oz,me.x,me.z)>s*.5&&(me.bk=(me.bk||0)+1)>20) { me.bk=0; me.free=1.5; } else if (!me.path) me.bk=0; }
    { const p=S.players[myId], q=p.act&&!me.mv&&actSpot(S,p); if (q) {   /* se pone de costado para que se vea lo que hace, y la cámara se acerca */
        if (p.ak==='wash'||p.ak==='clean'||p.ak==='pet') { const g=p.ak==='wash'?1.02:p.ak==='pet'?.74:.82; if (!me.side) me.side=p.ak==='wash'?-1:me.x>=q.x?1:-1; const c=1-Math.exp(-dt*9); [me.x,me.z]=walkTo(me.x,me.z,(q.x+me.side*g-me.x)*c,(q.z+(p.ak==='wash'?.22:-.2)-me.z)*c,.3); }
        me.r=angle(me.r,Math.atan2(q.x-me.x,q.z-me.z),1-Math.exp(-dt*12)); } else me.side=0;
      me.near=(me.near||0)+((p.act&&!me.mv&&/^(wash|clean|pet|feed|build)$/.test(p.ak)?1:0)-(me.near||0))*(1-Math.exp(-dt*5));
      if (p.act&&now-actSnd>(ACT_T[p.ak]||1e9)) { actSnd=now; if (p.ak==='wash') { tone(rnd(700,1300),.07,'sine',.07,rnd(1300,1900)); tone(rnd(300,420),.12,'triangle',.05,rnd(200,300)); } else if (p.ak==='clean') tone(rnd(180,240),.14,'triangle',.09,rnd(260,340)); else if (p.ak==='feed') tone(rnd(900,1500),.025,'square',.022); else if (p.ak==='build') { tone(210,.07,'square',.09,120); tone(900,.03,'triangle',.06); } else if (p.ak==='pet') tone(rnd(420,470),.2,'sine',.05,rnd(480,540)); } }
    if (outside(me.z)) for (const n of NP) if (!n.gone&&n.role!=='swing') { const q=n.o.position, d=dist(q.x,q.z,me.x,me.z), m=n.kid?.42:.52; if (d<m&&d>.01) [me.x,me.z]=walkTo(me.x,me.z,(me.x-q.x)/d*(m-d),(me.z-q.z)/d*(m-d),.3); }   /* a los vecinos no se los atraviesa */
    if (me.dash>0&&me.mv&&Math.random()<dt*40) burst(me.x,.15,me.z,[PCOL[S.players[myId].c],'#fff6e2'],2,1.4,.13);
    const tall=clamp(H/W,.5,1.9), dd=(10+Math.max(0,tall-1)*4.4)*zoom*(1-.36*(me.near||0))*(1-.2*(me.inn=(me.inn||0)+((placeI>=0?1:0)-(me.inn||0))*(1-Math.exp(-dt*4)))), L=clamp(5-(W/H-1)*2,2,6.5);
    cam.lerp(vec.set(clamp(me.x,outside(me.z)?-CITY.x+4:Math.min(-L,WEST+9*K-L),outside(me.z)?CITY.x-4:L),.6,outside(me.z)?Math.min(me.z-.9,CITY.z-4):clamp(me.z-.9,-4.6*K,3.2*K)),1-Math.exp(-dt*6)); if (DM) { const side=innerHeight<=560&&innerWidth>=560; cam.lerp(vec.set(DM.cx+(side?1.9:0),0,DM.cz+(side?0:1.1)),1-Math.exp(-dt*12)); const q=clamp(12.5*zoom*(1+Math.max(0,tall-1)*.35),8,22); CAM.position.set(cam.x,cam.y+q*.92,cam.z+q*.55); CAM.lookAt(cam); } else { CAM.position.set(cam.x,cam.y+dd*.8,cam.z+dd*.68); CAM.lookAt(cam); } stepDM(dt);
    buttons(); hud(now); guide(t,dt);
  } else if (!role) { const n=W>H, a=Math.sin(t*.3)*.35; CAM.position.set((n?-5.65:-4.6)+a,n?2.3:3,n?4.9:6.1); CAM.lookAt(n?-5.7:-4.6,n?.95:-.25,-.6); cam.set(-4.6,0,0); GUIDE.arrow.visible=false; }
  sync(D,myId,t,dt); stepFx(D,t,dt); stepFront(D,!!role&&!!me&&outside(me.z),dt); { const on=!!role&&!!me&&me.z>3; cityG.visible=on; stepNpcs(t,dt,on); } stepParts(dt); labels(); if (role&&thumbStep()) { R.setClearColor(0,0); W=0; size(); } R.render(SC,CAM); if ((frame.k=(frame.k||0)+1)%600===0) purgeCats(D);
}
let actSnd=0; const ACT_T={wash:230,clean:300,feed:65,build:435,pet:380};
let myCol=0, myHat=0, diff=1;
function menu() {
  const p=store.get('me')||{c:Math.random()*8|0,h:0}; myCol=clamp(p.c|0,0,7); myHat=clamp(p.h|0,0,4); $('name').value=typeof p.n==='string'?p.n:'';
  const d=()=>{ $('cols').replaceChildren(...KIDS.map((b,i)=>el('button',{className:i===myCol?'on':'','aria-label':b,on(){ myCol=i; d(); }},el('img',{src:TH['face:'+i],alt:''})))); $('who').textContent=KIDS[myCol]; if (demo&&demo.players[1]) { demo.players[1].c=myCol; demo.players[1].hat=myHat; } }; d();
  const get=k=>{ const o=store.get(k); return okSave(o)?o:null; }, sv=get('save'), cp=get('copy');
  if (sv) { $('bPlayT').textContent='Continue'; $('bPlayS').textContent=`Day ${sv.day}, level ${sv.lvl}`; $('bNew').hidden=false; } if (cp&&(!sv||cp.at>(sv.at||0))) { $('bCopy').hidden=false; $('bCopy').textContent=`Continue ${String(cp.from||'a friend').slice(0,14)}'s park (day ${cp.day})`; }
  const swap=(o,q)=>{ if (sv) modal(q,el('p',{textContent:`You have a park on day ${sv.day}. Continuing will replace it.`}),el('div',{className:'opts'},el('button',{className:'main',textContent:'Yes, replace it',on(){ closeM(); host(o); }}),el('button',{textContent:'No, go back',on:closeM}))); else host(o); };
  diff=clamp(sv&&num(sv.diff)?sv.diff:(store.get('diff')??1),0,2)|0; $('difM').replaceChildren(diffSeg(()=>diff,i=>{ diff=i; store.set('diff',i); }));
  if (/^\d+$/.test(BUILD)) $('ver').textContent='Version '+new Date(+BUILD).toLocaleString('en-US',{day:'numeric',month:'short',hour:'numeric',minute:'2-digit'});
  $('volMenu').replaceChildren(sliders());
  $('bPlay').onclick=()=>host(sv); $('bNew').onclick=()=>swap(null,'Start over?'); $('bCopy').onclick=()=>swap(cp,'Continue that park?'); $('bJoin').onclick=()=>join($('code').value); $('code').onkeydown=e=>{ if (e.key==='Enter') join($('code').value); };
  for (const [b,x] of [['bFr','pFr'],['bMe','pMe']]) $(b).onclick=()=>{ for (const y of ['pFr','pMe']) $(y).hidden=y!==x||!$(y).hidden; };
  $('file').onchange=async e=>{ const f=e.target.files[0]; e.target.value=''; if (!f||f.size>2e5) return; try { const o=JSON.parse(await f.text()); if (!okSave(o)) throw 0; swap(o,'Load this backup?'); } catch { say('That file is not a backup of this game.'); } }; $('bLoad').onclick=()=>$('file').click();
  const h=location.hash.slice(1).toUpperCase(); if (/^[A-Z0-9]{5}$/.test(h)) { $('code').value=h; $('pFr').hidden=false; say('You are invited! Press Join.'); }
}
try {
  initView($('cv')); thumbs(); shrinkWorld(.82); WG.scale.setScalar(K); demo=newGame(); demo.phase='demo'; demo.own={track:1}; for (const b of ['swimmer','skater','dj','astro','gardener']) { const a=addCat(demo,b,...rugSpot()); if (b==='skater'||b==='dj') a.m='race'; a._w=rnd(0,6); a._v=rnd(1.6,2.8); a._t=a.m==='race'?1e9:0; } addPlayer(demo,1,{n:'',c:0,h:0}); Object.assign(demo.players[1],{x:-5.6*K,z:.35*K,r:0}); demo.shelf={food:18,toy:16,can:14,bed:12,scratch:10}; demo.lvl=9;
  menu(); requestAnimationFrame(frame);
} catch (e) { console.error(e); menu(); say('This browser could not start the 3D view. Try an updated Chrome, Edge or Safari.'); busy(true); }
if (local) window.__m={T3,WG,SC,cityG,cityB,get OBST(){return OBST},blocked,walkTo,startEvent,EVT,CLO,buddyM,pickBud,dress,FX2,lookKey,handle,makeHuman,customerLook,ROLES,spawn,CAM,T3,ents,HOME,DECO,FIXT,homeAt,doorOf,bowlOf,allCats,decoOn,decoOff,get DM(){return DM},get told(){return told},get VP(){return VP},speak,spoken,conns,again,get link(){return link},get peer(){return peer},ACT,ALL,SETS,TH,thQ,book,dexAdd,mCost,get NP(){return NP},throwIt,chat,here,LAND,CITY,K,counterOf,homeOf,step,RANK,addBox,collide,addCat,makeCat,get S(){return S},act,turbo,tapAt,saveNow,get ob(){return ob},get target(){return target},get me(){return me},set me(v){me=v},send,findTarget,sync,R};
