import {sprite,villain} from './actors.js';
export {drawComic} from './comic.js';
function heart(c,x,y,size=22){c.fillStyle='#f18c88';c.font=`${size}px sans-serif`;c.fillText('♥',x,y);}
function figure(c,x,y,scale,friend=false,pose=0,time=0,state={}){c.save();c.translate(x,y);c.scale(scale,scale);sprite(c,0,0,friend?-1:1,friend,pose,state,time);c.restore();}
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
 figure(c,-181,96,2.8,false,0,time,{grounded:true,mood:'goofy'});
 c.save();c.translate(-135+ease*280,-26-ease*35-Math.sin(time*2)*6);c.scale(1.7,1.7);sprite(c,-8,37,-1,true,4,{mood:'worried'},time);villain(c,0,0,time);c.restore();
 c.strokeStyle='#e5bd7e';c.lineWidth=3;c.beginPath();c.moveTo(-47,130);c.lineTo(100,130);c.lineTo(86,122);c.moveTo(100,130);c.lineTo(86,138);c.stroke();
 c.textAlign='center';c.fillStyle='#f2dfb4';c.font='44px BarlowCondensed,Impact,sans-serif';c.fillText('ONE LAST CHASE.',0,-185);c.font='22px BarlowCondensed,Impact,sans-serif';c.fillStyle='#c4cda9';c.fillText('BEAT THE WARDEN.',0,-149);c.restore();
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
