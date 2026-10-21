import test from 'node:test';import assert from 'node:assert/strict';
import {createMatch,tick,chasers,blocked,route,distance} from '../rules.mjs';
import {safeZones,tickSafety,captureProtected,safetyFeedback} from '../safe-zones.mjs';
import {roomConfig,canTakeRole,teamOutcome,canRescue} from '../team-rules.mjs';
const still={x:0,z:0};
function running(mode='safe'){const s=createMatch(mode,'street',1);s.status='running';s.countdown=0;s.grace=0;return s;}
test('Safe Zones are reachable, rotate, notify near entry and leave classic hiding unprotected',()=>{
 for(const z of safeZones){assert.equal(blocked(z.x,z.z),false);for(const e of z.exits){assert.equal(blocked(e.x,e.z),false);assert.ok(route(z,e).length);}}
 const s=running(),z=safeZones.find(z=>s.safety.activeIds.includes(z.id));Object.assign(s.player,{x:z.x,z:z.z-6});assert.equal(safetyFeedback(s).kind,'nearby');assert.equal(captureProtected(s),false);Object.assign(s.player,z);tickSafety(s,.05);assert.equal(s.safety.zone,z.id);assert.equal(captureProtected(s),true);assert.equal(safetyFeedback(s).kind,'protected');
 const classic=createMatch();classic.blend=true;classic.player={x:13,z:-7};assert.equal(captureProtected(classic),false);assert.notDeepEqual(createMatch('safe','street',0).safety.activeIds,createMatch('safe','street',1).safety.activeIds);
});
test('protected contact cannot capture; rest restores stamina while the round timer still runs',()=>{
 const s=running(),z=safeZones[0];Object.assign(s.player,z);Object.assign(s.bot,z);s.stamina=.1;tick(s,still,.05);assert.equal(s.status,'running');assert.ok(captureProtected(s));for(let i=0;i<40;i++)tick(s,still,.05);assert.ok(s.stamina>.95);assert.ok(s.time<118.1);assert.ok(s.safety.remaining<17);assert.ok(distance(s.bot,s.player)>1,'chaser approaches public exits');
});
test('stay expires, egress ends, idle re-entry is forbidden and capture resumes',()=>{
 const s=running(),z=safeZones[0];Object.assign(s.player,z);tickSafety(s,.05);for(let i=0;i<361;i++)tickSafety(s,.05);assert.equal(s.safety.zone,null);assert.ok(s.safety.cooldown>39);assert.ok(captureProtected(s));for(let i=0;i<30;i++)tickSafety(s,.05);assert.equal(captureProtected(s),false);
 for(let i=0;i<850;i++)tickSafety(s,.05);assert.equal(s.safety.zone,null,'standing in zone after cooldown never auto-protects');Object.assign(s.bot,s.player);tick(s,still,.02);assert.equal(s.outcome,'caught');
});
test('two visits cannot refill finite protection; no infinite match or paused clock exploit',()=>{
 const s=running(),z=safeZones[0];Object.assign(s.player,z);tickSafety(s,.05);for(let i=0;i<360;i++)tickSafety(s,.05);Object.assign(s.player,{x:z.x,z:z.z-5});for(let i=0;i<820;i++)tickSafety(s,.05);Object.assign(s.player,z);tickSafety(s,.05);assert.ok(s.safety.remaining<=6.01);for(let i=0;i<130;i++)tickSafety(s,.05);assert.ok(s.safety.budget<.001);assert.equal(s.safety.visits,2);
 s.status='paused';const copy=JSON.stringify(s.safety);tick(s,still,.05);assert.equal(JSON.stringify(s.safety),copy);s.status='running';s.time=.01;Object.assign(s.bot,{x:-27,z:-32});tick(s,still,.02);assert.equal(s.outcome,'escaped');assert.equal(s.time,0);
});
test('two chasers hold independent hidden memories and report only actual sightings',()=>{
 const s=running('duo');Object.assign(s.player,{x:13,z:-7});s.blend=true;Object.assign(s.bot,{x:-23,z:-22});Object.assign(s.extraChasers[0].actor,{x:27,z:34});tick(s,still,.05);assert.ok(chasers(s).every(c=>!c.brain.seen&&c.brain.lastKnown===null));assert.equal(s.lastReport,null);
 Object.assign(s.player,{x:0,z:0});s.blend=false;Object.assign(s.extraChasers[0].actor,{x:0,z:-5});tick(s,still,.05);assert.equal(s.extraChasers[0].seen,true);assert.equal(s.seen,false);assert.equal(s.source,'radio');assert.ok(s.memory<=1.2);assert.notStrictEqual(s.lastKnown,s.extraChasers[0].lastKnown);
 const report={...s.lastKnown};Object.assign(s.player,{x:23,z:-22});for(let i=0;i<30;i++)tick(s,still,.05);assert.deepEqual(s.lastKnown,report,'radio does not update hidden player coordinates');
});
test('either opponent can tag and both navigate without walking through the district',()=>{
 const s=running('duo');Object.assign(s.bot,{x:27,z:34});Object.assign(s.extraChasers[0].actor,{x:0,z:-15.7});tick(s,still,.02);assert.equal(s.outcome,'caught');
 const t=running('duo');t.player={...t.player,x:13,z:-7};for(let i=0;i<800&&t.status!=='ended';i++){tick(t,still,.02);for(const c of chasers(t))assert.equal(blocked(c.actor.x,c.actor.z),false);}assert.ok(t.time<120);
});
test('room formats support 2, 4 and 6 humans without forcing six; team/rescue contracts terminate',()=>{
 for(const [format,n] of [['1v1',2],['2v2',4],['3v3',6]]){const c=roomConfig(format);assert.equal(c.maxHumans,n);const members=[];for(let i=0;i<n/2;i++){assert.ok(canTakeRole(c,members,'runner'));members.push({role:'runner'});}assert.equal(canTakeRole(c,members,'runner'),false);assert.ok(canTakeRole(c,members,'chaser'));}
 assert.throws(()=>roomConfig('4v4'));const team=[{role:'runner',status:'caught'},{role:'runner',status:'active'}];assert.equal(teamOutcome(team,1),null);assert.equal(teamOutcome(team,0),'runners');team[1].status='caught';assert.equal(teamOutcome(team,10),'chasers');team[1].status='escaped';assert.equal(teamOutcome(team,5,'hybrid'),'runners');
 const rescue={enabled:true,rescuesLeft:1,time:20,actor:{role:'runner',status:'active',x:0,z:0},target:{role:'runner',status:'caught',x:1,z:0},hold:3,lineOfSight:true};assert.equal(canRescue(rescue),true);assert.equal(canRescue({...rescue,lineOfSight:false}),false);assert.equal(canRescue({...rescue,chasers:[{x:1,z:1}]}),false);assert.equal(canRescue({...rescue,rescuesLeft:0}),false);
});
