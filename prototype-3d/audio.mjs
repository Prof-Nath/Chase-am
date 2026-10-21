// Original project music and synthesized effects; all assets are offline.
import {chaseFeedback} from './feedback.mjs';
export function soundPCM(kind,rate=22050){
 const duration={kick:.18,clap:.12,step:.065,hat:.055,ambient:2}[kind]||.12;
 const data=new Float32Array(Math.ceil(rate*duration));let seed=13007,last=0;
 for(let i=0;i<data.length;i++){const t=i/rate,env=Math.exp(-t/(kind==='ambient'?5:duration/5));seed=(Math.imul(seed,1664525)+1013904223)>>>0;const noise=seed/2147483648-1;
  if(kind==='kick')data[i]=Math.sin(2*Math.PI*(46*t+8*(1-Math.exp(-35*t))))*env*.7;
  else if(kind==='ambient'){last=last*.985+noise*.015;data[i]=last*.24;}
  else if(kind==='hat')data[i]=(noise-last)*env*.28;
  else data[i]=(noise*.35+Math.sin(2*Math.PI*(kind==='step'?115:190)*t)*.25)*env;
  if(kind!=='ambient')last=noise;
 }return data;
}
export class ChaseAudio{
 constructor(factory=()=>{const C=globalThis.AudioContext||globalThis.webkitAudioContext;return C?new C():null;}){this.musicError=false;this.musicData=null;this.musicBuffers=null;this.musicLayers=[];this.musicMix=null;this.epoch=0;this.factory=factory;this.ctx=null;this.master=null;this.enabled=true;this.music=true;this.volume=.35;this.voices=new Set();this.buffers=new Map();this.active=false;this.available=true;this.step=0;this.next=0;this.lastDanger=0;this.lastSeen=false;this.travel=0;this.lastPosition=null;this.lastCountdown=-1;this.wasSafe=false;this.lastSafeSecond=-1;this.nextAmbient=0;this.warningAt=0;}
 async begin(enabled=this.enabled){this.stopMusic();const epoch=++this.epoch;this.enabled=enabled;if(!enabled){this.pause();return false;}try{if(!this.ctx){this.ctx=this.factory();if(!this.ctx){this.available=false;return false;}this.master=this.ctx.createGain();this.master.connect(this.ctx.destination);}
  for(const node of [...this.voices]){try{node.stop();}catch{}}this.voices.clear();this.step=0;this.lastDanger=0;this.lastSeen=false;this.travel=0;this.lastCountdown=-1;this.wasSafe=false;this.lastSafeSecond=-1;this.warningAt=0;
  await this.ctx.resume();if(this.musicData&&!this.musicBuffers&&this.ctx.decodeAudioData){try{const decoded=await Promise.all(Object.entries(this.musicData).map(async([name,bytes])=>[name,await this.ctx.decodeAudioData(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength))]));if(epoch!==this.epoch)return false;this.musicBuffers=Object.fromEntries(decoded);this.musicError=false;}catch{if(epoch===this.epoch){this.musicBuffers=null;this.musicError=true;}}}if(epoch!==this.epoch)return false;this.available=this.ctx.state==='running';this.active=this.available;this.master.gain.setValueAtTime(this.volume,this.ctx.currentTime);this.next=this.ctx.currentTime+.025;this.nextAmbient=this.next+1;this.startMusic();this.lastPosition=null;return this.available;
 }catch{if(epoch!==this.epoch)return false;this.available=false;this.active=false;return false;}}
 setVolume(v){this.volume=Math.max(0,Math.min(.65,v));if(this.master&&this.ctx)this.master.gain.setValueAtTime(this.volume,this.ctx.currentTime);}
 setTracks(data){this.musicData=data;}
 startMusic(){this.stopMusic();if(!this.musicBuffers||!this.active)return;const c=this.ctx;for(const name of ['explore','chase']){const node=c.createBufferSource(),amp=c.createGain();node.buffer=this.musicBuffers[name];node.loop=true;node.connect(amp);amp.connect(this.master);amp.gain.value=0;node.start(c.currentTime+.02);this.musicLayers.push({node,amp,name});}this.musicMix=null;}
 stopMusic(){for(const {node,amp} of this.musicLayers){try{node.stop();node.disconnect();amp.disconnect();}catch{}}this.musicLayers=[];this.musicMix=null;}
 mixMusic(danger){const c=this.ctx,key=this.music?(danger?'chase':'explore'):'muted';if(key===this.musicMix)return;this.musicMix=key;for(const {amp,name} of this.musicLayers){const value=key===name?.68:0;const g=amp.gain;g.cancelScheduledValues?.(c.currentTime);g.setValueAtTime(g.value,c.currentTime);if(g.linearRampToValueAtTime)g.linearRampToValueAtTime(value,c.currentTime+1.2);else g.setValueAtTime(value,c.currentTime);}}
 setMusic(value){this.music=!!value;if(!this.music)this.mixMusic(false);}
 pause(){this.stopMusic();this.epoch++;this.active=false;for(const node of [...this.voices]){try{node.stop();}catch{}}this.voices.clear();if(this.master&&this.ctx)this.master.gain.setValueAtTime(0,this.ctx.currentTime);if(this.ctx)this.ctx.suspend().catch(()=>{});this.lastPosition=null;this.travel=0;}
 mute(){this.enabled=false;this.pause();}
 track(node,amp){this.voices.add(node);node.onended=()=>{this.voices.delete(node);try{node.disconnect();amp?.disconnect();}catch{}};return node;}
 sample(kind,when,gain=.15){if(!this.active||this.voices.size>=32)return;const ctx=this.ctx;if(!this.buffers.has(kind)){const data=soundPCM(kind,ctx.sampleRate),buffer=ctx.createBuffer(1,data.length,ctx.sampleRate);buffer.copyToChannel(data,0);this.buffers.set(kind,buffer);}
  const amp=ctx.createGain(),node=this.track(ctx.createBufferSource(),amp);node.buffer=this.buffers.get(kind);amp.gain.value=gain;node.connect(amp);amp.connect(this.master);node.start(when);node.stop(when+node.buffer.duration);}
 tone(hz,when,duration,gain=.1,slide=hz){if(!this.active||this.voices.size>=32)return;const c=this.ctx,amp=c.createGain(),node=this.track(c.createOscillator(),amp);node.type='sine';node.frequency.setValueAtTime(hz,when);node.frequency.exponentialRampToValueAtTime(Math.max(20,slide),when+duration);amp.gain.setValueAtTime(.0001,when);amp.gain.exponentialRampToValueAtTime(Math.max(.0002,gain),when+.009);amp.gain.exponentialRampToValueAtTime(.0001,when+duration);node.connect(amp);amp.connect(this.master);node.start(when);node.stop(when+duration+.02);}
 update(match){if(!this.active||!this.enabled||this.ctx?.state!=='running')return;try{this.schedule(match);}catch{this.pause();this.available=false;}}
 schedule(match){const c=this.ctx,now=c.currentTime,f=chaseFeedback(match);if(!['running','ready'].includes(match.status))return;
  this.mixMusic(f.level>0&&match.mode!=='explore');
  const safe=!!match.safety?.zone,second=Math.ceil(match.safety?.remaining||0);if(safe&&!this.wasSafe){this.tone(440,now,.13,.07);this.tone(660,now+.15,.18,.07);}if(!safe&&this.wasSafe)this.tone(250,now,.18,.07,180);if(safe&&second<=5&&second!==this.lastSafeSecond)this.tone(700,now,.07,.05);this.wasSafe=safe;this.lastSafeSecond=second;
  if(match.countdown>0){const n=Math.ceil(match.countdown);if(n!==this.lastCountdown){this.tone(440,now,.08,.08);this.lastCountdown=n;}}
  if(f.seen&&!this.lastSeen&&now>this.warningAt){this.tone(660,now,.11,.10,880);this.tone(880,now+.13,.10,.08);this.warningAt=now+2;}this.lastSeen=f.seen;
  if(f.level>=2&&this.lastDanger<2&&now>this.warningAt){this.tone(240,now,.16,.08,170);this.warningAt=now+2;}this.lastDanger=f.level;
  if(this.next<now-.3)this.next=now+.02;
  let loops=0;while(this.next<now+.16&&loops++<8){const s=this.step%16,t=this.next;
   if(this.music&&!this.musicData&&match.countdown<=0){if(match.mode!=='explore'){if(s%4===0)this.sample('kick',t,.28);if(s%8===4)this.sample('clap',t,.13);if(s%2===0)this.sample('hat',t,.10);if([3,7,10,14].includes(s))this.tone(640+(s%3)*110,t,.07,.035);}
    if(s%4===0)this.tone([110,130.813,146.832,164.814][Math.floor(s/4)],t,.25,match.mode!=='explore'?.11:.035);}
   if(!this.musicData&&f.level===3&&s%4===0){this.sample('kick',t,.16);this.sample('kick',t+.11,.10);}
   this.step++;this.next+=60/f.tempo/4;
  }
  if(match.inVehicle&&match.countdown<=0&&now>(this.nextEngine||0)){this.tone(48+(match.player.speed||0)*3.7,now,.22,.023,52+(match.player.speed||0)*3.7);this.nextEngine=now+.2;}
  if(!match.inVehicle&&this.lastPosition&&match.countdown<=0){const d=Math.hypot(match.player.x-this.lastPosition.x,match.player.z-this.lastPosition.z);if(d<2)this.travel+=d;if(this.travel>(match.player.speed>6.8?1.6:1.35)){this.sample('step',now,.15);this.travel=0;}}
  this.lastPosition={x:match.player.x,z:match.player.z};
  if(now>this.nextAmbient){this.sample('ambient',now,.08);this.tone(1450,now+.12,.10,.018,1920);this.tone(1800,now+.30,.08,.012,1500);this.nextAmbient=now+7;}
 }
 finish(outcome){if(!this.active)return;this.stopMusic();for(const node of [...this.voices]){try{node.stop();}catch{}}this.voices.clear();const t=this.ctx.currentTime;if(outcome==='escaped'){[440,554,660].forEach((hz,i)=>this.tone(hz,t+i*.13,.25,.10));}else{this.tone(220,t,.35,.12,80);}this.lastPosition=null;}
}
