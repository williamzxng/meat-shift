import test from 'node:test';
import assert from 'node:assert/strict';
import {Renderer} from '../dist/renderer.js';
import {World} from '../dist/engine.js';
import {Camera,replayCamera} from '../dist/camera.js';
import {BloodLayer} from '../dist/blood.js';
import {LEVELS} from '../dist/levels.js';
import {Session} from '../dist/session.js';
import {FrontendArt} from '../dist/world-art.js';
import {drawCityMap,MapWalker} from '../dist/city-map.js';
import {readProgress} from '../dist/progress.js';
function context(){
 const fills=[],noop=()=>{},gradient={addColorStop:noop};
 const c=new Proxy({fills,fillRect(x,y,w,h){fills.push({x,y,w,h,color:this.fillStyle});},drawImage(image,x,y,w,h){fills.push({image,x,y,w,h});},createLinearGradient:()=>gradient,createRadialGradient:()=>gradient},{get:(target,key)=>key in target?target[key]:noop});return c;
}
function renderer(world){
 const r=Object.create(Renderer.prototype);Object.assign(r,{world,level:world.level,index:1,ctx:context(),camera:new Camera(),scale:.9,ratio:1,pixelWidth:1280,pixelHeight:720,echoes:[],echoClock:0,particles:[],blood:new BloodLayer(),shake:0,squash:0,intro:0,spawnEffect:0,reduced:false});return r;
}
test('Crosscut bricks and roof grass stay fixed in world coordinates while panning and zooming',()=>{
 const world=new World(LEVELS[1]),r=renderer(world),wall=world.platforms[7];
 const capture=view=>{r.camera=view;r.scale=view.scale;r.ctx.fills.length=0;r.platform(wall);return r.ctx.fills.filter(f=>f.x>-190&&f.x<200&&((f.w===53&&f.h===25&&f.y>730&&f.y<880)||(f.w===5&&f.h===3&&f.y===708)));};
 const first=capture({x:-720.5,y:550,width:1700,height:1100,scale:.9});assert.ok(first.length>40);
 for(const view of [{x:-333.1,y:595,width:1250,height:800,scale:1.3},{x:-911.72,y:620,width:1600,height:1200,scale:.63}])assert.deepEqual(capture(view),first);
});
test('Airborne finishes clear speed echoes and never produce more from frozen velocity',()=>{
 const world=new World(LEVELS[0]),r=renderer(world);Object.assign(world.player,{grounded:false,vx:680,vy:-220});r.echoes=[{life:.14}];world.complete=true;r.emit({type:'complete'});assert.equal(r.echoes.length,0);
 for(let i=0;i<180;i++)r.update(1/60,world);assert.equal(r.echoes.length,0);
});
test('The finish shot draws exactly one hero even with ghost playback and stale echoes',()=>{
 const world=new World(LEVELS[0]),r=renderer(world),actors=[];world.complete=true;world.time=4;world.lastGhost=[{...world.player,t:0},{...world.player,t:10}];r.echoes=[{...world.player,life:.14}];r.sprite=(...args)=>actors.push(args);
 r.draw(world,4,{outro:1.2,ghost:true});assert.equal(actors.filter(a=>!a[3]).length,1);assert.equal(actors.filter(a=>a[3]).length,1);
});

test('Entering a level preserves its arrival effect through the transition without a second blackout',()=>{
 const session=new Session(LEVELS,null),r=renderer(session.world);
 session.fadeTo(()=>{session.start(0);r.setLevel(LEVELS[0],0,session.world);});
 for(let i=0;i<34;i++){session.tick({},1/60);for(const event of session.events.splice(0))r.emit(event);r.update(1/60,session.world,!!session.transition);}
 assert.equal(session.transition,null);assert.equal(session.world.reveal,0);assert.ok(r.spawnEffect>.4);
 for(let i=0;i<30;i++){session.tick({},1/60);r.update(1/60,session.world);}
 assert.equal(r.spawnEffect,0);assert.ok(session.world.time>.45);
});

test('The boss crest shares the endpoint with the hero and is painted behind him at both sizes',()=>{
 const previous=globalThis.devicePixelRatio;globalThis.devicePixelRatio=1;
 try{for(const [width,height] of [[1280,720],[390,844]]){
  const c=context(),canvas={getContext:()=>c,getBoundingClientRect:()=>({width,height})},crest={complete:true,naturalWidth:40};
  drawCityMap(canvas,readProgress({getItem:()=>null},LEVELS),new MapWalker(5),5,0,0,crest);
  const badge=c.fills.findIndex(f=>f.image===crest),hero=c.fills.findIndex(f=>f.color==='#f47453');assert.ok(badge>=0&&hero>badge);assert.equal(c.fills[badge].x,-c.fills[badge].w/2);
 }}finally{if(previous===undefined)delete globalThis.devicePixelRatio;else globalThis.devicePixelRatio=previous;}
});

test('Title buildings and masonry continue below the screen in tall embedded views',()=>{
 const oldWidth=globalThis.innerWidth,oldHeight=globalThis.innerHeight;
 try{for(const [width,height] of [[735,1865],[390,1000],[1280,720]]){
  globalThis.innerWidth=width;globalThis.innerHeight=height;const c=context(),art=Object.create(FrontendArt.prototype);art.canvas={width,getContext:()=>c};art.home(0,true);
  const unit=Math.min(width/1280,height/720),bottom=height*.32/unit,wall=c.fills.find(f=>f.color==='#233e31'&&f.x===-198);
  assert.ok(wall.y+wall.h>bottom);assert.ok(c.fills.some(f=>f.w===74&&f.y+f.h>=bottom));
  for(const color of ['#45675a','#2c4c43'])assert.ok(c.fills.filter(f=>f.color===color&&f.w===92).every(f=>f.y+f.h>bottom));
 }}finally{if(oldWidth===undefined)delete globalThis.innerWidth;else globalThis.innerWidth=oldWidth;if(oldHeight===undefined)delete globalThis.innerHeight;else globalThis.innerHeight=oldHeight;}
});

test('Every replay has a continuous foundation behind its floor spikes and wall ends',()=>{
 for(const level of LEVELS)for(const [width,height] of [[1280,720],[3440,1440],[390,844],[735,1865]]){
  const world=new World(level),r=renderer(world);r.pixelWidth=width;r.pixelHeight=height;r.draw(world,0,{replay:{time:0}});
  const view=replayCamera(level,width,height),base=r.ctx.fills.find(f=>f.color==='#283b32');assert.ok(base,level.name);
  assert.ok(base.x<view.x&&base.x+base.w>view.x+view.width,level.name+' sides');assert.ok(base.y+base.h>view.y+view.height,level.name+' bottom');
  for(const spike of level.spikes.filter(s=>s.dir==='up'&&s.y+s.h>=level.height)){assert.ok(base.y<=spike.y+spike.h&&base.y>=spike.y+spike.h-3,level.name+' spike backing');assert.ok(base.x<=spike.x&&base.x+base.w>=spike.x+spike.w);}
 }
});
