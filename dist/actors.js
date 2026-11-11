export function expression(state={},friend=false,pose=0,time=0){
 const mood=state.mood||(pose===4?'worried':state.vy>500?'scared':state.vy<-80?'surprised':Math.abs(state.vx||0)>100||state.sliding?'goofy':friend?'hopeful':'idle');
 return {mood,blink:(time+(friend?1.7:0))%4.3>4.15,look:Math.abs(state.vx||0)>25?0:Math.round(Math.sin(time*.8+(friend?2:0)))};
}
export function sprite(ctx,x,y,face=1,friend=false,pose=0,state={},time=0,reduced=false){
  const moving=!!state.grounded&&Math.abs(state.vx||0)>25,phase=(state.stride||0)*.09;
  const step=moving?Math.sin(phase):0,bob=reduced?0:moving?-Math.abs(step)*2:Math.sin(time*3)*.5;
  const rival=state.rival,base=friend?'#b5debe':rival?'#b23b50':'#f47453',dark=friend?'#528f7b':rival?'#672c46':'#b33f34',light=friend?'#e1efc6':rival?'#e56a6d':'#ffa17a';
  ctx.save();ctx.translate(Math.round(x)+11,Math.round(y)+26);
  // Feet remain separate from the squash/stretch of the body.
  ctx.fillStyle='#15271f';ctx.fillRect(-11,-5-Math.max(0,step)*5,10,5);ctx.fillRect(2,-5-Math.max(0,-step)*5,10,5);
  ctx.fillStyle=dark;ctx.fillRect(-10,-5-Math.max(0,step)*5,8,4);ctx.fillRect(3,-5-Math.max(0,-step)*5,8,4);
  ctx.translate(0,bob);const squash=pose===1?.8:pose===2?1.12:pose===3?1.05:1;
  ctx.scale(1/squash,squash);if(!reduced)ctx.rotate(pose===3?face*.1:moving?face*.09:pose===4?Math.sin(time*8)*.06:0);
  ctx.fillStyle='#15271f';ctx.fillRect(-14,-29,28,25);ctx.fillRect(-11,-32,22,30);
  ctx.fillStyle=dark;ctx.fillRect(-12,-27,24,23);ctx.fillStyle=base;ctx.fillRect(-11,-30,21,23);ctx.fillStyle=light;ctx.fillRect(-9,-30,16,3);ctx.fillRect(-11,-27,3,7);
  ctx.fillStyle=dark;
  const leftArm=pose===4?-29:pose===3&&face<0?-24:-18+step*4,rightArm=pose===4?-29:pose===3&&face>0?-24:-18-step*4;
  ctx.fillRect(-17,leftArm,5,9);ctx.fillRect(12,rightArm,5,9);ctx.fillStyle=light;ctx.fillRect(-16,leftArm,3,3);ctx.fillRect(13,rightArm,3,3);
  const f=expression(state,friend,pose,time),offset=(face<0?-1:1)+f.look,blink=f.blink,happy=f.mood==='happy',goofy=['goofy','determined'].includes(f.mood),open=['scared','surprised','worried'].includes(f.mood),eyeH=blink?2:7;
  // Wide, level eyes and slightly uneven pupils keep the hero lovably vacant.
  // Running changes his body animation, never adds a permanent scowl.
  ctx.fillStyle='#fff0cb';ctx.fillRect(-8+offset,-21,6,eyeH);ctx.fillRect(3+offset,-21,6,eyeH);
  if(!blink){ctx.fillStyle='#253128';ctx.fillRect(-6+offset,-18,3,4);ctx.fillRect(5+offset,-19,3,5);}
  ctx.fillStyle=friend?'#356353':'#702f2a';
  if(goofy){ctx.fillRect(-2+offset,-10,7,2);}
  else if(happy){ctx.fillRect(-4+offset,-11,9,3);ctx.fillRect(-2+offset,-8,5,2);ctx.fillStyle='#fff0cb';ctx.fillRect(-3+offset,-11,7,1);ctx.fillStyle=friend?'#e0a69a':'#fa9e7c';ctx.fillRect(-9,-14,3,2);ctx.fillRect(7,-14,3,2);}
  else if(open){ctx.fillRect(-1+offset,-11,4,5);ctx.fillStyle='#d68271';ctx.fillRect(offset,-8,2,2);}
  else{ctx.fillRect(-2+offset,-10,6,2);if(friend)ctx.fillRect(-3+offset,-11,1,2);}
  if(friend){ctx.fillStyle='#f0d6ae';ctx.fillRect(-6,-29,12,5);ctx.fillStyle='#d7868d';ctx.fillRect(5,-35,6,5);ctx.fillRect(12,-35,6,5);ctx.fillStyle='#f5c6b0';ctx.fillRect(10,-33,4,4);}
  if(rival){ctx.fillStyle='#e3b866';ctx.fillRect(-12,-26,25,3);ctx.fillStyle='#382b3a';ctx.fillRect(-8,-22,19,3);}
  ctx.restore();
}
export function villain(ctx,x,y,time){
  ctx.save();ctx.translate(x,y+Math.sin(time*8)*2);
  ctx.fillStyle='#e6b66388';ctx.beginPath();ctx.moveTo(-16,17);ctx.lineTo(-8,38+Math.sin(time*27)*6);ctx.lineTo(0,17);ctx.fill();ctx.beginPath();ctx.moveTo(15,17);ctx.lineTo(23,36+Math.cos(time*23)*7);ctx.lineTo(31,17);ctx.fill();
  ctx.fillStyle='#172b27';ctx.fillRect(-32,2,68,17);ctx.fillRect(-24,19,52,5);ctx.fillStyle='#7c727d';ctx.fillRect(-29,3,61,8);ctx.fillStyle='#c8c6b1';ctx.fillRect(-26,3,55,3);ctx.fillStyle='#dd735a';ctx.fillRect(-20,12,8,4);ctx.fillRect(16,12,8,4);
  ctx.fillStyle='#412f46';ctx.fillRect(-12,-19,28,25);ctx.fillStyle='#857181';ctx.fillRect(-9,-18,22,20);ctx.fillStyle='#d0c7b2';ctx.fillRect(-8,-31,20,15);ctx.fillStyle='#2b2837';ctx.fillRect(-9,-24,22,5);ctx.fillStyle='#f27b68';ctx.fillRect(-7,-23,6,2);ctx.fillRect(5,-23,6,2);
  ctx.fillStyle='#202c30';ctx.fillRect(-17,-34,38,5);ctx.fillRect(-9,-47,22,15);ctx.fillStyle='#d4a15b';ctx.fillRect(-9,-36,22,3);ctx.fillStyle='#322a37';ctx.fillRect(-4,-18,12,3);ctx.restore();
}
export function endingPose(level,time,view){
  const g=level.goal,clamp=v=>Math.max(0,Math.min(1,v)),ease=v=>{v=clamp(v);return v*v*(3-2*v);};
  if(level.boss)return {friend:{x:g.x-38*ease(time/.7),y:g.y+3-Math.abs(Math.sin(time*7))*9},villain:{x:g.x+100+time*130,y:g.y-85-time*70},rescued:true,beam:0};
  const direction=g.x>=level.width/2?1:-1,arrive=ease((time-.25)/.7),lift=ease((time-1.05)/.55),flight=Math.max(0,(time-1.65)/.95);
  // Accelerate beyond the current shot; never ease to a visible stop.
  const edge=view?(direction>0?view.x+view.width-g.x:g.x-view.x):900;
  const dx=direction*(Math.max(450,edge)+160)*flight*flight,dy=230*flight*flight;
  return {friend:{x:g.x+2+dx,y:g.y+3-lift*67-dy,face:flight>0?direction:-direction},villain:{x:g.x+direction*200*(1-arrive)+dx,y:g.y-85-dy},rescued:false,beam:time>1&&time<1.7?1:0};
}
