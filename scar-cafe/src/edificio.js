/* ===== el edificio de la escuela, en la plaza, al lado del río ===== */
let ESCG=null, ESCO=null;
function escBuild() {
  const G=ESCG=new T3.Group(), X=ESCB.x, Z=ESCB.z, F=Z+ESCB.d/2, P=[], U2=[]; SC.add(G);
  const W='#fff0c2', T='#ffffff', R1='#63b8ff', R2='#4a9fe8', B=(w,h,d,c,x,y,z,r)=>P.push([rb(w,h,d,Math.min(.08,w/3,h/3,d/3)),c,[x,y,z],r||[0,0,0]]), A=(w,h,d,c,x,y,z,r)=>U2.push([rb(w,h,d,Math.min(.08,w/3,h/3,d/3)),c,[x,y,z],r||[0,0,0]]);
  B(6.3,.16,4.5,'#ffd9e6',X,.06,Z); B(6,1.3,4.2,W,X,.75,Z); A(6,1.3,4.2,W,X,2.0,Z); B(6.1,.16,4.3,'#ff9ec4',X,.32,Z); A(6.3,.18,4.5,T,X,2.66,Z);
  /* techo a dos aguas con tejitas */
  for (const k of [-1,1]) { const a=.62; A(6.7,.16,2.9,k>0?R1:R2,X,3.44,Z+k*1.15,[k*a,0,0]); for (let j=0;j<5;j++) for (let i=0;i<13;i++) U2.push([sp(.27,8,6),j%2?'#7cc6ff':'#9ad4ff',[X-3.1+i*.515+(j%2)*.12,2.78+j*.335+.1,Z+k*(2.2-j*.47)+k*.07],[k*a,0,0],[1,.28,1]]); } A(6.75,.2,.3,T,X,4.3,Z);
  for (const k of [-1,1]) U2.push([cn(2.2,1.66,3),W,[X+k*2.94,3.48,Z],[0,k>0?0:Math.PI,0],[.05,1,1.12]]);
  /* torre con campana y reloj, arriba de la puerta */
  const tz=F-.35; A(1.75,2.5,1.1,W,X,3.55,tz); A(1.95,.14,1.3,T,X,4.84,tz); for (const a of [-1,1]) for (const b of [-1,1]) U2.push([cy(.07,.07,.95,8),T,[X+a*.72,5.36,tz+b*.42]]); U2.push([cn(1.5,1.15,4),'#ff8fb8',[X,6.4,tz],[0,Math.PI/4,0],[1,1,.78]],[sp(.15),'#ffd34d',[X,7.05,tz]]); A(1.9,.12,1.3,T,X,5.86,tz);
  U2.push([cy(.14,.32,.42,16),'#ffc93c',[X,5.4,tz]],[cy(.35,.35,.06,16),'#ffdc73',[X,5.2,tz]],[sp(.08),'#c98a1e',[X,5.14,tz]]);
  U2.push([cy(.52,.52,.1,28),'#ff8fb8',[X,4.1,tz+.56],[1.571,0,0]],[cy(.44,.44,.12,28),'#ffffff',[X,4.1,tz+.57],[1.571,0,0]],[bx(.05,.3,.03),'#3a3f7d',[X,4.2,tz+.65]],[bx(.22,.05,.03),'#3a3f7d',[X+.09,4.1,tz+.65]]); for (let i=0;i<12;i++) U2.push([sp(.028,6,5),'#f0699a',[X+Math.sin(i*.5236)*.36,4.1+Math.cos(i*.5236)*.36,tz+.64]]);
  /* puerta doble y escalón */
  B(2,.14,.9,'#ffd9e6',X,.07,F+.42); B(1.85,1.95,.14,T,X,1.1,F+.03); for (const k of [-1,1]) { B(.78,1.72,.12,'#ff8fb8',X+k*.41,1.04,F+.09); B(.5,.62,.08,'#c9ecff',X+k*.41,1.45,F+.14); P.push([sp(.06),'#ffd34d',[X+k*.1,.95,F+.19]]); P.push(...bolt(X+k*.41,.68,F+.17,1.6,'#ffffff')); }
  /* ventanas con cortinas y macetas */
  for (const k of [-1,1]) { const x=X+k*2.02; B(1.3,1.12,.12,T,x,1.42,F+.03); B(1.08,.9,.1,'#bfe6ff',x,1.42,F+.07); B(.06,.9,.06,T,x,1.42,F+.13); B(1.08,.06,.06,T,x,1.42,F+.13); for (const q of [-1,1]) P.push([sp(.2,10,8),'#ffc4da',[x+q*.44,1.66,F+.11],[0,0,0],[.7,1.3,.3]]); B(1.34,.2,.26,'#c9a2f2',x,.78,F+.15); for (let i=0;i<5;i++) P.push(...flowL(x-.5+i*.25,.98,F+.2,['#ff7fb0','#ffd34d','#ffffff','#7cb8ff','#ff7fb0'][i],2.6)); }
  /* lápices gigantes a los lados */
  for (const [k,c] of [[-1,'#ff6b8a'],[1,'#58c48b']]) { const x=X+k*3.25, z=F+.15; P.push([cy(.2,.2,1.6,6),c,[x,.85,z]],[cy(.2,.2,.14,12),'#dfe3ea',[x,.12,z]],[cn(.2,.34,6),'#ffe0b5',[x,1.82,z]],[cn(.07,.13,6),'#3a3f7d',[x,1.94,z]]); }
  /* cubos ABC y pizarrita con una manzana */
  for (const [x,y,c,r] of [[X-3.05,.28,'#ffd34d',.2],[X-2.5,.28,'#7cb8ff',-.25],[X-2.78,.8,'#ff8fb8',.1]]) { B(.5,.5,.5,c,x,y,F+1.1,[0,r,0]); B(.38,.38,.52,'#ffffff',x,y,F+1.1,[0,r,0]); }
  { const x=X+2.7, z=F+1.1; B(.95,.72,.07,'#c98a4a',x,.78,z,[-.18,0,0]); B(.82,.59,.08,'#3f8f6b',x,.78,z+.01,[-.18,0,0]); for (const k of [-1,1]) P.push([cy(.03,.03,1.1,6),'#c98a4a',[x+k*.36,.5,z-.06],[-.18,0,k*-.06]]); P.push([sp(.13,12,10),'#ee2d3a',[x+.3,1.24,z-.06]],[cy(.012,.012,.1,5),'#6b3f26',[x+.3,1.39,z-.06]]); }
  /* banderines */
  for (let i=0;i<14;i++) { const u=i/13, x=X-2.9+u*5.8; if (Math.abs(x-X)<.95) continue; U2.push([cn(.13,.24,3),['#ff6fa5','#ffd34d','#7cb8ff','#58c48b'][i%4],[x,2.42-.16*Math.sin(u*9.42%3.14),F+.16],[3.1416,0,0],[1,1,.2]]); }
  const body=mesh(P,true); G.add(body); ESCO=new T3.Group(); ESCO.add(mesh(U2,true)); G.add(ESCO);
  const q=SGC; SGC='#3d7de0'; const s=sm(new T3.PlaneGeometry(2.9,.72),new T3.MeshBasicMaterial({map:signTex('Scar School'),transparent:true}),[X,2.95,F+.62]); SGC=q; ESCO.add(s);
  for (const [x,y,t,c,r] of [[X-3.05,.28,'A','#f0407e',.2],[X-2.5,.28,'B','#3d7de0',-.25],[X-2.78,.8,'C','#47a85a',.1]]) { const m=cvTex(64,64,(g,w,h)=>{ g.clearRect(0,0,w,h); g.fillStyle=c; g.font='700 54px Fredoka,sans-serif'; g.textAlign='center'; g.textBaseline='middle'; g.fillText(t,w/2,h/2+3); }), o=sm(new T3.PlaneGeometry(.36,.36),new T3.MeshBasicMaterial({map:m,transparent:true}),[x+Math.sin(r)*.266,y,F+1.1+Math.cos(r)*.266],[0,r,0]); G.add(o); }
  { const m=cvTex(128,96,(g,w,h)=>{ g.clearRect(0,0,w,h); g.fillStyle='#ffffff'; g.font='700 46px Fredoka,sans-serif'; g.textAlign='center'; g.textBaseline='middle'; g.fillText('cat',w/2,h/2); }); G.add(sm(new T3.PlaneGeometry(.78,.56),new T3.MeshBasicMaterial({map:m,transparent:true}),[X+2.7,.79,F+1.155],[-.18,0,0])); }
}
/* si alguien camina por detrás, el techo se aparta para que no lo tape */
function escV(me) { const on=!!me&&me.x<200&&!up(me)&&Math.abs(me.z-ESCB.z)<48; if (!ESCG) { if (!on) return; escBuild(); } ESCG.visible=on&&!(me.z<ESCB.z-1.8&&me.z>ESCB.z-7&&Math.abs(me.x-ESCB.x)<4.6); }
