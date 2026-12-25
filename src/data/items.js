// Prices are in asses (as). 1 denarius = 4 sestertii = 16 asses (after c. 141 BC).
// slot w weapon, s shield, a body armour, h helmet, f food, g trade good, q quest, m material
export const ITEMS={
 fists:{slot:'w',cat:'unarmed',dmg:5,time:.52,reach:.62,arc:1.1,sta:7,val:0,hidden:1},
 pugio:{slot:'w',cat:'blade',dmg:9,time:.5,reach:.78,arc:1.2,sta:7,val:160,len:.24,tier:0,model:'blade'},
 gladius:{slot:'w',cat:'blade',dmg:14,time:.66,reach:1.0,arc:1.5,sta:11,val:480,len:.48,tier:0,model:'blade'},
 gladius_fine:{slot:'w',cat:'blade',dmg:17,time:.63,reach:1.02,arc:1.5,sta:10,val:1280,len:.5,tier:1,model:'blade'},
 spatha:{slot:'w',cat:'blade',dmg:18,time:.82,reach:1.24,arc:1.75,sta:15,val:960,len:.68,tier:1,model:'blade'},
 sica:{slot:'w',cat:'blade',dmg:13,time:.58,reach:.92,arc:1.4,sta:9,val:640,len:.42,tier:1,model:'sica',pierceShield:.35},
 hasta:{slot:'w',cat:'polearm',dmg:16,time:.84,reach:1.62,arc:.6,sta:13,val:400,len:1.0,tier:0,model:'spear'},
 securis:{slot:'w',cat:'axe',dmg:21,time:.98,reach:1.0,arc:1.3,sta:18,val:440,len:.56,tier:0,model:'axe',guardBreak:1.7},
 fustis:{slot:'w',cat:'axe',dmg:10,time:.76,reach:.92,arc:1.3,sta:11,val:40,len:.52,tier:0,model:'club',guardBreak:1.3},
 parma:{slot:'s',block:.72,cost:.95,val:240,size:[.2,.2],col:'#8d3427',tier:0},
 scutum:{slot:'s',block:.88,cost:.7,val:520,size:[.21,.36],col:'#9c2f25',tier:0,slow:.94},
 parmula:{slot:'s',block:.7,cost:.85,val:420,size:[.17,.19],col:'#3f5a58',tier:1},
 leather:{slot:'a',prot:.16,val:360,look:'leather',tier:0},
 hamata:{slot:'a',prot:.34,val:1900,look:'mail',tier:1,slow:.95},
 cardio:{slot:'a',prot:.23,val:820,look:'plate',tier:1},
 galea:{slot:'h',prot:.10,val:520,look:'monte',tier:0},
 galea_sam:{slot:'h',prot:.14,val:1100,look:'samnite',tier:2},
 bread:{slot:'f',heal:12,food:35,val:2},stew:{slot:'f',heal:25,food:60,val:6},wine:{slot:'f',heal:8,food:10,sta:1,val:8,good:1},apple:{slot:'f',heal:5,food:12,val:1},
 oil:{slot:'g',val:22,good:1},grain:{slot:'g',val:14,good:1},wool:{slot:'g',val:30,good:1},pottery:{slot:'g',val:18,good:1},
 salve:{slot:'f',heal:45,food:0,val:48},ring:{slot:'g',val:210,tier:2},
 strongbox:{slot:'q',val:0},
};
export const shopStock={
 smith:['pugio','gladius','hasta','securis','spatha','parma','scutum','leather','galea','cardio','gladius_fine','hamata'],
 food:['bread','apple','stew','wine','grain','oil'],goods:['wine','oil','grain','wool','pottery'],medic:['salve'],inn:['bread','stew','wine'],
};
