// Original procedural interim characters, not final sculpted/skinned art.
import {MeshBuilder} from '@babylonjs/core/Meshes/meshBuilder.js';
import {Mesh} from '@babylonjs/core/Meshes/mesh.js';
import {TransformNode} from '@babylonjs/core/Meshes/transformNode.js';
import {Color3} from '@babylonjs/core/Maths/math.color.js';
import {Vector3} from '@babylonjs/core/Maths/math.vector.js';
import {animateRiggedHero,resetRiggedHero} from './rigged-character.mjs';
import {outfits} from './disguise.mjs';
import {teamIdentity} from './team-rules.mjs';
export const characterPalettes=[
 {shirt:teamIdentity.runner.color,trim:'#e2c19a',pants:'#303d4a',skin:'#83553d',hair:'#252421',style:0},
 {shirt:teamIdentity.chaser.color,trim:'#e7c693',pants:'#293c46',skin:'#a16b48',hair:'#292521',style:1},
 {shirt:'#997492',trim:'#ead4ae',pants:'#4d4658',skin:'#6c4634',hair:'#242321',style:2},
 {shirt:'#d1ad61',trim:'#486b68',pants:'#4a554c',skin:'#ae7850',hair:'#282421',style:1},
 {shirt:'#618b78',trim:'#e6bc7b',pants:'#354a54',skin:'#8e5c40',hair:'#242421',style:0},
 {shirt:'#b17b61',trim:'#eadbc0',pants:'#3c4f51',skin:'#704d39',hair:'#292421',style:2},
];
export function createCharacter(scene,material,name,palette=characterPalettes[0],{detail='hero',changeable=false,team='civilian'}={}){
 const root=new TransformNode(name,scene),body=new TransformNode(name+':body-offset',scene);body.parent=root;
 const parts={},joints=[],clothing=changeable?Object.fromEntries(['shirt','trim','pants'].map(role=>[role,material(palette[role]).clone(name+':outfit-'+role)])):null;let active;
 const attach=(m,color)=>{const role=clothing&&['shirt','trim','pants'].find(r=>palette[r]===color);m.material=role?clothing[role]:material(color);if(color===palette.skin){m.material.specularColor=new Color3(.09,.065,.05);m.material.specularPower=32;}m.parent=active.node;active.meshes.push(m);return m;};
 const sphere=(label,x,y,z,sx,sy,sz,color,segments=10)=>{const m=MeshBuilder.CreateSphere(name+':'+label,{diameter:1,segments:Math.min(segments,detail==='crowd'?6:12)},scene);m.position.set(x,y,z);m.scaling.set(sx,sy,sz);return attach(m,color);};
 const cylinder=(label,x,y,z,h,top,bottom,color)=>{const m=MeshBuilder.CreateCylinder(name+':'+label,{height:h,diameterTop:top,diameterBottom:bottom,tessellation:10},scene);m.position.set(x,y,z);return attach(m,color);};
 const limb=(label,length,top,mid,bottom,color)=>{const shape=[[0,0],[top/2,0],[mid/2,-length*.30],[bottom/2,-length*.92],[bottom*.28,-length],[0,-length]].map(([x,y])=>new Vector3(x,y,0));return attach(MeshBuilder.CreateLathe(name+':'+label,{shape,tessellation:detail==='crowd'?6:12},scene),color);};
 const box=(label,x,y,z,w,h,d,color)=>{const m=MeshBuilder.CreateBox(name+':'+label,{width:w,height:h,depth:d},scene);m.position.set(x,y,z);return attach(m,color);};
 // Build each rigid group at the origin, merge its same-material pieces, then
 // position the hinge. This preserves local joint geometry and limits draw calls.
 function joint(key,parent,position,build){const node=new TransformNode(name+':'+key,scene);active={node,meshes:[]};build();const groups=new Map();
  for(const m of active.meshes){const id=m.material.uniqueId;if(!groups.has(id))groups.set(id,[]);groups.get(id).push(m);}
  for(const list of groups.values())if(list.length>1){const merged=Mesh.MergeMeshes(list,true,true,undefined,false,false);merged.parent=node;merged.name=name+':'+key+':surface';}
  node.parent=parent;node.position.set(...position);parts[key]=node;joints.push(node);return node;
 }
 const hips=joint('hips',body,[0,.89,0],()=>{sphere('trouser-seat',0,0,0,.31,.24,.23,palette.pants);cylinder('waistband',0,.10,0,.045,.32,.32,palette.trim);});
 const chest=joint('chest',hips,[0,.10,0],()=>{
  const profile=[[0,.04],[.14,0],[.155,.10],[.19,.25],[.22,.37],[.19,.43],[.085,.48],[0,.48]].map(([x,y])=>new Vector3(x,y,0));
  const torso=MeshBuilder.CreateLathe(name+':tailored-shirt',{shape:profile,tessellation:14},scene);torso.scaling.z=.66;attach(torso,palette.shirt);
  cylinder('neck',0,.50,0,.10,.105,.12,palette.skin);cylinder('collar',0,.455,0,.035,.18,.19,palette.trim);
  box('shirt-placket',0,.29,.127,.025,.27,.015,palette.trim);box('chest-pocket',-.105,.31,.135,.075,.085,.02,palette.trim);
  if(palette.style===2)for(const y of [.13,.20,.27])box('woven-band',0,y,.129,.30,.018,.016,palette.trim);
 });
 joint('head',chest,[0,.55,0],()=>{
  sphere('head',0,.10,0,.245,.285,.235,palette.skin,12);
  sphere('jaw',0,.014,.025,.185,.13,.18,palette.skin,8);
  sphere('hair-cap',0,.205,-.012,.248,.145,.24,palette.hair,10);
  if(palette.style===2){for(const x of [-.08,-.04,0,.04,.08])sphere('braided-hair',x,.257,-.025,.039,.075,.19,palette.hair,6);sphere('hair-bun',0,.26,-.12,.12,.12,.12,palette.hair,8);}
  else if(palette.style===1)sphere('hair-top',0,.254,-.02,.21,.08,.20,palette.hair,8);
  for(const side of [-1,1]){sphere('ear',side*.124,.09,0,.035,.065,.042,palette.skin,6);
   sphere('eye',side*.052,.123,.106,.039,.018,.014,'#e6ddd0',6);sphere('iris',side*.052,.122,.116,.014,.017,.008,'#332a25',6);
   if(detail==='hero'){sphere('cheek',side*.077,.065,.094,.074,.060,.043,palette.skin,6);sphere('eyelid',side*.052,.139,.104,.045,.018,.021,palette.skin,6);}
   const brow=box('brow',side*.052,.15,.109,.052,.012,.016,palette.hair);brow.rotation.z=side*.08;}
  if(detail==='hero')sphere('nose-bridge',0,.112,.106,.027,.065,.037,palette.skin,6);sphere('nose',0,.081,.124,.040,.040,.049,palette.skin,6);sphere('upper-lip',0,.030,.115,.056,.012,.016,'#563b32',6);if(detail==='hero')sphere('lower-lip',0,.021,.114,.047,.010,.015,palette.skin,6);
 });
 for(const [side,sign] of [['left',-1],['right',1]]){
  const leg=joint(side+'Leg',hips,[sign*.10,-.035,0],()=>{limb('tailored-thigh',.39,.16,.175,.128,palette.pants);});
  const knee=joint(side+'Knee',leg,[0,-.39,0],()=>{limb('calf-trouser',.37,.128,.14,.09,palette.pants);});
  joint(side+'Foot',knee,[0,-.38,0],()=>{sphere('trainer',0,.018,.052,.15,.13,.27,'#ddd0b7',8);box('sole',0,-.03,.052,.15,.035,.25,'#4a4b43');box('shoe-panel',0,.06,.10,.08,.012,.09,palette.trim);if(detail==='hero')for(const z of [.07,.10,.13])box('trainer-lace',0,.071,z,.073,.008,.008,'#4a4b43');});
  const arm=joint(side+'Arm',chest,[sign*.235,.37,0],()=>{sphere('shoulder',0,-.04,0,.17,.19,.18,palette.shirt,8);cylinder('sleeve',0,-.115,0,.20,.15,.13,palette.shirt);cylinder('upper-arm',0,-.22,0,.14,.115,.10,palette.skin);});
  joint(side+'Elbow',arm,[0,-.29,0],()=>{cylinder('forearm',0,-.115,0,.23,.10,.075,palette.skin);sphere('palm',0,-.25,.008,.073,.095,.057,palette.skin,8);const thumb=sphere('thumb',-sign*.038,-.26,.019,.024,.060,.025,palette.skin,6);thumb.rotation.z=sign*.5;if(detail==='hero')for(const x of [-.025,-.008,.009,.026])box('finger',x,-.316,.009,.013,.056-Math.abs(x)*.35,.025,palette.skin);});
 }
 const shadow=MeshBuilder.CreateDisc(name+':shadow',{radius:.38,tessellation:16},scene);shadow.parent=root;shadow.rotation.x=Math.PI/2;shadow.position.y=.025;shadow.material=material('#25392b');shadow.visibility=.18;shadow.material.backFaceCulling=false;
 let badge=null;
 if(team!=='civilian'){badge=new TransformNode(name+':team-symbol',scene);badge.parent=chest;
  if(teamIdentity[team]?.pattern==='diamond'){const mark=MeshBuilder.CreateDisc(name+':runner-diamond',{radius:.09,tessellation:4},scene);mark.parent=badge;mark.position.set(0,.29,-.15);mark.rotation.y=Math.PI;mark.material=material('#e2c19a');}
  else for(const x of [-.06,.06]){const mark=MeshBuilder.CreateBox(name+':chaser-stripe',{width:.034,height:.13,depth:.012},scene);mark.parent=badge;mark.position.set(x,.29,-.15);mark.material=material('#e2c19a');}}

 root.metadata={art:'procedural-interim-human',heightMetres:1.8,finalCharacterAsset:false};
 return {root,body,parts,joints,clothing,badge,team,outfit:0,motion:0,clock:0,previous:null};
}
export function setOutfit(person,index=0){if(!person.clothing||person.outfit===index)return;const palette=outfits[index%outfits.length]||outfits[0];for(const role of ['shirt','trim','pants'])person.clothing[role].diffuseColor=Color3.FromHexString(palette[role]);person.outfit=index;if(person.badge)person.badge.setEnabled(index===0);}
export function resetCharacter(person,data){resetRiggedHero(person);person.previous=null;person.motion=0;person.clock=0;person.body.position.y=0;for(const node of person.joints)node.rotation.set(0,0,0);person.root.position.set(data.x,0,data.z);person.root.rotation.y=data.heading||0;setOutfit(person,data.outfit||0);}
export function animateCharacter(person,data,dt=.016){
 const team=person.root.metadata?.team;
 if(team&&team!==person.team&&person.badge){
  const marks=person.badge.getChildMeshes(),mat=marks[0]?.material;for(const m of marks)m.dispose();
  if(team==='chaser')for(const x of [-.06,.06]){const m=MeshBuilder.CreateBox('role-stripe',{width:.034,height:.13,depth:.012},person.root.getScene());m.parent=person.badge;m.position.set(x,.29,-.15);m.material=mat;}
  else{const m=MeshBuilder.CreateDisc('role-diamond',{radius:.09,tessellation:4},person.root.getScene());m.parent=person.badge;m.position.set(0,.29,-.15);m.rotation.y=Math.PI;m.material=mat;}
  person.team=team;
 }

 setOutfit(person,data.outfit||0);
 animateRiggedHero(person,data,dt);
 person.root.position.set(data.x,0,data.z);
 if(dt<=0){person.previous={x:data.x,z:data.z};return;}
 const delta=person.previous?Math.hypot(data.x-person.previous.x,data.z-person.previous.z):0;
 const speed=dt>0?delta/dt:0,moving=person.previous?speed>.05&&delta<2:!!data.walk;
 const blend=dt>0?1-Math.exp(-12*dt):0;person.motion+=(Number(moving)-person.motion)*blend;
 const running=speed>3,sprinting=speed>6.8,phase=data.walk||0,swing=Math.sin(phase)*(sprinting?.88:running?.64:.30)*person.motion;
 person.root.position.set(data.x,0,data.z);let difference=(data.heading||0)-person.root.rotation.y;
 difference=Math.atan2(Math.sin(difference),Math.cos(difference));person.root.rotation.y+=difference*(dt>0?1-Math.exp(-15*dt):0);
 const p=person.parts;p.leftLeg.rotation.x=swing;p.rightLeg.rotation.x=-swing;
 for(const [side,offset] of [['left',0],['right',Math.PI]]){p[side+'Knee'].rotation.x=(.12+Math.max(0,Math.sin(phase+offset))*(sprinting?1.15:running?.78:.38))*person.motion;
  p[side+'Elbow'].rotation.x=-.16-person.motion*(sprinting?1.12:running?.78:.24);}
 p.leftArm.rotation.x=-swing*(running?1:.75);p.rightArm.rotation.x=swing*(running?1:.75);
 p.leftFoot.rotation.x=Math.max(0,Math.sin(phase))*.24*person.motion;p.rightFoot.rotation.x=Math.max(0,-Math.sin(phase))*.24*person.motion;
 p.chest.rotation.x=person.motion*(sprinting?.23:running?.11:.025);p.chest.rotation.y=-Math.sin(phase)*.04*person.motion;
 person.body.position.y=Math.abs(Math.sin(phase))*person.motion*(sprinting?.060:running?.038:.012);
 person.clock+=dt;
 if(person.motion<.1)person.body.position.y=Math.sin(person.clock*1.8)*.004;
 if(data.gesture==='trade'&&person.motion<.1){p.rightArm.rotation.x=-.45-Math.sin(person.clock*1.4)*.12;p.rightElbow.rotation.x=-.6;}
 if(data.changing){p.leftArm.rotation.x=-.65;p.rightArm.rotation.x=-.65;p.leftElbow.rotation.x=-1.2;p.rightElbow.rotation.x=-1.2;}
 person.previous={x:data.x,z:data.z};
}
