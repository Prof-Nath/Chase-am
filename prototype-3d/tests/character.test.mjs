import test from 'node:test';import assert from 'node:assert/strict';
import {NullEngine} from '@babylonjs/core/Engines/nullEngine.js';
import {createWorld} from '../scene.mjs';
import {setOutfit,resetCharacter} from '../character.mjs';
test('outfits visibly change only player clothing and replay resets pose and clothes without mesh growth',()=>{
 const e=new NullEngine(),w=createWorld(e,{labels:false}),p=w.player,count=w.scene.meshes.length,skin=w.chaser.parts.head.getChildMeshes().map(m=>m.material.diffuseColor.toHexString());
 const shirt=p.clothing.shirt.diffuseColor.toHexString();assert.ok(p.badge.isEnabled());setOutfit(p,1);assert.equal(p.badge.isEnabled(),false);assert.notEqual(p.clothing.shirt.diffuseColor.toHexString(),shirt);assert.deepEqual(w.chaser.parts.head.getChildMeshes().map(m=>m.material.diffuseColor.toHexString()),skin);
 p.parts.leftKnee.rotation.x=1;p.motion=1;resetCharacter(p,{x:0,z:-15,heading:0,outfit:0});assert.equal(p.parts.leftKnee.rotation.x,0);assert.equal(p.motion,0);assert.equal(p.clothing.shirt.diffuseColor.toHexString(),shirt);for(let i=0;i<100;i++)setOutfit(p,i%4);assert.equal(w.scene.meshes.length,count);e.dispose();
});
test('interim human geometry has believable scale, articulated knees/elbows and a bounded scene budget',()=>{
 const e=new NullEngine({renderWidth:640,renderHeight:480}),w=createWorld(e,{labels:false}),p=w.player;
 w.syncCharacter(p,{x:0,z:-15,heading:0,walk:0});w.scene.render();
 let minY=Infinity,maxY=-Infinity;for(const m of p.root.getChildMeshes()){m.computeWorldMatrix(true);const b=m.getBoundingInfo().boundingBox;minY=Math.min(minY,b.minimumWorld.y);maxY=Math.max(maxY,b.maximumWorld.y);assert.ok(Number.isFinite(b.maximumWorld.x));}
 assert.ok(maxY-minY>1.7&&maxY-minY<2.1);assert.equal(p.parts.leftKnee.parent,p.parts.leftLeg);assert.equal(p.parts.rightElbow.parent,p.parts.rightArm);assert.equal(p.root.metadata.finalCharacterAsset,false);
 const vertices=w.scene.meshes.reduce((n,m)=>n+m.getTotalVertices(),0);assert.ok(vertices<80000);assert.ok(w.scene.meshes.length<=365);console.log(JSON.stringify({artStage:'interim-human',vertices,meshes:w.scene.meshes.length,labels:false,physicalPerformanceVerified:false}));e.dispose();
});
test('running bends knees more than walking and paused characters retain their pose',()=>{
 const e=new NullEngine(),w=createWorld(e,{labels:false}),p=w.player;
 let z=0;w.syncCharacter(p,{x:0,z,heading:0,walk:0});
 for(let i=0;i<60;i++){z+=4.2/60;w.syncCharacter(p,{x:0,z,heading:0,walk:Math.PI/2},1/60);}
 const walking=p.parts.leftKnee.rotation.x;
 for(let i=0;i<60;i++){z+=7/60;w.syncCharacter(p,{x:0,z,heading:0,walk:Math.PI/2},1/60);}
 assert.ok(p.parts.leftKnee.rotation.x>walking+.3);const pose=[p.parts.leftKnee.rotation.x,p.parts.leftArm.rotation.x,p.parts.chest.rotation.x,p.body.position.y];
 w.syncCharacter(p,{x:0,z,heading:0,walk:Math.PI/2},0);assert.deepEqual([p.parts.leftKnee.rotation.x,p.parts.leftArm.rotation.x,p.parts.chest.rotation.x,p.body.position.y],pose);
 for(let i=0;i<60;i++)w.syncCharacter(p,{x:0,z,heading:0,walk:0},1/60);assert.ok(Math.abs(p.parts.leftLeg.rotation.x)<.01);e.dispose();
});
