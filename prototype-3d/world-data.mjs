// Fictional Nigerian-inspired Unity District plus its connected expressway. Distances are metres on X/Z.
export const bounds={x:145,z:190};
// Keep on-foot navigation planning focused on the dense playable district; outside it, the connected road remains walkable.
export const navigationBounds={x:82,z:86};
export const roads=[{id:'unity-road',x:0,z:0,w:8,d:88},{id:'market-road',x:0,z:8,w:80,d:7},
 {id:'north-link',x:0,z:-32,w:60,d:5},{id:'south-link',x:0,z:34,w:60,d:6},
 {id:'west-link',x:-27,z:1,w:6,d:66},{id:'east-link',x:27,z:1,w:6,d:66},
 {id:'outer-north',x:0,z:-48,w:98,d:6},{id:'outer-south',x:0,z:46,w:98,d:6},
 {id:'outer-west',x:-45,z:-1,w:6,d:100},{id:'outer-east',x:45,z:-1,w:6,d:100},
 {id:'market-extension',x:39,z:8,w:24,d:7},{id:'ayo-extension',x:-39,z:-32,w:24,d:5},
 {id:'south-connection',x:0,z:41,w:8,d:16},{id:'north-connection',x:0,z:-42,w:8,d:16}];
// Extension streets join the old ring at four junctions; no isolated scenery islands.
roads.push({id:'western-avenue',x:-64,z:0,w:8,d:144},{id:'eastern-avenue',x:64,z:0,w:8,d:144},
 {id:'north-avenue',x:0,z:-70,w:136,d:8},{id:'south-avenue',x:0,z:70,w:136,d:8},
 {id:'market-cross',x:0,z:8,w:136,d:8},{id:'north-cross',x:0,z:-48,w:136,d:7},
 {id:'south-cross',x:0,z:46,w:136,d:7},{id:'north-main',x:0,z:-59,w:8,d:24},
 {id:'south-main',x:0,z:59,w:8,d:24},{id:'north-west-cut',x:-27,z:-59,w:4,d:22},
 {id:'south-east-cut',x:27,z:59,w:4,d:22},
 // Long Lagos-inspired outer expressway connected through the north-side feeder.
 {id:'expressway-feeder',x:0,z:-108,w:16,d:78},
 {id:'north-expressway',x:0,z:-148,w:270,d:24},
 {id:'expressway-east-ramp',x:78,z:-108,w:14,d:78},
 {id:'expressway-west-ramp',x:-78,z:-108,w:14,d:78});
export const buildings=[
 {id:'adeola',x:-11,z:-22,w:12,d:12,h:4.8,color:'#d99b76',label:'ADEOLA COMPOUND'},
 {id:'unity',x:-12,z:-4,w:14,d:12,h:4.2,color:'#88a9a1',label:'UNITY COURT'},
 {id:'sunny',x:-14,z:21,w:16,d:12,h:4.7,color:'#d9b65e',label:'SUNNY COMPOUND'},
 {id:'tailor',x:12,z:-22,w:14,d:12,h:4.4,color:'#c58c85',label:'AUNTY TAILOR'},
 {id:'west-home',x:-34,z:-17,w:7,d:8,h:3.5,color:'#c4b597',label:'ILE AYO'},
 {id:'north-home',x:-16,z:-40,w:10,d:4,h:3.6,color:'#b4bda8',label:'ADEBAYO CLOSE'},
 {id:'north-court',x:14,z:-40,w:12,d:5,h:3.8,color:'#c5a281',label:'NEW DAWN COURT'},
 {id:'west-court',x:-34,z:23,w:8,d:10,h:4,color:'#b6a399',label:'PEACE COMPOUND'},
 {id:'east-court',x:35,z:25,w:6,d:8,h:3.8,color:'#d0b481',label:'UNITY HOUSE'},
 {id:'east-home',x:35,z:-21,w:6,d:10,h:3.7,color:'#9baea7',label:'OKE STREET'},
 {id:'repair-kiosk',x:34,z:-2,w:5,d:4,h:2.8,color:'#5a827c',label:'TUNDE REPAIRS · POS',kiosk:true},
 {id:'food-kiosk',x:-34,z:4,w:5,d:4,h:2.8,color:'#b9835c',label:'MAMA BISI KITCHEN',kiosk:true},
];
// Residential corners form cover and sight breaks along the district loop.
buildings.push(...[
 ['west-north',-74,-56,'OKE AYO COMPOUND','#c69e7c'],['west-south',-74,37,'ILE IRE','#a6b8a2'],
 ['east-north',74,-36,'NEW DAWN ESTATE','#b3aea0'],['east-south',74,56,'UNITY TRANSPORT','#d2b16e'],
 ['north-west',-45,-80,'AYO RESIDENCES','#b59b8c'],['north-east',32,-80,'OKE STREET HOMES','#91afa6'],
 ['south-west',-31,80,'PEACE COURT','#d9b65e'],['south-east',44,80,'MARKET VIEW','#c58c85'],
 ['west-inner',-54,-18,'AYO COURT','#c6ae8c'],['east-inner',54,26,'ILE ALAAFIA','#9eaba5']
].map(([id,x,z,label,color])=>({id,x,z,w:9,d:12,h:4,color,label})));
// Roofless interiors keep the chase camera readable and provide two exits.
export const interiors=[
 {id:'reading-room',label:'UNITY READING ROOM',x:-16,z:40,w:12,d:8,h:3,color:'#d99b76'},
 {id:'craft-workshop',label:'AYO CRAFT WORKSHOP',x:-34,z:-39,w:10,d:8,h:3,color:'#88a9a1'},
 {id:'market-store',label:'MAMA TOWN STORE',x:36,z:38,w:9,d:8,h:3,color:'#88a9a1'},
];
interiors.push({id:'food-court',label:'OKE AYO FOOD COURT',x:-53,z:28,w:12,d:10,h:3,color:'#c69e7c'},
 {id:'cycle-workshop',label:'UNITY CYCLE WORKSHOP',x:53,z:-25,w:11,d:12,h:3,color:'#88a9a1'},
 {id:'community-hall',label:'UNITY COMMUNITY HALL',x:16,z:59,w:12,d:10,h:3,color:'#d9b65e'},
 {id:'north-shop',label:'AYO PROVISIONS',x:-16,z:-59,w:12,d:10,h:3,color:'#a9b59d'});
