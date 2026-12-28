/* ===== Rosy Paws: interfaz, sonido y controles ===== */
const $=i=>document.getElementById(i);
const el=(t,p={},...k)=>{ const e=document.createElement(t); for (const a in p) a==='on'?e.onclick=p.on:a==='style'?e.style.cssText=p.style:a in e?e[a]=p[a]:e.setAttribute(a,p[a]); e.append(...k.flat().filter(x=>x!=null)); return e; };
const store={get(k){ try { return JSON.parse(localStorage.getItem('rosypaws_'+k)); } catch { return null; } }, set(k,v){ try { localStorage.setItem('rosypaws_'+k,JSON.stringify(v)); } catch {} }};
const cash=v=>'$'+Math.floor(v).toLocaleString('en-US'), img=(k,c='')=>el('img',{src:icon(k),alt:'',className:c});
let S=null, myId=0, role='', roomCode='', peer=null, conns={}, link=null, demo=null, me=null, snd=store.get('snd')!==false, myCol=clamp((store.get('me')||{}).c??3,0,7)|0;
if (matchMedia('(pointer:coarse)').matches) document.body.classList.add('touch');

/* --- sonido --- */
let AC, master, musicG, bus=null; const vol=(k,d)=>{ const v=store.get(k); return num(v)&&v>=0&&v<=1?v:d; }; let vMusic=vol('vMusic',.35), vVoice=vol('vVoice',.5);
function audio() { if (AC) { AC.resume(); return; } const A=window.AudioContext||window.webkitAudioContext; if (!A) return; AC=new A(); master=AC.createGain(); master.gain.value=snd?.5:0; master.connect(AC.destination); musicG=AC.createGain(); musicG.gain.value=vMusic; musicG.connect(master); tune(); }
function tone(f,d=.12,type='sine',v=.2,f2,when=0) { if (!AC) return; const t=AC.currentTime+when,o=AC.createOscillator(),g=AC.createGain(); o.type=type; o.frequency.setValueAtTime(f,t); if (f2) o.frequency.exponentialRampToValueAtTime(f2,t+d); g.gain.setValueAtTime(0,t); g.gain.linearRampToValueAtTime(v,t+.008); g.gain.exponentialRampToValueAtTime(.0008,t+d); o.connect(g).connect(bus||master); o.start(t); o.stop(t+d+.02); }
const chime=(L,v=.1,s=.09)=>L.forEach((f,i)=>tone(f,.28,'triangle',v,null,i*s));
/* cajita musical, compás a compás */
let bar=0; function tune() { if (AC.state==='running'&&snd&&S&&!document.hidden) { bus=musicG; const ch=[[349,440,523,659],[294,349,440,523],[233,294,349,440],[262,330,392,466]][bar%4], up=[698,784,880,1047,1175,1319]; tone(ch[0]/2,1.1,'sine',.1); ch.forEach((f,i)=>tone(f,.5,'sine',.035,null,i*.3)); [3,2,1,2].forEach((j,i)=>tone(ch[j],.4,'sine',.028,null,1.2+i*.3)); let n=(bar*5)%6; for (let i=0;i<8;i++) if (Math.random()<.5) { n=clamp(n+pick([-1,1,1,-2,2]),0,5); tone(up[n],.7,'sine',.045,null,i*.3); tone(up[n]*2,.35,'sine',.012,null,i*.3); } bus=null; } bar++; setTimeout(tune,2400); }
const cry=s=>{ const f=rnd(.94,1.08); if (s==='cat') { tone(720*f,.1,'sine',.13,1050*f); tone(1000*f,.2,'sine',.13,640*f,.1); } else if (s==='dog') { tone(420*f,.08,'triangle',.2,250); tone(460*f,.09,'triangle',.2,250,.15); } else if (s==='alpaca') { tone(500*f,.35,'sine',.13,620*f); } else if (s==='pony') { for (let i=0;i<5;i++) tone((900-i*70)*f,.09,'triangle',.09,(780-i*70)*f,i*.08); } else { tone(1200*f,.07,'sine',.11,1700); tone(1300*f,.09,'sine',.11,1900,.1); } };
/* voz: femenina, en inglés, la más natural que tenga el navegador */
const synth=window.speechSynthesis; let voiceOn=store.get('voice')!==false;
const voz=()=>{ const V=synth?synth.getVoices().filter(v=>/^en/i.test(v.lang)):[]; return V.find(v=>/natural|online|premium|enhanced/i.test(v.name)&&/jenny|aria|ava|ana|samantha|zoe|emma/i.test(v.name))||V.find(v=>/samantha|zira|jenny|aria|ava|karen|moira|tessa|google us english|female/i.test(v.name))||V[0]; };
function speak(t,cut=true) { if (!voiceOn||!synth||vVoice<=0||document.hidden||!snd) return; if (cut) synth.cancel(); else if (synth.speaking) return; const u=new SpeechSynthesisUtterance(t); u.voice=voz()||null; u.lang='en-US'; u.volume=vVoice; u.pitch=1.18; u.rate=.95; synth.speak(u); }
const hushVoice=()=>{ if (synth) synth.cancel(); };

