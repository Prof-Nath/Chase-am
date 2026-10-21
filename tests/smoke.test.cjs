const assert=require('node:assert/strict'),harness=require('./harness.cjs');
let count=0;
function test(name,fn){fn();console.log('PASS: '+name);count++}
const h=harness(),{api:a,nodes,events}=h,s=a.state;
test('frame rendering runs; both solo roles initialize',()=>{
 h.frames(3);nodes['start-btn'].fire('click');h.frames(4);assert.equal(s.status,'running');assert.equal(s.npcs.length,22);assert.equal(nodes.hud.hidden,false);
 nodes['pause-btn'].fire('click');assert.equal(s.status,'paused');nodes['modal-primary'].fire('click');assert.equal(s.status,'running');
 nodes['modal-secondary'].fire('click');nodes['chaser-role'].fire('click');nodes['start-btn'].fire('click');assert.equal(s.role,'chaser');assert.match(nodes['mode-label'].textContent,/CHASER/);
});
test('3-second countdown freezes actors and timer',()=>{s.role='runner';a.reset();s.keys.add('d');const x=s.player.x,b=s.bot.y;h.step(2);assert.equal(s.player.x,x);assert.equal(s.bot.y,b);assert.equal(s.time,150);assert.equal(nodes.countdown.textContent,2)});
test('head start freezes chaser player while AI runner escapes',()=>{s.role='chaser';a.reset();s.countdown=0;s.keys.add('d');const x=s.player.x,b={x:s.bot.x,y:s.bot.y};h.step(1);assert.equal(s.player.x,x);assert.ok(Math.hypot(s.bot.x-b.x,s.bot.y-b.y)>20);assert.equal(s.time,150)});
test('runner can move during head start; pursuit begins afterwards',()=>{s.role='runner';a.reset();s.countdown=0;s.keys.add('d');const x=s.player.x,b={x:s.bot.x,y:s.bot.y};h.step(1);assert.ok(s.player.x>x+150);assert.equal(s.bot.x,b.x);assert.equal(s.bot.y,b.y);s.grace=0;h.step(1);assert.ok(s.time<150)});
test('timer formats minute boundary without :60',()=>{assert.equal(a.formatTime(119.8),'02:00');assert.equal(a.formatTime(59.1),'01:00');assert.equal(a.formatTime(0),'00:00')});
test('movement substeps cannot tunnel through wall; slides alongside it',()=>{const e={x:900,y:220,r:13};a.move(e,350,0);assert.ok(e.x<930);assert.equal(a.blocked(e.x,e.y),false);const y=e.y;a.move(e,50,100);assert.ok(e.y>y);assert.equal(a.blocked(e.x,e.y),false)});
test('navigation enters and exits Sabi Mart through real doorway',()=>{
 for(const [from,to] of [[{x:1164,y:610},{x:1164,y:850}],[{x:1164,y:850},{x:1370,y:600}],[{x:200,y:230},{x:470,y:355}],[{x:807,y:784},{x:1020,y:500}]]){
 const path=a.gridPath(from,to);assert.ok(path.length>0,'route exists');let prev=from;for(const p of path){assert.ok(a.clearLine(prev,p,13),'every edge clears walls');prev=p;}
 s.bot={...from,r:13,walk:0};s.botPath=[];s.botPathCooldown=0;for(let i=0;i<2400&&Math.hypot(s.bot.x-to.x,s.bot.y-to.y)>4;i++){a.navigateBot(to,1/60,202);assert.ok(!a.blocked(s.bot.x,s.bot.y));}assert.ok(Math.hypot(s.bot.x-to.x,s.bot.y-to.y)<4,'bot reaches target');
 }
});
test('pause, blur and lost touch capture release held controls',()=>{a.reset();s.keys.add('d');s.touchSprint=true;s.joy={x:1,y:0,pointer:7};nodes['pause-btn'].fire('click');assert.equal(s.keys.size,0);assert.equal(s.touchSprint,false);assert.equal(s.joy.x,0);nodes['modal-primary'].fire('click');events.blur();assert.equal(s.status,'paused');a.reset();s.joy={x:1,y:0,pointer:7};nodes.joystick.fire('lostpointercapture',{pointerId:7});assert.equal(s.joy.x,0)});
test('disguise lasts 20s unseen; witnessed changes never erase recognition',()=>{s.role='runner';a.reset();s.countdown=0;s.grace=0;s.player.x=526;s.player.y=236;s.bot.x=1700;s.bot.y=1100;const skin=s.player.skin;a.changeDisguise();assert.equal(s.disguiseTime,20);assert.equal(s.player.skin,skin);a.changeDisguise();assert.equal(s.disguise,1);s.disguiseCooldown=0;s.bot.x=526;s.bot.y=285;a.changeDisguise();assert.equal(s.disguiseTime,0);assert.match(nodes.toast.textContent,/SPOTTED/)});
test('blend suppresses distant vision; close-range detection and sprint noise remain',()=>{a.reset();s.countdown=0;s.grace=0;s.player.x=568;s.player.y=735;s.bot.x=568;s.bot.y=910;s.blending=true;a.updateBot(1/60);assert.equal(s.botLastKnown,null);s.bot.x=568;s.bot.y=790;a.updateBot(1/60);assert.ok(s.botLastKnown);s.botLastKnown=null;s.botSearch=0;s.blending=false;s.playerSprinting=true;s.bot.y=910;a.updateBot(1/60);assert.ok(s.botLastKnown)});
test('capture and timeout yield correct outcomes for both roles; rematch resets',()=>{for(const role of ['runner','chaser']){s.role=role;a.reset();s.countdown=0;s.grace=0;s.bot.x=s.player.x;s.bot.y=s.player.y;a.updateBot(1/60);assert.equal(s.status,'ended');assert.equal(nodes['modal-title'].textContent,role==='chaser'?'YOU WIN!':'GAME OVER');nodes['modal-primary'].fire('click');assert.equal(s.status,'running');s.countdown=0;s.grace=0;s.time=.001;s.bot.x=1700;s.bot.y=1100;a.update(.02);assert.equal(nodes['modal-title'].textContent,role==='runner'?'YOU WIN!':'GAME OVER')}});
test('22 NPCs spawn legally and remain out of walls over seeded simulations',()=>{for(let seed=1;seed<=8;seed++){const t=harness(seed),a=t.api;a.reset();a.state.countdown=0;for(const n of a.state.npcs)assert.ok(!a.blocked(n.x,n.y));for(let i=0;i<1800;i++){a.update(1/60);for(const n of a.state.npcs)assert.ok(!a.blocked(n.x,n.y))}}});
test('sponsor inventory contains fictional unapproved demo only',()=>{assert.equal(a.sponsorLocations.length,1);assert.equal(a.sponsorLocations[0].fictional,true);assert.equal(a.sponsorLocations[0].sponsored,false)});
test('second pointer cannot steal joystick; unrelated sprint release is ignored',()=>{
 a.reset();nodes.joystick.fire('pointerdown',{pointerId:11,clientX:108,clientY:142});assert.equal(s.joy.pointer,11);assert.ok(s.joy.x>.8);
 nodes.joystick.fire('pointerdown',{pointerId:12,clientX:20,clientY:142});assert.equal(s.joy.pointer,11);assert.ok(s.joy.x>.8);
 nodes['sprint-btn'].fire('pointerdown',{pointerId:22});assert.equal(s.touchSprint,true);
 nodes['sprint-btn'].fire('pointerup',{pointerId:23});assert.equal(s.touchSprint,true);
 nodes['sprint-btn'].fire('pointercancel',{pointerId:22});assert.equal(s.touchSprint,false);
 nodes.joystick.fire('pointerup',{pointerId:11});assert.equal(s.joy.x,0);
});
test('blending in plain sight retains recognition; cover breaks it',()=>{
 s.role='runner';a.reset();s.countdown=0;s.grace=0;s.player.x=568;s.player.y=735;s.bot.x=568;s.bot.y=850;
 a.updateBot(1/60);assert.equal(s.botRecognizes,true);a.toggleBlend();a.updateBot(1/60);assert.equal(s.botRecognizes,true);
 s.player.x=1158;s.player.y=220;s.bot.x=900;s.bot.y=220;a.updateBot(1/60);assert.equal(s.botRecognizes,false);
});
test('recognized disguise is burned rather than becoming reusable camouflage',()=>{
 s.role='runner';a.reset();s.countdown=0;s.grace=0;s.player.x=568;s.player.y=735;s.bot.x=568;s.bot.y=860;s.disguiseTime=20;
 a.updateBot(1/60);assert.equal(s.botRecognizes,true);assert.equal(s.disguiseTime,0);
});
test('static world bitmap is built once and reused across frames and resize',()=>{
 const t=harness();assert.equal(t.api.renderStats().cached,true);assert.equal(t.api.renderStats().backgroundBuilds,1);
 t.frames(120);t.window.innerWidth=360;t.window.innerHeight=800;t.events.resize();t.frames(20);
 assert.equal(t.api.renderStats().backgroundBuilds,1);assert.equal(t.api.state.width,360);assert.equal(t.nodes.game.width,360);
});
test('rotation clears held joystick, sprint and keyboard input',()=>{
 a.reset();s.keys.add('d');s.joy={x:1,y:0,pointer:4};s.touchSprint=true;s.sprintPointer=8;
 events.resize();assert.equal(s.keys.size,0);assert.equal(s.joy.pointer,null);assert.equal(s.touchSprint,false);assert.equal(s.sprintPointer,null);
});
test('sprint exhaustion locks boosts until quarter stamina returns',()=>{
 s.role='runner';a.reset();s.countdown=0;s.grace=0;s.bot.x=1700;s.bot.y=1200;s.stamina=.001;s.keys.add('d');s.keys.add('shift');
 a.update(1/60);assert.equal(s.exhausted,true);assert.equal(s.stamina,0);h.step(.3);assert.equal(s.playerSprinting,false);assert.ok(s.stamina<.25);assert.equal(s.exhausted,true);
 s.stamina=.251;a.update(1/60);assert.equal(s.exhausted,false);assert.equal(s.playerSprinting,true);
});
test('runner AI keeps sight memory then forgets, without hidden player coordinates',()=>{
 s.role='chaser';a.reset();s.countdown=0;s.grace=0;a.updateBot(1/60);assert.ok(s.runnerThreat);
 const remembered=JSON.stringify(s.runnerThreat);s.player.x=1700;s.player.y=1200;a.updateBot(.2);assert.equal(JSON.stringify(s.runnerThreat),remembered);
 a.updateBot(3.1);assert.equal(s.runnerThreat,null);
 const first=harness(77).api,second=harness(77).api;
 for(const t of [first,second]){t.state.role='chaser';t.reset();t.state.grace=0;}
 first.state.player.x=100;first.state.player.y=80;second.state.player.x=1700;second.state.player.y=1200;
 first.updateBot(1/60);second.updateBot(1/60);assert.equal(JSON.stringify(first.state.botTarget),JSON.stringify(second.state.botTarget));
});
test('runner AI sprint stamina drains and recovers with exhaustion lock',()=>{
 s.role='chaser';a.reset();s.countdown=0;s.grace=0;s.player.x=805;s.player.y=500;s.bot.x=805;s.bot.y=600;s.botStamina=1;
 a.updateBot(1/60);assert.ok(s.botStamina<1);s.botStamina=0;s.botExhausted=true;a.updateBot(1/60);assert.equal(s.botExhausted,true);assert.ok(s.botStamina>0);
 s.botStamina=.31;a.updateBot(1/60);assert.equal(s.botExhausted,false);assert.ok(s.botStamina<.31);
});
test('diagonal movement has the same speed as movement along one axis',()=>{
 function displacement(keys){const t=harness(31),s=t.api.state;s.role='runner';t.api.reset();s.countdown=0;s.grace=0;s.player.x=700;s.player.y=600;s.bot.x=1700;s.bot.y=1200;for(const key of keys)s.keys.add(key);t.step(.5);return Math.hypot(s.player.x-700,s.player.y-600)}
 assert.ok(Math.abs(displacement(['d'])-displacement(['d','s']))<.01);
});
console.log(`${count} test groups passed. DOM/Canvas mocked: not real-browser or physical-device verification.`);
