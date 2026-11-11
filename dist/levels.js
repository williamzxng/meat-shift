const r=(x,y,w,h,kind='stone')=>({x,y,w,h,kind});
const spikes=(x,y,w,h=14)=>({x,y,w,h});
const saw=(x,y,range=50,phase=0,axis='y',period=3.2)=>({x,y,r:24,axis,range,period,phase});
export const LEVELS=[
  {
    id:'higher-ground',name:'Higher Ground',subtitle:'Find your feet. Then leave the ground.',color:'#bd895d',width:2200,height:1060,direction:1,par:18,
    spawn:{x:80,y:874},goal:r(2090,278,26,32),bandage:r(1190,430,20,14),
    solids:[r(0,900,340,160),r(440,810,210,250),r(740,710,210,350),r(1040,610,210,450),r(1330,510,210,550),r(1620,410,210,650),r(1900,310,300,750)],
    spikes:[spikes(340,1046,100),spikes(650,1046,90),spikes(950,1046,90),spikes(1250,1046,80),spikes(1540,1046,80),spikes(1830,1046,70)],saws:[],
    signs:[{x:85,y:825,text:'A / D  MOVE     SPACE  JUMP'},{x:500,y:745,text:'HOLD JUMP TO REACH HIGHER'},{x:1070,y:555,text:'SHIFT TO RUN   ↗'},{x:1930,y:250,text:'YOU MADE IT. →'}],
    arrows:[{x:315,y:820,dir:'up-right'},{x:930,y:620,dir:'up-right'},{x:1530,y:420,dir:'up-right'}]
  },
  {
    id:'wrong-way',name:'Wrong Way',subtitle:'Some shifts go in the other direction.',color:'#839eab',width:2460,height:1060,direction:-1,par:22,
    spawn:{x:2330,y:874},goal:r(85,328,26,32),bandage:r(1550,540,20,14),
    solids:[r(2140,900,320,160),r(1810,810,220,250),r(1480,720,220,340),r(1150,630,220,430),r(820,540,220,520),r(490,450,220,610),r(0,360,390,700)],
    spikes:[spikes(2030,1046,110),spikes(1700,1046,110),spikes(1370,1046,110),spikes(1040,1046,110),spikes(710,1046,110),spikes(390,1046,100)],
    saws:[saw(1757,790,44,1.3),saw(766,545,55,2.2)],
    signs:[{x:2180,y:815,text:'← THE EXIT IS THAT WAY'},{x:1170,y:570,text:'MAKE YOUR OWN MOMENTUM.'},{x:140,y:300,text:'← CLOCK OUT'}],
    arrows:[{x:2080,y:770,dir:'up-left'},{x:1430,y:590,dir:'up-left'},{x:760,y:410,dir:'up-left'}]
  },
  {
    id:'chimney',name:'The Chimney',subtitle:'Up is a direction. Walls are a route.',color:'#a98f68',width:1120,height:2240,direction:1,par:28,
    spawn:{x:430,y:2054},goal:r(1040,198,26,32),bandage:r(455,1125,20,14),
    solids:[r(0,2080,1120,160),r(250,220,60,1860),r(590,450,60,1630),r(310,1290,90,26),r(720,340,160,36),r(940,230,180,2010)],
    spikes:[spikes(680,2226,260)],saws:[saw(334,1670,48,0),saw(566,920,45,1.1)],
    signs:[{x:350,y:1995,text:'PUSH INTO THE WALL. JUMP AGAIN.'},{x:345,y:1535,text:'A LITTLE GRIP. A LOT OF LIFT.'},{x:346,y:740,text:'KEEP CLIMBING.'}],
    arrows:[{x:460,y:1830,dir:'up'},{x:460,y:1400,dir:'up'},{x:460,y:1040,dir:'up'},{x:680,y:370,dir:'up-right'}]
  },
  {
    id:'switchback',name:'Switchback',subtitle:'Follow the climb. Then turn it around.',color:'#9d86b5',width:2160,height:1730,direction:1,par:36,
    spawn:{x:70,y:1544},goal:r(130,218,26,32),bandage:r(1970,710,20,14),
    solids:[r(0,1570,300,160),r(400,1460,200,270),r(700,1350,200,380),r(1000,1240,200,490),r(1300,1130,200,600),r(1600,1020,200,710),r(1880,910,280,820),r(1580,800,180,30),r(1280,690,190,28,'crumble'),r(980,580,190,30),r(680,470,190,28,'crumble'),r(380,360,190,30),r(50,250,220,30)],
    spikes:[spikes(300,1716,100),spikes(600,1716,100),spikes(900,1716,100),spikes(1200,1716,100),spikes(1500,1716,100),spikes(1800,1716,80)],
    saws:[saw(935,1315,40,1.8),saw(1225,615,42,2.3)],
    signs:[{x:70,y:1485,text:'FOLLOW THE LIGHT.'},{x:1860,y:845,text:'NOW HEAD BACK. ↖'},{x:1030,y:520,text:'DON’T GET COMFORTABLE.'}],
    arrows:[{x:340,y:1450,dir:'up-right'},{x:1260,y:1120,dir:'up-right'},{x:2040,y:810,dir:'up-left'},{x:1500,y:680,dir:'up-left'},{x:590,y:350,dir:'up-left'}]
  },
  {
    id:'overtime',name:'Overtime',subtitle:'Across the rooftops. Above the noise.',color:'#c17762',width:2640,height:2030,direction:1,par:38,
    spawn:{x:70,y:1824},goal:r(1510,238,26,32),bandage:r(2370,480,20,14),
    solids:[r(0,1850,320,180),r(400,1500,55,530),r(570,1430,190,600),r(850,1310,190,720),r(1150,1180,190,28,'crumble'),r(1440,1050,190,980),r(1730,920,190,28,'crumble'),r(2020,790,190,1240),r(2310,660,330,1370),r(2040,530,170,30),r(1750,400,180,28,'crumble'),r(1440,270,200,35)],
    spikes:[spikes(320,2016,80),spikes(455,2016,115),spikes(760,2016,90),spikes(1040,2016,400),spikes(1630,2016,390),spikes(2210,2016,100)],
    saws:[saw(805,1410,58,2),saw(1388,1125,48,.8),saw(1975,570,40,2.4)],
    signs:[{x:64,y:1730,text:'WALLS ARE JUST ANOTHER WAY UP.'},{x:2350,y:590,text:'↖ ONE LAST TURN.'},{x:1455,y:205,text:'END OF THE LINE.'}],
    arrows:[{x:355,y:1690,dir:'up'},{x:1090,y:1240,dir:'up-right'},{x:1970,y:830,dir:'up-right'},{x:2420,y:550,dir:'up-left'},{x:1690,y:290,dir:'up-left'}]
  }
];
