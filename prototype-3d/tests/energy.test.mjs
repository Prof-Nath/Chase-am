import test from 'node:test';import assert from 'node:assert/strict';
import {chaseFeedback,cameraEnergy} from '../feedback.mjs';
import {createMatch,tick,distance,blocked,setMatchVehicles} from '../rules.mjs';
import {kekes,bounds} from '../world-data.mjs';
test('head start keeps moving runner inside initial chaser sensing range and pursuit begins',()=>{
 const s=createMatch();s.status='running';s.countdown=0;for(let i=0;i<180;i++)tick(s,{x:0,z:1,sprint:false},1/60);
 assert.ok(s.grace===0);assert.ok(s.seen);assert.ok(s.bot.z>-22);assert.ok(distance(s.bot,s.player)<22);
});
test('default run, sprint and blocked motion report actual speed',()=>{
 const run=createMatch('explore'),sprint=createMatch('explore');for(const s of [run,sprint]){s.status='running';s.countdown=0;}
 tick(run,{x:0,z:1,sprint:false},.05);tick(sprint,{x:0,z:1,sprint:true},.05);assert.ok(run.player.speed>4.7);assert.ok(sprint.player.speed>8);assert.ok(sprint.player.walk>run.player.walk);
 run.player.z=bounds.z-.36;for(let i=0;i<20;i++)tick(run,{x:0,z:1,sprint:false},.05);assert.ok(run.player.speed<.001);assert.equal(run.player.walk,0);
});
test('feedback suppresses alerts in head start/exploration and never exposes coordinates',()=>{
 const s=createMatch();s.status='running';s.countdown=0;s.bot={...s.player};assert.equal(chaseFeedback(s).level,0);s.grace=0;s.seen=true;const f=chaseFeedback(s);assert.equal(f.level,3);assert.equal(f.callout,'I SEE AM!');assert.ok(!('x'in f)&&!('z'in f)&&!('distance'in f));s.mode='explore';assert.equal(chaseFeedback(s).level,0);
 assert.equal(cameraEnergy(8.2,true).fov,.95);assert.ok(cameraEnergy(8.2).fov>.95);assert.ok(cameraEnergy(200).fov<=1.05);
});
test('two match keke have legal approaches near spawn and the junction',()=>{
 setMatchVehicles(kekes);assert.equal(kekes.length,2);assert.ok(distance(kekes[0],createMatch().player)<8);for(const v of kekes){assert.equal(v.drivable,true);assert.equal(blocked(v.x,v.z),true);assert.equal(blocked(v.x-1.7,v.z),false);}setMatchVehicles([]);
});
