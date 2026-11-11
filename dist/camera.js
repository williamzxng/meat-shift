import { PHYSICS } from './engine.js';
export const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
export function viewportFor(width,height){const scale=Math.min(height/860,width/1000);return {scale,width:width/scale,height:height/scale};}
export function endingCamera(start,goal,pixelWidth,pixelHeight,elapsed){
 const t=clamp(elapsed/1.35,0,1),ease=t*t*t*(t*(t*6-15)+10),scale=start.scale*Math.exp(Math.log(1.72)*ease);
 const width=pixelWidth/scale,height=pixelHeight/scale,cx=start.x+start.width/2,cy=start.y+start.height/2;
 return {scale,width,height,x:cx+(goal.x-45-cx)*ease-width/2,y:cy+(goal.y-55-cy)*ease-height/2};
}
export class Camera{
  constructor(){this.x=0;this.y=0;this.width=960;this.height=640;this.lead=0;}
  resize(width,height){this.width=width;this.height=height;}
  follow(world,dt,snap=false){
    const p=world.player,desiredLead=p.face*Math.min(130,Math.abs(p.vx)*.26);
    this.lead=snap?desiredLead:this.lead+(desiredLead-this.lead)*(1-Math.exp(-5*dt));
    const tx=clamp(p.x+p.w/2-this.width*.5+this.lead,0,Math.max(0,world.level.width-this.width));
    const ty=clamp(p.y+p.h/2-this.height*.58+clamp(p.vy*.1,-85,75),0,Math.max(0,world.level.height-this.height));
    const blend=snap?1:1-Math.exp(-13*dt);this.x+=(tx-this.x)*blend;this.y+=(ty-this.y)*blend;
  }
}
export function blackout(world){
  if(world.dead>0){if(world.quickDeath)return world.quickAlpha+(1-world.quickAlpha)*clamp((world.quickDuration-world.dead)/.14,0,1);return clamp((PHYSICS.respawn-world.dead-.44)/.18,0,1);}
  return clamp(world.reveal/PHYSICS.reveal,0,1);
}
