import {sawPosition,PHYSICS} from './engine.js';
import {Camera,blackout,clamp,viewportFor,endingCamera,replayCamera,platformArtRect,spikeArtRect} from './camera.js';
import {ATTACK,attackPose} from './boss.js';
import {sampleFrames} from './replay.js';
import {BloodLayer} from './blood.js';
import {sprite,villain,endingPose} from './actors.js';
const hash=n=>{const v=Math.sin(n*127.1+311.7)*43758.5453;return v-Math.floor(v);};
export class Renderer{
  constructor(canvas){
    this.canvas=canvas;this.ctx=canvas.getContext('2d');this.camera=new Camera();this.particles=[];this.blood=new BloodLayer();this.echoes=[];this.echoClock=0;this.shake=0;this.squash=0;this.intro=0;
    this.reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;this.resize();
  }
  resize(){
    const width=window.innerWidth,height=window.innerHeight;
    this.pixelWidth=width;this.pixelHeight=height;this.scale=viewportFor(width,height).scale;this.ratio=Math.min(devicePixelRatio||1,2);
    this.canvas.width=Math.round(width*this.ratio);this.canvas.height=Math.round(height*this.ratio);
    this.camera.resize(width/this.scale,height/this.scale);this.ctx.imageSmoothingEnabled=false;
    if(this.world)this.camera.follow(this.world,0,true);
    if(this.outroCamera){const a=this.outroCamera,cx=a.x+a.width/2,cy=a.y+a.height/2;this.outroCamera={x:cx-width/this.scale/2,y:cy-height/this.scale/2,width:width/this.scale,height:height/this.scale,scale:this.scale};}
  }
  setLevel(level,index,world){this.level=level;this.index=index;this.world=world;this.particles=[];this.blood=new BloodLayer();this.echoes=[];this.intro=3;this.outroCamera=null;this.camera.follow(world,0,true);}
  emit(e){
    const {type,x,y}=e;
    if(type==='complete'){this.outroCamera={x:this.camera.x,y:this.camera.y,width:this.camera.width,height:this.camera.height,scale:this.scale};this.echoes=[];this.echoClock=0;}
    if(type==='spawn'){this.camera.follow(this.world,0,true);this.squash=.28;this.spawnEffect=.46;this.echoes=[];this.blood.last=null;return;}
    if(type==='death'){this.shake=this.reduced?0:11;this.blood.splash(this.world,e.surface,x,y);}
    if(type==='land'){this.squash=.13;if(e.impact>850&&!this.reduced)this.shake=2;}
    if(!Number.isFinite(x)||!Number.isFinite(y))return;
    const count=this.reduced?(type==='death'?8:0):type==='death'?55:type==='collect'?24:type==='walljump'?12:7;
    for(let i=0;i<count;i++)this.particles.push({x,y,vx:(Math.random()-.5)*(type==='death'?600:180),vy:-Math.random()*(type==='death'?430:180),life:type==='death'?.9+Math.random()*.45:.3+Math.random()*.4,color:type==='collect'?'#f1d7a4':type==='death'||type==='walljump'||type==='land'?(i%3?'#dc4a3b':'#9c252c'):'#b9ae80',blood:['death','walljump','land'].includes(type),size:type==='death'?3+Math.random()*7:2+Math.random()*3});
  }
  update(dt,world,transitioning=false){
    this.intro=Math.max(0,this.intro-dt);
    // Preserve the gathering effect until the level is visible after entry.
    if(!transitioning)this.spawnEffect=Math.max(0,(this.spawnEffect||0)-dt);
    for(const p of this.particles){p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=800*dt;p.life-=dt;if(p.blood&&this.blood.catchParticle(world,p))p.life=0;}
    this.particles=this.particles.filter(p=>p.life>0);this.shake=Math.max(0,this.shake-dt*32);this.squash=Math.max(0,this.squash-dt);
    const p=world.player;
    this.echoClock+=dt;for(const e of this.echoes)e.life-=dt;this.echoes=this.echoes.filter(e=>e.life>0);
    if(!world.dead&&!world.complete&&!p.grounded&&Math.abs(p.vx)>420&&!this.reduced&&this.echoClock>.035){this.echoes.push({x:p.x,y:p.y,face:p.face,life:.14});this.echoClock=0;}
    this.blood.contact(world);
    if(!world.dead&&!world.complete&&!this.reduced&&(p.sliding||(p.grounded&&Math.abs(p.vx)>100))&&Math.random()<.45){this.particles.push({x:p.sliding?p.x+(p.wall===1?23:-2):p.x+11,y:p.sliding?p.y+20:p.y+23,vx:-p.face*(20+Math.random()*70),vy:-Math.random()*70,life:.5,color:'#d94a3b',size:2,blood:true});}
    if(!world.complete)this.camera.follow(world,dt);
  }
  scenery(t){
    const c=this.ctx,a=this.camera,w=a.width,h=a.height;
    const grad=c.createLinearGradient(0,0,0,h);grad.addColorStop(0,'#253831');grad.addColorStop(.6,'#53624b');grad.addColorStop(1,'#8a8159');c.fillStyle=grad;c.fillRect(0,0,w,h);
    c.fillStyle=this.level.color;c.globalAlpha=.13;c.fillRect(0,0,w,h);c.globalAlpha=1;
    const moonX=w*.78-a.x*.025,moonY=h*.2-a.y*.025;
    c.fillStyle='#d9cf9460';c.beginPath();c.arc(moonX,moonY,51,0,Math.PI*2);c.fill();
    c.fillStyle='#d7ceaa';c.globalAlpha=.045;c.beginPath();c.moveTo(moonX-30,0);c.lineTo(moonX+100,0);c.lineTo(moonX-220,h);c.lineTo(moonX-450,h);c.fill();c.globalAlpha=1;
    for(let layer=0;layer<3;layer++){
      const spacing=130+layer*40,offset=a.x*(.08+layer*.08);
      for(let i=Math.floor(offset/spacing)-1;i<(offset+w)/spacing+1;i++){
        const x=i*spacing-offset,building=170+hash(i+layer*90)*220,base=h*.81+layer*66-a.y*(.035+layer*.018);
        c.fillStyle=['#2e4439','#354b3c','#3e523d'][layer];c.fillRect(x,base-building,80+hash(i+12)*65,building+h);
        c.fillRect(x+10,base-building-10,60,12);if(i%3===0){c.fillRect(x+23,base-building-100,19,95);c.fillRect(x+19,base-building-103,27,7);}
        if(layer===1){c.fillStyle='#c3b27028';for(let k=0;k<4;k++)for(let j=0;j<3;j++)if(hash(k+j*8+i)>.4)c.fillRect(x+14+j*24,base-building+30+k*35,8,12);}
      }
    }
    c.strokeStyle='#142d2460';c.lineWidth=2;
    const grid=48,ox=-(a.x*.35)%grid,oy=-(a.y*.18)%grid;
    for(let x=ox;x<w;x+=grid){c.beginPath();c.moveTo(x,h*.58);c.lineTo(x,h);c.stroke();}
    for(let y=h*.58+oy;y<h;y+=grid){c.beginPath();c.moveTo(0,y);c.lineTo(w,y);c.stroke();}
    for(let i=0;i<35;i++){c.fillStyle='#eddf9d65';const x=((hash(i+60)*w+t*(2+hash(i)*5)-a.x*.12)%w+w)%w;const y=((hash(i+80)*h-a.y*.08)%h+h)%h;c.fillRect(x,y,1.5,1.5);}
  }
  visible(r,margin=Math.max(60,40/this.scale)){const a=this.camera;return r.x+r.w>a.x-margin&&r.x<a.x+a.width+margin&&r.y+r.h>a.y-margin&&r.y<a.y+a.height+margin;}
  districtDetails(time){
    const c=this.ctx,level=this.level;
    c.save();c.globalAlpha=.48;
    // Structural steel and service pipes tie the platforms to their district.
    for(const r of level.solids){
      if(r.kind==='crumble'){c.strokeStyle='#203b32';c.lineWidth=5;c.beginPath();c.moveTo(r.x+8,r.y+r.h);c.lineTo(r.x+r.w*.5,r.y+r.h+42);c.lineTo(r.x+r.w-8,r.y+r.h);c.stroke();}
      if(r.kind==='machine'){c.strokeStyle='#1d3a31';c.lineWidth=13;c.beginPath();c.moveTo(r.x+r.w*.6,r.y+r.h);c.lineTo(r.x+r.w*.6,Math.max(level.height,this.camera.y+this.camera.height+80/this.scale));c.stroke();c.strokeStyle='#69836a';c.lineWidth=3;c.stroke();}
    }
    if(this.index===1){const left=Math.min(0,this.camera.x-80),right=Math.max(level.width,this.camera.x+this.camera.width+80),bottom=Math.max(level.height,this.camera.y+this.camera.height+80);c.fillStyle='#5c969062';c.fillRect(left,level.height-65,right-left,bottom-level.height+65);for(let x=Math.floor(left/80)*80;x<right;x+=80){c.fillStyle='#b0cfaa55';c.fillRect(x+Math.sin(time+x)*12,level.height-44,30,2);}}
    if(this.index===2){c.strokeStyle='#9aab8460';c.lineWidth=3;for(const x of [465,770]){c.beginPath();c.moveTo(x,140);c.lineTo(x,level.height);c.stroke();for(let y=190;y<level.height;y+=140){c.fillStyle='#1b362d70';c.fillRect(x-35,y,70,45);c.strokeRect(x-35,y,70,45);}}}
    if(this.index===4){c.strokeStyle='#3d4b39';c.lineWidth=16;c.beginPath();c.moveTo(720,470);c.lineTo(720,760);c.lineTo(1040,760);c.lineTo(1040,1060);c.stroke();c.strokeStyle='#d1ac6770';c.lineWidth=3;c.stroke();}
    c.restore();
  }
  platform(r){
    if(r.gone)return;
    const surface=r;
    r=platformArtRect(r,this.level,{...this.camera,scale:this.scale});if(!this.visible(r))return;
    const c=this.ctx,a=this.camera,crumble=r.kind==='crumble',machine=r.kind==='machine',grip=r.kind==='grip',foundation=r.kind==='foundation';
    c.fillStyle='#12271e88';c.fillRect(r.x+7,r.y+9,r.w,r.h);c.fillStyle=foundation?'#283b32':crumble?'#8d7b58':'#374432';c.fillRect(r.x,r.y,r.w,r.h);
    c.save();c.beginPath();c.rect(r.x,r.y,r.w,r.h);c.clip();
    const yStart=Math.max(0,Math.floor((a.y-r.y)/28)*28),yEnd=Math.min(r.h,a.y+a.height-r.y+28);
    // The boundary fill may grow with the camera; texture coordinates must not.
    const left=Math.max(r.x,a.x-56),right=Math.min(r.x+r.w,a.x+a.width+56);
    const xStart=Math.floor((left-surface.x)/56)*56-56,xEnd=right-surface.x;
    for(let y=yStart;y<yEnd;y+=28)for(let x=xStart;x<xEnd;x+=56){
      const xx=surface.x+x+(y%56===0?0:28),seed=xx+(r.y+y)*89,shade=hash(seed);
      c.fillStyle=foundation?(shade>.5?'#344738':'#304334'):crumble?(shade>.5?'#9b8966':'#857451'):machine?(shade>.5?'#485659':'#424e50'):(shade>.5?'#4a563b':'#425037');c.fillRect(xx+1,r.y+y+2,53,25);
      c.fillStyle='#192d2480';c.fillRect(xx+2,r.y+y+27,54,1);
      if(shade>.6){c.fillStyle='#bdaf7428';c.fillRect(xx+8,r.y+y+8,10,2);}
      if(shade<.2&&!crumble){c.fillStyle='#16291e30';c.fillRect(xx+10,r.y+y+5,2,15);}
    }
    c.restore();
    if(foundation){c.fillStyle='#6a7156';c.fillRect(r.x,r.y,r.w,4);c.fillStyle='#1c3027';c.fillRect(r.x,r.y+4,r.w,5);return;}
    c.fillStyle=crumble?'#d4b57f':machine?'#b9c3bb':'#bbbd86';c.fillRect(r.x,r.y,r.w,4);c.fillStyle=crumble?'#756046':machine?'#687c75':'#738153';c.fillRect(r.x,r.y+4,r.w,5);
    for(let x=surface.x+Math.ceil((left-surface.x)/9)*9;x<right;x+=9)if(hash(x)>.5){c.fillStyle=crumble?'#c9aa78':'#8fa25b';c.fillRect(x,r.y-2,5,3);}
    if(!crumble&&!machine&&!grip)for(let x=surface.x+12+Math.ceil((left-surface.x-12)/69)*69;x<right;x+=69){c.fillStyle='#a1ad65';c.fillRect(x,r.y-6,2,6);c.fillRect(x-3,r.y-3,2,3);}
    // Structural details retain their original positions and dimensions too.
    r=surface;
    if(crumble){
      c.strokeStyle=r.crack?'#ffd19c':'#4c402d';c.lineWidth=2;
      for(let x=15;x<r.w;x+=30){c.beginPath();c.moveTo(r.x+x,r.y+4);c.lineTo(r.x+x+5,r.y+12);c.lineTo(r.x+x-1,r.y+17);c.lineTo(r.x+x+7,r.y+r.h);c.stroke();}
      if(r.crack){c.fillStyle='#ffd4a0';c.fillRect(r.x,r.y,r.w*r.crack/PHYSICS.crumble,3);}
    }else{
      if(r.h>180){c.fillStyle='#263b2b';c.fillRect(r.x+13,r.y+54,5,Math.min(180,r.h-70));c.fillStyle='#7a875b';c.fillRect(r.x+12,r.y+54,2,Math.min(180,r.h-70));}
    }
    if(machine){
      c.strokeStyle='#819386';c.lineWidth=2;c.strokeRect(r.x+9,r.y+13,r.w-18,r.h-25);
      c.fillStyle='#c3a56a';for(let x=18;x<r.w-15;x+=48){c.fillRect(r.x+x,r.y+15,7,4);c.fillRect(r.x+x,r.y+r.h-12,7,4);}
      for(let x=30;x<r.w-20;x+=100){c.fillStyle='#253b38';c.fillRect(r.x+x,r.y+32,50,40);c.strokeStyle='#687c6b';for(let y=0;y<28;y+=7){c.beginPath();c.moveTo(r.x+x+4,r.y+38+y);c.lineTo(r.x+x+46,r.y+38+y);c.stroke();}}
      if(r.w>120&&r.h>130){for(let x=25;x<r.w-40;x+=84){c.fillStyle='#243c33';c.fillRect(r.x+x,r.y+95,48,55);c.fillStyle=this.index===3?'#de9764':this.index===4?'#c1cb87':'#9fae86';c.globalAlpha=.6;c.fillRect(r.x+x+5,r.y+100,38,43);c.globalAlpha=1;c.fillStyle='#354c3b';c.fillRect(r.x+x+23,r.y+100,3,43);c.fillRect(r.x+x+5,r.y+121,38,3);}}
    }
    if(grip){c.fillStyle='#b1c6aa';c.fillRect(r.x,r.y+5,3,r.h-5);c.fillRect(r.x+r.w-3,r.y+5,3,r.h-5);c.fillStyle='#d3ba7f';for(let y=Math.max(0,Math.floor((a.y-r.y)/70)*70);y<Math.min(r.h,a.y+a.height-r.y);y+=70){c.fillRect(r.x+4,r.y+y+13,6,12);c.fillRect(r.x+r.w-10,r.y+y+13,6,12);}}
  }
  saw(s,t){
    const c=this.ctx,p=sawPosition(s,t);if(!this.visible({x:s.x-s.range-s.r,y:s.y-s.range-s.r,w:(s.range+s.r)*2,h:(s.range+s.r)*2}))return;
    c.strokeStyle='#c0b99577';c.lineWidth=2;c.setLineDash([3,7]);c.beginPath();
    if(s.kind==='pendulum'){c.setLineDash([5,3]);c.lineWidth=3;c.moveTo(s.x,s.y);c.lineTo(p.x,p.y);}
    else if(s.kind==='orbit')c.arc(s.x,s.y,s.range,0,Math.PI*2);
    else if(s.axis==='y'){c.moveTo(s.x,s.y-s.range);c.lineTo(s.x,s.y+s.range);}else{c.moveTo(s.x-s.range,s.y);c.lineTo(s.x+s.range,s.y);}c.stroke();c.setLineDash([]);
    if(s.kind==='pendulum'||s.kind==='orbit'){c.fillStyle='#c4b98e';c.fillRect(s.x-5,s.y-5,10,10);c.fillStyle='#2b3930';c.fillRect(s.x-2,s.y-2,4,4);}
    c.save();c.translate(p.x,p.y);c.rotate(t*(this.reduced?0:7));c.fillStyle='#e8e3c9';c.strokeStyle='#243228';c.lineWidth=2;c.beginPath();
    for(let i=0;i<40;i++){const angle=i/40*Math.PI*2,r=i%4<2?s.r:s.r-7,x=Math.cos(angle)*r,y=Math.sin(angle)*r;i?c.lineTo(x,y):c.moveTo(x,y);}
    c.closePath();c.fill();c.stroke();c.fillStyle='#65705b';c.beginPath();c.arc(0,0,s.r-9,0,Math.PI*2);c.fill();c.strokeStyle='#bac2a0';c.stroke();c.fillStyle='#d87954';c.fillRect(-4,-4,8,8);c.fillStyle='#263227';c.fillRect(-1,-1,2,2);c.restore();
  }
  sprite(x,y,face=1,friend=false,pose=0,state={},time=0){sprite(this.ctx,x,y,face,friend,pose,state,time,this.reduced);}
  actor(p,time,extra={}){this.sprite(p.x,p.y,p.face,false,p.sliding?3:p.vy<-80?2:0,{...p,...extra},time);}
  attacks(attacks,time){
    const c=this.ctx;
    for(const a of attacks){const q=attackPose(a,time);if(q.age<0||q.age>ATTACK.warning+ATTACK.flight+ATTACK.blast)continue;
      c.save();c.strokeStyle='#ffd29a';c.lineWidth=2;c.fillStyle='#f07e5b';
      if(q.phase!=='blast'){c.globalAlpha=.75+.18*Math.sin(time*22);c.fillStyle='#ff694833';c.beginPath();c.arc(a.tx,a.ty,a.r,0,Math.PI*2);c.fill();c.setLineDash([5,5]);c.stroke();c.setLineDash([]);c.beginPath();c.moveTo(a.tx-8,a.ty);c.lineTo(a.tx+8,a.ty);c.moveTo(a.tx,a.ty-8);c.lineTo(a.tx,a.ty+8);c.stroke();c.globalAlpha=1;}
      if(q.phase==='warning'){c.translate(a.sx,a.sy);c.strokeStyle='#f4c395';c.lineWidth=3;c.beginPath();c.arc(0,-14,20+Math.sin(time*25)*3,0,Math.PI*2);c.stroke();}
      else if(q.phase==='flight'){c.translate(q.x,q.y);c.rotate(time*13);c.fillStyle='#333044';c.fillRect(-10,-10,20,20);c.fillStyle='#f39264';c.fillRect(-7,-7,14,14);c.fillStyle='#fbdfaf';c.fillRect(-3,-3,6,6);for(let i=0;i<4;i++){c.rotate(Math.PI/2);c.fillRect(10,-2,7,4);}}
      else{const t=(q.age-ATTACK.warning-ATTACK.flight)/ATTACK.blast;c.translate(a.tx,a.ty);c.globalAlpha=1-t;c.fillStyle='#ef775b99';c.beginPath();c.arc(0,0,a.r,0,Math.PI*2);c.fill();c.strokeStyle='#ffe0a8';c.lineWidth=5*(1-t)+1;c.beginPath();c.arc(0,0,a.r*(.5+t*.5),0,Math.PI*2);c.stroke();for(let i=0;i<12;i++){const angle=i*Math.PI/6;c.fillStyle=i%2?'#ffd49d':'#f47857';c.fillRect(Math.cos(angle)*a.r*t*1.5-3,Math.sin(angle)*a.r*t*1.5-3,6,6);}}
      c.restore();
    }
  }
  draw(world,time,options={}){
    const originalCamera=this.camera,originalScale=this.scale,replay=options.replay;
    if(options.outro!==undefined){
      const shot=endingCamera(this.outroCamera||{...originalCamera,scale:originalScale},this.level.goal,this.pixelWidth,this.pixelHeight,options.outro);this.scale=shot.scale;this.camera=shot;
    }
    if(replay){
      this.camera=replayCamera(this.level,this.pixelWidth,this.pixelHeight);this.scale=this.camera.scale;
    }
    const c=this.ctx,a=this.camera,w=a.width,h=a.height;c.setTransform(this.ratio*this.scale,0,0,this.ratio*this.scale,0,0);c.clearRect(0,0,w,h);this.scenery(time);
    c.save();if(this.shake&&!replay)c.translate((Math.random()-.5)*this.shake,(Math.random()-.5)*this.shake);c.translate(-Math.round(a.x),-Math.round(a.y));
    this.districtDetails(time);
    // Scenery beneath the kill floor joins the pit walls all the way offscreen.
    this.platform({x:0,y:this.level.height-3,w:this.level.width,h:3,kind:'foundation'});
    for(const arrow of this.level.arrows||[]){c.save();c.translate(arrow.x,arrow.y);c.rotate(({up:0,'up-right':Math.PI/4,'up-left':-Math.PI/4,right:Math.PI/2,left:-Math.PI/2,down:Math.PI})[arrow.dir]||0);c.strokeStyle='#d3bd7e80';c.lineWidth=4;c.beginPath();c.moveTo(0,13);c.lineTo(0,-13);c.moveTo(-10,-3);c.lineTo(0,-13);c.lineTo(10,-3);c.stroke();c.restore();}
    for(const r of replay?this.level.solids:world.platforms)this.platform(r);
    for(const source of this.level.spikes){
      const s=spikeArtRect(source,this.level,{...a,scale:this.scale});
      if(!this.visible(s))continue;const side=s.dir==='left'||s.dir==='right',length=side?s.h:s.w,depth=side?s.w:s.h,originalLength=side?source.h:source.w,spacing=originalLength/Math.max(1,Math.floor(originalLength/12)),first=s.dir==='up'?-((s.x-source.x)%spacing+spacing)%spacing:0;
      c.save();c.translate(s.x+s.w/2,s.y+s.h/2);c.rotate(s.dir==='down'?Math.PI:s.dir==='left'?-Math.PI/2:s.dir==='right'?Math.PI/2:0);c.translate(-length/2,-depth/2);
      c.beginPath();c.rect(0,-2,length,depth+4);c.clip();c.fillStyle='#d9c9a6';c.strokeStyle='#9a6350';c.lineWidth=2;for(let x=first;x<length-.001;x+=spacing){c.beginPath();c.moveTo(x,depth);c.lineTo(x+spacing/2,0);c.lineTo(x+spacing,depth);c.fill();c.stroke();}c.fillStyle='#a8674d';c.fillRect(0,depth-3,length,3);c.restore();
    }
    const hazardTime=replay?replay.time:world.sceneTime;for(const s of this.level.saws)this.saw(s,hazardTime);
    this.blood.draw(c,world,hazardTime,this.reduced);
    if(!replay)this.attacks(world.boss?.history||[],world.sceneTime);
    else for(const track of world.attempts)this.attacks(track.attacks||[],replay.time);
    const g=this.level.goal,glow=c.createRadialGradient(g.x+13,g.y+15,4,g.x+13,g.y+15,75);glow.addColorStop(0,'#c6efad45');glow.addColorStop(1,'#c6efad00');c.fillStyle=glow;c.fillRect(g.x-65,g.y-65,160,160);c.fillStyle='#c6e8ac60';c.fillRect(g.x-10,g.y+g.h-1,47,3);
    if(options.outro!==undefined){
      const ending=endingPose(this.level,options.outro,this.camera),v=ending.villain;
      if(ending.beam){c.fillStyle='#d7dda63b';c.beginPath();c.moveTo(v.x-15,v.y+20);c.lineTo(g.x-20,g.y+35);c.lineTo(g.x+46,g.y+35);c.lineTo(v.x+20,v.y+20);c.fill();}
      villain(c,v.x,v.y,time);this.sprite(ending.friend.x,ending.friend.y,ending.friend.face||-1,true,ending.rescued?0:4,{mood:ending.rescued?'happy':options.outro>1?'scared':'happy'},time);
      const p=world.player;this.sprite(p.x,p.y-Math.abs(Math.sin(options.outro*7))*7,p.face,false,ending.rescued?0:4,{mood:ending.rescued?'happy':options.outro>1?'worried':'happy'},time);
      if(ending.rescued){c.fillStyle='#ed8f86';c.font='24px sans-serif';c.fillText('♥',g.x-15,g.y-34-Math.sin(time*3)*3);}
      if(options.result&&options.outro>.35){const fade=clamp((options.outro-.35)/.2,0,1);c.save();c.globalAlpha=fade;c.translate(g.x-110,g.y-95);c.rotate(-.09);c.fillStyle='#17291ee6';c.fillRect(-53,-61,106,91);c.strokeStyle='#efcb8b';c.lineWidth=2;c.strokeRect(-53,-61,106,91);c.textAlign='center';c.fillStyle='#f8ce8d';c.font='58px BarlowCondensed,Impact,sans-serif';c.fillText(options.result.grade,0,-9);c.font='18px BarlowCondensed,Impact,sans-serif';c.fillStyle='#f4e8cb';c.fillText(options.result.time.toFixed(2),0,17);c.restore();}
    }else{this.sprite(g.x+2,g.y+3,g.x>=this.level.width/2?-1:1,true,0,{mood:Math.abs(world.player.x-g.x)<170?'happy':'hopeful'},time);}
    if(!world.collected){const b=this.level.bandage;c.save();c.translate(b.x+10,b.y+7+Math.sin(time*3)*3);c.rotate(-.38);c.shadowBlur=14;c.shadowColor='#e6c98588';c.fillStyle='#f1ddad';c.fillRect(-12,-5,24,10);c.shadowBlur=0;c.fillStyle='#c3a67b';c.fillRect(-5,-4,10,8);c.fillStyle='#f5e8c5';c.fillRect(-3,-3,6,6);c.fillStyle='#9f855f';c.fillRect(-9,-2,1,1);c.fillRect(8,1,1,1);c.restore();}
    if(replay){
      for(const track of world.attempts){
        const p=sampleFrames(track.frames,replay.time);if(!p)continue;
        if(replay.time>track.duration&&!track.success){
          const age=replay.time-track.duration;if(age<.6){c.globalAlpha=1-age/.6;c.strokeStyle='#ff8466';c.lineWidth=3;const r=age*55+4;for(let k=0;k<8;k++){const angle=k*Math.PI/4;c.beginPath();c.moveTo(p.x+11+Math.cos(angle)*r,p.y+13+Math.sin(angle)*r);c.lineTo(p.x+11+Math.cos(angle)*(r+8),p.y+13+Math.sin(angle)*(r+8));c.stroke();}}continue;
        }
        c.globalAlpha=track.success?1:.48;
        this.actor(p,replay.time);
      }c.globalAlpha=1;
    }else{
      if(options.outro===undefined&&options.ghost&&world.lastGhost.length&&world.started&&world.time<=world.lastGhost.at(-1).t){const ghost=sampleFrames(world.lastGhost,world.time);c.globalAlpha=.22;this.actor(ghost,time);c.globalAlpha=1;}
      if(options.rival){const p=options.rival;c.save();c.translate(p.x+11,p.y);c.rotate(p.bank||0);c.scale(.95,.95);villain(c,0,0,time);c.restore();}
      if(options.outro===undefined)for(const echo of this.echoes){c.globalAlpha=echo.life*.9;this.sprite(echo.x,echo.y,echo.face,false,2);}c.globalAlpha=1;
      if(options.outro===undefined&&(!world.dead||world.dead>PHYSICS.respawn-.075)){const p=world.player;this.sprite(p.x,p.y,p.face,false,this.squash?1:p.sliding?3:p.vy<-80?2:0,p,time);}
      if(this.spawnEffect>0&&!world.dead&&!replay){const p=world.player,t=this.spawnEffect/.46;c.save();c.translate(p.x+11,p.y+13);c.strokeStyle=`rgba(255,168,118,${t})`;c.lineWidth=2;c.beginPath();c.ellipse(0,11,36*(1-t)+10,12*(1-t)+3,0,0,Math.PI*2);c.stroke();c.fillStyle='#f77d59';for(let i=0;i<9;i++){const angle=i*Math.PI*2/9,r=65*t*t;c.globalAlpha=1-t*.3;c.fillRect(Math.cos(angle)*r-2,Math.sin(angle)*r-2,4,4);}c.restore();}
      for(const p of this.particles){c.globalAlpha=Math.min(1,p.life*2);c.fillStyle=p.color;c.fillRect(Math.round(p.x),Math.round(p.y),p.size,p.size);}
    }
    c.globalAlpha=1;c.restore();
    const vignette=c.createRadialGradient(w/2,h/2,h*.32,w/2,h/2,Math.max(w,h)*.7);vignette.addColorStop(0,'#101c1300');vignette.addColorStop(1,'#101c1365');c.fillStyle=vignette;c.fillRect(0,0,w,h);
    if(this.intro>0&&!replay&&options.outro===undefined){c.globalAlpha=clamp(this.intro,0,1);c.fillStyle='#f2e9d1';c.textAlign='center';c.font='28px BarlowCondensed, Impact, sans-serif';c.fillText(this.level.name.toUpperCase(),w/2,85);c.textAlign='left';c.globalAlpha=1;}
    if(options.menu){c.save();c.setTransform(this.ratio,0,0,this.ratio,0,0);c.translate(this.pixelWidth*.77,this.pixelHeight*.68);const size=Math.min(7,this.pixelHeight/100);c.scale(size,size);this.sprite(-11,-26,1,false,0,{grounded:true,vx:380,stride:time*220},time);c.restore();}
    if(options.outro!==undefined){const t=clamp(options.outro/.36,0,1),bar=h*.095*t*t*(3-2*t);c.fillStyle='#080e0c';c.fillRect(0,0,w,bar);c.fillRect(0,h-bar,w,bar);}
    const black=replay||options.menu?0:blackout(world);if(black>0){c.globalAlpha=black;c.fillStyle='#000';c.fillRect(0,0,w,h);c.globalAlpha=1;}
    this.camera=originalCamera;this.scale=originalScale;
  }
}
