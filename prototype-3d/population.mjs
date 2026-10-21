import {route,move,distance,clearLine} from './rules.mjs';
// Six bounded routines: no random destination search or per-frame pathfinding.
const schedules=[
 {role:'shopper',points:[{x:13,z:4},{x:13,z:-7},{x:15,z:23.5}],wait:3,speed:.95},
 {role:'commuter',points:[{x:34,z:13},{x:23,z:8},{x:0,z:8}],wait:4,speed:1.1},
 {role:'resident',points:[{x:-23,z:-12},{x:-23,z:-4},{x:-27,z:8}],wait:2,speed:.85},
 {role:'shopper',points:[{x:15,z:23.5},{x:23,z:29},{x:13,z:4}],wait:3.5,speed:1},
 {role:'trader',points:[{x:14,z:18.1}],wait:3,speed:0},
 {role:'trader',points:[{x:20,z:24.1}],wait:4,speed:0},
];
export function createPopulation(){return schedules.map((s,i)=>({...s.points[0],role:s.role,heading:Math.PI,walk:0,speed:0,wait:s.wait+i*.2,destination:0,path:[],routine:s,activity:s.role==='trader'?'trade':s.role==='commuter'?'wait':'browse'}));}
export function tickPopulation(population,match,dt){
 if(match.status!=='running'||match.countdown>0)return;
 for(const p of population){
  const plan=p.routine,near=distance(p,match.player)<4&&clearLine(p,match.player);
  if(plan.role==='trader'){p.activity='trade';p.gesture='trade';if(near)p.heading=Math.atan2(match.player.x-p.x,match.player.z-p.z);continue;}
  if(p.wait>0){p.wait=Math.max(0,p.wait-dt);p.walk=0;p.speed=0;p.activity=plan.role==='commuter'?'wait':'browse';p.gesture=p.activity==='browse'?'trade':null;
   if(p.wait===0){p.destination=(p.destination+1)%plan.points.length;p.path=route(p,plan.points[p.destination]);}continue;}
  const target=plan.points[p.destination];while(p.path.length&&distance(p,p.path[0])<.1)p.path.shift();const next=p.path[0];
  if(distance(p,target)<.2){p.wait=plan.wait;p.path=[];continue;}
  if(!next){p.wait=1;continue;}
  const before={x:p.x,z:p.z},d=distance(p,next),step=Math.min(d,plan.speed*dt);
  move(p,(next.x-p.x)/d*step,(next.z-p.z)/d*step);p.speed=dt?distance(p,before)/dt:0;p.activity='walk';p.gesture=null;
  if(p.speed>.05){p.heading=Math.atan2(p.x-before.x,p.z-before.z);p.walk+=dt*4.8;}else p.walk=0;
 }
}
