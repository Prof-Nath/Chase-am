import {highway,highwayPoint,highwayExits} from './highway.mjs';
import {createKekeModel} from './keke-model.mjs';
import {Engine} from '@babylonjs/core/Engines/engine.js';
import {Scene} from '@babylonjs/core/scene.js';
import {Vector3} from '@babylonjs/core/Maths/math.vector.js';
import {Color3,Color4} from '@babylonjs/core/Maths/math.color.js';
import {DirectionalLight} from '@babylonjs/core/Lights/directionalLight.js';
import {HemisphericLight} from '@babylonjs/core/Lights/hemisphericLight.js';
import {FreeCamera} from '@babylonjs/core/Cameras/freeCamera.js';
import {MeshBuilder} from '@babylonjs/core/Meshes/meshBuilder.js';
import {StandardMaterial} from '@babylonjs/core/Materials/standardMaterial.js';
import {DynamicTexture} from '@babylonjs/core/Materials/Textures/dynamicTexture.js';
import {TransformNode} from '@babylonjs/core/Meshes/transformNode.js';
import {Ray} from '@babylonjs/core/Culling/ray.js';
import {Mesh} from '@babylonjs/core/Meshes/mesh.js';
import {buildings,interiors,interiorWalls,shop,stalls,props,keke,kekes,hideZones,boxes,bounds,roads,compounds,compoundWalls,compoundGateParts,poles,changingPoints} from './world-data.mjs';
import {cameraEnergy} from './feedback.mjs';
import {safeZones} from './safe-zones.mjs';
import {createCharacter,animateCharacter,resetCharacter,characterPalettes} from './character.mjs';
import {loadCinemaHero,createCinemaCrowd} from './cinema-character.mjs';
import {ShadowGenerator} from '@babylonjs/core/Lights/Shadows/shadowGenerator.js';
import {loadRiggedHero,selectRiggedHero} from './rigged-character.mjs';
export {Engine,Vector3};
export function createWorld(engine,{labels=true}={}){
 const scene=new Scene(engine);scene.clearColor=Color4.FromHexString('#b5d1ddff');scene.fogMode=Scene.FOGMODE_LINEAR;scene.fogStart=100;scene.fogEnd=190;scene.fogColor=Color3.FromHexString('#b5d1dd');
 const light=new HemisphericLight('daylight',new Vector3(.3,1,-.2),scene);light.intensity=.72;const sun=new DirectionalLight('late-afternoon-sun',new Vector3(-.7,-1,.4),scene);sun.intensity=.38;sun.diffuse=new Color3(1,.90,.75);light.groundColor=Color3.FromHexString('#987f65');
 const characterLight=new DirectionalLight('character-key',new Vector3(-.5,-1,-.5),scene);characterLight.intensity=1.3;characterLight.diffuse=new Color3(1,.94,.86);characterLight.includedOnlyMeshes=[];characterLight.setEnabled(false);
 const lightCharacter=rig=>{characterLight.setEnabled(true);characterLight.includedOnlyMeshes.push(...rig.container.meshes);};
 const shadows=new ShadowGenerator(512,sun);shadows.usePoissonSampling=true;shadows.bias=.001;shadows.normalBias=.02;shadows.setDarkness(.35);shadows.getShadowMap().refreshRate=2;shadows.getShadowMap().renderList=[];
 const materials=new Map();function material(color){if(materials.has(color))return materials.get(color);const m=new StandardMaterial(color,scene);m.diffuseColor=Color3.FromHexString(color);m.specularColor=Color3.Black();materials.set(color,m);return m;}
 const statics=[];
 function box(name,x,y,z,w,h,d,color,{solid=false,parent=null}={}){const m=MeshBuilder.CreateBox(name,{width:w,height:h,depth:d},scene);m.position.set(x,y,z);m.material=material(color);m.parent=parent;m.metadata={cameraBlocker:solid};if(!parent)statics.push(m);m.receiveShadows=true;return m;}
 function cylinder(name,x,y,z,height,diameter,color,tessellation=8,parent=null){const m=MeshBuilder.CreateCylinder(name,{height,diameter,tessellation},scene);m.position.set(x,y,z);m.material=material(color);m.parent=parent;if(!parent)statics.push(m);return m;}
 function sign(text,x,y,z,w=5,rotation=0){if(!labels)return;const plane=MeshBuilder.CreatePlane('sign:'+text,{width:w,height:w*.23},scene);plane.position.set(x,y,z);plane.rotation.y=rotation;const t=new DynamicTexture('text:'+text,{width:512,height:128},scene,false);t.drawText(text,null,82,'bold 38px sans-serif','#fff0c9','#245d58',true);const mat=new StandardMaterial('signMaterial',scene);mat.diffuseTexture=t;mat.emissiveColor=new Color3(.5,.5,.5);mat.specularColor=Color3.Black();plane.material=mat;statics.push(plane);return plane;}
 box('earth',0,-.18,0,bounds.x*2+12,.3,bounds.z*2+12,'#b8a17b');
 for(const r of roads){if(r.highway)continue;box(r.id,r.x,-.005,r.z,r.w,.04,r.d,'#596364');
  if(r.d>r.w){for(const side of [-1,1])box('road-verge',r.x+side*(r.w/2+.6),.018,r.z,1.1,.07,r.d,'#c6b18a');
   for(let z=r.z-r.d/2+2;z<r.z+r.d/2;z+=12)box('lane-mark',r.x,.022,z,.12,.012,1.7,'#d8cdb2');}
  else for(let x=r.x-r.w/2+2;x<r.x+r.w/2;x+=12)box('lane-mark',x,.022,r.z,1.7,.012,.12,'#d8cdb2');}
 for(const x of [-4.2,4.2])box('drain-channel',x,.035,0,.22,.045,88,'#746f5f');
 for(const z of [-13,0,8,17,30])for(const x of [-4.2,4.2])box('drain-crossing',x,.075,z,.85,.10,1.25,'#c8bb9e');
 for(const b of buildings){box(b.id,b.x,b.h/2,b.z,b.w,b.h,b.d,b.color,{solid:true});box('plaster-base',b.x,.20,b.z,b.w+.04,.4,b.d+.04,'#8d8b77');
  const rise=b.kiosk?.22:.85,half=b.w/2+.35,panel=Math.hypot(half,rise);
  for(const side of [-1,1]){const roof=box('pitched-roof',b.x+side*half/2,b.h+rise/2,b.z,panel,.13,b.d+.65,b.kiosk?'#798378':'#6d7774');roof.rotation.z=-side*Math.atan2(rise,half);}
  for(let z=b.z-b.d/2;z<=b.z+b.d/2;z+=1.2)box('roof-ridge',b.x,b.h+rise+.05,z,.12,.10,1.16,'#8a8c7e');
  for(let x=b.x-b.w/2+1.4;x<b.x+b.w/2;x+=3){box('window',x,2,b.z+b.d/2+.02,1.1,1.05,.06,'#365b63');box('window-trim',x,1.43,b.z+b.d/2+.08,1.3,.12,.13,'#ead2a7');}
  box('door',b.x,1.05,b.z+b.d/2+.045,b.kiosk?3:1.35,2.1,.1,b.kiosk?'#485d59':'#775647');
  if(b.kiosk)for(let y=.2;y<2;y+=.18)box('kiosk-shutter',b.x,y,b.z+b.d/2+.11,2.9,.025,.025,'#8f9e90');
  for(const side of [-1,1]){box('window-side',b.x+side*(b.w/2+.025),2,b.z,.06,1.1,1.4,'#385961');
   for(const dx of [-.28,.28])box('window-bars',b.x+dx,2,b.z+b.d/2+.08,.035,1.05,.035,'#c5c9b0');}
  sign(b.label,b.x,b.h-.55,b.z+b.d/2+.13,Math.min(9,b.w*.8),Math.PI);
 }
 for(const b of interiors){
  box('interior-floor:'+b.id,b.x,.03,b.z,b.w,.08,b.d,'#d8ccb1');
  for(const w of interiorWalls(b))box('interior-wall:'+b.id,w.x,w.h/2,w.z,w.w,w.h,w.d,b.color,{solid:true});
  for(const side of [-1,1]){box('door-lintel',b.x,b.h-.18,b.z+side*b.d/2,2.4,.36,.35,b.color,{solid:true});sign(b.label,b.x,b.h+.3,b.z+side*b.d/2,Math.min(8,b.w),side>0?Math.PI:0);}
  // Shallow eaves, benches and crates sit inside the side-wall footprint.
  for(const side of [-1,1]){box('veranda-eave',b.x,b.h+.15,b.z+side*b.d/2,b.w+.5,.16,1.1,'#6d7774');box('interior-bench',b.x+side*(b.w/2-.7),.35,b.z,.6,.7,b.d-2,'#ac8257',{solid:true});}
 }
 sign('AYO CLOSE ←  /  MAMA TOWN →',0,3.2,42,10,Math.PI);
 sign('OUTER RING · UNITY DISTRICT',0,3,-46,10,Math.PI);
 // Shop is roofless for reliable prototype camera visibility, with a real doorway.
 box('shop-floor',shop.x,.035,shop.z,shop.w,.1,shop.d,'#d8ccb1');
 const shopWalls=boxes.slice(buildings.length,buildings.length+5);
 for(const b of shopWalls)box('shop-wall',b.x,b.h/2,b.z,b.w,b.h,b.d,'#4e8c7d',{solid:true});
 for(const x of [9,17]){box('shelf',x,.75,-5,1,1.5,4,'#ac8257',{solid:true});for(let z=-6.4;z<-3;z+=.8)box('goods',x,1.7,z,.8,.35,.45,z%2?'#d5a94c':'#be7465');}
 sign(shop.label,13,3.25,2.26,7,Math.PI);sign('FICTIONAL SHOP',13,2.55,2.27,4,Math.PI);
 box('shop-canopy',13,3.9,2.4,14.6,.2,1.5,'#e4bd61');
 for(const [i,s] of stalls.entries()){box('market-table',s.x,.65,s.z,4,1.3,2.4,'#b88957',{solid:true});box('awning',s.x,2.9,s.z,4.4,.18,2.8,i%2?'#d17054':'#e8c774');
  for(const dx of [-1.8,1.8])for(const dz of [-1,1])cylinder('stall-post',s.x+dx,1.5,s.z+dz,3,.09,'#6e6453',6);
  for(let j=0;j<5;j++)cylinder('produce',s.x-1.5+j*.7,1.45,s.z,.3,.45,j%2?'#e4bd58':'#7e9d5b',6);
 }
 sign('MAMA TOWN MARKET',14,3.7,18.5,11,Math.PI);sign('UNITY CUT',-22,2.2,-12,4,Math.PI);
 for(const p of props)if(!p.pole&&!p.tree&&!p.umbrella){if(p.drum){cylinder('water-drum',p.x,.48,p.z,.95,.65,'#517f86',10);cylinder('drum-lid',p.x,.98,p.z,.08,.68,'#385f66',10);}else box('street-obstacle',p.x,p.h/2,p.z,p.w,p.h,p.d,p.h<1?'#8c806d':'#a57d54',{solid:true});}
 for(const c of compounds){for(const w of compoundWalls(c))box('compound-wall',w.x,w.h/2,w.z,w.w,w.h,w.d,'#c1b29a',{solid:true});
  for(const g of compoundGateParts(c))box(g.name,g.x,g.h/2,g.z,g.w,g.h,g.d,g.name==='gate-pillar'?'#a48e72':'#416962',{solid:true});
  sign('COMPOUND · OPEN GATE',c.x,2,c.z+c.d/2+.08,c.w*.65,Math.PI);}
 for(const p of poles){cylinder('power-pole',p.x,3.1,p.z,6.2,.32,'#9b8c73',8);box('cross-arm',p.x,5.9,p.z,1.6,.15,.14,'#726f63');
  for(const dx of [-.6,.6])cylinder('insulator',p.x+dx,6.05,p.z,.24,.13,'#dde0cc',8);}
 for(let row=0;row<2;row++)for(let i=0;i<3;i++){const a=poles[row*4+i],b=poles[row*4+i+1];for(const dx of [-.6,.6]){
  const line=MeshBuilder.CreateTube('overhead-cable',{path:[new Vector3(a.x+dx,6.14,a.z),new Vector3(a.x+dx,5.3,(a.z+b.z)/2),new Vector3(b.x+dx,6.14,b.z)],radius:.025,tessellation:4},scene);line.material=material('#414d45');statics.push(line);}}
 box('bus-stop-paving',34,.025,13,8,.08,5,'#c4b99e');box('bus-shelter-roof',34,3.05,14,7,.16,3.8,'#6f8e7e',{solid:true});
 sign('UNITY JUNCTION · BUS STOP',34,2.5,15.45,7,Math.PI);sign('OKE ST  /  MARKET →',23,3,-29,6,Math.PI);
 sign('UNITY DISTRICT',0,3.8,-30,9,Math.PI);
 for(const [x,z] of [[-24,-26],[24,-25],[-24,24],[24,28],[-23,-13],[24,0],[-26,0]]){cylinder('tree-trunk',x,1.7,z,3.4,.45,'#7c6544');const crown=MeshBuilder.CreateIcoSphere('tree-crown',{radius:2,subdivisions:1},scene);crown.position.set(x,4,z);crown.material=material('#4d8264');statics.push(crown);}
 for(const x of [-bounds.x,bounds.x])box('boundary',x,.6,0,.25,1.2,bounds.z*2,'#a49679');for(const z of [-bounds.z,bounds.z])box('boundary',0,.6,z,bounds.x*2,1.2,.25,'#a49679');
 for(const h of hideZones){const ring=MeshBuilder.CreateDisc('hiding:'+h.label,{radius:h.r,tessellation:24},scene);ring.rotation.x=Math.PI/2;ring.position.set(h.x,.11,h.z);const m=new StandardMaterial('hide-marker',scene);m.diffuseColor=Color3.FromHexString('#79c7ab');m.alpha=.2;m.backFaceCulling=false;ring.material=m;statics.push(ring);}
 // Shared keke meshes are driven by match or practice state.
 const kekeModels=[],kekeProxies=[];
 for(const [index,vehicle] of kekes.entries()){
 const k=createKekeModel(scene,material,'keke:'+vehicle.id,index%2?'#e2aa35':'#efbd34');kekeModels.push(k);k.position.set(vehicle.x,0,vehicle.z);
 const kb=box('keke-camera-proxy',vehicle.x,vehicle.h/2,vehicle.z,vehicle.w,vehicle.h,vehicle.d,'#efbd34',{solid:true});kb.isVisible=false;kb.metadata.vehicleId=vehicle.id;kekeProxies.push(kb);
 sign(index===0?'KEKE NAPEP · TAP USE':'JUNCTION KEKE · TAP USE',vehicle.x,3.0,vehicle.z+1.6,5.5,Math.PI);
 }
 // Roadside umbrellas, suya-style grill and informal market edges use fictional identities.
 for(const [x,z] of [[5.3,16.8],[23,19.5],[-31,7]]){cylinder('umbrella-pole',x,1.35,z,2.7,.065,'#685d48',6);const umbrella=MeshBuilder.CreateCylinder('market-umbrella',{height:.5,diameterTop:.1,diameterBottom:3.5,tessellation:10},scene);umbrella.position.set(x,2.7,z);umbrella.material=material(z===7?'#b96948':'#d9b960');umbrella.metadata={cameraBlocker:true};statics.push(umbrella);}
 sign('POS · CASH IN / CASH OUT',34,1.25,.16,4,Math.PI);
 sign('MAMA BISI · HOT FOOD',-34,2.2,6.2,5,Math.PI);sign('NO DUMPING · KEEP UNITY CLEAN',-20,2.4,10.5,7,Math.PI);
 for(const point of changingPoints){const ring=MeshBuilder.CreateDisc('outfit-point:'+point.id,{radius:point.r,tessellation:16},scene);ring.rotation.x=Math.PI/2;ring.position.set(point.x,.115,point.z);ring.material=material('#dcb2e5');ring.material.alpha=.45;statics.push(ring);sign(point.label,point.x,2.65,point.z,6.5,Math.PI);}
 // Clothes hang against existing solid facades/stalls, outside the walking lane.
 for(const [cx,cz] of [[12,-15.85],[14,21.23]]){box('outfit-display-rail',cx,2.15,cz,2.1,.06,.07,'#6e6453');for(const [i,color] of ['#d1ad61','#997492','#618b78'].entries()){const x=cx+(i-1)*.62;box('hanging-shirt',x,1.74,cz,.45,.65,.055,color);box('shirt-sleeves',x,1.96,cz,.61,.22,.055,color);}}
 const player=createCharacter(scene,material,'player',characterPalettes[0],{changeable:true,team:'runner'}),chaser=createCharacter(scene,material,'chaser',characterPalettes[1],{team:'chaser'});
 const npcs=Array.from({length:6},(_,i)=>createCharacter(scene,material,'neighbour:'+i,characterPalettes[(i+2)%characterPalettes.length],{detail:'crowd'}));
 const safeVisuals=safeZones.map(z=>{const ring=MeshBuilder.CreateDisc('safe-zone:'+z.id,{radius:z.r,tessellation:24},scene);ring.rotation.x=Math.PI/2;ring.position.set(z.x,.12,z.z);const m=new StandardMaterial('safe-state:'+z.id,scene);m.diffuseColor=Color3.FromHexString('#5994b0');m.emissiveColor=new Color3(.1,.2,.25);m.alpha=.32;m.backFaceCulling=false;ring.material=m;ring.setEnabled(false);// Open-sided gateway, raised cross and bright perimeter remain recognizable from every approach.
 const rim=MeshBuilder.CreateTorus('safe-entry-boundary:'+z.id,{diameter:z.r*2,thickness:.13,tessellation:12},scene);rim.position.set(z.x,.16,z.z);rim.material=material('#91eac5');
 for(const dx of [-z.r,z.r]){box('rest-gateway-pillar',z.x+dx,2,z.z,.28,4,.28,'#318f77');box('rest-gateway-lamp',z.x+dx,4.2,z.z,.55,.5,.55,'#91eac5');}
 box('rest-gateway-top',z.x,4.5,z.z,z.r*2+.4,.35,.3,'#318f77');
 const label=sign(z.name+' · ENTER GREEN RING',z.x,5.2,z.z,9,Math.PI);if(label)label.billboardMode=Mesh.BILLBOARDMODE_Y;if(label)statics.pop();label?.setEnabled(false);const plusV=MeshBuilder.CreateBox('safe-beacon-upright',{width:.26,height:1.6,depth:.2},scene),plusH=MeshBuilder.CreateBox('safe-beacon-crossbar',{width:1.2,height:.26,depth:.2},scene);for(const part of [plusV,plusH]){part.position.set(z.x,8,z.z);part.material=material('#91eac5');}const beacon=Mesh.MergeMeshes([plusV,plusH],true,true,undefined,false,false);beacon.setEnabled(false);return {ring,rim,label,beacon,material:m,id:z.id,last:null};});
 let crowdPool=null,humanEnabled=true;
 for(const [person,team] of [[player,'runner'],[chaser,'chaser']])person.root.metadata.team=team;
 const registerHuman=person=>{if(crowdPool&&!person.rigged){crowdPool.attach(person);lightCharacter(person.rigged);person.rigged.container.meshes.forEach(m=>shadows.addShadowCaster(m));selectRiggedHero(person,humanEnabled);}};
 const runnerModels=[player];
 const chaserModels=[chaser];function setChaserCount(count=1){count=Math.max(1,Math.min(3,count));while(chaserModels.length<count)chaserModels.push(createCharacter(scene,material,'chaser:'+chaserModels.length,characterPalettes[1],{detail:'crowd',team:'chaser'}));chaserModels.forEach((c,i)=>c.root.setEnabled(i<count));}
 function configureTeam(runners=1,chasers=1){setChaserCount(chasers);while(runnerModels.length<runners)runnerModels.push(createCharacter(scene,material,'teammate:'+runnerModels.length,characterPalettes[0],{detail:'crowd',changeable:true,team:'runner'}));runnerModels.forEach((r,i)=>r.root.setEnabled(i<runners));chaserModels.forEach(r=>{r.root.metadata.team='chaser';registerHuman(r);});runnerModels.slice(1).forEach(r=>{r.root.metadata.team='runner';registerHuman(r);});}
 function updateSafety(state){for(const visual of safeVisuals){visual.ring.setEnabled(!!state.safety?.enabled);visual.rim.setEnabled(!!state.safety?.enabled);visual.beacon.setEnabled(!!state.safety?.enabled);visual.label?.setEnabled(!!state.safety?.enabled);const kind=state.safety?.zone===visual.id?'inside':state.safety?.activeIds.includes(visual.id)&&state.safety?.cooldown<=0&&state.safety?.budget>0&&state.safety?.visits<2?'active':'inactive';if(kind!==visual.last){visual.material.diffuseColor=Color3.FromHexString(kind==='inside'?'#f3dc88':kind==='active'?'#5994b0':'#6a7374');visual.ring.visibility=kind==='inactive'?.35:1;visual.rim.visibility=kind==='inactive'?.25:1;visual.label?.material.diffuseTexture.drawText(kind==='inside'?'SAFE · STAMINA RECOVERING':kind==='active'?'SAFE REST · ENTER GREEN RING':'REST CLOSED · CHECK DIRECTIONS',null,82,'bold 32px sans-serif','#fff0c9',kind==='inactive'?'#505858':'#245d58',true);visual.beacon.visibility=kind==='inactive'?.25:1;if(visual.label)visual.label.visibility=kind==='inactive'?.35:1;visual.last=kind;}}}
 const guideDots=Array.from({length:10},()=>{const dot=MeshBuilder.CreateDisc('safe-route-dot',{radius:.28,tessellation:8},scene);dot.rotation.x=Math.PI/2;dot.material=material('#91eac5');dot.setEnabled(false);return dot;});
 function updateGuidance(guide){for(let i=0;i<guideDots.length;i++){const dot=guideDots[i],point=guide.kind==='route'?guide.path[2+i*2]:null;dot.setEnabled(!!point);if(point){dot.unfreezeWorldMatrix();dot.position.set(point.x,.18,point.z);dot.computeWorldMatrix(true);}}}
 // Low-poly continuous road ribbons, not thousands of repeated terrain tiles.
 const ribbon=(name,a,b,color,y=.015)=>{const path=[[],[]];for(let i=0;i<=240;i++){for(const [n,lane] of [[0,a],[1,b]]){const p=highwayPoint(i*highway.length/240,lane);path[n].push(new Vector3(p.x,y,p.z));}}const m=MeshBuilder.CreateRibbon(name,{pathArray:path,sideOrientation:Mesh.DOUBLESIDE},scene);m.material=material(color);statics.push(m);return m;};
 ribbon('Unity expressway continuous surface',-10,10,'#49595b');
 for(const lane of [-10,-5,0,5,10])ribbon('highway lane line',lane-.07,lane+.07,lane===0?'#e7c56c':'#ddd7bd',.035);
 for(let s=0;s<highway.length;s+=28){const p=highwayPoint(s);if(Math.abs(p.x)>100&&highwayExits.some(e=>Math.abs(e.z-p.z)<9))continue;
 for(const side of [-1,1]){const q=highwayPoint(s,side*10.6),rail=box('expressway barrier',q.x,.63,q.z,.15,.65,16,'#b0b7a5');rail.rotation.y=q.heading;}}
 for(const exit of highwayExits)for(const side of [-1,1]){sign('EXIT · '+exit.name,side*106,4.7,exit.z-18,9,Math.PI);box('exit-marking',side*86,.03,exit.z,40,.025,.22,'#ead9a0');}
 for(const z of [-420,-220,210,430]){sign('UNITY EXPRESSWAY · KEEP LEFT · CITY EXITS AHEAD',109,5,z,12,Math.PI);for(const x of [76,-76]){box('roadside-warehouse',x,3,z,15,6,22,'#baab8a');box('warehouse-roof',x,6.1,z,16,.2,23,'#58736f');}}
 for(const x of [97,123])box('bridge-pier',x,3.4,280,.7,6.8,1.0,'#b6b7a3');box('pedestrian-overbridge',110,6.8,280,28,.5,3,'#b8bda7');
 const trafficModels=Array.from({length:12},(_,i)=>{const t=new TransformNode('arcade traffic '+i,scene);box('traffic-body',0,.65,0,1.6,.75,3,i%2?'#b2c6b9':'#c58562',{parent:t});box('traffic-cabin',0,1.24,-.1,1.35,.6,1.55,'#66898b',{parent:t});for(const x of [-.82,.82])for(const z of [-.9,.9]){const wheel=cylinder('traffic-wheel',x,.32,z,.2,.62,'#263633',8,t);wheel.rotation.z=Math.PI/2;}t.setEnabled(false);return t;});
 const coinModels=Array.from({length:24},()=>{const c=cylinder('highway-pickup',0,.9,0,.14,.55,'#f5cf67',10);statics.pop();c.setEnabled(false);return c;});
 function updateHighway(state){trafficModels.forEach((m,i)=>{const t=state?.traffic?.[i];m.setEnabled(!!t);if(t){m.position.set(t.x,0,t.z);m.rotation.y=t.heading;}});coinModels.forEach((m,i)=>{const c=state?.visibleCoins?.[i];m.setEnabled(!!c);if(c){m.unfreezeWorldMatrix();m.position.set(c.x,1,c.z);m.rotation.z=state.elapsed*1.8;}});}
 const camera=new FreeCamera('third-person',new Vector3(0,3.8,-21),scene);camera.minZ=.08;camera.maxZ=205;camera.fov=.95;camera.inputs.clear();camera.setTarget(new Vector3(0,1.3,-14));
 // Merge static meshes by material and camera-blocking role to reduce draw calls.
 const groups=new Map();for(const m of statics){if(!m.isVisible)continue;const id=m.material.uniqueId+':'+!!m.metadata?.cameraBlocker;if(!groups.has(id))groups.set(id,[]);groups.get(id).push(m);}
 for(const group of groups.values()){if(group.length<2)continue;const blocker=!!group[0].metadata?.cameraBlocker;const merged=Mesh.MergeMeshes(group,true,true,undefined,false,false);if(merged){merged.metadata={cameraBlocker:blocker};merged.freezeWorldMatrix();}}
 for(const m of scene.meshes)if(!m.parent&&!m.billboardMode)m.freezeWorldMatrix();
 async function loadHero(bytes,{legacy=false}={}){const caps=engine.getCaps();if(!(caps.textureFloat&&caps.maxVertexTextureImageUnits>0)&&(caps.maxVertexUniformVectors||0)<300)throw Error('This GPU needs the lightweight character');const rig=await (legacy?loadRiggedHero:loadCinemaHero)(scene,player,bytes);lightCharacter(rig);rig.container.meshes.forEach(m=>shadows.addShadowCaster(m));return rig;}
 function useHuman(enabled){humanEnabled=enabled;for(const p of [...runnerModels,...chaserModels,...npcs])selectRiggedHero(p,enabled);}
 async function loadCrowd(bytes){crowdPool=await createCinemaCrowd(scene,bytes);for(const p of [chaser,npcs[0],npcs[1],npcs[4],...runnerModels.slice(1),...chaserModels.slice(1)])registerHuman(p);}
 function setQuality(name){shadows.getShadowMap().refreshRate=name==='low'?3:1;shadows.getShadowMap().resize(name==='high'?1024:512);scene.shadowsEnabled=name!=='low';}
 function syncCharacter(person,data,dt=.016){animateCharacter(person,data,dt);}
 function cameraPosition(target,desired,ignoreVehicle=null){const delta=desired.subtract(target),ray=new Ray(target,delta.normalizeToNew(),delta.length());const hit=scene.pickWithRay(ray,m=>!!m.metadata?.cameraBlocker&&m.metadata.vehicleId!==ignoreVehicle);return hit?.hit?target.add(ray.direction.scale(Math.max(.6,hit.distance-.25))):desired;}
 function updateCamera(data,yaw,pitch,dt,snap=false,{speed=data.speed||0,reduced=false}={}){const energy=cameraEnergy(speed,reduced);camera.fov=snap?energy.fov:camera.fov+(energy.fov-camera.fov)*(1-Math.exp(-6*dt));const target=new Vector3(data.x,1.4+energy.lift,data.z),length=energy.length,desired=target.add(new Vector3(-Math.sin(yaw)*Math.cos(pitch)*length,Math.sin(pitch)*length,-Math.cos(yaw)*Math.cos(pitch)*length));
 const safe=cameraPosition(target,desired);camera.position=snap?safe:Vector3.Lerp(camera.position,safe,1-Math.exp(-8*dt));camera.position=cameraPosition(target,camera.position);camera.setTarget(target);}
 function syncVehicles(vehicles=kekes,practice=false){vehicles.forEach((v,i)=>{const model=kekeModels[i],proxy=kekeProxies[i];model.position.set(v.x,0,v.z);model.rotation.y=v.heading||0;model.metadata.drivable=practice;model.metadata.parked=!v.driver;model.updateMechanics(v);proxy.unfreezeWorldMatrix();proxy.position.x=v.x;proxy.position.z=v.z;proxy.rotation.y=v.heading||0;proxy.computeWorldMatrix(true);});}
 function seated(person,v,cockpit=false){
 if(!v){if(person.wasSeated){person.wasSeated=false;person.parts.head.setEnabled(true);person.body.position.y=0;for(const node of person.joints)node.rotation.set(0,0,0);selectRiggedHero(person,humanEnabled);}return;}
 person.wasSeated=true;selectRiggedHero(person,false);person.root.setEnabled(true);person.root.position.set(v.x+Math.sin(v.heading)*.22,0,v.z+Math.cos(v.heading)*.22);person.root.rotation.y=v.heading;
 person.body.setEnabled(true);person.body.position.y=.1;person.parts.head.setEnabled(!cockpit);person.parts.chest.rotation.x=.06;
 for(const side of ['left','right']){person.parts[side+'Leg'].rotation.x=-1.48;person.parts[side+'Knee'].rotation.x=1.48;person.parts[side+'Foot'].rotation.x=0;person.parts[side+'Arm'].rotation.x=-1.12;person.parts[side+'Elbow'].rotation.x=-.35;}
 }
 function drivingCamera(v,view,dt,snap=false){const forward=new Vector3(Math.sin(v.heading),0,Math.cos(v.heading));camera.fov=1.0+Math.min(.12,Math.abs(v.speed)*.004);
 if(view==='driver'){camera.position.set(v.x+forward.x*.38,1.76,v.z+forward.z*.38);camera.setTarget(new Vector3(v.x+forward.x*18,1.42,v.z+forward.z*18));return;}
 const target=new Vector3(v.x,1.25,v.z),desired=target.subtract(forward.scale(8+Math.min(3,Math.abs(v.speed)*.12)));desired.y=4.35;
 const safe=cameraPosition(target,desired,v.id);camera.position=snap?safe:Vector3.Lerp(camera.position,safe,1-Math.exp(-7*dt));camera.setTarget(target.add(forward.scale(3)));
 }
 function resetActors(playerData,botData,population=[],extras=[],friends=[]){resetCharacter(player,playerData);resetCharacter(chaser,botData);population.forEach((data,i)=>resetCharacter(npcs[i],data));extras.forEach((data,i)=>resetCharacter(chaserModels[i+1],data));friends.forEach((data,i)=>resetCharacter(runnerModels[i+1],data));}
 return {seated,drivingCamera,updateHighway,scene,camera,player,chaser,npcs,kekeModels,syncVehicles,syncCharacter,updateCamera,resetActors,chaserModels,runnerModels,setChaserCount,configureTeam,updateSafety,updateGuidance,loadHero,useHuman,loadCrowd,setQuality};
}
