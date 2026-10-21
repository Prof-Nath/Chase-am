import {animateCinemaHero} from './cinema-character.mjs';
// Real skinned Quaternius CC0 hero; simulation/collision remains in rules.mjs.
import {LoadAssetContainerAsync} from '@babylonjs/core/Loading/sceneLoader.js';
import '@babylonjs/loaders/glTF/glTFFileLoader.js';
import '@babylonjs/loaders/glTF/2.0/glTFLoader.js';
import {Quaternion,Vector3} from '@babylonjs/core/Maths/math.vector.js';
import {Color3} from '@babylonjs/core/Maths/math.color.js';
import {outfits} from './disguise.mjs';
export async function loadRiggedHero(scene,person,bytes,{skipMaterials=false}={}){
 let container;
 try{
  container=await LoadAssetContainerAsync(bytes,scene,{pluginExtension:'.glb',pluginOptions:{gltf:{animationStartMode:0,skipMaterials}}});
  if(scene.isDisposed){container.dispose();return null;}
  const skin=container.skeletons[0],clips=new Map(container.animationGroups.map(a=>[a.name,a]));
  if(!skin||skin.bones.length<60||!['Idle_Loop','Walk_Loop','Jog_Fwd_Loop','Sprint_Loop','Interact'].every(n=>clips.has(n)))throw Error('Incomplete human rig');
  container.addAllToScene();for(const a of container.animationGroups)a.stop();
  const root=container.rootNodes[0];root.parent=person.root;
  // glTF loader converts +Z source facing into Babylon +Z via its root transform.
  const rig={container,root,skin,clips,clock:0,clip:'Idle_Loop',last:null,outfit:-1,enabled:true,materials:container.materials};
  rig.shoes=container.meshes.find(m=>m.name==='Runner shoes');rig.soleScratch=null;
  rig.badge=container.meshes.find(m=>m.name==='Runner diamond');
  person.rigged=rig;animateRiggedHero(person,{x:person.root.position.x,z:person.root.position.z,outfit:person.outfit},1);rig.last=null;person.body.setEnabled(false);person.badge?.setEnabled(false);
  person.root.metadata={...person.root.metadata,art:'cc0-skinned-human-preview',finalCharacterAsset:false};
  return rig;
 }catch(error){container?.dispose();if(person.rigged?.container===container&&container){person.rigged=undefined;person.body.setEnabled(true);person.badge?.setEnabled(person.outfit===0);}throw error;}
}
export function selectRiggedHero(person,enabled=true){if(!person.rigged)return;person.rigged.enabled=enabled;person.cinemaMarker?.setEnabled(enabled&&person.outfit===0);person.rigged.root.setEnabled(enabled);person.body.setEnabled(!enabled);person.badge?.setEnabled(!enabled&&person.outfit===0);person.rigged.last=null;}
export function resetRiggedHero(person){const r=person.rigged;if(!r)return;r.clock=0;r.phase=0;r.groundClock=0;r.last=null;r.outfit=-1;}
export function animateRiggedHero(person,data,dt){const r=person.rigged;if(!r?.enabled)return;if(r.kind==='cinema'){animateCinemaHero(person,data,dt);return;}
 const delta=r.last?Math.hypot(data.x-r.last.x,data.z-r.last.z):0,speed=dt>0&&delta<2?delta/dt:0;
 if(r.outfit!==(data.outfit||0)){const palette=outfits[data.outfit||0]||outfits[0];for(const role of ['shirt','pants','trim']){const m=r.materials.find(m=>m.name===role);if(m?.albedoColor)m.albedoColor=Color3.FromHexString(palette[role]);}r.badge?.setEnabled((data.outfit||0)===0);r.outfit=data.outfit||0;}
 if(dt>0){const clip=data.changing?'Interact':speed<.1?'Idle_Loop':speed<2.2?'Walk_Loop':speed>6.8?'Sprint_Loop':'Jog_Fwd_Loop';
  if(clip!==r.clip){r.clip=clip;r.clock=0;}
  const g=r.clips.get(clip),rate=clip==='Sprint_Loop'?speed/8.2:clip==='Jog_Fwd_Loop'?speed/4.8:clip==='Walk_Loop'?speed/1.4:1;
  r.clock+=dt*Math.max(.2,Math.min(1.8,rate));const fps=g.targetedAnimations[0].animation.framePerSecond,duration=(g.to-g.from)/fps,frame=g.from+(r.clock%Math.max(.01,duration))*fps,blend=1-Math.exp(-16*dt);
  for(const {target,animation} of g.targetedAnimations){const value=animation.evaluate(frame);
   if(animation.targetProperty==='rotationQuaternion')Quaternion.SlerpToRef(target.rotationQuaternion,value,blend,target.rotationQuaternion);
   else if(animation.targetProperty==='position')Vector3.LerpToRef(target.position,value,blend,target.position);
  }
  // Correct transition-only shoe penetration using the small sole mesh, rather
  // than skinning the entire human on CPU. This does not lock feet or solve IK.
  if(r.shoes){r.skin.prepare(true);r.soleScratch=r.shoes.getPositionData(true,false);let floor=Infinity;for(let i=1;i<r.soleScratch.length;i+=3)floor=Math.min(floor,r.soleScratch[i]);r.root.position.y=Math.max(0,Math.min(.12,.025-floor));}
 }
 r.last={x:data.x,z:data.z};
}
