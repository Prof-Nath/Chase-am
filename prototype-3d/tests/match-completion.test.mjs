import test from 'node:test';import assert from 'node:assert/strict';
import {createMatch,tick,route,distance,blocked,clearLine,chasers} from '../rules.mjs';
test('experimental two-chaser round can finish with finite stamina and legal movement',()=>{
 const s=createMatch('duo','street',1),points=[{x:0,z:34},{x:27,z:34},{x:27,z:-32},{x:-27,z:-32},{x:-27,z:34}];let goal=0,path=route(s.player,points[0]);
 for(let frame=0;frame<7000&&s.status!=='ended';frame++){while(path.length&&distance(s.player,path[0])<.04)path.shift();if(!path.length){goal=(goal+1)%points.length;path=route(s.player,points[goal]);}const t=path[0];let input={x:0,z:0};if(t){const d=distance(t,s.player),v=Math.min(1,d/(.02*8.2));input={x:(t.x-s.player.x)/d*v,z:(t.z-s.player.z)/d*v,sprint:chasers(s).some(c=>c.brain.seen||distance(c.actor,s.player)<8)};}tick(s,input,.02);assert.ok(s.stamina>=0&&s.stamina<=1);assert.equal(blocked(s.player.x,s.player.z),false);for(const c of chasers(s))assert.equal(blocked(c.actor.x,c.actor.z),false);}
 assert.equal(s.outcome,'escaped');assert.equal(s.time,0);assert.ok(s.safety.budget>=0);assert.ok(s.safety.visits<=2);
});
test('both difficulties capture an idle runner; rematch restores timer, clothing and identity',()=>{
 for(const difficulty of ['first','street']){const s=createMatch('runner',difficulty);for(let i=0;i<1800&&s.status!=='ended';i++)tick(s,{x:0,z:0},.02);assert.equal(s.outcome,'caught');const fresh=createMatch('runner',difficulty);assert.equal(fresh.time,difficulty==='first'?90:120);assert.equal(fresh.player.outfit,0);assert.deepEqual(fresh.knownOutfits,[0]);assert.equal(fresh.stats.changes,0);}
});
test('a scripted runner completes full-duration rounds using streets and finite sprint stamina',()=>{
 // This driver knows opponent distance for choosing sprint. It is not a human
 // gameplay, fun/balance, graphics or physical-device acceptance test.
 const points=[{x:0,z:34},{x:27,z:34},{x:27,z:-32},{x:-27,z:-32},{x:-27,z:34}];
 for(const difficulty of ['street','first']){const s=createMatch('runner',difficulty);let goal=0,path=route(s.player,points[0]);
  for(let frame=0;frame<7000&&s.status!=='ended';frame++){
   while(path.length&&distance(s.player,path[0])<.04)path.shift();if(!path.length){goal=(goal+1)%points.length;path=route(s.player,points[goal]);}
   const t=path[0];let input={x:0,z:0};if(t){const d=distance(t,s.player),v=Math.min(1,d/(.02*8.2));input={x:(t.x-s.player.x)/d*v,z:(t.z-s.player.z)/d*v,sprint:s.seen||distance(s.bot,s.player)<11};}
   tick(s,input,.02);assert.equal(blocked(s.player.x,s.player.z),false);assert.equal(blocked(s.bot.x,s.bot.z),false);assert.ok(s.stamina>=0&&s.stamina<=1);
  }
  assert.equal(s.outcome,'escaped',difficulty);assert.equal(s.time,0);
 }
});
test('thin poles no longer flicker recognition while structural walls still block sight',()=>{
 assert.equal(clearLine({x:22,z:-10},{x:22,z:-8}),true);
 assert.equal(clearLine({x:13,z:-11.2},{x:13,z:-7}),false);
});
