import test from 'node:test';
import assert from 'node:assert/strict';
import {World,DT} from '../dist/engine.js';
import {Session,OUTRO_DURATION} from '../dist/session.js';
import {sampleFrames,compactAttempts,replayInfo} from '../dist/replay.js';
import {gradeFor,readProgress,resetProgress,recordClear,canEnterLevel,nextLevel,timerText,SAVE_KEY,writeSettings} from '../dist/progress.js';
import {viewportFor,endingCamera} from '../dist/camera.js';
import {ATTACK,attackPose,wardenPose} from '../dist/boss.js';
import {endingPose} from '../dist/actors.js';
import {expression} from '../dist/actors.js';
import {MapWalker,MAP_ROUTES,MAP_POINTS} from '../dist/city-map.js';
import {BloodLayer} from '../dist/blood.js';
import {LEVELS} from '../dist/levels.js';
import {RIVAL} from '../dist/rival.js';
import {playPlan,BANDAGE_ROUTES,BANDAGE_TIMING} from './solve.mjs';
const campaign=()=>{const save=readProgress({getItem:()=>null},LEVELS);save.levels.slice(0,5).forEach(r=>r.best=10);save.raceIntroSeen=true;return new Session(LEVELS,RIVAL,save);};
const r=(x,y,w,h)=>({x,y,w,h});
const flat={id:'test',name:'Test',width:960,height:600,par:2,spawn:{x:40,y:474},solids:[r(0,500,960,100)],saws:[],spikes:[],goal:r(500,468,26,32),bandage:r(300,474,20,14)};
const tick=(s,n,input={})=>{for(let i=0;i<n;i++)s.tick(input,DT);};
test('Refresh clears all run progress while retaining only audio and ghost preferences',()=>{
 const old={levels:LEVELS.map(()=>({best:8,bandage:true,deaths:42})),sound:false,music:false,ghost:true,currentLevel:5,introSeen:true,raceIntroSeen:true};
 const data=new Map([['meat-shift-v5',JSON.stringify(old)],['unrelated','keep']]);const storage={getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,v)};
 const fresh=readProgress(storage,LEVELS);assert.ok(fresh.levels.every(r=>r.best===null&&!r.bandage&&r.deaths===0));assert.equal(fresh.sound,false);assert.equal(fresh.music,false);assert.equal(fresh.ghost,true);assert.equal(fresh.currentLevel,0);assert.equal(fresh.introSeen,false);assert.equal(fresh.raceIntroSeen,false);
 recordClear(fresh,3,{level:LEVELS[3],time:10,collected:true});writeSettings(storage,fresh);assert.equal(fresh.levels[3].best,10);assert.ok(readProgress(storage,LEVELS).levels.every(r=>r.best===null));assert.deepEqual(Object.keys(JSON.parse(data.get(SAVE_KEY))).sort(),['ghost','music','sound']);assert.equal(data.get('unrelated'),'keep');
 const reset=resetProgress({},LEVELS,fresh);assert.ok(reset.levels.every(r=>r.best===null));assert.equal(reset.sound,false);assert.equal(reset.music,false);const s=new Session(LEVELS,RIVAL,reset);s.play();assert.equal(s.mode,'comic');
});
test('All six stages can be selected immediately, including the boss; invalid stages are rejected',()=>{
 const progress=readProgress({getItem:()=>null},LEVELS),s=new Session(LEVELS,RIVAL,progress);
 for(let i=0;i<6;i++){assert.equal(canEnterLevel(progress,i),true);assert.equal(s.start(i),true);}
 for(const i of [-1,6,1.5])assert.equal(s.start(i),false);assert.equal(nextLevel(progress),0);recordClear(progress,0,{level:LEVELS[0],time:10,collected:false});assert.equal(nextLevel(progress),1);assert.equal(canEnterLevel(progress,5),true);
});
test('The five-panel opening reveals automatically and accepts rapid advances',()=>{
 const s=new Session(LEVELS,RIVAL);s.play();assert.equal(s.mode,'comic');assert.equal(s.panels,1);tick(s,140);assert.equal(s.panels,2);
 s.advanceComic();tick(s,16);s.advanceComic();tick(s,16);s.advanceComic();assert.equal(s.panels,5);assert.equal(s.mode,'comic');tick(s,16);s.advanceComic();tick(s,75);assert.equal(s.mode,'map');assert.equal(s.progress.introSeen,true);s.mode='menu';s.play();assert.equal(s.mode,'comic');assert.equal(s.panels,1);
});
test('A successful course saves its grade before the close-up, then replay skips to the map',()=>{
 const s=new Session([flat,{...flat,id:'two'}],null);s.start(0);tick(s,30);finish(s);assert.ok(s.progress.levels[0].best>0);assert.equal(s.result.time,s.world.time);assert.equal(canEnterLevel(s.progress,1),true);s.beginReplay();s.finishReplay();assert.equal(s.mode,'map');s.finishReplay();assert.equal(s.mode,'map');
});
test('Timer uses unbroken seconds and two decimal places',()=>{assert.deepEqual([0,6.54,61.23,600.5].map(timerText),['0.00','6.54','61.23','600.50']);});
test('Screen transitions switch under black and reject repeated skip presses',()=>{
 const s=new Session([flat],null);s.start(0);tick(s,25);finish(s);s.beginReplay();assert.equal(s.skip(),false);tick(s,65);assert.equal(s.skip(),true);const t=s.transition;assert.equal(s.skip(),false);assert.equal(s.transition,t);tick(s,20);assert.equal(s.mode,'replay');assert.ok(s.fade>.6);tick(s,11);assert.equal(s.mode,'map');assert.equal(s.fade,1);tick(s,38);assert.equal(s.transition,null);assert.equal(s.ready,false);tick(s,80);assert.equal(s.ready,true);
});
test('Replays use real time even for long attempts, and can be skipped after a brief guard',()=>{
 assert.equal(replayInfo([{duration:120}]).speed,1);const s=new Session([flat],null);s.world.attempts=[{duration:120,frames:[],success:true}];s.beginReplay();tick(s,120);assert.ok(Math.abs(s.replayTime-1)<1e-9);assert.equal(s.skip(),true);tick(s,70);assert.equal(s.mode,'map');
});
test('Ending camera begins at the current view and smoothly settles without overshoot',()=>{
 const start={x:800,y:400,width:1500,height:860,scale:.8},goal={x:1740,y:668},a=endingCamera(start,goal,1200,688,0);assert.equal(a.x,start.x);assert.equal(a.y,start.y);assert.equal(a.scale,start.scale);
 let last=a.scale;for(let i=1;i<=180;i++){const q=endingCamera(start,goal,1200,688,i/120);assert.ok(q.scale>=last&&q.scale<=start.scale*1.720001);assert.ok(q.scale-last<.02);last=q.scale;}const end=endingCamera(start,goal,1200,688,.64);assert.deepEqual(end,endingCamera(start,goal,1200,688,2));assert.ok(Math.abs(end.x+end.width/2-(goal.x-45))<1e-8);
});
test('Warden attacks warn before throwing, lock their target, and kill only when active',()=>{
 const w=new World({...flat,boss:true});w.opponent={x:600,y:350};while(w.time<ATTACK.first)w.step();assert.equal(w.boss.history.length,1);assert.equal(w.dead,0);const a={...w.boss.history[0]};assert.equal(attackPose(a,w.time).phase,'warning');
 for(let i=0;i<30;i++)w.step({move:1});assert.equal(w.boss.history[0].tx,a.tx);assert.equal(w.boss.history[0].ty,a.ty);assert.equal(w.dead,0);
 const idle=new World({...flat,boss:true});idle.opponent={x:600,y:350};for(let i=0;i<600&&!idle.dead;i++)idle.step();assert.equal(idle.deathReason,'bomb');assert.ok(idle.time>=ATTACK.first+ATTACK.warning);assert.equal(idle.attempts[0].attacks.length,1);while(idle.dead)idle.step();assert.equal(idle.boss.history.length,0);
});
test('Boss warnings, projectiles, and their clocks pause with the game',()=>{
 const s=campaign();s.start(5);tick(s,18);while(!s.world.boss.history.length)s.tick({},DT);const attack={...s.world.boss.history[0]},time=s.world.time;s.pause();tick(s,200);assert.equal(s.world.time,time);assert.deepEqual(s.world.boss.history[0],attack);s.resume();tick(s,30);assert.ok(s.world.time>time);
});
function finish(s){let limit=1000;while(s.mode==='playing'&&limit-->0)s.tick({move:1,run:true},DT);assert.equal(s.mode,'outro');}
test('All failed attempts plus the winning run survive retries and feed the replay',()=>{
  const s=new Session([flat],null);s.start(0);tick(s,35);tick(s,20,{move:1});s.retry();s.retry();tick(s,180);tick(s,35,{move:1});s.retry();tick(s,180);finish(s);
  assert.equal(s.world.attempts.length,3);assert.deepEqual(s.world.attempts.map(a=>a.success),[false,false,true]);
  for(const a of s.world.attempts){assert.equal(a.frames[0].x,40);assert.equal(a.frames[0].t,0);assert.equal(a.frames.at(-1).t,a.duration);}
  const time=s.world.time;tick(s,Math.floor((OUTRO_DURATION-.05)/DT));assert.equal(s.mode,'outro');assert.equal(s.world.time,time);
  tick(s,75);assert.equal(s.mode,'replay');assert.equal(s.replay.count,3);s.pause();const at=s.replayTime;tick(s,60);assert.equal(s.replayTime,at);s.resume();
  tick(s,600);assert.equal(s.mode,'map');assert.equal(s.world.time,time);
});
test('Pause freezes play, the race intro, and the rescue sequence',()=>{
  const s=new Session([flat],null);s.start(0);tick(s,40,{move:1});s.pause();const at={x:s.world.player.x,time:s.world.time};tick(s,120,{move:1});assert.equal(s.world.player.x,at.x);assert.equal(s.world.time,at.time);s.resume();finish(s);s.pause();tick(s,300);assert.equal(s.clock,0);s.resume();tick(s,30);assert.ok(s.clock>.2);
  const race=campaign();race.progress.raceIntroSeen=false;race.start(5);tick(race,120);race.pause();tick(race,500);assert.ok(race.clock<1.01);race.resume();tick(race,330);assert.equal(race.mode,'playing');assert.equal(race.progress.raceIntroSeen,true);
});
test('The Warden flies smoothly above the rooftops and can be beaten with ordinary controls',()=>{
 const player=playPlan(5,{rival:RIVAL});assert.equal(player.success,true);assert.equal(player.world.deaths,0);assert.ok(player.world.time<RIVAL.duration);assert.ok(player.world.boss.history.length>=5);
 let last=wardenPose(RIVAL,0);for(let t=DT;t<RIVAL.duration;t+=DT){const p=wardenPose(RIVAL,t);assert.ok(Math.hypot(p.x-last.x,p.y-last.y)<10);assert.ok(p.x>=last.x);const body={x:p.x-20,y:p.y-45,w:65,h:70};assert.ok(!LEVELS[5].solids.some(r=>body.x<r.x+r.w&&body.x+body.w>r.x&&body.y<r.y+r.h&&body.y+body.h>r.y));last=p;}
 for(const a of player.world.boss.history){const p=wardenPose(RIVAL,a.t-DT);assert.ok(Math.abs(a.sx-p.x-11)<1);assert.ok(Math.abs(a.sy-p.y-22)<1);}
});
test('The boss bandage can be carried home before the rival arrives',()=>{
  const run=playPlan(5,{rival:RIVAL,waypoints:BANDAGE_ROUTES[5],wait:BANDAGE_TIMING[5]});assert.ok(run.success&&run.world.collected);assert.ok(run.world.time<RIVAL.duration);assert.equal(run.world.deaths,0);
});
test('Race loss records a failed attempt and restarts both racers without a countdown',()=>{
  const s=campaign();s.rival={...RIVAL,duration:1};s.start(5);tick(s,18);while(!s.world.dead)s.tick({},DT);assert.equal(s.world.deathReason,'race');assert.equal(s.world.complete,false);assert.equal(s.world.attempts.length,1);
  while(s.world.dead)s.tick({},DT);assert.equal(s.mode,'playing');assert.equal(s.world.time,0);assert.equal(s.rivalPose().x,wardenPose(RIVAL,0).x);assert.equal(s.world.deaths,1);assert.equal(s.progress.raceIntroSeen,true);
});
test('Winning the race freezes the clock and proceeds to rescue, replay, and victory',()=>{
  const s=campaign();s.start(5);while(s.world.reveal)s.tick({},DT);
  for(const input of playPlan(5,{rival:RIVAL}).inputs)s.tick(input,DT);assert.equal(s.mode,'outro');assert.equal(s.world.complete,true);assert.equal(s.world.deaths,0);assert.ok(s.world.boss.history.length>=5);
  tick(s,410);assert.equal(s.mode,'replay');s.finishReplay();assert.equal(s.mode,'ending');assert.equal(s.world.level.boss,true);
});
test('Record compaction preserves every attempt and its exact ending',()=>{
  const attempts=Array.from({length:8},(_,i)=>({duration:10,success:i===7,frames:Array.from({length:301},(_,j)=>({t:j/30,x:j,y:i,face:1,stride:j}))}));
  compactAttempts(attempts,400);assert.equal(attempts.length,8);assert.ok(attempts.reduce((n,a)=>n+a.frames.length,0)<=400);
  for(const a of attempts){assert.equal(a.frames[0].x,0);assert.equal(a.frames.at(-1).x,300);assert.equal(sampleFrames(a.frames,5).x,150);}
  assert.equal(replayInfo(attempts).duration,10);
});
test('Grades and best times improve during the current visit',()=>{
 assert.deepEqual([10,13,17,23,24].map(t=>gradeFor(t,10)),['A+','A','B','C','D']);const save=readProgress({getItem:()=>null},LEVELS),w={level:LEVELS[0],time:8,deaths:4,collected:true};assert.equal(recordClear(save,0,w).newBest,true);w.time=9;w.collected=false;assert.equal(recordClear(save,0,w).newBest,false);assert.equal(save.levels[0].best,8);assert.equal(save.levels[0].bandage,true);w.time=6;assert.equal(recordClear(save,0,w).newBest,true);
});
test('Movement marks attach to floors and walls and remain after the world resets',()=>{
  const w=new World({...flat,solids:[...flat.solids,r(160,300,30,200)]}),blood=new BloodLayer();w.step();for(let i=0;i<50;i++){w.step({move:1});blood.contact(w);}
  assert.ok(blood.marks.some(m=>m.type==='solid'&&m.index===0));w.step({move:1,jump:true});for(let i=0;i<20;i++){w.step({move:1,jump:true});blood.contact(w);}assert.ok(blood.marks.some(m=>m.index===1));
  const count=blood.marks.length;w.restart();while(w.dead)w.step();assert.equal(blood.marks.length,count);
  const hazards=new World(LEVELS[0]);blood.splash(hazards,{type:'saw',index:0},0,0);blood.splash(hazards,{type:'spike',index:0},340,1140);assert.ok(blood.marks.some(m=>m.type==='saw'));assert.ok(blood.marks.some(m=>m.type==='spike'));
});
test('The wider camera shows a third more world while preserving the aspect ratio',()=>{
  const v=viewportFor(1280,720);assert.ok(v.height/640>1.3);assert.ok(v.width>1500);assert.ok(Math.abs(v.width/v.height-1280/720)<1e-12);
});
test('The villain carries the friend away; the final race keeps her with the player',()=>{
  const l=LEVELS[0],start=endingPose(l,0),lift=endingPose(l,1.4),end=endingPose(l,2.7);assert.equal(lift.beam,1);assert.ok(lift.friend.y<start.friend.y);assert.ok(end.friend.x>start.friend.x+200);assert.ok(end.friend.y<start.friend.y-200);
  const final=endingPose(LEVELS[5],2.7);assert.equal(final.rescued,true);assert.ok(Math.abs(final.friend.x-LEVELS[5].goal.x)<50);
});

