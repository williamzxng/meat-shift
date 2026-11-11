import { PHYSICS } from './engine.js';
export const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
export function viewportFor(width,height){const scale=Math.min(height/860,width/1000);return {scale,width:width/scale,height:height/scale};}
export function endingCamera(start,goal,pixelWidth,pixelHeight,elapsed){
 const t=clamp(elapsed/.88,0,1),ease=t*t*t*(t*(t*6-15)+10),scale=start.scale*Math.exp(Math.log(1.72)*ease);
 const width=pixelWidth/scale,height=pixelHeight/scale,cx=start.x+start.width/2,cy=start.y+start.height/2;
 return {scale,width,height,x:cx+(goal.x-45-cx)*ease-width/2,y:cy+(goal.y-55-cy)*ease-height/2};
}
export class Camera{
  constructor(){this.x=0;this.y=0;this.width=960;this.height=640;this.lead=0;}
  resize(width,height){this.width=width;this.height=height;}
  follow(world,dt,snap=false){
    if(world.dead&&!snap)return;
    const p=world.player,cx=p.x+p.w/2,cy=p.y+p.h/2;
    // The view stays put throughout ordinary jumps. Only leaving this generous
    // box scrolls an axis; velocity and facing never tug the camera around.
    let tx=this.x,ty=this.y;
    if(snap){tx=cx-this.width*(world.level.direction===-1?.67:.33);ty=cy-this.height*.73;}
    else{
      if(cx<this.x+this.width*.28)tx=cx-this.width*.28;
      if(cx>this.x+this.width*.72)tx=cx-this.width*.72;
      if(cy<this.y+this.height*.23)ty=cy-this.height*.23;
      if(cy>this.y+this.height*.79)ty=cy-this.height*.79;
    }
    tx=clamp(tx,0,Math.max(0,world.level.width-this.width));ty=clamp(ty,0,Math.max(0,world.level.height-this.height));
    const blend=snap?1:1-Math.exp(-7*dt);this.x+=(tx-this.x)*blend;this.y+=(ty-this.y)*blend;
  }
}
export function blackout(world){
  if(world.dead>0){if(world.quickDeath)return world.quickAlpha+(1-world.quickAlpha)*clamp((world.quickDuration-world.dead)/.12,0,1);return clamp((PHYSICS.respawn-world.dead-PHYSICS.deathHold)/PHYSICS.deathFade,0,1);}
  return clamp(world.reveal/PHYSICS.reveal,0,1);
}
