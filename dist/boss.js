// Each throw aims once, warns first, then follows a fixed arc. No homing.
export function wardenPose(rival,time){
 const points=rival.flight,t=Math.max(0,Math.min(1,time/rival.duration));
 const i=Math.max(0,points.findIndex(p=>p.t>=t)-1),a=points[i],b=points[i+1]||a;
 const u=Math.max(0,Math.min(1,(t-a.t)/(b.t-a.t||1))),ease=u*u*(3-2*u);
 return {x:a.x+(b.x-a.x)*ease,y:a.y+(b.y-a.y)*ease+Math.sin(time*3)*7,face:1,bank:Math.sin(u*Math.PI)*.08};
}
export const ATTACK={first:1.7,interval:2.15,warning:.58,flight:.62,blast:.34,radius:48};
export function attackPose(a,time){
 const age=time-a.t,flight=Math.max(0,Math.min(1,(age-ATTACK.warning)/ATTACK.flight));
 return {age,x:a.sx+(a.tx-a.sx)*flight,y:a.sy+(a.ty-a.sy)*flight-Math.sin(flight*Math.PI)*110,phase:age<ATTACK.warning?'warning':age<ATTACK.warning+ATTACK.flight?'flight':'blast'};
}
export class BossFight{
 constructor(){this.next=ATTACK.first;this.volley=0;this.attacks=[];this.history=[];}
 step(world){
  const time=world.time,p=world.player,o=world.opponent;
  if(o&&!world.dead&&!world.complete&&time>=this.next){
   const spread=this.volley%3===2?[-72,72]:[0];
   for(const offset of spread){const a={t:time,sx:o.x+11,sy:o.y+22,tx:Math.max(20,Math.min(world.level.width-20,p.x+11+p.vx*.18+offset)),ty:p.y+13,r:spread.length>1?38:ATTACK.radius};this.attacks.push(a);this.history.push(a);}
   this.volley++;this.next+=ATTACK.interval;world.events.push({type:'throw',x:o.x+11,y:o.y});
  }
  this.attacks=this.attacks.filter(a=>time-a.t<ATTACK.warning+ATTACK.flight+ATTACK.blast);
  for(const a of this.attacks){const q=attackPose(a,time);if(q.phase==='warning')continue;const radius=q.phase==='blast'?a.r:9,dx=q.x-Math.max(p.x+3,Math.min(q.x,p.x+p.w-3)),dy=q.y-Math.max(p.y+3,Math.min(q.y,p.y+p.h-3));if(dx*dx+dy*dy<radius*radius)world.kill('bomb');}
 }
}
