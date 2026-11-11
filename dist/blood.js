import {sawPosition} from './engine.js';
const inside=(p,r)=>p.x>=r.x&&p.x<=r.x+r.w&&p.y>=r.y&&p.y<=r.y+r.h;
export class BloodLayer{
  constructor(){this.marks=[];this.last=null;}
  add(surface,x,y,w=7,h=4){
    this.marks.push({...surface,x,y,w,h,shade:this.marks.length%3});
    // Keep a bounded paint layer; retries never clear it.
    if(this.marks.length>2400)this.marks.splice(0,120);
  }
  contact(world){
    const p=world.player;if(world.dead||world.complete)return;
    if(this.last&&Math.hypot(p.x-this.last.x,p.y-this.last.y)<7)return;
    this.last={x:p.x,y:p.y};
    if(p.grounded&&Math.abs(p.vx)>15){
      const i=world.platforms.findIndex(r=>!r.gone&&Math.abs(p.y+p.h-r.y)<1&&p.x+p.w>r.x&&p.x<r.x+r.w);
      if(i>=0){const r=world.platforms[i];this.add({type:'solid',index:i},p.x+8-r.x,0,10,3);}
    }else if(p.wall){
      const x=p.x+(p.wall===1?p.w:0),y=p.y+15;
      const i=world.platforms.findIndex(r=>!r.gone&&y>r.y&&y<r.y+r.h&&(Math.abs(x-r.x)<2||Math.abs(x-r.x-r.w)<2));
      if(i>=0){const r=world.platforms[i];this.add({type:'solid',index:i},x-r.x-(p.wall===-1?3:0),y-r.y,4,12);}
    }
  }
  splash(world,surface,x,y){
    if(!surface)return;
    if(surface.type==='saw'){
      const s=world.level.saws[surface.index];
      for(let i=0;i<12;i++){const a=i*2.4,d=5+(i%4)*(s.r/6);this.add(surface,Math.cos(a)*d,Math.sin(a)*d,5+i%4,3+i%3);}
    }else if(surface.type==='spike'){
      const s=world.level.spikes[surface.index];
      for(let i=0;i<9;i++)this.add(surface,Math.max(0,Math.min(s.w-4,x-s.x+(i-4)*6)),Math.max(0,Math.min(s.h-4,y-s.y+(i-4)*3)),5,5);
    }
  }
  catchParticle(world,p){
    const i=world.platforms.findIndex(r=>!r.gone&&inside(p,r));
    if(i>=0){const r=world.platforms[i];this.add({type:'solid',index:i},p.x-r.x,p.y-r.y,p.size+2,p.size*.6+2);return true;}
    const spike=world.level.spikes.findIndex(r=>inside(p,r));
    if(spike>=0){const r=world.level.spikes[spike];this.add({type:'spike',index:spike},p.x-r.x,p.y-r.y,5,4);return true;}
    for(let j=0;j<world.level.saws.length;j++){
      const s=world.level.saws[j],q=sawPosition(s,world.sceneTime);if(Math.hypot(p.x-q.x,p.y-q.y)<s.r){this.add({type:'saw',index:j},(p.x-q.x)*.65,(p.y-q.y)*.65,6,4);return true;}
    }
    return false;
  }
  draw(ctx,world,time,reduced=false){
    for(const m of this.marks){
      const r=m.type==='solid'?world.platforms[m.index]:m.type==='spike'?world.level.spikes[m.index]:world.level.saws[m.index];
      if(!r||r.gone)continue;
      ctx.save();ctx.beginPath();
      if(m.type==='saw'){
        const q=sawPosition(r,time);ctx.translate(q.x,q.y);ctx.rotate(reduced?0:time*7);ctx.arc(0,0,r.r-2,0,Math.PI*2);
      }else{
        ctx.translate(r.x,r.y);
        if(m.type==='solid')ctx.rect(0,0,r.w,r.h);
        else{
          const side=r.dir==='left'||r.dir==='right',length=side?r.h:r.w,depth=side?r.w:r.h,count=Math.floor(length/12);
          const point=(u,v)=>r.dir==='down'?[r.w-u,r.h-v]:r.dir==='left'?[v,r.h-u]:r.dir==='right'?[r.w-v,u]:[u,v];
          for(let i=0;i<count;i++){ctx.moveTo(...point(i*length/count,depth));ctx.lineTo(...point((i+.5)*length/count,0));ctx.lineTo(...point((i+1)*length/count,depth));ctx.closePath();}
        }
      }
      ctx.clip();ctx.globalAlpha=.78;ctx.fillStyle=['#a6292e','#c33832','#dd4a3d'][m.shade];ctx.fillRect(m.x,m.y,m.w,m.h);ctx.fillRect(m.x+2,m.y+m.h-1,Math.max(2,m.w*.35),4);ctx.restore();
    }
  }
}
