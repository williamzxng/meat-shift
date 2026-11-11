const r = (x,y,w,h,kind='stone') => ({x,y,w,h,kind});
const spikes = (x,y,w,h=14) => ({x,y,w,h});
export const LEVELS = [
  {
    name: 'The First Cut', subtitle: 'Get a feel for the floor. Then leave it.', lesson: 'Momentum & variable jumps', par: 6,
    tip: 'Hold jump to go higher. Hold Shift to run further.', color: '#d77551', spawn: {x:65,y:454},
    goal: r(899,376,26,32), bandage: r(551,351,20,14),
    solids: [r(0,480,280,60),r(360,448,240,92),r(690,408,270,132)],
    spikes: [spikes(280,526,80),spikes(600,526,90),spikes(492,434,40)], saws: [],
    signs: [{x:70,y:400,text:'A / D  →  MOVE'},{x:220,y:362,text:'HOLD SPACE  ↗'},{x:804,y:312,text:'YOUR FRIEND  →'}]
  },
  {
    name: 'Cling Film', subtitle: 'The only way out is up.', lesson: 'Wall slides & wall jumps', par: 9,
    tip: 'Push into a wall to slide. Tap jump again to kick away.', color:'#a4a66b', spawn:{x:273,y:454},
    goal:r(872,172,26,32),bandage:r(270,204,20,14),
    solids:[r(0,480,420,60),r(180,180,40,300),r(370,280,50,260),r(505,252,150,288),r(745,204,215,336)],
    spikes:[spikes(420,526,85),spikes(655,526,90),spikes(583,238,32)],saws:[],
    signs:[{x:253,y:382,text:'↖ JUMP ↗'},{x:64,y:145,text:'TRUST THE WALL.'}]
  },
  {
    name:'Safety Third', subtitle:'A little patience. A lot of sharp edges.',lesson:'Moving hazards & timing',par:9,
    tip:'Watch a saw’s path. You can wait safely before each jump.',color:'#b68462',spawn:{x:55,y:454},
    goal:r(895,416,26,32),bandage:r(555,300,20,14),
    solids:[r(0,480,230,60),r(320,448,180,92),r(590,408,150,132),r(820,448,140,92)],
    spikes:[spikes(230,526,90),spikes(500,526,90),spikes(740,526,80)],
    saws:[{x:276,y:410,r:24,axis:'y',range:65,period:2.6,phase:0},{x:545,y:370,r:25,axis:'y',range:70,period:3.2,phase:1.8},{x:779,y:360,r:23,axis:'y',range:70,period:2.8,phase:2.4}],
    signs:[{x:60,y:383,text:'LOOK. LEAP. REPEAT.'}]
  },
  {
    name:'Falling Apart',subtitle:'Nothing good lasts forever. Especially the floor.',lesson:'Crumbling platforms',par:8,
    tip:'Cracked platforms fall 0.6 seconds after you land. Keep moving.',color:'#9984bb',spawn:{x:55,y:454},
    goal:r(893,352,26,32),bandage:r(526,274,20,14),
    solids:[r(0,480,205,60),r(275,440,110,24,'crumble'),r(455,396,115,24,'crumble'),r(645,420,100,24,'crumble'),r(820,384,140,156)],
    spikes:[spikes(205,526,615)],saws:[],
    signs:[{x:48,y:380,text:'DON’T GET COMFORTABLE.'},{x:429,y:467,text:'CRACKED = TEMPORARY'}]
  },
  {
    name:'The Last Shift',subtitle:'Everything you learned. One clean run.',lesson:'The final gauntlet',par:14,
    tip:'Climb the first wall, then link your jumps. You’ve got this.',color:'#cc655e',spawn:{x:55,y:454},
    goal:r(902,240,26,32),bandage:r(517,180,20,14),
    solids:[r(0,480,195,60),r(190,332,45,208),r(320,332,120,208),r(510,292,100,24,'crumble'),r(695,320,85,24,'crumble'),r(855,272,105,268)],
    spikes:[spikes(235,526,85),spikes(440,526,415),spikes(392,318,30)],
    saws:[{x:477,y:280,r:23,axis:'y',range:60,period:3,phase:1.5},{x:815,y:258,r:23,axis:'y',range:65,period:2.8,phase:2}],
    signs:[{x:42,y:291,text:'ONE LAST CLIMB.'}]
  }
];