/* --- avisos --- */
function toast(t,c='',ms=2600) { const e=el('div',{className:'toast '+c,textContent:t}); $('toasts').append(e); while ($('toasts').children.length>3) $('toasts').firstChild.remove(); setTimeout(()=>e.remove(),ms); return e; }
const vec=new T3.Vector3(), proj=(x,y,z)=>{ vec.set(x,y,z).project(CAM); return [(vec.x+1)/2*innerWidth,(1-vec.y)/2*innerHeight,vec.z<1]; };
function fly(t,x,y,z) { const [a,b]=proj(x,y,z), e=el('div',{className:'fly',textContent:t,style:`left:${a|0}px;top:${b|0}px`}); $('labels').append(e); setTimeout(()=>e.remove(),1300); }
const PK=['#ff5fa0','#ff9ec4','#ffffff','#c39bf0','#ffd34d'];
function onEvents(L) {
  for (const [e,x,z,v] of L) {
    if (e==='pop') tone(480,.08,'sine',.14,820); else if (e==='pour') for (let i=0;i<5;i++) tone(260+i*40,.05,'triangle',.07,null,i*.05);
    else if (e==='voice') cry(v); else if (e==='bell') { tone(1568,.4,'sine',.08); tone(2093,.5,'sine',.05,null,.08); }
    else if (e==='heart') { chime([784,988,1175],.09,.07); burst(x,.9,z,PK,8,2.2,.1,1); fly('♥'.repeat(v),x,1.3,z); } else if (e==='love') { tone(880,.12,'sine',.08,1175); burst(x,.9,z,PK,3,1.8,.08,1); }
    else if (e==='ready') { toast(v+' is ready for a family!','big',3000); speak(v+' is ready for a family!'); } else if (e==='splash') { tone(420,.3,'sine',.12,1100); burst(x,1,z,['#ffffff','#d9f4ff','#ffe3f0'],22,3.2,.1); } else if (e==='clean') { tone(1000,.25,'triangle',.08,1900); burst(x,.6,z,['#ffffff','#fff3a8'],12,2.6); }
    else if (e==='splash2') { tone(700,.2,'sine',.1,1500); burst(x,.4,z,['#8fd4f5','#ffffff'],8,1.6,.06); } else if (e==='scrub') for (let i=0;i<4;i++) tone(300,.1,'triangle',.07,180,i*.3);
    else if (e==='exam') { for (let i=0;i<3;i++) { tone(95,.12,'sine',.35,60,i*.5); tone(80,.12,'sine',.28,50,i*.5+.16); } } else if (e==='vax') tone(1500,.25,'sine',.06,900,.5); else if (e==='chip') { tone(1800,.08,'square',.04,null,.3); tone(2300,.16,'square',.04,null,.5); } else if (e==='cure') chime([523,659,784],.07,.3);
    else if (e==='done') { toast(v,'good',2000); chime([784,1047],.08); burst(x,1.4,z,PK,8,2,.09,1); } else if (e==='flash') { $('flash').classList.remove('go'); void $('flash').offsetWidth; if (me&&dist(me.x,me.z,x,z)<5) $('flash').classList.add('go'); tone(2400,.06,'square',.05,1200); toast('What a pretty photo of '+v+'!','good'); }
    else if (e==='trick') { chime([784,988,1319],.09); burst(x,1,z,['#ffd34d','#ffffff'],14,2.8); toast(v[0]+' learned '+['to sit','to give a paw','to spin'][v[1]-1]+'!','good'); } else if (e==='tip') { tone(1050,.08,'square',.04); tone(1400,.18,'square',.04,null,.08); fly('+'+cash(v),x,1.8,z); }
    else if (e==='met') { const T=v[0]+(v[2]===2?' loves '+v[1]+'!':v[2]===1?' is not sure about '+v[1]:' is scared of '+v[1]+'!'); toast(T,v[2]===2?'good':'bad',3600); speak(T); v[2]===2?chime([659,880,1175],.09):tone(330,.4,'triangle',.09,220); burst(x,1,z,v[2]===2?PK:['#8a7fae','#b7a3b5'],10,2.2,.1,v[2]===2?1:0); } else if (e==='ill') { toast(v+' is sick! Take out for the vet','bad',3600); speak(v+' is sick!'); tone(392,.4,'triangle',.09,262); }
    else if (e==='arrive') { tone(660,.12,'sine',.1); tone(880,.2,'sine',.1,null,.12); burst(x,.5,z,PK,10,2.4); } else if (e==='hello') { cry(v.s); chime([659,784,988],.08); burst(x,.8,z,PK,14,2.6,.1,1); if (v.by===myId) petCard(v.i,true); }
    else if (e==='visitor') { tone(1318,.35,'sine',.06); tone(1046,.5,'sine',.06,null,.18); } else if (e==='said') { if (v[0]===myId) { toast(v[1],v[2]?'good':'bad',4200); speak(v[1]); } v[2]?chime([659,880],.08):tone(330,.3,'triangle',.08,250); }
    else if (e==='adopt') { chime([523,659,784,1047,1319],.11); burst(x,1.2,z,PK,30,3.8,.1,1); toast(v[0]+' is going home with '+v[1]+'!','big',3400); fly('+'+cash(v[2]),x,1.8,z); saveNow(); }
    else if (e==='tired') toast(v+' got tired of waiting','bad'); else if (e==='post') { if (v.res===2) chime([784,988,1175,1568],.1); else [440,392,349,294].forEach((f,i)=>tone(f,.5,'triangle',.08,null,i*.28)); posts.push(v); saveNow(); }
    else if (e==='built') { chime([523,659,784,1047],.1); burst(x,1,z,PK,26,3.4); saveNow(); } else if (e==='bought') { if (v[0]===myId) { toast(v[1]+'!','good',1600); tone(1050,.08,'square',.04); tone(1400,.2,'square',.04,null,.08); } saveNow(); } else if (e==='no') { if (v[0]===myId) { toast(v[1],'bad'); tone(240,.18,'triangle',.1,180); } }
    else if (e==='level') { chime([523,659,784,1047,1319],.11,.11); const n=[...KINDS.filter(k=>SPEC[k].l===v).map(k=>SPEC[k].N),...Object.values(UPS).filter(o=>o.l===v).map(o=>o.n)]; toast('Level '+v+'!'+(n.length?' New: '+n.join(', '):''),'big',4200); if (me) burst(me.x,1.6,me.z,PK,26,4); saveNow(); }
    else if (e==='day') { toast('Good morning! Day '+v[0]+'. Gift +'+cash(v[1]),'big',3400); saveNow(); } else if (e==='join') { if (role) toast(v+' is here!'); } else if (e==='left') toast(v+' left');
  }
}
/*NET*/

