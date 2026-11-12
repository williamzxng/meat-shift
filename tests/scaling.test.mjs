import test from 'node:test';
import assert from 'node:assert/strict';
import {viewportFor,replayCamera,platformArtRect,spikeArtRect,Camera} from '../dist/camera.js';
import {mapActorScale} from '../dist/city-map.js';
import {LEVELS} from '../dist/levels.js';
import {RIVAL} from '../dist/rival.js';
import {World,DT} from '../dist/engine.js';
import {playPlan} from './solve.mjs';
const sizes=[[390,844],[844,390],[1280,720],[3440,1440],[320,480],[735,1865]];
test('Map hero keeps gameplay proportions on portrait, landscape and ultrawide screens',()=>{
 for(const [w,h] of sizes){const s=mapActorScale(w,h);assert.ok(Math.abs(s.x*w/1000-s.y*h/600)<1e-9);assert.ok(s.x*w/1000>=.85-1e-9);}
});
test('Every full-level replay fits inside the screen with room for its controls',()=>{
 for(const l of LEVELS)for(const [w,h] of sizes){const a=replayCamera(l,w,h),side=Math.min(40,w*.055),vertical=Math.min(90,h*.17);assert.ok((0-a.x)*a.scale>=side-1e-8);assert.ok((l.width-a.x)*a.scale<=w-side+1e-8);assert.ok((0-a.y)*a.scale>=vertical-1e-8);assert.ok((l.height-a.y)*a.scale<=h-vertical+1e-8);}
});
test('Exposed boundary buildings extend offscreen without altering playable geometry',()=>{
 for(const l of LEVELS)for(const [w,h] of sizes){const view=replayCamera(l,w,h);for(const r of l.solids){const before={...r},art=platformArtRect(r,l,view);assert.deepEqual(r,before);assert.equal(art.y,r.y);if(r.y+r.h>=l.height)assert.ok(art.y+art.h>view.y+view.height);if(r.x===0)assert.ok(art.x<view.x);if(r.x+r.w>=l.width)assert.ok(art.x+art.w>view.x+view.width);}}
 const r={x:20,y:50,w:40,h:20};assert.deepEqual(platformArtRect(r,{width:200,height:200},{x:-300,y:-300,width:800,height:800}),r);
});
test('Portrait keeps a readable play scale and oversized views center the level',()=>{
 const v=viewportFor(390,844);assert.ok(v.scale>.6);const c=new Camera();c.resize(4000,3000);const l=LEVELS[0];c.follow({level:l,player:{x:170,y:1004,w:22,h:26}},0,true);assert.equal(c.x,(l.width-4000)/2);assert.equal(c.y,(l.height-3000)/2);
});

test('Boundary spike artwork continues beyond the replay edge without changing its damage boxes',()=>{
 for(const level of LEVELS)for(const [width,height] of sizes)for(const spike of level.spikes){
  const before={...spike},view=replayCamera(level,width,height),art=spikeArtRect(spike,level,view);assert.deepEqual(spike,before);assert.equal(art.y,spike.y);assert.equal(art.h,spike.h);
  if(spike.dir==='up'&&spike.y+spike.h>=level.height&&spike.x+spike.w>=level.width)assert.ok(art.x+art.w>view.x+view.width);
  else assert.deepEqual(art,spike);
 }
});
test('The Warden starts well above the player instead of beside him',()=>{const p=RIVAL.flight[0],spawn=LEVELS[5].spawn;assert.ok(Math.abs(p.x-spawn.x)<30);assert.ok(spawn.y-p.y>250);});
test('The player remains visible throughout every course at all supported aspect ratios',()=>{
 for(let i=0;i<6;i++)for(const [width,height] of sizes){const v=viewportFor(width,height),camera=new Camera(),w=new World(LEVELS[i]);camera.resize(v.width,v.height);camera.follow(w,0,true);for(const input of playPlan(i,{rival:i===5?RIVAL:null}).inputs){w.step(input);camera.follow(w,DT);assert.ok(w.player.x>=camera.x-2&&w.player.x+w.player.w<=camera.x+camera.width+2);assert.ok(w.player.y>=camera.y-2&&w.player.y+w.player.h<=camera.y+camera.height+2);}}
});
