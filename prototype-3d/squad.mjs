// Offline survival teams. Every chaser remembers each runner independently.
// No rendering, network, timers or platform APIs; solo rules remain separate.
import {createMatch,advanceRunner,distance,move,clearLine,route,noiseSearchPoint} from './rules.mjs';
import {hideZones,changingPoints} from './world-data.mjs';
import {createSafety,captureProtected,safeZones} from './safe-zones.mjs';
import {burnOutfit,requestChange,nearbyChangingPoint} from './disguise.mjs';
import {roomConfig} from './team-rules.mjs';
const streets=[{x:0,z:34},{x:27,z:34},{x:27,z:-32},{x:-27,z:-32},{x:-27,z:34},{x:-23,z:-12},{x:23,z:8},{x:0,z:8},{x:13,z:4}];
const freshContact=()=>({seen:false,memory:0,lastKnown:null,source:null,noiseAt:-10});
export function createSquad(format='2v2',difficulty='first',rotation=1,{rescue=false}={}){
 const config=roomConfig(format),base=createMatch('safe',difficulty,rotation);
 const runners=Array.from({length:config.runners},(_,i)=>{const game=createMatch('safe',difficulty,rotation);Object.assign(game.player,{x:(i-1)*1.2,z:-15});if(i===0)game.player.x=0;else game.player.x=i===1?-1.4:1.4;return {id:'r'+i,role:'runner',status:'active',human:i===0,game,nav:{path:[],goal:null,repath:0},goal:i*2,threat:null,threatTime:0,detained:0,rescueHold:0,rescueTarget:null};});
 const chasers=Array.from({length:config.chasers},(_,i)=>({id:'c'+i,index:i,role:'chaser',actor:{x:(i-1)*1.4,z:-24-i,walk:0,heading:0,speed:0},contacts:Object.fromEntries(runners.map(r=>[r.id,freshContact()])),nav:{path:[],goal:null,repath:0},patrol:i*3,targetId:null}));
 return {format,config,runners,chasers,status:'ready',countdown:3,grace:base.grace,time:base.time,elapsed:0,outcome:null,radioAt:0,rescueEnabled:!!rescue,rescuesLeft:rescue?1:0,stats:{tags:0,rescues:0},notice:'',noticeTime:0};
}
function navigate(actor,nav,target,speed,dt){
 nav.repath-=dt;let next=target;
 if(!clearLine(actor,target,.36,false)){
  if(!nav.goal||distance(nav.goal,target)>2)nav.repath=0;
  if(nav.repath<=0){nav.path=route(actor,target);nav.goal={x:target.x,z:target.z};nav.repath=.8;}
  while(nav.path.length&&distance(actor,nav.path[0])<.12)nav.path.shift();next=nav.path[0];
 }else {nav.path=[];nav.goal={x:target.x,z:target.z};}
 if(!next)return {x:0,z:0};const d=distance(actor,next),scale=d>.001?Math.min(1,d/Math.max(.001,speed*dt))/d:0;return {x:(next.x-actor.x)*scale,z:(next.z-actor.z)*scale};
}
function perceive(s,c,r,dt){const b=c.contacts[r.id],g=r.game,p=g.player,d=distance(c.actor,p),was=b.seen;
 const hiding=g.blend&&hideZones.some(h=>distance(p,h)<h.r);
 b.seen=r.status==='active'&&d<g.tuning.sight&&clearLine(c.actor,p)&&(was||d<3||(!hiding&&!g.disguiseEffective));
 if(was&&!b.seen)g.stats.breaks++;
 if(b.seen){burnOutfit(g);b.memory=3.4;b.lastKnown={x:p.x,z:p.z};b.source='sight';}
 else b.memory=Math.max(0,b.memory-dt);
 if(r.status==='active'&&p.speed>6.8&&d<10&&!b.seen&&s.elapsed-b.noiseAt>.8){const heard=noiseSearchPoint(p);if(heard){b.lastKnown=heard;b.memory=Math.max(b.memory,1.5);b.source='sound';b.noiseAt=s.elapsed;}}
}
function chooseChaserTarget(s,c){
 const available=s.runners.filter(r=>r.status==='active'),known=available.filter(r=>c.contacts[r.id].memory>0);
 const seen=known.filter(r=>c.contacts[r.id].seen);let r;
 if(seen.length)r=seen.slice().sort((a,b)=>{const cost=r=>distance(c.actor,r.game.player)+s.chasers.filter(other=>other!==c&&other.targetId===r.id).length*7;return cost(a)-cost(b);})[0];
 else r=known.slice().sort((a,b)=>c.contacts[b.id].memory-c.contacts[a.id].memory)[0];
 c.targetId=r?.id||null;
 if(r){const contact=c.contacts[r.id];if(contact.seen&&r.game.safety.zone){const z=safeZones.find(z=>z.id===r.game.safety.zone);return z.exits[c.index%z.exits.length];}return {...contact.lastKnown};}
 let target=streets[c.patrol%streets.length];if(distance(c.actor,target)<.6){c.patrol++;target=streets[c.patrol%streets.length];}return target;
}
// Escape plans inspect only visible threats or the Runner's short last-seen memory.
function escapePlan(s,r,targets,known){
 const p=r.game.player,current=known.length?Math.min(...known.map(c=>distance(p,c))):15;let best=null;
 for(const target of targets){const path=route(p,target);if(path.length<2)continue;
  const preview=path.slice(1,Math.min(path.length,12)),probe=preview[Math.min(preview.length-1,6)];
  const clearance=known.length?Math.min(...preview.flatMap(q=>known.map(c=>distance(q,c)))):15;
  const progress=known.length?Math.min(...known.map(c=>distance(probe,c)))-current:0;
  const cover=known.length&&known.every(c=>!clearLine(c,target))?4:0;
  const occupied=s.runners.filter(a=>a!==r&&a.status==='active'&&a.escape?.goal&&distance(a.escape.goal,target)<4).length;
  const rest=target.rest?(1-r.game.stamina)*9:0;
  const score=Math.min(15,clearance)*2+progress*1.2+cover+rest-path.length*.035-occupied*1.5;
  if(!best||score>best.score)best={goal:{x:target.x,z:target.z},score,path};
 }
 return best;
}
export function runnerInput(s,r,dt,population){const g=r.game,p=g.player;
 const visible=s.chasers.filter(c=>distance(c.actor,p)<22&&clearLine(p,c.actor));
 if(visible.length){r.threats=visible.map(c=>({x:c.actor.x,z:c.actor.z}));r.threat={...r.threats.slice().sort((a,b)=>distance(a,p)-distance(b,p))[0]};r.threatTime=2.5;}else r.threatTime=Math.max(0,r.threatTime-dt);
 const known=r.threatTime>0?(r.threats?.length?r.threats:r.threat?[r.threat]:[]):[],nearest=visible.length?Math.min(...visible.map(c=>distance(c.actor,p))):Infinity;
 // Never finish an optional clothing action while a newly visible pursuer closes.
 if(g.changing){if(nearest<12)g.changing=null;else return {x:0,z:0};}
 if(s.rescueEnabled&&s.rescuesLeft>0&&nearest>9){const target=s.runners.find(a=>a!==r&&a.status==='detained'&&distance(a.game.player,p)<16&&a.detained>distance(a.game.player,p)/4.8+3);
  if(target&&!visible.some(c=>distance(c.actor,target.game.player)<8)){const path=route(p,target.game.player);if(path.length&&known.every(c=>path.slice(1,12).every(q=>distance(q,c)>3)))return {...(distance(p,target.game.player)<=1.3?{x:0,z:0}:navigate(p,r.nav,target.game.player,4.8,dt)),assist:true,sprint:false};}}
 const point=nearbyChangingPoint(p);if(point&&!visible.length&&r.threatTime<=0&&g.disguiseCooldown<=0&&g.player.outfit===0){requestChange(g);return {x:0,z:0};}
 let target;
 if(g.safety.zone){const z=safeZones.find(z=>z.id===g.safety.zone);if(g.safety.remaining>3&&(g.stamina<.95||nearest<6))return {x:0,z:0};target=escapePlan(s,r,z.exits,known)?.goal;}
 if(!target){
  r.planTime=Math.max(0,(r.planTime||0)-dt);r.planAge=(r.planAge||0)+dt;
  const next=r.nav.path[0],unsafe=nearest<3.5||next&&known.some(c=>distance(c,next)<2.5&&distance(c,p)>3);
  if(!r.escape||r.planTime<=0||distance(r.escape.goal,p)<1||unsafe&&r.planAge>=.2){
   let choices=streets.filter(t=>distance(t,p)>5);
   if(!known.length){const t=streets[r.goal%streets.length];if(distance(t,p)<1)r.goal++;choices=[streets[r.goal%streets.length]];}
   if(g.stamina<.4&&g.safety.cooldown<=0&&g.safety.budget>0&&g.safety.visits<2&&!g.safety.mustLeave)choices.push(...safeZones.filter(z=>g.safety.activeIds.includes(z.id)).map(z=>({...z,rest:true})));
   if(!known.length&&g.player.outfit===0&&g.disguiseCooldown<=0&&s.elapsed>14){const change=changingPoints.slice().sort((a,b)=>distance(a,p)-distance(b,p))[0];if(distance(p,change)<15)choices.push(change);}
   const plan=escapePlan(s,r,choices,known);if(plan){r.escape=plan;r.nav.path=plan.path;r.nav.goal=plan.goal;r.nav.repath=.8;}r.planTime=1.2;r.planAge=0;
  }
  target=r.escape?.goal||streets[r.goal%streets.length];
 }
 const sprint=nearest<8&&!g.exhausted&&g.stamina>.2;
 g.blend=!visible.length&&r.threatTime<=0&&g.disguiseTime>0&&population.filter(n=>distance(n,p)<6.5&&clearLine(n,p)).length>=2;
 return {...navigate(p,r.nav,target,sprint?8.2:g.blend?1.4:4.8,dt),sprint};
}

