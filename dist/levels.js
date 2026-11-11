const r=(x,y,w,h,kind='stone')=>({x,y,w,h,kind});
const s=(x,y,w,h=14,dir='up')=>({x,y,w,h,dir});
const saw=(x,y,range=50,phase=0,axis='y',period=3.2,r=24)=>({x,y,r,axis,range,period,phase});
const orbit=(x,y,range,phase=0,period=4)=>({...saw(x,y,range,phase,'x',period,23),kind:'orbit'});
const pendulum=(x,y,length,swing=.6,phase=0)=>({x,y,length,swing,phase,period:3.8,r:29,range:length,kind:'pendulum'});
export const LEVELS=[
  {
    id:'ricochet',name:'Ricochet',district:'The loading docks',color:'#b79057',width:1840,height:1150,direction:1,par:18,
    spawn:{x:170,y:1004},goal:r(1740,628,26,32),bandage:r(526,244,20,14),
    solids:[
      r(0,1030,330,120),r(60,480,40,550,'grip'),r(270,650,50,380,'grip'),
      r(400,700,180,32),r(450,280,45,300,'grip'),r(700,500,340,370,'machine'),
      r(1320,440,50,460,'grip'),r(1550,660,290,490),
      r(440,1030,330,120),r(900,1030,270,120),r(1270,1030,250,120),
      r(1120,700,110,24,'crumble'),r(1580,360,120,26,'crumble')
    ],
    spikes:[s(330,1136,110),s(770,1136,130),s(1170,1136,100),s(850,486,56),s(1020,1016,48),s(1390,1016,40)],
    saws:[saw(960,445,62,.3,'x',3.5),saw(825,945,46,1.8,'x',3.2),saw(1440,610,60,1.5,'y',3)],
    arrows:[{x:182,y:830,dir:'up'},{x:368,y:535,dir:'up-right'},{x:590,y:925,dir:'right'},{x:1195,y:530,dir:'right'},{x:1450,y:900,dir:'up-right'}],
  },
  {
    id:'crosscut',name:'Crosscut',district:'Canal works',color:'#849faf',width:1900,height:1270,direction:-1,par:20,
    spawn:{x:1810,y:1124},goal:r(100,678,26,32),
    bandage:r(1000,282,20,14),
    solids:[
      r(1600,1150,300,120),r(1735,820,42,330,'grip'),r(1510,690,45,460,'grip'),r(1320,470,45,560,'grip'),
      r(760,560,420,340,'machine'),r(870,340,300,42,'machine'),r(440,540,45,450,'grip'),r(0,710,280,560),
      r(560,1150,900,120),r(1375,1020,70,20,'crumble'),r(540,820,40,330,'grip'),r(570,440,100,24)
    ],
    spikes:[s(1460,1256,140),s(280,1256,280),s(940,382,145,14,'down'),s(850,546,44),s(1165,1136,48),s(810,1136,44)],
    saws:[saw(1437,770,49,1.1,'x',2.6,22),saw(1040,508,80,2,'x',3.1,21),saw(620,700,90,.8,'y',3.6),saw(995,1000,75,2.5,'y',3.7,22)],
    arrows:[{x:1650,y:965,dir:'up-left'},{x:1435,y:575,dir:'up-left'},{x:1290,y:1085,dir:'left'},{x:680,y:1008,dir:'left'},{x:340,y:610,dir:'left'}]
  },
  {
    id:'needle-thread',name:'Needle Thread',district:'The lift shafts',color:'#a08caf',width:1280,height:1850,direction:1,par:23,
    spawn:{x:610,y:1734},goal:r(1190,188,26,32),bandage:r(300,980,20,14),
    solids:[
      r(240,1760,720,90),r(360,1120,50,600,'grip'),r(360,430,50,510,'grip'),
      r(570,1100,100,620,'machine'),r(570,260,100,630,'machine'),r(865,260,50,1460,'grip'),
      r(230,1040,130,26,'crumble'),r(1050,220,230,1630),r(950,460,70,24,'crumble'),r(745,965,75,20,'crumble')
    ],
    spikes:[s(410,1320,14,94,'right'),s(556,690,14,90,'left'),s(960,1836,80),s(240,1836,120)],
    saws:[saw(750,1420,75,1.1,'y',3.3,22),saw(748,1000,50,2.1,'x',2.8,21),saw(491,1230,50,.2,'x',3.3,20),saw(973,210,55,1.3,'y',3.2,23)],
    arrows:[{x:490,y:1500,dir:'up'},{x:750,y:1550,dir:'up'},{x:620,y:967,dir:'right'},{x:753,y:550,dir:'up'},{x:957,y:340,dir:'up-right'}]
  },
  {
    id:'pendulum',name:'Pendulum',district:'The foundry',color:'#bda06a',width:2200,height:1340,direction:1,par:25,
    spawn:{x:178,y:1094},goal:r(2090,668,26,32),bandage:r(1140,215,20,14),
    solids:[
      r(0,1120,310,220),r(90,530,40,590,'grip'),r(250,740,45,380,'grip'),r(360,900,160,26),
      r(600,500,150,300,'machine'),r(1020,350,170,370,'machine'),r(1450,480,220,330,'machine'),
      r(1850,700,350,640),r(400,1050,260,24,'crumble'),r(820,1040,150,26),r(1160,1050,160,24,'crumble'),r(1470,1010,190,26),r(1750,950,170,24,'crumble'),
      r(1310,250,40,260,'grip')
    ],
    spikes:[s(310,1326,1540),s(665,486,35),s(1510,466,48)],
    saws:[pendulum(855,410,530,.57,.3),pendulum(1310,360,570,.55,2),pendulum(1770,400,480,.6,3.4),orbit(1135,350,76,2.5,4.5)],
    arrows:[{x:191,y:893,dir:'up'},{x:466,y:687,dir:'up-right'},{x:875,y:421,dir:'right'},{x:1000,y:1013,dir:'right'},{x:1730,y:610,dir:'right'}]
  },
  {
    id:'dead-reckoning',name:'Dead Reckoning',district:'The power station',color:'#bb7565',width:2000,height:1600,direction:1,par:30,
    spawn:{x:193,y:1444},goal:r(160,218,26,32),bandage:r(490,552,20,14),
    solids:[
      r(0,1470,500,130),r(100,900,40,570,'grip'),r(320,1120,45,350,'grip'),
      r(680,1000,540,160,'machine'),r(600,1470,1140,130),r(1500,530,50,620,'grip'),r(1690,330,50,1140,'grip'),
      r(620,430,600,150,'machine'),r(560,630,40,520,'grip'),r(920,680,45,230,'grip'),r(1120,600,45,250,'grip'),
      r(60,250,250,40),r(370,650,110,24,'crumble'),r(1320,720,110,26,'crumble'),r(1310,380,100,26,'crumble'),r(400,320,110,24,'crumble')
    ],
    spikes:[s(500,1586,100),s(1550,1586,450),s(845,986,68),s(1050,416,60),s(1550,880,14,78,'right')],
    saws:[orbit(516,735,74,1.2,3.7),saw(980,955,96,.7,'x',2.9),saw(1620,1120,52,1.8,'y',2.8,22),saw(911,1350,120,2,'x',3.4),orbit(730,365,72,.5,4.3),saw(445,225,65,1,'y',3.1)],
    arrows:[{x:230,y:1220,dir:'up'},{x:453,y:949,dir:'up-right'},{x:1380,y:1100,dir:'right'},{x:1620,y:730,dir:'up'},{x:1370,y:310,dir:'left'},{x:388,y:260,dir:'up-left'}]
  },
  {
    id:'warden',name:'The Warden',district:'Warden tower',boss:true,color:'#c96b61',width:3100,height:1800,direction:1,par:15,
    spawn:{x:145,y:1624},goal:r(2935,248,26,32),bandage:r(1790,250,20,14),
    solids:[
      r(0,1650,400,150),r(270,1180,40,470,'grip'),r(560,1080,210,720,'machine'),
      r(960,820,45,700,'grip'),r(1200,1250,240,550),r(1480,630,45,720,'grip'),
      r(1690,360,45,990,'grip'),r(1960,630,260,1170,'machine'),r(2440,260,45,920,'grip'),r(2690,280,410,1520),
      r(80,1350,40,300,'grip'),r(1140,970,110,24,'crumble'),r(1790,860,90,24,'crumble'),r(2310,980,110,24,'crumble')
    ],
    spikes:[s(400,1786,160),s(770,1786,430),s(1440,1786,520),s(2220,1786,470),s(650,1066,40),s(2060,616,48)],
    saws:[saw(850,950,90,1,'y',3.3,22),saw(1280,1200,65,1.7,'x',3.5,22),saw(1565,1000,85,.6,'y',3.6,21),saw(2310,770,100,2,'y',3.8,23)],
    arrows:[{x:200,y:1490,dir:'up'},{x:447,y:1115,dir:'up-right'},{x:824,y:890,dir:'up-right'},{x:1550,y:680,dir:'up'},{x:2310,y:450,dir:'up-right'}],
  }
];
