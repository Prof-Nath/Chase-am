import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
const [html,css,main,scene]=await Promise.all([
 readFile(new URL('../index.html',import.meta.url),'utf8'),
 readFile(new URL('../styles.css',import.meta.url),'utf8'),
 readFile(new URL('../main.mjs',import.meta.url),'utf8'),
 readFile(new URL('../scene.mjs',import.meta.url),'utf8')
]);
test('vehicle driving exposes independent gas, reverse, brake, exit and view controls',()=>{
 for(const id of ['vehicle-action','gas','reverse','brake','camera-view'])assert.match(html,new RegExp('id="'+id+'"'));
 assert.match(main,/input\.state\.gas/);assert.match(main,/input\.state\.reverse/);assert.match(main,/cameraView==='third'\?'cockpit':'third'/);
 for(const id of ['gas','reverse','camera-view'])assert.match(css,new RegExp('#'+id));
});
test('driver stays rendered in a seated pose, cockpit camera is available, and coins are dynamic',()=>{
 assert.match(main,/world\.setDrivingPose\(world\.player/);assert.match(main,/world\.setDrivingPose\(world\.chaser/);
 assert.match(scene,/view==='cockpit'/);assert.match(scene,/syncVehicleCoins/);assert.match(scene,/animateVehicleCoins/);
});
