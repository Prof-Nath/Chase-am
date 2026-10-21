import {Client} from '@colyseus/sdk';
export class GameConnection{
 constructor(world,{clientFactory=url=>new Client(url),onStatus=()=>{},onSnapshot=()=>{},onQuick=()=>{}}={}){Object.assign(this,{world,clientFactory,onStatus,onSnapshot,onQuick});this.status='offline';this.room=null;this.snapshot=null;this.code='';this.seq=0;this.elapsed=0;this.targets=new Map();this.selfRole=null;this.generation=0;this.world.player.root.setEnabled(false);this.world.chaser.root.setEnabled(false);for(const n of world.npcs)n.root.setEnabled(false);}
 setStatus(status){this.status=status;this.onStatus(status);}
 async connect(url,role,code=null){if(this.room)throw Error('Leave the current room first');if(!['runner','chaser'].includes(role))throw Error('Select Runner or Chaser');this.setStatus('connecting');const generation=++this.generation;this.client=this.clientFactory(url);
  try{let invite,id;if(code){const m=/^([A-F0-9]{10})\.([a-f0-9]{32})$/.exec(code.trim());if(!m)throw Error('Paste the complete invitation code');[,id,invite]=m;}else{const bytes=new Uint8Array(16);globalThis.crypto.getRandomValues(bytes);invite=Array.from(bytes,b=>b.toString(16).padStart(2,'0')).join('');}
   const room=code?await this.client.joinById(id,{role,invite}):await this.client.create('chase_connected',{format:'1v1',role,invite});if(generation!==this.generation){if(room.connection?.isOpen)await room.leave();return;}
   this.code=room.roomId+'.'+invite;this.attach(room,role);return this.code;
  }catch(error){this.setStatus('error');throw error;}
 }
 attach(room,role){this.room=room;this.selfRole=role;this.token=room.reconnectionToken;this.seq=0;this.elapsed=0;this.setStatus('connected');
  room.onMessage('snapshot',s=>{this.snapshot=s;this.seq=Math.max(this.seq,s.self.ack+1);this.targets=new Map(s.visible.map(p=>[p.id,p]));this.onSnapshot(s);this.hideMissing();});
  room.onMessage('quick',this.onQuick);room.onDrop(()=>{this.targets.clear();this.hideMissing();this.setStatus('reconnecting');});room.onReconnect(()=>{this.token=room.reconnectionToken;this.setStatus('connected');});room.onLeave(()=>{if(this.room===room){this.room=null;this.targets.clear();this.hideMissing();this.setStatus('disconnected');}});
 }
 hideMissing(){const data=[...this.targets.values()];for(const [role,model] of [['runner',this.world.player],['chaser',this.world.chaser]])model.root.setEnabled(data.some(p=>p.role===role));}
 ready(){if(this.status==='connected')this.room?.send('ready');}
 quick(index){if(this.status==='connected')this.room?.send('quick',index);}
 advance(dt,input={x:0,z:0,sprint:false}){dt=Math.max(0,Math.min(.05,dt));this.elapsed+=dt;
  if(this.status==='connected'&&this.snapshot?.phase==='running'&&this.elapsed>=.05){this.elapsed=0;this.room.send('input',{x:Math.max(-1,Math.min(1,input.x||0)),z:Math.max(-1,Math.min(1,input.z||0)),sprint:!!input.sprint,seq:++this.seq});}
  for(const data of this.targets.values()){const model=data.role==='runner'?this.world.player:this.world.chaser,p=model.root.position,snap=!model.previous||Math.hypot(p.x-data.x,p.z-data.z)>3,t=snap?1:1-Math.exp(-14*dt);const render={...data,x:p.x+(data.x-p.x)*t,z:p.z+(data.z-p.z)*t};this.world.syncCharacter(model,render,this.snapshot?.phase==='running'?dt:0);}
  return this.selfRole==='runner'?this.world.player:this.world.chaser;
 }
 async reconnect(){if(!this.client||!this.token)throw Error('No held seat to reconnect');const old=this.room;if(old)old.reconnection.enabled=false;this.setStatus('reconnecting');const room=await this.client.reconnect(this.token);this.attach(room,this.selfRole);}
 async leave(){this.generation++;const room=this.room;this.room=null;if(room){room.reconnection.enabled=false;if(room.connection?.isOpen)await room.leave();}this.snapshot=null;this.targets.clear();this.hideMissing();this.setStatus('offline');}
}
