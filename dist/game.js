import {LEVELS} from './levels.js';
import {World,DT} from './engine.js';
import {Renderer} from './renderer.js';
import {Session} from './session.js';
import {RIVAL} from './rival.js';
import {SAVE_KEY,readProgress,gradeFor,canEnterLevel,nextLevel,timerText} from './progress.js';
import {clamp,blackout} from './camera.js';
import {drawComic,drawEnding} from './story.js';
const $=id=>document.getElementById(id),canvas=$('game'),renderer=new Renderer(canvas);
const pauseMenu=$('pauseMenu'),controlsMenu=$('controlsMenu');
let storage;try{storage=localStorage;}catch{storage={getItem:()=>null,setItem:()=>{}};}
const save=readProgress(storage,LEVELS),session=new Session(LEVELS,RIVAL,save),keys=new Set(),touch=new Set();
let preview=new World(LEVELS[0]),selected=nextLevel(save),last=0,acc=0,visualTime=0,shownMode='',audio,noiseBuffer,noticeTimer,controlsFromPause=false;
const text=(id,value)=>{if($(id).textContent!==value)$(id).textContent=value;};
function persist(){try{storage.setItem(SAVE_KEY,JSON.stringify(save));}catch{}}
function notice(message){text('notice',message);$('notice').classList.add('visible');clearTimeout(noticeTimer);noticeTimer=setTimeout(()=>$('notice').classList.remove('visible'),1800);}
function clearInput(){keys.clear();touch.clear();document.querySelectorAll('.pressed').forEach(b=>b.classList.remove('pressed'));}
function unlockAudio(){if(!save.sound)return;try{audio??=new(window.AudioContext||window.webkitAudioContext)();if(audio.state==='suspended')audio.resume().catch(()=>{});}catch{}}
function tone(type){
 if(!save.sound||!audio||audio.state!=='running')return;
 const notes={jump:[260,520,.075],walljump:[360,720,.09],death:[150,35,.36],collect:[780,1350,.16],complete:[480,900,.24],land:[85,40,.045],crack:[110,55,.06],spawn:[90,380,.17],go:[500,1000,.16],snatch:[950,180,.5],rescue:[660,1400,.4]};if(!notes[type])return;
 const [a,b,t]=notes[type],o=audio.createOscillator(),g=audio.createGain(),now=audio.currentTime;o.type=['death','snatch'].includes(type)?'triangle':'square';o.frequency.setValueAtTime(a,now);o.frequency.exponentialRampToValueAtTime(b,now+t);g.gain.setValueAtTime(type==='death'?.16:.035,now);g.gain.exponentialRampToValueAtTime(.001,now+t);o.connect(g);g.connect(audio.destination);o.start();o.stop(now+t);
 if(type==='death'){if(!noiseBuffer){noiseBuffer=audio.createBuffer(1,Math.floor(audio.sampleRate*.22),audio.sampleRate);const data=noiseBuffer.getChannelData(0);for(let i=0;i<data.length;i++)data[i]=(Math.random()*2-1)*(1-i/data.length);}const n=audio.createBufferSource(),filter=audio.createBiquadFilter(),gain=audio.createGain();n.buffer=noiseBuffer;filter.type='lowpass';filter.frequency.value=650;gain.gain.value=.15;n.connect(filter);filter.connect(gain);gain.connect(audio.destination);n.start();}
}
function soundLabels(){text('soundButton',save.sound?'Sound on':'Sound off');$('soundButton').setAttribute('aria-pressed',String(save.sound));text('ghostButton',save.ghost?'Ghost on':'Ghost off');$('ghostButton').setAttribute('aria-pressed',String(save.ghost));}
function toggleSound(){save.sound=!save.sound;persist();unlockAudio();soundLabels();}
function syncScreen(){
 const mode=session.mode;if(mode===shownMode)return;shownMode=mode;
 for(const [id,screen] of [['mainMenu','menu'],['worldMap','map'],['comic','comic'],['replayOverlay','replay'],['ending','ending']])$(id).hidden=mode!==screen;
 $('hud').hidden=!['playing','paused','countdown'].includes(mode);$('raceHud').hidden=!session.world.level.boss||!['playing','countdown','paused'].includes(mode);
 document.body.dataset.play=String(['playing','countdown'].includes(mode));
 if(mode!=='paused'&&pauseMenu.open)pauseMenu.close();
 if(mode==='replay'){text('replaySummary',`${session.world.attempts.length} attempts`);canvas.focus({preventScroll:true});}
 if(mode==='comic'||mode==='ending')canvas.focus({preventScroll:true});
}
function consumeEvents(){
 for(const e of session.events.splice(0)){
  if(e.type==='map'){persist();selected=nextLevel(save);showMap();canvas.focus({preventScroll:true});continue;}if(e.type==='level')continue;
  renderer.emit(e);tone(e.type);
  if(e.type==='death'){save.levels[session.index].deaths++;persist();$('notice').classList.remove('visible');}
  if(e.type==='complete'){persist();clearInput();$('notice').classList.remove('visible');}
  if(e.type==='go'||e.type==='ending')clearInput();
 }
}
function startLevel(index){
 if(!session.start(index))return;unlockAudio();clearInput();if(controlsMenu.open)controlsMenu.close();acc=0;
 renderer.setLevel(LEVELS[index],index,session.world);save.currentLevel=index;persist();consumeEvents();syncScreen();canvas.focus({preventScroll:true});
}
function showHome(){clearInput();session.mode='menu';syncScreen();$('playButton').focus({preventScroll:true});}
function selectLevel(index){
 if(!canEnterLevel(save,index))return;selected=index;preview=new World(LEVELS[index]);renderer.setLevel(LEVELS[index],index,preview);
 document.querySelectorAll('.map-node').forEach((b,i)=>b.setAttribute('aria-pressed',String(i===index)));
 const l=LEVELS[index],r=save.levels[index];text('selectedName',l.name.toUpperCase());text('selectedRecord',r.best===null?`A+ ${timerText(l.par)}`:`${gradeFor(r.best,l.par)} · ${timerText(r.best)}${r.bandage?' · ◈':''}`);text('startLevelButton',l.boss?'Race':'Play');
}
function showMap(){
 clearInput();session.mode='map';if(!canEnterLevel(save,selected))selected=nextLevel(save);
 const coords=[[10,69],[26,37],[42,63],[58,26],[74.5,48.5],[90,19]];
 $('mapNodes').replaceChildren(...LEVELS.map((l,i)=>{const b=document.createElement('button'),r=save.levels[i],locked=!canEnterLevel(save,i);b.className='map-node'+(r.best!==null?' cleared':'')+(l.boss?' boss':'')+(locked?' locked':'');b.disabled=locked;b.style.setProperty('--x',coords[i][0]+'%');b.style.setProperty('--y',coords[i][1]+'%');b.setAttribute('aria-label',`${l.name}${locked?', locked':r.best!==null?', cleared':''}`);b.innerHTML=`<span class="node-number">${locked?'<i class="padlock" aria-hidden="true"></i>':l.boss?'VI':'0'+(i+1)}</span><span class="node-name">${l.name}</span><span class="node-grade">${locked?'LOCKED':r.best!==null?gradeFor(r.best,l.par):'·'}</span>`;b.addEventListener('click',()=>selectLevel(i));return b;}));
 selectLevel(selected);syncScreen();$('startLevelButton').focus({preventScroll:true});
}
function pause(){session.pause();if(session.mode!=='paused')return;clearInput();syncScreen();soundLabels();pauseMenu.showModal();}
function resume(){session.resume();pauseMenu.close();clearInput();acc=0;syncScreen();canvas.focus({preventScroll:true});unlockAudio();}
function controls(){controlsFromPause=pauseMenu.open;if(controlsFromPause)pauseMenu.close();controlsMenu.showModal();}
function closeControls(){controlsMenu.close();if(controlsFromPause)pauseMenu.showModal();}
async function fullscreen(){try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen();}catch{notice('Fullscreen unavailable');}}
function input(){const has=(...codes)=>codes.some(k=>keys.has(k));return {move:(has('KeyD','ArrowRight')||touch.has('right')?1:0)-(has('KeyA','ArrowLeft')||touch.has('left')?1:0),jump:has('Space','KeyZ','KeyW','ArrowUp')||touch.has('jump'),run:has('ShiftLeft','ShiftRight','KeyX')||touch.has('run')};}
$('playButton').addEventListener('click',()=>{unlockAudio();session.play();consumeEvents();syncScreen();});$('comicNext').addEventListener('click',()=>{session.advanceComic();consumeEvents();syncScreen();});$('endingMenu').addEventListener('click',showHome);
$('controlsButton').addEventListener('click',controls);$('closeControls').addEventListener('click',closeControls);controlsMenu.addEventListener('cancel',e=>{e.preventDefault();closeControls();});
$('mapBack').addEventListener('click',showHome);$('startLevelButton').addEventListener('click',()=>startLevel(selected));$('resumeButton').addEventListener('click',resume);pauseMenu.addEventListener('cancel',e=>{e.preventDefault();resume();});$('pauseControls').addEventListener('click',controls);$('pauseMap').addEventListener('click',()=>{selected=session.index;showMap();});
$('retryButton').addEventListener('click',()=>{if(session.world.complete){startLevel(session.index);return;}session.retry();syncScreen();clearInput();canvas.focus();});$('soundButton').addEventListener('click',toggleSound);$('ghostButton').addEventListener('click',()=>{save.ghost=!save.ghost;persist();soundLabels();});$('fullscreenButton').addEventListener('click',fullscreen);$('skipReplay').addEventListener('click',()=>{session.finishReplay();consumeEvents();syncScreen();});
$('touchPause').addEventListener('click',pause);canvas.addEventListener('pointerdown',()=>{canvas.focus();unlockAudio();});
const codes=['KeyA','KeyD','ArrowLeft','ArrowRight','Space','KeyZ','KeyW','ArrowUp','ShiftLeft','ShiftRight','KeyX','KeyR','Escape','KeyM','KeyF'];
document.addEventListener('keydown',e=>{
 if(e.ctrlKey||e.altKey||e.metaKey||controlsMenu.open||pauseMenu.open)return;
 if(session.mode==='comic'&&['Space','Enter'].includes(e.code)){e.preventDefault();if(!e.repeat){session.advanceComic();consumeEvents();syncScreen();}return;}
 if(session.mode==='ending'&&e.code==='Escape'){e.preventDefault();if(session.clock>1)showHome();return;}
 if(session.mode==='map'&&e.code==='Escape'){e.preventDefault();showHome();return;}
 if(!['playing','countdown','outro','replay'].includes(session.mode))return;
 if(session.mode==='replay'&&['Space','Enter'].includes(e.code)){e.preventDefault();if(!e.repeat){session.finishReplay();consumeEvents();syncScreen();}return;}
 if(!codes.includes(e.code))return;e.preventDefault();unlockAudio();if(e.repeat)return;
 if(e.code==='Escape'){pause();return;}if(e.code==='KeyM'){toggleSound();return;}if(e.code==='KeyF'){fullscreen();return;}
 if(e.code==='KeyR'){session.retry();return;}if(['playing','countdown'].includes(session.mode))keys.add(e.code);
});
document.addEventListener('keyup',e=>keys.delete(e.code));window.addEventListener('resize',()=>renderer.resize());
function loseFocus(){clearInput();if(['playing','countdown','outro','replay'].includes(session.mode))pause();}window.addEventListener('blur',loseFocus);document.addEventListener('visibilitychange',()=>{if(document.hidden)loseFocus();});
document.querySelectorAll('[data-control]').forEach(button=>{button.addEventListener('pointerdown',e=>{e.preventDefault();if(!['playing','countdown'].includes(session.mode))return;unlockAudio();button.setPointerCapture(e.pointerId);touch.add(button.dataset.control);button.classList.add('pressed');});const release=()=>{touch.delete(button.dataset.control);button.classList.remove('pressed');};button.addEventListener('pointerup',release);button.addEventListener('pointercancel',release);button.addEventListener('lostpointercapture',release);});
function updateHUD(){
 const w=session.world,mode=session.mode,visibility=String(1-blackout(w));$('hud').style.opacity=visibility;$('raceHud').style.opacity=visibility;$('countdown').style.opacity=visibility;
 text('timer',timerText(w.time));$('countdown').hidden=mode!=='countdown';if(mode==='countdown')text('countdown',String(Math.max(1,3-Math.floor(session.clock))));
 $('raceLost').hidden=!(mode==='playing'&&w.dead>0&&w.deathReason==='race'&&blackout(w)<.5);
 if(w.level.boss&&['playing','countdown','paused'].includes(mode)){const p=session.rivalPose();$('youDot').style.left=(clamp((w.player.x-w.level.spawn.x)/(w.level.goal.x-w.level.spawn.x),0,1)*100)+'%';$('rivalDot').style.left=(clamp((p.x-w.level.spawn.x)/(w.level.goal.x-w.level.spawn.x),0,1)*100)+'%';}
 if(mode==='replay')text('replayClock',timerText(Math.min(session.replayTime,session.replay.duration)));
}
function frame(now){
 const dt=Math.min(.05,(now-last)/1000||0);last=now;
 if(['playing','countdown','outro','replay','comic','ending'].includes(session.mode)){acc+=dt;while(acc>=DT){session.tick(input(),DT);consumeEvents();acc-=DT;}if(['playing','outro','countdown'].includes(session.mode))renderer.update(dt,session.world);}else acc=0;
 if(session.mode!=='paused')visualTime+=dt;syncScreen();updateHUD();
 const mode=session.mode==='paused'?session.resumeMode:session.mode;
 if(mode==='comic')drawComic(canvas,session.panels,visualTime);
 else if(mode==='ending')drawEnding(canvas,visualTime);
 else if(mode==='menu'){const c=canvas.getContext('2d');c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,canvas.width,canvas.height);}
 else renderer.draw(mode==='map'?preview:session.world,visualTime,{ghost:save.ghost,rival:!['map','replay','outro'].includes(mode)?session.rivalPose():null,replay:mode==='replay'?{time:session.replayTime}:null,outro:mode==='outro'?session.clock:undefined,result:session.result});
 requestAnimationFrame(frame);
}
renderer.setLevel(LEVELS[0],0,preview);soundLabels();syncScreen();$('playButton').focus();requestAnimationFrame(frame);
