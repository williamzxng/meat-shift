import {World} from '../dist/engine.js';
import {LEVELS} from '../dist/levels.js';
import {sampleFrames} from '../dist/replay.js';
// These plans only choose ordinary button presses. The actual world, collision,
// hazards and crumble timers run unchanged, from the real spawn to the exit.
const at=(platform,f=.5,extra={})=>({platform,f,...extra});
export const ROUTES=[
  {upper:[2,at(5,.12),6,7],lower:[2,at(8,.55,{fall:true}),at(9,.2),at(9,.85,{hop:true}),at(10,.15),at(10,.8,{hop:true}),at(7,.3)]},
  {upper:[1,2,3,at(5,.96),11,6,7],lower:[1,2,at(8,.94,{fall:true}),at(8,.85),at(8,.55,{hop:true}),at(8,.4),at(8,.1,{hop:true}),10,6,7]},
  {right:[{x:738,y:1740,walk:true},5,7],left:[{x:478,y:1740,walk:true},at(3,.05),2,4,5,7]},
  {upper:[2,at(4,.15),at(5,.1),13,at(6,.8),7],lower:[2,8,9,10,11,at(12,.2),7]},
  {outer:[2,at(4,.15,{fall:true}),at(4,.6,{hop:true}),at(4,.88),6,14,at(7,.9),at(7,.4,{hop:true}),at(7,.05,{hop:true}),15,11],shortcut:[2,8,12,at(7,.04),15,11]},
  {race:[1,at(2,.14),3,11,5,6,at(7,.18),8,9]}
];
export const TIMING=[{}, {lower:0}, {left:0}, {upper:0,lower:129}, {outer:126,shortcut:39},{race:51}];
export const BANDAGE_TIMING=[0,0,0,0,297,51];
export const RIVAL_PLAN={waypoints:[10,1,at(2,.14),3,4,5,6,at(7,.18),13,8,9],spawn:{x:195,y:1624},runAt:85,rest:0,wait:0};
export const BANDAGE_ROUTES=[
 [2,4,{x:526,y:244,collect:true},at(5,.12),6,7],
 [1,2,3,at(5,.96),{x:1000,y:282,collect:true},11,6,7],
 [{x:478,y:1740,walk:true},at(3,.05),6,{x:300,y:980,collect:true},2,4,5,7],
 [2,at(4,.15),at(5,.1),{x:1140,y:215,collect:true},13,at(6,.8),7],
 [2,8,{x:490,y:552,collect:true},at(7,.04),15,11],
 [1,at(2,.14),3,11,5,6,{x:1790,y:250,collect:true},at(7,.18),8,9]
];
export function playPlan(i,plan={}){
 if(i===2&&plan.waypoints===BANDAGE_ROUTES[2])plan={runAt:160,...plan};
 else if(i===2&&plan.route==='left')plan={runAt:250,takeoff:200,...plan};
 const w=new World(plan.spawn?{...LEVELS[i],spawn:plan.spawn}:LEVELS[i]);let ticks=0,stage=0,lastJump=-100,stageJumped=false,restUntil=0;const inputs=[],landings=[];let wallJumps=0;
 const name=plan.route||Object.keys(ROUTES[i])[0],route=plan.waypoints||ROUTES[i][name],wait=plan.wait??TIMING[i][name]??0;
 while(!w.dead&&!w.complete&&ticks<7200){
  const p=w.player;
  let target=route[stage];if(typeof target==='number')target=at(target);
  let r=target?.platform!==undefined?w.platforms[target.platform]:null;
  let tx=r?r.x+r.w*(target.f??.5)-11:target?target.x:w.level.goal.x;
  const ty=r?r.y-p.h:target?.y??w.level.goal.y;
  const arrived=target?.collect?w.collected:r?p.grounded&&Math.abs(p.y+p.h-r.y)<1&&Math.abs(p.x-tx)<(target.tolerance??35):target&&p.y<=ty&&Math.abs(p.x-tx)<20;
  if(arrived){landings.push({stage,platform:target.platform,x:p.x,y:p.y,time:w.time});stage++;stageJumped=false;restUntil=ticks+(plan.rest||0);target=route[stage];if(typeof target==='number')target=at(target);r=target?.platform!==undefined?w.platforms[target.platform]:null;tx=r?r.x+r.w*(target.f??.5)-11:target?target.x:w.level.goal.x;}
  const dx=tx-p.x;
  let move=Math.abs(dx)<(plan.stop??8)?0:Math.sign(dx),run=Math.abs(dx)>(plan.runAt??85),jump=p.vy<0&&w.prevJump;
  if(ticks<wait||ticks<restUntil){move=ticks===0?-w.level.direction:0;jump=false;}
  else if(p.grounded&&target!==undefined&&!target.walk&&!target.fall){
   const floor=w.platforms.find(r=>!r.gone&&Math.abs(p.y+p.h-r.y)<1&&p.x+p.w>r.x&&p.x<r.x+r.w);
   const edge=move>0?floor.x+floor.w-p.x:p.x+p.w-floor.x;
   const danger=w.level.spikes.some(s=>s.y<p.y+p.h+4&&s.y+s.h>p.y&&((move>0&&s.x>p.x&&s.x-p.x<90)||(move<0&&s.x+s.w<p.x+p.w&&p.x-s.x-s.w<70)));
   jump=((floor!==r&&(Math.abs(dx)<(plan.takeoff??270)||edge<(plan.edge??65)))||(target.hop&&!stageJumped)||danger)&&!w.prevJump;
  }else if(p.wall&&!p.lock&&!target?.walk&&!target?.fall&&(r?r.y-p.h:target?.y??0)<p.y+30&&ticks-lastJump>14){jump=!w.prevJump;}
  if(jump&&!w.prevJump){lastJump=ticks;stageJumped=true;}
  const input={move,run,jump};inputs.push(input);if(plan.rival)w.opponent=sampleFrames(plan.rival.frames,w.time);w.step(input);wallJumps+=w.events.filter(e=>e.type==='walljump').length;w.events=[];ticks++;
 }
 return {world:w,inputs,success:w.complete,stage,ticks,landings,wallJumps,route:name};
}
if(process.argv[1]?.endsWith('solve.mjs')){
 for(let i=0;i<LEVELS.length;i++)for(const route of Object.keys(ROUTES[i])){const r=playPlan(i,{route});console.log(JSON.stringify({level:i+1,route,success:r.success,stage:r.stage,x:Math.round(r.world.player.x),y:Math.round(r.world.player.y),time:+r.world.time.toFixed(2),wallJumps:r.wallJumps,bandage:r.world.collected,landings:r.landings}));}
}
