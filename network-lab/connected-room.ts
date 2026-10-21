// Separate, deliberately 1v1-only gameplay connection. No public service.
import {Server,ServerError,createRouter,createEndpoint} from '@colyseus/core';
import {WebSocketTransport} from '@colyseus/ws-transport';
import {createServer} from 'node:http';import {readFile} from 'node:fs/promises';import {resolve} from 'node:path';
import {ChaseRoom} from './room.ts';
export class ConnectedRoom extends ChaseRoom {
 onJoin(client:any,options:any){super.onJoin(client,options);this.members.get(client.sessionId).game.safety.enabled=false;}
 async onCreate(options:any){if(options.format&&options.format!=='1v1')throw new ServerError(400,'Connected gameplay lab supports 1v1 only');await super.onCreate({...options,format:'1v1'});}
}
export async function startConnectedLab({port=0,root=resolve(import.meta.dirname,'../dist')}={}){
 const http=createServer();
 const server=new Server({transport:new WebSocketTransport({server:http}),gracefullyShutdown:false});
 // Register fixed static endpoints through Colyseus' router. Competing Node
 // request listeners would send two responses to matchmaking/static requests.
 const assets=[['page','/network/','network/index.html','text/html; charset=utf-8'],['script','/network/connected.js','network/connected.js','text/javascript; charset=utf-8'],['style','/network/styles.css','network/styles.css','text/css; charset=utf-8']];
 server.router=createRouter({home:createEndpoint('/',{method:'GET'},async()=>new Response(null,{status:302,headers:{Location:'/network/'}})),...Object.fromEntries(assets.map(([name,path,file,type])=>[name,createEndpoint(path,{method:'GET'},async()=>{try{return new Response(await readFile(resolve(root,file)),{headers:{'Content-Type':type,'Cache-Control':'no-store'}});}catch{return new Response('Build the game first: npm run build',{status:404});}})]))});
 server.define('chase_connected',ConnectedRoom);await server.listen(port,'127.0.0.1');const address=http.address();if(!address||typeof address==='string')throw Error('No local address');return {server,url:'http://127.0.0.1:'+address.port};
}
