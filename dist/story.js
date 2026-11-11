import {sprite,villain} from './actors.js';
const panels=[[0,0,300,235],[315,0,300,235],[630,0,370,235],[0,250,410,260],[425,250,575,260]];
function heart(c,x,y,size=22){c.fillStyle='#f18c88';c.font=`${size}px sans-serif`;c.fillText('♥',x,y);}
function figure(c,x,y,scale,friend=false,pose=0,time=0,state={}){c.save();c.translate(x,y);c.scale(scale,scale);sprite(c,0,0,friend?-1:1,friend,pose,state,time);c.restore();}
function warden(c,x,y,scale,time){c.save();c.translate(x,y);c.scale(scale,scale);villain(c,0,0,time);c.restore();}
export function drawComic(canvas,count,time){
 const c=canvas.getContext('2d'),ratio=canvas.width/innerWidth,w=innerWidth,h=innerHeight;
 c.setTransform(ratio,0,0,ratio,0,0);c.fillStyle='#15251e';c.fillRect(0,0,w,h);
 const scale=Math.min((w-44)/1000,(h-100)/510);c.save();c.translate((w-1000*scale)/2,(h-60-510*scale)/2);c.scale(scale,scale);
 panels.forEach(([x,y,pw,ph],i)=>{
  c.save();c.translate(x,y);c.beginPath();c.rect(0,0,pw,ph);c.clip();
  c.fillStyle=i<count?['#879374','#53675b','#584958','#5f6659','#6f7d61'][i]:'#21362b';c.fillRect(0,0,pw,ph);
  if(i<count){
   c.globalAlpha=.25;c.fillStyle='#132b24';for(let k=0;k<8;k++){const bh=30+((k*47+i*67)%100);c.fillRect(k*71-20,ph-50-bh,50,bh+50);}c.globalAlpha=1;
   c.fillStyle='#263c2d';c.fillRect(0,ph-35,pw,35);c.fillStyle='#c2c493';c.fillRect(0,ph-38,pw,4);
   if(i===0){figure(c,75,137,1.9,false,0,time);figure(c,165,137,1.9,true,0,time);heart(c,145,110,30);}
   if(i===1){figure(c,35,149,1.5,false,0,time);figure(c,105,149,1.5,true,0,time);c.fillStyle='#20272c55';c.beginPath();c.moveTo(205,82);c.lineTo(60,210);c.lineTo(270,210);c.fill();warden(c,226,92,1.6,time);}
   if(i===2){c.fillStyle='#dfd8a344';c.beginPath();c.moveTo(218,80);c.lineTo(132,210);c.lineTo(306,210);c.lineTo(258,80);c.fill();figure(c,47,146,1.7,false,4,time);figure(c,216,111,1.7,true,4,time);warden(c,238,78,1.45,time);}
   if(i===3){for(let k=0;k<8;k++){c.fillStyle='#d7d4ab50';c.fillRect(28+(k%2)*15,40+k*21,80+(k%3)*20,2);}figure(c,292,128,1.65,true,4,time);warden(c,310,88,1.65,time);figure(c,37,178,1.6,false,4,time);}
   if(i===4){c.fillStyle='#d6bc7b';c.fillRect(375,155,52,110);c.fillStyle='#2b4133';c.fillRect(430,90,145,180);c.fillStyle='#b3bd89';c.fillRect(430,90,145,4);for(let k=0;k<5;k++){c.fillStyle='#f2b27b55';c.fillRect(65-k*12,163+k*5,80,3);}figure(c,190,117,2.5,false,2,time,{vx:560,vy:-600});figure(c,492,56,.8,true,0,time);warden(c,506,43,.8,time);}
  }
  c.restore();c.strokeStyle=i<count?'#e0d9b7':'#445744';c.lineWidth=3;c.strokeRect(x,y,pw,ph);
 });c.restore();
}

