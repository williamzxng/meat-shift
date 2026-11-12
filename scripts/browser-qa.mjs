// Local-only visual harness. Uses the real UI/controller/renderer with ordinary
// recorded controls; it neither teleports nor disables hazards. Remove its two
// generated dist/qa-* files before publishing. It never writes player saves.
import {readFile,writeFile} from 'node:fs/promises';
import {playPlan,BANDAGE_ROUTES,BANDAGE_TIMING} from '../tests/solve.mjs';
import {RIVAL} from '../dist/rival.js';
const data=Array.from({length:6},(_,i)=>({win:playPlan(i,{rival:i===5?RIVAL:null}).inputs,detour:playPlan(i,{rival:i===5?RIVAL:null,waypoints:BANDAGE_ROUTES[i],wait:BANDAGE_TIMING[i]}).inputs,lower:playPlan(i,{rival:i===5?RIVAL:null,route:i===0?'lower':undefined}).inputs}));
let source=await readFile(new URL('../dist/game.js',import.meta.url),'utf8');
source=source.replace(/^let storage;.+$/m,'let storage={getItem:()=>null,setItem:()=>{}};');
source=source.replace(/^function input\(\).+$/m,`let qaWorld=null,qaTick=0;
function input(){
 if(session.world!==qaWorld){qaWorld=session.world;qaTick=0;}
 if(session.mode!=='playing'||session.world.dead||session.world.reveal)return {};
 const attempt=['attack','outro','departed','spawn','ending'].includes(qaHold)?2:session.world.deaths;
 if(attempt<2&&qaTick>=[300,400][attempt]){session.retry();qaTick=0;return {};}
 const paths=qaPlans[session.index],path=attempt===0?paths.lower:attempt===1?paths.detour:paths.win;
 return path[qaTick++]||{};
}`);
source=source.replace('session.tick(input(),DT);consumeEvents();',`if(session.transition||!((qaHold==='spawn'&&session.mode==='playing'&&session.world.time>=.15)||(qaHold==='intro'&&session.mode==='raceintro'&&session.clock>=1)||(qaHold==='outro'&&session.mode==='outro'&&session.clock>=1.4)||(qaHold==='departed'&&session.mode==='outro'&&session.clock>=2.68)||(qaHold==='replay'&&session.mode==='replay'&&session.replayTime>=2.3)||(qaHold==='attack'&&session.mode==='playing'&&session.world.time>=6.8)))session.tick(input(),DT);consumeEvents();`);
source=source.replace("(qaHold==='spawn'&&", "(qaHold==='arrival'&&session.mode==='playing'&&session.world.time>=.08)||(qaHold==='spawn'&&");
source=source.replace("(qaHold==='replay'&&", "(qaHold==='overview'&&session.mode==='replay')||(qaHold==='replay'&&");
source=source.replace('renderer.update(dt,session.world,!!session.transition)',"renderer.update(qaHold==='arrival'&&session.world.time>=.08&&!session.transition?0:dt,session.world,!!session.transition)");
source=`const qaPlans=${JSON.stringify(data)};const qaParams=new URL(location.href).searchParams;let qaHold=qaParams.get('hold');document.addEventListener('keydown',e=>{if(e.code==='KeyC')qaHold=qaHold==='outro'?'replay':'';});\n`+source+`\nconst qaLevel=Number(qaParams.get('level')||0);if(qaHold==='arrival')session.fadeTo(()=>startLevel(qaLevel));else startLevel(qaLevel);
if(qaHold==='overview'){
 if(session.mode==='raceintro')session.beginRace();
 while(session.world.reveal){session.tick({},DT);consumeEvents();}
 for(const controls of qaPlans[qaLevel].win){session.tick(controls,DT);consumeEvents();renderer.update(DT,session.world);}
 if(session.mode!=='outro')throw new Error('Replay QA route did not finish');
 session.beginReplay();session.replayTime=.66;session.inputLock=0;consumeEvents();syncScreen();
}\n`;
await writeFile(new URL('../dist/qa-game.js',import.meta.url),source);
const html=(await readFile(new URL('../dist/index.html',import.meta.url),'utf8')).replace('src="./game.js"','src="./qa-game.js"');
await writeFile(new URL('../dist/qa-preview.html',import.meta.url),html);console.log('Local visual harness ready.');
