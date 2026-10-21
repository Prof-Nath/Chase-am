// Renderer/audio-neutral tension signals. No opponent coordinates are exposed.
export function chaseFeedback(match){
 const active=match.mode!=='explore'&&match.status==='running'&&match.grace<=0;
 const others=[{actor:match.bot,brain:match},...(match.extraChasers||[]).map(c=>({actor:c.actor,brain:c}))],seen=others.some(c=>c.brain.seen),memory=others.some(c=>c.brain.memory>0);
 const d=Math.min(...others.map(c=>Math.hypot(match.player.x-c.actor.x,match.player.z-c.actor.z)));
 const protectedNow=!!match.safety?.zone||match.safety?.egress>0;
 const level=!active||protectedNow?0:d<7?3:d<15?2:seen||memory?1:0;
 return {level,active,seen:active&&seen,label:protectedNow?'SAFE FOR NOW · PLAN YOUR EXIT':!active?'STREET CLEAR':level===3?'RUN O! · CHASER CLOSE':level===2?'CHASER NEARBY':level===1?'KEEP MOVING':'STREET CLEAR',
  callout:!active?'':seen?'I SEE AM!':memory?'LOSE AM · USE A CORNER':level>=2?'RUN! KEEP YOUR EYES ON THE STREET':'',
  tempo:match.mode==='explore'||protectedNow?92:level>=3?144:level>=2?132:120};
}
export function cameraEnergy(speed,reduced=false){const t=reduced?0:Math.max(0,Math.min(1,(speed-4.7)/3.5));return {fov:.95+t*.10,length:6.3+t*.55,lift:t*.08};}