export function rescuePossible(s,r,target){return s.rescueEnabled&&s.rescuesLeft>0&&r.status==='active'&&target.status==='detained'&&target.detained>0&&distance(r.game.player,target.game.player)<=1.5&&clearLine(r.game.player,target.game.player)&&!s.chasers.some(c=>distance(c.actor,target.game.player)<3&&clearLine(c.actor,target.game.player));}
export function tickSquad(s,input,dt,{population=[]}={}){
 if(!['ready','running'].includes(s.status))return;dt=Math.min(.05,Math.max(0,dt));
 if(s.countdown>0){s.countdown=Math.max(0,s.countdown-dt);if(s.countdown===0)s.status='running';syncSquadView(s);return;}
 const grace=s.grace>0;s.grace=Math.max(0,s.grace-dt);s.elapsed+=dt;s.noticeTime=Math.max(0,s.noticeTime-dt);
 const inputs=new Map();
 for(const r of s.runners){const g=r.game;g.status='running';g.countdown=0;g.grace=s.grace;
  if(r.status!=='active'){g.player.speed=0;g.player.walk=0;if(r.status==='detained'){r.detained=Math.max(0,r.detained-dt);if(r.detained===0)r.status='eliminated';}continue;}
  const controls=r.human?input:runnerInput(s,r,dt,population);g.driven=!!controls.driven;inputs.set(r.id,controls);advanceRunner(g,controls,dt,{population,grace,observers:s.chasers.map(c=>({actor:c.actor,brain:c.contacts[r.id]}))});
 }
 if(!grace){s.time=Math.max(0,s.time-dt);
  for(const c of s.chasers)for(const r of s.runners)perceive(s,c,r,dt);
  // Shared radio contains only a coarse legal sighting, never hidden updates.
  if(s.elapsed>=s.radioAt){let sent=false;for(const r of s.runners){const witness=s.chasers.find(c=>c.contacts[r.id].seen);if(!witness)continue;const point=noiseSearchPoint(r.game.player);if(!point)continue;
   for(const c of s.chasers)if(!c.contacts[r.id].seen&&c.contacts[r.id].memory<=0){Object.assign(c.contacts[r.id],{lastKnown:{...point},memory:1.2,source:'radio'});sent=true;}}
   if(sent)s.radioAt=s.elapsed+6;
  }
  for(const c of s.chasers){const target=chooseChaserTarget(s,c),speed=c.targetId?s.runners[0].game.tuning.pursuit-.35:3.1,v=navigate(c.actor,c.nav,target,speed,dt),before={...c.actor};
   for(const other of s.chasers)if(other!==c){const d=distance(c.actor,other.actor);if(d>.01&&d<.65){v.x+=(c.actor.x-other.actor.x)/d*.15;v.z+=(c.actor.z-other.actor.z)/d*.15;}}const norm=Math.max(1,Math.hypot(v.x,v.z));move(c.actor,v.x/norm*speed*dt,v.z/norm*speed*dt);c.actor.speed=distance(before,c.actor)/Math.max(.001,dt);if(c.actor.speed>.05){c.actor.heading=Math.atan2(v.x,v.z);c.actor.walk+=dt*(c.targetId?11.5:7);}else c.actor.walk=0;
  }
  for(const r of s.runners.filter(r=>r.status==='active')){if(!captureProtected(r.game)&&s.chasers.some(c=>distance(c.actor,r.game.player)<(r.game.driven?2.15:.8)&&clearLine(c.actor,r.game.player))){r.status=s.rescueEnabled&&s.rescuesLeft>0?'detained':'eliminated';r.detained=r.status==='detained'?20:0;r.game.changing=null;r.game.player.speed=0;r.game.player.walk=0;s.stats.tags++;s.notice=r.human?'THEY TAGGED YOU · teammate still running':'TEAMMATE TAGGED · keep running';s.noticeTime=3;}}
  for(const r of s.runners){const target=s.runners.find(t=>t!==r&&rescuePossible(s,r,t));const controls=inputs.get(r.id);if(target&&controls?.assist&&!controls.driven&&!controls.sprint&&Math.hypot(controls.x,controls.z)<=.1){if(r.rescueTarget!==target.id){r.rescueHold=0;r.rescueTarget=target.id;}r.rescueHold+=dt;if(r.rescueHold>=3){target.status='active';target.detained=0;target.game.safety.egress=1.25;r.rescueHold=0;s.rescuesLeft--;s.stats.rescues++;s.notice='TEAMMATE FREE · MOVE!';s.noticeTime=3;}}else {r.rescueHold=0;r.rescueTarget=null;}}
  if(!s.runners.some(r=>r.status==='active')){s.status='ended';s.outcome='chasers';}else if(s.time<=0){s.status='ended';s.outcome='runners';}
 }
 syncSquadView(s);
}
// Adapter for the existing HUD/audio/character controls. No new solo rule path.
export function syncSquadView(s){const g=s.runners[0].game,contact=s.chasers[0].contacts.r0;g.status=s.status;g.countdown=s.countdown;g.grace=s.grace;g.time=s.time;g.bot=s.chasers[0].actor;g.seen=contact.seen;g.memory=contact.memory;g.extraChasers=s.chasers.slice(1).map(c=>({actor:c.actor,...c.contacts.r0}));g.outcome=s.outcome==='runners'?'escaped':s.outcome==='chasers'?'caught':null;if(s.noticeTime>0){g.notice=s.notice;g.noticeTime=s.noticeTime;}return g;}
export function squadScore(s){const active=s.runners.filter(r=>r.status==='active').length,detained=s.runners.filter(r=>r.status==='detained').length;return 'RUNNERS '+active+'/'+s.runners.length+' · TAGS '+s.stats.tags+(detained?' · DETAINED '+detained:'')+(s.rescueEnabled?' · RESCUES '+s.rescuesLeft:'');}
// Friendly status/direction is shared team information, not enemy tracking.
export function squadHint(s){const self=s.runners[0],target=s.runners.find(r=>r!==self&&r.status==='detained');
 if(target&&s.rescueEnabled&&s.rescuesLeft>0&&self.status==='active'){const p=self.game.player,t=target.game.player,a=Math.atan2(t.x-p.x,t.z-p.z)-(p.heading||0),sector=((Math.round(a/(Math.PI/2))%4)+4)%4;return 'ALLY NEEDS HELP · '+['AHEAD','RIGHT','BEHIND','LEFT'][sector]+' · '+Math.ceil(target.detained)+'s';}
 return s.runners.slice(1).map((r,i)=>'ALLY '+(i+1)+' '+(r.status==='active'?'RUNNING':r.status==='detained'?'DETAINED':'TAGGED')).join(' · ');
}
