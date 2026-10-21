import {startConnectedLab} from './connected-room.ts';
const {server,url}=await startConnectedLab({port:2567});console.log('CHASE AM! connected 1v1 lab: '+url+'/network/');console.log('Open this address in two browser tabs. Local computer only; no hosted online service.');
process.on('SIGINT',async()=>{await server.gracefullyShutdown(false);process.exit(0);});
