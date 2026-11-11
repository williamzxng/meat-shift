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
export function drawEnding(canvas,time){
 const c=canvas.getContext('2d'),ratio=canvas.width/innerWidth,w=innerWidth,h=innerHeight;
 c.setTransform(ratio,0,0,ratio,0,0);c.fillStyle='#172b22';c.fillRect(0,0,w,h);
 const scale=Math.min(w/340,h/180),cx=w/2,cy=h*.61;c.save();c.translate(cx,cy);c.scale(scale,scale);
 c.fillStyle='#8f9f73';c.fillRect(-95,27,190,3);c.fillStyle='#344d35';c.fillRect(-95,30,190,22);figure(c,-31,0,1,false,4,time);figure(c,8,0,1,true,4,time);heart(c,-7,-12-Math.sin(time*2)*2,15);c.restore();
}
