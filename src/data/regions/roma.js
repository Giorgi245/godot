import {M,H,P,brazier,vexil,stall,amph,crate,scatter,inR,wob} from './kit.js';
// Rome, 54 BC: the Forum and the edge of the Subura, condensed. The Curia is the one rebuilt by Sulla's son;
// games were still held in temporary wooden arenas.
const ARENA={x0:26,y0:54,x1:38,y1:64};
function mat(x,y){const w=wob(x,y);if(Math.abs(y-47)<1.6||Math.abs(x-52)<1.5&&y>12)return M.ROAD;if(inR(x,y,ARENA.x0,ARENA.y0,ARENA.x1,ARENA.y1))return M.SAND;if(inR(x,y,24,23,50.4,45))return M.FLAG;if(inR(x,y,10,21,60,24)||inR(x,y,40,45,68,68)||inR(x,y,53,20,66,46)||inR(x,y,21,24,25,46))return M.STREET;if(inR(x,y,8,8,68,69)&&w>-.12)return M.DIRT;return M.GRASS}
const buildings=[
 {id:'saturn',k:'temple',x0:22,y0:12,x1:29,y1:20,h:3.8},{id:'basilica',k:'basilica',x0:31.5,y0:13,x1:44,y1:20.4,h:4.4},{id:'curia',k:'curia',x0:46.4,y0:12.5,x1:51,y1:20,h:4.8},
 {id:'castor',k:'temple',x0:12.5,y0:12,x1:19,y1:19.6,h:3.6},{id:'sempronia',k:'basilica',x0:12,y0:26,x1:20.4,y1:42,h:4.2},{id:'carcer',k:'curia',x0:57,y0:14.5,x1:61.5,y1:18.8,h:2.6,plain:1},
 H(56,25,63,32,5.8,4,'x',{shop:1,two:1,id:'ins1'}),H(56,34.4,63,42.6,5,0,'y',{shop:1,two:1,id:'ins2'}),H(42.4,49.6,49.4,55,4.8,5,'y',{shop:1,two:1,id:'subtavern'}),H(42.4,57.4,49,63.4,3.6,3,'x',{two:1,id:'ins3'}),H(54.6,49.6,61.5,55.4,5.6,4,'y',{shop:1,two:1,id:'ins4'}),H(54.6,58,62,64,2.6,1,'x',{id:'domusr'}),H(5,50,13,57,2.7,1,'x',{id:'pompey'}),
 {id:'rn',k:'standN',x0:26,y0:50,x1:38,y1:53.9,h:2.4},{id:'rw',k:'standW',x0:22,y0:54,x1:25.9,y1:64,h:2.4}];
const F=(x0,y0,x1,y1)=>({k:'fence',x0,y0,x1,y1,h:.75});
const props=[P('rostra',38,25.2,6,1.7,.95),P('statue',30,26,.9,.9,2.3),P('statue',33.4,26,.9,.9,2.3,{v:1}),P('statue',46.6,26,.9,.9,2.3,{v:2}),P('hcol',26,38,1,1,5),P('hcol',26,42,1,1,5),P('hcol',48,41.6,1,1,5),P('hcol',48,36.6,1,1,5),P('statue',36,42,.9,.9,2.3,{v:2}),P('statue',41,42,.9,.9,2.3),
 P('fountain',30.6,34,2,1.4,1.3),stall(34.5,37.4,'cloth','#7d2f25'),stall(38.2,37.4,'food','#c79a4b'),stall(41.9,37.4,'pots','#5f7a6a'),stall(44,57.6+7,'food','#a33c2c'),
 vexil(21.4,21),vexil(29.3,21),vexil(45,21.4),vexil(51.2,21.4),vexil(37.4,25.6),vexil(44.4,25.6),brazier(30.2,21.2),brazier(45.7,22),brazier(52.6,45),brazier(25,45),brazier(33.4,64.6),
 {k:'colon',over:1,x0:22,y0:25.4,x1:23.4,y1:43,h:2.8},{k:'porch',ax:'y',over:1,x0:42.6,y0:55,x1:46,y1:56.3,h:2},{k:'porch',ax:'x',over:1,x0:62,y0:58.6,x1:63.3,y1:63.4,h:2},{k:'porch',ax:'x',over:1,x0:13,y0:50.6,x1:14.3,y1:56.4,h:2.1},
 F(26,63.95,29,64.1),F(29,63.95,31,64.1),F(33,63.95,35.5,64.1),F(35.5,63.95,38,64.1),...[54,56.5,59,61.5].map(y=>F(37.95,y,38.1,y+2.5)),
 {k:'aqueduct',x0:4,y0:6,x1:66,y1:7.1,h:5.2},amph(50,56),amph(63.4,33),crate(64,40),crate(50,60),amph(41,36.2),P('cart',64.4,46.5,2,1,.9),P('altar',25.2,21.6,.8,.6,.8)];
export default()=>{const R={id:'roma',size:70,arena:ARENA,mat,buildings,props,amb:'city',spawn:[37,46.9],exits:[[3,47],[67,47],[52,67]],
 places:[{id:'forumr',x:38,y:31},{id:'curia',x:49,y:22},{id:'subura',x:46,y:57.2},{id:'arenar',x:32,y:65.6},{id:'pompey',x:15,y:53},{id:'carcer',x:59,y:20.4}],
 doors:[{x:48.8,y:21,to:'curia'},{x:46.4,y:56,to:'tavern'},{x:59.4,y:19.6,to:'carcer'},{x:62.8,y:61,to:'home',prop:'domusr'},{x:13.8,y:53.4,to:'domus'},{x:25.5,y:19,to:'temple'}],
 lamps:[[59,25.5,1.5,120],[59,42.8,1.5,120],[45,55.6,1.4,130],[57,55.8,1.4,120],[63,61,1.4,90],[14,53,1.4,110]],smoke:[[44,51,6],[58,27,7]]};
 R.trees=scatter(R,41,1200,90,(x,y,r)=>{const e=x<9||y<9||x>66||y>66;return !e&&r()>.05?null:r()<.45?'cypress':r()<.6?'pine':'bush'});return R};
