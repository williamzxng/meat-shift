// Five original 32-bar arrangements: statement, answer, middle eight, return.
const major=[0,2,4,5,7,9,11],minor=[0,2,3,5,7,8,10];
const phrase=s=>s.split('|').map(bar=>bar.trim().split(' ').filter(Boolean).map(n=>n.split(':').map(Number)));
export const THEMES={
 menu:{bpm:108,tonic:60,scale:major,progression:[0,5,3,4,2,5,3,4],lead:'keys',swing:.09,
  melody:phrase('0:4:3 4:2:2 7:1:1 8:0:5|2:2:2 5:4:2 8:6:3 12:4:2|0:2:4 6:4:2 10:1:4|0:1:2 3:2:2 7:4:2 10:3:2 14:1:2|0:4:3 4:6:2 8:7:4|0:6:2 3:4:2 7:2:3 12:1:2|2:0:3 6:2:2 10:4:3|0:3:3 4:1:2 8:0:6')},
 map:{bpm:118,tonic:62,scale:major,progression:[0,3,1,4,5,3,0,4],lead:'mallet',swing:.04,
  melody:phrase('0:0:2 3:2:2 6:4:3 12:2:2|0:4:2 4:2:2 8:1:3 14:0:1|2:2:2 6:4:2 10:6:4|0:4:3 5:3:2 9:1:4|0:2:2 3:4:2 6:7:3 12:6:2|0:4:3 6:2:2 10:0:4|0:4:2 4:2:2 8:1:2 11:0:3|0:1:3 6:3:2 10:4:5')},
 chase:{bpm:150,tonic:60,scale:minor,progression:[0,5,2,6,0,3,5,4],lead:'lead',swing:0,
  melody:phrase('0:4:2 3:7:2 6:6:2 8:4:3 12:2:2 15:4:1|0:2:3 4:4:2 7:6:2 10:4:2 14:2:2|0:4:2 3:2:2 6:0:2 9:1:2 12:2:3|0:6:3 4:4:2 7:3:3 12:1:3|0:7:3 4:6:2 7:4:2 10:2:2 14:4:2|0:4:3 4:2:2 8:4:2 11:6:3|0:2:2 3:4:2 6:6:2 10:7:3 14:6:2|0:4:3 4:3:2 7:1:2 10:2:2 14:4:2')},
 boss:{bpm:164,tonic:57,scale:minor,progression:[0,0,5,4,3,5,1,4],lead:'brass',swing:0,
  melody:phrase('0:0:2 3:0:1 6:4:3 10:3:2 14:2:2|0:4:3 4:6:2 8:7:3 12:4:2|0:6:2 3:4:2 6:2:2 10:4:3 14:2:2|0:3:2 3:1:2 6:0:2 10:1:3 14:3:2|0:4:3 4:7:2 8:6:2 12:4:3|0:2:2 3:4:2 6:6:3 12:7:2|0:4:3 4:3:2 7:2:2 10:1:2 14:0:2|0:1:2 3:3:2 6:4:3 10:6:2 14:4:2')},
 ending:{bpm:96,tonic:65,scale:major,progression:[0,4,5,3,0,2,3,0],lead:'keys',swing:.03,
  melody:phrase('0:2:5 6:4:3 10:7:5|0:6:4 6:4:3 10:2:5|0:4:5 8:2:6|0:2:4 6:1:3 10:0:5|0:4:5 6:7:3 10:6:5|0:4:4 6:2:3 10:1:4|0:2:5 8:4:6|0:2:4 5:1:3 9:0:7')}
};
const degree=(t,n)=>t.tonic+t.scale[((n%7)+7)%7]+12*Math.floor(n/7);
// Ordinary navigation stays on one uninterrupted score, including the replay.
// The boss and final reunion are the only musical scene changes.
export const musicTheme=(mode,boss=false)=>mode==='ending'||(['outro','replay'].includes(mode)&&boss)?'ending':boss&&['playing','raceintro'].includes(mode)?'boss':'chase';
export function scoreAt(name,step){
 const t=THEMES[name],bar=Math.floor(step/16)%32,i=step%16,section=Math.floor(bar/8),root=t.progression[bar%8],action=name==='chase'||name==='boss',bridge=section===2,events=[];
 const note=(voice,midi,length,volume,pan=0)=>events.push({voice,midi,length,volume,pan});
 const chord=[0,2,4,6].map(n=>degree(t,root+n));
 if(i===0)for(let j=0;j<4;j++)note('pad',chord[j]-12,bridge?15:11,.065,j%2?.35:-.35);
 if(!bridge&&[3,7,11,15].includes(i)&&(action||i===7||i===15))for(let j=0;j<3;j++)note('pluck',chord[j],1.6,action?.08:.065,j%2?.45:-.4);
 const bassSteps=action?[0,3,6,8,10,14]:[0,6,8,14];
 if(bassSteps.includes(i))note('bass',degree(t,root)-24+(i===6?7:i===14?12:0),i===0?2.5:1.5,.34);
 const melodyBar=(bar+(section===1?4:section===3?2:0))%8;
 for(const [at,n,len] of t.melody[melodyBar])if(at===i&&(!bridge||at%2===0))note(bridge?'keys':t.lead,degree(t,root+n)+(section===3&&bar%4===3?12:0),len,bridge?.17:.22,-.12);
 if(section===1||section===3)if([2,6,10,14].includes(i))note('mallet',degree(t,root+[4,2,6,4][(i-2)/4])+12,1.5,.055,.45);
 const drum=voice=>events.push({voice,volume:1});
 if(name==='ending'){if(section!==0&&i===0)drum('kick');if(i===8)drum('brush');}
 else{
  if((bridge?[0,10]:action?[0,6,8,11]:[0,8]).includes(i))drum('kick');
  if((bridge?[12]:[4,12]).includes(i))drum(name==='menu'||name==='map'?'brush':'snare');
  if(i%(bridge?4:2)===0)events.push({voice:'hat',volume:i%4===0?.65:.35});
  if(!bridge&&action&&bar%4===3&&i>=12)events.push({voice:i%2?'tom':'snare',volume:.55+(i-12)*.1});
  if(i===0&&bar%8===0&&section!==2)drum('crash');
 }
 return events;
}
