const fs=require('fs'),r=f=>fs.readFileSync(f,'utf8');
const js=s=>s.replace(/<\/script/gi,'<\\/script').replace(/\/\/# sourceMappingURL.*$/gm,'');
let h=r('src/index.tpl.html');
for(const [k,f] of [['THREE','node_modules/three/build/three.min.js'],['PEER','node_modules/peerjs/dist/peerjs.min.js'],['SIM','src/sim.js'],['VIEW','src/view.js'],['APP','src/app.js']]) h=h.replace('/*'+k+'*/',()=>js((k==='VIEW'?'\n/*LOOKS*/\n':'')+r(f)+(k==='VIEW'?'\n'+r('src/props.js')+'\n'+r('src/detail.js')+'\n'+r('src/fx.js'):'')));/*PROPS*/
h=h.replace('/*LOOKS*/',()=>js(r('src/deco.js')+'\n'+r('src/fun.js')+'\n'+r('src/looks.js')));const V=String(Date.now());h=h.replace("'/*BUILD*/'","'"+V+"'");fs.mkdirSync('dist',{recursive:true});fs.writeFileSync('dist/version.json',JSON.stringify({v:V}));fs.mkdirSync('dist',{recursive:true});fs.writeFileSync("dist/index.html",h);console.log((h.length/1024|0)+'KB');

fs.copyFileSync('voice.bin','dist/voice.bin');
