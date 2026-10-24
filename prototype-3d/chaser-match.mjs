// Playable offline Chaser. AI Runner reuses the team escape planner.
import {createMatch,advanceRunner,distance,clearLine} from './rules.mjs';
import {runnerInput} from './squad.mjs';
export function createChaserMatch(difficulty='street',rotation=0){
 const game=createMatch('chaser',difficulty,rotation),prey=createMatch('runner',difficulty,0);
 Object.assign(game.player,{x:0,z:-22});Object.assign(prey.player,{x:0,z:-15});game.bot=prey.player;
 const runner={id:'prey',status:'active',game:prey,nav:{path:[],goal:null,repath:0},goal:0,threat:null,threatTime:0};
 game.hunt={runner,simulation:{runners:[runner],chasers:[{actor:game.player}],elapsed:0,rescueEnabled:false}};
 return game;
}
export function tickChaserMatch(g,input,dt,{population=[]}={}){
 if(!['ready','running'].includes(g.status))return;dt=Math.max(0,Math.min(.05,dt));
 if(g.countdown>0){g.countdown=Math.max(0,g.countdown-dt);if(!g.countdown)g.status='running';return;}
 const grace=g.grace>0;g.grace=Math.max(0,g.grace-dt);
 advanceRunner(g,input,dt,{population});
 const {runner,simulation}=g.hunt;simulation.elapsed+=dt;
 if(input.opponentVehicle){Object.assign(g.bot,{x:input.opponentVehicle.x,z:input.opponentVehicle.z,heading:input.opponentVehicle.heading||0,speed:Math.abs(input.opponentVehicle.speed||0),walk:0});}
 else {const ai=runnerInput(simulation,runner,dt,population);runner.game.status='running';runner.game.countdown=0;advanceRunner(runner.game,ai,dt,{population});}
 g.seen=distance(g.player,g.bot)<22&&clearLine(g.player,g.bot);
 if(!grace){g.time=Math.max(0,g.time-dt);
  // A moving vehicle cannot tag: brake, dismount, and make contact on foot.
  if(!input.driven&&distance(g.player,g.bot)<.85&&clearLine(g.player,g.bot)){g.status='ended';g.outcome='tagged';}
  else if(g.time<=0){g.status='ended';g.outcome='runner-escaped';}
 }
}