function cityBackdrop(canvas,time,dawn=false){
 const c=canvas.getContext('2d'),w=innerWidth,h=innerHeight,ratio=canvas.width/w;
 c.setTransform(ratio,0,0,ratio,0,0);const sky=c.createLinearGradient(0,0,0,h);sky.addColorStop(0,dawn?'#234d4a':'#172e32');sky.addColorStop(.65,dawn?'#a1ab82':'#50695a');sky.addColorStop(1,dawn?'#e5ba80':'#8a8c64');c.fillStyle=sky;c.fillRect(0,0,w,h);
 const scale=Math.min(w/1000,h/600);c.save();c.translate(w/2,h/2);c.scale(scale,scale);
 const glow=c.createRadialGradient(130,20,12,130,20,320);glow.addColorStop(0,dawn?'#f6dfad99':'#d3c59933');glow.addColorStop(1,'#e9d6a000');c.fillStyle=glow;c.fillRect(-200,-310,660,650);
 c.fillStyle=dawn?'#efdab0':'#a9b18a';c.beginPath();c.arc(130,20,68,0,Math.PI*2);c.fill();
 for(let layer=0;layer<3;layer++)for(let i=-10;i<11;i++){const x=i*85-layer*35,height=65+((i*51+layer*73+1000)%130),base=80+layer*50;c.fillStyle=['#59776a','#3c6054','#294d43'][layer];c.fillRect(x,base-height,68,height+360);if(i%3===0)c.fillRect(x+36,base-height-35,8,35);if(layer===1){c.fillStyle='#d7c79955';for(let y=0;y<3;y++)for(let k=0;k<3;k++)c.fillRect(x+12+k*17,base-height+15+y*20,5,7);}}
 c.fillStyle='#213e32';c.fillRect(-650,177,1300,220);c.fillStyle='#b5b98b';c.fillRect(-650,172,1300,6);c.fillStyle='#7c8f66';c.fillRect(-650,178,1300,13);
 for(let i=-12;i<13;i++){c.fillStyle=i%2?'#3e5940':'#344d39';c.fillRect(i*62,206,58,70);c.fillStyle='#748461';c.fillRect(i*62+5,211,47,3);}
 return {c,w,h,scale};
}
export function drawRaceIntro(canvas,time,elapsed){
 const {c,w,h,scale}=cityBackdrop(canvas,time),t=Math.min(1,elapsed/2.3),ease=t*t*(3-2*t);
 c.fillStyle='#d2c5a0';for(let i=0;i<8;i++)for(let j=0;j<2;j++)if((i+j)%2===0)c.fillRect(-120+i*14,157+j*7,14,7);
 figure(c,-181,96,2.8,false,0,time,{grounded:true,mood:'determined'});
 c.save();c.translate(125+ease*90,38-Math.sin(time*2)*6);c.scale(1.7,1.7);sprite(c,-8,37,-1,true,4,{mood:'worried'},time);villain(c,0,0,time);c.restore();
 c.strokeStyle='#e5bd7e';c.lineWidth=3;c.beginPath();c.moveTo(-47,130);c.lineTo(100,130);c.lineTo(86,122);c.moveTo(100,130);c.lineTo(86,138);c.stroke();
 c.textAlign='center';c.fillStyle='#f2dfb4';c.font='900 38px Impact, sans-serif';c.fillText('ONE LAST CHASE.',0,-139);c.font='bold 13px monospace';c.fillStyle='#c4cda9';c.fillText('BEAT THE WARDEN.',0,-106);c.restore();
 c.setTransform(canvas.width/w,0,0,canvas.width/w,0,0);c.fillStyle='#081512';c.fillRect(0,0,w,h*.08);c.fillRect(0,h*.92,w,h*.08);
}
export function drawEnding(canvas,time,elapsed=3){
 const {c,w,h}=cityBackdrop(canvas,time,true),t=Math.min(1,elapsed/.9),ease=t*t*(3-2*t);
 // The reunion takes place on the same rooftop, now in the morning light.
 c.strokeStyle='#213f34';c.lineWidth=3;c.beginPath();c.moveTo(-560,-160);c.quadraticCurveTo(0,26,560,-160);c.stroke();
 for(let i=0;i<17;i++){const x=-520+i*65,y=-160+93*(1-(x/560)**2);c.fillStyle=i%2?'#f4d49a':'#cf9176';c.beginPath();c.arc(x,y+4,3,0,Math.PI*2);c.fill();}
 c.fillStyle='#203c3080';c.beginPath();c.ellipse(0,170,89,11,0,0,Math.PI*2);c.fill();
 figure(c,-94+(ease*25),88,3.25,false,0,time,{grounded:true,mood:'happy'});
 figure(c,39-(ease*25),88,3.25,true,0,time,{grounded:true,mood:'happy'});
 for(let i=0;i<3;i++){const p=(time*.22+i/3)%1;c.globalAlpha=(1-p)*.8;heart(c,-15+Math.sin(i*2)*24,55-p*45,17+i*3);}c.globalAlpha=1;
 // The discarded hat closes the Warden's story without another screen.
 c.save();c.translate(257,171);c.rotate(.19);c.fillStyle='#233133';c.fillRect(-26,-5,52,7);c.fillRect(-15,-27,30,22);c.fillStyle='#caa66b';c.fillRect(-15,-11,30,5);c.restore();
 c.restore();
 c.strokeStyle='#d5c99b55';c.lineWidth=1;c.strokeRect(22,22,w-44,h-44);
}
