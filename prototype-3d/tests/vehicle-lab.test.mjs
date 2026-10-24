import test from 'node:test';import assert from 'node:assert/strict';
import {createVehicleLab,interactVehicle,tickVehicleLab,nearbyVehicle,vehicleFits,roadAt} from '../vehicle-lab.mjs';
for(const team of ['runner','chaser'])test(team+' can approach, drive, steer, brake and safely exit an actual vehicle state',()=>{
 const lab=createVehicleLab(team),v=lab.vehicles[0];lab.actor.x=v.x-2.1;lab.actor.z=v.z;assert.equal(nearbyVehicle(lab),v);assert.equal(interactVehicle(lab),true);assert.equal(v.driver,team);
 const start={...v};for(let i=0;i<100;i++)tickVehicleLab(lab,{throttle:1},.016);assert.ok(v.z>start.z+3);assert.ok(v.speed>0);assert.equal(interactVehicle(lab),false,'must stop to exit');
 const heading=v.heading;for(let i=0;i<20;i++)tickVehicleLab(lab,{steer:-.25,throttle:1},.016);assert.notEqual(v.heading,heading);
 for(let i=0;i<100;i++)tickVehicleLab(lab,{brake:true},.016);assert.equal(v.speed,0);assert.ok(vehicleFits(lab,v));assert.equal(interactVehicle(lab),true);assert.equal(lab.vehicleId,null);assert.equal(v.driver,null);assert.ok(Math.hypot(lab.actor.x-v.x,lab.actor.z-v.z)>=1.9);
});
test('collisions prevent tunnelling, leaving road or overlapping another keke',()=>{
 const lab=createVehicleLab();const v=lab.vehicles[0];lab.actor={...lab.actor,x:v.x-2.1,z:v.z};interactVehicle(lab);
 for(let i=0;i<2000;i++){tickVehicleLab(lab,{throttle:1,steer:i>100?.5:0},.05);assert.ok(Number.isFinite(v.x));assert.ok(vehicleFits(lab,v));assert.ok(Math.abs(v.speed)<=16);}
 const other=lab.vehicles[1];assert.equal(vehicleFits(lab,v,other.x,other.z),false);
});
test('paused physics is stable and practice state cannot mutate preserved spawn metadata',()=>{
 const a=createVehicleLab(),b=createVehicleLab();a.actor.x=a.vehicles[0].x-2.1;a.actor.z=a.vehicles[0].z;interactVehicle(a);const before=JSON.stringify(a);tickVehicleLab(a,{throttle:1},0);assert.equal(JSON.stringify(a),before);a.vehicles[0].x=500;assert.notEqual(b.vehicles[0].x,500);
});

test('connected north feeder and expressway are driveable, with rival/spare kekes on legal road',()=>{
 const lab=createVehicleLab('runner',{rivalEnabled:true});
 const feeder=lab.vehicles.find(v=>v.id==='feeder-rank'),rival=lab.vehicles.find(v=>v.id==='expressway-rival'),spare=lab.vehicles.find(v=>v.id==='expressway-spare');
 assert.ok(feeder&&rival&&spare);
 assert.ok(roadAt(feeder.x,feeder.z));assert.ok(vehicleFits(lab,feeder));
 for(const v of lab.vehicles.filter(v=>v.z<-130))assert.ok(vehicleFits(lab,v),v.id);
 assert.ok(roadAt(120,-148));assert.ok(roadAt(-120,-148));
});
test('expressway rival activates, responds, hands off at exit and coins collect once',()=>{
 const lab=createVehicleLab('runner',{rivalEnabled:true}),player=lab.vehicles.find(v=>v.id==='expressway-spare');
 lab.actor.x=player.x-2.1;lab.actor.z=player.z;assert.equal(interactVehicle(lab),true);
 for(let i=0;i<60;i++)tickVehicleLab(lab,{throttle:1},.05);
 assert.ok(lab.rivalId);const rival=lab.vehicles.find(v=>v.id===lab.rivalId);assert.equal(rival.driver,'ai-chaser');assert.ok(Number.isFinite(lab.rivalGap));
 for(let i=0;i<240;i++)tickVehicleLab(lab,{throttle:1},.05);
 player.z=-128;tickVehicleLab(lab,{throttle:0},.016);assert.equal(lab.rivalId,null);assert.equal(rival.driver,null);
 const pickup=createVehicleLab(),car=pickup.vehicles.find(v=>v.id==='expressway-spare-west');car.x=-126;car.z=-148;car.heading=Math.PI/2;pickup.actor.x=car.x-2.1;pickup.actor.z=car.z;
 assert.equal(interactVehicle(pickup),true);tickVehicleLab(pickup,{throttle:0},.016);assert.equal(pickup.coins,1);tickVehicleLab(pickup,{throttle:0},.016);assert.equal(pickup.coins,1);
});
