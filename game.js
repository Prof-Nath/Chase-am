/* CHASE AM! — Offline-first experimental vertical slice.
   Original 2D rendering, no paid services, no real brands, no tracking.
   Copyright (c) 2026 THE BLUES. All rights reserved. */
(() => {
'use strict';
const $=id=>document.getElementById(id);
const canvas=$('game');
let ctx=canvas.getContext('2d',{alpha:false});
const WORLD={w:1850,h:1340},TAU=Math.PI*2,COLORS=['#e9b77c','#d76f64','#77bbac','#8d9bcf','#d8a5d9','#83ae72','#edcb63','#e5a88e'];
// Fictional inventory only. Commercial locations require approval and disclosure.
const sponsorLocations=Object.freeze([{id:'sabi-mart',name:'SABI MART',fictional:true,
  sponsored:false,approved:false,disclosure:'FICTIONAL SHOP · DEMO',x:1000,y:652,w:330,h:249}]);
const shop=sponsorLocations[0];
const blocks=[],hideZones=[],changeSpots=[],visitSpots=[];
const box=(x,y,w,h)=>({x,y,w,h});
const add=(x,y,w,h)=>blocks.push(box(x,y,w,h));
// Open-air market stalls and covered tables
[[115,138,92,55],[240,138,106,55],[379,138,105,55],[115,275,106,55],[258,275,92,55],[388,275,99,55],
 [75,702,310,210],[460,1060,285,190],[1235,1054,310,205],[1468,124,280,226],[930,140,205,195],
 [1552,695,224,190]].forEach(r=>add(...r));
// Visit-able supermarket: wall segments leave a doorway along north edge.
add(shop.x,shop.y,123,17);add(shop.x+204,shop.y,126,17);
add(shop.x,shop.y,17,shop.h);add(shop.x+shop.w-17,shop.y,17,shop.h);
add(shop.x,shop.y+shop.h-17,shop.w,17);
[[1035,728,82,19],[1215,728,75,19],[1035,795,82,20],[1215,795,75,20]].forEach(r=>add(...r));
// Misc freestanding obstacles, including street vending carts.
[[510,335,44,26],[570,880,72,30],[800,272,75,30],[1500,465,86,28],[1540,958,68,27],[360,580,72,28]].forEach(r=>add(...r));
hideZones.push({x:198,y:355,r:60,title:'market crowd'},{x:510,y:355,r:52,title:'stall corner'},
{x:568,y:735,r:65,title:'shade tree'},{x:1174,y:778,r:60,title:'supermarket shelves'},
{x:1512,y:926,r:72,title:'bus stop'},{x:858,y:1192,r:70,title:'compound wall'});
changeSpots.push({x:526,y:236,r:93,title:'FITTING STALL'},{x:1164,y:704,r:83,title:'SABI MART WARDROBE'});
visitSpots.push({x:1165,y:704,r:118,title:shop.name});

const state={status:'menu',role:'runner',time:150,countdown:3,grace:3,score:0,stamina:1,disguise:0,disguiseCooldown:0,disguiseTime:0,blending:false,exhausted:false,
player:null,bot:null,npcs:[],keys:new Set(),touchSprint:false,touchBlend:false,joy:{x:0,y:0,pointer:null},
cam:{x:800,y:660},scale:1,width:1,height:1,dpr:1,botPath:[],botPathCooldown:0,botLastKnown:null,botSearch:0,botWander:0,botTarget:null,botMode:'patrol',botRecognizes:false,runnerThreat:null,runnerMemory:0,botStamina:1,botExhausted:false,alert:'',toastUntil:0,lastTime:0};

const rand=(a,b)=>Math.random()*(b-a)+a;const clamp=(n,a,b)=>Math.min(b,Math.max(a,n));
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const inArea=(p,z)=>dist(p,z)<z.r;
const near=(p,zs)=>zs.find(z=>inArea(p,z));
const rectHit=(x,y,r,b)=>x+r>b.x&&x-r<b.x+b.w&&y+r>b.y&&y-r<b.y+b.h;
const blocked=(x,y,r=13)=>x<r+18||x>WORLD.w-r-18||y<r+18||y>WORLD.h-r-18||blocks.some(b=>rectHit(x,y,r,b));
// Substeps prevent tunnelling even during a delayed frame or test simulation.
function move(entity,dx,dy){const r=entity.r||13,steps=Math.max(1,Math.ceil(Math.hypot(dx,dy)/6));
for(let i=0;i<steps;i++){if(!blocked(entity.x+dx/steps,entity.y,r))entity.x+=dx/steps;
if(!blocked(entity.x,entity.y+dy/steps,r))entity.y+=dy/steps;}}
function clearLine(a,b,r=3){const steps=Math.max(1,Math.ceil(dist(a,b)/6));
for(let i=0;i<=steps;i++){const t=i/steps;if(blocked(a.x+(b.x-a.x)*t,a.y+(b.y-a.y)*t,r))return false;}return true;}
function clearInput(){state.keys.clear();state.touchSprint=false;state.sprintPointer=null;state.joy={x:0,y:0,pointer:null};
$('stick').style.transform='translate(0,0)';$('sprint-btn').classList.remove('pressed');$('sprint-btn').setAttribute('aria-pressed','false');}
function formatTime(seconds){const t=Math.ceil(Math.max(0,seconds));return String(Math.floor(t/60)).padStart(2,'0')+':'+String(t%60).padStart(2,'0');}
function resize(){if(state.status==='running')clearInput();const w=window.innerWidth,h=window.innerHeight,dpr=Math.min(devicePixelRatio||1,2);state.width=w;state.height=h;state.dpr=dpr;canvas.width=Math.floor(w*dpr);canvas.height=Math.floor(h*dpr);
state.scale=w<630?clamp(w/520,.66,.93):clamp(Math.min(w/1050,h/760),.74,1.35);}
function spawnPerson(x,y,outfit=0){return{x,y,r:13,outfit,skin:Math.floor(rand(0,4)),face:0,walk:0,moving:false};}
function tryNPC(x,y){if(!blocked(x,y,17))return spawnPerson(x,y,Math.floor(rand(0,COLORS.length)));return spawnPerson(715+rand(-80,80),540+rand(-55,55),Math.floor(rand(0,COLORS.length)));}
function initNPCs(){const positions=[[180,232],[285,215],[470,230],[210,392],[315,404],[520,416],[280,522],[480,535],
[750,530],[865,534],[1133,510],[1200,765],[1154,818],[1295,520],[1464,525],[1600,526],[1532,935],[1094,1074],[690,983],[790,1030],[560,788],[438,960]];
state.npcs=positions.map(([x,y],i)=>{const n=tryNPC(x+rand(-19,19),y+rand(-19,19));n.home={x:n.x,y:n.y};n.heading=rand(0,TAU);n.pause=rand(0,2);n.speed=rand(19,38);n.outfit=i%COLORS.length;n.routine=i<6?'shopper':i%4===0?'vendor':i%3===0?'commuter':'neighbour';n.roamRadius=n.routine==='commuter'?240:n.routine==='shopper'?110:70;return n;});}
function notify(msg,secs=2){const t=$('toast');t.textContent=msg;t.classList.add('show');state.toastUntil=performance.now()+secs*1000;}
function syncButtons(){const ready=state.status==='running';$('countdown').hidden=!ready||state.countdown<=0;$('hud').hidden=!ready;$('joystick').hidden=!ready;$('actions').hidden=!ready;
$('bottom-note').hidden=!ready;$('menu').classList.toggle('hidden',state.status!=='menu');}
function showModal(title,body,kicker,primary='CONTINUE',secondary='MAIN MENU',callback){clearInput();state.status='paused';syncButtons();$('modal-title').textContent=title;$('modal-body').textContent=body;$('modal-kicker').textContent=kicker;
$('modal-primary').textContent=primary;$('modal-secondary').textContent=secondary;$('modal').classList.remove('hidden');state.modalCallback=callback||null;}
function closeModal(){ $('modal').classList.add('hidden');state.status='running';syncButtons();state.lastTime=performance.now(); }
function reset(){clearInput();state.time=150;state.countdown=3;state.grace=3;state.disguiseTime=0;state.exhausted=false;state.runnerThreat=null;state.runnerMemory=0;state.botStamina=1;state.botExhausted=false;state.score=0;state.stamina=1;state.disguise=0;state.disguiseCooldown=0;state.blending=false;
state.player=spawnPerson(state.role==='runner'?807:789,state.role==='runner'?784:460,0);
state.bot=spawnPerson(state.role==='runner'?789:807,state.role==='runner'?460:784,1);
state.botPath=[];state.botPathCooldown=0;state.botLastKnown=null;state.botSearch=0;state.botWander=0;state.botTarget=null;
state.playerSprinting=false;state.botMode='patrol';state.botRecognizes=false;$('time-label').textContent='02:30';$('score-label').textContent='0000 PTS';$('stamina-value').textContent='100%';$('stamina-title').textContent='SPRINT';$('stamina-bar').style.width='100%';$('tactic-label').textContent='';$('hide-btn').classList.remove('pressed');$('hide-btn').setAttribute('aria-pressed','false');state.cam={x:state.player.x,y:state.player.y};state.joy={x:0,y:0,pointer:null};initNPCs();
$('mode-label').textContent=state.role.toUpperCase()+' · SOLO';$('hide-btn').textContent='';$('hide-btn').innerHTML='<span class="action-symbol">◈</span><span>BLEND</span>';
$('sprint-btn').classList.remove('pressed');state.status='running';$('modal').classList.add('hidden');syncButtons();state.lastTime=performance.now();notify('3 SECONDS TO GET READY · then the runner gets a head start',3);}
function finish(success,reason){if(state.status!=='running')return;
clearInput();state.status='ended';sound(success?720:180,.18);syncButtons();$('modal').classList.remove('hidden');$('modal-kicker').textContent=success?'MISSION COMPLETE':'MATCH OVER';
$('modal-title').textContent=success?'YOU WIN!':'GAME OVER';$('modal-body').textContent=`${reason} • Score: ${Math.floor(state.score)} points. Play again to try the other tactics.`;
$('modal-primary').textContent='REMATCH';$('modal-secondary').textContent='MAIN MENU';state.modalCallback=()=>reset();}
function updateNPCs(dt){for(const n of state.npcs){n.pause-=dt;if(n.pause<=0){n.heading=rand(0,TAU);n.pause=rand(.9,3.2);n.moving=n.routine!=='vendor'&&Math.random()>.22;}
if(n.moving){const dx=Math.cos(n.heading)*n.speed*dt,dy=Math.sin(n.heading)*n.speed*dt;
const ox=n.x,oy=n.y;move(n,dx,dy);if(Math.hypot(n.x-ox,n.y-oy)<1){n.heading+=Math.PI*.7;n.pause=0;}
if(Math.hypot(n.x-n.home.x,n.y-n.home.y)>n.roamRadius)n.heading=Math.atan2(n.home.y-n.y,n.home.x-n.x);
n.face=n.heading;n.walk+=dt*4;}else n.walk=0;}}
// Cached radius-aware 20px navigation grid. Every edge is swept for collisions.
const CELL=20,COLS=Math.ceil(WORLD.w/CELL),ROWS=Math.ceil(WORLD.h/CELL);
const nav=new Uint8Array(COLS*ROWS);
const point=id=>({x:(id%COLS+.5)*CELL,y:(Math.floor(id/COLS)+.5)*CELL});
for(let id=0;id<nav.length;id++){const p=point(id);nav[id]=!blocked(p.x,p.y,13);}
function nearestCell(p){let best=-1,score=Infinity;const cx=Math.floor(p.x/CELL),cy=Math.floor(p.y/CELL);
for(let y=Math.max(0,cy-3);y<=Math.min(ROWS-1,cy+3);y++)for(let x=Math.max(0,cx-3);x<=Math.min(COLS-1,cx+3);x++){
const id=y*COLS+x,q=point(id),d=dist(p,q);if(nav[id]&&d<score&&clearLine(p,q,13)){best=id;score=d;}}return best;}
function gridPath(from,to){const start=nearestCell(from),end=nearestCell(to);if(start<0||end<0)return[];
const heap=[],cost=new Float64Array(nav.length).fill(Infinity),prev=new Int32Array(nav.length).fill(-1),closed=new Uint8Array(nav.length);
const heuristic=id=>Math.abs(id%COLS-end%COLS)+Math.abs(Math.floor(id/COLS)-Math.floor(end/COLS));
function push(n){heap.push(n);let i=heap.length-1;while(i>0){const p=(i-1)>>1;if(heap[p].f<=n.f)break;heap[i]=heap[p];i=p;}heap[i]=n;}
function pop(){const top=heap[0],last=heap.pop();if(heap.length){let i=0;while(i*2+1<heap.length){let c=i*2+1;if(c+1<heap.length&&heap[c+1].f<heap[c].f)c++;if(last.f<=heap[c].f)break;heap[i]=heap[c];i=c;}heap[i]=last;}return top.id;}
cost[start]=0;push({id:start,f:heuristic(start)});
while(heap.length){const id=pop();if(closed[id])continue;if(id===end){const out=[];let cur=end;while(cur!==start){out.unshift(point(cur));cur=prev[cur];}out.unshift(point(start));out.push({x:to.x,y:to.y});return out;}closed[id]=1;
for(const next of [id-1,id+1,id-COLS,id+COLS]){if(next<0||next>=nav.length||!nav[next]||closed[next])continue;
if(Math.abs(next%COLS-id%COLS)+Math.abs(Math.floor(next/COLS)-Math.floor(id/COLS))!==1)continue;
if(cost[id]+1<cost[next]&&clearLine(point(id),point(next),13)){cost[next]=cost[id]+1;prev[next]=id;push({id:next,f:cost[next]+heuristic(next)});}}}return[];}
function navigateBot(to,dt,speed){const b=state.bot;state.botPathCooldown-=dt;
let t;
if(clearLine(b,to,13)){t=to;state.botPath=[];}
else {if(state.botPathCooldown<=0){state.botPath=gridPath(b,to);state.botPathCooldown=.8;}
t=state.botPath[0];while(t&&dist(b,t)<3){state.botPath.shift();t=state.botPath[0];}}
if(t){const d=dist(b,t),step=Math.min(speed*dt,d);if(d>.001){const dx=(t.x-b.x)/d*step,dy=(t.y-b.y)/d*step,old={x:b.x,y:b.y};
move(b,dx,dy);b.face=Math.atan2(dy,dx);b.walk+=dt*6;if(dist(b,old)<.1)state.botPathCooldown=0;}}}
function randomPlace(){for(let i=0;i<40;i++){const p={x:rand(130,WORLD.w-130),y:rand(130,WORLD.h-130)};if(!blocked(p.x,p.y,24))return p;}return{x:850,y:530};}
function updateBot(dt){const b=state.bot,p=state.player,d=dist(b,p);
if(state.role==='runner'){
const hidden=state.blending&&(near(p,hideZones)||state.npcs.some(n=>dist(p,n)<58));
const inCrowd=!!near(p,hideZones)||state.npcs.some(n=>dist(p,n)<75);
const disguiseWorks=state.disguiseTime>0&&inCrowd&&!state.playerSprinting;
const line=clearLine(b,p);
// Blending cannot make a runner disappear while being watched.
const visiblyExposed=line&&(state.botRecognizes||((!hidden||d<80)&&(!disguiseWorks||d<135)));
state.botRecognizes=d<410&&visiblyExposed;
if(state.botRecognizes){
if(state.disguiseTime>0){state.disguiseTime=0;notify('RECOGNIZED! Break sight before blending again.');}
state.botLastKnown={x:p.x,y:p.y};state.botSearch=3.4;}
if(state.playerSprinting&&d<200){state.botLastKnown={x:p.x,y:p.y};state.botSearch=Math.max(state.botSearch,1.8);}
state.botMode=visiblyExposed&&d<410?'pursuit':state.botSearch>0?'search':'patrol';
state.botSearch-=dt;if(state.botLastKnown&&state.botSearch>0){navigateBot(state.botLastKnown,dt,202);}
else{state.botWander-=dt;if(!state.botTarget||state.botWander<=0||dist(b,state.botTarget)<60){state.botTarget=randomPlace();state.botWander=rand(3,7);}navigateBot(state.botTarget,dt,136);}
if(state.grace<=0&&d<27&&clearLine(b,p)){finish(false,'The chaser caught you');return;}
}else{
// Runner chooses escape routes from remembered sight/noise, never hidden coordinates.
const seesChaser=d<350&&clearLine(b,p),hearsChaser=state.playerSprinting&&d<200;
if(seesChaser||hearsChaser){state.runnerThreat={x:p.x,y:p.y};state.runnerMemory=3;}
else state.runnerMemory=Math.max(0,state.runnerMemory-dt);
if(state.runnerMemory<=0)state.runnerThreat=null;
state.botWander-=dt;
if(!state.botTarget||state.botWander<=0||dist(b,state.botTarget)<45){
const candidates=Array.from({length:9},()=>randomPlace());
state.botTarget=state.runnerThreat?candidates.sort((a,c)=>dist(c,state.runnerThreat)-dist(a,state.runnerThreat))[0]:candidates[0];state.botWander=rand(1.5,4.3);}
if(state.botExhausted&&state.botStamina>=.3)state.botExhausted=false;
const fleeing=seesChaser&&d<300&&!state.botExhausted&&state.botStamina>0;
state.botStamina=clamp(state.botStamina+(fleeing?-.32:.18)*dt,0,1);
if(state.botStamina<=0)state.botExhausted=true;
if(fleeing)state.botWander=Math.min(state.botWander,.7);
navigateBot(state.botTarget,dt,fleeing?214:150);
if(state.grace<=0&&d<30&&clearLine(b,p)){finish(true,'You caught the runner');return;}
}}
function inputDirection(){let x=state.joy.x,y=state.joy.y,k=state.keys;
if(k.has('arrowleft')||k.has('a'))x-=1;if(k.has('arrowright')||k.has('d'))x+=1;if(k.has('arrowup')||k.has('w'))y-=1;if(k.has('arrowdown')||k.has('s'))y+=1;
const m=Math.hypot(x,y);return m>1?{x:x/m,y:y/m}:{x,y};}
function changeDisguise(){if(state.status!=='running'||state.countdown>0)return;
if(state.role!=='runner'){notify('Chasers track the runner. Outfits are for escape.');return;}
const spot=near(state.player,changeSpots);if(!spot){notify('Find a changing stall or shop wardrobe');return;}
if(state.disguiseCooldown>0){notify('Outfit change cooling down: '+Math.ceil(state.disguiseCooldown)+'s');return;}
const witnessed=dist(state.bot,state.player)<410&&clearLine(state.bot,state.player);
state.disguiseTime=witnessed?0:20;if(!witnessed){state.botLastKnown=null;state.botSearch=0;state.botRecognizes=false;}
state.disguise=(state.disguise%5)+1;state.player.outfit=state.disguise;state.disguiseCooldown=15;state.score+=35;
notify(witnessed?'SPOTTED! New outfit, but the chaser saw you.':'NEW DRIP! Blend into crowds for 20 seconds. +35');sound(520,.09);}
function toggleBlend(){if(state.status!=='running'||state.countdown>0)return;
state.blending=!state.blending;$('hide-btn').classList.toggle('pressed',state.blending);$('hide-btn').setAttribute('aria-pressed',String(state.blending));
notify(state.blending?(state.botRecognizes?'STILL SEEN! Turn a corner before blending.':'BLENDING — move slowly to stay unnoticed'):'BACK ON THE MOVE');}
function interactShop(){if(state.status!=='running')return;
if(!near(state.player,visitSpots)){notify('Move closer to SABI MART to visit');return;}
showModal('SABI MART','Fictional sponsor demo: this supermarket is an enterable location with shelves that provide cover. A future real sponsor could feature here with permission, a clear advertising label and optional product information. No purchases or real ads are active.','SHOP VISIT · DEMO','BACK TO CHASE','MAIN MENU',()=>closeModal());}
function update(dt){if(state.status!=='running')return;
$('countdown').hidden=state.countdown<=0;
if(state.countdown>0){$('countdown').textContent=Math.ceil(state.countdown);state.countdown=Math.max(0,state.countdown-dt);$('proximity-text').textContent='GET READY';return;}
const headstart=state.grace>0;state.grace=Math.max(0,state.grace-dt);
if(!headstart)state.time=Math.max(0,state.time-dt);
state.disguiseTime=Math.max(0,state.disguiseTime-dt);state.disguiseCooldown=Math.max(0,state.disguiseCooldown-dt);
const p=state.player,dir=inputDirection(),walking=Math.hypot(dir.x,dir.y)>.12&&!(headstart&&state.role==='chaser');
if(state.exhausted&&state.stamina>=.25)state.exhausted=false;
const sprint=walking&&!state.exhausted&&(state.touchSprint||state.keys.has('shift'))&&state.stamina>0&&!state.blending;
state.playerSprinting=sprint;if(sprint)state.stamina=Math.max(0,state.stamina-dt*.30);else state.stamina=Math.min(1,state.stamina+dt*.19);
if(state.stamina<=0)state.exhausted=true;
$('stamina-title').textContent=state.exhausted?'RECOVER':'SPRINT';
const speed=state.blending?60:(sprint?270:177);if(walking){move(p,dir.x*dt*speed,dir.y*dt*speed);p.face=Math.atan2(dir.y,dir.x);p.walk+=dt*(sprint?11:6);}else p.walk=0;
updateNPCs(dt);if(!headstart||state.role==='chaser')updateBot(dt);if(state.status!=='running')return;
state.score+=dt*(state.role==='runner'?2.6:1.8);
state.cam.x+=(p.x-state.cam.x)*Math.min(1,dt*5);state.cam.y+=(p.y-state.cam.y)*Math.min(1,dt*5);
const d=dist(p,state.bot),opponent=state.role==='runner'?'CHASER':'RUNNER';
let alert=state.grace>0?'HEAD START · '+Math.ceil(state.grace)+'s':d<125?opponent+' VERY CLOSE!':d<285?opponent+' NEARBY':d<425?'MOVEMENT IN YOUR AREA':'STREET CLEAR';
const proximity=$('proximity');proximity.className='proximity'+(d<125?' danger':d<285?' warn':'');$('proximity-text').textContent=alert;
$('time-label').textContent=formatTime(state.time);
$('score-label').textContent=String(Math.floor(state.score)).padStart(4,'0')+' PTS';$('stamina-value').textContent=Math.round(state.stamina*100)+'%';$('stamina-bar').style.width=(state.stamina*100)+'%';
const hz=near(p,hideZones),cs=near(p,changeSpots),vs=near(p,visitSpots);
$('context-label').textContent=hz?(state.blending?'Blending in: '+hz.title:'Hiding spot: '+hz.title+' · tap BLEND'):
cs?'Changing point: '+cs.title+' · tap CHANGE':vs?'SABI MART nearby · tap VISIT':state.role==='runner'?'Escape! Use crowds, corners and disguises.':'Search streets and follow proximity alerts.';
$('disguise-btn').disabled=!!(state.role!=='runner'||!cs||state.disguiseCooldown>0);
$('tactic-label').textContent=state.role==='runner'?(state.botMode==='pursuit'?'SEEN · break line of sight':state.botMode==='search'?'SEARCHING · stay quiet':state.disguiseTime>0?'OUTFIT READY · '+Math.ceil(state.disguiseTime)+'s · use crowds':'UNSEEN · use corners & crowds'):'Find the coral-shirt runner. Sprint to close the gap.';
$('interact-btn').disabled=!vs;
if(state.time<=0){const runnerWon=state.role==='runner';finish(runnerWon,runnerWon?'You survived the neighbourhood chase':'The runner escaped before time ran out');}
if(state.toastUntil&&performance.now()>state.toastUntil){$('toast').classList.remove('show');state.toastUntil=0;}}

function rr(x,y,w,h,r,fill,stroke){ctx.beginPath();ctx.roundRect(x,y,w,h,r);if(fill){ctx.fillStyle=fill;ctx.fill();}if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=3;ctx.stroke();}}
function text(t,x,y,size=13,color='#fff',weight='800',align='center'){ctx.fillStyle=color;ctx.textAlign=align;ctx.textBaseline='middle';ctx.font=weight+' '+size+'px system-ui,Segoe UI,sans-serif';ctx.fillText(t,x,y);}
function shadow(x,y,w,h,depth=9){rr(x+8,y+depth,w,h,13,'#1c2a2860');}
function drawTree(x,y,r=28){ctx.fillStyle='#314e3e6a';ctx.beginPath();ctx.ellipse(x+7,y+9,r+3,r*.67,0,0,TAU);ctx.fill();ctx.fillStyle='#3e7657';for(const [dx,dy,sz] of [[-12,2,.68],[10,-9,.76],[3,10,.77]]){ctx.beginPath();ctx.arc(x+dx,y+dy,r*sz,0,TAU);ctx.fill();}ctx.fillStyle='#a3bf80';ctx.beginPath();ctx.arc(x-13,y-11,5,0,TAU);ctx.fill();}
function drawRoads(){ctx.fillStyle='#7aa689';ctx.fillRect(0,0,WORLD.w,WORLD.h);
// Small surface grain, deliberately deterministic.
for(let x=26;x<WORLD.w;x+=93){for(let y=20;y<WORLD.h;y+=90){ctx.fillStyle=(x+y)%2?'#92b29634':'#547f6c27';ctx.fillRect(x+(y%33),y+(x%17),20,3);}}
// Street grid and pedestrian edges.
const roads=[[0,447,WORLD.w,160],[0,955,WORLD.w,150],[713,0,185,WORLD.h],[1400,0,170,WORLD.h]];
roads.forEach(([x,y,w,h])=>{rr(x-18,y-18,w+36,h+36,10,'#d4c6a5');rr(x,y,w,h,7,'#515f65');});
ctx.strokeStyle='#fff6c294';ctx.lineWidth=4;ctx.setLineDash([20,28]);ctx.beginPath();ctx.moveTo(0,528);ctx.lineTo(WORLD.w,528);ctx.moveTo(0,1030);ctx.lineTo(WORLD.w,1030);ctx.moveTo(805,0);ctx.lineTo(805,WORLD.h);ctx.moveTo(1482,0);ctx.lineTo(1482,WORLD.h);ctx.stroke();ctx.setLineDash([]);
// Crosswalk stripes.
for(let i=0;i<5;i++){ctx.fillStyle='#e9eadab4';ctx.fillRect(917+i*28,465,15,51);ctx.fillRect(675+i*28,990,14,46);}
}
function building(x,y,w,h,color,roof,title,label){shadow(x,y,w,h,13);rr(x,y,w,h,14,color,'#e5eddf');rr(x+11,y+10,w-22,43,7,roof);
if(title)text(title,x+w/2,y+32,Math.min(17,Math.floor(w/(title.length*.73))), '#fff','900');if(label)text(label,x+w/2,y+h-27,13,'#f8f7eb','700');
for(let xx=x+32;xx<x+w-20;xx+=60){rr(xx,y+80,27,22,5,'#e8d3a1','#ffffff44');}}
function stall(x,y,w,h,index){shadow(x,y,w,h,5);rr(x,y,w,h,8,'#bd895a','#fae2a5');const stripe=index%3? '#f2c96c':'#d97563';
for(let sx=x+5;sx<x+w-5;sx+=22){ctx.fillStyle=(Math.floor((sx-x)/22)%2===0)?stripe:'#f4e8cb';ctx.fillRect(sx,y+5,20,15);}
rr(x+8,y+25,w-16,h-32,5,'#795a3f');for(let n=0;n<4;n++){ctx.fillStyle=['#9fc17a','#ebba53','#e38f66','#efdd94'][(n+index)%4];ctx.beginPath();ctx.arc(x+22+n*20,y+h-15,6,0,TAU);ctx.fill();}}
function drawShop(){const s=shop;shadow(s.x,s.y,s.w,s.h,12);rr(s.x,s.y,s.w,s.h,11,'#eed9ae');rr(s.x+15,s.y+15,s.w-30,s.h-30,8,'#d1c1a0');
for(let i=0;i<5;i++){ctx.strokeStyle='#b7a688';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(s.x+30+i*60,s.y+30);ctx.lineTo(s.x+30+i*60,s.y+s.h-32);ctx.stroke();}
[[1035,728,82,19],[1215,728,75,19],[1035,795,82,20],[1215,795,75,20]].forEach(([x,y,w,h])=>{shadow(x,y,w,h,4);rr(x,y,w,h,4,'#9c7861');for(let k=8;k<w;k+=19)rr(x+k,y+4,11,9,3,['#78ae83','#e4bd77','#8caccd'][Math.floor(k/19)%3]);});
// Walls leaving obvious opening toward street.
ctx.fillStyle='#276f6a';[[s.x,s.y,123,17],[s.x+204,s.y,126,17],[s.x,s.y,17,s.h],[s.x+s.w-17,s.y,17,s.h],[s.x,s.y+s.h-17,s.w,17]].forEach(v=>ctx.fillRect(...v));
rr(s.x+123,s.y-2,81,23,5,'#d8a85b');rr(s.x+78,s.y-66,174,46,11,'#286e69','#f0d9a0');text('SABI MART',s.x+s.w/2,s.y-44,23,'#fff4cf','1000');
rr(s.x+78,s.y-18,174,17,6,'#e6bb68');text(shop.disclosure,s.x+s.w/2,s.y-9,10,'#32484e','900');}
function drawBackground(){drawRoads();
// Block labels and buildings.
building(75,702,310,210,'#e2a875','#986249','ADEOLA COMPOUND','RESIDENTIAL');
building(460,1060,285,190,'#82a9a6','#416970','FAMILY COURT','RESIDENTIAL');
building(1235,1054,310,205,'#ba9cc6','#7d648c','SUNNY ESTATE','RESIDENTIAL');
building(1468,124,280,226,'#9bc0cc','#52859b','COMMUNITY HALL','EVENT CENTRE');
building(930,140,205,195,'#e7ae88','#aa735a','TAILOR SHOP','STREET STYLE');
building(1552,695,224,190,'#d5b688','#97704f','BUS TERMINAL','WAITING AREA');
// Big visible market with stalls.
rr(75,88,478,359,17,'#f1d8a4','#a38c5c');rr(90,100,447,33,7,'#c9705e');text('MAMA TOWN MARKET',314,115,22,'#fff6dc','1000');
[[115,138,92,55],[240,138,106,55],[379,138,105,55],[115,275,106,55],[258,275,92,55],[388,275,99,55]].forEach((r,i)=>stall(...r,i));
// Ground graphics and decorative props.
[[615,305],[606,670],[100,1188],[1175,376],[1324,389],[1758,407],[1730,1136],[1013,1188],[357,1155]].forEach(([x,y],i)=>drawTree(x,y,i%3===0?34:26));
rr(532,869,111,50,8,'#a3c2a4');text('BENCH',587,893,14,'#346054');
rr(1510,944,126,37,5,'#e2b866');text('BUS STOP',1573,963,13,'#4d4436');
// Stalls and small kiosks at edges.
rr(1500,445,86,42,7,'#bf7d5d');text('SUYA',1543,464,14,'#fff6d6');
rr(346,565,93,42,7,'#b08865');text('KIOSK',391,586,13,'#fff');
rr(560,864,85,43,7,'#dbb274');text('FOOD',602,885,14,'#544034');
// Sponsored space intended for later commercial configuration.
drawShop();
// Changing points & hiding spots.
for(const z of hideZones){ctx.beginPath();ctx.arc(z.x,z.y,z.r,0,TAU);ctx.fillStyle='#1c867424';ctx.fill();ctx.strokeStyle='#3ca7955d';ctx.lineWidth=2;ctx.setLineDash([8,11]);ctx.stroke();ctx.setLineDash([]);}
for(const z of changeSpots){ctx.beginPath();ctx.arc(z.x,z.y,25,0,TAU);ctx.fillStyle='#e6b760dc';ctx.fill();text('◩',z.x,z.y,26,'#354744');}
text('WEST MARKET',307,638,17,'#314a47','1000');text('UNITY ROAD',1031,523,17,'#f9e8aa','900');text('MAIN STREET',805,934,17,'#f9e8aa','900');
}
function drawCharacter(c,kind='npc'){
ctx.save();ctx.translate(c.x,c.y);const bounce=c.walk?Math.sin(c.walk*2)*1.7:0;
ctx.fillStyle='#16362c55';ctx.beginPath();ctx.ellipse(3,13,15,7,0,0,TAU);ctx.fill();
ctx.rotate((c.face||0)-Math.PI/2);
const body=COLORS[c.outfit%COLORS.length];
ctx.fillStyle='#3b4b4b';rr(-8,8+bounce,6,13,3,'#263d49');rr(3,8-bounce,6,13,3,'#263d49');
rr(-12,-10+bounce,24,26,7,body,'#fff4');rr(-17,-7,6,16,3,body);rr(11,-7,6,16,3,body);
ctx.fillStyle=['#8f5736','#b98058','#d7a680','#67432d'][c.skin??(c.outfit+2)%4];ctx.beginPath();ctx.arc(0,-15+bounce,9,0,TAU);ctx.fill();
ctx.fillStyle='#263848';ctx.fillRect(-7,-22+bounce,14,5);
if(c.outfit===1||c.outfit===4){ctx.fillStyle='#e3ddaa';ctx.fillRect(-12,-24+bounce,24,5);}
ctx.restore();
if(kind==='player'){
ctx.fillStyle='#ffdd75';ctx.beginPath();ctx.moveTo(c.x,c.y-43);ctx.lineTo(c.x-9,c.y-55);ctx.lineTo(c.x+9,c.y-55);ctx.closePath();ctx.fill();
text('YOU',c.x,c.y-65,12,'#fff4d4','1000');
if(state.blending){rr(c.x-28,c.y+22,56,19,7,'#26564ce8');text('BLEND',c.x,c.y+32,10,'#d2efe0');}}
if(kind==='bot'){// Opponents have no automatic location arrow; visual recognition matters.
if(state.role==='runner'){ctx.strokeStyle='#eb7068';ctx.lineWidth=2;ctx.beginPath();ctx.arc(c.x,c.y,18,0,TAU);ctx.stroke();}}
}
// One world-sized bitmap (~10 MB RGBA). Avoid hundreds of static drawing calls
// each frame without allocating a high-DPI duplicate of the whole neighbourhood.
let backgroundCache=null,backgroundBuilds=0,cacheAttempted=false;
function drawCachedBackground(){
if(!cacheAttempted){cacheAttempted=true;const screen=ctx;
try {const layer=document.createElement('canvas');layer.width=WORLD.w;layer.height=WORLD.h;
const target=layer.getContext('2d',{alpha:false});if(target){ctx=target;drawBackground();backgroundCache=layer;backgroundBuilds++;}}
catch(_){backgroundCache=null;}finally{ctx=screen;}}
if(backgroundCache)ctx.drawImage(backgroundCache,0,0);else drawBackground();}
function draw(){const w=state.width,h=state.height,dpr=state.dpr,scale=state.scale;
ctx.setTransform(dpr,0,0,dpr,0,0);ctx.fillStyle='#142c33';ctx.fillRect(0,0,w,h);
const vw=w/scale,vh=h/scale;const cx=clamp(state.cam.x,vw/2,WORLD.w-vw/2),cy=clamp(state.cam.y,vh/2,WORLD.h-vh/2);
ctx.setTransform(dpr*scale,0,0,dpr*scale,dpr*(w/2-cx*scale),dpr*(h/2-cy*scale));
drawCachedBackground();
if(state.status!=='menu'&&state.player){
for(const n of state.npcs)drawCharacter(n);
// Player and opponent are visually integrated into the same population.
drawCharacter(state.bot,'bot');drawCharacter(state.player,'player');
}
ctx.setTransform(dpr,0,0,dpr,0,0);
}
let previous=performance.now();function frame(now){const dt=clamp((now-previous)/1000,0,.055);previous=now;update(dt);draw();requestAnimationFrame(frame);}
function sound(freq,duration){try{const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;state.audio=state.audio||new AC();if(state.audio.state==='suspended')state.audio.resume().catch(()=>{});const o=state.audio.createOscillator(),g=state.audio.createGain();o.type='triangle';o.frequency.value=freq;g.gain.setValueAtTime(.045,state.audio.currentTime);g.gain.exponentialRampToValueAtTime(.001,state.audio.currentTime+duration);o.connect(g);g.connect(state.audio.destination);o.start();o.stop(state.audio.currentTime+duration);}catch(_){}}

function setRole(role){state.role=role;document.querySelectorAll('.role').forEach(el=>{const chosen=el.dataset.role===role;el.classList.toggle('selected',chosen);el.setAttribute('aria-pressed',String(chosen));});}
$('runner-role').addEventListener('click',()=>setRole('runner'));
$('chaser-role').addEventListener('click',()=>setRole('chaser'));
$('start-btn').addEventListener('click',()=>{reset();sound(460,.08);});
$('pause-btn').addEventListener('click',()=>showModal('PAUSED','Take a break. The neighbourhood is waiting.','GAME PAUSED'));
$('modal-primary').addEventListener('click',()=>{const cb=state.modalCallback;state.modalCallback=null;if(cb)cb();else if(state.status==='ended')reset();else closeModal();});
$('modal-secondary').addEventListener('click',()=>{clearInput();state.status='menu';state.modalCallback=null;$('countdown').hidden=true;$('modal').classList.add('hidden');syncButtons();});
$('hide-btn').addEventListener('click',toggleBlend);
$('disguise-btn').addEventListener('click',changeDisguise);
$('interact-btn').addEventListener('click',interactShop);
const sprintBtn=$('sprint-btn');const setSprint=on=>{state.touchSprint=on;sprintBtn.classList.toggle('pressed',on);sprintBtn.setAttribute('aria-pressed',String(on));};
['pointerdown'].forEach(e=>sprintBtn.addEventListener(e,ev=>{ev.preventDefault();if(state.status!=='running'||state.sprintPointer!=null)return;state.sprintPointer=ev.pointerId;setSprint(true);try{sprintBtn.setPointerCapture(ev.pointerId);}catch(_){}}));
['pointerup','pointercancel','lostpointercapture'].forEach(e=>sprintBtn.addEventListener(e,ev=>{if(state.sprintPointer===ev.pointerId){state.sprintPointer=null;setSprint(false);}}));
// Touch joystick supported with pointer capture and deadzone.
const joystick=$('joystick'),stick=$('stick');let center={x:0,y:0};
function joyMove(e){if(state.joy.pointer!==e.pointerId)return;const dx=e.clientX-center.x,dy=e.clientY-center.y,m=Math.hypot(dx,dy),r=36;const factor=Math.min(m,r)/Math.max(.001,m);
const a=dx*factor,b=dy*factor;stick.style.transform=`translate(${a}px,${b}px)`;state.joy.x=m<7?0:a/r;state.joy.y=m<7?0:b/r;}
joystick.addEventListener('pointerdown',e=>{e.preventDefault();if(state.status!=='running'||state.joy.pointer!==null)return;state.joy.pointer=e.pointerId;const rc=joystick.getBoundingClientRect();center={x:rc.left+rc.width/2,y:rc.top+rc.height/2};joystick.setPointerCapture(e.pointerId);joyMove(e);});
joystick.addEventListener('pointermove',joyMove);
function release(e){if(state.joy.pointer!==e.pointerId)return;state.joy.pointer=null;state.joy.x=0;state.joy.y=0;stick.style.transform='translate(0,0)';}
joystick.addEventListener('pointerup',release);joystick.addEventListener('pointercancel',release);joystick.addEventListener('lostpointercapture',release);
window.addEventListener('keydown',e=>{const k=e.key.toLowerCase();if(state.status!=='running'&&k!=='escape')return;if([' ','arrowup','arrowdown','arrowleft','arrowright'].includes(k))e.preventDefault();state.keys.add(k);
if(e.repeat)return;
if(k==='escape'){if(state.status==='running')showModal('PAUSED','Take a break. The neighbourhood is waiting.','GAME PAUSED');else if(state.status==='paused')closeModal();}
if(k===' '&&state.status==='running')toggleBlend();if(k==='e')changeDisguise();if(k==='f')interactShop();});
window.addEventListener('keyup',e=>state.keys.delete(e.key.toLowerCase()));function suspend(){clearInput();if(state.status==='running')showModal('PAUSED','You left the chase. Resume when ready.','GAME PAUSED');}
window.addEventListener('blur',suspend);document.addEventListener('visibilitychange',()=>{if(document.hidden)suspend();});
// Test-only harness is injected by VM tests; normal browser exposes no game mutation API.
if(typeof __CHASE_TEST__!=='undefined')__CHASE_TEST__({state,reset,update,move,blocked,clearLine,gridPath,navigateBot,formatTime,changeDisguise,toggleBlend,updateBot,clearInput,sponsorLocations,renderStats:()=>({backgroundBuilds,cached:!!backgroundCache})});
window.addEventListener('resize',resize);resize();draw();requestAnimationFrame(frame);
})();
