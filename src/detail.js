/* ===== Detalle visual: materiales con textura, viento, agua, sombras de contacto y luces de la tarde ===== */
const UNI={t:{value:0},west:{value:-9},wind:{value:1}};
/* tipo de superficie: 0 objetos, 1 baldosas, 2 pasto, 3 adoquín, 4 pista, 5 hojas, 6 agua, 7 vereda, 8 tablas */
const FXV='varying vec3 vO; varying vec3 vWo; varying vec3 vWn; uniform float uT; uniform float uWind;\n', FXF=`varying vec3 vO; varying vec3 vWo; varying vec3 vWn; uniform float uT; uniform float uWest;
float h2(vec2 p){ p=fract(p*vec2(123.34,345.45)); p+=dot(p,p+34.345); return fract(p.x*p.y); }
float n2(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y); }
float edge(float d,float w,float a){ return 1.-(1.-smoothstep(w,w+max(a,.0001),d)); }
`;
function detailed(m,kind) {
  m.defines={...(m.defines||{}),KIND:kind}; m.userData.kind=kind;
  m.onBeforeCompile=s=>{ s.uniforms.uT=UNI.t; s.uniforms.uWest=UNI.west; s.uniforms.uWind=UNI.wind;
    s.vertexShader=FXV+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
      vO=position; vec4 wp4=vec4(position,1.); vec3 wn3=normal;
      #ifdef USE_INSTANCING
      wp4=instanceMatrix*wp4; wn3=mat3(instanceMatrix)*wn3;
      #endif
      vO=mix(vO,wp4.xyz,KIND==5?1.:0.);
      #if KIND==5
      { float q=max(0.,wp4.y-.02)*uWind, a=uT*1.5+wp4.x*.55+wp4.z*.4; float s0=min(q,2.6)*.028; transformed.x+=sin(a)*s0; transformed.z+=cos(a*.8)*s0*.6; }
      #endif
      vWo=(modelMatrix*wp4).xyz; vWn=normalize(mat3(modelMatrix)*wn3);`);
    s.fragmentShader=FXF+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
      vec3 wn=normalize(vWn); float up=smoothstep(.6,.9,wn.y);
      #if KIND==1
      if (up>.5) { vec2 g=vO.xz, f=abs(fract(g)-.5), c=floor(g); float a=fwidth(g.x)+fwidth(g.y), d=.5-max(f.x,f.y); float gr=edge(d,.012,a); diffuseColor.rgb*=mix(.80,1.,gr)*(.975+.05*h2(c));
        diffuseColor.rgb*=1.+.05*(1.-smoothstep(.02,.09,min(fract(g.x),fract(g.y))))*gr; diffuseColor.rgb*=.985+.03*n2(g*7.);
        float w=min(min(g.y+7.,7.-g.y),min(9.-g.x,g.x-uWest)); diffuseColor.rgb*=mix(vec3(.72,.70,.74),vec3(1.),smoothstep(-.05,.85,w)); }
      #elif KIND==2
      { vec2 g=vO.xz; float a=n2(g*.35)*.6+n2(g*1.1+7.)*.4, b=n2(g*vec2(9.,5.)), c=n2(g*26.); diffuseColor.rgb*=mix(vec3(.90,.94,.84),vec3(1.09,1.06,1.0),a)*(.95+.1*b)*(.96+.08*c); }
      #elif KIND==3
      if (up>.5) { vec2 g=vO.xz*vec2(1.55,2.5); g.x+=mod(floor(g.y),2.)*.5; vec2 f=fract(g), c=floor(g); float a=fwidth(g.x)+fwidth(g.y); float d=min(min(f.x,1.-f.x)*.65,min(f.y,1.-f.y)); float r=h2(c); diffuseColor.rgb*=mix(.86,1.,edge(d,.022,a))*(.95+.1*r); diffuseColor.rgb*=mix(vec3(1.02,1.,.96),vec3(.97,.98,1.02),h2(c+9.)); diffuseColor.rgb*=.97+.06*n2(vO.xz*11.); }
      #elif KIND==4
      if (up>.5) { vec2 g=vO.xz; diffuseColor.rgb*=.93+.09*n2(g*vec2(.5,1.6))+.10*(n2(g*24.)-.5)+.05*(h2(floor(g*30.))-.5); }
      #elif KIND==5
      { float a=n2(vO.xz*3.+vO.y*2.); diffuseColor.rgb*=.90+.18*a; diffuseColor.rgb*=mix(vec3(.80,.86,.88),vec3(1.10,1.08,.95),smoothstep(-.5,.9,wn.y)); }
      #elif KIND==6
      { vec2 g=vO.xz; float a=n2(g*2.2+vec2(uT*.35,uT*.2)), b=n2(g*2.9-vec2(uT*.28,-uT*.16)); float l=1.-smoothstep(.0,.075,abs(a-b)); diffuseColor.rgb=mix(diffuseColor.rgb*(.92+.16*n2(g*.8+uT*.1)),vec3(.93,1.,1.),l*.42); }
      #elif KIND==7
      if (up>.5) { vec2 g=vO.xz; diffuseColor.rgb*=(.95+.08*n2(g*2.1))*(.97+.06*n2(g*19.)); diffuseColor.rgb*=.96+.08*h2(vec2(floor(g.x*.5),3.)); }
      #elif KIND==8
      if (up>.5) { vec2 g=vO.xz; float r=floor(g.y*2.6), o=h2(vec2(r,1.))*3.; vec2 c=vec2(floor((g.x+o)*.55),r); float a=fwidth(g.y)*2.6+.002; float fy=fract(g.y*2.6), fx=fract((g.x+o)*.55); float d=min(min(fy,1.-fy),min(fx,1.-fx)*4.7); diffuseColor.rgb*=mix(.80,1.,edge(d,.02,a))*(.93+.13*h2(c))*(.96+.08*n2(vec2(g.x*2.,g.y*26.+c.y*9.))); }
      #elif KIND==9
      { float sl=step(.22,wn.y)*step(wn.y,.95)*step(2.4,vO.y), u=abs(wn.x)>abs(wn.z)?vO.z:vO.x;
        if (sl>.5) { vec2 g=vec2(u*1.7,vO.y*3.6/max(.35,1.-wn.y*.5)); g.x+=mod(floor(g.y),2.)*.5; vec2 f=fract(g), c=floor(g); float a=fwidth(g.x)+fwidth(g.y); float cv=f.y+.32*(1.-4.*(f.x-.5)*(f.x-.5))*0.; diffuseColor.rgb*=mix(.74,1.,edge(min(f.y,.6),.05,a))*mix(.86,1.,edge(min(f.x,1.-f.x),.02,a))*(.90+.17*h2(c))*(1.06-.12*f.y); }
        else if (abs(wn.y)<.2) { float g=vO.y*3.4, f=fract(g), a=fwidth(g); diffuseColor.rgb*=mix(.93,1.,edge(f,.05,a))*(1.015-.03*f)*(.975+.05*n2(vec2(u*3.,vO.y*3.))); }
        else diffuseColor.rgb*=.96+.08*n2(vO.xz*4.); }
      #else
      diffuseColor.rgb*=.975+.05*n2(vO.xy*5.+vO.z*4.);
      #endif`).replace('#include <opaque_fragment>',`
      { float side=1.-smoothstep(.25,.75,wn.y); 
      #if KIND==0 || KIND==9
      outgoingLight*=mix(1.,mix(.74,1.,smoothstep(-.02,.5,vWo.y)),side);
      float rim=pow(1.-clamp(dot(normalize(vNormal),normalize(vViewPosition)),0.,1.),3.); outgoingLight+=diffuseColor.rgb*rim*.24*(.35+.65*max(0.,wn.y+.3));
      #endif
      }
      #include <opaque_fragment>`); };
  return m;
}
const kindMat=k=>detailed(new T3.MeshLambertMaterial({vertexColors:true}),k);
const MFLOOR=kindMat(1), MGRASS=kindMat(2), MPATH=kindMat(3), MROAD=kindMat(4), MLEAF=kindMat(5), MWATER=kindMat(6), MWALK=kindMat(7), MWOOD=kindMat(8), MHOUSE=kindMat(9);
const copyMat=m=>detailed(m.clone(),m.userData.kind||0);
const kmesh=(P,m,recv=1,cast)=>{ const o=mesh(P,recv); o.material=m; o.castShadow=!!cast; return o; };
/* copa de árbol o arbusto: bola irregular con luz arriba y sombra abajo */
const GBALL={};
function ball(r,seed=0,det=2) { const g=new T3.IcosahedronGeometry(1,det), p=g.attributes.position, v=V(); for (let i=0;i<p.count;i++) { v.fromBufferAttribute(p,i).normalize(); const q=1+.09*Math.sin(v.x*7+seed)*Math.sin(v.y*6+seed*2)+.07*Math.sin(v.z*9+seed*3+v.x*4); p.setXYZ(i,v.x*r*q,v.y*r*q,v.z*r*q); const n=v.clone(); g.attributes.normal.setXYZ(i,n.x,n.y,n.z); } return g; }
const LEAFC=[['#3f8f45','#5fb052','#86cc66'],['#4a9a3f','#74b84e','#a2d565'],['#2f8052','#4da565','#7cc583'],['#e58fb4','#f4aecb','#ffd3e2']];
const shade=(c,y0,y1)=>(x,y,z)=>{ const u=clamp((y-y0)/(y1-y0),0,.999); return '#'+col(c[0]).lerp(col(c[1]),Math.min(1,u*2)).lerp(col(c[2]),Math.max(0,u*2-1)).getHexString(); };
function treeParts(x,z,h,big=1) {
  const k=h>.86?3:(h*97|0)%3, c=LEAFC[k], T=[[cy(.11*big,.2*big,1.7*big,9),'#7b4a33',[x,.82*big,z]],[cy(.2*big,.3*big,.14,9),'#6b3f2b',[x,.07,z]],[cy(.045*big,.07*big,.6*big,7),'#7b4a33',[x+.2*big,1.35*big,z],[0,0,-.7]]], L=[], y0=1.3*big, y1=3.1*big, f=shade(c,y0,y1);
  for (let i=0;i<7;i++) { const a=i*2.4+h*6, q=i===6?0:.46+hash(i,h,2)*.14, y=i===6?2.72:1.82+(i%3)*.32; L.push([ball((i===6?.6:.55+hash(i,h,5)*.13)*big,i+h*9),f,[x+Math.cos(a)*q*big,y*big,z+Math.sin(a)*q*big]]); }
  if (k===1&&h>.4) for (let i=0;i<9;i++) { const a=i*2.4+h, q=.86*big; L.push([sp(.075*big,8,6),'#e2503f',[x+Math.cos(a)*q,(1.75+(i%4)*.3)*big,z+Math.sin(a)*q]]); }
  return {T,L};
}
const bushParts=(x,z,r,i=0,flower)=>{ const c=LEAFC[i%3], f=shade(c,0,r*1.5), L=[0,1,2].map(j=>[ball(r*(.8+hash(i,j,1)*.25),i+j),f,[x+(j-1)*r*.75,r*.55+(j===1?r*.22:0),z+(hash(i,j,3)-.5)*r*.5]]); if (flower) for (let j=0;j<7;j++) L.push([sp(r*.13,7,5),flower,[x+(hash(i,j,4)-.5)*r*2.2,r*(.75+hash(i,j,6)*.6),z+r*(.35+hash(i,j,5)*.45)]]); return L; };
/* sombra suave donde los muebles tocan el piso */
let softT=null, glowT=null;
const softTex=()=>{ if (softT) return softT; const c=document.createElement('canvas'); c.width=c.height=64; const x=c.getContext('2d'), I=x.createImageData(64,64); for (let i=0;i<4096;i++) { const u=Math.abs((i%64)/31.5-1), v=Math.abs((i/64|0)/31.5-1), s=t=>{ t=clamp((1-t)/.42,0,1); return t*t*(3-2*t); }; I.data[i*4+3]=255*s(u)*s(v); } x.putImageData(I,0,0); return softT=new T3.CanvasTexture(c); };
const glowTex=()=>{ if (glowT) return glowT; const c=document.createElement('canvas'); c.width=c.height=128; const x=c.getContext('2d'), g=x.createRadialGradient(64,64,0,64,64,64); g.addColorStop(0,'rgba(255,255,255,1)'); g.addColorStop(.3,'rgba(255,255,255,.5)'); g.addColorStop(1,'rgba(255,255,255,0)'); x.fillStyle=g; x.fillRect(0,0,128,128); return glowT=new T3.CanvasTexture(c); };
let MSOFT=null, MGLOW=null, MPANE=null;
function quads(L,m) { const P=[],U=[],I=[]; L.forEach(([x,z,w,d,y=.012],i)=>{ P.push(x-w/2,y,z-d/2, x+w/2,y,z-d/2, x+w/2,y,z+d/2, x-w/2,y,z+d/2); U.push(0,0,1,0,1,1,0,1); I.push(i*4,i*4+2,i*4+1,i*4,i*4+3,i*4+2); }); const g=new T3.BufferGeometry(); g.setAttribute('position',new T3.Float32BufferAttribute(P,3)); g.setAttribute('uv',new T3.Float32BufferAttribute(U,2)); g.setIndex(I); const o=new T3.Mesh(g,m); o.renderOrder=1; o.userData.fx=1; return o; }
const soft=L=>quads(L.map(([x,z,w,d,y])=>[x,z,w*1.42+.1,d*1.42+.1,y]),MSOFT=MSOFT||new T3.MeshBasicMaterial({map:softTex(),color:'#2a1830',transparent:true,opacity:.34,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1}));
/* luces que se encienden al atardecer */
const glows=L=>quads(L,MGLOW=MGLOW||new T3.MeshBasicMaterial({map:glowTex(),color:'#ffc36b',transparent:true,opacity:0,depthWrite:false,blending:T3.AdditiveBlending}));
const panes=P=>{ MPANE=MPANE||new T3.MeshBasicMaterial({color:'#ffd27a',transparent:true,opacity:0,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}); const o=new T3.Mesh(merge(P),MPANE); o.userData.fx=1; return o; };
let nightK=0; const BULB=new T3.MeshBasicMaterial({color:'#fff3c4'});
function stepDetail(S,t,dt,dusk) {
  UNI.t.value=t%4000; UNI.west.value+=(WEST/K-UNI.west.value)*Math.min(1,dt*3); UNI.wind.value+=((S.evt&&S.evt.k==='rain'?2.6:1)-UNI.wind.value)*Math.min(1,dt);
  nightK=Math.max(clamp(dusk*1.25-.2,0,1),FX2.w.stars||0); if (MGLOW) { MGLOW.opacity=nightK*.62; MGLOW.visible=nightK>.01; } if (MPANE) { MPANE.opacity=nightK*.85; MPANE.visible=nightK>.01; } BULB.color.set('#f4ecd2').lerp(col('#ffd873'),nightK);
}
/* auto con vidrios, faros, espejos y llantas */
const carParts=(x,z,c,s=1)=>[[rb(2.3,.42,1.05,.16),c,[x,.38,z]],[rb(2.36,.1,1.08,.04),'#3a4048',[x,.2,z]],[rb(1.36,.5,.94,.16),c,[x-.08*s,.76,z]],[rb(1.2,.3,.965,.06),'#3c5566',[x-.08*s,.78,z]],[rb(1.38,.3,.8,.08),'#4a6a7e',[x-.08*s,.78,z]],[bx(.07,.34,.98),c,[x-.05*s,.78,z]],[rb(1.2,.06,.9,.03),'#ffffff',[x-.08*s,1.01,z]],
  ...[-1,1].flatMap(k=>[[rb(.05,.14,.24,.02),'#fff4c4',[x+1.15*s,.44,z+k*.34]],[rb(.05,.12,.2,.02),'#d9333f',[x-1.15*s,.44,z+k*.36]],[rb(.1,.09,.12,.03),c,[x+.5*s,.7,z+k*.58]],[bx(.18,.03,.02),'#e8edf0',[x-.12*s,.5,z+k*.53]],[bx(.012,.3,.012),'#2a2d44',[x-.4*s,.44,z+k*.527]],[bx(.012,.3,.012),'#2a2d44',[x+.42*s,.44,z+k*.527]]]),[rb(.05,.1,.4,.02),'#e8edf0',[x+1.17*s,.28,z]],[rb(.05,.09,.34,.01),'#fffdf2',[x-1.17*s,.28,z]],
  ...[-.7,.7].flatMap(a=>[-.5,.5].flatMap(b=>[[cy(.22,.22,.15,20),'#2a2d3a',[x+a,.17,z+b],[1.57,0,0]],[cy(.12,.12,.165,14),'#dfe6ea',[x+a,.17,z+b],[1.57,0,0]],[cy(.04,.04,.18,8),'#8c98a2',[x+a,.17,z+b],[1.57,0,0]]]))];
