import {LEVELS} from './levels.js';
import {World,DT,PHYSICS} from './engine.js';
import {Renderer} from './renderer.js';
import {Session} from './session.js';
import {RIVAL} from './rival.js';
import {SAVE_KEY,readProgress,recordClear,gradeFor} from './progress.js';
import {clamp,blackout} from './camera.js';
const $=id=>document.getElementById(id),canvas=$('game'),renderer=new Renderer(canvas),session=new Session(LEVELS,RIVAL);
const pauseMenu=$('pauseMenu'),controlsMenu=$('controlsMenu');
let storage;try{storage=localStorage;}catch{storage={getItem:()=>null,setItem:()=>{}};}
const save=readProgress(storage,LEVELS),keys=new Set(),touch=new Set();
let preview=new World(LEVELS[0]),selected=save.currentLevel,last=0,acc=0,visualTime=0,shownMode='',result=null,audio,noiseBuffer,noticeTimer,controlsFromPause=false;
const format=t=>t===null?'—':t.toFixed(2)+'s';
const clock=t=>{const n=Math.floor(Math.max(0,t)*100+1e-6);return `${String(Math.floor(n/6000)).padStart(2,'0')}:${String(Math.floor(n/100)%60).padStart(2,'0')}.${String(n%100).padStart(2,'0')}`;};
const text=(id,value)=>{if($(id).textContent!==value)$(id).textContent=value;};
function persist(){try{storage.setItem(SAVE_KEY,JSON.stringify(save));}catch{}}
function notice(message){text('notice',message);$('notice').classList.add('visible');clearTimeout(noticeTimer);noticeTimer=setTimeout(()=>$('notice').classList.remove('visible'),2200);}
function clearInput(){keys.clear();touch.clear();document.querySelectorAll('.pressed').forEach(b=>b.classList.remove('pressed'));}
function unlockAudio(){if(!save.sound)return;try{audio??=new(window.AudioContext||window.webkitAudioContext)();if(audio.state==='suspended')audio.resume().catch(()=>{});}catch{}}
function tone(type){
  if(!save.sound||!audio||audio.state!=='running')return;
  const notes={jump:[260,520,.075],walljump:[360,720,.09],death:[150,35,.42],collect:[780,1350,.16],complete:[480,900,.24],land:[85,40,.045],crack:[110,55,.06],spawn:[90,180,.08],go:[500,1000,.16],snatch:[950,180,.5],rescue:[660,1400,.4],results:[440,880,.45]};
  if(!notes[type])return;
  const [a,b,t]=notes[type],o=audio.createOscillator(),g=audio.createGain(),now=audio.currentTime;o.type=type==='death'||type==='snatch'?'triangle':'square';o.frequency.setValueAtTime(a,now);o.frequency.exponentialRampToValueAtTime(b,now+t);g.gain.setValueAtTime(type==='death'?.2:.035,now);g.gain.exponentialRampToValueAtTime(.001,now+t);o.connect(g);g.connect(audio.destination);o.start();o.stop(now+t);
  if(type==='death'){
    if(!noiseBuffer){noiseBuffer=audio.createBuffer(1,Math.floor(audio.sampleRate*.22),audio.sampleRate);const data=noiseBuffer.getChannelData(0);for(let i=0;i<data.length;i++)data[i]=(Math.random()*2-1)*(1-i/data.length);}
    const n=audio.createBufferSource(),filter=audio.createBiquadFilter(),gain=audio.createGain();n.buffer=noiseBuffer;filter.type='lowpass';filter.frequency.value=650;gain.gain.value=.15;n.connect(filter);filter.connect(gain);gain.connect(audio.destination);n.start();
  }
}
function soundLabels(){for(const id of ['soundButton','menuSound'])text(id,save.sound?'Sound on':'Sound off');$('soundButton').setAttribute('aria-pressed',String(save.sound));text('ghostButton',save.ghost?'Ghost on':'Ghost off');$('ghostButton').setAttribute('aria-pressed',String(save.ghost));}
function toggleSound(){save.sound=!save.sound;persist();unlockAudio();soundLabels();}
function syncScreen(){
  const mode=session.mode;if(mode===shownMode)return;shownMode=mode;
  $('mainMenu').hidden=mode!=='menu';$('worldMap').hidden=mode!=='map';$('replayOverlay').hidden=mode!=='replay';$('results').hidden=mode!=='results';
  $('hud').hidden=!['playing','paused','countdown','outro'].includes(mode);$('raceHud').hidden=!session.world.level.boss||!['playing','countdown','paused'].includes(mode);
  document.body.dataset.play=String(['playing','countdown'].includes(mode));
  if(mode!=='paused'&&pauseMenu.open)pauseMenu.close();
  if(mode==='replay'){text('replaySummary',`${session.world.attempts.length} attempt${session.world.attempts.length===1?'':'s'} · gold trail = successful run · ${session.replay.speed.toFixed(1)}×`);text('pauseReplay',session.replayPaused?'Resume replay':'Pause replay');canvas.focus({preventScroll:true});}
  if(mode==='results')showResult();
}
function consumeEvents(){
  for(const e of session.events.splice(0)){
    if(e.type==='level')continue;
    renderer.emit(e);tone(e.type);
    if(e.type==='death'){save.levels[session.index].deaths++;persist();$('notice').classList.remove('visible');}
    if(e.type==='collect')notice('Bandage found. Bring it home.');
    if(e.type==='complete'){result=recordClear(save,session.index,session.world);persist();clearInput();$('notice').classList.remove('visible');}
    if(e.type==='go')clearInput();
  }
}
function startLevel(index){
  unlockAudio();clearInput();if(controlsMenu.open)controlsMenu.close();session.start(index);result=null;acc=0;
  renderer.setLevel(LEVELS[index],index,session.world);save.currentLevel=index;persist();consumeEvents();syncScreen();canvas.focus({preventScroll:true});
}
function showHome(){
  clearInput();session.mode='menu';preview=new World(LEVELS[0]);renderer.setLevel(LEVELS[0],0,preview);syncScreen();$('playButton').focus({preventScroll:true});
}
function selectLevel(index){
  selected=index;preview=new World(LEVELS[index]);renderer.setLevel(LEVELS[index],index,preview);
  document.querySelectorAll('.map-node').forEach((b,i)=>b.setAttribute('aria-pressed',String(i===index)));
  const l=LEVELS[index],r=save.levels[index];text('selectedTag',l.boss?'06 / FINAL RACE':`0${index+1} / PRECISION COURSE`);text('selectedName',l.name.toUpperCase());text('selectedDescription',l.subtitle);
  text('selectedRecord',`BEST ${format(r.best)}${r.best!==null?' · '+gradeFor(r.best,l.par):''}   /   A+ ${format(l.par)}   /   BANDAGE ${r.bandage?'✓':'—'}`);
  $('startLevelButton').innerHTML=(l.boss?'Race Redline':'Enter level')+' <span>→</span>';
}
function showMap(){
  clearInput();session.mode='map';selected=Math.min(selected,LEVELS.length-1);
  const coords=[[10,69],[26,37],[42,63],[58,26],[74.5,48.5],[90,19]];
  $('mapNodes').replaceChildren(...LEVELS.map((l,i)=>{const b=document.createElement('button'),r=save.levels[i];b.className='map-node'+(r.best!==null?' cleared':'')+(l.boss?' boss':'');b.style.setProperty('--x',coords[i][0]+'%');b.style.setProperty('--y',coords[i][1]+'%');b.setAttribute('aria-label',`Level ${i+1}: ${l.name}${l.boss?', boss race':''}`);b.innerHTML=`<span class="node-number">${l.boss?'VI':'0'+(i+1)}</span><span class="node-name">${l.name}</span><span class="node-grade">${r.best===null?(l.boss?'RIVAL RACE':'UNPLAYED'):gradeFor(r.best,l.par)+' · '+format(r.best)}</span>`;b.addEventListener('click',()=>selectLevel(i));return b;}));
  text('mapProgress',`${save.levels.filter(r=>r.best!==null).length}/6 cleared · ${save.levels.filter(r=>r.bandage).length}/6 bandages${save.levels[5].best!==null?' · REDLINE BEATEN':''}`);
  selectLevel(selected);syncScreen();$('startLevelButton').focus({preventScroll:true});
}
function pause(){
  session.pause();if(session.mode!=='paused')return;clearInput();syncScreen();text('runStats',`${LEVELS[session.index].name} · ${format(session.world.time)} · ${session.world.deaths} deaths`);soundLabels();pauseMenu.showModal();
}
function resume(){session.resume();pauseMenu.close();clearInput();acc=0;syncScreen();canvas.focus({preventScroll:true});unlockAudio();}
function controls(){controlsFromPause=pauseMenu.open;if(controlsFromPause)pauseMenu.close();controlsMenu.showModal();}
function closeControls(){controlsMenu.close();if(controlsFromPause)pauseMenu.showModal();}
function showResult(){
  const w=session.world,l=w.level,r=result||{grade:gradeFor(w.time,l.par),time:w.time,deaths:w.deaths,bandage:w.collected,newBest:false};
  text('resultTag',l.boss?'FINAL RACE / REDLINE DEFEATED':`0${session.index+1} / ${l.name.toUpperCase()}`);text('resultTitle',l.boss?"SHE'S HOME.":'LEVEL CLEAR.');text('resultGrade',r.grade);text('resultTime',format(r.time));text('resultTarget',`A+ target ${format(l.par)}`);text('resultBest',r.newBest?'NEW PERSONAL BEST':'BEST '+format(save.levels[session.index].best));
  $('resultStats').replaceChildren(...[`${w.attempts.length} ATTEMPT${w.attempts.length===1?'':'S'}`,`${w.deaths} DEATH${w.deaths===1?'':'S'}`,r.bandage?'BANDAGE ✓':'BANDAGE —'].map(value=>{const span=document.createElement('span');span.textContent=value;return span;}));
  text('resultMessage',l.boss?`You won. ${format(RIVAL.duration-w.time)} ahead of Redline. The factory is behind you.`:r.grade==='A+'?'A clean time. The next part of the factory is waiting.':`Keep the chain going. A+ is within ${format(l.par)}.`);
  $('nextButton').innerHTML=(l.boss?'Back to world map':'Next level')+' <span>→</span>';$('nextButton').focus({preventScroll:true});
}
function toggleReplay(){session.replayPaused=!session.replayPaused;text('pauseReplay',session.replayPaused?'Resume replay':'Pause replay');}
async function fullscreen(){try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen();}catch{notice('Fullscreen is unavailable in this browser.');}}
function input(){const has=(...codes)=>codes.some(k=>keys.has(k));return {move:(has('KeyD','ArrowRight')||touch.has('right')?1:0)-(has('KeyA','ArrowLeft')||touch.has('left')?1:0),jump:has('Space','KeyZ','KeyW','ArrowUp')||touch.has('jump'),run:has('ShiftLeft','ShiftRight','KeyX')||touch.has('run')};}

