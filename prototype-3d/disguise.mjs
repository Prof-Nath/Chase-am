// Shared identity rules. Clothes change appearance, never collision or capture.
import {changingPoints} from './world-data.mjs';
import {teamIdentity} from './team-rules.mjs';
export const outfits=[
 {name:'Teal streetwear',shirt:teamIdentity.runner.color,trim:'#e2c19a',pants:'#303d4a'},
 {name:'Market gold',shirt:'#d1ad61',trim:'#486b68',pants:'#4a554c'},
 {name:'Plum street shirt',shirt:'#997492',trim:'#ead4ae',pants:'#4d4658'},
 {name:'Green casual',shirt:'#618b78',trim:'#e6bc7b',pants:'#354a54'},
];
export const changeDuration=1.6;
export function nearbyChangingPoint(player){return changingPoints.find(p=>Math.hypot(p.x-player.x,p.z-player.z)<=p.r)||null;}
export function changeHint(state){
 if(state.changing)return {enabled:false,label:'CHANGING '+Math.ceil(state.changing.remaining*10)/10+'s'};
 if(!['running'].includes(state.status)||state.countdown>0)return {enabled:false,label:'CHANGE CLOTHES'};
 if(!nearbyChangingPoint(state.player))return {enabled:false,label:'FIND OUTFIT RACK'};
 if(state.disguiseCooldown>0)return {enabled:false,label:'CHANGE · '+Math.ceil(state.disguiseCooldown)+'s'};
 return {enabled:true,label:'CHANGE CLOTHES'};
}
export function requestChange(state){
 if(!changeHint(state).enabled)return false;
 state.changing={spot:nearbyChangingPoint(state.player).id,remaining:changeDuration,witnessed:false};
 state.player.speed=0;state.player.walk=0;state.notice='STAND STILL · changing outfit';state.noticeTime=2;return true;
}
export function burnOutfit(state){
 if(!state.knownOutfits.includes(state.player.outfit))state.knownOutfits.push(state.player.outfit);
 if(state.disguiseTime>0){state.notice='RECOGNIZED! · break sight';state.noticeTime=2;}
 state.disguiseTime=0;
}