detailed(MAT,0);
/* detalles de la tienda por dentro: paneles, banderines, ventanas, reloj, repisas y alfombra */
const battens=(a,b,z)=>{ const L=[], n=Math.max(1,Math.round((a-b)/.95)); for (let i=0;i<=n;i++) L.push([bx(.07,.78,.05),'#1c7f7c',[b+(a-b)*i/n,.46,z+.035]]); L.push([bx(a-b,.09,.07),'#125f5d',[(a+b)/2,.05,z+.03]]); return L; };
const bunting=(a,b,y,z,n,k=0)=>Array.from({length:n},(_,i)=>{ const u=(i+.5)/n, x=b+(a-b)*u, s=Math.sin(((u*Math.max(1,Math.round((a-b)/4.5)))%1)*Math.PI)*.22; return [cn(.13,.27,3),RAIN[(i+k)%6],[x,y-s-.13,z],[Math.PI,0,0],[1,1,.12]]; }).concat(Array.from({length:n*2},(_,i)=>{ const f=u=>Math.sin(((u*Math.max(1,Math.round((a-b)/4.5)))%1)*Math.PI)*.22, u=i/(n*2), w=(i+.999)/(n*2), x0=b+(a-b)*u, x1=b+(a-b)*w, y0=y-f(u), y1=y-f(w); return [bx(Math.hypot(x1-x0,y1-y0)+.02,.025,.025),'#fff6e2',[(x0+x1)/2,(y0+y1)/2,z],[0,0,Math.atan2(y1-y0,x1-x0)]]; }));
const potted=(x,y,z,s=1,k=0)=>[[cy(.13*s,.1*s,.2*s,14),['#e2603a','#ffffff','#ffcf3d'][k%3],[x,y+.1*s,z]],...Array.from({length:7},(_,i)=>[sp(.12*s,8,6),i%2?'#4f9e52':'#6cc060',[x+Math.cos(i*.9)*.11*s,y+(.27+(i%3)*.07)*s,z+Math.sin(i*.9)*.11*s],[0,i,.6],[.55,1.3,.4]])];
function shopDetail(Q) {
  Q.push(...battens(9,-9,-6.98),...bunting(9,-9,3.02,-6.9,38));
  for (let i=0;i<=14;i++) Q.push([bx(.05,.78,.07),'#1c7f7c',[8.965,.46,-6.6+i*.95]]); Q.push([bx(.07,.09,13.9),'#125f5d',[8.97,.05,0]]);
  /* reloj, ventana y repisas con plantas */
  Q.push([cy(.36,.36,.07,30),'#ffcf3d',[-5.65,2.25,-6.94],[1.57,0,0]],[cy(.3,.3,.08,30),'#fffdf4',[-5.65,2.25,-6.93],[1.57,0,0]],[bx(.03,.2,.02),'#2a2d44',[-5.65,2.33,-6.88]],[bx(.03,.15,.02),'#e2503f',[-5.59,2.21,-6.88],[0,0,-1.1]],...Array.from({length:12},(_,i)=>[bx(.02,.045,.01),'#8c98a2',[-5.65+Math.sin(i*.5236)*.25,2.25+Math.cos(i*.5236)*.25,-6.885],[0,0,-i*.5236]]));
  for (const [x,k] of [[-1.35,0]]) Q.push([rb(1.5,1.15,.1,.04),'#fff6e2',[x,2.2,-6.95]],[bx(1.3,.95,.03),'#a9e0f5',[x,2.2,-6.9]],[sp(.2,12,8),'#ffffff',[x-.25,2.38,-6.89],[0,0,0],[1.5,.7,.1]],[sp(.45,14,10),'#8fd07a',[x+.25,1.78,-6.89],[0,0,0],[1.6,.42,.08]],[bx(.05,.95,.05),'#fff6e2',[x,2.2,-6.88]],[bx(1.3,.05,.05),'#fff6e2',[x,2.2,-6.88]],[rb(1.7,.07,.26,.03),'#c98552',[x,1.6,-6.86]],...potted(x-.5,1.63,-6.84,.8,0),...potted(x+.5,1.63,-6.84,.8,2));
  for (const [z,k] of [[-3.8,0],[1.2,1],[5,2]]) Q.push([rb(.26,.06,1.4,.02),'#c98552',[8.86,1.75,z]],...[-.5,.5].map(q=>[bx(.2,.16,.04),'#7b4a33',[8.88,1.65,z+q]]),...potted(8.84,1.78,z-.42,.95,k),[rb(.12,.34,.09,.02),RAIN[k],[8.86,1.95,z]],[rb(.12,.3,.09,.02),RAIN[k+2],[8.86,1.93,z+.11]],[rb(.12,.36,.09,.02),RAIN[k+1],[8.86,1.96,z+.22]],[sp(.11,12,9),RAIN[k+3],[8.86,1.89,z+.48]]);
  for (const [z,k] of [[-1.4,0],[3.1,3]]) Q.push([rb(.07,.95,.8,.03),'#fff0d6',[8.95,2.2,z]],[bx(.03,.78,.63),RAIN[k+1],[8.91,2.2,z]],[sp(.18,14,10),'#fff6e2',[8.89,2.15,z],[0,0,0],[.15,.85,1.2]],[sp(.03,6,5),'#2a1a20',[8.86,2.18,z+.08]],[sp(.03,6,5),'#2a1a20',[8.86,2.18,z-.08]]);
}
/* la vereda, el pasto de alrededor y los edificios vecinos */
const PROPS=[['hydrant',-5.2],['mail',1.1],['bin',8.75],['planter',-8.3],['planter',12.9],['bin',-13.4],['hydrant',16.6],['planter',-17],['mail',20.6]];
function streetProp(k,x,z) {
  if (k==='hydrant') return [[cy(.17,.2,.5,14),'#e2503f',[x,.27,z]],[cy(.23,.25,.08,14),'#b8382a',[x,.05,z]],[sp(.18,14,9),'#e2503f',[x,.53,z],[0,0,0],[1,.75,1]],[cy(.05,.05,.1,8),'#ffcf3d',[x,.7,z]],...[-1,1].map(q=>[cy(.08,.08,.12,10),'#ffcf3d',[x+q*.2,.38,z],[0,0,1.57]]),[cy(.09,.09,.1,10),'#ffcf3d',[x,.36,z+.2],[1.57,0,0]]];
  if (k==='mail') return [[cy(.05,.05,.6,10),'#5a5f6b',[x,.3,z]],[rb(.46,.42,.4,.05),'#3f8fd8',[x,.76,z]],[cy(.23,.23,.4,20),'#3f8fd8',[x,.95,z],[1.57,0,0]],[bx(.3,.04,.02),'#1d4f86',[x,.92,z+.21]],[rb(.26,.16,.02,.01),'#ffffff',[x,.74,z+.205]],[bx(.03,.16,.1),'#e2503f',[x+.25,1,z+.05]]];
  if (k==='bin') return [[cy(.24,.19,.62,18),'#4c8a63',[x,.33,z]],...Array.from({length:10},(_,i)=>[bx(.025,.5,.02),'#3a6e4e',[x+Math.cos(i*.628)*.222,.34,z+Math.sin(i*.628)*.222],[0,-i*.628+1.57,0]]),[cy(.27,.27,.06,18),'#2f5a40',[x,.66,z]],[sp(.2,14,8),'#2f5a40',[x,.68,z],[0,0,0],[1.1,.5,1.1]]];
  return [[rb(1.15,.42,.46,.05),'#c0704a',[x,.22,z]],[rb(1.22,.08,.53,.03),'#e2a070',[x,.42,z]],[bx(1.02,.03,.34),'#5b3a28',[x,.455,z]],...Array.from({length:9},(_,i)=>{ const a=x-.44+i*.11, b=z+(i%2?.07:-.07); return [[cn(.035,.22,5),'#5cae57',[a,.56,b]],[sp(.07,8,6),RAIN[(i*2+(x|0)+60)%6],[a,.69,b],[0,0,0],[1,.75,1]]]; }).flat()];
}
function streetDetail(O,LF) {
  for (const [k,x] of PROPS) O.push(...streetProp(k,x,9.95));
  for (const x of [-6.4,13.2]) O.push([cy(.42,.42,.02,26),'#4a4e59',[x,-.143,12.6]],[to(.4,.025),'#747a86',[x,-.135,12.6],[1.57,0,0]],...[-1,0,1].map(i=>[bx(.5,.012,.05),'#747a86',[x,-.128,12.6+i*.14]]));
  for (const x of [-12.6,0,18.4]) O.push([rb(.8,.02,.26,.01),'#3a3e49',[x,-.14,10.66]],...[0,1,2,3,4].map(i=>[bx(.06,.02,.2),'#7d838e',[x-.28+i*.14,-.13,10.66]]));
  /* pasto detrás de los setos */
  for (let i=0;i<46;i++) { const s=i%2?1:-1, x=s*(10.8+hash(i,1,8)*17), z=6-hash(i,2,8)*13; if (s>0&&x>9.9&&z<5.4&&x<30||s<0&&x<-25.4&&z<5.4) continue; if (s<0) continue; LF.push(...bushParts(x,z,.3+hash(i,3,8)*.2,i,i%3?0:'#ffd3e2')); }
}
const flowerRow=(x,y,z,i)=>[[cn(.05,.26,5),'#5cae57',[x,y+.1,z]],...[0,1,2,3,4].map(j=>[sp(.075,7,5),RAIN[i%6],[x+Math.cos(j*1.257)*.085,y+.27,z+Math.sin(j*1.257)*.085],[0,0,0],[1,.6,1]]),[sp(.055,7,5),'#fff3b0',[x,y+.3,z]]];
const nbHouse=(X,c,h,rf,k)=>{ const L=[[bx(9,h,12),c,[X,h/2,-1]],[bx(9.24,.5,12.24),'#8a7a70',[X,.25,-1]],[bx(9.7,.3,12.7),rf,[X,h+.1,-1]],[bx(9.3,.18,12.3),'#fff0d6',[X,h-.16,-1]],[rb(1.1,1,1.1,.06),'#8c98a2',[X+2.4,h+.7,-3]],[cy(.35,.35,.06,18),'#5a6470',[X+2.4,h+1.22,-3]],[rb(.8,1.6,.8,.05),'#b8674a',[X-2.8,h+.9,.5]],[rb(1,.18,1,.04),'#fff0d6',[X-2.8,h+1.7,.5]]], W=[];
  for (let i=-1;i<2;i++) { const x=X+i*2.7; L.push([rb(1.6,1.75,.12,.04),'#fff0d6',[x,3.4,5.05]],[bx(1.3,1.45,.06),'#86b9cf',[x,3.4,5.1]],[bx(.07,1.45,.08),'#fff0d6',[x,3.4,5.12]],[bx(1.3,.07,.08),'#fff0d6',[x,3.55,5.12]],[rb(1.8,.12,.34,.04),'#fff0d6',[x,2.5,5.15]],[rb(1.3,.22,.24,.04),'#a4673f',[x,2.68,5.2]],...[0,1,2,3,4].map(j=>[sp(.12,8,6),j%2?RAIN[(j+k+i+6)%6]:'#5cae57',[x-.5+j*.25,2.85,5.2]])); W.push([bx(1.26,1.4,.02),'#ffffff',[x,3.4,5.145]]);
    if (i) { L.push([rb(1.7,1.7,.12,.04),'#fff0d6',[x,1.25,5.05]],[bx(1.42,1.42,.06),'#86b9cf',[x,1.25,5.1]],[bx(.07,1.42,.08),'#fff0d6',[x,1.25,5.12]]); for (let j=0;j<6;j++) L.push([rb(.32,.07,.7,.02),j%2?'#ffffff':rf,[x-.8+j*.32,2.18,5.4],[.38,0,0]]); W.push([bx(1.38,1.38,.02),'#ffffff',[x,1.25,5.145]]); }
    else L.push([rb(1.5,2.2,.14,.04),'#fff0d6',[x,1.1,5.05]],[rb(1.16,1.95,.1,.04),rf,[x,1,5.12]],[bx(.8,.6,.03),'#86b9cf',[x,1.5,5.18]],[sp(.07),'#ffcf3d',[x+.42,.95,5.2]],[rb(1.7,.12,.7,.04),'#cfc6b4',[x,.06,5.4]]); }
  return [L,W]; };
