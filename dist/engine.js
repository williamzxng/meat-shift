export const DT = 1 / 120;
export const PHYSICS = Object.freeze({ walk:260,run:400,accel:2900,airAccel:2100,friction:3200,gravity:1900,jump:650,wallJump:625,wallKick:320,wallSlide:115,maxFall:930,coyote:0.085,buffer:0.11,respawn:0.23 });
const approach = (v,t,a) => v < t ? Math.min(t,v+a) : Math.max(t,v-a);
export const overlap = (a,b) => a.x < b.x+b.w && a.x+a.w > b.x && a.y < b.y+b.h && a.y+a.h > b.y;
export function sawPosition(s,t) { return {x:s.x+(s.axis==='x'?Math.sin(t*Math.PI*2/s.period+s.phase)*s.range:0),y:s.y+(s.axis==='y'?Math.sin(t*Math.PI*2/s.period+s.phase)*s.range:0)}; }
export class World {
  constructor(level) { this.level=level;this.deaths=0;this.lastGhost=[];this.events=[];this.reset(); }
  reset() {
    this.player={...this.level.spawn,w:22,h:26,vx:0,vy:0,grounded:false,wall:0,face:1,lock:0};
    this.platforms=this.level.solids.map(r=>({...r,crack:0,gone:false}));
    this.time=0;this.started=false;this.dead=0;this.complete=false;this.collected=false;this.coyote=0;this.buffer=0;this.prevJump=false;this.frames=[];this.frame=0;this.events.push({type:'spawn'});
  }
  kill() { if(this.dead||this.complete)return;this.dead=PHYSICS.respawn;this.deaths++;this.events.push({type:'death',x:this.player.x+11,y:this.player.y+13});this.lastGhost=this.frames.slice(); }
  restart() { if(this.started&&!this.complete&&!this.dead)this.deaths++;if(this.frames.length)this.lastGhost=this.frames.slice();this.reset(); }
  step(input={},dt=DT) {
    if(this.complete)return;
    if(this.dead){this.dead-=dt;if(this.dead<=0){this.reset();this.prevJump=!!input.jump;}return;}
    const p=this.player,F=PHYSICS;
    const move=Math.max(-1,Math.min(1,input.move||0));
    if(move||input.jump)this.started=true;
    if(this.started)this.time+=dt;
    this.buffer=input.jump&&!this.prevJump?F.buffer:Math.max(0,this.buffer-dt);
    this.coyote=p.grounded?F.coyote:Math.max(0,this.coyote-dt);
    if(!input.jump&&this.prevJump&&p.vy < -235)p.vy=-235;
    this.prevJump=!!input.jump;
    p.lock=Math.max(0,p.lock-dt);
    const contacts=this.platforms.filter(r=>!r.gone);
    let wall=0;
    for(const r of contacts)if(p.y+p.h>r.y+2&&p.y<r.y+r.h-2){if(Math.abs(p.x+p.w-r.x)<1.1)wall=1;if(Math.abs(p.x-r.x-r.w)<1.1)wall=-1;}
    p.wall=wall;
    if(this.buffer>0){
      if(this.coyote>0){p.vy=-F.jump;p.grounded=false;this.coyote=0;this.buffer=0;this.events.push({type:'jump',x:p.x+11,y:p.y+26});}
      else if(wall){p.vy=-F.wallJump;p.vx=-wall*F.wallKick;p.lock=.105;p.face=-wall;this.buffer=0;this.events.push({type:'walljump',x:p.x+11,y:p.y+20});}
    }
    if(!p.lock){
      if(move){p.vx=approach(p.vx,move*(input.run?F.run:F.walk),(p.grounded?F.accel:F.airAccel)*dt);p.face=move;}
      else p.vx=approach(p.vx,0,(p.grounded?F.friction:500)*dt);
    }
    p.vy=Math.min(F.maxFall,p.vy+F.gravity*dt);
    if(wall&&move===wall&&p.vy>F.wallSlide)p.vy=F.wallSlide;
    p.x+=p.vx*dt;
    for(const r of contacts)if(overlap(p,r)){if(p.vx>0)p.x=r.x-p.w;else if(p.vx<0)p.x=r.x+r.w;p.vx=0;}
    p.x=Math.max(0,Math.min(960-p.w,p.x));
    const oldGround=p.grounded;p.grounded=false;
    p.y+=p.vy*dt;
    for(const r of contacts)if(overlap(p,r)){
      if(p.vy>=0){p.y=r.y-p.h;p.grounded=true;if(r.kind==='crumble'&&!r.crack){r.crack=.6;this.events.push({type:'crack',x:r.x+r.w/2,y:r.y});}}
      else p.y=r.y+r.h;
      p.vy=0;
    }
    if(p.grounded&&!oldGround)this.events.push({type:'land',x:p.x+11,y:p.y+26});
    for(const r of this.platforms)if(r.crack&&!r.gone){r.crack-=dt;if(r.crack<=0){r.crack=0;r.gone=true;this.events.push({type:'crumble',x:r.x+r.w/2,y:r.y});}}
    const hit={x:p.x+3,y:p.y+3,w:p.w-6,h:p.h-4};
    if(this.level.spikes.some(s=>overlap(hit,{x:s.x+3,y:s.y+4,w:s.w-6,h:s.h-4})))this.kill();
    for(const s of this.level.saws){const q=sawPosition(s,this.time);const dx=q.x-Math.max(hit.x,Math.min(q.x,hit.x+hit.w));const dy=q.y-Math.max(hit.y,Math.min(q.y,hit.y+hit.h));if(dx*dx+dy*dy<(s.r-3)**2)this.kill();}
    if(p.y>560)this.kill();
    if(!this.dead&&!this.collected&&overlap(p,this.level.bandage)){this.collected=true;this.events.push({type:'collect',x:p.x+11,y:p.y});}
    if(!this.dead&&overlap(p,this.level.goal)){this.complete=true;this.events.push({type:'complete'});}
    if(this.started&&this.frame++%4===0&&this.frames.length<27000)this.frames.push({x:p.x,y:p.y,face:p.face});
  }
}
