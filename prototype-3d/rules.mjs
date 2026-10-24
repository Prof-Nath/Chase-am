// Rendering-independent X/Z gameplay rules, adapted from the preserved Canvas chase.
import {bounds,navigationBounds,boxes,hideZones} from './world-data.mjs';
import {nearbyChangingPoint,burnOutfit,outfits} from './disguise.mjs';
import {createSafety,tickSafety,captureProtected,safeZones} from './safe-zones.mjs';
export const distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
let matchVehicles=[];
export function setMatchVehicles(vehicles=[]){matchVehicles=vehicles;}
export function blocked(x,z,r=.36,dynamic=true){return (dynamic&&matchVehicles.some(v=>{const dx=x-v.x,dz=z-v.z,h=v.heading||0;return Math.abs(dx*Math.cos(h)-dz*Math.sin(h))<.9+r&&Math.abs(dx*Math.sin(h)+dz*Math.cos(h))<1.35+r;}))|| Math.abs(x)>bounds.x-r||Math.abs(z)>bounds.z-r||boxes.some(b=>Math.abs(x-b.x)<b.w/2+r&&Math.abs(z-b.z)<b.d/2+r);}
export function move(actor,dx,dz){const steps=Math.max(1,Math.ceil(Math.hypot(dx,dz)/.12));for(let i=0;i<steps;i++){if(!blocked(actor.x+dx/steps,actor.z))actor.x+=dx/steps;if(!blocked(actor.x,actor.z+dz/steps))actor.z+=dz/steps;}}
function segmentHitsBox(a,b,box,r){let lo=0,hi=1;for(const [axis,size] of [['x','w'],['z','d']]){const delta=b[axis]-a[axis],min=box[axis]-box[size]/2-r,max=box[axis]+box[size]/2+r;if(Math.abs(delta)<1e-10){if(a[axis]<=min||a[axis]>=max)return false;}else{let enter=(min-a[axis])/delta,exit=(max-a[axis])/delta;if(enter>exit)[enter,exit]=[exit,enter];lo=Math.max(lo,enter);hi=Math.min(hi,exit);if(lo>hi)return false;}}return true;}
export function clearLine(a,b,r=.04,vision=true){
 if(!vision&&(Math.abs(a.x)>bounds.x-r||Math.abs(b.x)>bounds.x-r||Math.abs(a.z)>bounds.z-r||Math.abs(b.z)>bounds.z-r))return false;
 // Thin poles/trunks cannot conceal an entire human silhouette. Long walls can.
 return !boxes.some(c=>(!vision||c.h>1.1&&(c.w>.55||c.d>.55))&&segmentHitsBox(a,b,c,r));
}
const offsetX=navigationBounds.x-1,offsetZ=navigationBounds.z-1,W=offsetX*2+1,H=offsetZ*2+1,point=id=>({x:id%W-offsetX,z:Math.floor(id/W)-offsetZ}),nav=Array.from({length:W*H},(_,id)=>{const p=point(id);return !blocked(p.x,p.z,.4,false)});
// World geometry is immutable. Cache each legal one-metre edge once, rather
// than repeating wall ray tests for every agent's BFS. 1 byte per grid cell.
const navLinks=new Uint8Array(W*H);
for(let id=0;id<nav.length;id++)if(nav[id])for(const [delta,bit,opposite] of [[1,2,1],[W,8,4]]){const next=id+delta;if(next<nav.length&&nav[next]&&Math.abs(next%W-id%W)+Math.abs(Math.floor(next/W)-Math.floor(id/W))===1&&clearLine(point(id),point(next),.4,false)){navLinks[id]|=bit;navLinks[next]|=opposite;}}
export const navigationCacheBytes=navLinks.byteLength;
function nearest(p){let best=-1,d=Infinity;const cx=Math.round(p.x)+offsetX,cz=Math.round(p.z)+offsetZ;for(let z=Math.max(0,cz-2);z<=Math.min(H-1,cz+2);z++)for(let x=Math.max(0,cx-2);x<=Math.min(W-1,cx+2);x++){const id=z*W+x,q=point(id),v=distance(p,q);if(nav[id]&&v<d&&clearLine(p,q,.36,false)){d=v;best=id}}return best;}
export function route(from,to){const start=nearest(from),end=nearest(to);if(start<0||end<0)return[];const previous=new Int32Array(W*H).fill(-1),queue=[start];previous[start]=start;
 for(let head=0;head<queue.length;head++){const id=queue[head];if(id===end){const result=[{x:to.x,z:to.z}];for(let c=end;c!==start;c=previous[c])result.unshift(point(c));result.unshift(point(start));return result;}
 for(const [delta,bit] of [[-1,1],[1,2],[-W,4],[W,8]]){if(!(navLinks[id]&bit))continue;const next=id+delta;if(previous[next]>=0)continue;previous[next]=id;queue.push(next);}}
 return[];}
