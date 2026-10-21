export const teamIdentity={runner:{color:'#327a89',symbol:'◇',pattern:'diamond'},chaser:{color:'#b64c48',symbol:'Ⅱ',pattern:'twin-stripes'}};
export const roomFormats={'1v1':{runners:1,chasers:1,maxHumans:2},'2v2':{runners:2,chasers:2,maxHumans:4},'3v3':{runners:3,chasers:3,maxHumans:6}};
export const quickMessages=['I SEE AM!','CHECK THE MARKET!','SAFE ZONE NEARBY!','NEED HELP!'];
export function roomConfig(format='1v1',objective='survival'){
 if(!Object.hasOwn(roomFormats,format))throw new Error('Use 1v1, 2v2 or 3v3');
 if(!['survival','escape','hybrid'].includes(objective))throw new Error('Unknown objective');
 return {format,objective,...roomFormats[format],rescue:false,maxRescues:1};
}
export function canTakeRole(config,members,role){return ['runner','chaser'].includes(role)&&members.length<config.maxHumans&&members.filter(m=>m.role===role).length<config[role==='runner'?'runners':'chasers'];}
export function teamOutcome(members,time,objective='survival'){
 const runners=members.filter(m=>m.role==='runner');if(!runners.length)return null;
 if(['escape','hybrid'].includes(objective)&&runners.some(m=>m.status==='escaped'))return 'runners';
 if(runners.every(m=>['caught','forfeit'].includes(m.status)))return 'chasers';
 const chasers=members.filter(m=>m.role==='chaser');if(chasers.length&&chasers.every(m=>m.status==='forfeit'))return 'runners';
 if(time<=0)return objective==='escape'?'chasers':'runners';
 return null;
}
// Optional rescue contract for later team simulation. Not enabled in 0.9 modes.
export function canRescue({enabled=false,rescuesLeft=0,time=0,actor,target,chasers=[],hold=0,lineOfSight=false}){
 const d=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
 return enabled&&lineOfSight&&rescuesLeft>0&&time>0&&actor?.role==='runner'&&actor.status==='active'&&target?.role==='runner'&&target.status==='caught'&&d(actor,target)<=1.5&&hold>=3&&!chasers.some(c=>d(c,target)<3);
}
