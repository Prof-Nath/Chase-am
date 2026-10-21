import {highway,highwayPoint,highwayRoadAt,nearestHighwayProgress,highwayExits} from './highway.mjs';
import {createMatch,advanceRunner,move,route,distance,clearLine} from './rules.mjs';
import {createVehicleLab,interactVehicle,tickVehicleLab,recoverVehicle} from './vehicle-lab.mjs';
import {captureProtected} from './safe-zones.mjs';
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
export function createPursuitMatch(role='runner',difficulty='street'){
 const g=createMatch('safe',difficulty);g.mode='pursuit';g.role=role;g.tuning={...g.tuning,duration:180};g.time=180;
 Object.assign(g.player,{x:108,z:-360,heading:0});Object.assign(g.bot,{x:112,z:role==='chaser'?-300:-415,heading:0});return g;
}
export function createRoadChase(g,fleet,{focused=false,role='runner'}={}){
 const s={focused,role,elapsed:0,travel:0,coins:0,score:0,closeCalls:0,overtakes:0,hold:0,active:focused,phase:'highway',exit:highwayExits[0],repath:0,path:[],last:{...g.player},coinIds:new Set(),passIds:new Set(),nearIds:new Set(),rivalLab:null,rivalVehicle:null,
  traffic:Array.from({length:12},(_,i)=>({id:i,s:i*highway.length/12+80,lane:[-6,-2,2,6][i%4],speed:12+(i%3)*1.4,...highwayPoint(i*highway.length/12+80,[-6,-2,2,6][i%4])})),visibleCoins:[]};
 if(focused){const v=fleet.vehicles.find(v=>v.id==='express-rank'),r=fleet.vehicles.find(v=>v.id==='rival-express');
 Object.assign(v,{x:g.player.x,z:g.player.z});interactVehicle(fleet);Object.assign(r,{x:g.bot.x,z:g.bot.z});attachRival(s,g,fleet,r);}
 return s;
}
function attachRival(s,g,fleet,v){s.rivalVehicle=v;s.rivalLab={team:s.role==='runner'?'chaser':'runner',vehicles:fleet.vehicles,actor:g.bot,vehicleId:v.id,notice:''};v.driver=s.rivalLab.team;if(!s.focused){s.phase='join';s.join=[{x:v.id==='chaser-rank'?0:v.x,z:v.id==='chaser-rank'?-48:8},{x:110,z:v.id==='chaser-rank'?-48:8}];}s.active=true;g.externalRival=true;}
function progress(p){if(Math.abs(p.z)<=520)return p.x>=0?p.z+520:1040+Math.PI*110+520-p.z;
 if(p.z>520)return 1040+clamp(Math.atan2(p.z-520,p.x),0,Math.PI)*110;
 return 2080+Math.PI*110+clamp(Math.atan2(-p.z-520,-p.x),0,Math.PI)*110;}