export function interiorWalls(b){const side=(b.w-2.4)/2;
 return [{x:b.x-b.w/2,z:b.z,w:.3,d:b.d,h:b.h},{x:b.x+b.w/2,z:b.z,w:.3,d:b.d,h:b.h},
 ...[-1,1].flatMap(z=>[-1,1].map(x=>({x:b.x+x*(1.2+side/2),z:b.z+z*b.d/2,w:side,d:.3,h:b.h})))];
}
export const destinations=[{name:'MAMA TOWN MARKET',x:14,z:23},{name:'UNITY READING ROOM',x:-16,z:40},{name:'AYO CRAFT WORKSHOP',x:-34,z:-39},{name:'UNITY BUS STOP',x:34,z:13},{name:'SABI MART',x:13,z:-4}];
destinations.push({name:'OKE AYO FOOD COURT',x:-53,z:28},{name:'UNITY CYCLE WORKSHOP',x:53,z:-25},{name:'UNITY COMMUNITY HALL',x:16,z:59},{name:'AYO PROVISIONS',x:-16,z:-59});
export const compounds=[{id:'ayo-yard',x:-34,z:-17,w:10,d:16,gate:4,h:1.3},
 {id:'adebayo-yard',x:-16,z:-39,w:16,d:8,gate:4,h:1.3}];
export const shop={id:'sabi',x:13,z:-4,w:14,d:12,h:3.6,label:'SABI MART',fictional:true,sponsored:false,approved:false};
export const districtIdentity={name:'Unity District',inspiration:'Fictional Nigerian neighbourhood',fictional:true,sponsored:false,approved:false};
export const stalls=[{x:8,z:20},{x:14,z:20},{x:20,z:20},{x:8,z:26},{x:20,z:26}];
stalls.push(...[[-55,57],[-49,57],[-55,63],[-49,63],[51,-57],[57,-57]].map(([x,z])=>({x,z})));
export const poles=[{x:22,z:-31},{x:22,z:-9},{x:22,z:13},{x:22,z:34},{x:-22,z:-32},{x:-22,z:-12},{x:-22,z:12},{x:-22,z:34}];
export const props=[{x:-3.5,z:-1,w:1.1,d:1.3,h:1.1},{x:3.5,z:13,w:1,d:1.5,h:1.2},{x:-22,z:8,w:1.5,d:1.5,h:1.2},
 {x:34,z:15,w:6,d:.8,h:.7},{x:31.2,z:15,w:.25,d:.25,h:2.8},{x:36.8,z:15,w:.25,d:.25,h:2.8},
 ...[ [5.3,16.8],[23,19.5],[-31,7] ].map(([x,z])=>({x,z,w:.065,d:.065,h:2.7,umbrella:true})),
 ...poles.map(p=>({...p,w:.42,d:.42,h:6.2,pole:true})),
 ...[[-20,-8],[-20,16],[19,-9],[32,1]].map(([x,z])=>({x,z,w:.65,d:.65,h:1.02,drum:true})),
 ...[[-21,-1],[-21,2],[5,28]].map(([x,z])=>({x,z,w:.5,d:.5,h:.6,stool:true})),
 ...[[-24,-26],[24,-25],[-24,24],[24,28],[-23,-13],[24,0],[-26,0]].map(([x,z])=>({x,z,w:.45,d:.45,h:3.4,tree:true}))];
