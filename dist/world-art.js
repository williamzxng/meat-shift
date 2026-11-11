import {sprite,villain} from './actors.js';
import {canEnterLevel} from './progress.js';
export const MAP_POINTS=[[13,73],[30,43],[46,65],[59,29],[75,51],[88,19]];
const colors={edge:'#203c32',grass:'#899b5e',top:'#bbc482',earth:'#6e6748',water:'#477d7a'};
const hash=n=>{const x=Math.sin(n*91.17)*4173.31;return x-Math.floor(x);};
function poly(c,points,fill,stroke=null,width=3){c.beginPath();points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.fillStyle=fill;c.fill();if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.stroke();}}
function oval(c,x,y,w,h,color){c.fillStyle=color;c.beginPath();c.ellipse(x,y,w,h,0,0,Math.PI*2);c.fill();}
function cloud(c,x,y,s=1){c.save();c.translate(x,y);c.scale(s,s);c.fillStyle='#d2ddbd';c.fillRect(-34,-5,76,13);c.fillRect(-23,-17,47,15);c.fillRect(-10,-27,25,19);c.fillStyle='#a7c0a6';c.fillRect(-30,8,64,4);c.restore();}
function pine(c,x,y,s=1){c.save();c.translate(x,y);c.scale(s,s);oval(c,0,4,15,5,'#3c594b55');c.fillStyle='#665641';c.fillRect(-3,-6,6,12);poly(c,[[-16,-9],[-10,-18],[-14,-18],[-6,-30],[-9,-30],[0,-47],[9,-30],[6,-30],[14,-18],[10,-18],[16,-9]],'#365b45','#254434',2);poly(c,[[-12,-12],[-6,-22],[-8,-22],[0,-39],[0,-9]],'#5e8151');c.restore();}
function ridge(c,x,y,w,h){poly(c,[[x-w/2,y],[x-w*.32,y-h*.55],[x-w*.1,y-h],[x+w*.18,y-h*.85],[x+w/2,y]],'#577361','#294c42',3);poly(c,[[x-w*.1,y-h],[x+w*.18,y-h*.85],[x+w/2,y],[x+w*.05,y]],'#3b5e50');poly(c,[[x-w*.1,y-h],[x+w*.1,y-h*.91],[x+w*.12,y-h*.7],[x-w*.08,y-h*.8],[x-w*.2,y-h*.72]],'#b8c8a4');}
function factory(c,x,y,s,time,castle=false){
 c.save();c.translate(x,y);c.scale(s,s);oval(c,5,8,61,15,'#253b3555');
 c.fillStyle=castle?'#4a4550':'#606b54';c.fillRect(-45,-66,90,72);c.fillStyle=castle?'#716271':'#81916b';c.fillRect(-41,-63,80,65);
 c.fillStyle='#2d3c36';c.fillRect(-49,-72,98,8);c.fillStyle='#b0b894';c.fillRect(-45,-72,90,3);
 if(castle){for(const side of [-1,1]){c.fillStyle='#4b4353';c.fillRect(side*48-15,-105,30,113);c.fillStyle='#84707b';c.fillRect(side*48-12,-102,21,106);c.fillStyle='#263b35';for(let k=0;k<3;k++)c.fillRect(side*48-16+k*12,-116,8,17);c.fillStyle='#edb36b';c.fillRect(side*48-4,-85,7,15);}c.fillStyle='#e37a59';c.fillRect(-1,-123,2,53);poly(c,[[1,-123],[27,-116],[1,-107]],'#b65e59');}
 else{c.fillStyle='#465344';c.fillRect(18,-110,17,43);c.fillStyle='#a6ad83';c.fillRect(15,-113,23,6);for(let i=0;i<3;i++){const t=(time*.23+i/3)%1;oval(c,25+t*40,-119-t*45,8+t*9,6+t*7,`rgba(182,194,157,${(1-t)*.3})`);}}
 c.fillStyle='#283f35';for(let i=0;i<4;i++)c.fillRect(-33+i*20,-49,12,16);c.fillStyle='#dfc07b';for(let i=0;i<4;i++){c.fillRect(-31+i*20,-47,3,12);c.fillRect(-26+i*20,-47,3,12);}c.fillStyle='#273b32';c.fillRect(-11,-19,23,25);c.fillStyle='#b69b69';c.fillRect(-13,-22,27,4);c.restore();
}
function windmill(c,x,y,time){c.save();c.translate(x,y);poly(c,[[-15,9],[-10,-42],[10,-42],[15,9]],'#b6ac77','#536349',2);c.save();c.translate(0,-37);c.rotate(time*.22);for(let i=0;i<4;i++){c.rotate(Math.PI/2);c.fillStyle='#3c5544';c.fillRect(-3,-38,6,40);c.fillStyle='#e2d5a3';c.fillRect(3,-36,12,24);c.strokeStyle='#79856a';c.strokeRect(3,-36,12,24);}c.restore();oval(c,0,-37,5,5,'#b67d53');c.restore();}
function land(c){
 const outline=[[38,340],[75,245],[178,219],[188,137],[324,95],[419,150],[484,103],[589,56],[680,81],[720,32],[909,24],[971,121],[955,238],[983,338],[913,419],[782,434],[674,402],[600,463],[454,444],[352,474],[203,445],[106,455]];
 poly(c,outline.map(([x,y])=>[x,y+21]),'#244b48','#173b39',5);poly(c,outline.map(([x,y])=>[x,y+10]),'#6e7552','#335747',4);poly(c,outline,colors.grass,'#bac389',5);
 c.save();c.beginPath();outline.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.clip();
 for(let i=0;i<190;i++){const x=hash(i)*1000,y=hash(i+500)*500;c.fillStyle=i%3?'#a1ad6f66':'#556f4e44';c.fillRect(x,y,3,2);if(i%4===0)c.fillRect(x+3,y-3,2,5);}
 c.strokeStyle='#527663';c.lineWidth=40;c.lineJoin='round';c.beginPath();c.moveTo(415,50);c.bezierCurveTo(360,200,640,235,585,340);c.bezierCurveTo(558,408,650,439,660,490);c.stroke();c.strokeStyle='#659391';c.lineWidth=26;c.stroke();c.restore();
}
export class FrontendArt{
 constructor(canvas,mapCanvas){this.canvas=canvas;this.mapCanvas=mapCanvas;this.marker={x:MAP_POINTS[0][0],y:MAP_POINTS[0][1]};}
 map(save,selected,time,dt){
  const canvas=this.mapCanvas,c=canvas.getContext('2d'),box=canvas.getBoundingClientRect(),ratio=Math.min(devicePixelRatio||1,2),pw=Math.round(box.width*ratio),ph=Math.round(box.height*ratio);
  if(canvas.width!==pw||canvas.height!==ph){canvas.width=pw;canvas.height=ph;}
  c.setTransform(pw/1000,0,0,ph/500,0,0);c.imageSmoothingEnabled=false;c.clearRect(0,0,1000,500);
  c.fillStyle='#356564';c.fillRect(0,0,1000,500);
  for(let i=0;i<70;i++){c.fillStyle=i%3?'#71a7a024':'#c0d9ae22';c.fillRect((hash(i)*1100+time*(i%2?3:-3)+1100)%1100-50,hash(i+80)*500,12+hash(i+11)*25,2);}
  land(c);ridge(c,231,150,130,112);ridge(c,330,135,150,110);ridge(c,700,107,110,81);
  for(let i=0;i<28;i++){const x=85+hash(i+9)*300,y=210+hash(i+109)*220;if(Math.hypot(x-130,y-365)>40&&Math.hypot(x-300,y-215)>50)pine(c,x,y,.5+hash(i)*.45);}
  for(let i=0;i<13;i++)pine(c,650+hash(i+50)*250,270+hash(i+72)*110,.55+hash(i+27)*.4);
  // Small bridges make the route part of the island instead of a floating graph.
  for(const [x,y] of [[478,265],[581,245]]){c.save();c.translate(x,y);c.rotate(.4);c.fillStyle='#615b41';c.fillRect(-36,-12,72,30);for(let j=-32;j<33;j+=9){c.fillStyle='#c1ad78';c.fillRect(j,-12,7,27);}c.strokeStyle='#4c5941';c.lineWidth=4;c.strokeRect(-36,-14,72,31);c.restore();}
  const points=MAP_POINTS.map(([x,y])=>[x*10,y*5]);
  for(let i=1;i<points.length;i++){const a=points[i-1],b=points[i],open=canEnterLevel(save,i);c.lineCap='round';c.lineJoin='round';c.strokeStyle='#4b6245';c.lineWidth=13;c.setLineDash([]);c.beginPath();c.moveTo(...a);c.bezierCurveTo(a[0]+40,a[1],b[0]-45,b[1],...b);c.stroke();c.strokeStyle=open?'#e0cc91':'#74815a';c.lineWidth=7;c.setLineDash(open?[]:[2,11]);c.stroke();c.setLineDash([]);}
  factory(c,485,290,.5,time);windmill(c,584,113,time);factory(c,748,225,.65,time);factory(c,878,83,.58,time,true);
  // Mine entrance and the two climbing towers.
  oval(c,303,201,31,22,'#4d614a');oval(c,303,206,17,16,'#243f35');c.fillStyle='#c4b17c';c.fillRect(284,181,37,5);c.fillRect(284,181,5,35);c.fillRect(316,181,5,35);
  for(const x of [435,464]){c.fillStyle='#59674b';c.fillRect(x,263,15,51);c.fillStyle='#c5c48d';c.fillRect(x,261,15,4);for(let y=273;y<310;y+=12){c.fillStyle='#e0bf78';c.fillRect(x+5,y,5,5);}}
  cloud(c,(time*2+62)%1110-45,60,.8);cloud(c,(time*3+575)%1130-45,45,.65);cloud(c,(time*2+920)%1100-45,390,.6);
  const target=MAP_POINTS[selected],blend=1-Math.exp(-9*dt);this.marker.x+=(target[0]-this.marker.x)*blend;this.marker.y+=(target[1]-this.marker.y)*blend;
  c.save();c.translate(this.marker.x*10,this.marker.y*5-17);c.scale(.85,.85);sprite(c,-11,-26,1,false,0,{grounded:true,vx:Math.abs(target[0]-this.marker.x)>.2?300:0,stride:time*190},time);c.restore();
 }
 home(time,reduced=false){
  const canvas=this.canvas,c=canvas.getContext('2d'),w=innerWidth,h=innerHeight,r=canvas.width/w,t=reduced?0:time;
  c.setTransform(r,0,0,r,0,0);c.imageSmoothingEnabled=false;
  const sky=c.createLinearGradient(0,0,w,h);sky.addColorStop(0,'#102b2b');sky.addColorStop(.65,'#486c60');sky.addColorStop(1,'#85977c');c.fillStyle=sky;c.fillRect(0,0,w,h);
  const unit=Math.min(w/1280,h/720),ox=w*.69,oy=h*.68;
  c.save();c.translate(ox,oy);c.scale(unit,unit);
  // One light source, behind every silhouette; the crescent has no masking disc.
  const glow=c.createRadialGradient(150,-320,15,150,-320,180);glow.addColorStop(0,'#edda9c26');glow.addColorStop(1,'#edda9c00');c.fillStyle=glow;c.fillRect(-40,-510,380,380);
  c.fillStyle='#e7d6a0';c.beginPath();c.moveTo(179,-380);c.bezierCurveTo(99,-400,61,-302,121,-267);c.bezierCurveTo(152,-246,188,-260,205,-283);c.bezierCurveTo(116,-252,107,-353,179,-380);c.fill();
  // Distant stacks share a horizon. Small warm windows establish their scale.
  for(let layer=0;layer<2;layer++){
   for(let i=-11;i<12;i++){
    const x=i*111-layer*43,base=190+layer*60,height=150+hash(i+40+layer*31)*220,top=base-height;
    c.fillStyle=layer?'#2c4c43':'#45675a';c.fillRect(x,top,92,height+380);
    if(i%3===0){c.fillRect(x+60,top-72,18,73);c.fillStyle=layer?'#3d6050':'#587b67';c.fillRect(x+57,top-75,24,5);
     for(let k=0;k<5;k++){const p=(t*.07+k/5)%1;oval(c,x+69+p*65,top-84-p*105,11+p*25,7+p*13,`rgba(160,185,157,${(1-p)*.12})`);}}
    if(layer)for(let row=0;row<4;row++)for(let col=0;col<5;col++){c.fillStyle=hash(i*11+row*5+col)>.7?'#bdb07955':'#68917119';c.fillRect(x+12+col*14,top+18+row*24,5,9);}
   }
   const fog=c.createLinearGradient(0,-70,0,280);fog.addColorStop(0,'#7e9b8000');fog.addColorStop(1,layer?'#57776855':'#819d7c70');c.fillStyle=fog;c.fillRect(-1600,-70,3200,500);
  }
  // Rear gantry and pipes sit behind the roof and its inhabitants.
  c.fillStyle='#233f36';c.fillRect(320,-205,15,290);c.fillRect(515,-205,15,290);c.fillRect(314,-211,222,13);
  c.strokeStyle='#385747';c.lineWidth=4;for(let x=335;x<515;x+=45){c.beginPath();c.moveTo(x,-198);c.lineTo(x+45,-150);c.lineTo(x+45,-198);c.stroke();}
  c.strokeStyle='#415c48';c.lineWidth=15;c.beginPath();c.moveTo(420,80);c.lineTo(420,-120);c.lineTo(490,-120);c.lineTo(490,80);c.stroke();
  c.strokeStyle='#7e8c63';c.lineWidth=3;c.beginPath();c.moveTo(414,78);c.lineTo(414,-126);c.lineTo(488,-126);c.stroke();
  // A continuous rooftop: rear parapet, receding floor, then the front wall.
  poly(c,[[-150,35],[640,35],[686,84],[-198,84]],'#7e8960','#19392e',5);
  c.fillStyle='#344e3b';c.fillRect(-150,15,790,20);c.fillStyle='#a9ad77';c.fillRect(-150,13,790,5);
  c.strokeStyle='#536a4d';c.lineWidth=2;for(let x=-120;x<650;x+=85){c.beginPath();c.moveTo(x,37);c.lineTo(x-28,82);c.stroke();}
  c.fillStyle='#233e31';c.fillRect(-198,84,884,500);c.fillStyle='#b4b47b';c.fillRect(-198,81,884,7);c.fillStyle='#4e6546';c.fillRect(-198,88,884,13);c.fillStyle='#172f27';c.fillRect(-198,101,884,11);
  for(let row=0;row<9;row++)for(let col=0;col<12;col++){c.fillStyle=(row+col)%3?'#304c38':'#36523d';c.fillRect(-198+col*79-(row%2)*38,118+row*35,74,30);}
  for(let x=-144;x<600;x+=158){
   c.fillStyle='#142e28';c.fillRect(x,139,111,125);const light=c.createLinearGradient(x,145,x,255);light.addColorStop(0,'#b39b60');light.addColorStop(1,'#5d6948');c.fillStyle=light;c.fillRect(x+7,146,97,110);
   c.fillStyle='#263f30';for(let y=171;y<255;y+=29)c.fillRect(x+7,y,97,5);c.fillRect(x+36,146,5,110);c.fillRect(x+71,146,5,110);c.fillStyle='#66805a';c.fillRect(x-4,265,119,6);
  }
  // Roof fixtures cast shadows onto the same plane as the hero's feet.
  oval(c,146,56,56,10,'#213c3266');poly(c,[[112,42],[112,-4],[163,-4],[181,10],[181,47],[125,47]],'#3d5944','#203b2f',3);
  poly(c,[[112,-4],[164,-4],[181,10],[127,10]],'#a1a476');c.fillStyle='#243e31';for(let y=18;y<40;y+=6)c.fillRect(132,y,40,3);
  c.fillStyle='#284337';c.fillRect(220,-75,7,109);c.fillRect(202,-78,28,6);poly(c,[[198,-72],[209,-72],[220,-56],[187,-56]],'#c8be88');
  poly(c,[[190,-53],[218,-53],[270,56],[156,56]],'#efd88a0b');
  // Contact shadow and small marks anchor the animated runner to the floor.
  oval(c,-43,64,51,8,'#1b332ab0');for(let i=0;i<5;i++){c.fillStyle='#a34c3855';c.fillRect(-110-i*12,61+(i%2)*5,15-i*2,3);}
  c.save();c.translate(-43,63);c.scale(3.15,3.15);sprite(c,-11,-26,1,false,0,{grounded:true,vx:420,stride:t*120},t,reduced);c.restore();
  // The captive hangs directly under the Warden's craft, linked by a chain.
  const bob=Math.sin(t*1.5)*7;
  c.save();c.translate(234,-182+bob);c.scale(1.3,1.3);
  const thrust=c.createRadialGradient(4,25,3,4,25,66);thrust.addColorStop(0,'#f4ba7040');thrust.addColorStop(1,'#f4ba7000');c.fillStyle=thrust;c.fillRect(-65,-40,140,140);
  c.strokeStyle='#c5b88b';c.lineWidth=2;c.setLineDash([3,2]);c.beginPath();c.moveTo(3,19);c.lineTo(3,36);c.stroke();c.setLineDash([]);sprite(c,-8,38,-1,true,4,{},t,reduced);villain(c,0,0,t);c.restore();
  // Closest machinery overlaps the roof edge, completing the depth stack.
  c.fillStyle='#142d26';c.fillRect(438,54,35,370);c.fillStyle='#405941';c.fillRect(443,54,9,370);c.fillStyle='#20392b';c.fillRect(430,48,51,15);c.fillRect(430,180,51,13);
  for(let i=0;i<17;i++){c.fillStyle=`rgba(233,205,139,${.12+(Math.sin(t+i)+1)*.1})`;c.fillRect(-170+hash(i)*730,hash(i+60)*420-240-Math.sin(t*.3+i)*8,2,2);}
  c.restore();
  const shade=c.createLinearGradient(0,0,w,0);shade.addColorStop(0,'#102820f5');shade.addColorStop(.28,'#102820d0');shade.addColorStop(.57,'#10282025');shade.addColorStop(.78,'#10282000');c.fillStyle=shade;c.fillRect(0,0,w,h);
  const vignette=c.createLinearGradient(0,h*.78,0,h);vignette.addColorStop(0,'#10282000');vignette.addColorStop(1,'#10282099');c.fillStyle=vignette;c.fillRect(0,0,w,h);
 }
}
