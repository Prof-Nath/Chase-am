// Clothed CC0 candidate. Uses only its own native skeleton and animation targets.
import {LoadAssetContainerAsync} from '@babylonjs/core/Loading/sceneLoader.js';
import '@babylonjs/loaders/glTF/glTFFileLoader.js';
import '@babylonjs/loaders/glTF/2.0/glTFLoader.js';
import {Quaternion,Vector3} from '@babylonjs/core/Maths/math.vector.js';
import {Color3} from '@babylonjs/core/Maths/math.color.js';
import {TransformNode} from '@babylonjs/core/Meshes/transformNode.js';
import {MeshBuilder} from '@babylonjs/core/Meshes/meshBuilder.js';
import {StandardMaterial} from '@babylonjs/core/Materials/standardMaterial.js';
import {outfits} from './disguise.mjs';
function markers(scene,person){
 if(!person.root.metadata?.team)return;if(person.markerTeam===person.root.metadata.team)return;person.cinemaMarker?.dispose(false,true);person.markerTeam=person.root.metadata.team;
 const root=new TransformNode(person.root.name+':cloth-symbol',scene);root.parent=person.root;root.position.set(0,1.32,-.205);
 const team=person.root.metadata.team,mat=new StandardMaterial(person.root.name+':symbol',scene);mat.diffuseColor=Color3.FromHexString(team==='chaser'?'#ffb39b':'#fff0a6');mat.emissiveColor=mat.diffuseColor.scale(.2);
 if(team==='chaser')for(const x of [-.055,.055]){const m=MeshBuilder.CreateBox('chaser-stripe',{width:.033,height:.14,depth:.01},scene);m.parent=root;m.position.x=x;m.material=mat;}
 else{const m=MeshBuilder.CreateBox('runner-diamond',{width:.10,height:.10,depth:.01},scene);m.parent=root;m.rotation.z=Math.PI/4;m.material=mat;}
 person.cinemaMarker=root;
}
function attach(scene,person,container,{crowd=false}={}){
 const clips=new Map(container.animationGroups.map(a=>[a.name.toLowerCase().includes('walk')?'walk':'run',a]));
 if(!container.skeletons.length||!clips.has('walk')||!clips.has('run'))throw Error('Clothed model is missing native skeleton/locomotion');
 for(const a of container.animationGroups)a.stop();const root=container.rootNodes[0];root.parent=person.root;
 const materials=container.materials||[...new Set(container.meshes.map(m=>m.material).filter(Boolean))];
 const r={kind:'cinema',container,root,skin:container.skeletons[0],clips,clock:0,clip:'idle',last:null,outfit:-1,enabled:true,materials,phase:0,crowd};
 for(const m of materials){if(m.metallic!==undefined)m.metallic=0;if(m.roughness!==undefined)m.roughness=.85;}
 r.shoes=container.meshes.find(m=>m.name.endsWith('Clothed shoes'));
 person.rigged=r;markers(scene,person);person.body.setEnabled(false);person.badge?.setEnabled(false);
 person.root.metadata={...person.root.metadata,art:'grab3d-clothed-candidate',finalCharacterAsset:false};
 animateCinemaHero(person,{x:person.root.position.x,z:person.root.position.z,outfit:person.outfit},.016);r.last=null;return r;
}
export async function loadCinemaHero(scene,person,bytes,{skipMaterials=false}={}){
 let container;try{container=await LoadAssetContainerAsync(bytes,scene,{pluginExtension:'.glb',pluginOptions:{gltf:{animationStartMode:0,skipMaterials}}});if(scene.isDisposed){container.dispose();return null;}container.addAllToScene();return attach(scene,person,container);}catch(error){container?.dispose();person.body.setEnabled(true);person.badge?.setEnabled(person.outfit===0);person.cinemaMarker?.setEnabled(false);person.rigged=undefined;throw error;}
}
export async function createCinemaCrowd(scene,bytes,{skipMaterials=false}={}){
 const source=await LoadAssetContainerAsync(bytes,scene,{pluginExtension:'.glb',pluginOptions:{gltf:{animationStartMode:0,skipMaterials}}});
 return {source,attach(person){if(person.rigged)return person.rigged;
 const entries=source.instantiateModelsToScene(name=>person.root.name+'/'+name,true,{doNotInstantiate:true}),root=entries.rootNodes[0];
 return attach(scene,person,{...entries,meshes:root.getChildMeshes(),transformNodes:root.getDescendants().filter(n=>n.computeWorldMatrix)},{crowd:true});}};
}
export function animateCinemaHero(person,data,dt){
 const r=person.rigged;if(!r?.enabled||dt<=0)return;
 const distance=r.last?Math.hypot(data.x-r.last.x,data.z-r.last.z):0,speed=distance<2?distance/dt:0;
 const type=speed<.12?'idle':speed<2.2?'walk':speed>6.8?'sprint':'jog',g=r.clips.get(type==='walk'||type==='idle'?'walk':'run');
 const fps=g.targetedAnimations[0].animation.framePerSecond,duration=(g.to-g.from)/fps;
 // Keep phase through gait transitions and adjust cadence using actual displacement.
 if(type!=='idle')r.phase=(r.phase+dt*Math.min(1.7,Math.max(.4,speed/(type==='walk'?1.4:5.2)))/duration)%1;
 const frame=g.from+(type==='idle'?.12:r.phase)*(g.to-g.from),blend=1-Math.exp(-12*dt);
 for(const {target,animation} of g.targetedAnimations){let value=animation.evaluate(frame);
 if(target.name.endsWith('Hips')&&animation.targetProperty==='position'){value=value.clone();value.x=-.2667279;value.z=-3.968863;}
 if(animation.targetProperty==='rotationQuaternion')Quaternion.SlerpToRef(target.rotationQuaternion,value,blend,target.rotationQuaternion);
 else if(animation.targetProperty==='position')Vector3.LerpToRef(target.position,value,blend,target.position);
 else if(animation.targetProperty==='scaling')Vector3.LerpToRef(target.scaling,value,blend,target.scaling);
 }
 markers(person.root.getScene(),person);if(r.outfit!==(data.outfit||0)||r.team!==person.root.metadata?.team){r.team=person.root.metadata?.team;const chaser=person.root.metadata?.team==='chaser',colors=chaser?{shirt:'#c76d53'}:outfits[data.outfit||0]||outfits[0];for(const m of r.materials)if(m.albedoColor&&m.name.endsWith('shirt'))m.albedoColor=Color3.FromHexString((data.outfit||0)===0&&!chaser?'#ffffff':colors.shirt);r.outfit=data.outfit||0;}
 // CPU skinning is limited to compact shoe geometry; crowd samples at 10 Hz.
 r.groundClock=(r.groundClock||0)+dt;
 if(r.shoes&&(!r.crowd||r.groundClock>=.1)){r.groundClock=0;for(const n of r.container.transformNodes||[])n.computeWorldMatrix(true);r.skin.prepare(true);const points=r.shoes.getPositionData(true,false),world=r.shoes.computeWorldMatrix(true);let floor=Infinity;const v=new Vector3();for(let i=0;i<points.length;i+=3){Vector3.TransformCoordinatesFromFloatsToRef(points[i],points[i+1],points[i+2],world,v);floor=Math.min(floor,v.y-person.root.position.y-r.root.position.y);}r.root.position.y=Math.max(-.04,Math.min(.18,.02-floor));}
 person.cinemaMarker?.setEnabled((data.outfit||0)===0);r.clip=type;r.clock+=dt;r.last={x:data.x,z:data.z};
}
