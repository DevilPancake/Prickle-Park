/* --- red --- */
const ABC='ABCDEFGHJKLMNPQRSTUVWXYZ23456789', PRE='rosypaws-v10-', SELF=(()=>{ try { let t=sessionStorage.getItem('rp_tk'); if (!t) sessionStorage.setItem('rp_tk',t=Math.random().toString(36).slice(2,12)); return t; } catch { return Math.random().toString(36).slice(2,12); } })();
const mkCode=()=>Array.from(crypto.getRandomValues(new Uint8Array(5)),b=>ABC[b%32]).join('');
const local=/^(localhost|127\.0\.0\.1)$/.test(location.hostname), srv=local&&new URLSearchParams(location.search).get('srv');
const peerOpts=()=>srv?{host:'127.0.0.1',port:+srv,path:'/',secure:false,config:{iceServers:[]}}:{};
const say=t=>{ $('msg').textContent=t; };
const busy=b=>{ for (const i of ['bPlay','bJoin']) $(i).disabled=b; };
function prof() { const o={n:$('name').value.trim().slice(0,14)||'Player',c:myCol,h:UID,f:myFit}; store.set('me',o); return o; }
function host(save) {
  audio(); const me0=prof(); role='host'; myId=1; roomCode=''; S=newGame(save); addPlayer(S,1,me0); enter(); saveNow();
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
  l.on('open',()=>{ if (link!==l) return l.close(); const o=joinName||prof(); l.send(JSON.stringify({t:'hi',n:o.n,c:o.c,h:o.h,f:o.f,tk:SELF,...(role==='guest'&&me?{x:+me.x.toFixed(2),z:+me.z.toFixed(2)}:{})})); });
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
  try { localStorage.setItem('rosypaws_t','1'); savedAt=performance.now(); } catch { if (!saveBad) toast('This browser is blocking saves. Use a normal window, not a private one','bad',6000); saveBad=true; }
}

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
