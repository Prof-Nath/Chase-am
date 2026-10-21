import test from 'node:test';import assert from 'node:assert/strict';
import {createMatch,tick,clearLine,crowdCount,noiseSearchPoint,blocked} from '../rules.mjs';
import {requestChange,changeHint} from '../disguise.mjs';import {changingPoints} from '../world-data.mjs';
const still={x:0,z:0,sprint:false};
function running(mode='runner'){const s=createMatch(mode);s.countdown=0;s.grace=0;s.status='running';s.player={...s.player,x:12,z:-14.2};s.bot={...s.bot,x:-27,z:34};return s;}
function steps(s,n,opts={}){for(let i=0;i<n;i++)tick(s,still,.05,opts);}
test('changing is contextual, timed, cancellable and blocked during countdown/menu',()=>{
 const s=createMatch('explore');assert.equal(requestChange(s),false);s.status='running';s.countdown=0;assert.equal(changeHint(s).enabled,false);Object.assign(s.player,changingPoints[0]);assert.ok(requestChange(s));steps(s,15);assert.equal(s.player.outfit,0);tick(s,{x:1,z:0},.05);assert.equal(s.changing,null);assert.equal(s.player.outfit,0);assert.equal(s.disguiseCooldown,0);assert.ok(requestChange(s));steps(s,33);assert.equal(s.player.outfit,1);assert.ok(s.disguiseTime>19);assert.ok(s.disguiseCooldown>14);assert.equal(requestChange(s),false);assert.equal(s.time,120);
});
test('an unseen change preserves last-known search memory and does not pause the clock',()=>{
 const s=running();s.lastKnown={x:0,z:8};s.memory=3.4;assert.ok(requestChange(s));steps(s,33);assert.equal(s.player.outfit,1);assert.ok(s.disguiseTime>19);assert.ok(s.memory>1.6&&s.memory<1.8);assert.deepEqual(s.lastKnown,{x:0,z:8});assert.ok(s.time<119);assert.equal(s.knownOutfits.includes(1),false);
});
test('a witnessed change is recognized; changing never stops pursuit or capture',()=>{
 const s=running();Object.assign(s.bot,{x:0,z:-14.2});assert.ok(clearLine(s.bot,s.player));assert.ok(requestChange(s));steps(s,33);assert.equal(s.player.outfit,1);assert.equal(s.disguiseTime,0);assert.ok(s.knownOutfits.includes(1));assert.ok(s.bot.x>8);steps(s,40);assert.equal(s.outcome,'caught');
 const close=running();Object.assign(close.bot,{x:11.3,z:-14.2});requestChange(close);tick(close,still,.05);assert.equal(close.status,'ended');assert.equal(close.changing,null);assert.equal(close.player.outfit,0);
});
test('unrecognized clothes protect only while blending in a visible crowd; close inspection burns them',()=>{
 const s=running();Object.assign(s.player,{x:0,z:0,outfit:1});Object.assign(s.bot,{x:0,z:-5});s.disguiseTime=20;s.blend=true;const population=[{x:1,z:0},{x:-1,z:0}];
 tick(s,still,.02,{population});assert.equal(s.crowdCount,2);assert.equal(s.disguiseEffective,true);assert.equal(s.seen,false);Object.assign(s.bot,{x:0,z:-2});tick(s,still,.02,{population});assert.equal(s.seen,true);assert.equal(s.disguiseTime,0);assert.ok(s.knownOutfits.includes(1));
});
test('outfits do not hide a runner in plain sight or erase existing recognition',()=>{
 for(const watched of [false,true]){const s=running();Object.assign(s.player,{x:0,z:0,outfit:1});Object.assign(s.bot,{x:0,z:-6});s.disguiseTime=20;s.blend=true;s.seen=watched;tick(s,still,.02,{population:watched?[{x:1,z:0},{x:-1,z:0}]:[]});assert.equal(s.seen,true);assert.equal(s.disguiseTime,0);}
 const s=running('explore');s.disguiseTime=.01;tick(s,still,.02);assert.equal(s.disguiseTime,0);
 assert.equal(crowdCount({x:19,z:-7},[{x:21,z:-7},{x:21,z:-6}]),0,'walls exclude nearby but invisible neighbours');
});
test('sprint hearing through walls gives an occasional coarse legal search point',()=>{
 const s=running();Object.assign(s.player,{x:13.13,z:-11.2});Object.assign(s.bot,{x:13,z:-7});assert.equal(clearLine(s.bot,s.player),false);tick(s,{x:1,z:0,sprint:true},.05);assert.equal(s.seen,false);const heard={...s.lastKnown};assert.ok(Number.isFinite(heard.x));assert.equal(blocked(heard.x,heard.z),false);assert.notDeepEqual(heard,{x:s.player.x,z:s.player.z});tick(s,{x:1,z:0,sprint:true},.05);assert.deepEqual(s.lastKnown,heard);assert.ok(noiseSearchPoint(s.player));
});
test('witnessing is latched through a broken sightline and known outfits cannot be recycled',()=>{
 const s=running();Object.assign(s.bot,{x:0,z:-14.2});requestChange(s);tick(s,still,.05);assert.ok(s.changing.witnessed);Object.assign(s.bot,{x:27,z:34});steps(s,32);assert.equal(s.player.outfit,1);assert.equal(s.disguiseTime,0);assert.ok(s.knownOutfits.includes(1));
 const e=running('explore');e.knownOutfits.push(1);requestChange(e);steps(e,33);assert.equal(e.player.outfit,1);assert.equal(e.disguiseTime,0);
});
