import {route,distance,clearLine} from './rules.mjs';
import {safeZones} from './safe-zones.mjs';
import {destinations} from './world-data.mjs';
export function createWayfinder(){let cached=null,key='',origin=null;
 return (state,yaw=0,target='safe')=>{
 const s=state.safety,inside=s?.zone&&safeZones.find(z=>z.id===s.zone);
 if(inside)return {kind:'inside',label:inside.name+' · '+Math.ceil(s.remaining)+'s · stamina recovering',path:[],distance:0,angle:0,target:inside};
 const available=!!s?.enabled&&s.cooldown<=0&&s.budget>0&&s.visits<2&&!s.mustLeave;
 const candidates=target==='safe'?(available?safeZones.filter(z=>s.activeIds.includes(z.id)):[]):destinations.filter(z=>z.name===target);
 const signature=candidates.map(z=>z.id||z.name).join('|');
 if(signature!==key||!origin||distance(origin,state.player)>2){key=signature;origin={...state.player};cached=null;
 for(const point of candidates){const path=route(state.player,point);if(!path.length)continue;
 let length=0;for(let i=1;i<path.length;i++)length+=distance(path[i-1],path[i]);
 if(!cached||length<cached.distance)cached={target:point,path,distance:length};}
 }
 if(!cached)return {kind:'unavailable',label:target==='safe'?(s?.cooldown>0?'REST REOPENS IN '+Math.ceil(s.cooldown)+'s':s?.enabled?'NO REST AVAILABLE':'CHOOSE A DESTINATION IN THE MENU'):'NO WALKABLE ROUTE',path:[],angle:0};
 // Advance from the nearest remaining node, never a node behind the player.
 let closest=0;for(let i=1;i<cached.path.length;i++)if(distance(cached.path[i],state.player)<distance(cached.path[closest],state.player))closest=i;
 const path=[{x:state.player.x,z:state.player.z},...cached.path.slice(closest+1)];
 if(path.length===1)path.push(cached.target);
 let length=0;for(let i=1;i<path.length;i++)length+=distance(path[i-1],path[i]);
 const lookAhead=path[Math.min(2,path.length-1)],next=clearLine(state.player,lookAhead,.36,false)?lookAhead:path[1],angle=Math.atan2(next.x-state.player.x,next.z-state.player.z)-yaw;
 return {...cached,path,distance:length,angle,kind:'route',label:(cached.target.name||'DESTINATION')+' · '+Math.ceil(length)+'m via streets'};
 };
}
