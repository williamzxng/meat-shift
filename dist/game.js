import {LEVELS} from './levels.js';
import {World,DT} from './engine.js';
import {Renderer} from './renderer.js';
import {Session} from './session.js';
import {RIVAL} from './rival.js';
import {Soundtrack} from './music.js';
import {readProgress,resetProgress,writeSettings,gradeFor,canEnterLevel,nextLevel,timerText} from './progress.js';
import {clamp,blackout} from './camera.js';
import {drawComic,drawEnding,drawRaceIntro} from './story.js';
import {FrontendArt,MAP_POINTS} from './world-art.js';
const $=id=>document.getElementById(id),canvas=$('game'),renderer=new Renderer(canvas);
const frontend=new FrontendArt(canvas,$('mapArt'));
const pauseMenu=$('pauseMenu'),controlsMenu=$('controlsMenu'),resetMenu=$('resetMenu');
let storage;try{storage=localStorage;}catch{storage={getItem:()=>null,setItem:()=>{}};}
const save=readProgress(storage,LEVELS),keys=new Set(),touch=new Set();
let session=new Session(LEVELS,RIVAL,save);
let preview=new World(LEVELS[0]),selected=nextLevel(save),last=0,acc=0,visualTime=0,shownMode='',audio,music,noiseBuffer,noticeTimer,controlsFromPause=false;
const text=(id,value)=>{if($(id).textContent!==value)$(id).textContent=value;};
function persist(){try{writeSettings(storage,save);}catch{}}
function notice(message){text('notice',message);$('notice').classList.add('visible');clearTimeout(noticeTimer);noticeTimer=setTimeout(()=>$('notice').classList.remove('visible'),1800);}
function clearInput(){keys.clear();touch.clear();document.querySelectorAll('.pressed').forEach(b=>b.classList.remove('pressed'));}
function navigate(action){if(!session.ready)return;if(session.mode==='paused'){session.resume();pauseMenu.close();}clearInput();session.fadeTo(()=>{action();consumeEvents();syncScreen();});}
function unlockAudio(){if(!save.sound&&!save.music)return;try{audio??=new(window.AudioContext||window.webkitAudioContext)();music??=new Soundtrack(audio);if(audio.state==='suspended')audio.resume().catch(()=>{});}catch{}}
function tone(type){
 if(!save.sound||!audio||audio.state!=='running')return;
 const notes={jump:[260,520,.075],walljump:[360,720,.09],death:[150,35,.36],collect:[780,1350,.16],complete:[480,900,.24],land:[85,40,.045],crack:[110,55,.06],spawn:[90,380,.17],go:[500,1000,.16],snatch:[950,180,.5],rescue:[660,1400,.4],throw:[680,260,.18]};if(!notes[type])return;
 const [a,b,t]=notes[type],o=audio.createOscillator(),g=audio.createGain(),now=audio.currentTime;o.type=['death','snatch'].includes(type)?'triangle':'square';o.frequency.setValueAtTime(a,now);o.frequency.exponentialRampToValueAtTime(b,now+t);g.gain.setValueAtTime(type==='death'?.16:.035,now);g.gain.exponentialRampToValueAtTime(.001,now+t);o.connect(g);g.connect(audio.destination);o.start();o.stop(now+t);
 if(type==='death'){if(!noiseBuffer){noiseBuffer=audio.createBuffer(1,Math.floor(audio.sampleRate*.22),audio.sampleRate);const data=noiseBuffer.getChannelData(0);for(let i=0;i<data.length;i++)data[i]=(Math.random()*2-1)*(1-i/data.length);}const n=audio.createBufferSource(),filter=audio.createBiquadFilter(),gain=audio.createGain();n.buffer=noiseBuffer;filter.type='lowpass';filter.frequency.value=650;gain.gain.value=.15;n.connect(filter);filter.connect(gain);gain.connect(audio.destination);n.start();}
}
function soundLabels(){for(const id of ['soundButton','controlsSound']){text(id,save.sound?'SFX on':'SFX off');$(id).setAttribute('aria-pressed',String(save.sound));}for(const id of ['musicButton','controlsMusic']){text(id,save.music?'Music on':'Music off');$(id).setAttribute('aria-pressed',String(save.music));}text('ghostButton',save.ghost?'Ghost on':'Ghost off');$('ghostButton').setAttribute('aria-pressed',String(save.ghost));}
function toggleSound(){save.sound=!save.sound;persist();unlockAudio();soundLabels();}
function toggleMusic(){save.music=!save.music;persist();unlockAudio();soundLabels();}
function syncScreen(){
 const mode=session.mode;if(mode===shownMode)return;shownMode=mode;
 for(const [id,screen] of [['mainMenu','menu'],['worldMap','map'],['comic','comic'],['replayOverlay','replay'],['ending','ending']])$(id).hidden=mode!==screen;
 $('hud').hidden=!['playing','paused'].includes(mode);$('raceHud').hidden=!session.world.level.boss||!['playing','paused'].includes(mode);
 document.body.dataset.play=String(mode==='playing');
 if(mode!=='paused'&&pauseMenu.open)pauseMenu.close();
 if(mode==='replay'){const count=session.world.attempts.length;text('replaySummary',`${count} attempt${count===1?'':'s'}`);canvas.focus({preventScroll:true});}
 if(mode==='comic'||mode==='ending')canvas.focus({preventScroll:true});
}
function consumeEvents(){
 for(const e of session.events.splice(0)){
  if(e.type==='map'){persist();selected=nextLevel(save);showMap();canvas.focus({preventScroll:true});continue;}if(e.type==='level')continue;if(e.type==='transition'){clearInput();continue;}
  renderer.emit(e);tone(e.type);
  if(e.type==='death'){save.levels[session.index].deaths++;persist();$('notice').classList.remove('visible');}
  if(e.type==='complete'){persist();clearInput();$('notice').classList.remove('visible');}
  if(e.type==='go'){persist();clearInput();}if(e.type==='ending')clearInput();
 }
}
function startLevel(index){
 if(!session.start(index))return;unlockAudio();clearInput();if(controlsMenu.open)controlsMenu.close();acc=0;
 renderer.setLevel(LEVELS[index],index,session.world);save.currentLevel=index;persist();consumeEvents();syncScreen();canvas.focus({preventScroll:true});
}
function showHome(){clearInput();session.mode='menu';syncScreen();$('playButton').focus({preventScroll:true});}
function selectLevel(index){
 if(!canEnterLevel(save,index))return;selected=index;frontend.walker.select(index);
 document.querySelectorAll('.map-node').forEach((b,i)=>b.setAttribute('aria-pressed',String(i===index)));
 const l=LEVELS[index],r=save.levels[index];text('selectedNumber',l.boss?'BOSS':'STAGE');text('selectedName',l.name);text('selectedRecord',r.best===null?`INCOMPLETE / A+ ${timerText(l.par)}`:`CLEAR / ${gradeFor(r.best,l.par)} / ${timerText(r.best)}`);text('startLevelButton',l.boss?'Race':'Play');
}
function showMap(){
 clearInput();session.mode='map';if(!canEnterLevel(save,selected))selected=nextLevel(save);
 const coords=MAP_POINTS;
 $('mapNodes').replaceChildren(...LEVELS.map((l,i)=>{const b=document.createElement('button'),r=save.levels[i],clear=r.best!==null;b.className='map-node'+(clear?' cleared':'')+(l.boss?' boss':'');b.style.setProperty('--x',coords[i][0]+'%');b.style.setProperty('--y',coords[i][1]+'%');b.setAttribute('aria-label',`${l.name}${l.boss?', boss':''}, ${clear?'complete':'incomplete'}`);b.innerHTML=`<span class="node-number" aria-hidden="true">${clear?'✓':'·'}</span><span class="node-name">${l.name}</span>${l.boss?'<span class="node-grade">BOSS</span>':''}`;b.addEventListener('click',()=>selectLevel(i));return b;}));
 selectLevel(selected);syncScreen();$('startLevelButton').focus({preventScroll:true});
}
function pause(){if(session.transition)return;session.pause();if(session.mode!=='paused')return;clearInput();syncScreen();soundLabels();text('pauseScene',session.world.level.name);text('pauseTime',timerText(session.world.time));text('pauseDeaths',`${session.world.deaths} retries`);pauseMenu.showModal();$('resumeButton').focus({preventScroll:true});}
function resume(){session.resume();pauseMenu.close();clearInput();acc=0;syncScreen();canvas.focus({preventScroll:true});unlockAudio();}
function controls(){soundLabels();controlsFromPause=pauseMenu.open;if(controlsFromPause)pauseMenu.close();controlsMenu.showModal();$('closeControls').focus();}
function closeControls(){controlsMenu.close();if(controlsFromPause){pauseMenu.showModal();$('pauseControls').focus();}else $('controlsButton').focus();}
function cancelReset(){resetMenu.close();controlsMenu.showModal();$('resetProgress').focus();}
function confirmReset(){
 let fresh;try{fresh=resetProgress(storage,LEVELS,save);}catch{$('resetError').hidden=false;return;}
 Object.assign(save,fresh);resetMenu.close();controlsFromPause=false;clearInput();
 // Replace every transient run state too, preserving the fade that returns home.
 session.resume();session.inputLock=0;session.transition=null;
 session.fadeTo(()=>{
  const transition=session.transition,inputLock=session.inputLock;
  session=Object.assign(new Session(LEVELS,RIVAL,save),{transition,inputLock});
  selected=0;frontend.resetMap();acc=0;
  renderer.setLevel(LEVELS[0],0,session.world);soundLabels();showHome();
 });
}
async function fullscreen(){try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen();}catch{notice('Fullscreen unavailable');}}
function input(){const has=(...codes)=>codes.some(k=>keys.has(k));return {move:(has('KeyD','ArrowRight')||touch.has('right')?1:0)-(has('KeyA','ArrowLeft')||touch.has('left')?1:0),jump:has('Space','KeyZ','KeyW','ArrowUp')||touch.has('jump'),run:has('ShiftLeft','ShiftRight','KeyX')||touch.has('run')};}
$('playButton').addEventListener('click',()=>{unlockAudio();navigate(()=>session.play());});$('comicNext').addEventListener('click',()=>{session.advanceComic();consumeEvents();syncScreen();});$('endingMenu').addEventListener('click',()=>navigate(showHome));
$('controlsButton').addEventListener('click',controls);$('closeControls').addEventListener('click',closeControls);controlsMenu.addEventListener('cancel',e=>{e.preventDefault();closeControls();});
$('resetProgress').addEventListener('click',()=>{controlsMenu.close();$('resetError').hidden=true;resetMenu.showModal();$('cancelReset').focus();});$('cancelReset').addEventListener('click',cancelReset);$('confirmReset').addEventListener('click',confirmReset);resetMenu.addEventListener('cancel',e=>{e.preventDefault();cancelReset();});
$('mapBack').addEventListener('click',()=>navigate(showHome));$('startLevelButton').addEventListener('click',()=>{if(frontend.walker.arrived)navigate(()=>startLevel(selected));});$('resumeButton').addEventListener('click',resume);pauseMenu.addEventListener('cancel',e=>{e.preventDefault();resume();});$('pauseControls').addEventListener('click',controls);$('pauseMap').addEventListener('click',()=>navigate(()=>{selected=session.index;showMap();}));
$('retryButton').addEventListener('click',()=>{if(session.world.complete){navigate(()=>startLevel(session.index));return;}session.retry();syncScreen();clearInput();canvas.focus();});for(const id of ['soundButton','controlsSound'])$(id).addEventListener('click',toggleSound);for(const id of ['musicButton','controlsMusic'])$(id).addEventListener('click',toggleMusic);$('ghostButton').addEventListener('click',()=>{save.ghost=!save.ghost;persist();soundLabels();});$('fullscreenButton').addEventListener('click',fullscreen);for(const id of ['skipReplay','outroSkip'])$(id).addEventListener('click',()=>{session.skip();consumeEvents();});
document.addEventListener('pointerdown',unlockAudio,{passive:true});document.addEventListener('keydown',unlockAudio);
$('touchPause').addEventListener('click',pause);canvas.addEventListener('pointerdown',()=>{canvas.focus();unlockAudio();});
const codes=['KeyA','KeyD','ArrowLeft','ArrowRight','Space','KeyZ','KeyW','ArrowUp','ShiftLeft','ShiftRight','KeyX','KeyR','Escape','KeyM','KeyF'];
function menuArrow(e,root){
 if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.code))return false;
 e.preventDefault();if(e.repeat)return true;
 const buttons=[...root.querySelectorAll('button')].filter(b=>!b.disabled&&b.getClientRects().length),direction=['ArrowLeft','ArrowUp'].includes(e.code)?-1:1;
 const index=buttons.indexOf(document.activeElement),next=index<0?(direction>0?0:buttons.length-1):(index+direction+buttons.length)%buttons.length;
 buttons[next]?.focus();return true;
}
document.addEventListener('keydown',e=>{
 if(e.ctrlKey||e.altKey||e.metaKey)return;
 const dialog=[resetMenu,controlsMenu,pauseMenu].find(d=>d.open);
 if(dialog){
  if(menuArrow(e,dialog))return;
  if(['Space','Enter'].includes(e.code)){e.preventDefault();if(!e.repeat){const button=e.target.closest?.('button');if(button&&dialog.contains(button))button.click();else if(dialog===pauseMenu)resume();}}
  return;
 }
 if(session.transition){if(codes.includes(e.code)||e.code==='Enter')e.preventDefault();return;}
 if(['menu','ending'].includes(session.mode)&&menuArrow(e,$(session.mode==='menu'?'mainMenu':'ending')))return;
 if(['menu','map','ending'].includes(session.mode)&&['Space','Enter'].includes(e.code)){
  e.preventDefault();if(e.repeat||!session.ready)return;
  if(session.mode==='ending'){navigate(showHome);return;}
  const button=e.target.closest?.('button');
  if(session.mode==='map'&&(!button||(button.classList.contains('map-node')&&button.getAttribute('aria-pressed')==='true'))){if(frontend.walker.arrived)navigate(()=>startLevel(selected));}
  else if(button)button.click();else if(session.mode==='menu')$('playButton').click();return;
 }
 if(session.mode==='map'&&['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.code)){e.preventDefault();if(session.ready&&!e.repeat){selectLevel(Math.max(0,Math.min(LEVELS.length-1,selected+(['ArrowLeft','ArrowUp'].includes(e.code)?-1:1))));canvas.focus({preventScroll:true});}return;}
 if(session.mode==='comic'&&['Space','Enter'].includes(e.code)){e.preventDefault();if(!e.repeat){session.advanceComic();consumeEvents();syncScreen();}return;}
 if(session.mode==='ending'&&e.code==='Escape'){e.preventDefault();if(session.clock>1)navigate(showHome);return;}
 if(session.mode==='map'&&e.code==='Escape'){e.preventDefault();navigate(showHome);return;}
 if(!['playing','raceintro','outro','replay'].includes(session.mode))return;
 if(['outro','replay','raceintro'].includes(session.mode)&&['Space','Enter'].includes(e.code)){e.preventDefault();if(!e.repeat){session.skip();consumeEvents();}return;}
 if(!codes.includes(e.code))return;e.preventDefault();unlockAudio();if(e.repeat)return;
 if(e.code==='Escape'){pause();return;}if(e.code==='KeyM'){toggleSound();return;}if(e.code==='KeyF'){fullscreen();return;}
 if(e.code==='KeyR'){session.retry();return;}if(['playing','raceintro'].includes(session.mode))keys.add(e.code);
});
document.addEventListener('keyup',e=>keys.delete(e.code));window.addEventListener('resize',()=>renderer.resize());
function loseFocus(){clearInput();if(['playing','raceintro','outro','replay'].includes(session.mode))pause();}window.addEventListener('blur',loseFocus);document.addEventListener('visibilitychange',()=>{if(document.hidden)loseFocus();});
document.querySelectorAll('[data-control]').forEach(button=>{button.addEventListener('pointerdown',e=>{e.preventDefault();if(!['playing','raceintro'].includes(session.mode))return;unlockAudio();button.setPointerCapture(e.pointerId);touch.add(button.dataset.control);button.classList.add('pressed');});const release=()=>{touch.delete(button.dataset.control);button.classList.remove('pressed');};button.addEventListener('pointerup',release);button.addEventListener('pointercancel',release);button.addEventListener('lostpointercapture',release);});
function updateHUD(){
 const w=session.world,mode=session.mode,visibility=String(1-blackout(w));$('hud').style.opacity=visibility;$('raceHud').style.opacity=visibility;
 $('screenFade').style.opacity=String(session.fade);$('outroSkip').hidden=!(['outro','raceintro'].includes(mode)&&session.clock>=(mode==='outro'?.8:.5));$('outroSkip').disabled=!session.ready;$('skipReplay').disabled=!session.ready;$('startLevelButton').disabled=!session.ready||!frontend.walker.arrived;$('comicNext').disabled=!session.ready;
 if(mode==='comic'){text('comicAction',session.panels>=5?'Start':'Next');text('comicCount',`${session.panels} / 5`);}
 text('timer',timerText(w.time));
 $('raceLost').hidden=!(mode==='playing'&&w.dead>0&&w.deathReason==='race'&&blackout(w)<.5);
 if(w.level.boss&&['playing','raceintro','paused'].includes(mode)){const p=session.rivalPose();$('youDot').style.left=(clamp((w.player.x-w.level.spawn.x)/(w.level.goal.x-w.level.spawn.x),0,1)*100)+'%';$('rivalDot').style.left=(clamp((p.x-w.level.spawn.x)/(w.level.goal.x-w.level.spawn.x),0,1)*100)+'%';}
 if(mode==='replay')text('replayClock',timerText(Math.min(session.replayTime,session.replay.duration)));
}
function frame(now){
 const dt=Math.min(.05,(now-last)/1000||0);last=now;
 if(session.mode!=='paused'){acc+=dt;while(acc>=DT){session.tick(input(),DT);consumeEvents();acc-=DT;}if(['playing','outro','raceintro'].includes(session.mode))renderer.update(dt,session.world,!!session.transition);}else acc=0;
 if(session.mode!=='paused')visualTime+=dt;syncScreen();updateHUD();
 const mode=session.mode==='paused'?session.resumeMode:session.mode;
 music?.update(mode,session.world.level.boss,save.music,session.mode==='paused',document.hidden);
 if(mode==='comic')drawComic(canvas,session.panels,visualTime,session.clock,renderer.reduced);
 else if(mode==='ending')drawEnding(canvas,visualTime,session.clock);
 else if(mode==='raceintro')drawRaceIntro(canvas,visualTime,session.clock);
 else if(mode==='menu')frontend.home(visualTime,renderer.reduced);
 else if(mode==='map')frontend.map(save,selected,visualTime,dt);
 else renderer.draw(session.world,visualTime,{ghost:save.ghost,rival:!['replay','outro'].includes(mode)?session.rivalPose():null,replay:mode==='replay'?{time:session.replayTime}:null,outro:mode==='outro'?session.clock:undefined,result:session.result});
 requestAnimationFrame(frame);
}
renderer.setLevel(LEVELS[0],0,preview);soundLabels();syncScreen();$('playButton').focus();requestAnimationFrame(frame);
