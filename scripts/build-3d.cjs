const fs=require('node:fs'),path=require('node:path'),esbuild=require('esbuild');
const out='dist/3d';fs.mkdirSync(out,{recursive:true});
esbuild.buildSync({entryPoints:['prototype-3d/main.mjs'],bundle:true,minify:true,format:'iife',platform:'browser',target:['es2020'],outfile:out+'/game-3d.js',legalComments:'eof',...require('./bundle-options.cjs')});
for(const name of ['index.html','styles.css','startup.js'])fs.copyFileSync('prototype-3d/'+name,out+'/'+name);
const source=fs.readFileSync('prototype-3d/index.html','utf8').replace('<link rel="stylesheet" href="styles.css">',()=>'<style>'+fs.readFileSync('prototype-3d/styles.css','utf8')+'</style>').replace('<script src="startup.js"></script>',()=>'<script>'+fs.readFileSync('prototype-3d/startup.js','utf8')+'</script>').replace('<script src="game-3d.js" defer></script>',()=>'<script>'+fs.readFileSync(out+'/game-3d.js','utf8').replace(/<\/script/gi,'<\\/script')+'</script>');
fs.writeFileSync('dist/CHASE-AM-3D-Prototype.html',source.replace('href="../legacy/0.3/"','href="CHASE-AM-Play-0.3.html"').replace('href="../legacy/3d-0.5/"','href="CHASE-AM-3D-Prototype-0.5.html"').replace('href="../legacy/unity-0.6/"','href="CHASE-AM-Unity-District-0.6.html"').replace('href="../legacy/street-chase-0.7/"','href="CHASE-AM-Street-Chase-0.7.html"').replace('href="../legacy/solo-chase-0.8/"','href="CHASE-AM-Solo-Chase-0.8.html"').replace('href="../legacy/safe-chase-0.9/"','href="CHASE-AM-Safe-Chase-0.9.html"').replace('href="../legacy/safe-chase-0.9.1/"','href="CHASE-AM-Safe-Chase-0.9.1.html"'));
fs.mkdirSync('dist/legacy/0.3',{recursive:true});fs.copyFileSync('preserved/canvas-0.3.html','dist/legacy/0.3/index.html');
fs.copyFileSync('preserved/canvas-0.3.html','dist/CHASE-AM-Play-0.3.html');
fs.copyFileSync('node_modules/@babylonjs/core/license.md',out+'/BABYLON-LICENSE.md');
fs.copyFileSync('node_modules/@babylonjs/core/NOTICE.md',out+'/BABYLON-NOTICE.md');
console.log('Built local Babylon 3D bundle and standalone prototype; preserved Canvas 0.3 fallback.');

fs.mkdirSync('dist/legacy/3d-0.5',{recursive:true});fs.copyFileSync('preserved/third-person-0.5.html','dist/legacy/3d-0.5/index.html');
fs.copyFileSync('preserved/canvas-0.3.html','dist/legacy/3d-0.5/CHASE-AM-Play-0.3.html');
fs.copyFileSync('preserved/third-person-0.5.html','dist/CHASE-AM-3D-Prototype-0.5.html');

fs.mkdirSync('dist/legacy/unity-0.6',{recursive:true});fs.copyFileSync('preserved/unity-0.6.html','dist/legacy/unity-0.6/index.html');
fs.copyFileSync('preserved/unity-0.6.html','dist/CHASE-AM-Unity-District-0.6.html');
fs.copyFileSync('preserved/canvas-0.3.html','dist/legacy/unity-0.6/CHASE-AM-Play-0.3.html');
fs.copyFileSync('preserved/third-person-0.5.html','dist/legacy/unity-0.6/CHASE-AM-3D-Prototype-0.5.html');

