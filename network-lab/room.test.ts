import test from 'node:test';import assert from 'node:assert/strict';import {randomBytes} from 'node:crypto';
import {Client} from '@colyseus/sdk';import {startLocalLab} from './room.ts';
function nextSnapshot(room:any,predicate:(s:any)=>boolean){return new Promise<any>((resolve,reject)=>{const timer=setTimeout(()=>reject(new Error('snapshot timeout')),4000);const remove=room.onMessage('snapshot',(s:any)=>{if(predicate(s)){clearTimeout(timer);remove();resolve(s);}});});}
test('local Colyseus SDK clients create private 1v1/2v2/3v3 rooms, enforce roles/invites and receive shared timers',{timeout:15000},async()=>{
 const {server,url}=await startLocalLab();const open:any[]=[];
 try{for(const count of [2,4,6]){const invite=randomBytes(16).toString('hex'),format=count===2?'1v1':count===4?'2v2':'3v3';const first=await new Client(url).create('chase_lab',{format,role:'runner',invite});open.push(first);assert.match(first.roomId,/^[A-F0-9]{10}$/);
   await assert.rejects(new Client(url).joinById(first.roomId,{role:'chaser',invite:'0'.repeat(32)}));
   const clients=[first];for(let i=1;i<count;i++){const room=await new Client(url).joinById(first.roomId,{role:i<count/2?'runner':'chaser',invite});clients.push(room);open.push(room);}
   await assert.rejects(new Client(url).joinById(first.roomId,{role:'runner',invite}));
   const snapshots=clients.map(r=>nextSnapshot(r,s=>s.phase==='running'));for(const r of clients)r.send('ready');const states=await Promise.all(snapshots);assert.ok(states.every(s=>s.members.length===count));assert.ok(Math.max(...states.map(s=>s.time))-Math.min(...states.map(s=>s.time))<.11);
   for(const r of clients)await r.leave();
  }}finally{for(const r of open)try{if(r.connection?.isOpen)await r.leave();}catch{}await server.gracefullyShutdown(false);}
});
test('local room owns movement; invalid/replayed coordinate input cannot teleport a client',{timeout:15000},async()=>{
 const {server,url}=await startLocalLab(),invite=randomBytes(16).toString('hex');let runner:any,chaser:any;
 try{runner=await new Client(url).create('chase_lab',{format:'1v1',role:'runner',invite});chaser=await new Client(url).joinById(runner.roomId,{role:'chaser',invite});const ready=nextSnapshot(runner,s=>s.phase==='running');runner.send('ready');chaser.send('ready');const initial=await ready,start=initial.visible.find((p:any)=>p.id===runner.sessionId);
  runner.send('input',{x:900,z:900,sprint:true,seq:1});const idle=await nextSnapshot(runner,s=>s.time<119.8);assert.equal(idle.self.ack,-1);assert.equal(idle.visible.find((p:any)=>p.id===runner.sessionId).x,start.x);
  runner.send('input',{x:0,z:1,sprint:false,seq:2});const moved=await nextSnapshot(runner,s=>s.self.ack===2&&s.visible.find((p:any)=>p.id===runner.sessionId).z>start.z+.1);const p=moved.visible.find((p:any)=>p.id===runner.sessionId);assert.ok(p.z<start.z+2);runner.send('input',{x:1,z:0,sprint:false,seq:1});const replay=await nextSnapshot(runner,s=>s.time<moved.time-.1);assert.equal(replay.self.ack,2);assert.equal(replay.visible.find((p:any)=>p.id===runner.sessionId).x,start.x);
 }finally{if(runner?.connection?.isOpen)await runner.leave();if(chaser?.connection?.isOpen)await chaser.leave();await server.gracefullyShutdown(false);}
});
test('local snapshots hide unseen opponents; quick messages are team scoped and rate limited',{timeout:15000},async()=>{
 const {server,url}=await startLocalLab(),invite=randomBytes(16).toString('hex');let r:any,c:any,interval:any;
 try{r=await new Client(url).create('chase_lab',{format:'1v1',role:'runner',invite});c=await new Client(url).joinById(r.roomId,{role:'chaser',invite});r.onMessage('*',()=>{});c.onMessage('*',()=>{});const ready=nextSnapshot(r,s=>s.phase==='running');r.send('ready');c.send('ready');await ready;let seq=0;interval=setInterval(()=>r.send('input',{x:1,z:0,sprint:false,seq:++seq}),50);
  await nextSnapshot(r,s=>s.visible.find((p:any)=>p.id===r.sessionId)?.x>10);clearInterval(interval);interval=null;const hidden=await nextSnapshot(c,s=>!s.visible.some((p:any)=>p.id===r.sessionId));assert.ok(hidden.members.every((p:any)=>!('x' in p)&&!('z' in p)));const own:any[]=[],enemy:any[]=[];r.onMessage('quick',(v:any)=>own.push(v));c.onMessage('quick',(v:any)=>enemy.push(v));r.send('quick',0);r.send('quick',0);await nextSnapshot(r,s=>s.time<hidden.time-.15);assert.equal(own.length,1);assert.equal(enemy.length,0);
 }finally{if(interval)clearInterval(interval);if(r?.connection?.isOpen)await r.leave();if(c?.connection?.isOpen)await c.leave();await server.gracefullyShutdown(false);}
});
test('local dropped connection can resume the held seat with its reconnection token',{timeout:15000},async()=>{
 const {server,url}=await startLocalLab(),invite=randomBytes(16).toString('hex');let r:any,c:any,resumed:any;
 try{r=await new Client(url).create('chase_lab',{format:'1v1',role:'runner',invite});c=await new Client(url).joinById(r.roomId,{role:'chaser',invite});r.onMessage('*',()=>{});c.onMessage('*',()=>{});const ready=nextSnapshot(c,s=>s.phase==='running');r.send('ready');c.send('ready');await ready;const id=r.sessionId,token=r.reconnectionToken;r.reconnection.enabled=false;const dropped=nextSnapshot(c,s=>s.members.find((p:any)=>p.id===id)?.connected===false);r.connection.close(4002);await dropped;
  resumed=await new Client(url).reconnect(token);resumed.onMessage('*',()=>{});assert.equal(resumed.sessionId,id);const s=await nextSnapshot(c,s=>s.members.find((p:any)=>p.id===id)?.connected===true);assert.equal(s.members.length,2);assert.ok(s.time<120);
 }finally{for(const p of [r,c,resumed])if(p?.connection?.isOpen)await p.leave();await server.gracefullyShutdown(false);}
});
