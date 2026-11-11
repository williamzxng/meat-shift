export const SAVE_KEY='meat-shift-v4';
export function gradeFor(time,par){return time<=par?'A+':time<=par*1.3?'A':time<=par*1.7?'B':time<=par*2.3?'C':'D';}
export function readProgress(storage,levels){
  const empty={levels:levels.map(()=>({best:null,bandage:false,deaths:0})),sound:true,ghost:false,currentLevel:0};
  try{
    const parse=key=>{try{return JSON.parse(storage.getItem(key));}catch{return null;}};
    const current=parse(SAVE_KEY)||parse('meat-shift-v3'),settings=current||parse('meat-shift-v2')||parse('meat-shift-v1');
    if(settings){empty.sound=settings.sound!==false;empty.ghost=settings.ghost===true;}
    if(current){
      empty.levels=levels.map((_,i)=>{const r=current.levels?.[i]||{};return {best:Number.isFinite(r.best)&&r.best>0?r.best:null,bandage:r.bandage===true,deaths:Number.isSafeInteger(r.deaths)&&r.deaths>=0?r.deaths:0};});
      if(Number.isInteger(current.currentLevel))empty.currentLevel=Math.max(0,Math.min(levels.length-1,current.currentLevel));
    }
  }catch{}
  return empty;
}
export function recordClear(save,index,world){
  const r=save.levels[index],previous=r.best;r.best=Math.min(r.best??Infinity,world.time);r.bandage||=world.collected;
  return {newBest:previous===null||world.time<previous,grade:gradeFor(world.time,world.level.par),time:world.time,deaths:world.deaths,bandage:world.collected};
}