export const kekes=[
 {id:'start-rank',x:2,z:-9,w:2.25,d:3,h:2.1,parked:true,drivable:true,heading:0},
 {id:'junction-rank',x:32,z:8,w:2.25,d:3,h:2.1,parked:true,drivable:true,heading:Math.PI/2},
 {id:'feeder-rank',x:2,z:-77,w:2.25,d:3,h:2.1,parked:true,drivable:true,heading:Math.PI},
 {id:'expressway-rival',x:48,z:-148,w:2.25,d:3,h:2.1,parked:true,drivable:true,heading:-Math.PI/2},
 {id:'expressway-spare',x:-48,z:-145,w:2.25,d:3,h:2.1,parked:true,drivable:true,heading:Math.PI/2},
 {id:'expressway-spare-west',x:-66,z:-151,w:2.25,d:3,h:2.1,parked:true,drivable:true,heading:Math.PI/2}
];
export const keke=kekes[0];
export const vehicleCoins=[
 ...[-126,-110,-94,-78,-62,-46,-30,-14,2,18,34,50,66,82,98,114].map((x,i)=>({id:'express-'+i,x,z:-148})),
 ...[-126,-112,-98,-84].map((z,i)=>({id:'feeder-'+i,x:0,z}))
];
export const changingPoints=[{id:'tailor-rack',x:12,z:-14.2,r:1.7,label:'AUNTY TAILOR · CHANGE CLOTHES'},{id:'market-rack',x:15,z:23.5,r:1.6,label:'MARKET OUTFIT STALL'}];
export const hideZones=[{x:13,z:-7,r:2.2,label:'shop shelves'},{x:14,z:25,r:2.8,label:'market corner'},{x:-22,z:-4,r:2.4,label:'side alley'},
 {x:-37,z:-11,r:1.3,label:'compound courtyard'},{x:34,z:13,r:1.4,label:'bus-stop shelter'},{x:23,z:29,r:1.3,label:'market back lane'},
 ...interiors.map(b=>({x:b.x+b.w/2-1.5,z:b.z,r:1.1,label:b.label+' corner'}))];
export function compoundWalls(c){const edge=c.w/2,front=c.z+c.d/2,span=(c.w-c.gate)/2;
 return [{x:c.x-edge,z:c.z,w:.28,d:c.d,h:c.h},{x:c.x+edge,z:c.z,w:.28,d:c.d,h:c.h},
 {x:c.x,z:c.z-c.d/2,w:c.w,d:.28,h:c.h},
 {x:c.x-edge+span/2,z:front,w:span,d:.28,h:c.h},{x:c.x+edge-span/2,z:front,w:span,d:.28,h:c.h}];}
export function compoundGateParts(c){return [-1,1].flatMap(side=>{const x=c.x+side*c.gate/2,z=c.z+c.d/2;return [{name:'gate-pillar',x,z,w:.38,h:1.8,d:.42},{name:'open-gate-leaf',x,z:z-.75,w:.10,h:1.45,d:1.5}];});}
export function collisionBoxes(){const result=buildings.map(b=>({...b}));
 const s=shop,left=s.x-s.w/2,right=s.x+s.w/2,back=s.z-s.d/2,front=s.z+s.d/2;
 result.push({x:left,z:s.z,w:.4,d:s.d,h:s.h},{x:right,z:s.z,w:.4,d:s.d,h:s.h},{x:s.x,z:back,w:s.w,d:.4,h:s.h},
 {x:left+2.8,z:front,w:5.6,d:.4,h:s.h},{x:right-2.8,z:front,w:5.6,d:.4,h:s.h},
 {x:9,z:-5,w:1,d:4,h:1.5},{x:17,z:-5,w:1,d:4,h:1.5});
 return result.concat(interiors.flatMap(interiorWalls),interiors.flatMap(b=>[-1,1].map(side=>({x:b.x+side*(b.w/2-.7),z:b.z,w:.6,d:b.d-2,h:.7}))),stalls.map(p=>({...p,w:4,d:2.4,h:1.3})),props,compounds.flatMap(compoundWalls),compounds.flatMap(compoundGateParts));}
export const boxes=collisionBoxes();
