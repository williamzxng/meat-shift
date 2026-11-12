import {sprite,villain} from './actors.js';
import {drawCityMap,MapWalker,MAP_POINTS} from './city-map.js';
export {MAP_POINTS};
const hash=n=>{const x=Math.sin(n*91.17)*4173.31;return x-Math.floor(x);};
function poly(c,points,fill,stroke=null,width=3){c.beginPath();points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.fillStyle=fill;c.fill();if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.stroke();}}
function oval(c,x,y,w,h,color){c.fillStyle=color;c.beginPath();c.ellipse(x,y,w,h,0,0,Math.PI*2);c.fill();}
export class FrontendArt{
 constructor(canvas,mapCanvas){this.canvas=canvas;this.mapCanvas=mapCanvas;this.walker=new MapWalker();this.bossCrest=new Image();this.bossCrest.src=new URL('./skull.svg',import.meta.url).href;}
 resetMap(){this.walker=new MapWalker();}
 map(save,selected,time,dt){drawCityMap(this.mapCanvas,save,this.walker,selected,time,dt,this.bossCrest);}
 home(time,reduced=false){
  const canvas=this.canvas,c=canvas.getContext('2d'),w=innerWidth,h=innerHeight,r=canvas.width/w,t=reduced?0:time;
  c.setTransform(r,0,0,r,0,0);c.imageSmoothingEnabled=false;
  const sky=c.createLinearGradient(0,0,w,h);sky.addColorStop(0,'#102b2b');sky.addColorStop(.65,'#486c60');sky.addColorStop(1,'#85977c');c.fillStyle=sky;c.fillRect(0,0,w,h);
  const unit=Math.min(w/1280,h/720),ox=w*.69,oy=h*.68,bottom=(h-oy)/unit+4,facadeBottom=Math.max(584,bottom);
  c.save();c.translate(ox,oy);c.scale(unit,unit);
  // One light source, behind every silhouette; the crescent has no masking disc.
  const glow=c.createRadialGradient(150,-320,15,150,-320,180);glow.addColorStop(0,'#edda9c26');glow.addColorStop(1,'#edda9c00');c.fillStyle=glow;c.fillRect(-40,-510,380,380);
  c.fillStyle='#e7d6a0';c.beginPath();c.moveTo(179,-380);c.bezierCurveTo(99,-400,61,-302,121,-267);c.bezierCurveTo(152,-246,188,-260,205,-283);c.bezierCurveTo(116,-252,107,-353,179,-380);c.fill();
  // Distant stacks share a horizon. Small warm windows establish their scale.
  for(let layer=0;layer<2;layer++){
   for(let i=-11;i<12;i++){
    const x=i*111-layer*43,base=190+layer*60,height=150+hash(i+40+layer*31)*220,top=base-height;
    c.fillStyle=layer?'#2c4c43':'#45675a';c.fillRect(x,top,92,Math.max(base+380,bottom)-top);
    if(i%3===0){c.fillRect(x+60,top-72,18,73);c.fillStyle=layer?'#3d6050':'#587b67';c.fillRect(x+57,top-75,24,5);
     for(let k=0;k<5;k++){const p=(t*.07+k/5)%1;oval(c,x+69+p*65,top-84-p*105,11+p*25,7+p*13,`rgba(160,185,157,${(1-p)*.12})`);}}
    if(layer)for(let row=0;row<4;row++)for(let col=0;col<5;col++){c.fillStyle=hash(i*11+row*5+col)>.7?'#bdb07955':'#68917119';c.fillRect(x+12+col*14,top+18+row*24,5,9);}
   }
   const fog=c.createLinearGradient(0,-70,0,280);fog.addColorStop(0,'#7e9b8000');fog.addColorStop(1,layer?'#57776855':'#819d7c70');c.fillStyle=fog;c.fillRect(-1600,-70,3200,Math.max(500,bottom+70));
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
  c.fillStyle='#233e31';c.fillRect(-198,84,884,facadeBottom-84);c.fillStyle='#b4b47b';c.fillRect(-198,81,884,7);c.fillStyle='#4e6546';c.fillRect(-198,88,884,13);c.fillStyle='#172f27';c.fillRect(-198,101,884,11);
  c.save();c.beginPath();c.rect(-198,112,884,facadeBottom-112);c.clip();
  for(let row=0;118+row*35<facadeBottom;row++)for(let col=0;col<12;col++){c.fillStyle=(row+col)%3?'#304c38':'#36523d';c.fillRect(-198+col*79-(row%2)*38,118+row*35,74,30);}
  for(let x=-144;x<600;x+=158){
   c.fillStyle='#142e28';c.fillRect(x,139,111,125);const light=c.createLinearGradient(x,145,x,255);light.addColorStop(0,'#b39b60');light.addColorStop(1,'#5d6948');c.fillStyle=light;c.fillRect(x+7,146,97,110);
   c.fillStyle='#263f30';for(let y=171;y<255;y+=29)c.fillRect(x+7,y,97,5);c.fillRect(x+36,146,5,110);c.fillRect(x+71,146,5,110);c.fillStyle='#66805a';c.fillRect(x-4,265,119,6);
  }
  c.restore();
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
  c.fillStyle='#142d26';c.fillRect(438,54,35,Math.max(370,bottom-54));c.fillStyle='#405941';c.fillRect(443,54,9,Math.max(370,bottom-54));c.fillStyle='#20392b';c.fillRect(430,48,51,15);c.fillRect(430,180,51,13);
  for(let i=0;i<17;i++){c.fillStyle=`rgba(233,205,139,${.12+(Math.sin(t+i)+1)*.1})`;c.fillRect(-170+hash(i)*730,hash(i+60)*420-240-Math.sin(t*.3+i)*8,2,2);}
  c.restore();
  const shade=c.createLinearGradient(0,0,w,0);shade.addColorStop(0,'#102820f5');shade.addColorStop(.28,'#102820d0');shade.addColorStop(.57,'#10282025');shade.addColorStop(.78,'#10282000');c.fillStyle=shade;c.fillRect(0,0,w,h);
  const vignette=c.createLinearGradient(0,h*.78,0,h);vignette.addColorStop(0,'#10282000');vignette.addColorStop(1,'#10282099');c.fillStyle=vignette;c.fillRect(0,0,w,h);
 }
}
