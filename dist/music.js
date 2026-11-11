// Original four-channel chip score: pulse melody, arpeggio, triangle bass, noise.
// Schedule against the audio clock, so frame rate never changes the tempo.
const tunes={
 city:{bpm:112,roots:[45,41,48,43],lead:[76,0,79,81,0,79,76,74,72,0,74,76,79,0,76,0]},
 chase:{bpm:132,roots:[45,41,48,43],lead:[76,79,81,0,79,76,74,76,72,76,79,0,81,79,76,74]},
 boss:{bpm:144,roots:[45,45,41,40],lead:[69,0,72,76,0,75,72,69,68,0,72,75,0,76,75,72]},
 ending:{bpm:96,roots:[48,45,41,43],lead:[76,0,79,0,84,0,83,79,81,0,79,76,74,0,72,0]}
};
export const musicTheme=(mode,boss=false)=>mode==='ending'?'ending':['playing','replay','outro','raceintro'].includes(mode)?boss?'boss':'chase':'city';
export class ChipMusic{
 constructor(context){
  this.context=context;this.bus=context.createGain();this.bus.gain.value=0;this.bus.connect(context.destination);this.theme='';this.step=0;this.next=0;this.active=false;this.level=0;
  this.noise=context.createBuffer(1,Math.ceil(context.sampleRate*.08),context.sampleRate);
  const data=this.noise.getChannelData(0);let seed=12345;for(let i=0;i<data.length;i++){seed=(seed*16807)%2147483647;data[i]=(seed/1073741824-1)*(1-i/data.length);}
 }
 note(midi,time,duration,type,volume){
  if(!midi)return;const c=this.context,o=c.createOscillator(),g=c.createGain();o.type=type;o.frequency.value=440*2**((midi-69)/12);
  g.gain.setValueAtTime(0,time);g.gain.linearRampToValueAtTime(volume,time+.004);g.gain.setValueAtTime(volume*.7,time+duration*.6);g.gain.exponentialRampToValueAtTime(.0001,time+duration);
  o.connect(g);g.connect(this.bus);o.start(time);o.stop(time+duration+.01);o.onended=()=>{o.disconnect();g.disconnect();};
 }
 drum(time,strong){const c=this.context,n=c.createBufferSource(),g=c.createGain(),filter=c.createBiquadFilter();n.buffer=this.noise;filter.type='highpass';filter.frequency.value=strong?900:5000;g.gain.setValueAtTime(strong?.12:.035,time);g.gain.exponentialRampToValueAtTime(.0001,time+.07);n.connect(filter);filter.connect(g);g.connect(this.bus);n.start(time);n.stop(time+.08);n.onended=()=>{n.disconnect();filter.disconnect();g.disconnect();};if(strong)this.note(33,time,.12,'triangle',.23);}
 update(mode,boss,enabled,paused=false,hidden=false){
  const c=this.context,theme=musicTheme(mode,boss),audible=enabled&&!hidden&&c.state==='running';
  const level=audible?(paused?.05:.17):0;
  if(level!==this.level){this.bus.gain.cancelScheduledValues(c.currentTime);this.bus.gain.setTargetAtTime(level,c.currentTime,.06);this.level=level;}
  if(!audible){this.active=false;return;}
  if(theme!==this.theme){this.theme=theme;this.step=0;this.next=c.currentTime+.04;}
  if(!this.active||this.next<c.currentTime-.15)this.next=c.currentTime+.04;
  this.active=true;const tune=tunes[theme],beat=60/tune.bpm/4;
  while(this.next<c.currentTime+.12){
   const n=this.step%64,root=tune.roots[Math.floor(n/16)],i=n%16,at=this.next;
   if(tune.lead[i])this.note(tune.lead[i]+(Math.floor(n/16)===2?3:0),at,beat*.82,'square',.10);
   if(i%2===0)this.note(root+(i%4===2?12:0),at,beat*1.6,'triangle',.32);
   if(i%2===1)this.note(root+24+[0,7,12,7][Math.floor(i/2)%4],at,beat*.65,'square',.035);
   if(theme!=='ending'&&i%2===0)this.drum(at,i%8===0||i%8===4);
   this.step++;this.next+=beat;
  }
 }
}