/* --- ventanas --- */
let lockM=false, kindM='', posts=[];
const X=()=>el('button',{className:'x','aria-label':'Close',on:closeM,innerHTML:'<svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg>'});
function modal(title,...k) { k=k.flat().filter(x=>x!=null); const lock=k.at(-1)===true; if (lock) k.pop(); lockM=lock; kindM=''; calmKeys(); if (me) me.path=null; $('modal').replaceChildren(el('div',{className:'card'},el('div',{className:'hd'},el('h2',{textContent:title}),lock?null:X()),...k)); $('modal').hidden=false; }
function closeM() { const k=kindM; $('modal').hidden=true; lockM=false; kindM=''; if (k==='talk') send({t:'later'}); document.activeElement?.blur(); }
$('modal').onclick=e=>{ if (e.target===$('modal')&&!lockM) closeM(); };
const needRow=(k,c='')=>el('div',{className:'fact '+c},img(k),el('span',{textContent:NEED[k].n})), hearts=n=>el('span',{className:'hts','aria-label':n+' of 5 hearts'},[0,1,2,3,4].map(i=>el('i',{className:i<n?'on':''})));
/* ficha de un animal: lista de alta y cuidados */
const CARE=[['f','food','Food'],['q','water','Water'],['k','poop','Clean kennel'],['w','tub','Bath'],['e','ball','Exercise'],['l','heart','Love']];
function petCard(i,hello) {
  const a=byId(S,i); if (!a) return; const inp=el('input',{id:'petN',maxLength:12,value:a.n,'aria-label':'Name',autocomplete:'off'}); inp.onchange=()=>send({t:'name',i,n:inp.value}); inp.onkeydown=e=>{ if (e.key==='Enter') inp.blur(); };
  const ck=(k,n,ok)=>el('span',{className:'ck'+(ok?' on':'')},img(k),el('b',{textContent:n}));
  modal(hello?'A new friend!':'Pet file',el('div',{className:'two'},el('div',{className:'who'},el('img',{src:petPic(a),alt:'',className:'big'}),inp,el('small',{textContent:SPEC[a.s].N+(a.ill&&a.vt>0?', sick':'')+(a.tr?', knows '+a.tr+(a.tr>1?' tricks':' trick'):'')}),hearts(a.h)),
    el('div',{className:'facts'},a.nd.map(k=>needRow(k)),el('div',{className:'cks'},STEP.map((q,j)=>ck(q.k,q.n,a.vt>j)),ck('photo','Photo',a.ph),ck('heart','3 hearts',a.h>=3)),hello?null:el('div',{className:'bars'},CARE.map(([k,ic,n])=>el('div',{'aria-label':n+' '+Math.round(a[k])+'%'},img(ic),el('i',{},el('u',{style:'width:'+a[k]+'%;background:'+(a[k]<35?'#e8337f':'#6cc27a')}))))),el('p',{className:'hint',textContent:ready(a)?'Ready for a family!':'To be adopted: the vet, the vaccine, the microchip and 3 hearts.'}))),el('button',{className:'main wide',textContent:hello?'To the vet!':'OK',on(){ inp.blur(); closeM(); }}));
  if (hello) speak('Hello '+a.n+'! '+a.nd.map(k=>NEED[k].n).join('. ')+'. First, let\'s go to the vet.');
}
/* ===== la ficha de quien quiere adoptar: tú decides ===== */
let selPet=0, talkId=0;
function talk(v) {
  const R=S.pets.filter(canGo).sort((a,b)=>(b.i===v.fav)-(a.i===v.fav)||b.h-a.h), F=byId(S,v.fav); if (talkId!==v.i) { talkId=v.i; selPet=R[0]?R[0].i:0; } if (!R.some(a=>a.i===selPet)) selPet=R[0]?R[0].i:0; const a=R.find(a=>a.i===selPet), f=(g,k)=>el('div',{className:'fact'},img(k),el('span',{textContent:FACT[g][k]})), key=JSON.stringify([v.i,selPet,v.met,R.map(a=>[a.i,a.n])]);
  if (kindM==='talk'&&$('modal').dataset.k===key) return; const again=kindM==='talk'&&$('modal').dataset.v===''+v.i, say=()=>speak(v.n+' says: '+PLAN[v.plan].n+' '+['home','time','fam','past'].map(g=>FACT[g][v[g]]).join('. ')+'.'), mt=a&&v.met[a.i];
  modal('Who is '+v.n+'?',el('div',{className:'app'},
    el('section',{className:'fam'},el('div',{className:'say'},el('img',{src:visPic(v.k),alt:'',className:'big'}),el('blockquote',{},PLAN[v.plan].n,el('button',{className:'ear','aria-label':'Read aloud',on:say,innerHTML:'<svg viewBox="0 0 24 24"><path d="M4 10v4h4l5 4V6L8 10zM16.5 9a4 4 0 010 6M19 6.5a8 8 0 010 11"/></svg>'}))),f('home',v.home),f('time',v.time),f('fam',v.fam),f('past',v.past)),
    el('section',{className:'pets'},el('h3',{textContent:R.length?(F&&canGo(F)?'Fell in love with '+F.n:'Would love a pet'):'No pet is ready yet'}),R.length?el('div',{className:'picks'},R.map(q=>el('button',{className:q.i===selPet?'on':'','aria-pressed':q.i===selPet,on(){ selPet=q.i; tone(700,.07,'sine',.08); talk(v); }},el('img',{src:petPic(q),alt:''}),el('b',{textContent:q.n})))):el('p',{className:'hint',textContent:'Pets need the vet and 3 hearts first.'}),a?a.nd.map(k=>needRow(k,'nd')):null,
      a?(mt?el('div',{className:'fact met'},img(mt===3?'heart':'broken'),el('span',{textContent:a.n+(mt===3?' loved the visit!':mt===2?' was not sure.':' was scared.')})):el('button',{className:'meet',on(){ kindM=''; send({t:'meet',v:v.i,p:a.i}); closeM(); }},'Let them meet first')):null)),
    el('div',{className:'dec'},el('button',{className:'no',textContent:'Not today',on(){ kindM=''; send({t:'dec',v:v.i,p:0}); closeM(); }}),a?el('button',{className:'main',textContent:'Yes! Adopt '+a.n,on(){ kindM=''; send({t:'dec',v:v.i,p:a.i}); closeM(); }}):null));
  kindM='talk'; $('modal').dataset.k=key; $('modal').dataset.v=v.i; if (!again) say();
}
/* carta: lo que pasó después con tu decisión */
function postcard(o) { const F=FATE[o.fate], put=t=>t.replaceAll('{p}',o.n).replaceAll('{v}',o.v), T=o.res===2?o.n+' is so happy with '+o.v+'!':F?put(F.t):o.n+' is fine, but '+o.why+'.', H=o.res===2?'A postcard!':F?put(F.h):'A letter';
  modal(H,el('div',{className:'post r'+(F?0:o.res)},el('div',{className:'photo'+(F&&F.gone?' gone':'')},F&&F.gone?null:el('img',{src:visPic(o.k),alt:''}),el('img',{src:petPic(o),alt:''}),F?el('span',{className:'rain'}):null),el('p',{textContent:T}),o.res===2?el('p',{className:'gift'},img('coin'),'Gift +'+cash(o.$)):el('p',{className:'hint',textContent:F?(F.gone?'We will always remember '+o.n+'. Read every card well before you say yes.':o.n+(F.ill?' needs the vet and a lot of love.':' needs a lot of love.')):'Next time, match every picture.'})),el('button',{className:'main wide',textContent:o.res===2?'Yay!':F&&F.gone?'Goodbye, '+o.n:'OK',on:closeM})); speak(T); if (o.res===2&&me) burst(me.x,1.8,me.z,PK,20,3.4,.1,1); }
