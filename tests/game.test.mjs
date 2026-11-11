import test from 'node:test';
import assert from 'node:assert/strict';
import {World,DT,PHYSICS} from '../dist/engine.js';
import {Camera,blackout} from '../dist/camera.js';
import {LEVELS} from '../dist/levels.js';
import {playPlan} from './solve.mjs';
const rect=(x,y,w,h,kind='stone')=>({x,y,w,h,kind});
const fixture=(changes={})=>({width:960,height:540,spawn:{x:40,y:474},solids:[rect(0,500,960,40)],spikes:[],saws:[],goal:rect(900,468,26,32),bandage:rect(700,400,20,14),...changes});
const step=(w,n,input={})=>{for(let i=0;i<n;i++)w.step(input);};
for(let i=0;i<5;i++)test(`Scrolling level ${i+1}: ${LEVELS[i].name} can be finished without dying`,()=>{
  const result=playPlan(i);assert.equal(result.world.deaths,0);assert.equal(result.success,true);assert.ok(result.world.time<LEVELS[i].par);
  assert.ok(result.world.player.y<LEVELS[i].spawn.y-500);
  if(i===1)assert.ok(result.world.player.x<LEVELS[i].spawn.x-2000);
  if(i===3)assert.ok(Math.max(...result.world.frames.map(p=>p.x))>1900&&result.world.player.x<200);
});
test('A full jump has about 70 percent more height than the original prototype',()=>{
  const height=n=>{const w=new World(fixture());w.step();let min=w.player.y;for(let i=0;i<150;i++){w.step({jump:i<n});min=Math.min(min,w.player.y);}return 474-min;};
  assert.ok(height(80)>180&&height(80)<200);assert.ok(height(5)<65);assert.ok(height(80)-height(5)>110);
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
  assert.ok(initial<900&&initial>PHYSICS.wallSlide);step(w,30);assert.ok(w.player.vy<=PHYSICS.wallSlide);assert.equal(w.player.sliding,true);
});
test('Wall jumps emphasize height and allow direction-before-jump inputs',()=>{
  const w=new World(fixture({spawn:{x:118,y:250},solids:[rect(140,50,40,450)]}));step(w,10,{move:1});const x=w.player.x;step(w,5,{move:-1});assert.equal(w.player.x,x);
  w.step({move:-1,jump:true});assert.ok(w.player.vy<-800);assert.ok(w.player.vx<0);assert.ok(Math.abs(w.player.vx)<240);
});
test('Brief wall grace still works after actually separating from the wall',()=>{
  const w=new World(fixture({spawn:{x:118,y:250},solids:[rect(140,50,40,450)]}));step(w,5,{move:1});step(w,16,{move:-1});assert.ok(w.player.x<118);w.step({move:-1,jump:true});assert.ok(w.player.vy<-800);
});
test('Death freezes movement, reaches full black, then resets under black',()=>{
  const w=new World(fixture());step(w,20,{move:1});w.kill();const at={...w.player};const time=w.time;
  step(w,12,{move:1,jump:true});assert.equal(w.player.x,at.x);assert.equal(w.time,time);assert.ok(blackout(w)>0);
  step(w,14);assert.equal(blackout(w),1);assert.equal(w.deaths,1);
  while(w.dead)w.step();assert.equal(w.player.x,40);assert.equal(w.time,0);assert.equal(blackout(w),1);assert.ok(w.reveal>0);
  step(w,20);assert.equal(blackout(w),0);assert.equal(w.deaths,1);
});
test('Repeated retry presses during a death do not multiply deaths',()=>{
  const w=new World(fixture());w.restart();w.restart();w.restart();assert.equal(w.deaths,1);assert.equal(w.dead,PHYSICS.respawn);
});
test('Crumbling floors disappear, then a retry restores them',()=>{
  const w=new World(fixture({solids:[rect(0,500,960,24,'crumble')]}));step(w,90);assert.equal(w.platforms[0].gone,true);w.restart();step(w,80);assert.equal(w.platforms[0].gone,false);
});
test('Death loses the current collectible and preserves the attempt ghost',()=>{
  const w=new World(fixture({bandage:rect(80,474,20,14)}));step(w,30,{move:1});assert.equal(w.collected,true);w.kill();step(w,80);assert.equal(w.collected,false);assert.ok(w.lastGhost.length>0);assert.equal(w.frames.length,0);
});
test('Completion freezes the timer',()=>{
  const w=new World(fixture({goal:rect(90,468,26,32)}));step(w,40,{move:1});assert.equal(w.complete,true);const time=w.time;step(w,120,{move:1,jump:true});assert.equal(w.time,time);
});
test('Camera follows every complete route, including the turn left and vertical climb',()=>{
  for(let i=0;i<5;i++){
    const {inputs}=playPlan(i),w=new World(LEVELS[i]),camera=new Camera();camera.resize(960,640);camera.follow(w,0,true);
    for(const input of inputs){w.step(input);camera.follow(w,DT);assert.ok(w.player.x>=camera.x-30&&w.player.x<camera.x+camera.width+30);assert.ok(w.player.y>=camera.y-30&&w.player.y<camera.y+camera.height+30);assert.ok(camera.x>=0&&camera.y>=0);}
    assert.ok(camera.y<LEVELS[i].height-640-200);
  }
});
test('Camera stays still at impact and snaps back only when the world resets',()=>{
  const w=new World(LEVELS[0]),camera=new Camera();w.player.x=1500;w.player.y=500;camera.follow(w,0,true);const x=camera.x,y=camera.y;w.kill();step(w,20);camera.follow(w,.2);assert.equal(camera.x,x);assert.equal(camera.y,y);
  while(w.dead)w.step();camera.follow(w,0,true);assert.equal(camera.x,0);assert.ok(blackout(w)===1);
});
