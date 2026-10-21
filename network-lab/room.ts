// Isolated loopback transport proof. Not wired into the browser game or hosting.
import {Server,Room,ServerError,type Client} from '@colyseus/core';
import {WebSocketTransport} from '@colyseus/ws-transport';
import {createServer} from 'node:http';
import {randomBytes,timingSafeEqual} from 'node:crypto';
import {roomConfig,canTakeRole,teamOutcome,quickMessages} from '../prototype-3d/team-rules.mjs';
import {createMatch,tick,clearLine,distance} from '../prototype-3d/rules.mjs';
import {createSafety,captureProtected} from '../prototype-3d/safe-zones.mjs';

type Input={x:number,z:number,sprint:boolean,seq:number};
export class ChaseRoom extends Room {
 config:any;invite='';members=new Map<string,any>();phase='lobby';remaining=120;outcome:string|null=null;epoch=0;
 async onCreate(options:any){
  this.config=roomConfig(options.format||'1v1');this.maxClients=this.config.maxHumans;
  if(typeof options.invite!=='string'||!/^[a-f0-9]{32}$/.test(options.invite))throw new Error('Use a random 128-bit invite');
  this.invite=options.invite;this.roomId=randomBytes(5).toString('hex').toUpperCase();await this.setPrivate(true);
  this.setSimulationInterval(()=>this.advance(.05),50);
  this.onMessage('input',(client,message)=>this.input(client,message));
  this.onMessage('ready',client=>{const p=this.members.get(client.sessionId);if(!p||this.phase!=='lobby')return;p.ready=true;
   if(this.members.size===this.maxClients&&[...this.members.values()].every(p=>p.ready)){this.phase='running';this.remaining=120;}});
  this.onMessage('quick',(client,message)=>{const p=this.members.get(client.sessionId);if(!p||typeof message!=='number'||!quickMessages[message]||this.epoch-p.quickAt<2)return;p.quickAt=this.epoch;for(const c of this.clients)if(this.members.get(c.sessionId)?.role===p.role)c.send('quick',{from:client.sessionId,message:quickMessages[message]});});
 }
 onAuth(client:Client,options:any){const a=Buffer.from(this.invite),b=Buffer.from(typeof options.invite==='string'?options.invite:'');if(a.length!==b.length||!timingSafeEqual(a,b))throw new ServerError(403,'Invalid invite');if(this.phase!=='lobby'||!canTakeRole(this.config,[...this.members.values()],options.role))throw new ServerError(403,'Role unavailable');return true;}
 onJoin(client:Client,options:any){
  if(!canTakeRole(this.config,[...this.members.values()],options.role))throw new Error('Role full');
  const index=[...this.members.values()].filter(p=>p.role===options.role).length;
  const game=createMatch('explore','street');game.countdown=0;game.status='running';game.grace=0;game.safety=createSafety(options.role==='runner',1);
  Object.assign(game.player,{x:index*1.2,z:options.role==='runner'?-15:-22});
  this.members.set(client.sessionId,{role:options.role,game,ready:false,connected:true,status:'active',input:{x:0,z:0,sprint:false,seq:-1},received:0,windowAt:0,lastInputAt:0,quickAt:-10});
 }
 input(client:Client,value:any){const p=this.members.get(client.sessionId);if(!p||this.phase!=='running'||p.status!=='active')return;
  if(!value||!Number.isSafeInteger(value.seq)||value.seq<=p.input.seq||!Number.isFinite(value.x)||!Number.isFinite(value.z)||Math.abs(value.x)>1||Math.abs(value.z)>1||typeof value.sprint!=='boolean')return;
  if(this.epoch-p.windowAt>=1){p.received=0;p.windowAt=this.epoch;}if(++p.received>30)return;
  const m=Math.hypot(value.x,value.z);p.input={x:value.x/Math.max(1,m),z:value.z/Math.max(1,m),sprint:value.sprint,seq:value.seq};p.lastInputAt=this.epoch;
 }
 advance(dt:number){this.epoch+=dt;
  if(this.phase==='running'){
   this.remaining=Math.max(0,this.remaining-dt);
   for(const p of this.members.values())if(p.status==='active'){if(this.epoch-p.lastInputAt>.25)p.input={...p.input,x:0,z:0,sprint:false};tick(p.game,p.input,dt);}
   const all=[...this.members.values()],chasers=all.filter(p=>p.role==='chaser');
   for(const r of all.filter(p=>p.role==='runner'&&p.status==='active'))if(!captureProtected(r.game)&&chasers.some(c=>c.status==='active'&&distance(c.game.player,r.game.player)<.8&&clearLine(c.game.player,r.game.player)))r.status='caught';
   this.outcome=teamOutcome(all,this.remaining);if(this.outcome)this.phase='ended';
  }
  for(const c of this.clients){const self=this.members.get(c.sessionId);if(!self)continue;
   // Position data is sent per recipient, never a global all-player schema.
   const visible=[...this.members].filter(([id,p])=>id===c.sessionId||p.role===self.role||(distance(self.game.player,p.game.player)<22&&clearLine(self.game.player,p.game.player))).map(([id,p])=>({id,role:p.role,status:p.status,x:p.game.player.x,z:p.game.player.z,heading:p.game.player.heading||0,walk:p.game.player.walk||0,speed:p.game.player.speed||0,outfit:p.game.player.outfit||0}));
   c.send('snapshot',{tick:this.epoch,phase:this.phase,time:this.remaining,outcome:this.outcome,visible,self:{id:c.sessionId,role:self.role,status:self.status,stamina:self.game.stamina,safety:self.role==='runner'?self.game.safety:null,ack:self.input.seq},members:[...this.members].map(([id,p])=>({id,role:p.role,connected:p.connected,ready:p.ready,status:p.status}))});
  }
 }
 onDrop(client:Client){const p=this.members.get(client.sessionId);if(p){p.connected=false;p.input={...p.input,x:0,z:0,sprint:false};}this.allowReconnection(client,10).catch(()=>{});}
 onReconnect(client:Client){const p=this.members.get(client.sessionId);if(p)p.connected=true;}
 onLeave(client:Client){const p=this.members.get(client.sessionId);if(this.phase==='running'&&p){p.connected=false;p.status='forfeit';}else this.members.delete(client.sessionId);}
}
export async function startLocalLab(){const http=createServer(),server=new Server({transport:new WebSocketTransport({server:http}),gracefullyShutdown:false});server.define('chase_lab',ChaseRoom);await server.listen(0,'127.0.0.1');const address=http.address();if(!address||typeof address==='string')throw new Error('Local address unavailable');return {server,url:'http://127.0.0.1:'+address.port};}