/* tienda */
let tab=0; const TABS=['Beds','Center','Decor','Style'];
function shop() {
  const it=(ic,n,d,p,l,st,f)=>{ const lk=S.lvl<l, b=el('button',{className:'buy'+(st==='on'?' on':''),disabled:st==='have'||st==='on',on:f},st==='on'?'In use':st==='have'?'Yours':st==='use'?'Use':lk?'Level '+l:[img('coin'),cash(p)]); if (lk||(!st&&S.money<p)) b.classList.add('off'); return el('div',{className:'it'},ic,el('b',{textContent:n}),d?el('small',{textContent:d}):null,b); }, L=[];
  if (tab===0) BEDS.forEach((o,i)=>L.push(it(img('bed'+i),o.n,i?'A kennel where pets need less care':'Opens one more kennel',o.p,o.l,'',()=>send({t:'buy',k:'bed',v:i}))));
  if (tab===1) for (const k in UPS) L.push(it(img(k),UPS[k].n,UPS[k].d,UPS[k].p,UPS[k].l,S.up[k]?'have':'',()=>send({t:'buy',k:'up',v:k})));
  if (tab===2) for (const k in DECO) L.push(it(img(k),DECO[k].n,'Families leave 4% more',DECO[k].p,1,S.deco.includes(k)?'have':'',()=>send({t:'buy',k:'deco',v:k})));
  if (tab===3) for (const [k,n] of [['wall','Walls'],['curt','Curtains'],['floor','Floor']]) { L.push(el('h3',{className:'full',textContent:n})); STYLE[k].forEach((o,i)=>L.push(it(k==='curt'?el('i',{className:'sw',style:'background:repeating-linear-gradient(90deg,'+o.c+' 0 9px,'+shade(o.c,.35)+' 9px 18px)'}):el('i',{className:'sw',style:'background-image:url('+swatch(k,i)+')'}),o.n,'',o.p,1,S.look[k]===i?'on':S.own[k].includes(i)?'use':'',()=>send({t:'buy',k,v:i})))); }
  const sc=kindM==='shop'?$('modal').querySelector('.card').scrollTop:0; modal('Shop',el('div',{className:'tabs'},TABS.map((t,i)=>el('button',{textContent:t,className:i===tab?'on':'',on(){ tab=i; kindM=''; shop(); }})),el('span',{className:'purse'},img('coin'),cash(S.money))),tab===0?el('p',{className:'hint',textContent:bedsN(S)<slotsN(S)?'Open kennels: '+bedsN(S)+' of '+slotsN(S)+'. Every bed opens one for a new pet.':'All '+slotsN(S)+' kennels are open. A nicer bed replaces your simplest one.'}):null,el('div',{className:'grid'},L)); kindM='shop'; shopK=shopKey(); $('modal').querySelector('.card').scrollTop=sc;
}
const SW={}, swatch=(k,i)=>SW[k+i]||(SW[k+i]=(t=>{ const u=t.image.toDataURL(); t.dispose(); return u; })(k==='wall'?wallTex(i):floorTex(i))); let shopK=''; const shopKey=()=>JSON.stringify([Math.floor(S.money),S.look,S.own,S.up,S.deco,S.beds,S.lvl]);
/* libro: animales de la casa y finales felices */
function book() {
  const P=S.pets.filter(a=>a.m!=='basket'&&a.m!=='leave'); modal('My pets',P.length?el('div',{className:'grid'},P.map(a=>el('button',{className:'it pt',on:()=>petCard(a.i)},el('img',{src:petPic(a),alt:''}),el('b',{textContent:a.n}),hearts(a.h),el('span',{className:'ns'},a.nd.map(k=>img(k)))))):el('p',{className:'hint',textContent:'No pets yet. Open the basket at the door!'}),el('h2',{className:'sub',textContent:'Happy homes: '+S.homes}),S.album.length?el('div',{className:'album'},[...S.album].filter(o=>o.ok).reverse().map(o=>el('figure',{},el('div',{className:'photo'},el('img',{src:visPic(o.k),alt:'',loading:'lazy'}),el('img',{src:petPic(o),alt:''})),el('figcaption',{textContent:o.n+' & '+o.v})))):el('p',{className:'hint',textContent:'Photos of every adopted pet go here.'}),S.album.some(o=>!o.ok)?[el('h2',{className:'sub mem',textContent:'Always in our hearts'}),el('div',{className:'album'},S.album.filter(o=>!o.ok).reverse().map(o=>el('figure',{},el('div',{className:'photo gone'},el('img',{src:petPic(o),alt:''})),el('figcaption',{textContent:o.n}))))]:null);
}
const help=()=>modal('How to play',el('div',{className:'how'},[['basket','Open the basket at the door and take the pet to the vet.'],['food','In the kennels: food, water, cleaning and cuddles. Outside: baths and the play yard.'],['more','Next to a kennel, press More to brush, play or teach a trick.'],['letter','People walk along the kennels. Then you read their card at the desk.'],['heart','Good home? Say yes. If not, say not today. Bad homes end badly!'],['bed1','Buy beds to open more kennels, and make the shelter bigger.']].map(([i,t])=>el('div',{className:'fact'},img(i),el('span',{textContent:t})))),el('p',{className:'hint',textContent:document.body.classList.contains('touch')?'Drag anywhere to walk, or tap things. The big round button does the action.':'Walk with WASD or the arrows, or click things. E or Space does the action. Q opens More.'}));
function sliders() { const one=(n,get,set,test)=>{ const o=el('output',{textContent:Math.round(get()*100)+'%'}), i=el('input',{type:'range',min:0,max:100,step:5,'aria-label':n+' volume'}); i.value=Math.round(get()*100); const ch=()=>{ set(i.value/100); o.textContent=i.value+'%'; }, go=d=>{ i.value=+i.value+d; ch(); test(); }; i.oninput=ch; i.onchange=test; return el('div',{className:'vol'},el('b',{textContent:n}),el('button',{textContent:'−','aria-label':n+' down',on:()=>go(-10)}),i,el('button',{textContent:'+','aria-label':n+' up',on:()=>go(10)}),o); };
  return el('div',{},one('Music',()=>vMusic,v=>{ vMusic=v; store.set('vMusic',v); if (musicG) musicG.gain.value=v; },audio),one('Voice',()=>vVoice,v=>{ vVoice=v; store.set('vVoice',v); },()=>{ audio(); speak('Hello! This is my voice.'); })); }
