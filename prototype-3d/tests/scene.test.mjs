import test from 'node:test';import assert from 'node:assert/strict';
import {NullEngine} from '@babylonjs/core/Engines/nullEngine.js';
import {Matrix} from '@babylonjs/core/Maths/math.vector.js';
import {createWorld,Vector3} from '../scene.mjs';
test('real Babylon scene contains volumetric geometry, actor rig and obstructed follow camera',()=>{
 const engine=new NullEngine({renderWidth:640,renderHeight:480});const w=createWorld(engine,{labels:false});
 assert.ok(w.scene.meshes.length>30);assert.ok(w.scene.meshes.reduce((n,m)=>n+m.getTotalVertices(),0)>1000);
 w.syncCharacter(w.player,{x:0,z:-15,heading:0,walk:1});w.updateCamera({x:0,z:-15},0,.36,.016,true);
 assert.ok(w.camera.position.z<-15);assert.ok(w.camera.position.y>1.4);assert.equal(w.player.parts.leftLeg.rotation.x,-w.player.parts.rightLeg.rotation.x);
 w.scene.render();
 w.updateCamera({x:4,z:-22},-Math.PI/2,.36,.016,true);assert.ok(w.camera.position.x<5,'camera stops before east building');
 assert.equal(w.scene.getTransformNodeByName('parked-keke').name,'parked-keke');assert.equal(w.kekeModels.length,2);for(const v of w.kekeModels){assert.equal(v.metadata.drivable,false);assert.equal(v.metadata.wheelCount,3);}
 w.updateCamera({x:0,z:-15},0,.36,.016,true);w.scene.render();const k=w.kekeModels[0],screen=Vector3.Project(k.position.add(new Vector3(0,1.2,0)),Matrix.Identity(),w.scene.getTransformMatrix(),w.camera.viewport.toGlobal(640,480));assert.ok(screen.x>0&&screen.x<640&&screen.y>0&&screen.y<480,'parked keke centre is in initial camera frame');
 w.updateCamera({x:0,z:-15,speed:8.2},0,.36,.16,false);assert.ok(w.camera.fov>.95);w.updateCamera({x:0,z:-15,speed:8.2},0,.36,.016,true,{speed:8.2,reduced:true});assert.equal(w.camera.fov,.95);
 console.log(JSON.stringify({engine:'Babylon NullEngine',meshes:w.scene.meshes.length,vertices:w.scene.meshes.reduce((n,m)=>n+m.getTotalVertices(),0),graphicalPixelsVerified:false}));engine.dispose();
});
