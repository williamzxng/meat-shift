import {COMIC_STEP} from './comic.js';
import {World,PHYSICS} from './engine.js';
import {replayInfo} from './replay.js';
import {wardenPose} from './boss.js';
import {canEnterLevel,readProgress,recordClear} from './progress.js';
export const OUTRO_DURATION=2.8;
export class Session{
  constructor(levels,rival,progress=readProgress({getItem:()=>null},levels)){this.levels=levels;this.rival=rival;this.progress=progress;this.mode='menu';this.events=[];this.index=0;this.world=new World(levels[0]);this.clock=0;this.replayTime=0;this.inputLock=0;this.transition=null;}
  get ready(){return !this.transition&&this.inputLock<=0;}
  get fade(){const t=this.transition;if(!t)return 0;return t.age<.22?t.age/.22:t.age<.28?1:Math.max(0,1-(t.age-.28)/.28);}
  fadeTo(action){if(this.transition)return false;this.transition={age:0,switched:false,action};this.inputLock=1.15;this.events.push({type:'transition'});return true;}
  skip(){if(!this.ready)return false;if(this.mode==='raceintro')return this.fadeTo(()=>this.beginRace());if(this.mode==='outro'&&this.clock>=.8){return this.fadeTo(()=>this.beginReplay());}if(this.mode==='replay'){return this.fadeTo(()=>this.finishReplay());}return false;}
  play(){if(this.progress.introSeen){this.mode='map';this.events.push({type:'map'});}else{this.mode='comic';this.clock=0;this.panels=1;}}
  advanceComic(){if(this.mode!=='comic'||!this.ready)return;if(this.panels<5){this.panels++;this.clock=(this.panels-1)*COMIC_STEP;this.inputLock=.12;}else{this.fadeTo(()=>{this.progress.introSeen=true;this.mode='map';this.events.push({type:'map'});});}}
  start(index){
    if(!canEnterLevel(this.progress,index))return false;
    this.index=index;this.world=new World(this.levels[index]);this.world.reveal=PHYSICS.reveal;this.world.events=[];
    this.mode=this.world.level.boss&&!this.progress.raceIntroSeen?'raceintro':'playing';this.clock=0;this.replayTime=0;this.result=null;this.inputLock=this.mode==='raceintro'?.5:0;this.events=[{type:'level'},{type:'spawn'}];return true;
  }
  pause(){if(['playing','raceintro','outro','replay'].includes(this.mode)){this.resumeMode=this.mode;this.mode='paused';}}
  resume(){if(this.mode==='paused')this.mode=this.resumeMode;}
  retry(){if(this.mode==='raceintro'||(this.mode==='paused'&&this.resumeMode==='raceintro')){this.beginRace();return;}if(['playing','paused'].includes(this.mode)){this.mode='playing';this.world.restart();}}
  beginRace(){this.progress.raceIntroSeen=true;this.world.reset(PHYSICS.reveal);this.world.events=[];this.mode='playing';this.clock=0;this.events.push({type:'spawn'},{type:'go'});}
  beginReplay(){this.mode='replay';this.inputLock=.5;this.replayTime=0;this.replay=replayInfo(this.world.attempts);this.events.push({type:'replay'});}
  finishReplay(){if(this.mode!=='replay')return;this.mode=this.world.level.boss?'ending':'map';this.clock=0;this.events.push({type:this.mode});}
  rivalPose(time=this.world.sceneTime){return this.world.level.boss&&this.rival?wardenPose(this.rival,time):null;}
  tick(input,dt){
    if(this.mode==='paused')return;
    this.inputLock=Math.max(0,this.inputLock-dt);
    if(this.transition){const t=this.transition;t.age+=dt;if(t.age>=.25&&!t.switched){t.switched=true;t.action();}if(t.age>=.56){this.transition=null;this.inputLock=Math.max(this.inputLock,.35);}return;}
    if(this.mode==='comic'){this.clock+=dt;this.panels=Math.max(this.panels,Math.min(5,1+Math.floor(this.clock/COMIC_STEP)));}
    else if(this.mode==='ending')this.clock+=dt;
    else if(this.mode==='playing'){
      this.world.opponent=this.rivalPose(this.world.time);this.world.step(input,dt);
      if(this.world.level.boss&&!this.world.complete&&!this.world.dead&&this.world.time>=this.rival.duration)this.world.kill('race');
      const events=this.world.events.splice(0);this.events.push(...events);
      if(this.world.complete){this.result=recordClear(this.progress,this.index,this.world);this.mode='outro';this.clock=0;this.inputLock=1;}
    }else if(this.mode==='raceintro'){
      this.clock+=dt;if(this.clock>=3.1)this.fadeTo(()=>this.beginRace());
    }else if(this.mode==='outro'){
      const before=this.clock;this.clock+=dt;this.world.advanceScene(dt);
      if(before<1.05&&this.clock>=1.05)this.events.push({type:this.world.level.boss?'rescue':'snatch'});
      if(this.clock>=OUTRO_DURATION)this.fadeTo(()=>this.beginReplay());
    }else if(this.mode==='replay'){
      this.replayTime+=dt*this.replay.speed;
      if(this.replayTime>this.replay.duration+.6)this.fadeTo(()=>this.finishReplay());
    }
  }
}
