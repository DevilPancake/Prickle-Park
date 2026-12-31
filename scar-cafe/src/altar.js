/* ===== El rincón de los cerezos: un camino de árboles rosados que llega a un altar con una foto y velitas ===== */
const FOTOI=new Image(); FOTOI.src=FOTO; let ALTG=null, ALTH=0; const ALTT=[];
/* cerezo: tronco oscuro que se abre en dos y copas de flores en capas */
function sakP(c,sd,far) {
  const K='#7d5148', L=[[cy(.13,.24,1.1,10),K,[0,.52,0],[0,0,.05],[1,1,1],9],...[[-1,.62,1.3],[1,.5,1.15],[.15,.1,1.5]].map(([k,a,h],i)=>[cy(.06,.115,h,8),K,[k*.3,1.05+h*.42,(i-1)*.12],[(i-1)*.25,0,-k*a],[1,1,1],9]),...[0,1,2,3].map(i=>[sp(.11,8,6),'#6d463e',[Math.cos(i*1.57+.6)*.21,.03,Math.sin(i*1.57+.6)*.21],[0,0,0],[1.5,.55,1.5],9])], f=leafC(c,1.7,4), n=far?8:LITE?11:19, big=far||LITE, det=big?1:2;
  for (let i=0;i<n;i++) { const a=i*2.4+sd, top=i>=n-(big?2:4), q=top?(big?.3:.42):.62+hash(i,sd,2)*.72, y=top?3+(i%2)*.24:1.98+hash(i,sd,3)*.85+(1.34-q)*.25; L.push([ballG((big?top?.78:.62+hash(i,sd,5)*.2:top?.6:.44+hash(i,sd,5)*.16)*(far?1.2:1),i+sd|0,det),f,[Math.cos(a)*q*1.1,y,Math.sin(a)*q],[0,i,0],[1.15,.74,1.05],5]); }
  if (!far) for (let i=0;i<34;i++) { const a=i*2.4+sd, u=hash(i,sd,7), y=1.95+u*1.75, q=1.62*Math.sqrt(Math.max(.05,1-Math.pow((y-2.45)/1.45,2))); L.push([sp(.035+hash(i,sd,8)*.022,5,4),['#fff0f6','#ffdbe8','#ff86b2'][i%3],[Math.cos(a)*q*1.08,y,Math.sin(a)*q*.98],[0,0,0],[1,.8,1],5]); }
  return L;
}
/* corona de flores con forma de corazón */
const hrtXY=(a,k)=>[16*Math.pow(Math.sin(a),3)*k,(13*Math.cos(a)-5*Math.cos(2*a)-2*Math.cos(3*a)-Math.cos(4*a))*k];
/* las velitas: ocho siempre prendidas y ocho que prenden los jugadores */
const ALCF=[[-2.05,.42,.86],[-1.62,.3,1.18],[-1.02,.36,1.34],[-.38,.26,1.46],[.38,.32,1.46],[1.02,.28,1.34],[1.62,.4,1.18],[2.05,.3,.86]], ALCT=[[-1.72,.5,.18],[-1.5,.34,.42],[-1.34,.24,.1],[-1.78,.26,.46],[1.72,.44,.18],[1.5,.3,.42],[1.34,.26,.1],[1.78,.24,.46]];
const FLMG=()=>[[sp(.055,8,7),'#ffb347',[0,.07,0],[0,0,0],[.8,1.5,.8]],[sp(.032,7,6),'#fff6c8',[0,.055,.012],[0,0,0],[.8,1.5,.8]]];
const alcP=(x,y,z,h,c)=>[[cy(.085,.09,h,14),c,[x,y+h/2,z]],[cy(.13,.11,.045,16),'#ffd98a',[x,y+.02,z]],[cy(.008,.008,.06,5),'#6b3f5e',[x,y+h+.02,z]],[sp(.03,6,5),c,[x+.07,y+h*.8,z+.035],[0,0,0],[.8,1.7,.8]]];
/* dos ositos abrazados */
const bearP=(x,y,z,c,k,d)=>mvP([[sp(.3,16,12),c,[0,.3,0],[0,0,0],[1,1.05,.9]],[sp(.19,14,10),'#fff4ea',[0,.3,.13],[0,0,0],[1,1.1,.8]],[sp(.26,16,12),c,[0,.78,.02]],[sp(.11,12,9),'#fff4ea',[0,.72,.21],[0,0,0],[1,.8,.8]],[sp(.032,8,6),'#5a3440',[0,.755,.3],[0,0,0],[1.2,.8,.8]],...[-1,1].flatMap(q=>[[sp(.095,10,8),c,[q*.19,.99,0]],[sp(.055,8,6),'#ffc4da',[q*.19,.99,.06]],[sp(.028,8,6),'#33202e',[q*.1,.82,.235]],[sp(.04,8,6),'#ff9eb8',[q*.165,.73,.2],[0,0,0],[1,.7,.5]],[sp(.11,10,8),c,[q*.17,.09,.24],[0,0,0],[1,.9,1.3]],[sp(.05,8,6),'#ffc4da',[q*.17,.1,.37],[0,0,0],[1,1,.4]],[sp(.085,10,8),c,[q*.29,.4,.12],[-.7,0,q*.4],[.9,1.8,.9]]]),...d],x,y,z,1,k);
function altBuild() {
  const G=ALTG=new T3.Group(), P=[], E=[], Q=[], X=ALT.x, Z=ALT.z, W0=WB.z; G.position.y=-.1; SC.add(G);
  /* suelo: pasto, camino claro con piedritas y pétalos caídos */
  P.push([bx(34,.04,40),'#bfe8b4',[0,-.075,-131],[0,0,0],[1,1,1],1]);
  P.push([bx(3.1,.05,17),'#ffeef0',[0,-.045,-119],[0,0,0],[1,1,1],4],[cy(1,1,.05,56),'#ffeef0',[0,-.04,-132.4],[0,0,0],[5.5,1,5.9],4],[cy(1,1,.05,56),'#fff8f6',[0,-.03,-132.4],[0,0,0],[4.9,1,5.3],2]);
  for (let i=0;i<12;i++) { const z=-111.6-i*1.28, x=(i%2?.34:-.34); P.push([cy(.62,.64,.05,22),i%3?'#ffffff':'#ffd9e6',[x,-.022,z],[0,0,0],[1.05,1,.8]],...bolt(x,.006,z,1.5,i%3?'#ffc4da':'#ffffff',[-1.57,0,0]).map(q=>(q[4]=[2.2,2.2,.1],q))); }
  for (const k of [-1,1]) for (let i=0;i<34;i++) P.push([ballG(.15,i+(k>0?3:0),1),i%3?'#fff4f8':'#ffc9dd',[k*1.68,-.05,-111-i*.47],[0,i,0],[.85,.6,1.2]]);
  for (let i=0;i<46;i++) { const a=i/46*6.2832, x=Math.cos(a)*5.6, z=-132.4+Math.sin(a)*6; if (z>-127.4&&Math.abs(x)<1.9) continue; P.push([ballG(.16,i,1),i%3?'#fff4f8':'#ffc9dd',[x,-.05,z],[0,i,0],[1,.6,1]]); }
  const PC=['#ffb3cf','#ffc9dd','#ff9dc2','#ffe3ec']; for (let i=0;i<(LITE?150:330);i++) { const z=-111-hash(i,1,31)*27.5, w=altW(z)+1.6, x=(hash(i,2,31)-.5)*2*w; P.push([sp(.075,5,3),PC[i%4],[x,-.012+(i%3)*.004,z],[0,i,0],[1.25,.12,.75]]); }
  /* el corazón de pétalos en el piso, donde se paran los dos */
  for (let i=0;i<64;i++) { const [a,b]=hrtXY(i/64*6.2832,.088); P.push([sp(.13,6,4),['#ff7fae','#ffb3cf','#ffffff'][i%3],[a,.0,Z+4.15-b*.8],[0,i,0],[1.2,.25,1]]); }
  /* flores y matitas a los lados */
  for (let i=0;i<150;i++) { const z=-110.9-hash(i,3,31)*28, w=altW(z), x=(i%2?1:-1)*(z>-125?1.95+hash(i,4,31)*1.6:w-.15+hash(i,4,31)*1.3); if (z<-125&&z>-127.6&&Math.abs(x)<2) continue; if (i%3) P.push(...[0,1,2].map(j=>[cn(.035,.24+hash(i,j,4)*.12,4),['#8fd08f','#a3dba0','#7cc484'][j],[x+(j-1)*.08,.05,z],[0,0,(1-j)*.3],[1,1,1],5])); else P.push([cy(.014,.014,.26,4),'#7cc78c',[x,.08,z]],...flowL(x,.24,z,['#ff7fb0','#ffffff','#ffd34d','#c39bf0'][(i/3|0)%4],2.8)); }
  /* setos con flores cerrando el lugar */
  const hd=(x,z)=>E.push([ballG(.98,(x*3+z)|0,1),leafC(0,-.4,1.5),[x,.45,z],[0,x+z,0],[1.15,1,1.15],5],...flowL(x+(x<0?.45:-.45),1.3,z+.5,['#ff7fb0','#ffffff','#ffd34d','#c39bf0'][Math.abs(x*3+z|0)%4],2.6),...flowL(x+(x<0?.75:-.75),.75,z+.55,['#ffffff','#ff9ec4'][Math.abs(z|0)%2],2.2));
  for (let z=W0-1.6;z>-140;z-=1.6) for (const k of [-1,1]) hd(k*(altW(z)+(z>-125?3.4:2.5)),z); for (let x=-8;x<=8;x+=1.6) hd(x,-141.2);
  /* arco de flores de la entrada */
  const AR=[]; { const P=AR, z=W0-.7; for (const k of [-1,1]) { P.push([cy(.09,.11,2.5,12),'#ffffff',[k*2.15,1.2,z]],[cy(.24,.28,.34,18),'#ff9ec4',[k*2.15,.14,z]],[cy(.27,.27,.06,18),'#ffffff',[k*2.15,.33,z]]); for (let i=0;i<9;i++) P.push([ballG(.2,i,1),leafC(i%3,.2,2.6),[k*2.15+Math.cos(i*2.1)*.12,.45+i*.25,z+Math.sin(i*2.1)*.12],[0,i,0],[1,.9,1],5],...flowL(k*2.15+Math.sin(i*1.7)*.2,.5+i*.25,z+.24,['#ff5f93','#ffffff','#ffb3d1'][i%3],2.3)); }
    P.push([new T3.TorusGeometry(2.15,.08,8,30,Math.PI),'#ffffff',[0,2.4,z],[0,0,0],[1,.62,1]]); for (let i=0;i<=24;i++) { const a=Math.PI*i/24, x=Math.cos(a)*2.15, y=2.4+Math.sin(a)*1.333; P.push([ballG(.24+(i%3)*.04,i,1),leafC(['#ffb3cf','#ff9dc2','#ffd6e5'][i%3],y-.3,y+.3),[x,y,z+(i%2?.06:-.06)],[0,i,0],[1,.9,1],5],...flowL(x,y+.04,z+.29,['#ffffff','#ff5f93','#ffd34d'][i%3],2.4)); }
    P.push(...bow(0,3.95,z+.2,2.6,'#ff5fa0')); const s=sm(new T3.PlaneGeometry(2.6,.65),new T3.MeshBasicMaterial({map:signTex('Our corner'),transparent:true}),[0,2.72,z+.3]); G.ar=new T3.Group(); G.add(G.ar); G.ar.add(s); for (const k of [-1,1]) P.push([cy(.012,.012,.62,5),'#ffd34d',[k*1,3.2,z+.28]]); G.ar.add(mesh(AR,true)); }
  /* farolitos japoneses del camino */
  for (const [x,z] of ALTL) { P.push([cy(.26,.32,.14,6),'#fff3f7',[x,.04,z]],[cy(.09,.12,.72,8),'#ffffff',[x,.46,z]],[cy(.3,.2,.1,6),'#ffd9e6',[x,.86,z]],[cy(.045,.045,.36,6),'#fff3f7',[x,1.06,z]],[cn(.44,.3,6),'#ff9ec4',[x,1.42,z]],[sp(.07),'#ffd34d',[x,1.6,z]]); for (let i=0;i<6;i++) P.push([cy(.024,.024,.36,5),'#ffffff',[x+Math.cos(i*1.0472)*.2,1.08,z+Math.sin(i*1.0472)*.2]]); Q.push([cy(.15,.15,.28,10),'#fff0b8',[x,1.07,z]]); }
  /* tarima y mesa del altar */
  P.push([cy(1,1,.16,56),'#ffc4da',[X,.04,Z],[0,0,0],[3.05,1,2.25]],[cy(1,1,.16,56),'#ffffff',[X,.13,Z],[0,0,0],[2.85,1,2.05]],[cy(1,1,.14,56),'#ffe3ee',[X,.25,Z-.1],[0,0,0],[2.35,1,1.55]]);
  for (let i=0;i<44;i++) { const a=i/44*6.2832; if (Math.sin(a)<-.2) continue; P.push([sp(.085,8,6),i%2?'#ffffff':'#ff9ec4',[X+Math.cos(a)*3.05,.12,Z+Math.sin(a)*2.25]]); }
  const T0=.32, TZ=Z-.45, TY=1.12; P.push([rb(4,.78,1.1,.08),'#ffffff',[X,T0+.39,TZ]],[rb(4.24,.1,1.34,.04),'#ffd1e2',[X,TY,TZ]],[rb(4.1,.05,1.2,.02),'#fff8fb',[X,TY+.05,TZ]]);
  for (let i=0;i<15;i++) { const x=X-1.96+i*.28; P.push([cy(.15,.15,.03,16),i%2?'#ffffff':'#ff9ec4',[x,TY-.07,TZ+.64],[1.57,0,0],[1,1,1.25]],[sp(.035,7,5),'#ffd34d',[x,TY-.25,TZ+.65]]); } P.push(...bolt(X,.68,TZ+.57,6,'#ff7fb0'),...[-1,1].flatMap(k=>[...bolt(X+k*.95,.68,TZ+.57,3,'#ffc4da'),...bolt(X+k*1.55,.68,TZ+.57,2.2,'#c9a8ef')]));
  /* marco con la foto */
  const FW=1.95, FH=FW*799/600, FY=TY+.46+FH/2, FZ=TZ-.02; P.push([rb(FW+.52,FH+.52,.12,.05),'#e9b04a',[X,FY,FZ-.05]],[rb(FW+.42,FH+.42,.14,.05),'#ffd76b',[X,FY,FZ-.03]],[rb(FW+.2,FH+.2,.15,.03),'#ffffff',[X,FY,FZ-.015]]);
  for (let i=0;i<=11;i++) for (const k of [-1,1]) { P.push([sp(.05,8,6),'#fff1b8',[X+k*(FW/2+.17),FY-FH/2-.15+i*(FH+.3)/11,FZ+.05]]); if (i<9) P.push([sp(.05,8,6),'#fff1b8',[X-FW/2-.1+i*(FW+.2)/8,FY+k*(FH/2+.17),FZ+.05]]); }
  for (const [a,b,s] of [[-1,-1,1],[1,-1,1],[1,1,1]]) for (const [dx,dy,c,q] of [[0,0,'#ff7fae',5.2],[.24,.05,'#ffffff',3.8],[.02,.25,'#ffc4da',3.8],[.2,.24,'#ffd76b',2.4]]) P.push(...flower(X+a*(FW/2+.16-dx),FY+b*(FH/2+.16-dy*1),FZ+.12+(q>5?.05:0),c,q)); P.push(...bow(X-FW/2-.08,FY+FH/2+.1,FZ+.16,3,'#ff5fa0'));
  const tx=new T3.Texture(); tx.colorSpace=T3.SRGBColorSpace; tx.anisotropy=8; const ok=()=>{ tx.image=FOTOI; tx.needsUpdate=true; }; if (FOTOI.complete&&FOTOI.naturalWidth) ok(); else FOTOI.addEventListener('load',ok); const ph=sm(new T3.PlaneGeometry(FW,FH),new T3.MeshBasicMaterial({map:tx,fog:false}),[X,FY,FZ+.075]); G.add(ph); G.ph=ph;
  { const s=sm(new T3.PlaneGeometry(1.5,.375),new T3.MeshBasicMaterial({map:signTex('You and me'),transparent:true}),[X,TY+.27,FZ+.4]); s.rotation.x=-.1; G.add(s); }
  /* corazón grande de flores detrás */
  for (let i=0;i<46;i++) { const a=i/46*6.2832, [x,y]=hrtXY(a,.158), Y=FY+.28+y; if (Y<.5) continue; P.push([ballG(.25+(i%3)*.045,i,LITE?1:2),leafC(['#ffb3cf','#ff8fb8','#ffd6e5','#ffffff'][i%4],Y-.35,Y+.3),[X+x,Y,TZ-.62+(i%2)*.1],[0,i,0],[1,.95,.9],5]); if (i%2) P.push(...flower(X+x*1.02,Y+.05,TZ-.33,['#ffffff','#ff5f93','#ffd34d'][(i>>1)%3],3)); Q.push([sp(.045,7,6),['#fff3a8','#ffd1e4','#ffffff'][i%3],[X+x*.9,FY+.28+y*.9,TZ-.38]]); }
  for (const k of [-1,1]) P.push([cy(.05,.07,1.6,8),'#ffffff',[X+k*1.1,1.1,TZ-.66],[0,0,k*.25]]);
  /* floreros, ositos y regalitos */
  for (const k of [-1,1]) { const x=X+k*2.42, z=Z+.5; P.push([cy(.2,.13,.5,18),'#ffffff',[x,.45,z]],[to(.19,.03),'#ffd76b',[x,.69,z],[1.57,0,0]],...bolt(x,.46,z+.18,1.5,'#ff7fb0')); for (let i=0;i<11;i++) { const a=i*2.4, q=.09+Math.sqrt(i)*.085, y=1.02-q*.4+(i%2)*.05; P.push([sp(.125,9,7),['#ff7fae','#ffffff','#ffb3cf','#ff5f93'][i%4],[x+Math.cos(a)*q,y,z+Math.sin(a)*q],[0,0,0],[1,.85,1]],[to(.065,.022),['#e85d92','#ffe3ee','#ff8fb8','#d9447c'][i%4],[x+Math.cos(a)*q,y+.07,z+Math.sin(a)*q],[1.57,0,0]]); } for (let i=0;i<6;i++) P.push([ballG(.12,i,1),leafC(1,.6,.95),[x+Math.cos(i*1.05)*.24,.74,z+Math.sin(i*1.05)*.24],[0,i,0],[1.2,.7,1.2],5]); }
  P.push(...bearP(X-.27,.32,Z+.72,'#e9bd95',.32,bow(0,.55,.24,.9,'#8fc7ec')),...bearP(X+.27,.32,Z+.72,'#fff0f5',-.32,[...bow(0,.55,.24,.9,'#ff5fa0'),...bow(.17,1.02,.1,.8,'#ff5fa0')]),...bolt(X,.78,Z+1.08,2.6,'#ff5f7e'));
  for (const [x,z,c,r,s] of [[-1.05,Z+.62,'#c9a8ef','#ffffff',.42],[1.08,Z+.58,'#9ddcc8','#ff5fa0',.4]]) P.push([rb(s,s*.8,s,.04),c,[X+x,.32+s*.4,z],[0,.3*Math.sign(x),0]],[bx(s*.2,s*.82,s*1.03),r,[X+x,.32+s*.4,z],[0,.3*Math.sign(x),0]],...bow(X+x,.32+s*.92,z,.9,r));
  /* cojines para sentarse a mirar */
  for (const [x,c] of [[-3.1,'#ffb3cf'],[3.1,'#d5c0f5']]) P.push([sp(1,20,10),c,[x,.06,Z+3.5],[0,0,0],[.52,.14,.52]],[sp(.05,8,6),'#ffffff',[x,.2,Z+3.5]],...CIR(10,.5,(a,b)=>[[sp(.05,7,5),'#ffffff',[x+a,.06,Z+3.5+b]]]));
  /* globitos de corazón */
  for (const [k,h,c] of [[-1,3.1,'#ff5f93'],[-1.36,2.2,'#ffc4da'],[1,3.0,'#c9a8ef'],[1.36,2.1,'#ff8fb8']]) P.push([cy(.012,.012,h-.4,4),'#ffffff',[X+k*2.72,h/2,Z-.55]],...bolt(X+k*2.72,h,Z-.55,6,c).map(q=>(q[4]=[6,6,5],q)));
  const CC=['#ffd1e4','#fff6e0','#e2d3ff','#cfeee2']; ALCF.forEach(([x,h,z],i)=>P.push(...alcP(X+x,z>1.3?.21:.21,Z+z,h,CC[i%4]))); ALCT.forEach(([x,h,z],i)=>P.push(...alcP(X+x,TY+.07,TZ+z-.12,h,CC[(i+1)%4])));
  /* guirnalda de lucecitas entre los árboles del claro */
  for (const k of [-1,1]) for (let i=0;i<=26;i++) { const u=i/26, x=k*(5.2-u*2.2), z=-127.5-u*10, y=3+Math.sin(u*Math.PI*3)*Math.sin(u*Math.PI*3)*-.5; Q.push([sp(.07,7,6),['#fff3a8','#ffc4dc','#d9c8ff'][i%3],[x,y,z]]); }
  G.add(meshZ(P,true,12),meshZ(E,true,14)); const lp=sm(merge(Q),LAMP); G.add(lp);
  /* cerezos: tres modelos de cerca y dos de fondo */
  const C=['#ffb0cb','#ffc6da','#ff9cc0'], M=C.map((c,i)=>merge(sakP(c,i*5+1))), B=C.slice(0,2).map((c,i)=>merge(sakP(c,i*7+2,1))); const put=(g,x,z,s,i,sh)=>{ const o=new T3.Mesh(g,MAT); o.castShadow=!!sh; o.position.set(x,-.02,z); o.scale.set(s,s*(1+.08*Math.sin(i*2.3)),s); o.rotation.y=i*1.9; G.add(o); ALTT.push(o); };
  for (let i=0;i<4;i++) for (const k of [-1,1]) put(M[(i*2+(k>0?1:0))%3],k*(4.15+(i%2)*.35),-113.6-i*3.7,1.02+(i%2)*.08,i*2+(k>0?1:0),1);
  [[5.5,-128.2],[7.4,-131.6],[7.1,-135.6],[5,-139.4],[1.7,-140.4]].forEach(([x,z],i)=>{ for (const k of [-1,1]) put(M[(i+(k>0?1:0))%3],k*x,z,1.08+(i>2?.25:0),i*2+9+(k>0?1:0),1); });
  for (let i=0;i<5;i++) for (const k of [-1,1]) put(B[i%2],k*(8.2+(i%2)*1.6+(i>3?2:0)),-114-i*5.6,1.35,i+20+k,0); for (let i=0;i<7;i++) put(B[i%2],-10.5+i*3.5,-144.5-(i%2)*1.2,1.7,i+40,0);
  /* fueguitos y su resplandor */
  const F=merge(FLMG()), pos=[]; G.fl=[...ALCT.map(([x,h,z])=>[X+x,TY+.07+h+.02,TZ+z-.12]),...ALCF.map(([x,h,z])=>[X+x,.23+h,Z+z])].map((p,i)=>{ const o=new T3.Mesh(F,LAMP); o.position.set(...p); G.add(o); pos.push(...p.map((v,j)=>j===1?v+.08:v)); return o; });
  const pg=new T3.BufferGeometry(); pg.setAttribute('position',new T3.Float32BufferAttribute(pos,3)); G.gl=new T3.Points(pg,new T3.PointsMaterial({map:softTex(),color:'#ffb866',size:.95,transparent:true,opacity:.4,depthWrite:false,blending:T3.AdditiveBlending})); G.add(G.gl);
  const hg=new T3.BufferGeometry(); hg.setAttribute('position',new T3.Float32BufferAttribute(ALTL.flatMap(([x,z])=>[x,1.1,z]),3)); G.hl=new T3.Points(hg,new T3.PointsMaterial({map:softTex(),color:'#ffd08a',size:2.8,transparent:true,opacity:0,depthWrite:false,blending:T3.AdditiveBlending})); G.add(G.hl);
  /* pétalos que caen todo el tiempo */
  const N=LITE?36:110, pt=new T3.CircleGeometry(.075,6); pt.scale(1,.68,1); G.pt=new T3.InstancedMesh(pt,new T3.MeshBasicMaterial({color:'#ffffff',side:T3.DoubleSide}),N); G.pt.frustumCulled=false; for (let i=0;i<N;i++) G.pt.setColorAt(i,col(PC[i%4])); G.add(G.pt); G.visible=false;
}
const ALM=new T3.Matrix4(), ALQ=new T3.Quaternion(), ALE=new T3.Euler();
function altV(S,me,t,dt) {
  const on=!!me&&me.x<200&&me.z<-88&&!up(me); if (!ALTG) { if (!on) return; altBuild(); } const G=ALTG; G.visible=on; if (!on) return;
  const n=S.vela||0, mx=me.x, mz=me.z;
  G.fl.forEach((o,i)=>{ o.visible=i<8||i-8<n; if (o.visible) { o.scale.set(1+.1*Math.sin(t*9+i),1+.2*Math.sin(t*11+i*2.1)+.08*Math.sin(t*23+i),1); o.rotation.z=.12*Math.sin(t*3+i*1.3); } }); G.gl.geometry.setDrawRange(0,8+n); G.gl.material.opacity=.34+nightK*.4+.04*Math.sin(t*7); G.hl.material.opacity=nightK*.8; G.hl.visible=nightK>.02;
  G.ar.visible=!(mz<WB.z-.9&&mz>WB.z-10.5);
  /* los árboles que quedan entre la cámara y tú se apartan */
  for (const o of ALTT) { const dz=o.position.z-mz; o.visible=!(dz>.2&&dz<9&&Math.abs(o.position.x-mx)<1.7+dz*.1)&&o.position.z<CAM.position.z-1; }
  const N=G.pt.count, H=6.4; for (let i=0;i<N;i++) { const a=hash(i,1,77), b=hash(i,2,77), c=hash(i,3,77), y=H-((t*(.42+c*.3)+a*H)%H); let x=(a-.5)*17+Math.sin(t*.6+i)*.8, z=mz+4-((b*19+i*.01)%19); z=Math.min(z,-110.9); x*=z>-125?.62:1; ALE.set(t*1.3+i,t*.8+i*2,Math.sin(t+i)); ALM.compose(V(x,y,z),ALQ.setFromEuler(ALE),V(1,1,1)); G.pt.setMatrixAt(i,ALM); } G.pt.instanceMatrix.needsUpdate=true;
  /* juntos frente a la foto: suben corazones; y cuando están todas las velas, una lluvia de corazones */
  const L=Object.values(S.players).filter(p=>p.x<200&&p.z<-126); if (L.length>1&&Math.random()<dt*2.2) { const [p,q]=L; if (Math.hypot(p.x-q.x,p.z-q.z)<2.4) burst((p.x+q.x)/2,1.75,(p.z+q.z)/2,['#ff5f93','#ffb3cf','#ffffff'],1,1.5,.1,1); }
  if (t<ALTH&&Math.random()<dt*16) burst(ALT.x+(Math.random()<.5?-1:1)*rnd(1.5,4.6),rnd(2.6,5),ALT.z+rnd(.6,3.6),['#ff5f93','#ffb3cf','#ffd34d','#c9a8ef'],1,1.2,.11,1);
}
/* la cámara baja y se centra cuando llegas al altar, para que la foto se vea completa */
let ALTC=0; function altCam(asp,dt) { const on=me&&me.x<200&&S.players[myId]&&!inZ(me)&&me.z<ALT.z+7.4; if (!on&&ALTC<.004||!me) { ALTC=0; return; } if (!on&&me.z>-118) { ALTC=0; return; } ALTC+=((on?1:0)-ALTC)*(1-Math.exp(-dt*2.6)); const k=ALTC*ALTC*(3-2*ALTC), x=me.x*.2, d=asp<1?Math.max(13,6.6/asp):11.5*Math.max(1,1.35/asp); CAM.position.lerp(V(x,asp<1?4.5:4.1,ALT.z+d),k); const a=V(cam.x,cam.y+1.25,cam.z-1.3).lerp(V(x*.6,asp<1?2.5:2.4,ALT.z),k); CAM.lookAt(a); CAM.updateMatrixWorld(); }
const altPic=()=>{ tone(784,.5,'sine',.06); tone(1175,.7,'sine',.05,null,.15); modal('Our corner',el('div',{className:'altf'},el('img',{src:FOTO,alt:tr('The photo of the altar')}),el('p',{textContent:'A little place made with love'}))); };

zIc('vela',()=>[...alcP(0,-.3,0,.42,'#ffd1e4'),...mvP(FLMG(),0,.15,0,1.7),...mvP(alcP(0,0,0,.26,'#e2d3ff'),-.24,-.3,.08),...mvP(FLMG(),-.24,-.02,.08,1.3),...bolt(.2,-.16,.16,1.3,'#ff5f93')],0,1.75);