$('playButton').addEventListener('click',showMap);$('controlsButton').addEventListener('click',controls);$('closeControls').addEventListener('click',closeControls);controlsMenu.addEventListener('cancel',e=>{e.preventDefault();closeControls();});
$('mapBack').addEventListener('click',showHome);$('startLevelButton').addEventListener('click',()=>startLevel(selected));$('menuSound').addEventListener('click',toggleSound);
$('resumeButton').addEventListener('click',resume);pauseMenu.addEventListener('cancel',e=>{e.preventDefault();resume();});$('pauseControls').addEventListener('click',controls);$('pauseMap').addEventListener('click',()=>{selected=session.index;showMap();});
$('retryButton').addEventListener('click',()=>{if(session.world.complete){startLevel(session.index);return;}session.retry();syncScreen();clearInput();canvas.focus();});$('soundButton').addEventListener('click',toggleSound);$('ghostButton').addEventListener('click',()=>{save.ghost=!save.ghost;persist();soundLabels();});$('fullscreenButton').addEventListener('click',fullscreen);
$('pauseReplay').addEventListener('click',toggleReplay);$('skipReplay').addEventListener('click',()=>session.showResults());$('watchReplay').addEventListener('click',()=>session.beginReplay());$('retryResult').addEventListener('click',()=>startLevel(session.index));$('resultMap').addEventListener('click',()=>{selected=session.index;showMap();});$('nextButton').addEventListener('click',()=>{if(session.world.level.boss){selected=5;showMap();}else startLevel(session.index+1);});
$('touchPause').addEventListener('click',pause);canvas.addEventListener('pointerdown',()=>{canvas.focus();unlockAudio();});
const codes=['KeyA','KeyD','ArrowLeft','ArrowRight','Space','KeyZ','KeyW','ArrowUp','ShiftLeft','ShiftRight','KeyX','KeyR','Escape','KeyM','KeyF'];
document.addEventListener('keydown',e=>{
  if(e.ctrlKey||e.altKey||e.metaKey||controlsMenu.open||pauseMenu.open)return;
  if(session.mode==='replay'&&e.target.closest?.('button')&&e.code!=='Escape')return;
  if(session.mode==='map'&&e.code==='Escape'){e.preventDefault();showHome();return;}
  if(!['playing','countdown','outro','replay'].includes(session.mode))return;
  if(session.mode==='replay'&&e.code==='Enter'){e.preventDefault();session.showResults();return;}
  if(!codes.includes(e.code))return;e.preventDefault();unlockAudio();if(e.repeat)return;
  if(e.code==='Escape'){pause();return;}if(e.code==='KeyM'){toggleSound();return;}if(e.code==='KeyF'){fullscreen();return;}
  if(session.mode==='replay'){if(e.code==='Space')toggleReplay();return;}
  if(e.code==='KeyR'){session.retry();return;}
  if(['playing','countdown'].includes(session.mode))keys.add(e.code);
});
document.addEventListener('keyup',e=>keys.delete(e.code));
window.addEventListener('resize',()=>renderer.resize());window.addEventListener('blur',()=>{clearInput();if(['playing','countdown','outro','replay'].includes(session.mode))pause();});document.addEventListener('visibilitychange',()=>{if(document.hidden){clearInput();if(['playing','countdown','outro','replay'].includes(session.mode))pause();}});
document.querySelectorAll('[data-control]').forEach(button=>{
  button.addEventListener('pointerdown',e=>{e.preventDefault();if(!['playing','countdown'].includes(session.mode))return;unlockAudio();button.setPointerCapture(e.pointerId);touch.add(button.dataset.control);button.classList.add('pressed');});
  const release=()=>{touch.delete(button.dataset.control);button.classList.remove('pressed');};button.addEventListener('pointerup',release);button.addEventListener('pointercancel',release);button.addEventListener('lostpointercapture',release);
});
function updateHUD(){
  const w=session.world,mode=session.mode;const active=['playing','paused','countdown','outro'].includes(mode);
  const visibility=String(1-blackout(w));$('hud').style.opacity=visibility;$('raceHud').style.opacity=visibility;$('countdown').style.opacity=visibility;
  if(active){text('hudLevel',`0${session.index+1} / ${w.level.name.toUpperCase()}`);text('timer',clock(w.time));text('timerState',mode==='paused'?'PAUSED':mode==='countdown'?'READY':mode==='outro'?'FINISHED':w.dead?'RETRYING':w.started?'RUNNING':'READY');text('gradeTarget',`A+ ${format(w.level.par)} · TRY ${w.deaths+1}`);}
  $('countdown').hidden=mode!=='countdown';if(mode==='countdown')text('countdown',String(Math.max(1,3-Math.floor(session.clock))));
  $('raceLost').hidden=!(mode==='playing'&&w.dead>0&&w.deathReason==='race'&&w.dead>.48&&w.dead<1.05);
  if(w.level.boss&&active){text('raceClock',`REDLINE · ${format(Math.max(0,RIVAL.duration-w.time))} LEFT`);const p=session.rivalPose();$('youDot').style.left=(clamp((w.player.x-w.level.spawn.x)/(w.level.goal.x-w.level.spawn.x),0,1)*100)+'%';$('rivalDot').style.left=(clamp((p.x-w.level.spawn.x)/(w.level.goal.x-w.level.spawn.x),0,1)*100)+'%';}
  if(mode==='replay')text('replayClock',`${clock(Math.min(session.replayTime,session.replay.duration))} / ${clock(session.replay.duration)}`);
}
function frame(now){
  const dt=Math.min(.05,(now-last)/1000||0);last=now;
  if(['playing','countdown','outro','replay'].includes(session.mode)){
    acc+=dt;while(acc>=DT){session.tick(input(),DT);consumeEvents();acc-=DT;}
    if(session.mode==='playing'||session.mode==='outro'||session.mode==='countdown')renderer.update(dt,session.world);
  }else acc=0;
  if(session.mode!=='paused'&&!(session.mode==='replay'&&session.replayPaused)&&!(session.world.dead>PHYSICS.respawn-.075))visualTime+=dt;
  syncScreen();updateHUD();
  const menu=['menu','map'].includes(session.mode),mode=session.mode==='paused'?session.resumeMode:session.mode;
  const replay=['replay','results'].includes(mode)?{time:mode==='results'?session.replay.duration:session.replayTime}:null;
  renderer.draw(menu?preview:session.world,visualTime,{menu:session.mode==='menu',ghost:save.ghost,rival:!menu&&!replay&&mode!=='outro'?session.rivalPose():null,replay,outro:mode==='outro'?session.clock:undefined});
  requestAnimationFrame(frame);
}
renderer.setLevel(LEVELS[0],0,preview);soundLabels();syncScreen();$('playButton').focus();requestAnimationFrame(frame);