function opts() { const tog=(n,g,f)=>{ const b=el('button',{on(){ f(); d(); }}), d=()=>{ b.textContent=n+(g()?': on':': off'); b.className=g()?'on':''; }; d(); return b; }; return el('div',{className:'seg'},tog('Sound',()=>snd,()=>{ audio(); snd=!snd; store.set('snd',snd); if (master) master.gain.value=snd?.5:0; if (!snd) hushVoice(); }),tog('Voice',()=>voiceOn,()=>{ voiceOn=!voiceOn; store.set('voice',voiceOn); if (!voiceOn) hushVoice(); }),el('button',{textContent:'How to play',on:help})); }
function pause() { modal('Paused',el('button',{className:'main wide',textContent:'Keep playing',on:closeM}),sliders(),opts(),el('button',{className:'wide',textContent:'Save and exit',on(){ saveNow(); if (role==='guest') { try { link.send('{"t":"bye"}'); } catch {} } else for (const i in conns) try { conns[i].c.send('{"t":"end"}'); } catch {} role=''; location.hash=''; setTimeout(()=>location.reload(),150); }}),el('p',{className:'hint',textContent:savedAt?'Your game is saved on this device.':'Your game saves by itself.'})); }
function invite() { if (!roomCode) return modal('Invite friends',el('p',{className:'hint',textContent:'Connecting… The room is not open yet. Check your internet and try again in a moment.'})); const web=/^http/.test(location.protocol), t=web?location.href.split('#')[0]+'#'+roomCode:roomCode, b=el('button',{className:'main wide',textContent:web?'Copy link':'Copy code'}); b.onclick=()=>(navigator.clipboard?.writeText(t)||Promise.reject()).then(()=>{ b.textContent='Copied!'; },()=>{ b.textContent='Write it down: '+roomCode; }); modal('Invite friends',el('p',{textContent:'Up to 4 people can play together. Your code is:'}),el('p',{className:'code',textContent:roomCode}),b); }

/* --- controles --- */
const keys={}, joy={x:0,z:0}; let ptr=null, zoom=clamp(store.get('zoom')||1,.7,1.4);
const typing=()=>/INPUT/.test(document.activeElement?.tagName), playing=()=>(role==='host'||role==='guest')&&$('modal').hidden, ghost=()=>({...S.players[myId],x:me.x,z:me.z});
const calmKeys=()=>{ for (const k in keys) keys[k]=0; joy.x=joy.z=0; ptr=null; $('stick').hidden=true; };
function act() { if (!playing()) return; const t=findTarget(S,ghost()); me.path=null; if (t) { send({t:'p',x:me.x,z:me.z,r:me.r,mv:0}); send({t:'a'}); tone(620,.06,'sine',.08,840); } }
addEventListener('keydown',e=>{ if (typing()) return; const c=e.code; if (c==='Escape'&&role&&!lockM) return $('modal').hidden?pause():closeM(); if (/^(Arrow|Space|Enter)/.test(c)&&playing()) e.preventDefault(); if (e.repeat) return; if (playing()) keys[c]=1; if (c==='KeyE'||c==='Space'||c==='Enter') act(); else if (c==='KeyQ') more(); else if (/^Digit[1-4]$/.test(c)&&playing()) send({t:'em',k:+c[5]}); });
addEventListener('keyup',e=>{ keys[e.code]=0; }); addEventListener('blur',calmKeys); addEventListener('contextmenu',e=>{ if (e.target.tagName!=='INPUT') e.preventDefault(); });
addEventListener('wheel',e=>{ if (playing()) { zoom=clamp(zoom*(1+e.deltaY*.0008),.7,1.4); store.set('zoom',zoom); } },{passive:true});
const ray=new T3.Raycaster(), plane=new T3.Plane(V(0,1,0),-.3), hit=V();
/* tocar una cosa: camina hasta ella y la usa */
function tapAt(x,z) {
  const L=[], add=(x0,z0,r,gx=x0,gz=z0)=>{ const d=dist(x,z,x0,z0); if (d<r) L.push([d,gx,gz]); }; for (const a of S.pets) if (!a.by&&!['leave','table'].includes(a.m)&&!a.in) add(a.x,a.z-.15,.95,a.x,a.z); SLOT.forEach((q,i)=>{ if (S.beds[i]>=0) add(q[0],q[1],1.15,...stand(i)); }); for (const v of S.vis) if (v.m==='wait') add(v.x,v.z-.4,.9,DESK.x+1.05,DESK.z);
  add(DESK.x,DESK.z,1.2,DESK.x+1.05,DESK.z); for (const o of [FOOD,SINK,WASH]) add(o.x,o.z,1.1,o.x,o.z+.95); add(TUB.x,TUB.z,1.4,TUB.x,TUB.z-1); add(TABLE.x,TABLE.z,1.65,TABLE.x+1.4,TABLE.z); add(PHOTO.x,PHOTO.z,1.1,PHOTO.x,PHOTO.z+.9);
  L.sort((a,b)=>a[0]-b[0]); const g=L[0]?[L[0][1],L[0][2]]:[x,z]; me.path=route(S,me.x,me.z,...g); me.auto=!!L[0]; me.stk=0; burst(x,.1,z,['#ff9ec4'],3,1.2,.06,1);
}
{ const cv=$('cv'), st=$('stick'), kn=st.firstElementChild;
  cv.onpointerdown=e=>{ if (!playing()||ptr) return; e.preventDefault(); document.activeElement?.blur(); cv.setPointerCapture(e.pointerId); ptr={id:e.pointerId,x:e.clientX,y:e.clientY,drag:false}; };
  cv.onpointermove=e=>{ if (!ptr||e.pointerId!==ptr.id) return; const dx=e.clientX-ptr.x, dy=e.clientY-ptr.y, d=Math.hypot(dx,dy); if (d>14) { ptr.drag=true; me.path=null; } if (ptr.drag&&d) { const n=Math.min(1,d/54); joy.x=dx/d*n; joy.z=dy/d*n; st.hidden=false; st.style.left=ptr.x+'px'; st.style.top=ptr.y+'px'; kn.style.transform=`translate(${joy.x*42}px,${joy.z*42}px)`; } };
  cv.onpointerup=cv.onpointercancel=e=>{ if (!ptr||e.pointerId!==ptr.id) return; if (!ptr.drag&&e.type==='pointerup'&&playing()) { ray.setFromCamera({x:e.clientX/innerWidth*2-1,y:1-e.clientY/innerHeight*2},CAM); if (ray.ray.intersectPlane(plane,hit)) tapAt(hit.x,hit.z); } ptr=null; joy.x=joy.z=0; st.hidden=true; }; }
