const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),os=require('node:os'),path=require('node:path'),cp=require('node:child_process'),esbuild=require('esbuild');
test('production bundle imports both embedded skins and clones their crowd skeletons',()=>{
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'chase-bundle-')),out=path.join(dir,'probe.cjs');
 try{
 esbuild.buildSync({stdin:{resolveDir:process.cwd(),contents:`
 import {NullEngine} from '@babylonjs/core/Engines/nullEngine.js';
 import {Scene} from '@babylonjs/core/scene.js';
 import {TransformNode} from '@babylonjs/core/Meshes/transformNode.js';
 import {loadCinemaHero,createCinemaCrowd} from './prototype-3d/cinema-character.mjs';
 import {loadRiggedHero} from './prototype-3d/rigged-character.mjs';
 import hero from './assets/characters/grab3d/hero.glb';
 import crowd from './assets/characters/grab3d/crowd.glb';
 import old from './assets/characters/quaternius/chase-runner.glb';
 (async()=>{const engine=new NullEngine(),scene=new Scene(engine);const person=n=>({root:new TransformNode(n,scene),body:new TransformNode(n+':fallback',scene),outfit:0});
 try {const next=person('next'),prev=person('previous');
 const h=await loadCinemaHero(scene,next,hero),p=await loadRiggedHero(scene,prev,old);
 if(h.skin.bones.length!==54||p.skin.bones.length!==65||h.materials.length<3)throw Error('Incomplete imported model');
 const pool=await createCinemaCrowd(scene,crowd),a=person('a'),b=person('b');pool.attach(a);pool.attach(b);
 if(a.rigged.skin===b.rigged.skin)throw Error('Shared crowd skeleton');
 console.log('BUNDLED_SKINS_OK');} finally{engine.dispose();}})().catch(e=>{console.error(e.stack);process.exitCode=1;});
 `},bundle:true,minify:true,platform:'node',format:'cjs',target:['es2020'],outfile:out,...require('../scripts/bundle-options.cjs')});
 const r=cp.spawnSync(process.execPath,[out],{encoding:'utf8',timeout:30000,maxBuffer:100000});assert.equal(r.status,0,r.stderr);assert.match(r.stdout,/BUNDLED_SKINS_OK/);
 }finally{fs.rmSync(dir,{recursive:true,force:true});}
});
