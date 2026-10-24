// Shared vehicle physics for practice and integrated offline matches.
import {boxes,bounds,roads,kekes,vehicleCoins} from './world-data.mjs';
const staticBoxes=boxes;
const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
const blocked=(x,z,r=.36)=>Math.abs(x)>bounds.x-r||Math.abs(z)>bounds.z-r||staticBoxes.some(b=>Math.abs(x-b.x)<b.w/2+r&&Math.abs(z-b.z)<b.d/2+r);
export function createVehicleLab(team='runner',{rivalEnabled=false}={}){return {team:team==='chaser'?'chaser':'runner',vehicles:kekes.map(v=>({...v,heading:Number.isFinite(v.heading)?v.heading:0,speed:0,driver:null})),actor:{x:0,z:-12,heading:0,walk:0,outfit:0,speed:0},vehicleId:null,rivalEnabled:!!rivalEnabled,rivalId:null,rivalGap:Infinity,coins:0,collectedCoinIds:[],notice:'Approach a keke, then tap ENTER.'};}
export function nearbyVehicle(lab){return lab.vehicles.filter(v=>!v.driver&&dist(v,lab.actor)<3.6).sort((a,b)=>dist(a,lab.actor)-dist(b,lab.actor))[0];}
export function roadAt(x,z){return roads.some(r=>Math.abs(x-r.x)<=r.w/2-.75&&Math.abs(z-r.z)<=r.d/2-.75);}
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
 v.driver=lab.team;lab.vehicleId=v.id;lab.notice='UP: ACCELERATE · DOWN: REVERSE · LEFT/RIGHT: STEER · HOLD BRAKE';return true;
}
export function tickVehicleLab(lab,input,dt){dt=Math.min(.05,Math.max(0,dt));if(!dt)return;const a=lab.actor;
 if(!lab.vehicleId){const m=Math.hypot(input.x||0,input.z||0);a.speed=0;if(m>.1){const scale=Math.min(1,m)/m*(input.sprint?6:4.2)*dt,before={...a};for(let n=0;n<5;n++){const x=a.x+input.x*scale/5,z=a.z+input.z*scale/5;if(!blocked(x,a.z)&&!lab.vehicles.some(v=>dist({x,z:a.z},v)<1.8))a.x=x;if(!blocked(a.x,z)&&!lab.vehicles.some(v=>dist({x:a.x,z},v)<1.8))a.z=z;}a.speed=dist(before,a)/dt;a.heading=Math.atan2(input.x,input.z);a.walk+=dt*8;}else a.walk=0;return;}
 const v=lab.vehicles.find(v=>v.id===lab.vehicleId),throttle=Math.max(-1,Math.min(1,input.throttle||0)),steer=Math.max(-1,Math.min(1,input.steer||0));
 if(input.brake)v.speed=Math.sign(v.speed)*Math.max(0,Math.abs(v.speed)-16*dt);
 else if(Math.abs(throttle)>.1)v.speed=Math.max(-5.5,Math.min(16,v.speed+throttle*8.2*dt));
 else v.speed=Math.sign(v.speed)*Math.max(0,Math.abs(v.speed)-2.8*dt);
 const n=Math.max(1,Math.ceil(Math.abs(v.speed)*dt/.06));for(let i=0;i<n;i++){
 const h=v.heading+steer*Math.min(1,Math.abs(v.speed)/2)*.95*dt/n*Math.sign(v.speed),x=v.x+Math.sin(h)*v.speed*dt/n,z=v.z+Math.cos(h)*v.speed*dt/n;
 if(vehicleFits(lab,v,x,z,h)){v.x=x;v.z=z;v.heading=h;}else{v.speed=0;lab.notice='ROAD EDGE OR OBSTACLE · BRAKE / REVERSE TO REPOSITION';break;}
 }
 Object.assign(a,{x:v.x,z:v.z,heading:v.heading,speed:Math.abs(v.speed),walk:0});
 for(const coin of vehicleCoins){if(!lab.collectedCoinIds.includes(coin.id)&&dist(v,coin)<2.1){lab.collectedCoinIds.push(coin.id);lab.coins++;lab.notice='COIN +1 · TOTAL '+lab.coins;}}
 tickExpresswayRival(lab,v,dt);
}

const clamp=(v,min,max)=>Math.max(min,Math.min(max,v));
const angleDelta=(a,b)=>Math.atan2(Math.sin(a-b),Math.cos(a-b));
function tickExpresswayRival(lab,playerVehicle,dt){
 // The active rival is deliberately limited to the marked expressway; street chase AI remains on foot elsewhere.
 if(!lab.rivalEnabled){lab.rivalGap=Infinity;return;}
 if(playerVehicle.z>-132||playerVehicle.z<-164){if(lab.rivalId&&playerVehicle.z>-132){const leaving=lab.vehicles.find(item=>item.id===lab.rivalId);if(leaving){leaving.driver=null;leaving.speed=0;}lab.rivalId=null;lab.notice='NORTH EXIT · rival dismounted; foot chase resumes';}lab.rivalGap=Infinity;return;}
 let rival=lab.rivalId?lab.vehicles.find(item=>item.id===lab.rivalId):null;
 if(!rival){rival=lab.vehicles.filter(item=>item!==playerVehicle&&!item.driver&&item.z<-130).sort((a,b)=>dist(a,playerVehicle)-dist(b,playerVehicle))[0];if(!rival)return;lab.rivalId=rival.id;rival.driver=lab.team==='runner'?'ai-chaser':'ai-runner';lab.notice=lab.team==='runner'?'KEKE PURSUIT · rival chaser on the expressway':'KEKE PURSUIT · escape the rival runner';}
 const gap=dist(rival,playerVehicle);lab.rivalGap=gap;
 if(lab.team==='runner'&&gap<3.3){rival.speed=0;return;}
 // Do not ram the player's vehicle: chasers brake at capture distance, while the runner tries to open a gap.
 const evasive=lab.team==='chaser';let desired;
 if(evasive){let direction=Math.sign(rival.x-playerVehicle.x)||1;if(Math.abs(rival.x)>112)direction=-Math.sign(rival.x);desired=direction*Math.PI/2;}
 else desired=Math.atan2(playerVehicle.x-rival.x, -148-rival.z);
 const error=angleDelta(desired,rival.heading),steer=clamp(error*1.8,-1,1);
 if(!evasive&&gap<3.0)rival.speed=Math.sign(rival.speed)*Math.max(0,Math.abs(rival.speed)-18*dt);
 else rival.speed=clamp(rival.speed+(evasive?1:gap>5?1:0)*8.2*dt,-5.5,16);
 if(gap<3.0&&!evasive){}
 else {const n=Math.max(1,Math.ceil(Math.abs(rival.speed)*dt/.06));for(let i=0;i<n;i++){const h=rival.heading+steer*Math.min(1,Math.abs(rival.speed)/2)*.95*dt/n*Math.sign(rival.speed),x=rival.x+Math.sin(h)*rival.speed*dt/n,z=rival.z+Math.cos(h)*rival.speed*dt/n;if(vehicleFits(lab,rival,x,z,h)){rival.x=x;rival.z=z;rival.heading=h;}else{rival.speed=0;break;}}}
 if(gap<3.0&&!evasive)rival.speed=0;
}
