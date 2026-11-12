import test from 'node:test';
import assert from 'node:assert/strict';
import {World,DT,PHYSICS,sawPosition,overlap} from '../dist/engine.js';
import {Camera,blackout} from '../dist/camera.js';
import {LEVELS} from '../dist/levels.js';
import {playPlan,ROUTES,BANDAGE_ROUTES,BANDAGE_TIMING} from './solve.mjs';
const rect=(x,y,w,h,kind='stone')=>({x,y,w,h,kind});
const fixture=(changes={})=>({width:960,height:540,spawn:{x:40,y:474},solids:[rect(0,500,960,40)],spikes:[],saws:[],goal:rect(900,468,26,32),bandage:rect(700,400,20,14),...changes});
const step=(w,n,input={})=>{for(let i=0;i<n;i++)w.step(input);};
test('A fresh level advances its timer and hazards without any input',()=>{const w=new World(LEVELS[0]),before=sawPosition(w.level.saws[0],0);step(w,60);assert.ok(Math.abs(w.time-.5)<1e-9);assert.equal(w.sceneTime,w.time);assert.ok(Math.abs(sawPosition(w.level.saws[0],w.sceneTime).x-before.x)>20);assert.ok(w.frames.length>1);});
test('A running ground jump has a controlled rise while retaining horizontal reach',()=>{const w=new World(fixture({width:2000,goal:rect(1900,468,26,32),solids:[rect(0,500,2000,40)]}));step(w,15,{move:1,run:true});const x=w.player.x,y=w.player.y;w.step({move:1,run:true,jump:true});let top=w.player.y;while(!w.player.grounded){w.step({move:1,run:true,jump:true});top=Math.min(top,w.player.y);}assert.ok(y-top>155&&y-top<170);assert.ok(w.player.x-x>420&&w.player.x-x<460);});
for(let i=0;i<5;i++){
  for(const route of Object.keys(ROUTES[i]))test(`${LEVELS[i].name}: ${route} route finishes with live hazards and no deaths`,()=>{
    const result=playPlan(i,{route});assert.equal(result.world.deaths,0);assert.equal(result.success,true);assert.ok(result.world.time<LEVELS[i].par);
    assert.ok(result.wallJumps>=3);assert.ok(result.world.player.y<LEVELS[i].spawn.y-300);
    if(i===1)assert.ok(result.world.player.x<LEVELS[i].spawn.x-1500);
  });
  test(`${LEVELS[i].name}: bandage can be collected and carried to the exit`,()=>{
    const result=playPlan(i,{waypoints:BANDAGE_ROUTES[i],wait:BANDAGE_TIMING[i]});
    assert.equal(result.success,true);assert.equal(result.world.deaths,0);assert.equal(result.world.collected,true);
  });
}
test('The two routes take different passages, rather than different landing points',()=>{
  for(const [i,x] of [[0,900],[1,1000],[3,1140]]){
    const y=route=>{const frames=playPlan(i,{route}).world.frames.filter(p=>Math.abs(p.x-x)<60);assert.ok(frames.length);return Math.min(...frames.map(p=>p.y));};
    assert.ok(y('lower')-y('upper')>300);
  }
  assert.ok(Math.min(...playPlan(2,{route:'left'}).world.frames.map(p=>p.x))<420);
  assert.ok(Math.min(...playPlan(2,{route:'right'}).world.frames.filter(p=>p.y<1600).map(p=>p.x))>670);
  assert.ok(Math.max(...playPlan(4,{route:'outer'}).world.frames.map(p=>p.x))>1690);
  assert.ok(Math.max(...playPlan(4,{route:'shortcut'}).world.frames.map(p=>p.x))<800);
});
test('Every spawn is clear of solid geometry and hazards',()=>{
  for(const level of LEVELS){const w=new World(level);assert.ok(!level.solids.some(r=>overlap(w.player,r)));step(w,20);assert.equal(w.deaths,0);}
});
test('Held jumps retain height while a quick release makes a short hop',()=>{
  const height=n=>{const w=new World(fixture());w.step();let min=w.player.y;for(let i=0;i<150;i++){w.step({jump:i<n});min=Math.min(min,w.player.y);}return 474-min;};
  assert.ok(height(80)>155&&height(80)<170);assert.ok(height(5)<65);assert.ok(height(80)-height(5)>90);
});
test('Running remains faster than walking and collision stops the player',()=>{
  const a=new World(fixture()),b=new World(fixture());step(a,60,{move:1});step(b,60,{move:1,run:true});assert.ok(b.player.x>a.player.x+35);
  const w=new World(fixture({solids:[rect(0,500,960,40),rect(180,200,20,300)]}));step(w,120,{move:1,run:true});assert.equal(w.player.x,158);assert.equal(w.player.vx,0);
});
test('Coyote time allows jumping after leaving an edge',()=>{
  const w=new World(fixture({solids:[rect(0,500,100,40)]}));w.step();while(w.player.grounded)w.step({move:1,run:true});step(w,4,{move:1,run:true});w.step({move:1,run:true,jump:true});assert.ok(w.player.vy<-700);
});
test('A jump just before landing is buffered',()=>{
  const w=new World(fixture({spawn:{x:40,y:400}}));while(w.player.y<456)w.step();w.step({jump:true});step(w,10,{jump:true});assert.ok(w.player.vy<0);assert.ok(w.player.y<474);
});
test('Airborne jump spam cannot create a double jump',()=>{
  const w=new World(fixture());w.step();step(w,20,{jump:true});w.step({jump:false});const before=w.player.vy;w.step({jump:true});assert.ok(w.player.vy>before);
});
test('Wall contact smoothly brakes a fast fall, even after movement is released',()=>{
  const w=new World(fixture({height:1200,spawn:{x:118,y:250},solids:[rect(140,50,40,1150)]}));w.player.vy=900;w.step();const initial=w.player.vy;
  assert.ok(initial<900&&initial>PHYSICS.wallSlide);step(w,45);assert.ok(w.player.vy<=PHYSICS.wallSlide&&w.player.vy>=180);assert.equal(w.player.sliding,true);
});
test('Wall launch accepts direction-before-jump and preserves its outward speed',()=>{
  const w=new World(fixture({spawn:{x:118,y:250},solids:[rect(140,50,40,450)]}));step(w,10,{move:1});const x=w.player.x;step(w,5,{move:-1});assert.ok(w.player.x<x-3);
  w.step({move:-1,jump:true});assert.ok(w.player.vy<-870);assert.equal(w.player.vx,-560);
  step(w,18,{move:-1,jump:true});assert.equal(w.player.vx,-560);assert.ok(w.player.x<x-80);
});
test('Sprint launches travel faster; holding toward the wall gives a tighter climb',()=>{
  const wall=()=>new World(fixture({height:1500,spawn:{x:118,y:500},solids:[rect(140,0,40,1450)]}));
  const launch=wall(),climb=wall();launch.step({move:-1,run:true,jump:true});climb.step({move:1,run:true,jump:true});
  assert.equal(launch.player.vx,-680);assert.equal(climb.player.vx,-380);assert.equal(launch.player.vy,climb.player.vy);
  step(climb,30,{move:1,jump:true});assert.equal(climb.player.wall,1);climb.step({move:1});climb.step({move:1,jump:true});assert.ok(climb.player.vy<-850);
});
test('Sprint reaches full speed within 110 milliseconds and brakes promptly',()=>{
  const w=new World(fixture());w.step();step(w,13,{move:1,run:true});assert.equal(w.player.vx,650);
  const x=w.player.x;step(w,20);assert.equal(w.player.vx,0);assert.ok(w.player.x-x<52);
});
test('Pendulum and orbital saws follow repeatable paths and their blades are lethal',()=>{
  for(const s of LEVELS[3].saws){
    const p=sawPosition(s,0),q=sawPosition(s,s.period);assert.ok(Math.hypot(p.x-q.x,p.y-q.y)<.001);
    assert.ok(Math.abs(Math.hypot(p.x-s.x,p.y-s.y)-(s.kind==='pendulum'?s.length:s.range))<.001);
    const w=new World(fixture({width:2400,height:1500,spawn:{x:p.x-11,y:p.y-13},solids:[],saws:[s]}));w.step();assert.equal(w.deaths,1);
  }
});
test('Brief wall grace still works after actually separating from the wall',()=>{
  const w=new World(fixture({spawn:{x:118,y:250},solids:[rect(140,50,40,450)]}));step(w,5,{move:1});step(w,10,{move:-1});assert.ok(w.player.x<118);w.step({move:-1,jump:true});assert.ok(w.player.vy<-870);
});
test('Death lingers visibly, fades to black, and resets under black',()=>{
  const w=new World(fixture());step(w,20,{move:1});w.kill();const at={...w.player};const time=w.time;
  step(w,40,{move:1});assert.equal(w.player.x,at.x);assert.equal(w.time,time);assert.equal(blackout(w),0);assert.ok(w.sceneTime>time+.32);
  step(w,12);assert.ok(blackout(w)>0&&blackout(w)<1);step(w,20);assert.equal(blackout(w),1);assert.equal(w.deaths,1);
  while(w.dead)w.step();assert.equal(w.player.x,40);assert.equal(w.time,0);assert.equal(blackout(w),1);assert.ok(w.reveal>0);
  step(w,30);assert.equal(blackout(w),0);assert.equal(w.deaths,1);
});
test('Repeated retry presses during a death do not multiply deaths',()=>{
  const w=new World(fixture());w.restart();w.restart();w.restart();assert.equal(w.deaths,1);assert.equal(w.dead,.18);
});
test('Space skips death into a continuous blackout and cannot keep extending the delay',()=>{
 const w=new World(fixture());w.step({move:1});w.kill();step(w,10);const time=w.time;w.step({jump:true});assert.equal(w.quickDeath,true);const remaining=w.dead;step(w,6,{jump:false});const alpha=blackout(w);w.step({jump:true});assert.ok(w.dead<remaining);assert.ok(blackout(w)>=alpha);assert.equal(w.time,time);
 while(w.dead)w.step({jump:true});assert.equal(w.player.x,40);assert.equal(w.reveal,PHYSICS.reveal);assert.equal(w.deaths,1);step(w,30,{jump:true});assert.ok(w.player.vy>=0,'Held skip must not become an accidental jump');
});
test('Hazards and crumbling geometry keep advancing while the player is dead',()=>{
 const w=new World(fixture({solids:[rect(0,500,960,24,'crumble')],saws:[{x:750,y:350,r:20,axis:'x',range:100,phase:0,period:3}]}));step(w,30,{move:1});const before=sawPosition(w.level.saws[0],w.sceneTime),timer=w.time;w.kill();step(w,60);const after=sawPosition(w.level.saws[0],w.sceneTime);assert.ok(Math.abs(before.x-after.x)>15);assert.equal(w.time,timer);assert.equal(w.platforms[0].gone,true);
});
test('A tapped wall launch keeps its powerful rise and has no detachment delay',()=>{
 const w=new World(fixture({height:1500,spawn:{x:118,y:700},solids:[rect(140,0,40,1450)]}));w.step({move:1,jump:true});w.step({move:1,jump:false});assert.ok(w.player.vy<-870);step(w,25,{move:1});assert.ok(w.player.y<550);while(!w.player.wall)w.step({move:1});const x=w.player.x;w.step({move:-1});assert.ok(w.player.x<x);assert.equal(w.player.sliding,false);
});
test('Crumbling floors disappear, then a retry restores them',()=>{
  const w=new World(fixture({solids:[rect(0,500,960,24,'crumble')]}));step(w,90);assert.equal(w.platforms[0].gone,true);w.restart();while(w.dead)w.step();assert.equal(w.platforms[0].gone,false);
});
test('Death loses the current collectible and preserves the attempt ghost',()=>{
  const w=new World(fixture({bandage:rect(80,474,20,14)}));step(w,30,{move:1});assert.equal(w.collected,true);w.kill();while(w.dead)w.step();assert.equal(w.collected,false);assert.ok(w.lastGhost.length>0);assert.equal(w.frames.length,1);assert.equal(w.attempts.length,1);
});
test('Completion freezes the timer',()=>{
  const w=new World(fixture({goal:rect(90,468,26,32)}));step(w,40,{move:1});assert.equal(w.complete,true);const time=w.time;step(w,120,{move:1,jump:true});assert.equal(w.time,time);
});
test('Camera keeps every route in view during fast wall chains and reverse travel',()=>{
  for(let i=0;i<5;i++)for(const route of Object.keys(ROUTES[i])){
    const {inputs}=playPlan(i,{route}),w=new World(LEVELS[i]),camera=new Camera();camera.resize(960,640);camera.follow(w,0,true);const startY=camera.y;
    for(const input of inputs){w.step(input);camera.follow(w,DT);assert.ok(w.player.x>=camera.x-30&&w.player.x<camera.x+camera.width+30);assert.ok(w.player.y>=camera.y-30&&w.player.y<camera.y+camera.height+30);assert.ok(camera.x>=0&&camera.y>=0);}
    if(i===2||i===4)assert.ok(camera.y<startY-500,'Climbing still scrolls the view');
  }
});
test('Ordinary jumps and direction changes do not move the camera inside its dead zone',()=>{
 const w=new World(fixture({width:3000,height:2000,spawn:{x:800,y:1424},solids:[rect(0,1450,3000,550)]})),camera=new Camera();camera.resize(1280,860);w.step();camera.follow(w,0,true);const start={x:camera.x,y:camera.y};
 for(let i=0;i<120;i++){w.step({jump:true,move:i<2?-1:0});camera.follow(w,DT);assert.equal(camera.y,start.y);assert.equal(camera.x,start.x);}
});
test('Camera stays still at impact and snaps back only when the world resets',()=>{
  const w=new World(LEVELS[0]),camera=new Camera();w.player.x=1500;w.player.y=500;camera.follow(w,0,true);const x=camera.x,y=camera.y;w.kill();step(w,20);camera.follow(w,.2);assert.equal(camera.x,x);assert.equal(camera.y,y);
  while(w.dead)w.step();camera.follow(w,0,true);assert.equal(camera.x,0);assert.ok(blackout(w)===1);
});
