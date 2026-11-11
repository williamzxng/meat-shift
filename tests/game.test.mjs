import test from 'node:test';
import assert from 'node:assert/strict';
import {World,DT,PHYSICS} from '../dist/engine.js';
import {LEVELS} from '../dist/levels.js';
import {playPlan} from './solve.mjs';
const rect=(x,y,w,h,kind='stone')=>({x,y,w,h,kind});
const fixture=(changes={})=>({spawn:{x:40,y:474},solids:[rect(0,500,960,40)],spikes:[],saws:[],goal:rect(900,468,26,32),bandage:rect(700,400,20,14),...changes});
const step=(w,n,input={})=>{for(let i=0;i<n;i++)w.step(input);};
const plans=[
 {points:[176,462,1000],runs:[false,true,false],wait:55},
 {points:[333,1000,394,539,1000],runs:[true,true,true,false,false],wait:122},
 {points:[105,460,664,1000],runs:[true,false,false,false],wait:258},
 {points:[136,330,537,666,1000],runs:[true,true,true,true,true],wait:201},
 {points:[115,172,346,550,719,1000],runs:[false,false,true,false,true,true],wait:17}
];
for(let i=0;i<5;i++)test(`Room ${i+1}: ${LEVELS[i].name} is completable using only normal controls`,()=>{const result=playPlan(i,plans[i]);assert.equal(result.world.deaths,0);assert.equal(result.success,true);assert.ok(result.world.time<LEVELS[i].par);});
test('Holding jump produces a substantially higher arc than tapping',()=>{
 const height=n=>{const w=new World(fixture());w.step();let min=w.player.y;for(let i=0;i<100;i++){w.step({jump:i<n});min=Math.min(min,w.player.y);}return 474-min;};
 assert.ok(height(60)>100);assert.ok(height(5)<55);assert.ok(height(60)-height(5)>50);
});
test('Running is faster than walking and collision stops a full-speed player',()=>{
 const a=new World(fixture()),b=new World(fixture());step(a,60,{move:1});step(b,60,{move:1,run:true});assert.ok(b.player.x>a.player.x+50);
 const w=new World(fixture({solids:[rect(0,500,960,40),rect(180,200,20,300)]}));step(w,120,{move:1,run:true});assert.equal(w.player.x,158);assert.equal(w.player.vx,0);
});
test('Coyote time allows a jump just after leaving a ledge',()=>{
 const w=new World(fixture({solids:[rect(0,500,100,40)]}));w.step();while(w.player.grounded)w.step({move:1,run:true});step(w,4,{move:1,run:true});w.step({move:1,run:true,jump:true});assert.ok(w.player.vy<-500);
});
test('A jump pressed shortly before landing is buffered',()=>{
 const w=new World(fixture({spawn:{x:40,y:400}}));while(w.player.y<456)w.step();w.step({jump:true});step(w,10,{jump:true});assert.ok(w.player.vy<0);assert.ok(w.player.y<474);
});
test('Airborne repeated input does not give a double jump',()=>{
 const w=new World(fixture());w.step();step(w,20,{jump:true});w.step({jump:false});const before=w.player.vy;w.step({jump:true});assert.ok(w.player.vy>before);
});
test('Wall slides cap falling speed and wall jumps kick upward and away',()=>{
 const w=new World(fixture({spawn:{x:118,y:250},solids:[rect(0,500,960,40),rect(140,50,40,450)]}));step(w,25,{move:1});assert.equal(w.player.wall,1);assert.ok(w.player.vy<=PHYSICS.wallSlide);w.step({move:1,jump:true});assert.ok(w.player.vy<-500);assert.ok(w.player.vx<0);
});
test('One hazard contact counts one death and returns to a clean spawn',()=>{
 const w=new World(fixture({spikes:[rect(100,486,40,14)]}));w.player.x=105;w.step();assert.equal(w.deaths,1);assert.ok(w.dead>0);step(w,Math.ceil(PHYSICS.respawn/DT)+2);assert.equal(w.dead,0);assert.equal(w.deaths,1);assert.equal(w.player.x,40);assert.equal(w.time,0);
});
test('Crumbling platforms disappear and restart restores them',()=>{
 const w=new World(fixture({solids:[rect(0,500,960,24,'crumble')]}));step(w,74);assert.equal(w.platforms[0].gone,true);w.restart();assert.equal(w.platforms[0].gone,false);assert.equal(w.platforms[0].crack,0);
});
test('A failed run loses its collectible while preserving its ghost',()=>{
 const w=new World(fixture({bandage:rect(80,474,20,14)}));step(w,25,{move:1});assert.equal(w.collected,true);w.kill();step(w,30);assert.equal(w.collected,false);assert.ok(w.lastGhost.length>0);assert.equal(w.frames.length,0);
});
test('Completing a room freezes its score and further hazard checks',()=>{
 const w=new World(fixture({goal:rect(90,468,26,32)}));step(w,40,{move:1});assert.equal(w.complete,true);const time=w.time;step(w,120,{move:1,jump:true});assert.equal(w.time,time);assert.equal(w.deaths,0);
});
