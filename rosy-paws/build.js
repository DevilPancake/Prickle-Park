const fs=require('fs'),r=f=>fs.readFileSync(f,'utf8'),js=s=>s.replace(/<\/script/gi,'<\\/script').replace(/\/\/# sourceMappingURL.*$/gm,'');
let h=r('src/index.tpl.html'); const V=String(Date.now());
for (const [k,f] of [['THREE','node_modules/three/build/three.min.js'],['PEER','node_modules/peerjs/dist/peerjs.min.js'],['SIM','src/sim.js'],['VIEW','src/view.js'],['LOOKS','src/looks.js'],['DETAIL','src/detail.js'],['APP','src/app.js'],['NET','src/net.js'],['BUILD',null]]) h=h.replace('/*'+k+'*/',()=>f?js(r(f)):V);
for (const [k,f] of [['F1','@fontsource/cherry-bomb-one/files/cherry-bomb-one-latin-400-normal.woff2'],['F2','@fontsource-variable/fredoka/files/fredoka-latin-wght-normal.woff2']]) h=h.replace('/*'+k+'*/',()=>fs.readFileSync('node_modules/'+f).toString('base64'));
fs.mkdirSync('dist',{recursive:true}); fs.writeFileSync('dist/index.html',h); fs.writeFileSync('dist/version.json',JSON.stringify({v:V})); console.log((h.length/1024|0)+' KB');
