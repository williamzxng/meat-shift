import { LEVELS } from './levels.js';
import { World, DT } from './engine.js';
import { Renderer } from './renderer.js';
const $=id=>document.getElementById(id),canvas=$('game'),renderer=new Renderer(canvas);
const SAVE_KEY='meat-shift-v1';
const blank=()=>({levels:LEVELS.map(()=>({best:null,bandage:false,deaths:0})),sound:false,ghost:false});
let save=blank();
try{const stored=JSON.parse(localStorage.getItem(SAVE_KEY));if(stored&&Array.isArray(stored.levels)){save.sound=stored.sound===true;save.ghost=stored.ghost===true;save.levels=LEVELS.map((_,i)=>{const r=stored.levels[i]||{};return {best:Number.isFinite(r.best)&&r.best>0?r.best:null,bandage:r.bandage===true,deaths:Number.isSafeInteger(r.deaths)&&r.deaths>=0?r.deaths:0};});}}catch{}
let storageFailed=false;
function persist(){try{localStorage.setItem(SAVE_KEY,JSON.stringify(save));}catch{if(!storageFailed){storageFailed=true;toast('Browser storage is unavailable. Progress lasts this visit.');}}}
let index=0,world,mode='ready',previousMode='ready',keys=new Set(),touch=new Set(),visualTime=0,toastTimer=0,last=0,acc=0,audio;
const difficulty=['WARM-UP','GETTING VERTICAL','SHARP OBJECTS','KEEP MOVING','FINAL SHIFT'];
const format=t=>t===null?'— —':t.toFixed(2).padStart(5,'0');
function tone(type){if(!save.sound)return;try{audio??=new(window.AudioContext||window.webkitAudioContext)();if(audio.state==='suspended')audio.resume();const o=audio.createOscillator(),g=audio.createGain();const notes={jump:[290,520,.07],walljump:[380,660,.07],death:[140,45,.17],collect:[760,1250,.16],complete:[540,1080,.25],land:[80,55,.035],crack:[95,65,.04]};const [a,b,t]=notes[type]||[120,80,.07];o.type=type==='death'?'sawtooth':'square';o.frequency.setValueAtTime(a,audio.currentTime);o.frequency.exponentialRampToValueAtTime(b,audio.currentTime+t);g.gain.setValueAtTime(.035,audio.currentTime);g.gain.exponentialRampToValueAtTime(.001,audio.currentTime+t);o.connect(g);g.connect(audio.destination);o.start();o.stop(audio.currentTime+t);}catch{}}
function toast(text){$('toast').textContent=text;$('toast').classList.add('visible');clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('toast').classList.remove('visible'),2400);}
function updateCampaign(){
  $('levelList').replaceChildren(...LEVELS.map((l,i)=>{const b=document.createElement('button');b.className='level-button'+(i===index?' active':'');b.setAttribute('aria-current',i===index?'step':'false');const r=save.levels[i];b.setAttribute('aria-label',`Level ${i+1}: ${l.name}${r.best!==null?', completed':''}`);b.innerHTML=`<span class="level-number">0${i+1}</span><span class="level-copy"><strong>${l.name}</strong><small>${r.best!==null?format(r.best)+'s · BEST':l.lesson.toUpperCase()}</small></span><span class="level-mark">${r.best!==null?(r.best<=l.par?'A+':'✓'):''}</span>`;b.addEventListener('click',()=>loadLevel(i));return b;}));
  const completed=save.levels.filter(l=>l.best!==null).length;$('progressCount').textContent=`${completed} / 5`;$('progressFill').style.width=completed*20+'%';$('bandageCount').textContent=`${save.levels.filter(l=>l.bandage).length} / 5`;
}
function setOverlay(tag,title,text,button,hint){$('overlayTag').textContent=tag;$('overlayTitle').textContent=title;$('overlayText').textContent=text;$('playButton').innerHTML=button+' <span>→</span>';$('overlayHint').textContent=hint;$('overlay').hidden=false;$('resultStats').hidden=true;$('replayButton').hidden=true;}
function loadLevel(i){index=i;world=new World(LEVELS[i]);renderer.setLevel(LEVELS[i],i);keys.clear();touch.clear();mode='ready';$('stageIndex').textContent='0'+(i+1);$('levelTitle').textContent=LEVELS[i].name;$('difficulty').textContent=difficulty[i];$('levelTip').textContent=LEVELS[i].tip;$('best').textContent=format(save.levels[i].best);$('pauseButton').textContent='Ⅱ';$('pauseButton').setAttribute('aria-label','Pause game');updateCampaign();setOverlay('ROOM 0'+(i+1)+' / TARGET '+LEVELS[i].par+'.00s',i===0?'One more try.':LEVELS[i].name,LEVELS[i].subtitle,'Let’s go','or press Space to start');canvas.focus({preventScroll:true});}
function start(){if(mode==='complete'){loadLevel(index===4?0:index+1);}mode='playing';$('overlay').hidden=true;$('pauseButton').textContent='Ⅱ';$('pauseButton').setAttribute('aria-label','Pause game');keys.clear();touch.clear();acc=0;canvas.focus({preventScroll:true});if(save.sound){tone('land');}}
function pause(){if(mode==='playing'){mode='paused';keys.clear();touch.clear();setOverlay('TAKE A BREATHER.','Off the clock.', 'Your run will be right here when you’re ready.','Keep going','or press Escape to resume');$('pauseButton').textContent='▶';$('pauseButton').setAttribute('aria-label','Resume game');}else if(mode==='paused')start();}
function restart(){const before=world.deaths;world.restart();save.levels[index].deaths+=world.deaths-before;persist();mode='playing';$('overlay').hidden=true;keys.clear();touch.clear();acc=0;$('pauseButton').textContent='Ⅱ';$('pauseButton').setAttribute('aria-label','Pause game');canvas.focus({preventScroll:true});}
function finish(){
  mode='complete';const r=save.levels[index],isBest=r.best===null||world.time<r.best;r.best=Math.min(r.best??Infinity,world.time);if(world.collected)r.bandage=true;persist();updateCampaign();$('best').textContent=format(r.best);
  const all=save.levels.every(l=>l.best!==null);const title=index===4&&all?'Shift complete.':'Clean getaway.';const message=index===4?(all?'Five rooms down. There’s always a faster route.':'Final room cleared. There are more rooms to finish.'):'One room down. Take that feeling into the next.';
  setOverlay(world.time<=LEVELS[index].par?'A+ / THAT WAS QUICK.':'ROOM CLEAR / NICE WORK.',title,message,index===4?'Back to the first':'Next room',isBest?'A new personal best. Nicely done.':'or press Space to continue');
  $('resultStats').textContent=`${format(world.time)}s  ·  ${world.collected?'BANDAGE ✓':'BANDAGE —'}  ·  ${save.levels[index].deaths} DEATHS`;$('resultStats').hidden=false;$('replayButton').hidden=false;tone('complete');
}
function input(){const has=(...codes)=>codes.some(k=>keys.has(k));return {move:(has('KeyD','ArrowRight')||touch.has('right')?1:0)-(has('KeyA','ArrowLeft')||touch.has('left')?1:0),jump:has('Space','KeyZ','KeyW','ArrowUp')||touch.has('jump'),run:has('ShiftLeft','ShiftRight','KeyX')||touch.has('run')};}
function events(){for(const e of world.events){if(e.x!==undefined)renderer.emit(e.type,e.x,e.y);if(['jump','walljump','death','collect','land','crack'].includes(e.type))tone(e.type);if(e.type==='death'){save.levels[index].deaths++;persist();}if(e.type==='collect')toast('Bandage found. Finish this run to keep it.');if(e.type==='complete')finish();}world.events=[];}
const codes=['KeyA','KeyD','ArrowLeft','ArrowRight','Space','KeyZ','KeyW','ArrowUp','ShiftLeft','ShiftRight','KeyX','KeyR','Escape'];
document.addEventListener('keydown',e=>{
  if($('helpDialog').open)return;
  if(!codes.includes(e.code)||e.ctrlKey||e.metaKey||e.altKey)return;
  if(e.target.closest('button,a,input,textarea,select')&&e.code!=='Escape')return;
  e.preventDefault();if(e.repeat)return;
  if(e.code==='Escape'){pause();return;}if(e.code==='KeyR'){restart();return;}
  if((mode==='ready'||mode==='complete'||mode==='paused')&&['Space','KeyZ','KeyW','ArrowUp'].includes(e.code)){start();return;}
  keys.add(e.code);
});
document.addEventListener('keyup',e=>keys.delete(e.code));
window.addEventListener('blur',()=>{keys.clear();touch.clear();if(mode==='playing')pause();});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&mode==='playing')pause();});
canvas.addEventListener('pointerdown',()=>{canvas.focus();if(mode==='ready')start();});
$('playButton').addEventListener('click',start);$('replayButton').addEventListener('click',restart);$('restartButton').addEventListener('click',restart);$('pauseButton').addEventListener('click',()=>{pause();canvas.focus({preventScroll:true});});
function soundUI(){$('soundButton').setAttribute('aria-pressed',String(save.sound));$('soundButton').setAttribute('aria-label',save.sound?'Turn sound off':'Turn sound on');$('soundButton').title=save.sound?'Turn sound off':'Turn sound on';$('soundButton').querySelector('span').hidden=save.sound;}
$('soundButton').addEventListener('click',()=>{save.sound=!save.sound;soundUI();persist();if(save.sound)tone('collect');canvas.focus({preventScroll:true});});
function ghostUI(){$('ghostButton').setAttribute('aria-pressed',String(save.ghost));$('ghostState').textContent=save.ghost?'ON':'OFF';}
$('ghostButton').addEventListener('click',()=>{save.ghost=!save.ghost;ghostUI();persist();if(save.ghost&&!world.lastGhost.length)toast('Your ghost appears after the first retry.');canvas.focus({preventScroll:true});});
$('helpButton').addEventListener('click',()=>{previousMode=mode;if(mode==='playing')pause();keys.clear();touch.clear();$('helpDialog').showModal();});
const closeHelp=()=>$('helpDialog').close();$('closeHelp').addEventListener('click',closeHelp);$('helpDone').addEventListener('click',closeHelp);$('helpDialog').addEventListener('close',()=>{if(previousMode==='playing'&&mode==='paused')start();else canvas.focus({preventScroll:true});});
document.querySelectorAll('[data-control]').forEach(button=>{button.addEventListener('pointerdown',e=>{e.preventDefault();button.setPointerCapture(e.pointerId);if(mode!=='playing')start();touch.add(button.dataset.control);button.classList.add('pressed');});const release=()=>{touch.delete(button.dataset.control);button.classList.remove('pressed');};button.addEventListener('pointerup',release);button.addEventListener('pointercancel',release);button.addEventListener('lostpointercapture',release);});
function frame(now){const elapsed=Math.min(.05,(now-last)/1000||0);last=now;if(mode==='playing'){acc+=elapsed;while(acc>=DT&&mode==='playing'){world.step(input());events();acc-=DT;}visualTime+=elapsed;renderer.update(elapsed);}else{acc=0;if(mode==='ready')visualTime+=elapsed;}renderer.draw(world,visualTime,save.ghost);$('timer').textContent=format(world.time);$('deaths').textContent=String(save.levels[index].deaths).padStart(2,'0');$('currentBandage').classList.toggle('collected',world.collected);requestAnimationFrame(frame);}
loadLevel(0);soundUI();ghostUI();requestAnimationFrame(frame);
