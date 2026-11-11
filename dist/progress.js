export const SAVE_KEY='meat-shift-v5';
export const canEnterLevel=(save,index)=>Number.isInteger(index)&&index>=0&&index<save.levels.length&&save.levels.slice(0,index).every(r=>r.best!==null);
export const nextLevel=save=>{const index=save.levels.findIndex(r=>r.best===null);return index<0?save.levels.length-1:index;};
export const timerText=time=>Math.max(0,time).toFixed(2);
export function gradeFor(time,par){return time<=par?'A+':time<=par*1.3?'A':time<=par*1.7?'B':time<=par*2.3?'C':'D';}
export function readProgress(storage,levels){
  const empty={levels:levels.map(()=>({best:null,bandage:false,deaths:0})),sound:true,ghost:false,currentLevel:0,introSeen:false,raceIntroSeen:false};
  try{
    const parse=key=>{try{return JSON.parse(storage.getItem(key));}catch{return null;}};
    const latest=parse(SAVE_KEY),current=latest||parse('meat-shift-v4')||parse('meat-shift-v3'),settings=current||parse('meat-shift-v2')||parse('meat-shift-v1');
    if(settings){empty.sound=settings.sound!==false;empty.ghost=settings.ghost===true;}
    if(current){
      empty.levels=levels.map((_,i)=>{const r=current.levels?.[i]||{};return {best:Number.isFinite(r.best)&&r.best>0?r.best:null,bandage:r.bandage===true,deaths:Number.isSafeInteger(r.deaths)&&r.deaths>=0?r.deaths:0};});
      if(Number.isInteger(current.currentLevel))empty.currentLevel=Math.max(0,Math.min(levels.length-1,current.currentLevel));
      empty.introSeen=latest?.introSeen===true;
      empty.raceIntroSeen=latest?.raceIntroSeen===true;
      if(!latest)empty.levels[levels.length-1]={best:null,bandage:false,deaths:empty.levels.at(-1).deaths};
      if(!canEnterLevel(empty,empty.currentLevel))empty.currentLevel=nextLevel(empty);
    }
  }catch{}
  return empty;
}
export function resetProgress(storage,levels,settings){
  const fresh=readProgress({getItem:()=>null},levels);
  fresh.sound=settings.sound;fresh.ghost=settings.ghost;
  // Keep an explicit empty current save so legacy records cannot migrate back in.
  storage.setItem(SAVE_KEY,JSON.stringify(fresh));
  return fresh;
}
export function recordClear(save,index,world){
  const r=save.levels[index],previous=r.best;r.best=Math.min(r.best??Infinity,world.time);r.bandage||=world.collected;
  return {newBest:previous===null||world.time<previous,grade:gradeFor(world.time,world.level.par),time:world.time,deaths:world.deaths,bandage:world.collected};
}
