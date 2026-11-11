import {THEMES,scoreAt,musicTheme} from './score.js';
export {musicTheme} from './score.js';
const hz=midi=>440*2**((midi-69)/12);
const instruments={
 keys:{harmonics:[0,1,.38,.18,.07,.03],attack:.008,release:.23,cutoff:2700},
 mallet:{harmonics:[0,1,.12,.32,.03,.09],attack:.004,release:.16,cutoff:4200},
 lead:{harmonics:[0,1,.42,.28,.12,.06,.025],attack:.012,release:.085,cutoff:3300},
 brass:{harmonics:[0,1,.55,.3,.2,.1,.05],attack:.024,release:.09,cutoff:2400},
 pluck:{harmonics:[0,1,.4,.16,.08],attack:.004,release:.09,cutoff:2100},
 bass:{harmonics:[0,1,.3,.12,.05],attack:.006,release:.07,cutoff:850},
 pad:{harmonics:[0,1,.16,.1,.04],attack:.11,release:.35,cutoff:1300}
};
export class Soundtrack{
 constructor(context){
  this.context=context;this.bus=context.createGain();this.bus.gain.value=0;this.bus.connect(context.destination);
  this.delay=context.createDelay(.5);this.delay.delayTime.value=.19;
  const feedback=context.createGain(),wet=context.createGain(),filter=context.createBiquadFilter();feedback.gain.value=.21;wet.gain.value=.17;filter.type='lowpass';filter.frequency.value=2600;
  this.delay.connect(filter);filter.connect(feedback);feedback.connect(this.delay);filter.connect(wet);wet.connect(this.bus);
  this.waves=Object.fromEntries(Object.entries(instruments).map(([k,v])=>[k,context.createPeriodicWave(new Float32Array(v.harmonics.length),new Float32Array(v.harmonics))]));
  this.noise=context.createBuffer(1,context.sampleRate,context.sampleRate);const data=this.noise.getChannelData(0);let seed=12345;for(let i=0;i<data.length;i++){seed=seed*16807%2147483647;data[i]=seed/1073741824-1;}
  this.theme='';this.step=0;this.next=0;this.active=false;this.level=0;this.voices=new Set();
 }
 voice(e,time,beat){
  const c=this.context,v=instruments[e.voice];if(!v){this.drum(e,time);return;}
  const oscillator=c.createOscillator(),filter=c.createBiquadFilter(),gain=c.createGain(),pan=c.createStereoPanner();oscillator.setPeriodicWave(this.waves[e.voice]);oscillator.frequency.value=hz(e.midi);pan.pan.value=e.pan;
  const duration=Math.max(.035,e.length*beat),end=time+duration+v.release;
  filter.type='lowpass';filter.frequency.setValueAtTime(v.cutoff,time);filter.frequency.exponentialRampToValueAtTime(v.cutoff*.46,end);
  gain.gain.setValueAtTime(0,time);gain.gain.linearRampToValueAtTime(e.volume,time+Math.min(v.attack,duration*.3));gain.gain.exponentialRampToValueAtTime(Math.max(.001,e.volume*(e.voice==='pad'?.8:.28)),time+duration);gain.gain.exponentialRampToValueAtTime(.0001,end);
  oscillator.connect(filter);filter.connect(gain);gain.connect(pan);pan.connect(this.bus);if(e.voice!=='bass')pan.connect(this.delay);
  this.track(oscillator,gain,[filter,pan],time,end);
 }
 track(source,gain,extra,time,end){
  const voice={source,gain};this.voices.add(voice);source.start(time);source.stop(end+.01);
  source.onended=()=>{this.voices.delete(voice);source.disconnect();gain.disconnect();extra.forEach(n=>n.disconnect());};
 }
 drum(e,time){
  const c=this.context,gain=c.createGain(),kind=e.voice,volume=e.volume;
  if(kind==='kick'||kind==='tom'){
   const o=c.createOscillator(),length=kind==='kick'?.24:.13;o.type='sine';o.frequency.setValueAtTime(kind==='kick'?145:230,time);o.frequency.exponentialRampToValueAtTime(kind==='kick'?43:85,time+length);gain.gain.setValueAtTime(.5*volume,time);gain.gain.exponentialRampToValueAtTime(.0001,time+length);o.connect(gain);gain.connect(this.bus);this.track(o,gain,[],time,time+length);return;
  }
  const n=c.createBufferSource(),filter=c.createBiquadFilter(),pan=c.createStereoPanner();n.buffer=this.noise;
  const hat=kind==='hat',crash=kind==='crash',brush=kind==='brush',length=crash?.55:hat?.045:brush?.13:.16;
  filter.type=hat||crash?'highpass':'bandpass';filter.frequency.value=hat?7200:crash?4800:brush?1800:2400;filter.Q.value=.65;pan.pan.value=hat?.35:crash?-.4:0;
  gain.gain.setValueAtTime((hat?.09:crash?.13:brush?.16:.28)*volume,time);gain.gain.exponentialRampToValueAtTime(.0001,time+length);n.connect(filter);filter.connect(gain);gain.connect(pan);pan.connect(this.bus);this.track(n,gain,[filter,pan],time,time+length);
 }
 release(){const now=this.context.currentTime;for(const v of this.voices){v.gain.gain.cancelScheduledValues(now);v.gain.gain.setTargetAtTime(.0001,now,.025);v.source.stop(now+.12);}this.voices.clear();}
 update(mode,boss,enabled,paused=false,hidden=false){
  const c=this.context,theme=musicTheme(mode,boss),audible=enabled&&!hidden&&c.state==='running',level=audible?(paused?.055:.19):0;
  if(level!==this.level){this.bus.gain.cancelScheduledValues(c.currentTime);this.bus.gain.setTargetAtTime(level,c.currentTime,.1);this.level=level;}
  if(!audible){if(this.active)this.release();this.active=false;return;}
  if(theme!==this.theme){this.release();this.theme=theme;this.step=0;this.next=c.currentTime+.05;}
  if(!this.active||this.next<c.currentTime-.15)this.next=c.currentTime+.05;
  this.active=true;const t=THEMES[theme],beat=60/t.bpm/4;
  while(this.next<c.currentTime+.12){
   const at=this.next+(this.step%2?t.swing*beat:0);for(const e of scoreAt(theme,this.step))this.voice(e,at,beat);
   this.step=(this.step+1)%512;this.next+=beat;
  }
 }
}
