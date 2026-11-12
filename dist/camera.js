import { PHYSICS } from './engine.js';
export const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
export function viewportFor(width,height){const portrait=height>width*1.15,scale=portrait?Math.min(height/1040,width/620):Math.min(height/860,width/1000);return {scale,width:width/scale,height:height/scale};}
export function replayCamera(level,pixelWidth,pixelHeight){
 const side=Math.min(40,pixelWidth*.055),top=Math.min(90,pixelHeight*.17),bottom=Math.min(90,pixelHeight*.17);
 const scale=Math.min((pixelWidth-side*2)/level.width,(pixelHeight-top-bottom)/level.height);
 const width=pixelWidth/scale,height=pixelHeight/scale;
 return {scale,width,height,x:(level.width-width)/2,y:(level.height-height)/2-(top-bottom)/2/scale};
}
// Extend only scenery at the world's boundary. Collision geometry stays finite.
export function platformArtRect(rect,level,view){
 const pad=80/(view.scale||1),left=rect.x<=0?Math.min(rect.x,view.x-pad):rect.x;
 const right=rect.x+rect.w>=level.width?Math.max(rect.x+rect.w,view.x+view.width+pad):rect.x+rect.w;
 const bottom=rect.y+rect.h>=level.height?Math.max(rect.y+rect.h,view.y+view.height+pad):rect.y+rect.h;
 return {...rect,x:left,w:right-left,h:bottom-rect.y};
}
// Continue boundary spike beds sideways, never stretch the height of a tooth.
export function spikeArtRect(rect,level,view){
 if(rect.dir!=='up'||rect.y+rect.h<level.height)return rect;
 const pad=80/(view.scale||1),left=rect.x<=0?Math.min(rect.x,view.x-pad):rect.x;
 const right=rect.x+rect.w>=level.width?Math.max(rect.x+rect.w,view.x+view.width+pad):rect.x+rect.w;
 return {...rect,x:left,w:right-left};
}
export function endingCamera(start,goal,pixelWidth,pixelHeight,elapsed){
 const t=clamp(elapsed/.64,0,1),ease=t*t*t*(t*(t*6-15)+10),scale=start.scale*Math.exp(Math.log(1.72)*ease);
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
    tx=this.width>world.level.width?(world.level.width-this.width)/2:clamp(tx,0,world.level.width-this.width);ty=this.height>world.level.height?(world.level.height-this.height)/2:clamp(ty,0,world.level.height-this.height);
    const blend=snap?1:1-Math.exp(-7*dt);this.x+=(tx-this.x)*blend;this.y+=(ty-this.y)*blend;
  }
}
export function blackout(world){
  if(world.dead>0){if(world.quickDeath)return world.quickAlpha+(1-world.quickAlpha)*clamp((world.quickDuration-world.dead)/.12,0,1);return clamp((PHYSICS.respawn-world.dead-PHYSICS.deathHold)/PHYSICS.deathFade,0,1);}
  return clamp(world.reveal/PHYSICS.reveal,0,1);
}
