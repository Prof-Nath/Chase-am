import test from 'node:test';import assert from 'node:assert/strict';
import {createPopulation,tickPopulation} from '../population.mjs';import {blocked,createMatch,route} from '../rules.mjs';
test('shopper, commuter and resident routines use reachable routes and remain out of walls',()=>{
 const pop=createPopulation(),s=createMatch('explore');s.status='running';s.countdown=0;const visited=pop.map(p=>new Set([p.destination]));
 for(const p of pop)for(const q of p.routine.points)assert.equal(blocked(q.x,q.z),false);
 for(const p of pop)for(let i=0;i<p.routine.points.length;i++)assert.ok(route(p.routine.points[i],p.routine.points[(i+1)%p.routine.points.length]).length);
 for(let f=0;f<7200;f++){tickPopulation(pop,s,.05);pop.forEach((p,i)=>{assert.equal(blocked(p.x,p.z),false,p.role);p.routine.points.forEach((q,j)=>{if(Math.hypot(p.x-q.x,p.z-q.z)<.2)visited[i].add(j);});});}
 for(let i=0;i<4;i++)assert.equal(visited[i].size,3,'each moving neighbour reaches all routine destinations');
 assert.equal(pop[4].activity,'trade');assert.equal(pop[5].activity,'trade');assert.equal(pop.length,6);
});
test('countdown, pause and outcomes freeze population without spawning new actors',()=>{
 const pop=createPopulation(),s=createMatch();const before=JSON.stringify(pop);tickPopulation(pop,s,.05);assert.equal(JSON.stringify(pop),before);s.status='paused';tickPopulation(pop,s,.05);assert.equal(JSON.stringify(pop),before);s.status='ended';tickPopulation(pop,s,.05);assert.equal(JSON.stringify(pop),before);
});
