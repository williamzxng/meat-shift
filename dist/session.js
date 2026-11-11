import {World,PHYSICS} from './engine.js';
import {replayInfo,sampleFrames} from './replay.js';
export const OUTRO_DURATION=2.8;
export class Session{
  constructor(levels,rival){this.levels=levels;this.rival=rival;this.mode='menu';this.events=[];this.index=0;this.world=new World(levels[0]);this.clock=0;this.replayTime=0;this.replayPaused=false;}
  start(index){
    this.index=index;this.world=new World(this.levels[index]);this.world.reveal=PHYSICS.reveal;this.world.events=[];
    this.mode=this.world.level.boss?'countdown':'playing';this.clock=0;this.replayTime=0;this.replayPaused=false;this.events=[{type:'level'},{type:'spawn'}];
  }
  pause(){if(['playing','countdown','outro','replay'].includes(this.mode)){this.resumeMode=this.mode;this.mode='paused';}}
  resume(){if(this.mode==='paused')this.mode=this.resumeMode;}
  retry(){if(['playing','countdown','paused'].includes(this.mode)){this.mode='playing';this.world.restart();}}
  beginReplay(){this.mode='replay';this.replayTime=0;this.replayPaused=false;this.replay=replayInfo(this.world.attempts);this.events.push({type:'replay'});}
  showResults(){this.mode='results';this.events.push({type:'results'});}
  rivalPose(time=this.world.time){return this.world.level.boss&&this.rival?sampleFrames(this.rival.frames,time):null;}
  tick(input,dt){
    if(this.mode==='playing'){
      // The opponent uses a verified run in the same course and physics.
      this.world.step(input,dt);
      if(this.world.level.boss&&!this.world.complete&&!this.world.dead&&this.world.time>=this.rival.duration)this.world.kill('race');
      const events=this.world.events.splice(0);this.events.push(...events);
      if(this.world.complete){this.mode='outro';this.clock=0;}
      else if(this.world.level.boss&&events.some(e=>e.type==='spawn')){this.mode='countdown';this.clock=0;}
    }else if(this.mode==='countdown'){
      this.clock+=dt;this.world.reveal=Math.max(0,this.world.reveal-dt);
      if(this.clock>=3){this.mode='playing';this.world.started=true;this.world.prevJump=!!input.jump;this.events.push({type:'go'});}
    }else if(this.mode==='outro'){
      const before=this.clock;this.clock+=dt;
      if(before<1.05&&this.clock>=1.05)this.events.push({type:this.world.level.boss?'rescue':'snatch'});
      if(this.clock>=OUTRO_DURATION)this.beginReplay();
    }else if(this.mode==='replay'&&!this.replayPaused){
      this.replayTime+=dt*this.replay.speed;
      if(this.replayTime>this.replay.duration+.8)this.showResults();
    }
  }
}
