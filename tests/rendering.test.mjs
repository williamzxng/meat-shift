import test from 'node:test';
import assert from 'node:assert/strict';
import {Renderer} from '../dist/renderer.js';
import {World} from '../dist/engine.js';
import {Camera} from '../dist/camera.js';
import {BloodLayer} from '../dist/blood.js';
import {LEVELS} from '../dist/levels.js';
function context(){
 const fills=[],noop=()=>{},gradient={addColorStop:noop};
 const c=new Proxy({fills,fillRect(x,y,w,h){fills.push({x,y,w,h,color:this.fillStyle});},createLinearGradient:()=>gradient,createRadialGradient:()=>gradient},{get:(target,key)=>key in target?target[key]:noop});return c;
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
