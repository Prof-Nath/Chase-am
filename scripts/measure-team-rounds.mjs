// Deterministic reachability samples, not human playtesting or fun acceptance.
import {createSquad,tickSquad} from '../prototype-3d/squad.mjs';import {route,distance,blocked} from '../prototype-3d/rules.mjs';
export function sampleTeamRound(format='2v2',strategy='rest'){
 const s=createSquad(format,'first',1),points=strategy==='west'?[{x:-27,z:-32},{x:27,z:-32},{x:27,z:34},{x:-27,z:34}]:[{x:0,z:27},{x:0,z:34},{x:27,z:34},{x:27,z:-32},{x:-27,z:-32},{x:-27,z:34}];let goal=0,path=route(s.runners[0].game.player,points[0]),rested=false,steps=0;
 for(;steps<2600&&s.status!=='ended';steps++){const g=s.runners[0].game,p=g.player;let input={x:0,z:0,sprint:false};if(strategy==='rest'&&g.safety.zone&&!rested&&g.safety.remaining>1){/* use the public limited rest */}else{if(g.safety.zone)rested=true;while(path.length&&distance(p,path[0])<.06)path.shift();if(!path.length){goal=(goal+1)%points.length;path=route(p,points[goal]);}const n=path[0],d=n?distance(p,n):0,v=d?Math.min(1,d/(8.2*.05))/d:0;input={x:n?(n.x-p.x)*v:0,z:n?(n.z-p.z)*v:0,sprint:g.safety.egress>0||s.chasers.some(c=>distance(c.actor,p)<9)};}tickSquad(s,input,.05);if(blocked(p.x,p.z))throw Error('illegal movement');}
 return {format,strategy,outcome:s.outcome,timeRemaining:+s.time.toFixed(2),elapsedSeconds:+(steps*.05).toFixed(2),tags:s.stats.tags,reserveRemaining:+s.runners[0].game.safety.budget.toFixed(2),humanPlaytest:false};
}
if(import.meta.url===new URL(process.argv[1],'file:').href)for(const format of ['2v2','3v3'])for(const strategy of ['rest','west'])console.log(JSON.stringify(sampleTeamRound(format,strategy)));
