import test from 'node:test';
import assert from 'node:assert/strict';
import {ChipMusic,musicTheme} from '../dist/music.js';
function context(){
 const c={currentTime:0,sampleRate:8000,state:'running',destination:{},starts:[],gains:[]};
 const param=()=>({value:0,setValueAtTime(){},linearRampToValueAtTime(){},exponentialRampToValueAtTime(){},cancelScheduledValues(){},setTargetAtTime(value){this.value=value;}});
 const node=()=>({connect(){},disconnect(){},start(t){assert.ok(t>=c.currentTime-.001);c.starts.push(t);},stop(){}});
 c.createGain=()=>{const n={...node(),gain:param()};c.gains.push(n);return n;};c.createOscillator=()=>({...node(),frequency:param()});c.createBufferSource=node;c.createBiquadFilter=()=>({...node(),frequency:param()});c.createBuffer=(n,size)=>({getChannelData:()=>new Float32Array(size)});return c;
}
test('Music schedules once on the audio clock, ducks on pause and mutes when hidden',()=>{
 const c=context(),m=new ChipMusic(c);m.update('playing',false,true);const count=c.starts.length;assert.ok(count>0);m.update('playing',false,true);assert.equal(c.starts.length,count);assert.equal(m.theme,'chase');assert.equal(m.bus.gain.value,.17);
 m.update('playing',false,true,true);assert.equal(m.bus.gain.value,.05);m.update('playing',false,false);assert.equal(m.bus.gain.value,0);assert.equal(c.starts.length,count);
 c.currentTime=100;m.update('playing',false,true,false,true);assert.equal(c.starts.length,count);m.update('playing',false,true);assert.ok(c.starts.length>count&&c.starts.length-count<12);
 m.update('playing',true,true);assert.equal(m.theme,'boss');assert.equal(musicTheme('ending'),'ending');assert.equal(musicTheme('map',true),'city');
});