test('The map walker follows the painted streets in both directions, including interrupted selections',()=>{
 const walker=new MapWalker(),segments=MAP_ROUTES.flatMap(route=>route.slice(1).map((b,i)=>[route[i],b]));
 const distance=(p,[a,b])=>{const dx=b[0]-a[0],dy=b[1]-a[1],t=Math.max(0,Math.min(1,((p.x-a[0])*dx+(p.y-a[1])*dy)/(dx*dx+dy*dy)));return Math.hypot(p.x-a[0]-dx*t,p.y-a[1]-dy*t);};
 for(const target of [5,1,4,0]){walker.select(target);let prev=walker.pose(),limit=3000;while(!walker.arrived&&limit-->0){const p=walker.step(DT);assert.ok(Math.min(...segments.map(s=>distance(p,s)))<1e-7);assert.ok(Math.hypot(p.x-prev.x,p.y-prev.y)<=1250*DT+.001);prev=p;}assert.ok(limit>0);assert.ok(Math.abs(prev.x-MAP_POINTS[target][0]*10)<1e-6);assert.ok(Math.abs(prev.y-MAP_POINTS[target][1]*6)<1e-6);}
 walker.select(5);for(let i=0;i<70;i++)walker.step(DT);const before=walker.pose();walker.select(0);const after=walker.step(DT);assert.ok(Math.hypot(after.x-before.x,after.y-before.y)<=1250*DT+.001);
});
test('The race intro plays once per visit, skips cleanly, and returns only on refresh',()=>{
 const s=campaign();s.progress.raceIntroSeen=false;s.start(5);assert.equal(s.mode,'raceintro');assert.equal(s.skip(),false);tick(s,70);assert.equal(s.world.time,0);assert.equal(s.skip(),true);tick(s,70);assert.equal(s.mode,'playing');assert.equal(s.progress.raceIntroSeen,true);
 s.retry();while(s.world.dead)s.tick({},DT);assert.equal(s.mode,'playing');s.start(5);assert.equal(s.mode,'playing');
 const restored=readProgress({getItem:k=>k===SAVE_KEY?JSON.stringify(s.progress):null},LEVELS),next=new Session(LEVELS,RIVAL,restored);next.start(5);assert.equal(next.mode,'raceintro');
 const reset=resetProgress({setItem:()=>{}},LEVELS,restored);assert.equal(reset.raceIntroSeen,false);
});
test('Faces react to movement, danger and reunion, with independent blinking',()=>{
 assert.equal(expression({vx:650}).mood,'goofy');assert.equal(expression({vy:-500}).mood,'surprised');assert.equal(expression({vy:800}).mood,'scared');assert.equal(expression({mood:'happy'},true).mood,'happy');assert.equal(expression({},true,4).mood,'worried');assert.equal(expression({},false,0,4.2).blink,true);assert.equal(expression({},true,0,4.2).blink,false);
});

test('Every abduction accelerates fully off-screen on the goal side, even on ultrawide displays',()=>{
 for(const level of LEVELS.slice(0,5))for(const ratio of [9/16,16/9,32/9]){
  const view={x:level.goal.x-400,y:level.goal.y-300,width:860*ratio,height:860},dir=level.goal.x>=level.width/2?1:-1;
  const a=endingPose(level,2.45,view),b=endingPose(level,2.7,view),c=endingPose(level,2.8,view);assert.equal(b.friend.face,dir);assert.ok((c.villain.x-b.villain.x)*dir>(b.villain.x-a.villain.x)*dir*.25);
  if(dir>0){assert.ok(b.villain.x-40>view.x+view.width);assert.ok(b.friend.x>view.x+view.width);}else{assert.ok(b.villain.x+40<view.x);assert.ok(b.friend.x+30<view.x);}
 }
});
