import test from 'node:test';import assert from 'node:assert/strict';
import {soundPCM,ChaseAudio} from '../audio.mjs';
import {createMatch} from '../rules.mjs';
function context(){const c={currentTime:0,sampleRate:22050,state:'suspended',destination:{},nodes:[],events:[],resume:async()=>{c.state='running'},suspend:async()=>{c.state='suspended'}};
 const parameter=()=>({value:0,setValueAtTime(){},exponentialRampToValueAtTime(){}});
 c.createGain=()=>({gain:parameter(),connect(){},disconnect(){}});
 c.createBuffer=(channels,n,rate)=>({duration:n/rate,copyToChannel(a){assert.ok(a instanceof Float32Array)}});
 function node(){const n={connect(){},disconnect(){this.disconnected=true;},frequency:parameter(),start(t){c.events.push({when:t,buffer:this.buffer});},stop(t=c.currentTime){this.until=t;},ended:false};c.nodes.push(n);return n;}
 c.createBufferSource=node;c.createOscillator=node;c.advance=dt=>{c.currentTime+=dt;for(const n of c.nodes)if(!n.ended&&n.until<=c.currentTime){n.ended=true;n.onended?.();}};return c;
}
test('pause cannot be undone by an older pending audio resume',async()=>{
 const c=context();let resolve;c.resume=()=>new Promise(r=>{resolve=r;});const a=new ChaseAudio(()=>c),pending=a.begin();a.pause();c.state='running';resolve();assert.equal(await pending,false);assert.equal(a.active,false);a.update(createMatch());assert.equal(c.events.length,0);
});
test('a stale rejected resume cannot disable a newer successful resume',async()=>{
 const c=context(),pending=[];c.resume=()=>new Promise((resolve,reject)=>pending.push({resolve,reject}));const a=new ChaseAudio(()=>c),old=a.begin(),newer=a.begin();c.state='running';pending[1].resolve();assert.equal(await newer,true);pending[0].reject(new Error('old request'));assert.equal(await old,false);assert.equal(a.active,true);
});
test('original PCM effects are deterministic, finite, non-silent and below clipping',()=>{
 for(const name of ['kick','clap','step','hat','ambient']){const a=soundPCM(name),b=soundPCM(name);let energy=0,peak=0;for(const v of a){assert.ok(Number.isFinite(v));energy+=v*v;peak=Math.max(peak,Math.abs(v));}assert.ok(energy>0);assert.ok(peak<1);assert.deepEqual(a,b);}
});
test('unavailable browser audio degrades without throwing or blocking gameplay',async()=>{
 const audio=new ChaseAudio(()=>null);assert.equal(await audio.begin(),false);assert.equal(audio.available,false);assert.doesNotThrow(()=>audio.update(createMatch()));audio.mute();
});
test('audio scheduling is bounded; pause, mute and replay reuse one context and stop voices',async()=>{
 const c=context();let creations=0;const a=new ChaseAudio(()=>{creations++;return c;});assert.equal(await a.begin(),true);const s=createMatch();s.countdown=0;s.grace=0;s.status='running';
 for(let i=0;i<600;i++){c.advance(.1);a.update(s);assert.ok(a.voices.size<=32);}assert.ok(c.events.length>100);a.pause();assert.equal(a.voices.size,0);assert.equal(c.state,'suspended');await a.begin();assert.equal(creations,1);a.finish('escaped');assert.equal(a.voices.size,3);a.mute();assert.equal(a.active,false);assert.equal(a.voices.size,0);
});
test('stationary player has no footsteps; movement produces step buffers; music can be disabled',async()=>{
 const c=context(),a=new ChaseAudio(()=>c);await a.begin();a.setMusic(false);const s=createMatch('explore');s.countdown=0;s.status='running';s.player.speed=0;
 for(let i=0;i<10;i++){c.advance(.2);a.update(s);}const steps=()=>c.events.filter(v=>v.buffer&&Math.abs(v.buffer.duration-.065)<.0001).length;assert.equal(steps(),0);
 s.player.speed=4.8;for(let i=0;i<10;i++){s.player.z+=1;c.advance(.2);a.update(s);}assert.ok(steps()>0);a.pause();
});
test('Safe Zone entry/expiry schedule cues with music off and pause still stops all voices',async()=>{
 const c=context(),a=new ChaseAudio(()=>c);await a.begin();a.setMusic(false);const s=createMatch('safe');s.status='running';s.countdown=0;s.grace=0;s.safety.zone='unity-rest';s.safety.remaining=18;a.update(s);assert.ok(c.events.length>0);c.advance(.4);const before=c.events.length;s.safety.zone=null;s.safety.remaining=0;a.update(s);assert.ok(c.events.length>before);a.pause();assert.equal(a.voices.size,0);assert.equal(c.state,'suspended');
});

test('decoded offline arrangements crossfade, stop on pause and restart without duplicate loops',async()=>{const c=context();c.decodeAudioData=async bytes=>({duration:32,bytes});const a=new ChaseAudio(()=>c);a.setTracks({explore:new Uint8Array([1,2]),chase:new Uint8Array([3,4])});await a.begin();assert.equal(a.musicLayers.length,2);const s=createMatch('safe');s.status='running';s.countdown=0;s.grace=0;s.bot={x:30,z:30};a.update(s);assert.equal(a.musicMix,'explore');s.bot={...s.player};a.update(s);assert.equal(a.musicMix,'chase');a.setMusic(false);assert.equal(a.musicMix,'muted');const old=a.musicLayers.map(v=>v.node);a.pause();assert.equal(a.musicLayers.length,0);assert.ok(old.every(n=>n.disconnected));await a.begin();assert.equal(a.musicLayers.length,2);a.finish('escaped');assert.equal(a.musicLayers.length,0);a.pause();});

test('a failed older music decode cannot erase a newer successful soundtrack',async()=>{const c=context(),pending=[];c.decodeAudioData=()=>new Promise((resolve,reject)=>pending.push({resolve,reject}));const a=new ChaseAudio(()=>c);a.setTracks({explore:new Uint8Array([1]),chase:new Uint8Array([2])});const old=a.begin();await Promise.resolve();const newer=a.begin();await Promise.resolve();assert.equal(pending.length,4);pending[2].resolve({duration:32});pending[3].resolve({duration:32});assert.equal(await newer,true);pending[0].reject(Error('old decode'));pending[1].reject(Error('old decode'));assert.equal(await old,false);assert.ok(a.musicBuffers);assert.equal(a.musicError,false);assert.equal(a.musicLayers.length,2);a.pause();});
