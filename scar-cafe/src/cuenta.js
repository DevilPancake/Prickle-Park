/* ===== cuentas: usuario y contraseña, con el progreso guardado en internet (Firebase: Auth + Firestore, por REST) =====
   Los dos datos de CLOUD son públicos por diseño: lo que protege cada partida son las reglas de Firestore (reglas-firestore.txt).
   Si se dejan vacíos, el juego funciona sin cuentas. La contraseña nunca se guarda en el juego. */
const CLOUD=Object.assign({key:'AIzaSyDmoUrdr9n__SA5EGhUNXDKXe9z95FvIPE',project:'scar-cafe',auth:'https://identitytoolkit.googleapis.com/v1',tok:'https://securetoken.googleapis.com/v1',db:'https://firestore.googleapis.com/v1'},window.CLOUD_TEST), cloudOn=()=>!!(CLOUD.key&&CLOUD.project);
const AST={busy:0,held:false,ready:true,at:0,off:false,relog:false,mode:'new',msg:'',skip:false}; let TOK=null;
const lsGet=k=>{ try { return JSON.parse(localStorage.getItem('rosypaws_'+k)); } catch { return null; } }, lsSet=(k,v)=>{ try { if (v==null) localStorage.removeItem('rosypaws_'+k); else localStorage.setItem('rosypaws_'+k,JSON.stringify(v)); return true; } catch { return false; } };
const DEV=(()=>{ let d=lsGet('dev'); if (typeof d!=='string'||!d) lsSet('dev',d=Array.from(crypto.getRandomValues(new Uint8Array(8)),b=>b.toString(36)).join('')); return d; })();
const SLOTS=['save','copy','me','uid','save100','med','esc'], accGet=k=>lsGet(k+'_'+ACC.id), accSet=(k,v)=>lsSet(k+'_'+ACC.id,v);
/* sy: {ut: versión de internet que ya tenemos, d: hay cambios sin subir} */
const syGet=()=>accGet('sy')||{}, sySet=o=>accSet('sy',{...syGet(),...o}), dirtyA=()=>{ if (ACC&&!syGet().d) sySet({d:1}); };
async function api(url,o={}) {
  const c=new AbortController(), t=setTimeout(()=>c.abort(),o.ms||15000); let r;
  try { r=await fetch(url,{method:o.m||'POST',headers:{...(o.form?{'Content-Type':'application/x-www-form-urlencoded'}:o.b?{'Content-Type':'application/json'}:{}),...(o.t?{Authorization:'Bearer '+o.t}:{})},body:o.form||(o.b?JSON.stringify(o.b):undefined),keepalive:!!o.keep,signal:c.signal}); const j=await r.json().catch(()=>({})); if (r.ok) return j; const e=j.error||{}, q=Array.isArray(j)?(j[0]||{}).error||{}:e; throw Object.assign(new Error(q.message||'HTTP '+r.status),{code:q.status||'',http:r.status}); }
  catch (e) { if (!e.http) e.net=true; throw e; } finally { clearTimeout(t); }
}
const mailOf=u=>u.toLowerCase()+'@devilpancake.github.io';   /* solo un identificador: nadie recibe correos ahí */
const whyA=e=>{ const m=String(e.message||''); return e.net?'Could not connect. Check your internet.':/EMAIL_EXISTS/.test(m)?'That username is taken. Choose another one.':/INVALID_LOGIN|INVALID_PASSWORD|EMAIL_NOT_FOUND/.test(m)?'Wrong username or password.':/WEAK_PASSWORD|PASSWORD_DOES_NOT/.test(m)?'The password needs at least 6 characters.':/TOO_MANY/.test(m)?'Too many tries. Wait a few minutes.':/DISABLED/.test(m)?'This account is turned off.':'Accounts are not working right now. Try again later.'; };
const setTok=(i,r,s)=>{ TOK={i,x:Date.now()+(+s||3600)*1000-90000}; ACC.r=r; lsSet('acct',ACC); };
async function token() {
  if (TOK&&Date.now()<TOK.x) return TOK.i; if (token.p) return token.p;
  return token.p=(async()=>{ try { const j=await api(CLOUD.tok+'/token?key='+CLOUD.key,{form:'grant_type=refresh_token&refresh_token='+encodeURIComponent(ACC.r)}); setTok(j.id_token,j.refresh_token,j.expires_in); AST.relog=false; return TOK.i; } catch (e) { if (e.http&&/TOKEN|USER/.test(e.message)) AST.relog=true; throw e; } finally { token.p=null; } })();
}
const docU=()=>CLOUD.db+'/projects/'+CLOUD.project+'/databases/(default)/documents/saves/'+ACC.id;
async function readDoc() { try { const j=await api(docU(),{m:'GET',t:await token()}); let d=null; try { d=JSON.parse(j.fields.d.stringValue); } catch {} return {ut:j.updateTime,dev:((j.fields||{}).dev||{}).stringValue||'',d}; } catch (e) { if (e.http===404) return null; throw e; } }
const bundle=()=>{ const o={}; for (const k of SLOTS) o[k]=accGet(k); return o; }, take=q=>{ let keep=0; for (const k of SLOTS) { /* una versión vieja del juego no conoce la partida de 100 días: no la borra */ if (q.d&&!(k in q.d)) { if (accGet(k)) keep=1; continue; } accSet(k,q.d?q.d[k]:null); } sySet({ut:q.ut,d:keep,p:0,ok:1}); };
const dscA=o=>[[o&&o.save,'Endless'],[o&&o.save100,'100 days']].filter(q=>q[0]&&num(q[0].day)).map(q=>tr(q[1])+': '+tr('Day '+q[0].day).toLowerCase()).join(' · ')||tr('New game');
const dayOf=o=>o?Math.max(...[o.save,o.copy,o.save100].map(s=>s&&num(s.day)?s.day:0)):0;
/* sube la partida. Solo escribe si nadie más la cambió desde la última vez: así dos aparatos nunca se borran entre sí */
async function push(keep) {
  if (!ACC||AST.held||!AST.ready||!cloudOn()) return false; if (!syGet().d) return true; if (AST.busy) return AST.busy;
  return AST.busy=(async()=>{ try {
    for (let n=0;n<3;n++) {
      const sy=syGet(), s=JSON.stringify(bundle()); if (s.length>900000) return false; sySet({d:0,p:1});
      try { const t=await token(); const j=await api(docU()+'?'+(sy.ut?'currentDocument.updateTime='+encodeURIComponent(sy.ut):'currentDocument.exists=false'),{m:'PATCH',t,keep:keep&&s.length<50000,b:{fields:{d:{stringValue:s},dev:{stringValue:DEV},u:{stringValue:ACC.u},day:{integerValue:String(dayOf(bundle()))}}}}); sySet({ut:j.updateTime,ok:1,p:0}); AST.at=Date.now(); AST.off=false; return true; }
      catch (e) { sySet({d:1,p:0}); if (!/PRECONDITION|EXISTS|NOT_FOUND|ABORTED/.test(e.code)&&e.http!==409&&e.http!==412) throw e; const q=await readDoc(); if (!q||q.dev===DEV) { sySet({ut:q?q.ut:null}); continue; } clash(q); return false; }
    } return false;
  } catch (e) { AST.off=true; if (AST.relog&&role&&!AST.said) { AST.said=1; toast('Log in again to save your game online','bad',6000); } return false; } finally { AST.busy=0; } })();
}
/* trae la partida al abrir el juego. Devuelve true si cambió lo que hay en este aparato */
async function pull() {
  const q=await readDoc(), sy=syGet(); if (sy.p) sy.d=1;
  if (!q) { let ad=false; sySet({ut:null}); if (!SLOTS.some(k=>k!=='me'&&accGet(k))&&(lsGet('save')||lsGet('copy')||lsGet('save100'))) { for (const k of SLOTS) accSet(k,lsGet(k)); for (const k of ['save','copy','uid','save100','med']) lsSet(k,null); ad=true; } AST.ready=true; sySet({d:1,ok:1}); await push(); return ad; }
  AST.ready=true; if (q.ut===sy.ut) { if (sy.d) { sySet({d:1}); await push(); } return false; }
  if (sy.d&&sy.ok) { if (q.dev===DEV) { sySet({ut:q.ut,d:1}); await push(); return false; } clash(q); return false; }
  take(q); return true;
}
/* la misma cuenta se usó en otro aparato: la persona elige qué partida queda */
function clash(q) {
  AST.held=true; const reload=()=>{ role=''; location.reload(); }, two=(t,o)=>{ const e=el('small'); e.textContent=dscA(o); return [el('span',{textContent:t}),e]; };
  modal('Two saved games',el('p',{textContent:'This account was also played on another device. Which game do you want to keep?'}),el('div',{className:'dec'},el('button',{className:'no two2',on(){ take(q); reload(); }},two('The other one',q.d)),el('button',{className:'main two2',on(){ sySet({ut:q.ut,d:1}); AST.held=false; closeM(); push().then(()=>{ if (!role) location.reload(); }); }},two('This one',bundle()))),true);
}
async function enterA(u,pw) {
  u=u.trim(); if (!/^[A-Za-z0-9_]{3,14}$/.test(u)) return sayA('The username needs 3 to 14 letters or numbers, with no spaces.'); if (pw.length<6) return sayA('The password needs at least 6 characters.');
  const nw=AST.mode==='new'; $('acc').querySelectorAll('button,input').forEach(e=>e.disabled=true); sayA(nw?'Creating your account…':'Logging in…'); let old=ACC;
  try { const j=await api(CLOUD.auth+'/accounts:'+(nw?'signUp':'signInWithPassword')+'?key='+CLOUD.key,{b:{email:mailOf(u),password:pw,returnSecureToken:true}}); ACC={id:j.localId,u,r:j.refreshToken}; setTok(j.idToken,j.refreshToken,j.expiresIn); AST.relog=false;
    try { await pull(); } catch {} if (AST.held) return; location.reload(); }
  catch (e) { ACC=old; accUI(); $('aU').value=u; $('aP').value=pw; sayA(whyA(e)); }
}
const sayA=t=>{ AST.msg=t; $('aM').textContent=tr(t); };
async function logout(force) {
  if (!force) { sayB('Saving…'); if (!await push()&&syGet().d) return modal('Your game is not saved online yet',el('p',{textContent:'It stays on this device, and it will be saved online the next time you log in here.'}),el('div',{className:'dec'},el('button',{className:'no',textContent:'Stay',on:closeM}),el('button',{className:'main',textContent:'Log out',on:()=>logout(1)}))); }
  if (!syGet().d) { for (const k of SLOTS) accSet(k,null); accSet('sy',null); } lsSet('acct',null); try { sessionStorage.removeItem('rp_skip'); } catch {} ACC=null; role=''; location.reload();
}
const sayB=t=>{ const e=$('aS'); if (e) e.textContent=tr(t); };
function accM() { modal('My account',el('p',{},el('b',{textContent:ACC.u})),el('p',{id:'aS',className:'hint',textContent:netA()}),el('div',{className:'seg',style:'margin-top:12px'},AST.relog?el('button',{className:'main',textContent:'Log in again',on(){ closeM(); AST.mode='in'; AST.form=true; menuUI(); $('aU').value=ACC.u; }}):el('button',{textContent:'Save now',on(){ sayB('Saving…'); push().then(()=>sayB(netA())); }}),el('button',{textContent:'Log out',on:()=>logout()}))); }
const netA=()=>AST.relog?'Log in again to save your game online.':AST.off?'Not saved online yet. It will try again by itself.':syGet().d?'There are changes to save.':'Your game is saved online.';
function accUI() {
  const nw=AST.mode==='new', d=dayOf({save:lsGet('save'),copy:lsGet('copy'),save100:lsGet('save100')}), pw=el('input',{id:'aP',type:'password',maxLength:64,placeholder:'Password','aria-label':'Password',autocomplete:nw?'new-password':'current-password'}), eye=el('button',{type:'button',className:'eye',textContent:'Show',on(){ pw.type=pw.type==='password'?'text':'password'; eye.textContent=tr(pw.type==='password'?'Show':'Hide'); }});
  const tab=(k,t)=>el('button',{type:'button',className:AST.mode===k?'on':'','aria-pressed':AST.mode===k,textContent:t,on(){ const u=$('aU').value; AST.mode=k; AST.msg=''; accUI(); $('aU').value=u; }});
  $('acc').replaceChildren(el('div',{className:'seg'},tab('new','Create account'),tab('in','Log in')),el('input',{id:'aU',maxLength:14,placeholder:'Username','aria-label':'Username',autocomplete:'username',autocapitalize:'none',spellcheck:false}),el('div',{className:'pwr'},pw,eye),
    el('button',{type:'submit',className:'main',textContent:nw?'Create account':'Log in'}),el('p',{id:'aM',role:'status',textContent:AST.msg}),nw?el('p',{className:'sm',textContent:(d&&!ACC?'Your shelter of day '+d+' will be saved in this account. ':'')+'Write your password down, because it cannot be recovered. Do not use one from another site.'}):null,
    el('div',{className:'row'},el('button',{type:'button',textContent:ACC?'Back':'Play without an account',on(){ AST.form=false; if (!ACC) { AST.skip=true; try { sessionStorage.setItem('rp_skip','1'); } catch {} }menuUI(); }}),(()=>{ const b=el('button',{type:'button',on(){ setLang(LANG==='es'?'en':'es'); }}); b.textContent=LANG==='es'?'English':'Español'; return b; })()));
}
/* qué se ve en el inicio: el formulario, o el menú de siempre */
function menuUI() {
  if (role) return; const on=cloudOn(), form=on&&(AST.form||!ACC&&!AST.skip); $('acc').hidden=!form; $('mn').hidden=form; if (form&&$('acc').dataset.l!==LANG+AST.mode+!!ACC) { $('acc').dataset.l=LANG+AST.mode+!!ACC; accUI(); }
  const b=$('bAcc'); b.hidden=!on; b.textContent=ACC?ACC.u:tr('Create account'); b.onclick=()=>{ if (ACC) return accM(); AST.form=true; menuUI(); };
  const [a,c,h]=saves(), two=(b,n,s)=>b.replaceChildren(el('span',{textContent:n}),el('small',{textContent:s})), wait=ACC&&!AST.ready; $('bPlay').disabled=!!wait; $('b100').disabled=!!wait; $('b100').hidden=!!wait; if (wait) $('bPlay').textContent=tr('Loading your game…'); else { const md=Object.values(store.get('med')||{}).filter(num), m=md.length?medalOf(Math.max(...md)):0; two($('bPlay'),'Endless',a?'Continue, day '+a.day:'No end'); two($('b100'),'100 days',h?'Continue, day '+h.day:m?['','Your best: bronze','Your best: silver','Your best: gold'][m]:'5 big goals'); } $('bNew').hidden=wait||!(a||h); const k=$('bCopy'); k.hidden=wait||!c; if (c) k.textContent=tr((c.from||'a friend')+"'s shelter, day "+c.day);
}
async function bootA() {
  try { AST.skip=sessionStorage.getItem('rp_skip')==='1'; } catch {}
  if (!cloudOn()||!ACC) return menuUI(); const has=syGet().ok; AST.ready=false; menuUI(); let ch=false;
  try { ch=await pull(); AST.off=false; } catch (e) { AST.off=true; if (!has) { AST.ready=false; menuUI(); $('bPlay').disabled=false; $('bPlay').textContent=tr('Try again'); $('bPlay').onclick=()=>location.reload(); return say(AST.relog?'Log in again to open your game.':'Could not load your game. Check your internet.'); } say('No connection. Your game stays on this device and will be saved online later.'); }
  if (ch) return location.reload(); AST.ready=true; menuUI();
}
setInterval(()=>{ if (role&&role!=='lost') push(); },45000); addEventListener('online',()=>{ if (role) push(); });
