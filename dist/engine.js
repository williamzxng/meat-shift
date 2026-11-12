import {compactAttempts,thinFrames} from './replay.js';
import {BossFight} from './boss.js';
export const DT = 1 / 120;
export const PHYSICS = Object.freeze({
  walk:420, run:650, airWalk:390, airRun:580, accel:6400, airAccel:4300, friction:4200, airFriction:130,
  gravity:2000, fallGravity:2800, jump:805, jumpCut:320,
  wallJump:930, wallKick:560, wallKickRun:680, wallKickClimb:380, wallLock:.035, wallGrace:.12, wallDetach:0,
  wallSlide:220, wallSlideStart:180, wallBrake:5000, maxFall:1100,
  coyote:.10, buffer:.12, respawn:.78, reveal:.14, deathHold:.38, deathFade:.14, crumble:.72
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
  constructor(level){this.level=level;this.deaths=0;this.lastGhost=[];this.attempts=[];this.events=[];this.reset();}
  reset(reveal=0){
    this.player={...this.level.spawn,w:22,h:26,vx:0,vy:0,grounded:false,wall:0,face:this.level.direction||1,lock:0,launch:0,sliding:false,stride:0};
    this.platforms=this.level.solids.map(r=>({...r,crack:0,gone:false}));
    this.time=0;this.sceneTime=0;this.started=true;this.dead=0;this.quickDeath=false;this.reveal=reveal;this.complete=false;this.collected=false;this.boss=this.level.boss?new BossFight():null;
    this.coyote=0;this.buffer=0;this.prevJump=false;this.wallGrace=0;this.lastWall=0;this.wallTime=0;this.detachTime=0;
    this.frames=[];this.frame=0;this.recordEvery=4;this.recordFrame();this.events.push({type:'spawn'});
  }
  recordFrame(){
    const p=this.player,f={t:this.time,x:p.x,y:p.y,face:p.face,stride:p.stride,vx:p.vx,vy:p.vy,grounded:p.grounded,sliding:p.sliding};
    if(this.frames.at(-1)?.t===this.time)this.frames[this.frames.length-1]=f;else this.frames.push(f);
    if(this.frames.length>18000){this.frames=thinFrames(this.frames);this.recordEvery*=2;}
  }
  recordAttempt(success,reason='finish'){
    this.recordFrame();this.attempts.push({frames:this.frames,duration:this.time,success,reason,attacks:this.boss?.history||[]});
    compactAttempts(this.attempts);if(!success)this.lastGhost=this.attempts.at(-1).frames;
  }
  kill(reason='hazard',surface=null){
    if(this.dead||this.complete||this.reveal)return;
    this.dead=PHYSICS.respawn;this.deaths++;this.deathReason=reason;this.recordAttempt(false,reason);this.events.push({type:'death',reason,surface,x:this.player.x+11,y:this.player.y+13});
  }
  requestRespawn(){if(this.dead>0&&!this.quickDeath){this.quickAlpha=Math.max(0,Math.min(1,(PHYSICS.respawn-this.dead-PHYSICS.deathHold)/PHYSICS.deathFade));this.quickDeath=true;this.dead=Math.min(this.dead,.18);this.quickDuration=this.dead;}}
  restart(){if(this.complete){this.reset(PHYSICS.reveal);return;}if(this.dead)this.requestRespawn();else this.kill('retry');}
  advanceScene(dt,runClock=true){if(runClock)this.sceneTime+=dt;for(const r of this.platforms)if(r.crack&&!r.gone){r.crack-=dt;if(r.crack<=0){r.crack=0;r.gone=true;this.events.push({type:'crumble',x:r.x+r.w/2,y:r.y});}}}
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
    if(this.dead>0){if(input.jump&&!this.prevJump)this.requestRespawn();this.prevJump=!!input.jump;this.advanceScene(dt);this.dead-=dt;if(this.dead<=0){this.reset(PHYSICS.reveal);this.prevJump=!!input.jump;}return;}
    if(this.reveal>0){this.reveal=Math.max(0,this.reveal-dt);this.prevJump=!!input.jump;return;}
    const p=this.player,F=PHYSICS,move=Math.max(-1,Math.min(1,input.move||0));
    if(move||input.jump)this.started=true;
    if(this.started)this.time+=dt;this.advanceScene(dt,this.started);
    this.buffer=input.jump&&!this.prevJump?F.buffer:Math.max(0,this.buffer-dt);
    this.coyote=p.grounded?F.coyote:Math.max(0,this.coyote-dt);
    if(!input.jump&&this.prevJump&&p.vy < -F.jumpCut&&p.launch<=0)p.vy=-F.jumpCut;
    this.prevJump=!!input.jump;p.lock=Math.max(0,p.lock-dt);p.launch=Math.max(0,p.launch-dt);
    const contacts=this.platforms.filter(r=>!r.gone);
    let wall=this.wallContact(contacts);
    if(wall&&!p.grounded&&!p.lock){this.lastWall=wall;this.wallGrace=F.wallGrace;this.wallTime+=dt;}
    else{this.wallGrace=Math.max(0,this.wallGrace-dt);if(!wall)this.wallTime=0;}
    this.detachTime=wall&&move===-wall?this.detachTime+dt:0;
    if(this.buffer>0){
      if(this.coyote>0){p.vy=-F.jump;p.vx=Math.max(-F.airRun,Math.min(F.airRun,p.vx));p.grounded=false;this.coyote=0;this.buffer=0;this.events.push({type:'jump',x:p.x+11,y:p.y+26});}
      else if((wall||this.wallGrace>0)&&!p.lock){
        const side=wall||this.lastWall;
        const kick=move===side?F.wallKickClimb:input.run?F.wallKickRun:F.wallKick;
        p.vy=-F.wallJump;p.vx=-side*kick;p.lock=F.wallLock;p.launch=.32;p.face=-side;
        this.buffer=0;this.wallGrace=0;this.wallTime=0;this.detachTime=0;wall=0;
        this.events.push({type:'walljump',x:p.x+11,y:p.y+20});
      }
    }
    const holdingWall=wall&&!p.grounded&&move!==-wall;
    if(wall&&move===-wall&&!p.lock&&Math.sign(p.vx)===wall)p.vx=0;
    if(!p.lock){
      if(move){
        let speed=p.grounded?(input.run?F.run:F.walk):(input.run?F.airRun:F.airWalk);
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
    const previousX=p.x;p.x+=p.vx*dt;
    for(const r of contacts)if(overlap(p,r)){if(p.vx>0)p.x=r.x-p.w;else if(p.vx<0)p.x=r.x+r.w;p.vx=0;}
    p.x=Math.max(0,Math.min((this.level.width||960)-p.w,p.x));
    const oldGround=p.grounded,impact=p.vy;p.grounded=false;p.y+=p.vy*dt;
    for(const r of contacts)if(overlap(p,r)){
      if(p.vy>=0){p.y=r.y-p.h;p.grounded=true;if(r.kind==='crumble'&&!r.crack){r.crack=F.crumble;this.events.push({type:'crack',x:r.x+r.w/2,y:r.y});}}
      else p.y=r.y+r.h;
      p.vy=0;
    }
    p.wall=this.wallContact(contacts);
    if(p.grounded)p.stride+=Math.abs(p.x-previousX);
    if(p.grounded&&!oldGround)this.events.push({type:'land',x:p.x+11,y:p.y+26,impact});
    const hit={x:p.x+3,y:p.y+3,w:p.w-6,h:p.h-4};
    const spike=this.level.spikes.findIndex(s=>overlap(hit,{x:s.x+3,y:s.y+4,w:s.w-6,h:s.h-4}));if(spike>=0)this.kill('spike',{type:'spike',index:spike});
    for(let i=0;i<this.level.saws.length;i++){const s=this.level.saws[i],q=sawPosition(s,this.time);const dx=q.x-Math.max(hit.x,Math.min(q.x,hit.x+hit.w));const dy=q.y-Math.max(hit.y,Math.min(q.y,hit.y+hit.h));if(dx*dx+dy*dy<(s.r-3)**2)this.kill('saw',{type:'saw',index:i});}
    if(p.y>(this.level.height||540)+30)this.kill();
    if(!this.dead)this.boss?.step(this);
    if(!this.dead&&!this.collected&&overlap(p,this.level.bandage)){this.collected=true;this.events.push({type:'collect',x:p.x+11,y:p.y});}
    if(!this.dead&&overlap(p,this.level.goal)){this.complete=true;this.recordAttempt(true);this.events.push({type:'complete'});}
    if(this.started&&!this.dead&&!this.complete&&this.frame++%this.recordEvery===0)this.recordFrame();
  }
}
