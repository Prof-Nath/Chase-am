import {bounds,roads,buildings,interiors,shop} from './world-data.mjs';
import {safeZones} from './safe-zones.mjs';
export function drawMap(canvas,state,guide,yaw){const c=canvas.getContext('2d');if(!c)return;const w=canvas.width,h=canvas.height,pad=9;let s=Math.min((w-pad*2)/(bounds.x*2),(h-pad*2)/(bounds.z*2));
 const local=Math.abs(state.player.x)<85&&Math.abs(state.player.z)<90;const scale=local?Math.min((w-pad*2)/164,(h-pad*2)/172):Math.min((w-pad*2)/180,(h-pad*2)/200);const cx=local?0:state.player.x,cz=local?0:state.player.z;
 const xy=p=>[w/2+(p.x-cx)*scale,h/2-(p.z-cz)*scale];s=scale;
 c.clearRect(0,0,w,h);c.fillStyle='#183f43';c.fillRect(0,0,w,h);
 const rect=(b,color)=>{const [x,y]=xy(b);c.fillStyle=color;c.fillRect(x-b.w*s/2,y-b.d*s/2,b.w*s,b.d*s);};
 roads.forEach(b=>rect(b,'#698b87'));buildings.forEach(b=>rect(b,'#d6ba8b'));interiors.forEach(b=>rect(b,'#b59079'));rect(shop,'#9bbba2');
 if(guide.path.length){c.strokeStyle='#ffe6a0';c.lineWidth=2;c.setLineDash([3,2]);c.beginPath();guide.path.forEach((p,i)=>{const [x,y]=xy(p);i?c.lineTo(x,y):c.moveTo(x,y)});c.stroke();c.setLineDash([]);}
 for(const zone of safeZones){const active=state.safety?.enabled&&state.safety.activeIds.includes(zone.id);if(!active)continue;const [x,y]=xy(zone);c.fillStyle=state.safety.zone===zone.id?'#ffe6a0':'#7ff2d2';c.beginPath();c.arc(x,y,4,0,Math.PI*2);c.fill();c.fillStyle='#122f37';c.font='bold 9px sans-serif';c.textAlign='center';c.fillText('+',x,y+3);}
 const [x,y]=xy(state.player);c.save();c.translate(x,y);c.rotate(yaw);c.fillStyle='#fff';c.beginPath();c.moveTo(0,-6);c.lineTo(-4,5);c.lineTo(0,3);c.lineTo(4,5);c.closePath();c.fill();c.restore();
 c.fillStyle='#fff0c6';c.font='bold 9px sans-serif';c.textAlign='left';c.fillText('N ↑',7,12);
}
