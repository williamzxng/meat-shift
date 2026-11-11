const r=(x,y,w,h,kind='stone')=>({x,y,w,h,kind});
const s=(x,y,w,h=14,dir='up')=>({x,y,w,h,dir});
const saw=(x,y,range=50,phase=0,axis='y',period=3.2,r=24)=>({x,y,r,axis,range,period,phase});
const orbit=(x,y,range,phase=0,period=4)=>({...saw(x,y,range,phase,'x',period,23),kind:'orbit'});
const pendulum=(x,y,length,swing=.6,phase=0)=>({x,y,length,swing,phase,period:3.8,r:29,range:length,kind:'pendulum'});
export const LEVELS=[
  {
    id:'ricochet',name:'Ricochet',subtitle:'Kick up the slot. Choose your way through.',color:'#b79057',width:1840,height:1150,direction:1,par:18,
    spawn:{x:170,y:1004},goal:r(1740,668,26,32),bandage:r(526,244,20,14),
    solids:[
      r(0,1030,330,120),r(60,480,40,550,'grip'),r(270,650,50,380,'grip'),
      r(400,700,180,32),r(450,280,45,300,'grip'),r(650,470,420,400,'machine'),
      r(1270,400,50,500,'grip'),r(1500,700,340,450),
      r(440,1030,360,120),r(880,1030,290,120),r(1250,1030,250,120),
      r(1100,680,100,24,'crumble'),r(1560,390,140,26,'crumble')
    ],
    spikes:[s(330,1136,110),s(800,1136,80),s(1170,1136,80),s(786,456,74),s(1010,1016,48),s(1360,1016,45)],
    saws:[saw(960,414,70,.3,'x',3.5),saw(810,942,52,1.8,'x',3.2),saw(1390,645,62,1.5,'y',3)],
    signs:[{x:114,y:970,text:'JUMP. JUMP. JUMP.'},{x:346,y:624,text:'↗ UPPER TRANSFER'},{x:469,y:956,text:'→ UNDERPASS'},{x:1070,y:365,text:'HOLD AWAY + JUMP TO LAUNCH'}],
    arrows:[{x:182,y:830,dir:'up'},{x:368,y:535,dir:'up-right'},{x:590,y:925,dir:'right'},{x:1195,y:530,dir:'right'},{x:1450,y:900,dir:'up-right'}],
    lessons:[{x:354,y:807,lines:['← →  /  A D     MOVE','SPACE / ↑       JUMP','HOLD SHIFT      RUN','HOLD JUMP       GO HIGHER']},{x:665,y:331,lines:['WALL + JUMP     CLIMB','AWAY + JUMP     LAUNCH']},{x:902,y:922,lines:['R   RETRY','ESC PAUSE / MAP']}]
  },
  {
    id:'crosscut',name:'Crosscut',subtitle:'Thread the teeth. Or take the long way underneath.',color:'#849faf',width:1900,height:1270,direction:-1,par:20,
    spawn:{x:1810,y:1124},goal:r(100,678,26,32),
    bandage:r(1000,262,20,14),
    solids:[
      r(1600,1150,300,120),r(1735,820,42,330,'grip'),r(1510,690,45,460,'grip'),r(1320,470,45,560,'grip'),
      r(720,540,500,420,'machine'),r(890,320,230,70,'machine'),r(400,580,45,400,'grip'),r(0,710,280,560),
      r(600,1150,870,120),r(1275,1066,70,20,'crumble'),r(600,860,30,290,'grip'),r(550,460,100,24)
    ],
    spikes:[s(1470,1256,130),s(280,1256,320),s(922,390,164,14,'down'),s(832,526,44),s(1165,1136,48),s(810,1136,44)],
    saws:[saw(1437,770,49,1.1,'x',2.6,22),saw(1040,508,80,2,'x',3.1,21),saw(620,700,90,.8,'y',3.6),saw(995,1038,110,2.5,'x',3.7,22)],
    signs:[{x:1620,y:1085,text:'← LAUNCH LEFT'},{x:867,y:293,text:'ROOFTOP / FAST'},{x:822,y:1078,text:'SERVICE TUNNEL / LOW'}],
    arrows:[{x:1650,y:965,dir:'up-left'},{x:1435,y:575,dir:'up-left'},{x:1290,y:1085,dir:'left'},{x:680,y:1008,dir:'left'},{x:340,y:610,dir:'left'}]
  },
  {
    id:'needle-thread',name:'Needle Thread',subtitle:'Two shafts. One crossover. Keep the chain alive.',color:'#a08caf',width:1280,height:1850,direction:1,par:23,
    spawn:{x:610,y:1734},goal:r(1190,218,26,32),bandage:r(300,960,20,14),
    solids:[
      r(240,1760,720,90),r(360,1100,50,620,'grip'),r(360,500,50,440,'grip'),
      r(570,1030,100,690,'machine'),r(570,300,100,590,'machine'),r(830,280,50,1440,'grip'),
      r(230,1020,130,26,'crumble'),r(1040,250,240,1600),r(920,480,70,24,'crumble')
    ],
    spikes:[s(410,1320,14,94,'right'),s(556,690,14,90,'left'),s(960,1836,80),s(240,1836,120)],
    saws:[saw(750,1420,75,1.1,'y',3.3,22),saw(748,1000,50,2.1,'x',2.8,21),saw(491,1230,50,.2,'x',3.3,20),saw(973,210,55,1.3,'y',3.2,23)],
    signs:[{x:425,y:1684,text:'↖ CLOSE QUARTERS'},{x:687,y:1684,text:'SAW SHAFT ↗'},{x:455,y:975,text:'↔ CROSSOVER'},{x:432,y:430,text:'ONE MORE TRANSFER.'}],
    arrows:[{x:490,y:1500,dir:'up'},{x:750,y:1550,dir:'up'},{x:620,y:967,dir:'right'},{x:753,y:550,dir:'up'},{x:957,y:340,dir:'up-right'}]
  },
  {
    id:'pendulum',name:'Pendulum',subtitle:'Ride the upper machinery, or slip beneath the swings.',color:'#bda06a',width:2200,height:1340,direction:1,par:25,
    spawn:{x:178,y:1094},goal:r(2090,668,26,32),bandage:r(1140,215,20,14),
    solids:[
      r(0,1120,310,220),r(90,530,40,590,'grip'),r(250,740,45,380,'grip'),r(360,900,160,26),
      r(590,470,190,300,'machine'),r(1030,360,210,370,'machine'),r(1480,470,170,300,'machine'),
      r(1850,700,350,640),r(400,1050,260,24,'crumble'),r(760,1070,180,26),r(1100,1080,180,24,'crumble'),r(1450,1040,200,26),r(1750,990,170,24,'crumble'),
      r(1350,270,40,260,'grip')
    ],
    spikes:[s(310,1326,1540),s(650,456,45),s(1500,456,44)],
    saws:[pendulum(855,410,530,.57,.3),pendulum(1310,360,570,.55,2),pendulum(1770,400,480,.6,3.4),orbit(1135,350,76,2.5,4.5)],
    signs:[{x:145,y:1055,text:'CHAIN JUMPS'},{x:589,y:412,text:'MACHINE TOPS / FAST'},{x:761,y:1007,text:'LOW BRIDGES / TIMED'}],
    arrows:[{x:191,y:893,dir:'up'},{x:466,y:687,dir:'up-right'},{x:875,y:421,dir:'right'},{x:1000,y:1013,dir:'right'},{x:1730,y:610,dir:'right'}]
  },
  {
    id:'dead-reckoning',name:'Dead Reckoning',subtitle:'Loop around the engine. Or cut straight through its heart.',color:'#bb7565',width:2000,height:1600,direction:1,par:30,
    spawn:{x:193,y:1444},goal:r(160,218,26,32),bandage:r(490,552,20,14),
    solids:[
      r(0,1470,500,130),r(100,900,40,570,'grip'),r(320,1120,45,350,'grip'),
      r(650,1000,600,160,'machine'),r(600,1470,1140,130),r(1500,530,50,620,'grip'),r(1690,330,50,1140,'grip'),
      r(580,400,680,160,'machine'),r(540,600,40,550,'grip'),r(900,660,45,250,'grip'),r(1100,580,45,270,'grip'),
      r(60,250,250,40),r(370,650,110,24,'crumble'),r(1320,720,110,26,'crumble'),r(1310,380,100,26,'crumble')
    ],
    spikes:[s(500,1586,100),s(1550,1586,450),s(845,986,68),s(1050,386,60),s(1550,880,14,78,'right')],
    saws:[orbit(516,735,74,1.2,3.7),saw(980,955,96,.7,'x',2.9),saw(1620,1120,52,1.8,'y',2.8,22),saw(911,1350,120,2,'x',3.4),orbit(730,365,72,.5,4.3),saw(445,225,65,1,'y',3.1)],
    signs:[{x:157,y:1370,text:'ONE LAST RUN.'},{x:610,y:1260,text:'→ OUTER LOOP'},{x:393,y:596,text:'↗ HEART CUT / SHORTCUT'},{x:1539,y:483,text:'↖ TAKE IT HOME'}],
    arrows:[{x:230,y:1220,dir:'up'},{x:453,y:949,dir:'up-right'},{x:1380,y:1100,dir:'right'},{x:1620,y:730,dir:'up'},{x:1370,y:310,dir:'left'},{x:388,y:260,dir:'up-left'}]
  },
  {
    id:'redline',name:'Redline',subtitle:'Beat your rival to the finish. Bring her home.',boss:true,color:'#c96b61',width:3100,height:1400,direction:1,par:11.5,
    spawn:{x:145,y:1224},goal:r(2935,458,26,32),bandage:r(1740,222,20,14),
    solids:[
      r(0,1250,400,150),r(270,930,40,320,'grip'),r(540,810,240,590,'machine'),
      r(940,630,45,500,'grip'),r(1160,920,260,480),r(1460,480,45,550,'grip'),
      r(1640,320,45,710,'grip'),r(1910,500,300,900,'machine'),r(2420,300,45,700,'grip'),r(2690,490,410,910),
      r(80,1000,40,250,'grip'),r(1110,700,110,24,'crumble'),r(1740,590,90,24,'crumble'),r(2290,820,100,24,'crumble')
    ],
    spikes:[s(400,1386,140),s(780,1386,380),s(1420,1386,490),s(2210,1386,480),s(625,796,48),s(2020,486,60)],
    saws:[saw(850,710,60,1,'y',3.3,22),saw(1280,863,65,1.7,'x',3.5,22),saw(1565,710,60,.6,'y',3.6,21),saw(2310,430,85,2,'y',3.8,23)],
    signs:[{x:123,y:1160,text:'NO SECOND PLACE.'},{x:1155,y:667,text:'KEEP THE CHAIN ALIVE'},{x:2685,y:428,text:'BRING HER HOME →'}],
    arrows:[{x:200,y:1100,dir:'up'},{x:447,y:875,dir:'up-right'},{x:824,y:650,dir:'up-right'},{x:1550,y:550,dir:'up'},{x:2260,y:450,dir:'right'}],
    lessons:[{x:333,y:1050,lines:['SHIFT + →    RACE','SPACE        JUMP','BEAT THE RED RIVAL TO HER.']}]
  }
];
