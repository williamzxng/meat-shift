import {World} from '../dist/engine.js';
import {LEVELS} from '../dist/levels.js';
const routes=[ [1,2,3,4,5,6], [1,2,3,4,5,6], [{x:568,y:1270},{x:310,y:650},2,4,5], [1,2,3,4,5,6,7,8,9,10,11,12], [1,2,3,4,5,6,7,8,9,10,11] ];
export function playPlan(i,plan={}){
 const w=new World(LEVELS[i]);let ticks=0,stage=0;const inputs=[],landings=[];const route=routes[i];
 while(!w.dead&&!w.complete&&ticks<12000){
  const p=w.player;
  let target=route[stage];
  if(typeof target==='number'){
   const r=w.platforms[target];
   if(p.grounded&&Math.abs(p.y+p.h-r.y)<1&&p.x+p.w>r.x&&p.x<r.x+r.w){landings.push({stage,platform:target,x:p.x,y:p.y,time:w.time});stage++;target=route[stage];}
  }else if(target&&p.y<=target.y&&Math.abs(p.x-target.x)<50){stage++;target=route[stage];}
  let tx;
  if(typeof target==='number'){const r=w.platforms[target];tx=r.x+r.w*(plan.center??.5)-11;}
  else if(target)tx=target.x;
  else tx=w.level.goal.x;
  const dx=tx-p.x;let move=Math.abs(dx)<(plan.stop??8)?0:Math.sign(dx),run=Math.abs(dx)>(plan.runAt??90),jump=p.vy<0&&w.prevJump;
  if(ticks<(plan.wait||0)){move=ticks===0?-w.level.direction:0;jump=false;}
  else if(p.grounded&&target!==undefined){
   const floor=w.platforms.find(r=>!r.gone&&Math.abs(p.y+p.h-r.y)<1&&p.x+p.w>r.x&&p.x<r.x+r.w);
   const edge=move>0?floor.x+floor.w-p.x:p.x+p.w-floor.x;
   jump=(Math.abs(dx)<(plan.takeoff??230)||edge<(plan.edge??50))&&!w.prevJump;
  }else if(p.wall&&!p.lock){jump=!w.prevJump;}
  const input={move,run,jump};inputs.push(input);w.step(input);w.events=[];ticks++;
 }
 return {world:w,inputs,success:w.complete,stage,ticks,landings};
}
if(process.argv[1]?.endsWith('solve.mjs')){
 for(let i=0;i<5;i++){const r=playPlan(i);console.log(JSON.stringify({level:i+1,success:r.success,stage:r.stage,x:r.world.player.x,y:r.world.player.y,time:r.world.time,bandage:r.world.collected,landings:r.landings}));}
}