fs.mkdirSync('dist/legacy/street-chase-0.7',{recursive:true});fs.copyFileSync('preserved/street-chase-0.7.html','dist/legacy/street-chase-0.7/index.html');
fs.copyFileSync('preserved/street-chase-0.7.html','dist/CHASE-AM-Street-Chase-0.7.html');
for(const name of ['CHASE-AM-Unity-District-0.6.html','CHASE-AM-3D-Prototype-0.5.html','CHASE-AM-Play-0.3.html'])fs.copyFileSync('dist/'+name,'dist/legacy/street-chase-0.7/'+name);

fs.mkdirSync('dist/legacy/solo-chase-0.8',{recursive:true});fs.copyFileSync('preserved/solo-chase-0.8.html','dist/legacy/solo-chase-0.8/index.html');
fs.copyFileSync('preserved/solo-chase-0.8.html','dist/CHASE-AM-Solo-Chase-0.8.html');
for(const name of ['CHASE-AM-Street-Chase-0.7.html','CHASE-AM-Unity-District-0.6.html','CHASE-AM-3D-Prototype-0.5.html','CHASE-AM-Play-0.3.html'])fs.copyFileSync('dist/'+name,'dist/legacy/solo-chase-0.8/'+name);

fs.mkdirSync('dist/legacy/safe-chase-0.9',{recursive:true});fs.copyFileSync('preserved/safe-chase-0.9.html','dist/legacy/safe-chase-0.9/index.html');
fs.copyFileSync('preserved/safe-chase-0.9.html','dist/CHASE-AM-Safe-Chase-0.9.html');
for(const name of ['CHASE-AM-Solo-Chase-0.8.html','CHASE-AM-Street-Chase-0.7.html','CHASE-AM-Unity-District-0.6.html','CHASE-AM-3D-Prototype-0.5.html','CHASE-AM-Play-0.3.html'])fs.copyFileSync('dist/'+name,'dist/legacy/safe-chase-0.9/'+name);
fs.copyFileSync('assets/characters/quaternius/License_Standard.txt',out+'/QUATERNIUS-BASE-LICENSE.txt');
fs.copyFileSync('assets/characters/quaternius/Animation-License.txt',out+'/QUATERNIUS-ANIMATION-LICENSE.txt');

fs.copyFileSync('node_modules/@babylonjs/loaders/license.md',out+'/BABYLON-LOADERS-LICENSE.md');

fs.mkdirSync('dist/legacy/safe-chase-0.9.1',{recursive:true});fs.copyFileSync('preserved/safe-chase-0.9.1.html','dist/legacy/safe-chase-0.9.1/index.html');
fs.copyFileSync('preserved/safe-chase-0.9.1.html','dist/CHASE-AM-Safe-Chase-0.9.1.html');
for(const name of ['CHASE-AM-Safe-Chase-0.9.html','CHASE-AM-Solo-Chase-0.8.html','CHASE-AM-Street-Chase-0.7.html','CHASE-AM-Unity-District-0.6.html','CHASE-AM-3D-Prototype-0.5.html','CHASE-AM-Play-0.3.html'])fs.copyFileSync('dist/'+name,'dist/legacy/safe-chase-0.9.1/'+name);

esbuild.buildSync({entryPoints:['prototype-3d/showcase.mjs'],bundle:true,minify:true,format:'iife',platform:'browser',target:['es2020'],outfile:out+'/showcase.js',legalComments:'eof',...require('./bundle-options.cjs')});
fs.copyFileSync('prototype-3d/showcase.html',out+'/showcase.html');
const show=fs.readFileSync('prototype-3d/showcase.html','utf8').replace('<script src="showcase.js" defer></script>',()=>'<script>'+fs.readFileSync(out+'/showcase.js','utf8').replace(/<\/script/gi,'<\\/script')+'</script>');
fs.writeFileSync('dist/CHASE-AM-Character-Review.html',show);
fs.copyFileSync('assets/characters/grab3d/LICENSE.txt',out+'/GRAB3D-LICENSE.txt');