$('bE').onpointerdown=e=>{ e.preventDefault(); act(); }; $('bE').onclick=e=>{ if (e.detail===0) act(); };
/* rueda "More": todo lo que se puede hacer con el animal de al lado */
let wheelI=0; function more() { if (!playing()) return; const a=near(S,ghost()); if (!$('wheel').hidden||!a||!a.in||S.players[myId].carry) { $('wheel').hidden=true; wheelI=0; return; } wheelI=a.i; tone(620,.07,'sine',.08,900);
  $('wheel').replaceChildren(el('b',{textContent:a.n}),...Object.keys(DO).map(k=>el('button',{on(){ send({t:'p',x:me.x,z:me.z,r:me.r,mv:0}); send({t:'do',k,i:a.i}); $('wheel').hidden=true; }},img(DO[k].ic),DO[k].l)),el('button',{on(){ $('wheel').hidden=true; petCard(a.i); }},el('img',{src:petPic(a),alt:''}),'Pet file')); $('wheel').hidden=false; }
$('bM').onclick=more;
$('bShop').onclick=()=>{ tab=0; shop(); }; $('bBook').onclick=book; $('bInv').onclick=invite; $('bPause').onclick=pause;
const EMO=['Hello!','So cute!','To the desk!','Help!']; $('bEm').onclick=()=>{ $('emoL').hidden=!$('emoL').hidden; }; EMO.forEach((t,i)=>$('emoL').append(el('button',{textContent:t,on(){ send({t:'em',k:i+1}); $('emoL').hidden=true; }})));

