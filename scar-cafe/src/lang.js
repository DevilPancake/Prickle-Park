/* ===== idiomas: el juego está escrito en inglés y cada jugador lo ve en su idioma. Los textos en español están en es.txt ===== */
let LANG=(()=>{ const ph=()=>{ try { return matchMedia('(pointer:coarse)').matches&&/^es/i.test(navigator.language)?'es':'en'; } catch { return 'en'; } }; try { const l=JSON.parse(localStorage.getItem('rosypaws_lang')); return l==='es'||l==='en'?l:ph(); } catch { return ph(); } })(), ESD=null, EST=null; const TRC=new Map(), TRMISS=new Set();
const FEMS=new Set('gaviota,foca,vaquita,cabrita,lagartija,suricata,chinchilla,llamita,boutique,túnica,chompita,pelota,corona,tiara,malteada,tortuga,rana,ardilla,nutria,guarida,comida,cama,galleta,boina,bufanda,cadena,capa,alas,camita,concha,piscina,caja,torre'.split(',')), low1=s=>s.charAt(0).toLowerCase()+s.slice(1), up1=s=>s.replace(/^([¡¿"“]*)(\p{L})/u,(m,a,b)=>a+b.toUpperCase());
function langLoad() {
  ESD=new Map(); EST=[]; const N=Object.values(SPEC).map(q=>q.n).sort((a,b)=>b.length-a.length), sp='((?:baby |old )?(?:'+N.join('|')+'))', pl='('+N.map(plural).join('|')+')', esc=s=>s.replace(/[.*+?^$()|[\]\\]/g,'\\$&');
  for (const l of ESTX.trim().split('\n')) { const i=l.indexOf(' ~ '); if (i<0) continue; const a=l.slice(0,i), b=l.slice(i+3).trim(); if (!/\{[nsp]?\}/.test(a)) { ESD.set(a,b); if (!ESD.has(low1(a))) ESD.set(low1(a),low1(b)); { const c=a.toLowerCase(); if (!ESD.has(c)) ESD.set(c,b.toLowerCase()); } continue; }
    EST.push({w:a.replace(/\{[nsp]?\}/g,'').length,r:new RegExp('^'+esc(a).replace(/\{([nsp]?)\}/g,(m,k)=>k==='n'?'([\\d,]+)':k==='s'?sp:k==='p'?pl:'(.+?)')+'$','s'),b}); }
  /* frases que siempre van después de un nombre: "Luna is hungry" */
  for (const p of [...Object.values(NW),...Object.values(ILLN),...Object.values(YUCK),'is sick']) { const t=ESD.get(p); if (t) for (const [x,y] of [['','{0} '+t],['!','¡{0} '+t+'!']]) EST.push({w:p.length+1+x.length,r:new RegExp('^(.+?) '+esc(p+x)+'$'),b:y}); }
  EST.sort((a,b)=>b.w-a.w); for (const k of Object.keys(SPEC)) { const n=SPEC[k].n, f=FEMS.has(low1(ESD.get(SPEC[k].N))); ESD.set(n,low1(ESD.get(SPEC[k].N))); ESD.set('baby '+n,ESD.get(n)+' bebé'); ESD.set('old '+n,ESD.get(n)+(f?' viejita':' viejito')); }
}
const plural=n=>n==='bunny'?'bunnies':n==='pony'?'ponies':n==='fox'?'foxes':n==='sheep'?n:n+'s';
function trPart(s,f) { if (f.includes(',')) return s.split(', ').map(tr).join(', '); if (f.includes('.')) return s.split('. ').map(tr).join('. '); if (f.includes('%')) { const k=Object.values(SPEC).find(q=>plural(q.n)===s), e=k?ESD.get(k.n):s; return e==='hámster'?'hámsters':e==='cuy'?'cuyes':/[aeiouáéíóú]$/.test(e)?e.replace(/(\S+)( \S+)?$/,(m,a,b)=>a+'s'+(b?b+'s':'')):e+'es'; }
  if (!f) return s; let t=tr(s); const g=/[#@&]/.exec(f); if (g) { t=low1(t); const w=FEMS.has(t.split(' ')[0]); t=(g[0]==='#'?w?'una ':'un ':g[0]==='@'?w?'la ':'el ':w?'a la ':'al ')+t; } else if (f.includes('_')) t=low1(t); return f.includes('^')?up1(t):t; }
function tr(s) {
  if (LANG!=='es'||typeof s!=='string'||s.length<2||!/[A-Za-z]{2}/.test(s)) return s; if (!ESD) langLoad(); const c=TRC.get(s); if (c!==undefined) return c; if (TRC.size>5000) TRC.clear(); const t=tr0(s); TRC.set(s,t); return t; }
function tr0(s) {
  let e=ESD.get(s), m; if (e!==undefined) return e; const q=s.trim(); if (q!==s) { const t=tr(q); return s.slice(0,s.indexOf(q))+t+s.slice(s.indexOf(q)+q.length); }
  if (s.endsWith('!')&&(ESD.has(s.slice(0,-1))||/^(.+) \d+!$/.test(s)&&ESD.has(s.replace(/ \d+!$/,'')))) return '¡'+tr(s.slice(0,-1))+'!';
  if ((m=/^(.+?) (\d+%?)$/.exec(s))&&ESD.has(m[1])) return ESD.get(m[1])+' '+m[2]; if ((m=/^“(.+)”$/s.exec(s))) return '“'+tr(m[1])+'”';
  if ((m=/^(.+?)! (.+)$/.exec(s))&&ESD.has(m[1])&&ESD.has(m[2])) return '¡'+ESD.get(m[1])+'! '+ESD.get(m[2]);
  if (s.includes(', ')&&ESD.has(s.split(', ')[0])) { const L=s.split(', '), T=L.map(tr); if (T.every((t,i)=>t!==L[i]||ESD.has(L[i]))) return T.map((t,i)=>i?low1(t):t).join(', '); }
  for (const o of EST) if ((m=o.r.exec(s))) { const G=m; return o.b.replace(/\{(\d)([*#@&_%^,.]*)\}/g,(x,i,f)=>trPart(G[+i+1]??'',f)); }
  TRMISS.add(s); return s;
}
