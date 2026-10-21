import test from 'node:test';import assert from 'node:assert/strict';
import {createMatch,tick,move,distance,route,setMatchVehicles} from '../rules.mjs';
import {safeZones,captureProtected} from '../safe-zones.mjs';
import {createWayfinder} from '../wayfinding.mjs';
import {bounds,interiors,destinations} from '../world-data.mjs';
import {createVehicleLab,interactVehicle,tickVehicleLab} from '../vehicle-lab.mjs';
import {createChaserMatch,tickChaserMatch} from '../chaser-match.mjs';
test('follow actual wayfinder from all rotating spawns to usable rest without backward guidance',()=>{
 for(let rotation=0;rotation<4;rotation++){
  setMatchVehicles([]);const g=createMatch('safe','street',rotation,{variety:true}),find=createWayfinder();g.countdown=0;g.status='running';
  // Keep the opponent away while checking route activation independently of pursuit.
  for(let n=0;n<1600&&!captureProtected(g);n++){
   const cue=find(g,0);assert.equal(cue.kind,'route');const old={...g.player};
   const step=Math.min(.16,distance(g.player,cue.path[1]));move(g.player,Math.sin(cue.angle)*step,Math.cos(cue.angle)*step);
   assert.ok(distance(old,g.player)>.001,'route must not stick at a wall');
   g.bot={x:75,z:75,walk:0,heading:0};g.grace=100;tick(g,{x:0,z:0},.05);
  }
  assert.ok(captureProtected(g),'directions reach active rest '+rotation);assert.ok(safeZones.some(z=>z.id===g.safety.zone));
 }
});
test('district has more than twice the original area, with connected useful interior destinations',()=>{
 assert.ok(bounds.x*bounds.z*4>11648*2);assert.ok(interiors.length>=7);
 for(const p of destinations)assert.ok(route({x:0,z:-15},p).length,p.name);
});
test('vehicle movement preserves match time, cannot regenerate stamina and remains capturable',()=>{
 const g=createMatch('safe'),fleet=createVehicleLab();g.status='running';g.countdown=0;g.grace=0;g.player=fleet.actor;Object.assign(g.player,{x:0,z:-9});interactVehicle(fleet);assert.ok(fleet.vehicleId);g.stamina=.4;
 for(let n=0;n<10;n++){tickVehicleLab(fleet,{throttle:1},.05);g.bot={x:70,z:70,heading:0,walk:0};tick(g,{x:0,z:0,driven:true},.05);}
 assert.ok(g.time<120);assert.equal(g.stamina,.4);g.bot={...g.player,x:g.player.x+1.4};tick(g,{x:0,z:0,driven:true},.05);assert.equal(g.outcome,'caught');
});
test('Chaser must dismount to tag; timeout still lets Runner win',()=>{
 const g=createChaserMatch();g.status='running';g.countdown=0;g.grace=0;Object.assign(g.player,g.bot);tickChaserMatch(g,{x:0,z:0,driven:true},.01);assert.equal(g.status,'running');
 Object.assign(g.player,g.bot);tickChaserMatch(g,{x:0,z:0},.01);assert.equal(g.outcome,'tagged');
 const timeout=createChaserMatch();timeout.status='running';timeout.countdown=0;timeout.grace=0;timeout.time=.01;tickChaserMatch(timeout,{x:0,z:0},.05);assert.equal(timeout.outcome,'runner-escaped');
});
