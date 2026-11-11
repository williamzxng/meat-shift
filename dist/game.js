import {LEVELS} from './levels.js';
import {World,DT,PHYSICS} from './engine.js';
import {Renderer} from './renderer.js';
import {clamp} from './camera.js';
const $=id=>document.getElementById(id),canvas=$('game'),renderer=new Renderer(canvas),menu=$('pauseMenu');
const SAVE_KEY='meat-shift-v3';
let save={levels:LEVELS.map(()=>({best:null,bandage:false,deaths:0})),sound:true,ghost:false,currentLevel:0};
try{
  const stored=JSON.parse(localStorage.getItem(SAVE_KEY));
  const legacy=JSON.parse(localStorage.getItem('meat-shift-v2'))||JSON.parse(localStorage.getItem('meat-shift-v1'));
  const settings=stored||legacy;
  if(settings){save.sound=settings.sound!==false;save.ghost=settings.ghost===true;}
  if(stored&&Array.isArray(stored.levels)){
    save.levels=LEVELS.map((_,i)=>{const r=stored.levels[i]||{};return {best:Number.isFinite(r.best)&&r.best>0?r.best:null,bandage:r.bandage===true,deaths:Number.isSafeInteger(r.deaths)&&r.deaths>=0?r.deaths:0};});
    if(Number.isInteger(stored.currentLevel))save.currentLevel=clamp(stored.currentLevel,0,4);
  }
}catch{}
let world,index=0,mode='playing',last=0,acc=0,visualTime=0,finishTime=0,audio,noiseBuffer,noticeTimer;
const keys=new Set(),touch=new Set(),format=t=>t===null?'—':t.toFixed(2)+'s';
function persist(){try{localStorage.setItem(SAVE_KEY,JSON.stringify(save));}catch{}}
function notice(text){$('notice').textContent=text;$('notice').classList.add('visible');clearTimeout(noticeTimer);noticeTimer=setTimeout(()=>$('notice').classList.remove('visible'),2300);}
function unlockAudio(){
  if(!save.sound)return;
  try{audio??=new(window.AudioContext||window.webkitAudioContext)();if(audio.state==='suspended')audio.resume().catch(()=>{});}catch{}
}
function tone(type){
  if(!save.sound||!audio||audio.state!=='running')return;
  const notes={jump:[260,520,.075],walljump:[360,720,.09],death:[150,35,.26],collect:[780,1350,.16],complete:[480,1100,.27],land:[85,40,.045],crack:[110,55,.06],spawn:[90,180,.08]};
  const [a,b,t]=notes[type]||notes.land,o=audio.createOscillator(),g=audio.createGain(),now=audio.currentTime;
  o.type=type==='death'?'triangle':'square';o.frequency.setValueAtTime(a,now);o.frequency.exponentialRampToValueAtTime(b,now+t);
  g.gain.setValueAtTime(type==='death'?.25:.035,now);g.gain.exponentialRampToValueAtTime(.001,now+t);o.connect(g);g.connect(audio.destination);o.start();o.stop(now+t);
  if(type==='death'){
    if(!noiseBuffer){noiseBuffer=audio.createBuffer(1,Math.floor(audio.sampleRate*.15),audio.sampleRate);const data=noiseBuffer.getChannelData(0);for(let i=0;i<data.length;i++)data[i]=(Math.random()*2-1)*(1-i/data.length);}
    const n=audio.createBufferSource(),filter=audio.createBiquadFilter(),gain=audio.createGain();n.buffer=noiseBuffer;filter.type='lowpass';filter.frequency.value=750;gain.gain.value=.16;n.connect(filter);filter.connect(gain);gain.connect(audio.destination);n.start();
  }
}
function clearInput(){keys.clear();touch.clear();document.querySelectorAll('.pressed').forEach(b=>b.classList.remove('pressed'));}
function loadLevel(i){
  index=i;world=new World(LEVELS[i]);world.reveal=PHYSICS.reveal;renderer.setLevel(LEVELS[i],i,world);clearInput();acc=0;finishTime=0;mode='playing';
  if(menu.open)menu.close();save.currentLevel=i;persist();canvas.focus({preventScroll:true});
}
function menuContent(complete=false){
  $('menuTag').textContent=complete?'MEAT SHIFT / FINISHED':'MEAT SHIFT';
  $('pauseTitle').textContent=complete?(save.levels.every(r=>r.best!==null)?'Shift complete.':'Route cleared.'):'Take a breath.';
  const r=save.levels[index];$('runStats').textContent=`${LEVELS[index].name} · ${format(world.time)} · ${r.deaths} deaths\nBest ${format(r.best)} · ${save.levels.filter(r=>r.bandage).length}/5 bandages`;
  $('resumeButton').innerHTML=(complete?'Play again':'Keep going')+' <span>→</span>';
  $('levelList').replaceChildren(...LEVELS.map((l,i)=>{
    const b=document.createElement('button'),r=save.levels[i];b.setAttribute('aria-current',i===index?'step':'false');
    b.innerHTML=`<span>0${i+1} ${l.name}</span><small>${r.best!==null?format(r.best)+(r.best<=l.par?' A+':''):'—'}</small>`;
    b.addEventListener('click',()=>loadLevel(i));return b;
  }));
  $('soundButton').textContent=save.sound?'Sound on':'Sound off';$('soundButton').setAttribute('aria-pressed',String(save.sound));
  $('ghostButton').textContent=save.ghost?'Ghost on':'Ghost off';$('ghostButton').setAttribute('aria-pressed',String(save.ghost));
}
function pause(){if(mode==='paused'||mode==='complete'){resume();return;}if(mode!=='playing')return;mode='paused';clearInput();menuContent();menu.showModal();}
function resume(){if(mode==='complete'){loadLevel(0);return;}mode='playing';menu.close();clearInput();acc=0;canvas.focus({preventScroll:true});unlockAudio();}
function finish(){
  const r=save.levels[index];r.best=Math.min(r.best??Infinity,world.time);if(world.collected)r.bandage=true;persist();mode='finishing';finishTime=0;tone('complete');
  notice(`${world.time<=LEVELS[index].par?'A+  ·  ':''}${format(world.time)}${world.collected?'  ·  BANDAGE ✓':''}`);
}
function events(){
  for(const e of world.events){
    renderer.emit(e);
    if(['jump','walljump','death','collect','land','crack','spawn'].includes(e.type))tone(e.type);
    if(e.type==='death'){save.levels[index].deaths++;persist();}
    if(e.type==='collect')notice('Bandage found. Bring it to the exit.');
    if(e.type==='complete')finish();
  }
  world.events=[];
}
function input(){const has=(...codes)=>codes.some(k=>keys.has(k));return {move:(has('KeyD','ArrowRight')||touch.has('right')?1:0)-(has('KeyA','ArrowLeft')||touch.has('left')?1:0),jump:has('Space','KeyZ','KeyW','ArrowUp')||touch.has('jump'),run:has('ShiftLeft','ShiftRight','KeyX')||touch.has('run')};}
function toggleSound(){save.sound=!save.sound;persist();unlockAudio();if(menu.open)menuContent(mode==='complete');else notice(save.sound?'Sound on':'Sound off');}
async function fullscreen(){try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen();}catch{notice('Fullscreen is unavailable in this browser.');}}
const codes=['KeyA','KeyD','ArrowLeft','ArrowRight','Space','KeyZ','KeyW','ArrowUp','ShiftLeft','ShiftRight','KeyX','KeyR','Escape','KeyM','KeyF','KeyH'];
document.addEventListener('keydown',e=>{
  if(e.ctrlKey||e.altKey||e.metaKey)return;
  if(menu.open)return;
  if(!codes.includes(e.code))return;e.preventDefault();unlockAudio();
  if(e.repeat)return;
  if(e.code==='Escape'||e.code==='KeyH'){pause();return;}
  if(e.code==='KeyM'){toggleSound();return;}
  if(e.code==='KeyF'){fullscreen();return;}
  if(e.code==='KeyR'){if(mode==='playing')world.restart();return;}
  keys.add(e.code);
});
document.addEventListener('keyup',e=>keys.delete(e.code));
menu.addEventListener('cancel',e=>{e.preventDefault();resume();});
$('resumeButton').addEventListener('click',resume);$('soundButton').addEventListener('click',toggleSound);
$('ghostButton').addEventListener('click',()=>{save.ghost=!save.ghost;persist();menuContent(mode==='complete');});
$('fullscreenButton').addEventListener('click',fullscreen);$('touchPause').addEventListener('click',pause);
canvas.addEventListener('pointerdown',()=>{canvas.focus();unlockAudio();});
window.addEventListener('resize',()=>renderer.resize());
window.addEventListener('blur',()=>{clearInput();if(mode==='playing'&&world.started&&!world.dead)pause();});
document.addEventListener('visibilitychange',()=>{if(document.hidden){clearInput();if(mode==='playing')pause();}});
document.querySelectorAll('[data-control]').forEach(button=>{
  button.addEventListener('pointerdown',e=>{e.preventDefault();if(mode!=='playing')return;unlockAudio();button.setPointerCapture(e.pointerId);touch.add(button.dataset.control);button.classList.add('pressed');});
  const release=()=>{touch.delete(button.dataset.control);button.classList.remove('pressed');};
  button.addEventListener('pointerup',release);button.addEventListener('pointercancel',release);button.addEventListener('lostpointercapture',release);
});
function frame(now){
  const dt=Math.min(.05,(now-last)/1000||0);last=now;let transition=0;
  if(mode==='playing'){
    acc+=dt;while(acc>=DT&&mode==='playing'){world.step(input());events();acc-=DT;}
    if(!(world.dead>PHYSICS.respawn-.075))visualTime+=dt;
    renderer.update(dt,world);
  }else{acc=0;if(mode==='finishing'){
    finishTime+=dt;renderer.update(dt,world);transition=clamp((finishTime-.4)/.28,0,1);
    if(finishTime>.85){if(index<4)loadLevel(index+1);else{mode='complete';menuContent(true);menu.showModal();transition=0;}}
  }}
  renderer.draw(world,visualTime,save.ghost,transition);requestAnimationFrame(frame);
}
loadLevel(save.currentLevel);requestAnimationFrame(frame);setTimeout(()=>$('hint').classList.add('hidden'),8000);
