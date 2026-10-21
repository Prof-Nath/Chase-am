// Android serves small HTML and streamed local files, never a giant loadData string.
const fs=require('node:fs'),path=require('node:path'),esbuild=require('esbuild');
async function build(){
 const out=path.resolve('android/app/src/main/assets');
 fs.rmSync(out,{recursive:true,force:true});fs.mkdirSync(out,{recursive:true});
 const binaries=['assets/characters/grab3d/hero.glb','assets/characters/grab3d/crowd.glb','assets/audio/unity-explore.wav','assets/audio/unity-chase.wav'];
 for(const file of binaries)fs.copyFileSync(file,path.join(out,path.basename(file)));
 for(const file of ['index.html','styles.css','startup.js'])fs.copyFileSync('prototype-3d/'+file,path.join(out,file));
 const names=binaries.map(file=>path.basename(file));
 const bootstrap=`window.chaseStartup.progress('Game bundle executing; loading required local models and audio');const names=${JSON.stringify(names)}; window.chaseAssets={}; Promise.all(names.map(async name=>{const response=await fetch(name);if(!response.ok)throw new Error(name+': HTTP '+response.status);window.chaseAssets[name]=new Uint8Array(await response.arrayBuffer());window.chaseStartup.progress('Required asset loaded: '+name+' ('+window.chaseAssets[name].length+' bytes)');})).then(()=>import('./prototype-3d/main.mjs')).catch(error=>window.chaseStartup.fail('Offline assets: '+error.message));`;
 const options=require('./bundle-options.cjs');delete options.loader;
 await esbuild.build({stdin:{contents:bootstrap,resolveDir:process.cwd(),sourcefile:'android-bootstrap.mjs'},bundle:true,minify:true,format:'iife',platform:'browser',target:['es2020'],outfile:path.join(out,'game-3d.js'),legalComments:'eof',...options,plugins:[{name:'streamed-offline-binaries',setup(build){build.onLoad({filter:/\.(glb|wav)$/},args=>({contents:'export default window.chaseAssets['+JSON.stringify(path.basename(args.path))+'];',loader:'js'}));}}]});
 const crypto=require('node:crypto');
 const manifest=Object.fromEntries(fs.readdirSync(out).map(file=>[file,{bytes:fs.statSync(path.join(out,file)).size,sha256:crypto.createHash('sha256').update(fs.readFileSync(path.join(out,file))).digest('hex')}]));
 fs.writeFileSync(path.join(out,'asset-manifest.json'),JSON.stringify(manifest,null,2));
 console.log('Prepared Android streamed HTML/JS/CSS plus four local model/audio files. No external requests required.');
}
build().catch(error=>{console.error(error);process.exitCode=1;});
