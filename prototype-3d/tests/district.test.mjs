import test from 'node:test';import assert from 'node:assert/strict';
import {bounds,hideZones,compounds,interiors,compoundWalls,compoundGateParts} from '../world-data.mjs';
import {blocked,route,clearLine,move} from '../rules.mjs';
const destinations=[{x:0,z:-32},{x:-27,z:-32},{x:-27,z:34},{x:27,z:34},{x:27,z:-32},{x:-34,z:-11},{x:-16,z:-36},{x:34,z:13},{x:23,z:29},{x:13,z:-7}];
test('expanded district destinations are connected beyond the original navigation grid',()=>{
 assert.equal(bounds.x*2*bounds.z*2,28208);
 for(const target of destinations){assert.equal(blocked(target.x,target.z),false,JSON.stringify(target));const path=route({x:0,z:-15},target);assert.ok(path.length>0,'no route '+JSON.stringify(target));
 let previous={x:0,z:-15};for(const next of path){assert.ok(clearLine(previous,next,.36,false));previous=next;}}
});
test('hiding zones have legal reachable centres and courtyard gates remain open',()=>{
 for(const h of hideZones){assert.equal(blocked(h.x,h.z),false,h.label);assert.ok(route({x:0,z:-15},h).length>0,h.label);}
 for(const c of compounds){const front=c.z+c.d/2;const p={x:c.x,z:front+1};move(p,0,-2);assert.ok(p.z<front-.8);assert.ok(compoundWalls(c).length===5);assert.ok(compoundGateParts(c).length===4);}
});
test('new perimeter and roadside objects stop movement',()=>{
 for(const p of [{x:39,z:0},{x:22,z:-31},{x:-20,z:-8}]){const actor={x:p.x-.8,z:p.z};move(actor,2,0);assert.equal(blocked(actor.x,actor.z),false);if(p.x!==39)assert.ok(actor.x<p.x);}
 const a={x:0,z:43};move(a,0,5);assert.ok(a.z<bounds.z);
});

test('both doors of each new interior are reachable and lead to a walkable room',()=>{for(const b of interiors){assert.ok(route({x:0,z:-15},b).length>0,b.id);for(const side of [-1,1]){const a={x:b.x,z:b.z+side*(b.d/2+1)};move(a,0,-side*2);assert.ok(Math.abs(a.z-b.z)<b.d/2,b.id+' blocked entrance');}}});
