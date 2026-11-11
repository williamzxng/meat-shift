import {World} from '../dist/engine.js';
import {LEVELS} from '../dist/levels.js';
export function route(levelIndex, points, wait=0, collect=false){
  const w=new World(LEVELS[levelIndex]);let stage=0;let ticks=0;const jumps=[];
  while(!w.complete&&!w.dead&&ticks<3600){
    const p=w.player;let move=1,jump=false;
    if(ticks<wait){move=ticks===0?-1:0;}
    else {
      if(p.wall&&!p.grounded&&p.lock===0){jump=!w.prevJump;}
      else if(p.grounded){if(stage<points.length&&p.x>=points[stage]){jump=!w.prevJump;if(jump){jumps.push({x:Math.round(p.x),y:Math.round(p.y),time:w.time});stage++;}}}
      else jump=p.vy<0&&w.prevJump;
    }
    w.step({move,jump,run:true});ticks++;
  }
  return {world:w,success:w.complete&&(!collect||w.collected),jumps,ticks};
}
if(process.argv[1]?.endsWith('routes.mjs')){
 const plans=[[185,455],[325,385,545],[150,400,675],[135,305,505,685],[130,210,350,550,715]];
 for(let i=0;i<5;i++){const r=route(i,plans[i]);console.log(i+1,r.success,{x:Math.round(r.world.player.x),y:Math.round(r.world.player.y),time:r.world.time.toFixed(2),bandage:r.world.collected,jumps:r.jumps});}
}
