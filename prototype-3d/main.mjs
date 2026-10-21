import {createChaserMatch,tickChaserMatch} from './chaser-match.mjs';
import {bindControlSettings} from './mobile-settings.mjs';
import {newContract,tickContract,contractLabel,readRecords,recordRound,recordLabel} from './records.mjs';
import {createVehicleLab,nearbyVehicle,interactVehicle,tickVehicleLab} from './vehicle-lab.mjs';
import {createWayfinder} from './wayfinding.mjs';
import {drawMap} from './minimap.mjs';
import {Engine,createWorld} from './scene.mjs';
import {createMatch,tick,inputVector,distance,move,setMatchVehicles} from './rules.mjs';
import {bindInput} from './input.mjs';
import explorationTrack from '../assets/audio/unity-explore.wav';
import chaseTrack from '../assets/audio/unity-chase.wav';
import {ChaseAudio} from './audio.mjs';
import {chaseFeedback} from './feedback.mjs';
import {kekes} from './world-data.mjs';
import {requestChange,changeHint,outfits} from './disguise.mjs';
import {createPopulation,tickPopulation} from './population.mjs';
import {safetyFeedback,captureProtected} from './safe-zones.mjs';
import {createSquad,tickSquad,syncSquadView,squadScore,squadHint} from './squad.mjs';
import {applyGraphics} from './graphics.mjs';
import heroBytes from '../assets/characters/grab3d/hero.glb';
import crowdBytes from '../assets/characters/grab3d/crowd.glb';
const $=id=>document.getElementById(id),canvas=$('world');
try{
 window.chaseStartup?.progress?.('Game module executing; creating WebGL engine');
 const engine=new Engine(canvas,false,{stencil:false,powerPreference:'low-power'},false);applyGraphics(engine,'low');window.chaseStartup?.progress?.('Babylon WebGL engine initialized');
 const world=createWorld(engine);let firstFrameRendered=false;window.chaseStartup?.progress?.('3D scene created');world.setQuality('low');const input=bindInput(canvas,$('joystick'),$('stick'),$('sprint'),$('assist'),$('brake')),audio=new ChaseAudio();
 audio.setTracks({explore:explorationTrack,chase:chaseTrack});
 bindControlSettings(input);
 const navigate=createWayfinder();let mapClock=0;
 let contract=null;let storage;try{storage=window.localStorage;}catch{}$('personal-records').textContent=recordLabel(readRecords(storage));
 let matchFleet=null;let vehicleLab=null;let graphicsLost=false,squad=null,lastHumanStatus='active';
 let match=createMatch('explore'),mode='safe',roundSerial=1,hudClock=0,calloutTime=0,lastSeen=false,lastLevel=0;match.status='menu';
 $('reduced-motion').checked=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches||false;
 let population=createPopulation(),humanReady=false;
 $('character-style').onchange=()=>{const human=humanReady&&$('character-style').value==='human';world.useHuman?.(human);$('character-live').textContent=human?'Clothed candidate':'Classic fallback';};
 if(world.loadHero)world.loadHero(heroBytes).then(()=>{humanReady=true;$('character-live').textContent='Clothed candidate';world.loadCrowd(crowdBytes).then(()=>world.useHuman($('character-style').value==='human')).catch(e=>console.warn('Crowd fallback:',e.message));world.useHuman($('character-style').value==='human');$('character-status').textContent='Clothed character candidate ready · owner review needed';}).catch(error=>{$('character-style').value='classic';$('character-live').textContent='Classic fallback';$('character-status').textContent='Lightweight character active · '+error.message;console.warn('Human rig fallback:',error.message);});
 function soundLabel(){$('music-status').textContent=audio.musicError?'Music could not load. Sound effects are still available.':audio.musicBuffers?'Unity Run soundtrack ready.':'';const enabled=audio.enabled&&$('audio-enabled').checked;$('sound').textContent=enabled?'♫':'OFF';$('sound').setAttribute('aria-label',enabled?'Mute sound':'Enable sound');$('sound').title=audio.available?(enabled?'Mute sound':'Enable sound'):'Audio unavailable in this browser; gameplay still works';}
 function enableAudio(){audio.setMusic($('music-enabled').checked);audio.setVolume(Number($('audio-volume').value)/100);audio.begin($('audio-enabled').checked).then(soundLabel);}
 $('sound').onclick=()=>{if(audio.enabled&&$('audio-enabled').checked&&audio.available&&audio.active){$('audio-enabled').checked=false;audio.mute();soundLabel();}else{$('audio-enabled').checked=true;enableAudio();}};
 $('audio-enabled').onchange=()=>{if(!$('audio-enabled').checked)audio.mute();else if(['ready','running'].includes(match.status))enableAudio();soundLabel();};
 $('music-enabled').onchange=()=>audio.setMusic($('music-enabled').checked);$('audio-volume').oninput=()=>audio.setVolume(Number($('audio-volume').value)/100);
 $('reduced-motion').onchange=()=>document.body.classList.toggle('reduced-motion',$('reduced-motion').checked);$('reduced-motion').onchange();
 function start(){if(graphicsLost)return;vehicleLab=mode==='vehicle'?createVehicleLab($('vehicle-team').value):null;world.player.root.setEnabled(true);world.syncVehicles();$('vehicle-action').hidden=false;$('brake').hidden=!vehicleLab;$('sprint').hidden=!!vehicleLab;hudClock=0;$('safe-status').hidden=true;$('safe-status').textContent='';$('hud').classList.remove('protected');squad=['team2','team3'].includes(mode)?createSquad(mode==='team2'?'2v2':'3v3',$('difficulty').value,roundSerial++,{rescue:$('rescue-enabled').checked}):null;match=squad?syncSquadView(squad):mode==='chaser'?createChaserMatch($('difficulty').value,roundSerial++):createMatch(vehicleLab?'explore':mode,$('difficulty').value,roundSerial++,{variety:$('match-variety').checked&&!vehicleLab});contract=$('contracts-enabled').checked&&!squad&&!vehicleLab&&mode!=='explore'&&mode!=='chaser'?newContract(roundSerial):null;if(vehicleLab){match.player=vehicleLab.actor;}matchFleet=vehicleLab||createVehicleLab(mode==='chaser'?'chaser':'runner');matchFleet.actor=match.player;setMatchVehicles(matchFleet.vehicles);lastHumanStatus='active';$('assist').hidden=!squad?.rescueEnabled;$('team-score').hidden=!squad;population=createPopulation();world.configureTeam(squad?squad.runners.length:1,squad?squad.chasers.length:mode==='duo'?2:1);world.resetActors(match.player,match.bot,population,match.extraChasers.map(c=>c.actor),squad?squad.runners.slice(1).map(r=>r.game.player):[]);world.player.root.metadata.team=mode==='chaser'?'chaser':'runner';world.chaser.root.metadata.team=mode==='chaser'?'runner':'chaser';input.clear();lastSeen=false;lastLevel=0;calloutTime=0;$('chase-callout').classList.remove('active');$('blend').classList.remove('held');input.state.yaw=0;input.state.pitch=.36;
  $('menu').hidden=true;$('dialog').hidden=true;$('controls').hidden=false;$('hud').hidden=false;world.chaserModels.forEach((c,i)=>c.root.setEnabled(!vehicleLab&&mode!=='explore'&&i<(squad?squad.chasers.length:mode==='duo'?2:1)));world.updateCamera(match.player,0,.36,.016,true);enableAudio();}
 function pause(){if(['running','ready'].includes(match.status)){match.savedStatus=match.status;match.status='paused';if(squad)squad.status='paused';input.clear();audio.pause();$('dialog-title').textContent='PAUSED';$('dialog-body').textContent='The chase is waiting.';$('resume').hidden=false;$('dialog').hidden=false;}}
 $('start').onclick=start;for(const choice of ['runner','safe','duo','explore','team2','team3','chaser','vehicle'])$(choice).onclick=()=>{mode=choice;for(const other of ['runner','safe','duo','explore','team2','team3','chaser','vehicle'])$(other).classList.toggle('selected',other===choice);};
 $('pause').onclick=pause;$('resume').onclick=()=>{if(graphicsLost)return;match.status=match.savedStatus;if(squad)squad.status=match.status;$('dialog').hidden=true;enableAudio();};$('again').onclick=start;
 $('back').onclick=()=>{match.status='menu';if(squad)squad.status='menu';input.clear();audio.pause();$('dialog').hidden=true;$('menu').hidden=false;$('controls').hidden=true;$('hud').hidden=true;$('chase-callout').classList.remove('active');};
 $('vehicle-action').onclick=()=>{if(matchFleet&&match.status==='running'&&match.countdown<=0&&(!squad||squad.runners[0].status==='active')){interactVehicle(matchFleet);input.clear();}};
 $('blend').onclick=()=>{if(['running','ready'].includes(match.status)&&!matchFleet?.vehicleId&&(!squad||squad.runners[0].status==='active')){match.blend=!match.blend;$('blend').classList.toggle('held',match.blend)}};
 $('change').onclick=()=>{if(!matchFleet?.vehicleId&&(!squad||squad.runners[0].status==='active'))requestChange(match);};$('center').onclick=()=>input.state.yaw=match.player.heading;$('quality').onchange=e=>{applyGraphics(engine,e.target.value);world.setQuality(e.target.value);};
 window.addEventListener('keydown',e=>{if(e.repeat||['INPUT','SELECT','TEXTAREA'].includes(e.target?.tagName))return;if(e.key.toLowerCase()==='v'){$('vehicle-action').click();e.preventDefault();}if(e.key==='Escape'){if(match.status==='paused')$('resume').click();else pause();}if(e.key===' '&&e.target?.tagName!=='BUTTON')$('blend').click();if(e.key.toLowerCase()==='r')$('center').click();if(e.key.toLowerCase()==='c'&&(!squad||squad.runners[0].status==='active'))requestChange(match);});
 window.chaseNativeBack=()=>{if(match.status==='menu')return false;if(match.status==='paused'||match.status==='ended')$('back').click();else pause();return true;};
 window.addEventListener('blur',pause);document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()});window.addEventListener('resize',()=>engine.resize());
 canvas.addEventListener('webglcontextlost',event=>{event.preventDefault();graphicsLost=true;pause();input.clear();audio.pause();$('resume').disabled=true;$('loading').hidden=false;$('loading').textContent='Graphics interrupted. Keep this page open while it restores.';});
 engine.onContextRestoredObservable.add(()=>{graphicsLost=false;$('resume').disabled=false;$('loading').hidden=true;input.clear();});
 engine.runRenderLoop(()=>{if(graphicsLost)return;const dt=Math.min(.05,engine.getDeltaTime()/1000),k=input.state.keys;
  if(['running','ready'].includes(match.status)){input.state.yaw+=((k.has('e')?1:0)-(k.has('q')?1:0))*dt*1.7;
   const forward=-input.state.joy.y+(k.has('w')||k.has('arrowup')?1:0)-(k.has('s')||k.has('arrowdown')?1:0),right=input.state.joy.x+(k.has('d')||k.has('arrowright')?1:0)-(k.has('a')||k.has('arrowleft')?1:0);
   const controls={...inputVector(forward,right,input.state.yaw),sprint:input.state.sprint||k.has('shift'),assist:input.state.assist||k.has('f')};
   const driving=!!matchFleet?.vehicleId;
   if(driving&&match.countdown<=0&&(!squad||squad.runners[0].status==='active')){tickVehicleLab(matchFleet,{throttle:forward,steer:right,brake:input.state.brake||k.has('shift')},dt);controls.driven=true;controls.x=0;controls.z=0;}
   if(vehicleLab){if(match.countdown>0)tick(match,{x:0,z:0},dt);else if(!driving)tickVehicleLab(vehicleLab,controls,dt);}
   else if(mode==='chaser')tickChaserMatch(match,controls,dt,{population});else if(squad)tickSquad(squad,controls,dt,{population});else tick(match,controls,dt,{population});
   tickPopulation(population,match,dt);tickContract(contract,match.player);
   if(match.status==='ended'){const records=mode==='chaser'?readRecords(storage):recordRound(storage,match,contract);$('personal-records').textContent=recordLabel(records);input.clear();audio.finish(match.outcome);$('dialog-title').textContent=squad?(squad.outcome==='runners'?'RUNNERS WIN!':'CHASERS WIN!'):mode==='chaser'?(match.outcome==='tagged'?'RUNNER TAGGED!':'RUNNER ESCAPED!'):match.outcome==='escaped'?'YOU ESCAPED!':'CAUGHT!';$('dialog-body').textContent=match.outcome==='escaped'?'You survived Unity District.':'Break sight at a corner, save sprint for close calls and use marked cover.';$('dialog-body').textContent+=' '+match.stats.breaks+' sight breaks · '+match.stats.changes+' outfit changes. '+(match.outcome==='escaped'?'Try the other difficulty or a different route.':'Change unseen, then BLEND near neighbours.');if(squad)$('dialog-body').textContent=squadScore(squad)+' · '+squad.stats.rescues+' rescued. A runner team wins if at least one runner survives.';if(mode==='chaser')$('dialog-body').textContent=match.outcome==='tagged'?'You caught the Runner. Try another route or difficulty.':'The Runner survived. Use the road network, then dismount to tag.';if(contract)$('dialog-body').textContent+=' Contract '+contract.visited.length+'/2 stops.';$('resume').hidden=true;$('dialog').hidden=false;}
  }
  if(squad&&squad.runners[0].status!==lastHumanStatus){input.clear();if(match.status!=='ended'){if(squad.runners[0].status==='active')enableAudio();else audio.pause();}lastHumanStatus=squad.runners[0].status;}
  const animateDt=['running','ready'].includes(match.status)?dt:0;
  world.syncCharacter(world.player,{...match.player,changing:!!match.changing},animateDt);world.syncCharacter(world.chaser,match.bot,animateDt);match.extraChasers.forEach((c,i)=>world.syncCharacter(world.chaserModels[i+1],c.actor,animateDt));world.updateSafety(match);if(matchFleet){world.syncVehicles(matchFleet.vehicles,true);world.player.root.setEnabled(!matchFleet.vehicleId);}population.forEach((p,i)=>world.syncCharacter(world.npcs[i],p,animateDt));
  if(squad)squad.runners.slice(1).forEach((r,i)=>world.syncCharacter(world.runnerModels[i+1],{...r.game.player,changing:!!r.game.changing},animateDt));
  const cameraPlayer=squad&&squad.runners[0].status!=='active'?(squad.runners.find(r=>r.status==='active')?.game.player||match.player):match.player;
  world.updateCamera(cameraPlayer,input.state.yaw,input.state.pitch,dt,false,{speed:animateDt?match.player.speed||0:0,reduced:$('reduced-motion').checked});
  audio.update(match);$('countdown').hidden=match.countdown<=0||match.status==='menu';$('countdown').textContent=Math.ceil(match.countdown);
  calloutTime=Math.max(0,calloutTime-dt);if(calloutTime===0)$('chase-callout').classList.remove('active');
  hudClock+=dt;if(hudClock>.15){hudClock=0;const sec=Math.ceil(match.time),f=chaseFeedback(match);
   $('timer').textContent=mode==='explore'?'EXPLORE':String(Math.floor(sec/60)).padStart(2,'0')+':'+String(sec%60).padStart(2,'0');$('energy').style.width=match.stamina*100+'%';
   $('hud').classList.toggle('danger',f.level===3&&!captureProtected(match));const rest=safetyFeedback(match);if($('safe-status').textContent!==rest.label)$('safe-status').textContent=rest.label;$('safe-status').hidden=mode==='explore'||rest.kind==='off';$('hud').classList.toggle('protected',captureProtected(match));const nearKeke=kekes.some(v=>distance(v,match.player)<9);
   $('signal').textContent=mode==='explore'?(nearKeke?'KEKE RANK · PARKED VEHICLE':'EXPLORE UNITY DISTRICT'):match.grace>0?'HEAD START · '+Math.ceil(match.grace):f.label;
   const hint=squad&&squad.runners[0].status!=='active'?{enabled:false,label:'TAGGED · WATCH YOUR TEAM'}:changeHint(match);$('change').disabled=!!matchFleet?.vehicleId||!!vehicleLab||mode==='chaser'||!hint.enabled;$('change-label').textContent=hint.label;
   $('objective').textContent=mode==='explore'?'EXPLORE · try outfit points in purple':(mode==='duo'?'2 CHASERS · ':'SURVIVE ')+Math.floor(match.tuning.duration/60)+':'+String(match.tuning.duration%60).padStart(2,'0')+' · change unseen, blend';
   if(mode==='chaser'){$('objective').textContent='CHASER · tag the Runner before time runs out · dismount to tag';$('signal').textContent=match.seen?'RUNNER IN SIGHT':'FIND THE RUNNER';}if(contract)$('objective').textContent=contractLabel(contract);
   if(squad){$('team-score').textContent=squadScore(squad)+' · '+squadHint(squad);$('assist').disabled=!squad.rescueEnabled||squad.rescuesLeft===0||squad.runners[0].status!=='active';if(squad.runners[0].status!=='active')$('signal').textContent=squad.runners[0].status==='detained'?'DETAINED · '+Math.ceil(squad.runners[0].detained)+'s · TEAM CAN RESCUE':'TAGGED · WATCHING YOUR TEAM';$('assist-label').textContent=squad.runners[0].rescueHold>0?'RESCUING '+Math.max(0,3-squad.runners[0].rescueHold).toFixed(1)+'s':'HOLD RESCUE · F';}
   $('outfit').textContent=outfits[match.player.outfit].name+' · '+(match.disguiseTime>0?Math.ceil(match.disguiseTime)+'s identity cover':match.knownOutfits.includes(match.player.outfit)?'known outfit':'ordinary outfit');
   if(matchFleet){const driving=!!matchFleet.vehicleId,near=nearbyVehicle(matchFleet);$('vehicle-action').hidden=!driving&&!near;$('vehicle-action').textContent=driving?'EXIT KEKE · V':'USE / ENTER KEKE · V';$('vehicle-action').disabled=(!driving&&!near)||!!squad&&squad.runners[0].status!=='active';$('brake').hidden=!driving;$('sprint').hidden=driving;$('blend').hidden=driving||mode==='chaser';$('change').hidden=driving||mode==='chaser';$('center').textContent=driving?'⤾ VIEW':'⤾ CENTER';if(driving)$('signal').textContent='KEKE · '+Math.round(match.player.speed*3.6)+' km/h · UP GAS / DOWN REVERSE';if(vehicleLab)$('objective').textContent='DRIVING PRACTICE';$('interaction-prompt').hidden=!driving&&!near;$('interaction-prompt').textContent=driving?'Steer with joystick · BRAKE to stop · USE to exit': 'KEKE AVAILABLE · tap USE to enter';}
   $('tactic').textContent=matchFleet?.vehicleId||vehicleLab?matchFleet.notice:match.changing?'CHANGING · '+Math.ceil(match.changing.remaining*10)/10+'s · move to cancel':match.noticeTime>0?match.notice:f.seen?'I SEE AM! · break sight':match.disguiseEffective?'BLENDING IN CROWD · close contact still exposes you':match.memory>0?'SEARCHING · stay quiet':match.exhausted?'CATCH YOUR BREATH · sprint recharges':match.blend?'BLENDING · use cover or 2 nearby neighbours':'RUN · save sprint for close calls';
   if(f.callout&&((f.seen&&!lastSeen)||(f.level===3&&lastLevel<3))){$('chase-callout').textContent=f.callout;$('chase-callout').classList.add('active');calloutTime=1.5;}
   if(f.active&&lastSeen&&!f.seen){$('chase-callout').textContent='GOOD CORNER · STAY QUIET';$('chase-callout').classList.add('active');calloutTime=1.3;}
   lastSeen=f.seen;lastLevel=f.level;mapClock+=.15;if(mapClock>=.45){mapClock=0;const guide=navigate(match,input.state.yaw,$('nav-target').value);world.updateGuidance(guide);$('navigation-label').textContent=guide.label;$('direction-arrow').hidden=guide.kind!=='route';$('direction-arrow').style.transform='rotate('+guide.angle+'rad)';drawMap($('mini-map'),match,guide,input.state.yaw);}
   $('fps').textContent=Math.round(engine.getFps())+' FPS';
  }
  world.scene.render();
  if(!firstFrameRendered){firstFrameRendered=true;window.chaseStartup?.progress?.('First 3D frame rendered');window.chaseStartup?.ready();}
 });
 $('loading').hidden=true;
 window.chaseStartup?.progress?.('Menu initialized; waiting for first rendered frame');
}catch(error){$('loading').hidden=false;$('loading').textContent='3D could not start: '+error.message+'. Try a WebGL-capable browser, or use the Canvas fallback.';console.error(error);window.chaseStartup?.fail('Babylon initialization: '+error.message);}