/* --- cada cuadro --- */
const lab={}; function label(k,cls,x,y,z,fill,sig) { let o=lab[k]; if (!o) { o=lab[k]={e:el('div',{className:'lb'},el('div',{className:cls})),s:null}; $('labels').append(o.e); } o.seen=1; if (o.s!==sig) { o.s=sig; o.e.firstChild.replaceChildren(...fill()); } const [a,b,f]=proj(x,y,z); o.e.style.display=f?'':'none'; o.e.style.transform=`translate(${a.toFixed(1)}px,${b.toFixed(1)}px)`; }
const cam={x:0,z:0,k:0}; let arrow, tipK='', tipSaid='', lastT=performance.now(), uiAt=0;
function moveMe(dt) {
  const p=S.players[myId]; if (!p) return; if (p.act||!playing()) { me.mv=0; if (p.act) me.path=null; return; } let x=joy.x+(keys.KeyD||keys.ArrowRight?1:0)-(keys.KeyA||keys.ArrowLeft?1:0), z=joy.z+(keys.KeyS||keys.ArrowDown?1:0)-(keys.KeyW||keys.ArrowUp?1:0), d=Math.hypot(x,z);
  if (d>.12) me.path=null; else if (me.path&&me.path.length) { const g=me.path[0], q=dist(me.x,me.z,...g), last=me.path.length===1; if (last&&me.auto&&q<.5) { const t=findTarget(S,ghost()); if (t&&t.k!=='put'||q<.2) { me.path=null; if (t&&!(t.k==='put'&&dist(me.x,me.z,...(byId(S,t.id).bed>=0?front(byId(S,t.id).bed):[me.x,me.z]))>1.2)) act(); me.mv=0; return; } } if (q<.12) { me.path.shift(); if (!me.path.length) { me.path=null; me.mv=0; } return; } x=(g[0]-me.x)/q; z=(g[1]-me.z)/q; d=1; } else { me.mv=0; return; }
  if (d<=.12) { me.mv=0; return; } const n=Math.min(1,d)/d*5*dt, a=me.x, b=me.z; [me.x,me.z]=collide(S,me.x+x*n,me.z+z*n); me.r=Math.atan2(x,z); me.mv=1; if (me.path) { me.stk=dist(a,b,me.x,me.z)<.4*dt?me.stk+dt:0; if (me.stk>.5) { me.path=null; me.mv=0; } }
}
function hud(t) {
  const p=ghost(), tg=findTarget(S,p), ad=advice(S,p), T=(i,v)=>{ if ($(i).textContent!==v) $(i).textContent=v; };
  T('mon',cash(S.money)); T('lvN','Level '+S.lvl); $('lvB').style.width=S.xp/xpFor(S.lvl)*100+'%'; T('day','Day '+S.day); $('sun').style.left=S.t*100+'%'; $('clk').classList.toggle('nt',isNight(S)); $('rep').style.setProperty('--r',S.rep+'%'); $('repW').setAttribute('aria-label','Reputation '+stars(S).toFixed(1)+' of 5');
  const b=$('bE'), k=tg?tg.k+tg.id+tg.l:''; if (b.dataset.k!==k) { b.dataset.k=k; b.classList.toggle('on',!!tg); b.replaceChildren(img(tg?tg.ic:'heart'),el('span',{textContent:tg?tg.l:''})); } b.classList.toggle('busy',!!p.act);
  const na=playing()&&!p.carry&&!p.act?near(S,p):null; $('bM').hidden=!(na&&na.in); if (!$('wheel').hidden&&(!na||na.i!==wheelI)) $('wheel').hidden=true; T('room',roomAt(p.x).n); const ak=ad?ad[0]:''; if (ak!==tipK) { tipK=ak; $('tip').hidden=!ad; if (ad) { const a=ad[1].startsWith('pet:')&&S.pets.find(a=>a.i===+ad[1].slice(4)); $('tip').replaceChildren(a?el('img',{src:petPic(a),alt:''}):img(ad[1].startsWith('pet')?'pet':ad[1]),el('span',{textContent:ad[0]})); if ($('modal').hidden&&/adopt!|door!/.test(ak)&&tipSaid!==ak) { tipSaid=ak; speak(ak,false); } } }
  $('bShop').classList.toggle('hey',!!ad&&ad[1]==='bed0');
  arrow.visible=!!ad&&ad[2]!=null&&!p.act; if (arrow.visible) { arrow.position.set(ad[2],2.05+Math.sin(t*4)*.13,ad[3]); arrow.rotation.y=t*2; }
  const v=S.vis.find(v=>v.by===myId&&v.m==='talk'); if (v) talk(v); else if (kindM==='talk') { kindM=''; closeM(); } if (kindM==='shop'&&shopK!==shopKey()) shop(); if (posts.length&&$('modal').hidden&&!p.act&&!p.carry) postcard(posts.shift());
}
const NIC={v:'vet',f:'food',q:'water',k:'poop',w:'tub',e:'ball',l:'heart'}, AIC={bath:'tub',cuddle:'heart',clean:'poop',play:'ball'};
function labels() {
  for (const k in lab) lab[k].seen=0;
  for (const i in S.players) { const e=ents['p'+i+':'+S.players[i].c]; if (!e) continue; const p=S.players[i], q=e.o.position; if (+i!==myId) label('n'+i,'nm',q.x,1.95,q.z,()=>[p.n],p.n); if (p.em) label('e'+i,'bub',q.x,2.3,q.z,()=>[EMO[p.em-1]],p.em); if (p.act) label('c'+i,'wk',q.x,2.05,q.z,()=>[img(AIC[p.act.k]||p.act.k),el('span',{},el('i'))],p.act.k), lab['c'+i].e.querySelector('i').style.width=Math.min(100,p.act.t/p.act.d*100)+'%'; }
  for (const a of S.pets) { const e=ents['a'+a.i]; if (!e||a.by||['leave','bath','eat','yard','pose','held'].includes(a.m)) continue; const q=e.o.position, h=q.y+PB[a.s].hy*PB[a.s].r*1.45+.42; if (a.m==='basket') { label('a'+a.i,'bub ic',q.x,1.35,q.z,()=>[img('basket')],'b'); continue; }
    if (a.m==='meet') { const v=S.vis.find(v=>v.mp===a.i&&v.m==='meet'); if (v&&v.mood!==undefined) label('h'+a.i,'bub ic',q.x,h,q.z,()=>[img(v.mood===2?'heart':'broken')],v.mood); continue; } if (a.m==='rec') { label('r'+a.i,'bub ic',q.x,h,q.z,()=>[img('cure')],1); continue; } if (a.m==='home') continue;
    const n=need(a); if (n) label('a'+a.i,'bub ic'+(n==='v'&&a.vt>=3||n!=='v'&&a[n]<10?' sad':''),q.x,Math.max(h,a.in?1.25:0),q.z,()=>[img(n==='v'&&a.vt>=3?'sick':NIC[n])],n+a.ill); else if (me&&dist(q.x,q.z,me.x,me.z)<2.6) label('m'+a.i,'nm',q.x,Math.max(h,1.25),q.z,()=>[a.n,hearts(a.h)],a.n+a.h); }
  for (const v of S.vis) { const e=ents['v'+v.i]; if (!e) continue; const q=e.o.position; if (v.look&&!v.mv) { label('k'+v.i,'bub ic vis',q.x,2.05,q.z,()=>{ const a=byId(S,v.tour[0]); return [v.look===2||!a?img('heart'):el('img',{src:petPic(a),alt:''})]; },v.look+'.'+v.tour[0]); continue; } if (v.m!=='wait'||!v.at) continue; const F=byId(S,v.fav); label('v'+v.i,'bub ic vis',q.x,2.05,q.z,()=>[F?el('img',{src:petPic(F),alt:''}):img('heart'),el('span',{className:'pt'},el('i'))],v.fav); const i=lab['v'+v.i].e.querySelector('i'); i.style.width=v.pat+'%'; i.style.background=v.pat<30?'#ff6b6b':'#6cc27a'; }
  for (const k in lab) if (!lab[k].seen) { lab[k].e.remove(); delete lab[k]; }
}
let lowT=0, prQ=Math.min(devicePixelRatio||1,2);
function frame() {
  requestAnimationFrame(frame); const now=performance.now(), dt=Math.min(.1,(now-lastT)/1000), t=now/1000; lastT=now; if (document.hidden) return; draw(t,dt);
  if (dt>.034) lowT+=dt; else lowT=Math.max(0,lowT-dt*2); if (lowT>3&&prQ>.8) { prQ=Math.max(.8,prQ*.8); R.setPixelRatio(prQ); lowT=0; if (prQ<1.1&&SUN.shadow.mapSize.x>1024) { SUN.shadow.mapSize.set(1024,1024); SUN.shadow.map?.dispose(); SUN.shadow.map=null; } }
}
function draw(t,dt) {
  const G=role==='host'||role==='guest'?S:demo; if (!G) return; const asp=innerWidth/innerHeight, x0=X0, x1=X2;
  if (G===S) { moveMe(dt); const w=clamp(1.45/asp,1,1.75)*zoom, hw=Math.max(0,4.6*Math.min(1,asp/1.6)/zoom), tx=clamp(me.x,x0+hw,x1-hw), tz=clamp(me.z,-2.6,2.4), f=cam.k?1-Math.exp(-dt*5):1; cam.k=1; cam.x+=(tx-cam.x)*f; cam.z+=(tz-cam.z)*f; CAM.position.set(cam.x,1.4+4.5*w,cam.z+9.6*w); CAM.lookAt(cam.x,1.25,cam.z-1.3); }
  else { const wide=asp>1; CAM.position.set((wide?-1.9:0)+Math.sin(t*.12)*.5,wide?2.6:3,wide?5.6:7.4); CAM.lookAt((wide?-2.1:0)+Math.sin(t*.12)*.3,wide?1.15:-2.1,-4.5); }
  if (CAM.aspect!==asp) { CAM.aspect=asp; CAM.updateProjectionMatrix(); } SUN.target.position.set(CAM.position.x,0,0); SUN.position.set(CAM.position.x-6,17,10);
  sync(G,G===S?myId:1,G===S?me:null,t,dt); if (G===S&&S.players[myId]) { labels(); if (t-uiAt>.08) { uiAt=t; hud(t); } } R.render(SC,CAM);
}
const fit=()=>{ R.setPixelRatio(prQ); R.setSize(innerWidth,innerHeight,false); }; addEventListener('resize',fit);
function enter() { const p=S.players[myId]; me={x:p.x,z:p.z,r:p.r,mv:0,path:null,auto:false,stk:0}; demo=null; posts=[]; cam.k=0; skyAt=-9; for (const i in ents) { SC.remove(ents[i].o); delete ents[i]; } $('menu').hidden=true; $('hud').hidden=false; document.activeElement?.blur(); say(''); stayOn(); if (role==='host'&&!store.get('seen2')) { store.set('seen2',1); help(); speak('Welcome to Rosy Paws! Open the basket at the door.'); } }

