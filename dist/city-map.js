import {sprite} from './actors.js';
import {canEnterLevel} from './progress.js';
export const MAP_POINTS=[[13,74],[30,67],[39,36],[62,29],[72,63],[88,38]];
const streets=[
 [[130,444],[175,444],[175,402],[300,402]],
 [[300,402],[330,402],[330,318],[275,318],[275,242],[390,216]],
 [[390,216],[420,216],[420,174],[520,174],[620,174]],
 [[620,174],[675,174],[675,265],[600,265],[600,340],[720,378]],
 [[720,378],[810,378],[810,292],[880,292],[880,228]]
];
// Rounded corners are sampled once: road paint and walking use the same line.
function roundPath(points){
 const out=[points[0]];
 for(let i=1;i<points.length-1;i++){
  const a=points[i-1],b=points[i],d=points[i+1],l1=Math.hypot(b[0]-a[0],b[1]-a[1]),l2=Math.hypot(d[0]-b[0],d[1]-b[1]),r=Math.min(17,l1*.3,l2*.3);
  const before=[b[0]+(a[0]-b[0])*r/l1,b[1]+(a[1]-b[1])*r/l1],after=[b[0]+(d[0]-b[0])*r/l2,b[1]+(d[1]-b[1])*r/l2];out.push(before);
  for(let j=1;j<=10;j++){const t=j/10,u=1-t;out.push([u*u*before[0]+2*u*t*b[0]+t*t*after[0],u*u*before[1]+2*u*t*b[1]+t*t*after[1]]);}
 }
 out.push(points.at(-1));return out;
}
export const MAP_ROUTES=streets.map(roundPath);
const points=[MAP_ROUTES[0][0]],stops=[0];let distance=0;
for(const route of MAP_ROUTES){for(const p of route.slice(1)){distance+=Math.hypot(p[0]-points.at(-1)[0],p[1]-points.at(-1)[1]);points.push(p);}stops.push(distance);}
const segments=[];let at=0;for(let i=1;i<points.length;i++){const a=points[i-1],b=points[i],length=Math.hypot(b[0]-a[0],b[1]-a[1]);segments.push({a,b,at,length});at+=length;}
export class MapWalker{
 constructor(index=0){this.distance=stops[index];this.target=index;this.stride=0;this.face=1;this.moving=false;}
 select(index){this.target=Math.max(0,Math.min(5,index));}
 step(dt){const delta=stops[this.target]-this.distance,travel=Math.sign(delta)*Math.min(Math.abs(delta),Math.min(dt,.05)*1250);this.distance+=travel;this.stride+=Math.abs(travel)*.45;this.moving=Math.abs(delta)>.1;const p=this.pose();if(Math.abs(p.dx)>.01)this.face=Math.sign(p.dx)*(travel<0?-1:1);return {...p,face:this.face,moving:this.moving,stride:this.stride};}
 pose(){const s=segments.find(s=>this.distance<=s.at+s.length)||segments.at(-1),t=Math.max(0,Math.min(1,(this.distance-s.at)/s.length));return {x:s.a[0]+(s.b[0]-s.a[0])*t,y:s.a[1]+(s.b[1]-s.a[1])*t,dx:s.b[0]-s.a[0],dy:s.b[1]-s.a[1]};}
 get arrived(){return Math.abs(this.distance-stops[this.target])<.1;}
}
const hash=n=>{const x=Math.sin(n*91.17)*4173.31;return x-Math.floor(x);};
function polygon(c,pts,fill){c.fillStyle=fill;c.beginPath();pts.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.fill();}
function line(c,pts,width,color){c.beginPath();pts.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.lineWidth=width;c.strokeStyle=color;c.lineJoin='round';c.lineCap='round';c.stroke();}
function building(c,b,time){
 const {x,y,w,h=62,depth=24,tone=0}=b,body=['#3e5949','#566153','#555563','#4d6256'][tone],roof=['#92a078','#a6a077','#9d8c97','#839f93'][tone];
 polygon(c,[[x+6,y+7],[x+w+21,y+7],[x+w+36,y+27],[x+22,y+27]],'#132f2b40');
 c.fillStyle=body;c.fillRect(x,y-h,w,h);polygon(c,[[x+w,y-h],[x+w+depth,y-h-depth*.5],[x+w+depth,y-depth*.5],[x+w,y]],'#29473c');
 polygon(c,[[x,y-h],[x+depth,y-h-depth*.5],[x+w+depth,y-h-depth*.5],[x+w,y-h]],roof);
 c.fillStyle='#c8c49a';c.fillRect(x,y-h,w,3);c.fillStyle='#213c32';c.fillRect(x+6,y-7,w-12,7);
 for(let row=0;row<Math.floor((h-18)/18);row++)for(let col=0;col<Math.floor((w-10)/19);col++){c.fillStyle=hash(x+col+row*13)>.27?'#d5bb7e':'#729078';c.fillRect(x+8+col*19,y-h+12+row*18,8,10);c.fillStyle='#3b5943';c.fillRect(x+11+col*19,y-h+12+row*18,2,10);}
 if(b.stack){c.fillStyle='#334d40';c.fillRect(x+w*.55,y-h-48,13,45);c.fillStyle='#b3b48a';c.fillRect(x+w*.55-3,y-h-51,19,5);for(let k=0;k<4;k++){const p=(time*.09+k/4)%1;c.globalAlpha=(1-p)*.14;c.fillStyle='#d6d7ae';c.beginPath();c.ellipse(x+w*.55+7+p*23,y-h-56-p*45,6+p*11,4+p*7,0,0,Math.PI*2);c.fill();}c.globalAlpha=1;}
 if(b.tower){c.fillStyle='#303942';c.fillRect(x+w/2-13,y-h-55,26,52);c.fillStyle='#c58675';c.fillRect(x+w/2-8,y-h-44,16,16);c.fillStyle='#ddc48c';c.fillRect(x+w/2-1,y-h-42,2,11);c.fillRect(x+w/2-1,y-h-33,5,2);polygon(c,[[x+w/2-20,y-h-55],[x+w/2,y-h-77],[x+w/2+20,y-h-55]],'#4d4053');}
}
const blocks=[
 {x:67,y:390,w:92,h:65,stack:true},{x:82,y:504,w:72,h:45},{x:199,y:370,w:104,h:60},
 {x:205,y:487,w:84,h:54},{x:347,y:478,w:83,h:78,stack:true},{x:345,y:374,w:68,h:60,tone:3},
 {x:190,y:287,w:56,h:84,tone:3},{x:303,y:296,w:86,h:52},{x:315,y:185,w:68,h:76,tone:3},
 {x:81,y:195,w:112,h:53},{x:145,y:250,w:71,h:43},{x:546,y:144,w:82,h:64,stack:true},
 {x:705,y:220,w:92,h:63,tone:1},{x:699,y:322,w:70,h:50,tone:1},{x:535,y:318,w:39,h:67,tone:3},
 {x:626,y:455,w:96,h:55,stack:true},{x:757,y:490,w:86,h:68,tone:1},{x:858,y:365,w:72,h:50,tone:2},
 {x:838,y:196,w:90,h:91,tone:2,tower:true},{x:899,y:279,w:42,h:47,tone:2}
];
export function mapActorScale(width,height){const size=Math.max(.85,Math.min(1.7,Math.min(width/1000,height/600)));return {x:size/(width/1000),y:size/(height/600)};}
export function drawCityMap(canvas,save,walker,selected,time,dt,bossCrest){
 const c=canvas.getContext('2d'),box=canvas.getBoundingClientRect(),ratio=Math.min(devicePixelRatio||1,2),pw=Math.round(box.width*ratio),ph=Math.round(box.height*ratio);if(!pw||!ph)return;
 if(canvas.width!==pw||canvas.height!==ph){canvas.width=pw;canvas.height=ph;}c.setTransform(pw/1000,0,0,ph/600,0,0);c.imageSmoothingEnabled=false;
 const sky=c.createLinearGradient(0,0,0,600);sky.addColorStop(0,'#27473e');sky.addColorStop(.5,'#6a8269');sky.addColorStop(1,'#294e46');c.fillStyle=sky;c.fillRect(0,0,1000,600);
 // The far city is deliberately subdued, behind the raised district and canal.
 for(let i=0;i<26;i++){const x=i*43-15,h=20+hash(i)*60;c.fillStyle=i%2?'#436354':'#3b5b4f';c.fillRect(x,95-h,36,h+80);}
 polygon(c,[[35,142],[96,97],[910,84],[972,150],[978,519],[900,562],[105,554],[30,502]],'#1a3c36');
 polygon(c,[[35,126],[96,81],[910,68],[972,134],[978,503],[900,546],[105,538],[30,486]],'#6b7d5e');
 polygon(c,[[41,126],[100,88],[908,75],[965,137],[970,499],[896,537],[107,530],[38,481]],'#8a9571');
 // Courtyards, loading bays and a single continuous canal.
 for(const b of blocks){c.fillStyle='#6f815f';c.fillRect(b.x-9,b.y-15,b.w+39,35);}
 const canal=[[468,79],[468,270],[501,308],[501,420],[552,462],[552,546]];line(c,canal,62,'#36594d');line(c,canal,49,'#b2b68a');line(c,canal,41,'#3a716d');line(c,canal,24,'#538781');
 for(let i=0;i<25;i++){const y=(i*21+time*8)%470+78,x=y<283?468:y<433?501:552;c.fillStyle='#b9d2ab44';c.fillRect(x-12+(i%3)*6,y,9,2);}
 // Secondary streets end at actual loading bays, and meet the main route.
 for(const p of [[[130,444],[130,500]],[[175,402],[175,350]],[[300,402],[396,402],[396,468]],[[275,242],[190,242]],[[620,174],[620,120]],[[675,265],[765,265]],[[720,378],[720,466]],[[880,292],[935,292]]]){line(c,p,25,'#bec298');line(c,p,19,'#536b55');}
 for(let i=0;i<MAP_ROUTES.length;i++){const p=MAP_ROUTES[i],open=canEnterLevel(save,i+1);line(c,p,30,'#344f3c44');line(c,p,24,'#c0c39b');line(c,p,17,open?'#6f7054':'#697b5c');c.setLineDash([3,9]);line(c,p,2,open?'#eed398':'#a3b089');c.setLineDash([]);}
 // The bridge deck and parapets cross the same canal and exact walking line.
 c.fillStyle='#4d5140';c.fillRect(438,158,61,35);for(let x=440;x<498;x+=8){c.fillStyle='#c5b481';c.fillRect(x,160,6,28);}c.fillStyle='#354c3c';c.fillRect(436,155,65,5);c.fillRect(436,190,65,5);c.fillStyle='#dbca98';c.fillRect(436,154,65,2);
 for(const [x,y] of [[176,442],[329,380],[274,284],[421,205],[674,238],[600,307],[808,346],[879,275]]){c.fillStyle='#3b5040';c.fillRect(x-4,y-27,3,26);c.fillStyle='#f1d798';c.fillRect(x-8,y-31,11,6);c.fillStyle='#ddcd8622';c.beginPath();c.ellipse(x,y,14,5,0,0,Math.PI*2);c.fill();}
 walker.select(selected);const p=walker.step(dt);
 const drawWalker=()=>{const scale=mapActorScale(box.width,box.height);c.save();c.translate(p.x,p.y);c.scale(scale.x,scale.y);c.fillStyle='#1d3c2b88';c.beginPath();c.ellipse(0,2,14,5,0,0,Math.PI*2);c.fill();sprite(c,-11,-26,p.face,false,0,{grounded:true,vx:p.moving?250:0,stride:p.stride,mood:'goofy'},time);c.restore();};
 // Sort by the ground contact point so alleyways occlude the walker naturally.
 const crest={y:MAP_POINTS[5][1]*6,draw:()=>{if(!bossCrest?.complete||!bossCrest.naturalWidth)return;const size=box.width<=650?43:56;c.save();c.translate(MAP_POINTS[5][0]*10,MAP_POINTS[5][1]*6);c.scale(1000/box.width,600/box.height);c.fillStyle='#183226';c.fillRect(-size/2,-size+6,size,size);c.drawImage(bossCrest,-size/2,-size+2,size,size);c.restore();}};
 [...blocks.map(b=>({y:b.y,draw:()=>building(c,b,time)})),crest,{y:p.y,draw:drawWalker}].sort((a,b)=>a.y-b.y).forEach(item=>item.draw());
 // Warehousing details have ground shadows rather than floating over the map.
 for(const [x,y] of [[60,455],[228,518],[387,509],[659,485],[922,431]]){c.fillStyle='#263f3240';c.fillRect(x+4,y+5,25,14);c.fillStyle='#857552';c.fillRect(x,y-12,22,22);c.strokeStyle='#bca475';c.lineWidth=2;c.strokeRect(x+2,y-10,18,18);c.beginPath();c.moveTo(x+2,y-10);c.lineTo(x+20,y+8);c.stroke();}
 const vignette=c.createLinearGradient(0,0,0,600);vignette.addColorStop(0,'#18362f55');vignette.addColorStop(.3,'#18362f00');vignette.addColorStop(.8,'#18362f00');vignette.addColorStop(1,'#18362faa');c.fillStyle=vignette;c.fillRect(0,0,1000,600);
}
