// Shared vehicle physics for practice and integrated offline matches.
import {highwayRoadAt} from './highway.mjs';
import {boxes,bounds,roads,kekes} from './world-data.mjs';
const staticBoxes=boxes;
const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
const blocked=(x,z,r=.36)=>Math.abs(x)>bounds.x-r||Math.abs(z)>bounds.z-r||staticBoxes.some(b=>Math.abs(x-b.x)<b.w/2+r&&Math.abs(z-b.z)<b.d/2+r);
export function createVehicleLab(team='runner'){return {team:team==='chaser'?'chaser':'runner',vehicles:kekes.map(v=>({...v,heading:v.heading||0,speed:0,steer:0,wheelSpin:0,driver:null})),actor:{x:0,z:-12,heading:0,walk:0,outfit:0,speed:0},vehicleId:null,notice:'Approach a keke, then tap ENTER. This is driving practice.'};}
export function nearbyVehicle(lab){return lab.vehicles.filter(v=>!v.driver&&dist(v,lab.actor)<3.6).sort((a,b)=>dist(a,lab.actor)-dist(b,lab.actor))[0];}
export function roadAt(x,z){return highwayRoadAt(x,z,.12)||roads.some(r=>!r.highway&&Math.abs(x-r.x)<=r.w/2-.15&&Math.abs(z-r.z)<=r.d/2-.15);}
export function vehicleFits(lab,v,x=v.x,z=v.z,heading=v.heading){
 // All four footprint corners must remain on connected roads.
 if(!roadAt(x,z))return false;
 for(const side of [-.9,.9])for(const length of [-1.35,1.35]){const px=x+Math.cos(heading)*side+Math.sin(heading)*length,pz=z-Math.sin(heading)*side+Math.cos(heading)*length;if(!roadAt(px,pz)||blocked(px,pz,.12))return false;}
 return !lab.vehicles.some(o=>o!==v&&dist({x,z},o)<2.6);
}
export function interactVehicle(lab){
 if(lab.vehicleId){const v=lab.vehicles.find(v=>v.id===lab.vehicleId);if(Math.abs(v.speed)>.5){lab.notice='BRAKE TO A STOP BEFORE EXITING';return false;}
 for(const [side,front] of [[2.2,0],[-2.2,0],[0,-2.7],[0,2.7]]){const x=v.x+Math.cos(v.heading)*side+Math.sin(v.heading)*front,z=v.z-Math.sin(v.heading)*side+Math.cos(v.heading)*front;
 if(blocked(x,z)||lab.vehicles.some(o=>dist({x,z},o)<1.9))continue;
 Object.assign(lab.actor,{x,z,speed:0});v.driver=null;v.speed=0;lab.vehicleId=null;lab.notice='ON FOOT · KEKE PARKED';return true;}
 lab.notice='EXIT BLOCKED · MOVE TO OPEN ROAD';return false;
 }
 const v=nearbyVehicle(lab);if(!v){lab.notice='MOVE CLOSER TO AN AVAILABLE KEKE';return false;}
 if(!vehicleFits(lab,v)){lab.notice='KEKE NOT ON A CLEAR ROAD';return false;}
 v.driver=lab.team;lab.vehicleId=v.id;lab.notice='HOLD GAS · JOYSTICK STEERS · BRAKE TO STOP · REVERSE TO BACK OUT';return true;
}
export function tickVehicleLab(lab,input,dt){dt=Math.min(.05,Math.max(0,dt));if(!dt)return;const a=lab.actor;
 if(!lab.vehicleId){const m=Math.hypot(input.x||0,input.z||0);a.speed=0;if(m>.1){const scale=Math.min(1,m)/m*(input.sprint?6:4.2)*dt,before={...a};for(let n=0;n<5;n++){const x=a.x+input.x*scale/5,z=a.z+input.z*scale/5;if(!blocked(x,a.z)&&!lab.vehicles.some(v=>dist({x,z:a.z},v)<1.8))a.x=x;if(!blocked(a.x,z)&&!lab.vehicles.some(v=>dist({x:a.x,z},v)<1.8))a.z=z;}a.speed=dist(before,a)/dt;a.heading=Math.atan2(input.x,input.z);a.walk+=dt*8;}else a.walk=0;return;}
 const v=lab.vehicles.find(v=>v.id===lab.vehicleId),throttle=Math.max(-1,Math.min(1,input.throttle||0)),steer=Math.max(-1,Math.min(1,input.steer||0));
 v.steer=steer;
 const maxSpeed=highwayRoadAt(v.x,v.z)?23:9.5;
 if(input.brake)v.speed=Math.sign(v.speed)*Math.max(0,Math.abs(v.speed)-16*dt);
 else if(Math.abs(throttle)>.1)v.speed=Math.max(-3.2,Math.min(maxSpeed,v.speed+throttle*8*dt));
 else v.speed=Math.sign(v.speed)*Math.max(0,Math.abs(v.speed)-2.8*dt);
 const n=Math.max(1,Math.ceil(Math.abs(v.speed)*dt/.06));for(let i=0;i<n;i++){
 const h=v.heading+steer*Math.min(1,Math.abs(v.speed)/2)*(1.3/(1+Math.abs(v.speed)*.045))*dt/n*Math.sign(v.speed),x=v.x+Math.sin(h)*v.speed*dt/n,z=v.z+Math.cos(h)*v.speed*dt/n;
 if(vehicleFits(lab,v,x,z,h)){v.x=x;v.z=z;v.heading=h;}else{
 // A clipped turning corner must not freeze a forward-clear vehicle.
 const sx=v.x+Math.sin(v.heading)*v.speed*dt/n,sz=v.z+Math.cos(v.heading)*v.speed*dt/n;
 if(vehicleFits(lab,v,sx,sz,v.heading)){v.x=sx;v.z=sz;lab.notice='TIGHT TURN · STRAIGHTEN OR REVERSE';}
 else{v.speed=0;lab.notice='OBSTACLE · REVERSE OR TAP RECOVER';break;}
 }
 }
 v.wheelSpin=(v.wheelSpin||0)+v.speed*dt/.32;
 Object.assign(a,{x:v.x,z:v.z,heading:v.heading,speed:Math.abs(v.speed),walk:0});
}

// Local, collision-checked recovery only. No distant teleport or world transition.
export function recoverVehicle(lab){const v=lab.vehicles.find(v=>v.id===lab.vehicleId);if(!v||Math.abs(v.speed)>1)return false;
 for(const radius of [1.5,3,5,7])for(let i=0;i<16;i++){const t=i*Math.PI/8,x=v.x+Math.sin(t)*radius,z=v.z+Math.cos(t)*radius;
 for(const h of [v.heading,0,Math.PI/2,Math.PI,-Math.PI/2])if(vehicleFits(lab,v,x,z,h)){Object.assign(v,{x,z,heading:h,speed:0});Object.assign(lab.actor,{x,z,heading:h,speed:0});lab.notice='RECOVERED TO CLEAR ROAD · HOLD GAS';return true;}}
 lab.notice='NO CLEAR RECOVERY · TRY REVERSE';return false;}
