/* ===== Detalle del pueblo: vegetación, fachadas, autos, cosas de la calle y sombras de contacto ===== */
const LEAFS=[['#5fae72','#86cc90','#b4e3a8'],['#6bb56a','#97d08a','#c6e8a6'],['#57a884','#7fc9a4','#b0e4c4']], BALLS={};
const mix2=(a,b,k)=>'#'+col(a).lerp(col(b),clamp(k,0,1)).getHexString();
const leafC=(c,y0,y1)=>{ const q=typeof c==='number'?LEAFS[Math.abs(c)%3]:[shade(c,-.2),c,shade(c,.42)]; return (x,y)=>{ const u=clamp((y-y0)/(y1-y0),0,1); return u<.5?mix2(q[0],q[1],u*2):mix2(q[1],q[2],u*2-1); }; };
/* flor liviana, para las que hay por montones */
const flowL=(x,y,z,c,s=1)=>[...[0,1,2,3,4].map(i=>[sp(.036*s,5,3),c,[x+Math.cos(i*1.257)*.04*s,y+Math.sin(i*1.257)*.04*s,z],[0,0,0],[1,1,.6]]),[sp(.03*s,5,4),c==='#ffd34d'?'#ffffff':'#ffd34d',[x,y,z+.018*s]]];
/* bola irregular: copa de árbol, arbusto o piedra */
function ballG(r,seed=0,det=2) { const id=(seed%7)+'.'+det, g0=BALLS[id]||(BALLS[id]=(()=>{ const g=new T3.IcosahedronGeometry(1,det), p=g.attributes.position, n=g.attributes.normal, v=V(), s=seed%7; for (let i=0;i<p.count;i++) { v.fromBufferAttribute(p,i).normalize(); n.setXYZ(i,v.x,v.y,v.z); const q=1+.09*Math.sin(v.x*7+s)*Math.sin(v.y*6+s*2)+.07*Math.sin(v.z*9+s*3+v.x*4); p.setXYZ(i,v.x*q,v.y*q,v.z*q); } return g; })()); const g=g0.clone(); g.scale(r,r,r); return g; }
function treeP(x,z,s,c,sd=x) {
  const L=[[cy(.12*s,.22*s,1.8*s,10),'#a3705a',[x,.88*s,z],[0,0,0],[1,1,1],9],[cy(.06*s,.1*s,.85*s,8),'#a3705a',[x+.27*s,1.55*s,z],[0,0,-.75],[1,1,1],9],[cy(.05*s,.09*s,.7*s,8),'#a3705a',[x-.22*s,1.6*s,z+.05*s],[0,0,.7],[1,1,1],9],...[0,1,2,3].map(i=>[sp(.1*s,8,6),'#956350',[x+Math.cos(i*1.57+.6)*.2*s,.03,z+Math.sin(i*1.57+.6)*.2*s],[0,0,0],[1.4,.6,1.4],9])], f=leafC(c,1.5*s,3.5*s);
  for (let i=0;i<8;i++) { const a=i*2.4+sd, q=i===7?0:.62+hash(i,sd,2)*.18, y=i===7?3.05:2.05+(i%3)*.38; L.push([ballG((i===7?.68:.62+hash(i,sd,5)*.12)*s,i+sd|0,2),f,[x+Math.cos(a)*q*1.15*s,y*s,z+Math.sin(a)*q*s],[0,i,0],[1,.9,1],5]); }
  for (let i=0;i<12;i++) { const a=i*2.4, y=1.9+(i%5)*.36, q=(1.2-Math.abs(y-2.4)*.42); L.push([sp(.075*s,5,4),i%3?'#ffffff':'#ff7fb0',[x+Math.cos(a)*q*s*1.02,y*s,z+Math.sin(a)*q*s*.92],[0,0,0],[1,.8,1],5]); }
  return L;
}
const bushP=(x,y,z,r,i=0,fl)=>{ i=Math.abs(i|0); const f=leafC(i,y,y+r*1.6), L=[0,1,2].map(j=>[ballG(r*(.8+hash(i,j,1)*.25),i+j,1),f,[x+(j-1)*r*.78,y+r*.55+(j===1?r*.24:0),z+(hash(i,j,3)-.5)*r*.4],[0,i+j,0],[1,1,.9],5]); if (fl) for (let j=0;j<6;j++) L.push(...flowL(x+(hash(i,j,4)-.5)*r*2.1,y+r*(.75+hash(i,j,6)*.55),z+r*(.62+hash(i,j,5)*.22),j%3?fl:'#ffffff',1.2)); return L; };
/* borde de piedritas a los dos lados de un camino */
const edgeZ=(x,w,z0,z1,skip)=>{ const L=[], n=Math.round((z1-z0)/.46); for (let i=0;i<=n;i++) { const z=z0+i*(z1-z0)/n; for (const k of [-1,1]) if (!(k<0&&skip&&skip(z))) L.push([ballG(.15,i+(k>0?3:0),1),i%3?'#fff4f8':'#ffc9dd',[x+k*w,-.09,z],[0,i,0],[.85,.62,1.25]]); } return L; };
/* fachada: ladrillitos, farol a cada lado de la puerta, esquinas claras y rosas trepadoras */
function frontP(F,L,b,H,dk,sg) {
  const x=b.x, z=b.z, w=b.w, mall=b.t==='mall';
  for (let i=0;i<10;i++) { const k=i%2?1:-1; F.push([rb(.34,.13,.03,.012),shade(b.c,i%3?-.12:.4),[x+k*(dk+.35+hash(i,x,1)*(sg-.7)),H-.75+hash(i,x,3)*.3,z+.105]]); }
  for (const k of [-1,1]) { for (let y=.24;y<H-.1;y+=.36) (y<1?L:F).push([rb(Math.round(y/.36)%2?.36:.26,.3,.3,.05),'#ffffff',[x+k*(w/2-.02),y,z]]); const lx=x+k*(dk+.3), ly=mall?2.5:1.95; F.push([rb(.07,.24,.05,.02),shade(b.r,-.12),[lx,ly,z+.13]],[cy(.014,.014,.2,6),shade(b.r,-.12),[lx,ly+.1,z+.22],[1.57,0,0]],[cn(.11,.09,12),shade(b.r,-.12),[lx,ly+.07,z+.3]],[sp(.075,12,9),'#fff3bd',[lx,ly-.03,z+.3]]); }
  const k=hash(x,z,7)>.5?1:-1, vx=x+k*(w/2-.12); for (let i=0;i<11;i++) { const y=.12+i*(H-.6)/11, q=[ballG(.17+hash(i,x,2)*.07,i,1),leafC(i%3,y-.3,y+.35),[vx-k*(.05+hash(i,x,4)*.3),y,z+.17],[0,i,0],[1.15,1,.6],5]; (y<.9?L:F).push(q); if (i%2||i>8) (y<.9?L:F).push(...flowL(vx-k*hash(i,x,6)*.32,y+.05,z+.31,['#ff5f93','#ffffff','#ff9ec4'][i%3],1.7)); }
  for (let i=0;i<Math.round(sg/.55);i++) for (const q of [-1,1]) { const X=x+q*(dk+.4+i*.55); if (Math.abs(X-vx)<.5) continue; L.push([cn(.035,.24,4),'#7cc486',[X,.1,z+.24],[0,0,(i%2-.5)*.4],[1,1,1],5],[cn(.035,.2,4),'#98d49a',[X+.07,.08,z+.26],[0,0,-.4],[1,1,1],5]); }
}
/* autos con pestañas, vidrios, espejos y un corazón */
function carP(x,z,c,s,i) {
  const d=shade(c,-.16);
  return [[rb(2.3,.42,1.1,.17),c,[x,.42,z]],[rb(2.36,.1,1.12,.04),d,[x,.25,z]],[rb(1.3,.46,.98,.17),c,[x-.1*s,.8,z]],[rb(1.14,.28,1.0,.06),'#cdeeff',[x-.1*s,.82,z]],[rb(1.32,.27,.82,.08),'#bfe4fb',[x-.1*s,.82,z]],[bx(.07,.3,1.02),c,[x-.07*s,.82,z]],[rb(1.16,.06,.9,.03),'#ffffff',[x-.1*s,1.03,z]],...bow(x-.1*s,1.12,z,1.1,'#ff5fa0'),
    ...[-1,1].flatMap(k=>[[sp(.11,14,10),'#fff6c8',[x+1.1*s,.5,z+k*.34],[0,0,0],[.6,1,1]],...[-1,0,1].map(j=>[bx(.02,.09,.018),'#6b3f5e',[x+1.13*s,.63,z+k*(.34+j*.055)],[k*j*-.35,0,-s*.35]]),[sp(.07),'#ff9bb8',[x+1.13*s,.36,z+k*.47],[0,0,0],[.4,.7,1]],[rb(.05,.12,.2,.02),'#ff5f7e',[x-1.14*s,.47,z+k*.36]],[rb(.1,.1,.13,.03),c,[x+.48*s,.72,z+k*.6]],[bx(.18,.03,.02),'#ffffff',[x-.14*s,.55,z+k*.555]],[bx(.012,.3,.012),d,[x-.42*s,.47,z+k*.55]],[bx(.012,.3,.012),d,[x+.4*s,.47,z+k*.55]],...(k>0?bolt(x+.62*s,.47,z+.56,1.1,'#ffffff'):[])]),
    [rb(.05,.05,.3,.02),'#a8486a',[x+1.16*s,.33,z]],[rb(.05,.13,.4,.01),'#ffffff',[x-1.17*s,.31,z]],
    ...[-.7,.7].flatMap(a=>[-.5,.5].flatMap(b=>[[cy(.24,.24,.17,20),'#6d5a7e',[x+a,.23,z+b],[1.57,0,0]],[cy(.14,.14,.185,16),'#ffffff',[x+a,.23,z+b],[1.57,0,0]],...bolt(x+a,.23,z+b+(b>0?.1:-.1),.7,c,[0,b>0?0:3.14,0])]))];
}
const potP=(x,z,c,i)=>[[cy(.24,.18,.34,18),c,[x,.17,z]],[cy(.26,.26,.07,18),'#ffffff',[x,.34,z]],...Array.from({length:6},(_,j)=>[ballG(.13,j,1),leafC(j,.3,.75),[x+Math.cos(j)*.13,.47+(j%2)*.06,z+Math.sin(j)*.13],[0,j,0],[1,1,1],5]),...Array.from({length:7},(_,j)=>flowL(x+Math.cos(j*.9)*.17,.6+(j%3)*.06,z+Math.sin(j*.9)*.15+.05,['#ff7fb0','#ffffff','#ffd34d','#c39bf0','#ff9a7a'][(j+i)%5],1.6)).flat()];
const PROPM={
  plant:(x,z,i)=>potP(x,z,['#ff9ec4','#c9a8ef','#9ddcc8','#ffd1a8'][i%4],i),
  mail:(x,z)=>[[cy(.045,.045,.6,10),'#ffffff',[x,.3,z]],[rb(.36,.32,.34,.06),'#ff7fb5',[x,.72,z]],[cy(.18,.18,.34,18),'#ff7fb5',[x,.88,z],[1.57,0,0]],[bx(.22,.03,.02),'#a8386a',[x,.86,z+.18]],...bolt(x,.7,z+.18,1,'#ffffff'),[bx(.02,.16,.09),'#ffd34d',[x+.2,.95,z]]],
  bin:(x,z)=>[[cy(.2,.16,.58,18),'#c9a8ef',[x,.31,z]],...Array.from({length:9},(_,i)=>[bx(.02,.46,.02),'#a98adb',[x+Math.cos(i*.698)*.186,.32,z+Math.sin(i*.698)*.186]]),[cy(.225,.225,.05,18),'#ffffff',[x,.61,z]],[sp(.17,14,8),'#ff9ec4',[x,.63,z],[0,0,0],[1.1,.55,1.1]],[sp(.03),'#ffd34d',[x,.73,z]]],
  hyd:(x,z)=>[[cy(.13,.15,.44,14),'#ff8fa8',[x,.24,z]],[cy(.18,.2,.07,14),'#e0607e',[x,.05,z]],[sp(.14,14,9),'#ff8fa8',[x,.47,z],[0,0,0],[1,.8,1]],[cy(.04,.04,.09,8),'#ffd34d',[x,.6,z]],...[-1,1].map(k=>[cy(.06,.06,.1,10),'#ffd34d',[x+k*.15,.32,z],[0,0,1.57]]),...bolt(x,.33,z+.14,.8,'#ffffff')],
  /* mesita con sombrilla y tortas */
  sun:(x,z)=>[[cy(.44,.44,.05,26),'#ffffff',[x,.68,z]],[cy(.05,.05,2.2,10),'#ffffff',[x,1.1,z]],[cy(.26,.3,.06,20),'#ff9ec4',[x,.03,z]],[cn(1.25,.5,20),(X,Y,Z)=>Math.floor((Math.atan2(Z-z,X-x)/Math.PI+1)*6)%2?'#ff8fbe':'#fff6fb',[x,2.3,z],[0,0,0],[1,1,1],11],...Array.from({length:14},(_,i)=>[sp(.1,8,6),i%2?'#ffffff':'#ff8fbe',[x+Math.cos(i*.4488)*1.2,2.05,z+Math.sin(i*.4488)*1.2],[0,0,0],[1,.9,1]]),[sp(.07),'#ffd34d',[x,2.6,z]],...[0,1,2].flatMap(i=>{ const a=i*2.09+.5, X=x+Math.cos(a)*.72, Z=z+Math.sin(a)*.62; return [[cy(.17,.15,.36,16),['#c9a8ef','#9ddcc8','#ffd1a8'][i],[X,.18,Z]],[cy(.19,.19,.06,16),'#ffffff',[X,.38,Z]]]; }),[cy(.08,.06,.09,12),'#ff9ec4',[x-.2,.75,z+.15]],[cy(.13,.13,.1,16),'#fff0d8',[x+.15,.76,z+.1]],[sp(.03),'#ff5f7e',[x+.15,.83,z+.1]]],
  /* jardinera en forma de corazón */
  heart:(x,z)=>{ const h=new T3.ExtrudeGeometry(HEARTS,{depth:.03,bevelEnabled:true,bevelSize:.006,bevelThickness:.004,bevelSegments:1,curveSegments:14}), L=[[h,'#ffffff',[x,.0,z],[-1.57,0,0],[9.4,9.4,8]],[h,'#7a5a52',[x,.06,z],[-1.57,0,0],[8.4,8.4,6.6]]]; const inH=(a,b)=>{ const X=a/.96, Y=-b/.9+.12; return (X*X+Y*Y-.62)**3-X*X*Y*Y*Y*1.15<0; }; for (let i=0;i<120;i++) { const a=(hash(i,1,3)-.5)*1.9, b=(hash(i,2,3)-.5)*1.9; if (!inH(a,b)) continue; L.push([ballG(.09,i,1),leafC(i,.2,.55),[x+a,.32,z+b],[0,i,0],[1,1,1],5],...flowL(x+a,.45,z+b+.04,['#ff5f93','#ff9ec4','#ffffff','#ffd34d'][i%4],1.5)); } return L; }
};
/* banderines entre dos faroles */
const flags=(x0,x1,z,y=2.42)=>{ const n=Math.round((x1-x0)/.52), L=[], f=u=>y-Math.sin(u*Math.PI)*.42; for (let i=0;i<n;i++) { const u=(i+.5)/n, x=x0+(x1-x0)*u, a=f(i/n), b=f((i+1)/n), w=(x1-x0)/n; L.push([cn(.13,.26,3),['#ff8fbe','#ffffff','#c9a8ef','#ffd86b','#9ddcc8'][i%5],[x,f(u)-.14,z],[Math.PI,0,0],[1,1,.12]],[bx(Math.hypot(w,b-a)+.01,.02,.02),'#ffffff',[x,(a+b)/2,z],[0,0,Math.atan2(b-a,w)]]); } return L; };
function townP(P) {
  PROPS.forEach(([k,x,z],i)=>k&&P.push(...PROPM[k](x,z,i)));
  P.push(...flags(-3.95,4.45,-23.25,3.45),...flags(-3.95,4.45,-28.2,3.45));
  /* caminos con borde de piedritas (el grupo está 10 cm más abajo) */
  for (const x of [14.3,-15.2]) P.push(...edgeZ(x,1.06,-15.6,.2).map(q=>(q[2][1]=.0,q))); for (const x of [-31.8,12.4,34.6]) P.push(...edgeZ(x,1.26,-56.6,-39.2).map(q=>(q[2][1]=.0,q)));
  /* chorritos de la fuente */
  for (let i=0;i<8;i++) { const a=i*.785, c=Math.cos(a), s=Math.sin(a); P.push([tube([[c*.12,1.55,s*.12],[c*.42,1.82,s*.42],[c*.62,1.5,s*.62]],.018),'#e6f9ff',[0,0,-19.6]],[tube([[c*.72,1.4,s*.72],[c*.98,1.3,s*.98],[c*1.12,.56,s*1.12]],.02),'#e6f9ff',[0,0,-19.6]]); }
  /* laguna: piedras alrededor y juncos */
  for (let i=0;i<34;i++) { const a=i*.1848; P.push([ballG(.2+hash(i,1,6)*.12,i,1),i%3?'#f3e9f0':'#e2d3e6',[23+Math.cos(a)*4.72,.06,-48+Math.sin(a)*3.92],[0,i,0],[1.25,.8,1]]); } for (let i=0;i<16;i++) { const a=2.6+i*.07, x=23+Math.cos(a)*4.2, z=-48+Math.sin(a)*3.5; P.push([cn(.03,.6+hash(i,2,2)*.3,5),'#7cc486',[x,.35,z],[0,0,(hash(i,3,3)-.5)*.3],[1,1,1],5]); if (i%3===0) P.push([cy(.035,.035,.16,8),'#c98d6a',[x+.05,.78,z]]); }
  /* arbustos en las esquinas de las casas y piedras sueltas en el pasto */
  let n=0; for (const b of TOWN) for (const k of [-1,1]) { const x=b.x+k*(b.w/2+.62); if (TREES.some(t=>Math.abs(t[0]-x)<.9&&Math.abs(t[1]-b.z+1.2)<1.6)||Math.abs(x)<3.6) continue; P.push(...bushP(x,0,b.z-.75,.34,n++,['#ff7fb0','#ffffff','#ffd34d','#c39bf0'][n%4])); }
  for (let i=0;i<60;i++) { const x=-43+hash(i,1,14)*54, z=-51-hash(i,2,14)*6.4; if (Math.abs(x+31.8)<1.6||Math.abs(x)>43) continue; P.push([ballG(.13+hash(i,3,14)*.1,i,1),i%2?'#e2d6e6':'#f0e6ee',[x,.03,z],[0,i,0],[1.3,.7,1]]); if (i%4===0) P.push(...bushP(x+.7,0,z+.3,.3,i)); }
}
/* sombra suave donde cada cosa toca el piso: sale sola de la lista de choques, así nada queda flotando */
let SOFTM=null, SOFTK='', BLOB=null; const SOFTX=.42;
const softMat=()=>new T3.ShaderMaterial({transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1,uniforms:{o:{value:.3}},vertexShader:'attribute vec4 q; varying vec4 v; void main(){ v=q; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',fragmentShader:'varying vec4 v; uniform float o; void main(){ float d=v.w<.001?length(v.xy)-v.z:length(max(abs(v.xy)-v.zw,0.)); float a=1.-smoothstep(0.,'+SOFTX.toFixed(2)+',d); gl_FragColor=vec4(.36,.1,.28,a*a*o); }'});
function softStep(S) {
  const O=obst(S); if (S._ok!==SOFTK) { SOFTK=S._ok; if (SOFTM) { SC.remove(SOFTM); SOFTM.geometry.dispose(); } const P=[], Q=[]; for (const [x,z,w,d0] of O) { if (w>12||x===23&&z===-48) continue; const d=d0||0, a=w+SOFTX, b=(d||w)+SOFTX, y=(z>-5.35&&z<12.9||z>F2-6)&&x>-14&&x<13?.011:-.05; for (const [i,j] of [[-1,-1],[-1,1],[1,1],[-1,-1],[1,1],[1,-1]]) { P.push(x+i*a,y,z+j*b); Q.push(i*a,j*b,w,d); } }
    const g=new T3.BufferGeometry(); g.setAttribute('position',new T3.Float32BufferAttribute(P,3)); g.setAttribute('q',new T3.Float32BufferAttribute(Q,4)); SOFTM=new T3.Mesh(g,SOFTM?SOFTM.material:softMat()); SOFTM.renderOrder=1; SOFTM.frustumCulled=false; SC.add(SOFTM); }
  if (!BLOB) { const g=new T3.PlaneGeometry(1,1); g.rotateX(-Math.PI/2); BLOB=new T3.InstancedMesh(g,new T3.MeshBasicMaterial({map:softTex(),color:'#5c1a48',transparent:true,opacity:.5,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}),90); BLOB.frustumCulled=false; BLOB.renderOrder=2; BLOB.m=new T3.Matrix4(); SC.add(BLOB); }
  let n=0; const put=(o,r)=>{ const y=o.position.y; if (n>=90||!o.visible||y<-.12||y>.075) return; BLOB.m.makeScale(r,1,r); BLOB.m.setPosition(o.position.x,y+.022,o.position.z); BLOB.setMatrixAt(n++,BLOB.m); };
  for (const k in ents) { const o=ents[k].o; if (o.D) put(o,.75+(BODY[o.s]||.3)*1.9); else if (o.lids) put(o,1.05); } for (const q of [...NPCO,...KEEP]) if (q.o) put(q.o,1.05);
  BLOB.count=n; BLOB.instanceMatrix.needsUpdate=true;
}
