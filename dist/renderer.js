import { sawPosition } from './engine.js';
const hash = n => {const v=Math.sin(n*127.1+311.7)*43758.5453;return v-Math.floor(v);};
export class Renderer {
  constructor(canvas){this.canvas=canvas;this.ctx=canvas.getContext('2d');this.ctx.imageSmoothingEnabled=false;this.particles=[];this.stains=[];this.shake=0;this.reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;this.background=document.createElement('canvas');this.background.width=960;this.background.height=540;}
  setLevel(level,index){this.level=level;this.index=index;this.particles=[];this.stains=[];this.makeBackground();}
  makeBackground(){
    const c=this.background.getContext('2d');const tint=this.level.color;
    const grad=c.createLinearGradient(0,0,0,540);grad.addColorStop(0,'#222c29');grad.addColorStop(.65,'#4b5140');grad.addColorStop(1,'#6c6545');c.fillStyle=grad;c.fillRect(0,0,960,540);
    c.fillStyle=tint;c.globalAlpha=.07;c.fillRect(0,0,960,540);c.globalAlpha=1;
    c.fillStyle='#b0aa78';c.globalAlpha=.09;c.beginPath();c.moveTo(530,0);c.lineTo(760,0);c.lineTo(420,540);c.lineTo(160,540);c.fill();c.globalAlpha=1;
    c.fillStyle='#6b7358';c.globalAlpha=.4;c.beginPath();c.arc(757,154,55,0,Math.PI*2);c.fill();c.globalAlpha=1;
    for(let layer=0;layer<3;layer++){
      c.fillStyle=['#303c33','#354232','#3e4835'][layer];
      for(let i=0;i<16;i++){const x=i*78-40+hash(i+layer*82)*42;const h=80+hash(i+layer*33)*190;const y=430+layer*28-h;c.fillRect(x,y,45+hash(i+5)*55,h+150);c.fillRect(x+8,y-8,25,8);if(i%3===0){c.fillRect(x+14,y-46,13,46);c.fillStyle='#323e33';c.fillRect(x+10,y-50,21,5);c.fillStyle=['#303c33','#354232','#3e4835'][layer];}}
    }
    c.strokeStyle='#62684b';c.globalAlpha=.25;c.lineWidth=3;
    for(let i=0;i<5;i++){const x=80+i*211;c.beginPath();c.moveTo(x,0);c.lineTo(x,100+hash(i)*170);c.lineTo(x+70,100+hash(i)*170);c.stroke();c.fillStyle='#9e9870';c.fillRect(x-4,70,8,4);}
    c.globalAlpha=.22;c.strokeStyle='#18291f';c.lineWidth=2;for(let x=20;x<960;x+=38){c.beginPath();c.moveTo(x,330);c.lineTo(x,540);c.stroke();}for(let y=330;y<540;y+=38){c.beginPath();c.moveTo(0,y);c.lineTo(960,y);c.stroke();}c.globalAlpha=1;
    c.font='900 156px "Barlow Condensed",Impact,sans-serif';c.fillStyle='#c5bd89';c.globalAlpha=.045;c.fillText('SECTOR 0'+(this.index+1),42,270);c.globalAlpha=1;
    for(let i=0;i<1300;i++){c.fillStyle=hash(i*3)>.5?'#d9d6a2':'#17251e';c.globalAlpha=.025+hash(i)*.035;c.fillRect(Math.floor(hash(i+11)*960),Math.floor(hash(i+72)*540),1+Math.floor(hash(i+4)*3),1);}c.globalAlpha=1;
  }
  emit(type,x,y){
    if(type==='death'){this.shake=this.reduced?0:7;this.stains.push({x,y});if(this.stains.length>25)this.stains.shift();}
    const count=this.reduced?0:type==='death'?28:type==='collect'?20:7;
    for(let i=0;i<count;i++)this.particles.push({x,y,vx:(Math.random()-.5)*(type==='death'?450:170),vy:-Math.random()*(type==='death'?360:160),life:.3+Math.random()*.5,max:.8,color:type==='collect'?'#ebd2a2':type==='death'?'#ed7156':'#a4a07b',size:type==='death'?3+Math.random()*5:2+Math.random()*3});
  }
  update(dt){for(const p of this.particles){p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=750*dt;p.life-=dt;}this.particles=this.particles.filter(p=>p.life>0);this.shake=Math.max(0,this.shake-dt*35);}
  platform(r){
    const c=this.ctx;if(r.gone)return;const crumble=r.kind==='crumble';
    c.fillStyle='#14221e88';c.fillRect(r.x+7,r.y+8,r.w,r.h);
    c.fillStyle=crumble?'#86795b':'#383e30';c.fillRect(r.x,r.y,r.w,r.h);
    c.save();c.beginPath();c.rect(r.x,r.y,r.w,r.h);c.clip();
    for(let y=0;y<r.h;y+=24){for(let x=-32;x<r.w;x+=48){const xx=r.x+x+(y%48===0?0:24);const seed=xx+(r.y+y)*89;const shade=hash(seed);c.fillStyle=crumble?(shade>.5?'#97896a':'#7f7257'):(shade>.5?'#474b38':'#3f4533');c.fillRect(xx+1,r.y+y+2,45,21);c.fillStyle='#1e2c2580';c.fillRect(xx+2,r.y+y+23,46,1);if(shade>.65){c.fillStyle='#a6a07420';c.fillRect(xx+8,r.y+y+8,7,2);}}}
    c.restore();
    c.fillStyle=crumble?'#c1a778':'#9c9d6d';c.fillRect(r.x,r.y,r.w,4);c.fillStyle=crumble?'#6b5c45':'#5b6241';c.fillRect(r.x,r.y+4,r.w,4);
    for(let x=0;x<r.w;x+=8){if(hash(x+r.x)>.45){c.fillStyle=crumble?'#bda175':'#7f8a56';c.fillRect(r.x+x,r.y-2,5,3);}}
    if(crumble){c.strokeStyle=r.crack?'#ffce9c':'#493f32';c.lineWidth=2;for(let x=16;x<r.w;x+=30){c.beginPath();c.moveTo(r.x+x,r.y+4);c.lineTo(r.x+x+5,r.y+11);c.lineTo(r.x+x-1,r.y+15);c.lineTo(r.x+x+7,r.y+24);c.stroke();}if(r.crack){c.fillStyle='#f6b079';c.fillRect(r.x,r.y,r.w*r.crack/.6,3);}}
    else {for(let x=12;x<r.w;x+=69){c.fillStyle='#7f8650';c.fillRect(r.x+x,r.y-5,2,5);c.fillRect(r.x+x-3,r.y-3,2,3);}}
  }
  saw(s,t){
    const c=this.ctx;const p=sawPosition(s,t);c.strokeStyle='#a7a18266';c.lineWidth=2;c.setLineDash([3,6]);c.beginPath();if(s.axis==='y'){c.moveTo(s.x,s.y-s.range);c.lineTo(s.x,s.y+s.range);}else{c.moveTo(s.x-s.range,s.y);c.lineTo(s.x+s.range,s.y);}c.stroke();c.setLineDash([]);
    for(const d of [-1,1]){c.fillStyle='#91987c';c.fillRect(s.x+(s.axis==='x'?d*s.range:0)-2,s.y+(s.axis==='y'?d*s.range:0)-2,4,4);}
    c.save();c.translate(p.x,p.y);c.rotate(t*(this.reduced?0:6));c.fillStyle='#dddbc7';c.strokeStyle='#282e27';c.lineWidth=2;c.beginPath();for(let i=0;i<40;i++){const a=i/40*Math.PI*2;const r=i%4<2?s.r:s.r-7;const x=Math.cos(a)*r,y=Math.sin(a)*r;i?c.lineTo(x,y):c.moveTo(x,y);}c.closePath();c.fill();c.stroke();c.fillStyle='#596053';c.beginPath();c.arc(0,0,s.r-9,0,Math.PI*2);c.fill();c.strokeStyle='#aab09b';c.beginPath();c.arc(0,0,s.r-12,0,Math.PI*2);c.stroke();c.fillStyle='#c47252';c.fillRect(-4,-4,8,8);c.fillStyle='#222d25';c.fillRect(-1,-1,2,2);c.restore();
  }
  sprite(x,y,face=1,friend=false,pose=0){
    const c=this.ctx;c.save();c.translate(Math.round(x)+11,Math.round(y)+26);if(!friend){const squash=pose===1?.88:pose===2?1.08:1;c.scale(1/squash,squash);}c.translate(-14,-29);
    const dark=friend?'#4d927a':'#b33f34',base=friend?'#9bc9a8':'#ef7154',light=friend?'#d0e2b7':'#ff9571';
    c.fillStyle='#14251e';c.fillRect(0,3,28,25);c.fillRect(3,0,22,31);c.fillStyle=dark;c.fillRect(2,5,24,22);c.fillRect(5,2,18,27);c.fillStyle=base;c.fillRect(3,3,21,22);c.fillStyle=light;c.fillRect(5,3,16,3);c.fillRect(3,6,3,7);
    c.fillStyle=friend?'#c9dfb2':'#f9cc9c';c.fillRect(7,4,9,3);if(friend){c.fillRect(10,1,3,9);}
    const offset=face<0?-2:2;c.fillStyle='#fff0cb';c.fillRect(6+offset,11,5,7);c.fillRect(16+offset,11,5,7);c.fillStyle='#253128';c.fillRect(8+offset,13,3,5);c.fillRect(18+offset,13,3,5);c.fillStyle='#622d24';c.fillRect(12+offset,22,6,2);c.fillStyle=dark;c.fillRect(2,26,7,4);c.fillRect(19,26,7,4);c.restore();
  }
  draw(world,visualTime,showGhost){
    const c=this.ctx;const level=this.level;c.clearRect(0,0,960,540);c.save();if(this.shake)c.translate((Math.random()-.5)*this.shake,(Math.random()-.5)*this.shake);c.drawImage(this.background,0,0);
    for(let i=0;i<20;i++){const x=(hash(i+400)*960+visualTime*(3+hash(i)*6))%960;const y=(hash(i+700)*540+Math.sin(visualTime*.4+i)*12);c.fillStyle='#d6ca9270';c.fillRect(x,y,2,2);}
    for(const sign of level.signs){c.font='9px "Space Mono",monospace';c.fillStyle='#c3c4a180';c.fillText(sign.text,sign.x,sign.y);}
    const g=level.goal;const glow=c.createRadialGradient(g.x+13,g.y+15,4,g.x+13,g.y+15,60);glow.addColorStop(0,'#bedeb431');glow.addColorStop(1,'#bedeb400');c.fillStyle=glow;c.fillRect(g.x-50,g.y-50,130,130);c.fillStyle='#bad2a250';c.fillRect(g.x-10,g.y+g.h-1,47,3);this.sprite(g.x+2,g.y+3+Math.sin(visualTime*2)*2,-1,true);c.font='8px "Space Mono",monospace';c.fillStyle='#c2d7ad';c.textAlign='center';c.fillText('EXIT',g.x+13,g.y-14);c.textAlign='left';
    for(const r of world.platforms)this.platform(r);
    for(const s of level.spikes){const count=Math.floor(s.w/12);c.fillStyle='#d1bd9d';c.strokeStyle='#7e5144';c.lineWidth=2;for(let i=0;i<count;i++){const x=s.x+i*s.w/count;c.beginPath();c.moveTo(x,s.y+s.h);c.lineTo(x+s.w/count/2,s.y);c.lineTo(x+s.w/count,s.y+s.h);c.fill();c.stroke();}c.fillStyle='#9f624b';c.fillRect(s.x,s.y+s.h-3,s.w,3);}
    for(const stain of this.stains){c.globalAlpha=.28;c.fillStyle='#b45037';c.fillRect(stain.x-8,Math.min(532,stain.y),16,5);c.fillRect(stain.x+7,Math.min(534,stain.y+5),7,3);}c.globalAlpha=1;
    for(const s of level.saws)this.saw(s,world.time);
    if(!world.collected){const b=level.bandage;const bob=Math.sin(visualTime*3)*3;c.save();c.translate(b.x+10,b.y+7+bob);c.rotate(-.38);c.shadowBlur=14;c.shadowColor='#e6c98588';c.fillStyle='#e9d4aa';c.fillRect(-12,-5,24,10);c.shadowBlur=0;c.fillStyle='#c3a67b';c.fillRect(-5,-4,10,8);c.fillStyle='#f5e8c5';c.fillRect(-3,-3,6,6);c.fillStyle='#9f855f';c.fillRect(-9,-2,1,1);c.fillRect(8,1,1,1);c.restore();}
    if(showGhost&&world.lastGhost.length&&world.started){const ghost=world.lastGhost[Math.floor(world.time*30)];if(ghost){c.globalAlpha=.28;this.sprite(ghost.x,ghost.y,ghost.face);c.globalAlpha=1;}}
    if(!world.dead){const p=world.player;if(Math.abs(p.vx)>280&&!this.reduced){c.fillStyle='#ef71542a';c.fillRect(p.x-p.face*12,p.y+6,18,16);}this.sprite(p.x,p.y,p.face,false,p.grounded&&Math.abs(p.vx)>30?(Math.floor(visualTime*18)%2):p.vy<-50?2:0);}
    for(const p of this.particles){c.globalAlpha=Math.min(1,p.life*2);c.fillStyle=p.color;c.fillRect(Math.round(p.x),Math.round(p.y),p.size,p.size);}c.globalAlpha=1;
    const vignette=c.createRadialGradient(480,260,200,480,260,590);vignette.addColorStop(0,'#101c1300');vignette.addColorStop(1,'#101c1365');c.fillStyle=vignette;c.fillRect(0,0,960,540);c.restore();
  }
}
