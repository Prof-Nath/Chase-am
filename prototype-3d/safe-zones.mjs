// Safe Zones are temporary capture protection, distinct from hiding/camouflage.
export const safeZones=[
 {id:'unity-rest',name:'UNITY COMMUNITY REST',x:0,z:27,r:3.2,exits:[{x:0,z:22},{x:4.8,z:30}]},
 {id:'west-rest',name:'AYO LANE REST',x:-27,z:-12,r:3,exits:[{x:-27,z:-17},{x:-23,z:-12}]},
 {id:'junction-rest',name:'JUNCTION REST',x:27,z:29,r:3,exits:[{x:27,z:24},{x:23,z:30}]},
];
export const safeLimits={stay:18,total:24,cooldown:40,egress:1.25,visits:2};
const d=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
export function createSafety(enabled=false,rotation=0){const inactive=((Math.trunc(rotation)%3)+3)%3;return {enabled,activeIds:safeZones.filter((_,i)=>i!==inactive).map(z=>z.id),zone:null,remaining:0,budget:safeLimits.total,cooldown:0,egress:0,visits:0,mustLeave:null};}
export function tickSafety(state,dt,{inVehicle=false}={}){
 const s=state.safety;if(!s?.enabled||state.status!=='running'||state.countdown>0)return;
 s.cooldown=Math.max(0,s.cooldown-dt);s.egress=Math.max(0,s.egress-dt);
 const inside=!inVehicle&&safeZones.find(z=>d(z,state.player)<=z.r);
 if(s.mustLeave&&inside?.id!==s.mustLeave)s.mustLeave=null;
 if(s.zone){
  if(inside?.id!==s.zone){leave(s);}
  else {const used=Math.min(dt,s.remaining,s.budget);s.remaining=Math.max(0,s.remaining-used);s.budget=Math.max(0,s.budget-used);state.stamina=Math.min(1,state.stamina+dt*.55);
   if(s.remaining<=1e-8||s.budget<=1e-8){s.mustLeave=s.zone;leave(s);state.notice='SAFE TIME UP · GO!';state.noticeTime=2;}}
 }else if(inside&&s.activeIds.includes(inside.id)&&!s.mustLeave&&s.cooldown<=0&&s.budget>1e-8&&s.visits<safeLimits.visits){
  s.zone=inside.id;s.remaining=Math.min(safeLimits.stay,s.budget);const used=Math.min(dt,s.remaining,s.budget);s.remaining-=used;s.budget-=used;state.stamina=Math.min(1,state.stamina+dt*.55);s.visits++;state.notice='SAFE FOR NOW · plan your exit';state.noticeTime=2;
 }
}
function leave(s){s.zone=null;s.remaining=0;s.cooldown=safeLimits.cooldown;s.egress=safeLimits.egress;}
export function captureProtected(state){return !!state.safety?.enabled&&(!!state.safety.zone||state.safety.egress>0);}
export function safetyFeedback(state){
 const s=state.safety;if(!s?.enabled)return {kind:'off',label:'CLASSIC · NO SAFE ZONES'};
 if(s.zone)return {kind:'protected',label:'SAFE · '+Math.ceil(s.remaining)+'s · '+Math.ceil(s.budget)+'s total left'};
 if(s.egress>0)return {kind:'egress',label:'LEAVE NOW · EXIT GRACE'};
 if(s.visits>=safeLimits.visits)return {kind:'spent',label:'REST VISITS USED · KEEP RUNNING'};
 if(s.budget<=1e-8)return {kind:'spent',label:'SAFE RESERVE USED · KEEP RUNNING'};
 if(s.cooldown>0)return {kind:'cooldown',label:'REST COOLDOWN · '+Math.ceil(s.cooldown)+'s'};
 const near=safeZones.some(z=>s.activeIds.includes(z.id)&&d(z,state.player)<=z.r+7);
 return {kind:near?'nearby':'ready',label:near?'SAFE ZONE NEARBY · ◇ +':'SAFE ZONES READY · LOOK FOR ◇ +'};
}
