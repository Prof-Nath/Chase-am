import {Engine} from '@babylonjs/core/Engines/engine.js';import {Scene} from '@babylonjs/core/scene.js';
import {Color3,Color4} from '@babylonjs/core/Maths/math.color.js';import {Vector3} from '@babylonjs/core/Maths/math.vector.js';
import {HemisphericLight} from '@babylonjs/core/Lights/hemisphericLight.js';import {DirectionalLight} from '@babylonjs/core/Lights/directionalLight.js';
import {ArcRotateCamera} from '@babylonjs/core/Cameras/arcRotateCamera.js';import {MeshBuilder} from '@babylonjs/core/Meshes/meshBuilder.js';import {StandardMaterial} from '@babylonjs/core/Materials/standardMaterial.js';import {TransformNode} from '@babylonjs/core/Meshes/transformNode.js';import {ShadowGenerator} from '@babylonjs/core/Lights/Shadows/shadowGenerator.js';
import {loadCinemaHero} from './cinema-character.mjs';import {loadRiggedHero,animateRiggedHero} from './rigged-character.mjs';
import nextBytes from '../assets/characters/grab3d/hero.glb';import oldBytes from '../assets/characters/quaternius/chase-runner.glb';
const $=id=>document.getElementById(id);
async function start(){let engine;try{
 engine=new Engine($('stage'),true);const scene=new Scene(engine);scene.clearColor=Color4.FromHexString('#121e28ff');
 const hemi=new HemisphericLight('soft fill',new Vector3(0,1,0),scene);hemi.intensity=.85;
 const key=new DirectionalLight('key',new Vector3(-.7,-1,-.6),scene);key.intensity=2;key.diffuse=new Color3(1,.92,.84);key.position.set(3,6,4);
 const camera=new ArcRotateCamera('inspection',Math.PI/2,1.32,3.8,new Vector3(0,.98,0),scene);camera.lowerRadiusLimit=1.1;camera.upperRadiusLimit=7;camera.lowerBetaLimit=.35;camera.upperBetaLimit=1.65;camera.minZ=.03;camera.attachControl($('stage'),true);
 const ground=MeshBuilder.CreateGround('stage floor',{width:12,height:12},scene),mat=new StandardMaterial('matte stage',scene);mat.diffuseColor=Color3.FromHexString('#324354');mat.specularColor=Color3.Black();ground.material=mat;ground.receiveShadows=true;
 const shadows=new ShadowGenerator(512,key);shadows.usePoissonSampling=true;shadows.normalBias=.02;shadows.setDarkness(.3);
 const make=name=>({root:new TransformNode(name,scene),body:new TransformNode(name+':fallback',scene),outfit:0});
 const next=make('candidate'),old=make('previous');await loadCinemaHero(scene,next,nextBytes);await loadRiggedHero(scene,old,oldBytes);old.root.setEnabled(false);
 for(const p of [next,old])for(const m of p.rigged.container.meshes)shadows.addShadowCaster(m);
 $('status').textContent='Gameplay asset loaded · drag to orbit · pinch/scroll to inspect';
 $('model').onchange=()=>{next.root.setEnabled($('model').value==='candidate');old.root.setEnabled($('model').value==='previous');};
 for(const b of document.querySelectorAll('[data-view]'))b.onclick=()=>{camera.alpha={front:Math.PI/2,side:0,back:-Math.PI/2}[b.dataset.view];camera.beta=1.32;camera.radius=3.8;camera.target.set(0,.98,0);};
 $('face').onclick=()=>{camera.target.set(0,1.55,0);camera.radius=1.1;camera.alpha=Math.PI/2;};
 let travel=0,frames=0;engine.runRenderLoop(()=>{const dt=Math.min(.05,engine.getDeltaTime()/1000),speed=Number($('motion').value);if(!$('freeze').checked){travel+=speed*dt;for(const p of [next,old])animateRiggedHero(p,{x:0,z:travel,outfit:Number($('clothes').value)},dt);}scene.render();if(++frames%30===0)$('metrics').textContent=`${Math.round(engine.getFps())} FPS on this browser · candidate: 26,033 triangles · 1024px textures · Android acceptance pending`;});
 addEventListener('resize',()=>engine.resize());
}catch(e){$('status').textContent='Character inspection failed: '+e.message;engine?.dispose();}}
start();
