export const DT = 1 / 120;
export const PHYSICS = Object.freeze({
  walk:380, run:560, accel:6800, airAccel:4600, friction:4800, airFriction:160,
  gravity:2000, fallGravity:2800, jump:875, jumpCut:320,
  wallJump:920, wallKick:475, wallKickRun:580, wallKickClimb:270, wallLock:.055, wallGrace:.14, wallDetach:.075,
  wallSlide:100, wallSlideStart:48, wallBrake:6800, maxFall:1100,
  coyote:.10, buffer:.12, respawn:.50, reveal:.14, crumble:.72
});
const approach=(v,t,a)=>v<t?Math.min(t,v+a):Math.max(t,v-a);
export const overlap=(a,b)=>a.x<b.x+b.w&&a.x+a.w>b.x&&a.y<b.y+b.h&&a.y+a.h>b.y;
export function sawPosition(s,t){
  const angle=t*Math.PI*2/s.period+s.phase;
  if(s.kind==='orbit')return {x:s.x+Math.cos(angle)*s.range,y:s.y+Math.sin(angle)*s.range};
  if(s.kind==='pendulum'){const swing=Math.sin(angle)*s.swing;return {x:s.x+Math.sin(swing)*s.length,y:s.y+Math.cos(swing)*s.length};}
  const d=Math.sin(angle)*s.range;return {x:s.x+(s.axis==='x'?d:0),y:s.y+(s.axis==='y'?d:0)};
}
export class World {
  constructor(level){this.level=level;this.deaths=0;this.lastGhost=[];this.events=[];this.reset();}
  reset(reveal=0){
    this.player={...this.level.spawn,w:22,h:26,vx:0,vy:0,grounded:false,wall:0,face:this.level.direction||1,lock:0,launch:0,sliding:false};
    this.platforms=this.level.solids.map(r=>({...r,crack:0,gone:false}));
    this.time=0;this.started=false;this.dead=0;this.reveal=reveal;this.complete=false;this.collected=false;
    this.coyote=0;this.buffer=0;this.prevJump=false;this.wallGrace=0;this.lastWall=0;this.wallTime=0;this.detachTime=0;
    this.frames=[];this.frame=0;this.events.push({type:'spawn'});
  }
  kill(reason='hazard'){
    if(this.dead||this.complete||this.reveal)return;
    this.dead=PHYSICS.respawn;this.deaths++;this.events.push({type:'death',reason,x:this.player.x+11,y:this.player.y+13});this.lastGhost=this.frames.slice();
  }
  restart(){if(this.complete){this.reset(PHYSICS.reveal);return;}this.kill('retry');}
  wallContact(contacts){
    const p=this.player;
    for(const r of contacts)if(p.y+p.h>r.y+2&&p.y<r.y+r.h-2){
      if(Math.abs(p.x+p.w-r.x)<1.1)return 1;
      if(Math.abs(p.x-r.x-r.w)<1.1)return -1;
    }
    return 0;
  }
  step(input={},dt=DT){
    if(this.complete)return;
    if(this.dead>0){this.dead-=dt;if(this.dead<=0){this.reset(PHYSICS.reveal);this.prevJump=!!input.jump;}return;}
    if(this.reveal>0){this.reveal=Math.max(0,this.reveal-dt);this.prevJump=!!input.jump;return;}
    const p=this.player,F=PHYSICS,move=Math.max(-1,Math.min(1,input.move||0));
    if(move||input.jump)this.started=true;
    if(this.started)this.time+=dt;
    this.buffer=input.jump&&!this.prevJump?F.buffer:Math.max(0,this.buffer-dt);
    this.coyote=p.grounded?F.coyote:Math.max(0,this.coyote-dt);
    if(!input.jump&&this.prevJump&&p.vy < -F.jumpCut)p.vy=-F.jumpCut;
    this.prevJump=!!input.jump;p.lock=Math.max(0,p.lock-dt);p.launch=Math.max(0,p.launch-dt);
    const contacts=this.platforms.filter(r=>!r.gone);
    let wall=this.wallContact(contacts);
    if(wall&&!p.grounded&&!p.lock){this.lastWall=wall;this.wallGrace=F.wallGrace;this.wallTime+=dt;}
    else{this.wallGrace=Math.max(0,this.wallGrace-dt);if(!wall)this.wallTime=0;}
    this.detachTime=wall&&move===-wall?this.detachTime+dt:0;
    if(this.buffer>0){
      if(this.coyote>0){p.vy=-F.jump;p.grounded=false;this.coyote=0;this.buffer=0;this.events.push({type:'jump',x:p.x+11,y:p.y+26});}
      else if((wall||this.wallGrace>0)&&!p.lock){
        const side=wall||this.lastWall;
        const kick=move===side?F.wallKickClimb:input.run?F.wallKickRun:F.wallKick;
        p.vy=-F.wallJump;p.vx=-side*kick;p.lock=F.wallLock;p.launch=.22;p.face=-side;
        this.buffer=0;this.wallGrace=0;this.wallTime=0;this.detachTime=0;wall=0;
        this.events.push({type:'walljump',x:p.x+11,y:p.y+20});
      }
    }
    const holdingWall=wall&&!p.grounded&&this.detachTime<F.wallDetach;
    if(!p.lock){
      if(holdingWall&&move===-wall)p.vx=0;
      else if(move){
        let speed=input.run?F.run:F.walk;
        if(!p.grounded&&p.launch&&Math.sign(p.vx)===move)speed=Math.max(speed,Math.abs(p.vx));
        p.vx=approach(p.vx,move*speed,(p.grounded?F.accel:F.airAccel)*dt);p.face=move;
      }
      else p.vx=approach(p.vx,0,(p.grounded?F.friction:F.airFriction)*dt);
    }
    let gravity=p.vy>0?F.fallGravity:F.gravity;
    if(p.vy<0&&wall)gravity*=.72;else if(Math.abs(p.vy)<100&&input.jump)gravity*=.8;
    p.vy=Math.min(F.maxFall,p.vy+gravity*dt);
    p.sliding=!!(holdingWall&&p.vy>0&&!p.lock);
    if(p.sliding){const limit=F.wallSlideStart+(F.wallSlide-F.wallSlideStart)*Math.min(1,this.wallTime/.7);if(p.vy>limit)p.vy=approach(p.vy,limit,F.wallBrake*dt);}
    p.x+=p.vx*dt;
    for(const r of contacts)if(overlap(p,r)){if(p.vx>0)p.x=r.x-p.w;else if(p.vx<0)p.x=r.x+r.w;p.vx=0;}
    p.x=Math.max(0,Math.min((this.level.width||960)-p.w,p.x));
    const oldGround=p.grounded,impact=p.vy;p.grounded=false;p.y+=p.vy*dt;
    for(const r of contacts)if(overlap(p,r)){
      if(p.vy>=0){p.y=r.y-p.h;p.grounded=true;if(r.kind==='crumble'&&!r.crack){r.crack=F.crumble;this.events.push({type:'crack',x:r.x+r.w/2,y:r.y});}}
      else p.y=r.y+r.h;
      p.vy=0;
    }
    p.wall=this.wallContact(contacts);
    if(p.grounded&&!oldGround)this.events.push({type:'land',x:p.x+11,y:p.y+26,impact});
    for(const r of this.platforms)if(r.crack&&!r.gone){r.crack-=dt;if(r.crack<=0){r.crack=0;r.gone=true;this.events.push({type:'crumble',x:r.x+r.w/2,y:r.y});}}
    const hit={x:p.x+3,y:p.y+3,w:p.w-6,h:p.h-4};
    if(this.level.spikes.some(s=>overlap(hit,{x:s.x+3,y:s.y+4,w:s.w-6,h:s.h-4})))this.kill();
    for(const s of this.level.saws){const q=sawPosition(s,this.time);const dx=q.x-Math.max(hit.x,Math.min(q.x,hit.x+hit.w));const dy=q.y-Math.max(hit.y,Math.min(q.y,hit.y+hit.h));if(dx*dx+dy*dy<(s.r-3)**2)this.kill();}
    if(p.y>(this.level.height||540)+30)this.kill();
    if(!this.dead&&!this.collected&&overlap(p,this.level.bandage)){this.collected=true;this.events.push({type:'collect',x:p.x+11,y:p.y});}
    if(!this.dead&&overlap(p,this.level.goal)){this.complete=true;this.events.push({type:'complete'});}
    if(this.started&&this.frame++%4===0&&this.frames.length<27000)this.frames.push({x:p.x,y:p.y,face:p.face});
  }
}
