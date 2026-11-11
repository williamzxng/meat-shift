import {sprite,villain} from './actors.js';
export const COMIC_STEP=1.15;
const panels=[[14,14,348,244],[374,14,286,244],[672,14,414,244],[14,270,276,296],[302,270,784,296]];
const ink='#20372e',paper='#f5e5bc';
const clamp=v=>Math.max(0,Math.min(1,v));
function poly(c,p,fill,stroke=null,width=3){c.beginPath();p.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.fillStyle=fill;c.fill();if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.stroke();}}
function ellipse(c,x,y,rx,ry,color){c.fillStyle=color;c.beginPath();c.ellipse(x,y,rx,ry,0,0,Math.PI*2);c.fill();}
function heart(c,x,y,size,angle=0){c.save();c.translate(x,y);c.rotate(angle);c.scale(size/20,size/20);c.beginPath();c.moveTo(0,8);c.bezierCurveTo(-24,-6,-10,-20,0,-9);c.bezierCurveTo(10,-20,24,-6,0,8);c.fillStyle='#ef8b7c';c.fill();c.strokeStyle='#984f49';c.lineWidth=2;c.stroke();c.restore();}
function dots(c,w,h,color){c.fillStyle=color;for(let y=8;y<h;y+=12)for(let x=8+(y%24?6:0);x<w;x+=12){c.beginPath();c.arc(x,y,1.1,0,Math.PI*2);c.fill();}}
function burst(c,x,y,r,color){const points=[];for(let i=0;i<30;i++){const a=i*Math.PI/15,rr=r*(i%2?.64:1);points.push([x+Math.cos(a)*rr,y+Math.sin(a)*rr]);}poly(c,points,color);}
function skyline(c,w,h,tint='#4b6c59'){
 c.fillStyle=tint;for(let i=-1;i<w/55+1;i++){const bh=35+((i*47+113)%80);c.fillRect(i*55,h-bh,43,bh+30);if(i%3===0)c.fillRect(i*55+25,h-bh-20,6,20);c.fillStyle='#d2ce9640';for(let j=0;j<3;j++)c.fillRect(i*55+8+j*10,h-bh+12,4,7);c.fillStyle=tint;}
}
function roof(c,x,y,w){c.fillStyle=ink;c.fillRect(x,y,w,150);c.fillStyle='#afbb89';c.fillRect(x,y,w,6);c.fillStyle='#59734e';c.fillRect(x,y+6,w,9);c.fillStyle='#354f39';for(let k=0;k<w/44;k++)c.fillRect(x+k*44+4,y+24,37,65);}
function actor(c,x,feet,scale,{friend=false,face=1,pose=0,mood='goofy',angle=0,state={}}={},time=0,reduced=false){
 c.save();c.translate(x,feet);c.rotate(angle);c.scale(scale,scale);sprite(c,-11,-26,face,friend,pose,{...state,mood},time,reduced);c.restore();
}
function ship(c,x,y,scale,time,angle=0){c.save();c.translate(x,y);c.rotate(angle);c.scale(scale,scale);villain(c,0,0,time);c.restore();}
function lettering(c,word,x,y,size,angle=0){c.save();c.translate(x,y);c.rotate(angle);c.font=`900 italic ${size}px Impact, 'Arial Black', sans-serif`;c.textAlign='center';c.lineJoin='round';c.strokeStyle=ink;c.lineWidth=8;c.strokeText(word,3,4);c.strokeText(word,0,0);c.fillStyle=paper;c.fillText(word,0,0);c.restore();}
function surprise(c,x,y,scale=1){c.save();c.translate(x,y);c.scale(scale,scale);poly(c,[[-10,-34],[10,-36],[5,-6],[-4,-6]],paper,ink,3);ellipse(c,0,4,5,5,paper);c.strokeStyle=ink;c.lineWidth=3;c.stroke();c.restore();}
function scene(c,i,w,h,time,age,reduced){
 const enter=clamp(age/.55),ease=1-(1-enter)**3,t=reduced?0:time;
 const palette=[['#8fa88b','#d8cf98'],['#627e71','#9fab88'],['#676075','#a38788'],['#ebc784','#f0dba2'],['#6e9784','#c3cca0']][i];
 const sky=c.createLinearGradient(0,0,w,h);sky.addColorStop(0,palette[0]);sky.addColorStop(1,palette[1]);c.fillStyle=sky;c.fillRect(0,0,w,h);dots(c,w,h,'#20372e12');
 if(i===0){
  ellipse(c,269,54,26,26,'#efe1b2');skyline(c,w,200,'#66836a');roof(c,0,212,w);
  c.strokeStyle='#294f3c';c.lineWidth=2;c.beginPath();c.moveTo(-10,27);c.quadraticCurveTo(160,75,360,19);c.stroke();
  for(let k=0;k<8;k++)ellipse(c,20+k*43,32+Math.sin(k/7*Math.PI)*18,3,4,k%2?'#f1d7a0':'#de9f81');
  ellipse(c,107,212,39,6,'#213b3060');ellipse(c,221,212,39,6,'#213b3060');
  actor(c,107,212,3.15,{face:1},t,reduced);actor(c,221,212,3.15,{friend:true,face:-1,mood:'happy'},t+1,reduced);
  // An awkward little flower, and a big uncomplicated crush.
  c.strokeStyle='#486b46';c.lineWidth=3;c.beginPath();c.moveTo(159,174);c.lineTo(164,147);c.stroke();
  for(let k=0;k<5;k++)ellipse(c,165+Math.cos(k*1.26)*5,144+Math.sin(k*1.26)*5,4,4,'#eead9a');ellipse(c,165,144,3,3,'#f5d78b');
  heart(c,164,91-Math.sin(t*2)*2,26,-.12);heart(c,193,64,11,.2);
 }else if(i===1){
  skyline(c,w,h,'#4b6c5b');burst(c,183,92,152,'#e9d29b30');
  poly(c,[[178,111],[42,239],[276,239],[230,111]],'#1b302f55');
  roof(c,0,224,w);actor(c,44,224,1.75,{mood:'surprised'},t,reduced);actor(c,103,224,1.75,{friend:true,face:1,mood:'surprised'},t,reduced);
  // The ship looms into the frame rather than floating in a distant corner.
  ship(c,176+(1-ease)*25,132-(1-ease)*20,2.55,t,-.12);
  for(let k=0;k<3;k++){c.strokeStyle='#f3d898';c.lineWidth=4;c.beginPath();c.moveTo(22+k*10,70+k*15);c.lineTo(44+k*10,65+k*15);c.stroke();}
 }else if(i===2){
  skyline(c,w,234,'#4a5158');roof(c,0,225,w);
  const lift=ease*16;
  poly(c,[[253,101],[201,225],[348,225],[309,101]],'#f8e5b35c');poly(c,[[269,102],[242,224],[302,224],[293,102]],'#f4e1a34d');
  ellipse(c,280,224,65,8,'#f5dca44d');
  actor(c,93,225,2.9,{pose:4,mood:'surprised',angle:-.12},t,reduced);
  actor(c,280,223-lift,2.4,{friend:true,face:-1,pose:4,mood:'surprised',angle:.12},t,reduced);
  ship(c,279,111-lift,1.8,t,.04);
  // The abandoned flower is the visual link back to the first panel.
  c.strokeStyle='#72834e';c.lineWidth=3;c.beginPath();c.moveTo(163,220);c.lineTo(189,215);c.stroke();ellipse(c,189,215,6,5,'#eaa79a');
  lettering(c,'YOINK!',110,67,35,-.13);
 }else if(i===3){
  burst(c,145,197,214,'#fff0bc66');dots(c,w,h,'#9d714124');
  actor(c,130,320,7.5,{angle:-.055,mood:age<.5?'idle':'surprised'},t,reduced);
  // A beat of dumbfounded silence, then the penny drops.
  ellipse(c,214,68,37,39,paper);poly(c,[[192,88],[177,116],[210,98]],paper);
  surprise(c,214,70,1.05);c.strokeStyle='#c98b4f';c.lineWidth=3;c.beginPath();c.moveTo(40,66);c.lineTo(25,53);c.moveTo(45,47);c.lineTo(37,28);c.stroke();
 }else{
  ellipse(c,480,57,34,34,'#e3ddb0');skyline(c,w,260,'#577e68');skyline(c,w,321,'#335b49');
  // The takeoff roof, gap, and far roof give the chase a clear direction.
  roof(c,-25,248,202);roof(c,615,171,190);c.fillStyle='#182e27';c.fillRect(647,102,38,69);c.fillStyle='#a2b18a';c.fillRect(643,99,46,5);
  const dx=reduced?0:ease*21,dy=reduced?0:Math.sin(enter*Math.PI)*9;
  for(let k=0;k<6;k++){c.strokeStyle=k%2?'#f6d59a88':'#294f3c66';c.lineWidth=k%2?4:2;c.beginPath();c.moveTo(55+k*13,112+k*18);c.lineTo(164+k*10,105+k*18);c.stroke();}
  burst(c,167,246,34,'#f6d39c');
  actor(c,290+dx,213-dy,4.6,{pose:2,mood:'goofy',angle:.22,state:{vx:650,vy:-600}},t,reduced);
  ship(c,695,64,1.12,t,-.12);actor(c,695,137,1.25,{friend:true,face:-1,pose:4,mood:'surprised'},t,reduced);
  lettering(c,'FWIP!',466,110,49,-.12);
  c.strokeStyle='#f1d9a3';c.lineWidth=3;c.beginPath();c.moveTo(431,155);c.quadraticCurveTo(485,134,565,138);c.moveTo(551,128);c.lineTo(565,138);c.lineTo(550,146);c.stroke();
 }
}
export function drawComic(canvas,count,time,elapsed=(count-1)*COMIC_STEP+1,reduced=false){
 const c=canvas.getContext('2d'),w=innerWidth,h=innerHeight,ratio=canvas.width/w;
 c.setTransform(ratio,0,0,ratio,0,0);c.imageSmoothingEnabled=false;
 const bg=c.createRadialGradient(w*.5,h*.45,0,w*.5,h*.45,w*.8);bg.addColorStop(0,'#38574a');bg.addColorStop(1,'#102a24');c.fillStyle=bg;c.fillRect(0,0,w,h);
 const scale=Math.min((w-44)/1100,(h-94)/580),x=(w-1100*scale)/2,y=(h-54-580*scale)/2;
 c.save();c.translate(x,y);c.scale(scale,scale);
 c.fillStyle='#0b201b77';c.fillRect(8,12,1100,580);c.fillStyle=paper;c.fillRect(0,0,1100,580);
 panels.forEach(([px,py,pw,ph],i)=>{
  const shown=i<count,age=Math.max(0,elapsed-i*COMIC_STEP),entry=reduced?1:clamp(age/.3),pop=1+.035*(1-entry)**2;
  c.save();c.translate(px+pw/2,py+ph/2);c.scale(shown?pop:1,shown?pop:1);c.translate(-pw/2,-ph/2);
  const outline=[[0,3],[pw-2,0],[pw,ph-3],[3,ph]];poly(c,outline,'#314c3c');c.save();c.clip();
  if(shown){c.globalAlpha=reduced?1:Math.min(1,.4+entry*.6);scene(c,i,pw,ph,time,age,reduced);}
  else{dots(c,pw,ph,'#e1d4a01a');c.strokeStyle='#8a9b7040';c.lineWidth=2;c.strokeRect(pw/2-12,ph/2-12,24,24);}
  c.restore();c.globalAlpha=1;c.strokeStyle=ink;c.lineWidth=5;c.beginPath();outline.forEach(([xx,yy],k)=>k?c.lineTo(xx,yy):c.moveTo(xx,yy));c.closePath();c.stroke();
  c.restore();
 });
 c.restore();
}
