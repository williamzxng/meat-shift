export const SAVE_KEY='meat-shift-settings';
export const stageCode=index=>`1-${index+1}`;
export const canEnterLevel=(save,index)=>Number.isInteger(index)&&index>=0&&index<save.levels.length;
export const nextLevel=save=>{const index=save.levels.findIndex(r=>r.best===null);return index<0?save.levels.length-1:index;};
export const timerText=time=>Math.max(0,time).toFixed(2);
export function gradeFor(time,par){return time<=par?'A+':time<=par*1.3?'A':time<=par*1.7?'B':time<=par*2.3?'C':'D';}
export function readProgress(storage,levels){
 const fresh={levels:levels.map(()=>({best:null,bandage:false,deaths:0})),sound:true,music:true,ghost:false,currentLevel:0,introSeen:false,raceIntroSeen:false};
 // Only preferences persist. Every page load starts an open, uncompleted map.
 try{let settings;for(const key of [SAVE_KEY,'meat-shift-v5','meat-shift-v4','meat-shift-v3','meat-shift-v2','meat-shift-v1']){try{settings=JSON.parse(storage.getItem(key));}catch{}if(settings)break;}if(settings){fresh.sound=settings.sound!==false;fresh.music=settings.music!==false;fresh.ghost=settings.ghost===true;}}catch{}
 return fresh;
}
export function writeSettings(storage,settings){storage.setItem(SAVE_KEY,JSON.stringify({sound:settings.sound,music:settings.music,ghost:settings.ghost}));}
export function resetProgress(storage,levels,settings){
 const fresh=readProgress({getItem:()=>null},levels);fresh.sound=settings.sound;fresh.music=settings.music!==false;fresh.ghost=settings.ghost;return fresh;
}
export function recordClear(save,index,world){
 const r=save.levels[index],previous=r.best;r.best=Math.min(r.best??Infinity,world.time);r.bandage||=world.collected;
 return {newBest:previous===null||world.time<previous,grade:gradeFor(world.time,world.level.par),time:world.time,deaths:world.deaths,bandage:world.collected};
}