function steerToward(lab,target,desiredSpeed,dt){const v=lab.vehicles.find(v=>v.id===lab.vehicleId);if(!v)return;
 const angle=Math.atan2(target.x-v.x,target.z-v.z),error=Math.atan2(Math.sin(angle-v.heading),Math.cos(angle-v.heading));
 tickVehicleLab(lab,{throttle:v.speed<desiredSpeed?1:0,steer:clamp(error*2.4,-1,1),brake:v.speed>desiredSpeed+1||Math.abs(error)>.8&&v.speed>2},dt);
}
function walkRival(s,g,dt,target){s.repath-=dt;if(s.repath<=0){s.repath=.7;s.path=route(g.bot,target);}
 let goal=s.path[0]||target;if(Math.abs(g.bot.x)>79&&Math.abs(g.bot.z)<100)goal={x:Math.sign(g.bot.x)*64,z:s.exit.z};
 if(distance(g.bot,goal)<1){s.path.shift();goal=s.path[0]||target;}const dx=goal.x-g.bot.x,dz=goal.z-g.bot.z,m=Math.hypot(dx,dz);
 if(m>.25){const speed=s.role==='runner'?5.5:5.0;move(g.bot,dx/m*speed*dt,dz/m*speed*dt);g.bot.heading=Math.atan2(dx,dz);g.bot.walk+=dt*11;g.bot.speed=speed;}
}
export function tickRoadChase(s,g,fleet,dt,{population=[],controls=null}={}){
 if(!['ready','running'].includes(g.status))return;
 if(s.focused){if(g.countdown>0){g.countdown=Math.max(0,g.countdown-dt);if(!g.countdown)g.status='running';return;}g.grace=Math.max(0,g.grace-dt);advanceRunner(g,controls||{x:0,z:0},dt,{population,observers:[{actor:g.bot,brain:g}],grace:g.grace>0});g.time=Math.max(0,g.time-dt);}
 if(g.countdown>0)return;
 s.elapsed+=dt;const driven=fleet.vehicles.find(v=>v.id===fleet.vehicleId),travel=distance(s.last,g.player);if(travel<4)s.travel+=travel;s.last={...g.player};
 for(const t of s.traffic){t.s+=t.speed*dt;Object.assign(t,highwayPoint(t.s,t.lane));const d=distance(t,g.player);
  if(driven&&d<2.45){driven.speed*=Math.exp(-14*dt);s.bump='TRAFFIC CONTACT · BRAKE / CHANGE LANE';}
  if(driven&&d<6&&d>2.6)s.nearIds.add(t.id);
  if(driven&&d>8&&s.nearIds.has(t.id)&&!s.passIds.has(t.id)){s.passIds.add(t.id);s.closeCalls++;s.overtakes++;s.score+=25;}
 }
 s.visibleCoins=[];for(let i=0;i<240;i++){if(s.coinIds.has(i))continue;const c=highwayPoint(i*highway.length/240,[-6,-2,2,6][Math.floor(i/6)%4]),d=distance(c,g.player);
  if(driven&&d<1.5){s.coinIds.add(i);s.coins++;s.score+=10;}else if(d<70&&s.visibleCoins.length<24)s.visibleCoins.push(c);}
 // In Free Chase, rivals physically approach and board a parked vehicle when driving begins.
 if(!s.active&&driven){g.externalRival=true;const available=fleet.vehicles.filter(v=>!v.driver).sort((a,b)=>distance(a,g.bot)-distance(b,g.bot))[0];if(available){walkRival(s,g,dt,available);if(distance(available,g.bot)<3.5)attachRival(s,g,fleet,available);}}
 if(s.active){g.externalRival=true;const lab=s.rivalLab,v=s.rivalVehicle;
  if(lab.vehicleId){if(distance(s.rivalLast||v,v)<.03&&Math.abs(v.speed)<.15)s.stuck=(s.stuck||0)+dt;else s.stuck=0;s.rivalLast={...v};if(s.stuck>4){recoverVehicle(lab);s.stuck=0;}
   if(s.phase==='join'){const goal=s.join[0];if(goal){steerToward(lab,goal,5,dt);if(distance(v,goal)<4)s.join.shift();}else s.phase='highway';}
   const playerInCity=Math.abs(g.player.x)<96&&Math.abs(g.player.z)<100;
   const preyExit=s.focused&&s.role==='chaser'&&s.elapsed>23;
   if((playerInCity||preyExit)&&s.phase==='highway'){s.phase='exit';s.exit=highwayExits.reduce((a,b)=>Math.abs(a.z-g.player.z)<Math.abs(b.z-g.player.z)?a:b);if(preyExit)s.exit=highwayExits[0];}
   if(s.phase==='exit'){
    const side=Math.sign(v.x)||1;
    if(Math.abs(v.z-s.exit.z)>4&&Math.abs(v.x)>97){const q=highwayPoint(progress(v)+Math.max(8,v.speed*.7),v.x>0?-2:2);steerToward(lab,q,14,dt);}
    else{s.phase='ramp';}
   }
   if(s.phase==='ramp'){steerToward(lab,{x:Math.sign(v.x)*82,z:s.exit.z},6,dt);if(Math.abs(v.x)<89)s.phase='park';}
   else if(s.phase==='park'){tickVehicleLab(lab,{brake:true},dt);if(Math.abs(v.speed)<.5&&interactVehicle(lab)){s.phase='foot';}}
   else if(s.phase==='highway'){
    let target;if(highwayRoadAt(v.x,v.z)){const lane=s.role==='runner'&&driven?clamp((driven.x-110),-6,6):-2;target=highwayPoint(progress(v)+Math.max(8,v.speed*.75),lane);}
    else{target={x:110,z:s.exit.z};if(Math.abs(v.x)<94)target={x:Math.sign(v.x||1)*64,z:s.exit.z};}
    const gap=distance(g.player,g.bot),pace=s.role==='runner'?clamp(17+gap*.035,17,22.5):19;
    const ahead=s.traffic.some(t=>distance(t,v)<14&&Math.cos(v.heading)*(t.z-v.z)+Math.sin(v.heading)*(t.x-v.x)>0);steerToward(lab,target,ahead?11:pace,dt);
   }
  }else{const target=s.role==='runner'?g.player:{x:15,z:23.5};walkRival(s,g,dt,target);
   if(s.role==='chaser'&&s.focused&&distance(g.bot,target)<3){s.finishHold=(s.finishHold||0)+dt;if(s.finishHold>6){g.status='ended';g.outcome='runner-escaped';}}
   if(driven&&distance(g.bot,g.player)>25){const next=fleet.vehicles.filter(v=>!v.driver).sort((a,b)=>distance(a,g.bot)-distance(b,g.bot))[0];if(next&&distance(next,g.bot)<3.5)attachRival(s,g,fleet,next);}
  }
 }
 const gap=distance(g.player,g.bot);s.gap=gap;g.seen=gap<70&&clearLine(g.player,g.bot);g.memory=g.seen?3:Math.max(0,g.memory-dt);
 const contact=gap<(driven&&s.rivalLab?.vehicleId?4.6:.85)&&!captureProtected(g)&&g.grace<=0&&clearLine(g.player,g.bot);
 s.hold=contact?s.hold+dt:Math.max(0,s.hold-dt*2);
 if(s.active&&s.hold>(driven?1.8:.15)){g.status='ended';g.outcome=s.role==='chaser'?'tagged':'caught';}
 if(s.focused&&s.role==='runner'&&!driven&&s.travel>=450&&distance(g.player,{x:15,z:23.5})<2.5){g.status='ended';g.outcome='escaped';s.score+=500;}
 if(s.focused&&g.time<=0){g.status='ended';g.outcome=s.role==='runner'?'escaped':'runner-escaped';}
}
export function roadChaseLabel(s,g){return s.focused?(s.role==='runner'?(s.travel<450?'DRIVE '+Math.floor(s.travel)+'/450 m · lose the rival':'TAKE MARKET EXIT · leave keke · reach purple outfit stall'):'CHASE THE RUNNER · hold close 2s or dismount to tag'):'FREE CHASE · drive, park, hide or run';}
