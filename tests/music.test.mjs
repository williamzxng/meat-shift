import test from 'node:test';
import assert from 'node:assert/strict';
import {Soundtrack,musicTheme} from '../dist/music.js';
import {THEMES,scoreAt} from '../dist/score.js';
function context(){
 const c={currentTime:0,sampleRate:8000,state:'running',destination:{},starts:[],gains:[]};
 const param=()=>({value:0,setValueAtTime(){},linearRampToValueAtTime(){},exponentialRampToValueAtTime(){},cancelScheduledValues(){},setTargetAtTime(value){this.value=value;}});
 const node=()=>({connect(){},disconnect(){},start(t){assert.ok(t>=c.currentTime-.001);c.starts.push(t);},stop(){}});
 c.createGain=()=>{const n={...node(),gain:param()};c.gains.push(n);return n;};c.createOscillator=()=>({...node(),frequency:param(),setPeriodicWave(){}});c.createBufferSource=node;c.createBiquadFilter=()=>({...node(),frequency:param(),Q:param()});c.createBuffer=(n,size)=>({getChannelData:()=>new Float32Array(size)});c.createDelay=()=>({...node(),delayTime:param()});c.createStereoPanner=()=>({...node(),pan:param()});c.createPeriodicWave=()=>({});return c;
}
test('Music schedules once on the audio clock, ducks on pause and mutes when hidden',()=>{
 const c=context(),m=new Soundtrack(c);m.update('playing',false,true);const count=c.starts.length;assert.ok(count>0);m.update('playing',false,true);assert.equal(c.starts.length,count);assert.equal(m.theme,'chase');assert.equal(m.bus.gain.value,.19);
 m.update('playing',false,true,true);assert.equal(m.bus.gain.value,.055);m.update('playing',false,false);assert.equal(m.bus.gain.value,0);assert.equal(c.starts.length,count);
 c.currentTime=100;m.update('playing',false,true,false,true);assert.equal(c.starts.length,count);const step=m.step;m.update('playing',false,true);assert.equal(m.step,step+1);c.currentTime+=.11;m.update('playing',false,true);assert.ok(c.starts.length>count&&c.starts.length-count<12);
 m.update('playing',true,true);assert.equal(m.theme,'boss');assert.equal(musicTheme('ending'),'ending');assert.equal(musicTheme('map',true),'chase');assert.equal(musicTheme('menu',true),'chase');assert.equal(musicTheme('outro',true),'boss');
});
test('Five distinct scores have long phrases, changing harmony, rests and a middle eight',()=>{
 const melodies=new Set();for(const [name,t] of Object.entries(THEMES)){
  assert.ok(32*4*60/t.bpm>45);melodies.add(JSON.stringify(t.melody));assert.equal(t.melody.length,8);
  const sections=[0,128,256,384].map(start=>Array.from({length:128},(_,i)=>scoreAt(name,start+i)));assert.equal(new Set(sections.map(s=>JSON.stringify(s))).size,4);
  for(let step=0;step<512;step++)for(const e of scoreAt(name,step)){assert.ok(e.volume>0&&e.volume<=1);if(e.midi!==undefined){assert.ok(e.midi>=30&&e.midi<=96);assert.ok(e.length>0);}}
  assert.ok(t.melody.every(bar=>bar.length<8));assert.ok(new Set(t.progression).size>=4);
 }assert.equal(melodies.size,5);
});
test('Menu, comic, map, level, finish and replay keep the same music clock and voices',()=>{
 const c=context(),m=new Soundtrack(c);m.update('menu',false,true);const first=[...m.voices],next=m.next,step=m.step;
 for(const mode of ['comic','map','playing','outro','replay','map','menu','playing']){m.update(mode,false,true);assert.equal(m.theme,'chase');assert.equal(m.next,next);assert.equal(m.step,step);assert.ok(first.every(v=>m.voices.has(v)));}
 m.update('playing',false,true,true);m.update('playing',false,true,false);assert.equal(m.step,step);
 m.update('playing',true,true);assert.equal(m.theme,'boss');assert.ok(first.every(v=>!m.voices.has(v)));m.update('outro',true,true);assert.equal(m.theme,'boss');
});

test('The boss score continues through the victory and replay; reunion music starts on The End',()=>{
 const c=context(),m=new Soundtrack(c);m.update('playing',true,true);const voices=[...m.voices],next=m.next,step=m.step;
 for(const mode of ['outro','replay']){m.update(mode,true,true);assert.equal(m.theme,'boss');assert.equal(m.next,next);assert.equal(m.step,step);assert.ok(voices.every(v=>m.voices.has(v)));}
 m.update('ending',true,true);assert.equal(m.theme,'ending');assert.ok(voices.every(v=>!m.voices.has(v)));assert.ok(m.step<=2);
 const endingNext=m.next,endingStep=m.step;m.update('ending',true,true);assert.equal(m.next,endingNext);assert.equal(m.step,endingStep);
});
