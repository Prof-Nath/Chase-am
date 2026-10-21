// Public-information scripted policies, not human gameplay acceptance.
import {createSquad,tickSquad,syncSquadView} from '../prototype-3d/squad.mjs';
import {distance,route,clearLine,blocked} from '../prototype-3d/rules.mjs';
import {createPopulation,tickPopulation} from '../prototype-3d/population.mjs';
import {safeZones} from '../prototype-3d/safe-zones.mjs';import {hideZones,changingPoints} from '../prototype-3d/world-data.mjs';import {requestChange} from '../prototype-3d/disguise.mjs';
const points=[{x:0,z:34},{x:27,z:34},{x:27,z:-32},{x:-27,z:-32},{x:-27,z:34},{x:0,z:8},{x:-27,z:8},{x:27,z:8},{x:13,z:4},{x:-23,z:-12}];
export function auditRound(format,difficulty,policy,{rotation=1,rescue=policy==='cover',observe=null}={}){
 const s=createSquad(format,difficulty,rotation,{rescue}),pop=createPopulation(),r=s.runners[0],g=r.game;let path=[],goal=0,nextDecision=0,threat=[],memory=0,taggedAt=null,travel=0,stopped=0,exhausted=0,protectedTime=0,blended=0,hideTime=0,previous={...g.player};
 for(let step=0;step<3300&&s.status!=='ended';step++){
  const dt=.05,p=g.player,visible=s.chasers.filter(c=>distance(c.actor,p)<22&&clearLine(p,c.actor));if(visible.length){threat=visible.map(c=>({...c.actor}));memory=2.5;}else memory=Math.max(0,memory-dt);nextDecision-=dt;let input={x:0,z:0};
  if(r.status==='active'){
   if(g.safety.zone&&g.stamina<.98&&g.safety.remaining>2){path=[];nextDecision=0;}
   else {
    if(policy==='circuit'){while(path.length&&distance(p,path[0])<.12)path.shift();if(!path.length){path=route(p,points[goal%5]);goal++;}}
    else if(nextDecision<=0||!path.length){let choices=points.filter(t=>distance(t,p)>6).sort((a,b)=>distance(a,p)-distance(b,p)).slice(0,5);if(g.stamina<.4&&g.safety.cooldown<=0&&g.safety.budget>0&&g.safety.visits<2)choices.push(...safeZones.filter(z=>g.safety.activeIds.includes(z.id)));if(policy==='cover'&&!visible.length)choices.push(...hideZones,...changingPoints);let best=-Infinity;
     for(const target of choices){const candidate=route(p,target);if(candidate.length<2)continue;const probe=candidate[Math.min(candidate.length-1,10)],known=memory>0?threat:[],danger=known.length?Math.min(...known.map(c=>distance(c,probe))):10,cover=known.length&&known.every(c=>!clearLine(c,candidate.at(-1)))?7:0,rest=target.id&&g.safety.activeIds.includes(target.id)&&g.stamina<.4?12:0,score=danger+cover+rest-candidate.length*.1;if(score>best){best=score;path=candidate;}}nextDecision=2;
    }
    while(path.length&&distance(p,path[0])<.12)path.shift();const n=path[0],d=n?distance(p,n):0,sprint=visible.some(c=>distance(c.actor,p)<8)&&g.stamina>.2&&!g.exhausted,speed=sprint?8.2:g.blend?1.4:4.8,v=d?Math.min(1,d/(speed*dt))/d:0;input={x:n?(n.x-p.x)*v:0,z:n?(n.z-p.z)*v:0,sprint};
   }
   if(policy==='cover'){if(!visible.length&&g.player.outfit===0&&changingPoints.some(t=>distance(t,p)<t.r))requestChange(g);g.blend=!visible.length&&(hideZones.some(h=>distance(h,p)<h.r)||g.disguiseTime>0&&pop.filter(n=>distance(n,p)<6.5).length>=2);if(g.changing)input={x:0,z:0};}
   const ally=rescue&&s.runners.find(a=>a!==r&&a.status==='detained');if(ally&&distance(p,ally.game.player)<1.5)input={x:0,z:0,assist:true};
  }
  tickSquad(s,input,dt,{population:pop});tickPopulation(pop,syncSquadView(s),dt);observe?.(s,step);if(r.status!=='active'&&taggedAt===null)taggedAt=+s.elapsed.toFixed(2);
  if(s.countdown===0&&r.status==='active'){const d=distance(previous,p);travel+=d;if(d<.005)stopped+=dt;if(g.exhausted)exhausted+=dt;if(g.safety.zone)protectedTime+=dt;if(g.disguiseEffective)blended+=dt;if(g.blend)hideTime+=dt;}previous={...p};for(const a of s.runners)if(blocked(a.game.player.x,a.game.player.z))throw Error('Runner collision');for(const c of s.chasers)if(blocked(c.actor.x,c.actor.z))throw Error('Chaser collision');
 }
 return {format,difficulty,policy,rescue,rotation,outcome:s.outcome,remaining:+s.time.toFixed(2),humanTaggedAt:taggedAt,tags:s.stats.tags,rescues:s.stats.rescues,travel:+travel.toFixed(1),stopped:+stopped.toFixed(1),exhausted:+exhausted.toFixed(1),protected:+protectedTime.toFixed(1),blended:+blended.toFixed(1),hiding:+hideTime.toFixed(1),changes:g.stats.changes,ai:s.runners.slice(1).map(a=>({status:a.status,changes:a.game.stats.changes,visits:a.game.safety.visits})),humanAcceptance:false};
}
if(process.argv[1]===import.meta.filename)for(const format of ['2v2','3v3'])for(const difficulty of ['first','street'])for(const policy of (process.env.CHASE_POLICIES||'circuit,adaptive,cover').split(','))console.log(JSON.stringify(auditRound(format,difficulty,policy)));
