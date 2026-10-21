// A finite, continuous 2.77 km fictional expressway loop; metres, no teleport wrapping.
export const highway={radius:110,straight:1040,half:520,width:20,length:2080+220*Math.PI};
export const highwayExits=[{id:'market',z:8,name:'MAMA TOWN MARKET',target:{x:15,z:23.5}},{id:'north',z:-48,name:'AYO RESIDENCES',target:{x:-16,z:-59}},{id:'south',z:46,name:'COMMUNITY HALL',target:{x:16,z:59}}];
export function highwayPoint(distance,lane=0){let s=((distance%highway.length)+highway.length)%highway.length,x,z,heading;
 if(s<1040){x=110;z=-520+s;heading=0;}
 else if((s-=1040)<Math.PI*110){const t=s/110;x=110*Math.cos(t);z=520+110*Math.sin(t);heading=-t;}
 else if((s-=Math.PI*110)<1040){x=-110;z=520-s;heading=Math.PI;}
 else{const t=(s-1040)/110;x=-110*Math.cos(t);z=-520-110*Math.sin(t);heading=Math.PI-t;}
 return {x:x+Math.cos(heading)*lane,z:z-Math.sin(heading)*lane,heading};
}
export function highwayRoadAt(x,z,margin=0){const radial=Math.abs(z)<=520?Math.abs(x):Math.hypot(x,Math.abs(z)-520);return Math.abs(radial-110)<=10-margin;}
export function nearestHighwayProgress(p){let best=0,d=Infinity;for(let s=0;s<highway.length;s+=8){const q=highwayPoint(s),n=Math.hypot(q.x-p.x,q.z-p.z);if(n<d){d=n;best=s;}}return best;}
export function forwardGap(a,b){return ((b-a)%highway.length+highway.length)%highway.length;}
