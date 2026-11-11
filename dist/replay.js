// Timestamped tracks remain synchronized even when long recordings are thinned.
export function sampleFrames(frames,time){
  if(!frames.length)return null;
  let lo=0,hi=frames.length-1;
  if(time<=frames[0].t)return {...frames[0]};
  if(time>=frames[hi].t)return {...frames[hi]};
  while(hi-lo>1){const mid=(lo+hi)>>1;if(frames[mid].t<=time)lo=mid;else hi=mid;}
  const a=frames[lo],b=frames[hi],f=(time-a.t)/(b.t-a.t||1);
  return {...a,x:a.x+(b.x-a.x)*f,y:a.y+(b.y-a.y)*f,stride:a.stride+(b.stride-a.stride)*f};
}
export function thinFrames(frames){return frames.filter((_,i)=>i===0||i===frames.length-1||i%2===0);}
export function compactAttempts(attempts,budget=180000){
  while(attempts.reduce((n,a)=>n+a.frames.length,0)>budget){
    let changed=false;for(const a of attempts)if(a.frames.length>2){a.frames=thinFrames(a.frames);changed=true;}
    if(!changed)break;
  }
}
export function replayInfo(attempts){
  const duration=Math.max(.1,...attempts.map(a=>a.duration));
  return {duration,speed:Math.max(1,duration/14),count:attempts.length};
}
