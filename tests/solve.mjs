import {World} from '../dist/engine.js';
import {LEVELS} from '../dist/levels.js';
export function playPlan(i,plan){
 const w=new World(LEVELS[i]);let ticks=0,run=true;const inputs=[];
 while(!w.dead&&!w.complete&&ticks<2400){
  const p=w.player;let move=1,jump=p.vy<0&&w.prevJump;
  if(ticks<(plan.wait||0)){move=ticks===0?-1:0;jump=false;}
  else if(p.grounded){
   const platform=w.platforms.findIndex(r=>!r.gone&&Math.abs(p.y+p.h-r.y)<1&&p.x+p.w>r.x&&p.x<r.x+r.w);
   run=plan.runs?.[platform]??true;
   jump=p.x>=(plan.points[platform]??1000)&&!w.prevJump;
  }else if(p.wall&&p.lock===0){jump=!w.prevJump;}
  const input={move,jump,run};inputs.push(input);w.step(input);w.events=[];ticks++;
 }
 return {world:w,inputs,success:w.complete};
}
if(process.argv[1]?.endsWith('solve.mjs')){
 let seed=9271;const random=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296;};
 const ranges=[[[150,240],[430,470],[1000,1000]],[[300,340],[1000,1000],[370,410],[530,570],[1000,1000]],[[100,210],[350,475],[610,715],[1000,1000]],[[120,180],[290,350],[470,540],[660,720],[1000,1000]],[[110,155],[170,210],[330,367],[520,565],[700,735],[1000,1000]]];
 for(let i=0;i<5;i++){
  let found;
  for(let a=0;a<10000;a++){
   const plan={points:ranges[i].map(([a,b])=>Math.round(a+random()*(b-a))),runs:ranges[i].map(()=>random()>.3),wait:Math.floor(random()*300)};
   const r=playPlan(i,plan);if(r.success){found={level:i+1,plan,time:r.world.time,bandage:r.world.collected};break;}
  }
  console.log(JSON.stringify(found??{level:i+1,failed:true}));
 }
}