export const difficulties={street:{label:'Street chase',duration:120,grace:2.4,pursuit:5.4,sight:22},first:{label:'First chase',duration:90,grace:3.2,pursuit:5,sight:22}};
export function createMatch(mode='runner',difficulty='street',rotation=0,{variety=false}={}){const tuning=difficulties[difficulty]||difficulties.street;const starts=[{x:0,z:-15,bx:0,bz:-22},{x:27,z:0,bx:27,bz:-7},{x:-27,z:30,bx:-27,bz:23},{x:0,z:38,bx:0,bz:31}];const start=starts[variety&&mode!=='duo'?((Math.trunc(rotation)%starts.length)+starts.length)%starts.length:0];return {mode,safety:createSafety(['safe','duo'].includes(mode),rotation),extraChasers:mode==='duo'?[{id:1,actor:{x:2,z:-25,heading:0,walk:0},seen:false,memory:0,lastKnown:null,path:[],pathTarget:null,repath:0,patrol:4,noiseCooldown:0,source:null}]:[],radioCooldown:0,lastReport:null,difficulty:difficulties[difficulty]?difficulty:'street',tuning,status:'ready',countdown:3,grace:tuning.grace,time:tuning.duration,player:{x:start.x,z:start.z,heading:0,walk:0,outfit:0},bot:{x:start.bx,z:start.bz,heading:0,walk:0},stamina:1,exhausted:false,blend:false,seen:false,memory:0,lastKnown:null,path:[],pathTarget:null,repath:0,patrol:0,outcome:null,disguiseTime:0,disguiseCooldown:0,knownOutfits:[0],changing:null,crowdCount:0,disguiseEffective:false,noiseCooldown:0,notice:'',noticeTime:0,stats:{changes:0,breaks:0,closest:Infinity}};}
export function crowdCount(player,population=[]){return population.filter(p=>distance(player,p)<=6.5&&clearLine(player,p)).length;}
// Hearing gives a coarse, walkable search cell, at most once per 0.8 seconds.
// It does not continuously transmit the runner's hidden coordinates.
export function noiseSearchPoint(player){const id=nearest({x:Math.round(player.x/4)*4,z:Math.round(player.z/4)*4});return id>=0?point(id):null;}
const patrols=[{x:0,z:6},{x:-23,z:8},{x:-23,z:-12},{x:0,z:27},{x:24,z:10},{x:13,z:5},{x:27,z:-32},{x:-27,z:-32},{x:-27,z:34},{x:27,z:34},{x:34,z:13}];
export function tick(state,input,dt,{population=[]}={}){
 if(!['ready','running'].includes(state.status))return;dt=Math.min(.05,Math.max(0,dt));
 if(state.countdown>0){state.countdown=Math.max(0,state.countdown-dt);if(state.countdown===0)state.status='running';return;}
 const grace=state.grace>0;state.grace=Math.max(0,state.grace-dt);
 const p=state.player,{sprint}=advanceRunner(state,input,dt,{population,grace,observers:state.mode==='explore'?[]:chasers(state)});
 if(state.mode==='explore')return;
 if(!grace){
  state.time=Math.max(0,state.time-dt);state.radioCooldown=Math.max(0,state.radioCooldown-dt);
  const list=chasers(state);
  // Independent perception; no extra agent reads another's current hidden target.
  if(input.opponentVehicle){Object.assign(state.bot,{x:input.opponentVehicle.x,z:input.opponentVehicle.z,heading:input.opponentVehicle.heading||0,speed:Math.abs(input.opponentVehicle.speed||0),walk:0});}
  else for(const {actor,brain} of list)stepChaser(state,actor,brain,sprint,dt);
  if(list.length>1&&state.radioCooldown<=0){const witness=list.find(c=>c.brain.seen);if(witness){const point=noiseSearchPoint(p);if(point){state.lastReport={...point,age:0};for(const other of list)if(other!==witness&&!other.brain.seen&&other.brain.memory<=0){other.brain.lastKnown={...point};other.brain.memory=1.2;other.brain.source='radio';other.brain.repath=0;}state.radioCooldown=6;}}}
  if(state.lastReport)state.lastReport.age+=dt;
  const tag=list.find(c=>distance(p,c.actor)<(input.opponentVehicle&&input.driven?3.25:input.driven?2.15:.8)&&clearLine(p,c.actor));
  if(tag&&!captureProtected(state)){state.status='ended';state.outcome='caught';state.changing=null;}
  else if(state.time<=0){state.status='ended';state.outcome='escaped';state.changing=null;}
 }
}
// Reused by solo, offline teams and authoritative transport; no opponent AI here.
export function advanceRunner(state,input,dt,{population=[],observers=[],grace=false}={}){
 const p=state.player,m=Math.hypot(input.x,input.z),moving=m>.1;
 state.noticeTime=Math.max(0,state.noticeTime-dt);state.disguiseTime=Math.max(0,state.disguiseTime-dt);state.disguiseCooldown=Math.max(0,state.disguiseCooldown-dt);state.noiseCooldown=Math.max(0,state.noiseCooldown-dt);
 // Movement cancels changing. Time, AI and capture continue during the action.
 if(state.changing){const spot=nearbyChangingPoint(p);if(moving||input.sprint||!spot||spot.id!==state.changing.spot){state.changing=null;state.notice='CHANGE CANCELLED · keep moving';state.noticeTime=1.5;}
  else {const observed=!grace&&observers.some(({actor,brain})=>{const yes=distance(p,actor)<state.tuning.sight&&clearLine(actor,p);if(yes)brain.seen=true;return yes;});state.changing.witnessed ||=observed;state.changing.remaining-=dt;
   if(state.changing.remaining<=0){const witnessed=state.changing.witnessed;p.outfit=((p.outfit||0)+1)%outfits.length;state.stats.changes++;state.disguiseCooldown=15;state.disguiseTime=witnessed||state.knownOutfits.includes(p.outfit)?0:20;state.changing=null;
    if(witnessed)burnOutfit(state);state.notice=witnessed?'SPOTTED! · chaser saw the change':state.disguiseTime>0?'NEW DRIP! · blend near neighbours':'KNOWN OUTFIT · no identity cover';state.noticeTime=3;
    // Keep the opponent's last-known search memory even after an unseen change.
   }}
 }
 if(state.exhausted&&state.stamina>=.25)state.exhausted=false;
 const sprint=!input.driven&&moving&&input.sprint&&!state.blend&&!state.exhausted&&state.stamina>0;
 state.stamina=Math.max(0,Math.min(1,state.stamina+(input.driven?0:sprint?-.3:.19)*dt));if(state.stamina<=0)state.exhausted=true;
 if(input.driven){p.walk=0;state.blend=false;state.changing=null;}else if(moving){const speed=state.blend?1.4:sprint?8.2:4.8,scale=dt*speed/Math.max(1,m),before={x:p.x,z:p.z};move(p,input.x*scale,input.z*scale);p.speed=dt>0?distance(before,p)/dt:0;p.heading=Math.atan2(input.x,input.z);if(p.speed>.05)p.walk+=dt*(state.blend?4:sprint?15:11);else p.walk=0;}else {p.walk=0;p.speed=0;}
 state.crowdCount=crowdCount(p,population);state.disguiseEffective=state.disguiseTime>0&&!state.knownOutfits.includes(p.outfit)&&state.blend&&!sprint&&state.crowdCount>=2;
 tickSafety(state,dt,{inVehicle:!!input.driven});
 return {sprint};
}
export function chasers(state){return [{actor:state.bot,brain:state,id:0},...(state.extraChasers||[]).map(brain=>({actor:brain.actor,brain,id:brain.id}))];}
function stepChaser(state,b,brain,sprint,dt){const p=state.player,d=distance(p,b),line=clearLine(b,p),hide=state.blend&&hideZones.some(h=>distance(p,h)<h.r),wasSeen=brain.seen;
 state.stats.closest=Math.min(state.stats.closest,d);
 brain.seen=d<state.tuning.sight&&line&&(wasSeen||d<3||(!hide&&!state.disguiseEffective));
 if(wasSeen&&!brain.seen)state.stats.breaks++;
 if(brain.seen){burnOutfit(state);brain.lastKnown={x:p.x,z:p.z};brain.memory=3.4;brain.source='sight';}
 else brain.memory=Math.max(0,brain.memory-dt);
 if(brain!==state)brain.noiseCooldown=Math.max(0,brain.noiseCooldown-dt);
 if(sprint&&p.speed>2&&d<10&&!brain.seen&&brain.noiseCooldown<=0){const heard=noiseSearchPoint(p);if(heard){brain.lastKnown=heard;brain.memory=Math.max(brain.memory,1.5);brain.noiseCooldown=.8;brain.source='sound';}}
 let target=brain.memory>0&&brain.lastKnown?brain.lastKnown:patrols[brain.patrol%patrols.length];
 // Safe occupants remain visible when in sight, but opponents wait at different
 // public exit approaches rather than occupying the protected centre.
 if(state.safety?.zone&&brain.seen){const zone=safeZones.find(z=>z.id===state.safety.zone);target=zone.exits[(brain.id||0)%zone.exits.length];}
 if(distance(b,target)<.5&&brain.memory<=0)brain.patrol++;
 brain.repath-=dt;let next=target;
 if(!clearLine(b,target,.36,false)){
  if(!brain.pathTarget||distance(target,brain.pathTarget)>2)brain.repath=0;
  if(brain.repath<=0){brain.path=route(b,target);brain.pathTarget={...target};brain.repath=.7;}
  while(brain.path.length&&distance(b,brain.path[0])<.12)brain.path.shift();next=brain.path[0];
 }else {brain.path=[];brain.pathTarget=null;}
 b.speed=0;
 if(next){const v=distance(b,next),base=state.mode==='duo'?state.tuning.pursuit-.35:state.tuning.pursuit,speed=brain.memory>0?base:3.1;
  if(v>.01){const before={x:b.x,z:b.z},step=Math.min(v,speed*dt);let dx=(next.x-b.x)/v*step,dz=(next.z-b.z)/v*step;
   // Mild separation between chasers; never teleport or push the human runner.
   for(const other of chasers(state))if(other.actor!==b&&distance(b,other.actor)<.65&&distance(b,other.actor)>.01){const away=distance(b,other.actor);dx+=(b.x-other.actor.x)/away*dt*.65;dz+=(b.z-other.actor.z)/away*dt*.65;}
   const travel=Math.hypot(dx,dz);if(travel>step){dx*=step/travel;dz*=step/travel;}move(b,dx,dz);b.speed=dt>0?distance(before,b)/dt:0;b.heading=Math.atan2(dx,dz);if(b.speed>.05)b.walk+=dt*(brain.memory>0?11.5:7);else b.walk=0;
  }}
}
export function inputVector(forward,right,yaw){const x=Math.sin(yaw)*forward+Math.cos(yaw)*right,z=Math.cos(yaw)*forward-Math.sin(yaw)*right,m=Math.hypot(x,z);return m>1?{x:x/m,z:z/m}:{x,z};}