/* --- inicio --- */
/* refugio de muestra, ya decorado, detrás del menú */
function show() { demo=newGame(); Object.assign(demo,{lvl:7,first:9,t:.3,deco:['lights','flowers']}); demo.up={garden:1}; demo.beds=[4,2,3,1,0,5,-1,-1,-1,-1,-1,-1]; ['cat','bunny','dog','alpaca','guinea','pony'].forEach((s,i)=>{ const a=newPet(demo,s); Object.assign(a,{bed:i,vt:3,h:4,f:100,q:100,w:100,l:100,e:100,k:100,c:[0,0,0,2,0,0][i]}); toCage(demo,a); demo.pets.push(a); }); addPlayer(demo,1,{n:'',c:myCol}); const d=newPet(demo,'dog'); Object.assign(d,{c:1,vt:3,h:4,f:100,q:100,w:100,l:100,e:100,m:'held',by:1,x:-.9,z:.8,r:.2}); demo.pets.push(d); Object.assign(demo.players[1],{x:.15,z:.7,r:0,carry:{t:'pet',i:d.i}}); demo._arr=demo._vis=1e9; demo._ev=[]; }
const resumeSave=()=>{ const a=store.get('save'), b=store.get('copy'); return [a,b].filter(okSave).sort((p,q)=>(q.at||0)-(p.at||0))[0]||null; };
function boot() {
  initView($('cv')); fit(); buildGarden({}); arrow=new T3.Mesh(merge(bolt(0,0,0,2.4,'#ff3f8f')),new T3.MeshBasicMaterial({vertexColors:true})); arrow.visible=false; SC.add(arrow); show();
  const pf=store.get('me')||{}; $('name').value=typeof pf.n==='string'?pf.n:''; const pic1=()=>{ $('chars').replaceChildren(...KIDS.map((n,i)=>el('button',{className:i===myCol?'on':'','aria-label':n,'aria-pressed':i===myCol,on(){ if (!$('name').value||KIDS.includes($('name').value)) $('name').value=n; myCol=i; demo.players[1].c=i; pic1(); audio(); tone(700,.08,'sine',.1,1000); }},el('img',{src:facePic(i),alt:''}),el('span',{textContent:n})))); }; pic1(); if (!$('name').value) $('name').value=KIDS[myCol];
  const sv=resumeSave(); $('bPlay').textContent=sv?'Continue, day '+sv.day:'Play'; $('bPlay').onclick=()=>host(resumeSave()); $('bNew').hidden=!sv; $('bNew').onclick=()=>modal('Start a new shelter?',el('p',{textContent:'Your shelter of day '+sv.day+' will be deleted from this device.'}),el('div',{className:'dec'},el('button',{className:'no',textContent:'Keep it',on:closeM}),el('button',{className:'main',textContent:'Start new',on(){ store.set('copy',null); closeM(); host(null); }})));
  $('bFr').onclick=()=>{ $('pFr').hidden=!$('pFr').hidden; }; $('bJoin').onclick=()=>join($('code').value); $('code').onkeydown=e=>{ if (e.key==='Enter') join($('code').value); }; $('bOpt').onclick=()=>modal('Options',sliders(),opts());
  const h=location.hash.slice(1).toUpperCase(); if (/^[A-Z0-9]{5}$/.test(h)) { $('code').value=h; $('pFr').hidden=false; say('You are invited! Press Join.'); }
  document.fonts?.load('40px "Cherry Bomb One"').then(()=>{ builtKey=''; },()=>{});
  $('coinI').src=icon('coin'); $('load').remove(); if (!window.NOLOOP) requestAnimationFrame(frame);
}
try { boot(); } catch (e) { console.error(e); if ($('load')) $('load').textContent='This browser cannot show 3D. Try Chrome or Safari, up to date.'; }
