// Original THE BLUES geometry. No downloaded vehicle model or third-party vehicle license.
import {TransformNode} from '@babylonjs/core/Meshes/transformNode.js';
import {MeshBuilder} from '@babylonjs/core/Meshes/meshBuilder.js';
import {Mesh} from '@babylonjs/core/Meshes/mesh.js';
export function createKekeModel(scene,material,name,color='#edbc32'){
 const root=new TransformNode(name,scene),moving=[],body=[];
 const box=(label,x,y,z,w,h,d,c,parent=root)=>{const m=MeshBuilder.CreateBox(label,{width:w,height:h,depth:d},scene);m.position.set(x,y,z);m.material=material(c);m.parent=parent;if(parent===root)body.push(m);return m;};
 box('pressed-chassis',0,.46,-.08,1.68,.20,2.5,'#273e40');box('footwell',0,.61,.45,1.35,.12,1.25,'#3e5151');
 box('rear-body',0,.82,-.85,1.72,.65,.68,color);box('rear-black-bumper',0,.43,-1.27,1.92,.17,.13,'#253538');
 for(const side of [-1,1]){box('rear-mudguard',side*.85,.66,-.72,.26,.30,.97,color);box('tail-lamp',side*.62,.91,-1.205,.17,.18,.035,'#d04e3e');box('entry-step',side*.88,.46,.10,.24,.09,.75,'#58635d');
 box('rear-cabin-panel',side*.83,1.12,-.65,.08,.75,1.0,color);box('driver-side-frame',side*.80,1.62,.9,.065,1.14,.065,color);
 box('canopy-rear-post',side*.80,1.62,-1.1,.065,1.14,.065,'#263a38');box('safety-rail',side*.83,1.18,-.2,.06,.06,.65,'#d8d4b9');
 box('mirror-stalk',side*.94,1.55,.94,.30,.045,.045,'#283c3b');box('mirror',side*1.06,1.63,.94,.19,.17,.04,'#dce9df');}
 box('passenger-cushion',0,1.02,-.73,1.38,.18,.52,'#294b53');box('passenger-backrest',0,1.34,-1.03,1.38,.54,.12,'#294b53');
 box('driver-cushion',0,.99,.24,.54,.20,.53,'#263a3b');box('driver-backrest',0,1.24,-.02,.53,.45,.10,'#263a3b');
 box('canopy-top',0,2.13,-.07,1.91,.13,2.45,'#253c39');for(const side of [-1,1]){const e=box('sloped-canopy-edge',side*.88,2.05,-.07,.26,.12,2.45,'#203431');e.rotation.z=side*.35;}
 box('front-apron',0,.97,1.04,1.08,.54,.26,color);box('front-badge',0,1.02,1.19,.27,.15,.02,'#2b5854');box('headlamp',0,1.18,1.20,.33,.20,.03,'#fff0b3');
 const glass=box('clear-windscreen',0,1.64,.94,1.42,.76,.025,'#a5d6d5');glass.material=glass.material.clone(name+' glass');glass.material.alpha=.12;glass.material.backFaceCulling=false;
 box('windscreen-top',0,2.03,.95,1.65,.06,.07,'#d5c276');box('dash',0,1.22,.84,.82,.10,.23,'#213b3c');
 box('speedometer',0,1.29,.82,.20,.025,.15,'#c7e6d9');
 const steering=new TransformNode(name+' handlebar',scene);steering.parent=root;steering.position.set(0,1.30,.76);
 box('handlebar',0,0,0,.72,.055,.065,'#a4aaa0',steering);for(const side of [-1,1])box('rubber-grip',side*.33,0,-.025,.18,.08,.10,'#263633',steering);
 for(const [i,[x,z]] of [[-.83,-.77],[.83,-.77],[0,1.25]].entries()){
  const pivot=new TransformNode(name+' axle '+i,scene);pivot.parent=root;pivot.position.set(x,.34,z);
  const spin=new TransformNode(name+' rolling wheel '+i,scene);spin.parent=pivot;
  const tyre=MeshBuilder.CreateCylinder('rubber-tyre',{height:.23,diameter:.68,tessellation:14},scene);tyre.parent=spin;tyre.rotation.z=Math.PI/2;tyre.material=material('#1f3032');
  const hub=MeshBuilder.CreateCylinder('steel-hub',{height:.25,diameter:.35,tessellation:10},scene);hub.parent=spin;hub.rotation.z=Math.PI/2;hub.material=material('#b8bdae');
  for(const t of [0,Math.PI/2]){const spoke=box('wheel-spoke',0,0,0,.27,.035,.38,'#5e7470',spin);spoke.rotation.x=t;}
  moving.push({pivot,spin,front:i===2});
 }
 const groups=new Map();for(const m of body){if(m===glass)continue;const key=m.material.uniqueId;if(!groups.has(key))groups.set(key,[]);groups.get(key).push(m);}for(const parts of groups.values())if(parts.length>1){const merged=Mesh.MergeMeshes(parts,true,true,undefined,false,false);merged.parent=root;merged.name='keke coachwork';}
 root.metadata={wheelCount:3,drivable:true,art:'THE BLUES original keke geometry'};
 root.updateMechanics=v=>{steering.rotation.y=(v.steer||0)*.45;for(const w of moving){w.pivot.rotation.y=w.front?(v.steer||0)*.45:0;w.spin.rotation.x=v.wheelSpin||0;}};
 return root;
}
