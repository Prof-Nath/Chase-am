import test from 'node:test';import assert from 'node:assert/strict';
import {createVehicleLab,interactVehicle,tickVehicleLab,nearbyVehicle,vehicleFits} from '../vehicle-lab.mjs';
for(const team of ['runner','chaser'])test(team+' can approach, drive, steer, brake and safely exit an actual vehicle state',()=>{
 const lab=createVehicleLab(team),v=lab.vehicles[0];lab.actor.x=v.x-2.1;lab.actor.z=v.z;assert.equal(nearbyVehicle(lab),v);assert.equal(interactVehicle(lab),true);assert.equal(v.driver,team);
 const start={...v};for(let i=0;i<100;i++)tickVehicleLab(lab,{throttle:1},.016);assert.ok(v.z>start.z+3);assert.ok(v.speed>0);assert.equal(interactVehicle(lab),false,'must stop to exit');
 const heading=v.heading;for(let i=0;i<20;i++)tickVehicleLab(lab,{steer:-.25,throttle:1},.016);assert.notEqual(v.heading,heading);
 for(let i=0;i<100;i++)tickVehicleLab(lab,{brake:true},.016);assert.equal(v.speed,0);assert.ok(vehicleFits(lab,v));assert.equal(interactVehicle(lab),true);assert.equal(lab.vehicleId,null);assert.equal(v.driver,null);assert.ok(Math.hypot(lab.actor.x-v.x,lab.actor.z-v.z)>=1.9);
});
test('collisions prevent tunnelling, leaving road or overlapping another keke',()=>{
 const lab=createVehicleLab();const v=lab.vehicles[0];lab.actor={...lab.actor,x:v.x-2.1,z:v.z};interactVehicle(lab);
 for(let i=0;i<2000;i++){tickVehicleLab(lab,{throttle:1,steer:i>100?.5:0},.05);assert.ok(Number.isFinite(v.x));assert.ok(vehicleFits(lab,v));assert.ok(Math.abs(v.speed)<=9.5);}
 const other=lab.vehicles[1];assert.equal(vehicleFits(lab,v,other.x,other.z),false);
});
test('paused physics is stable and practice state cannot mutate preserved spawn metadata',()=>{
 const a=createVehicleLab(),b=createVehicleLab();a.actor.x=a.vehicles[0].x-2.1;a.actor.z=a.vehicles[0].z;interactVehicle(a);const before=JSON.stringify(a);tickVehicleLab(a,{throttle:1},0);assert.equal(JSON.stringify(a),before);a.vehicles[0].x=500;assert.notEqual(b.vehicles[0].x,500);
});
