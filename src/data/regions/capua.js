import {M,H,P,brazier,vexil,stall,amph,crate,scatter,inR,wob,onPath} from './kit.js';
// Capua: rich Campanian city, famous for gladiator schools, perfume and an early stone amphitheatre.
const ARENA={x0:33,y0:36,x1:47,y1:48};
function mat(x,y){const w=wob(x,y);if(Math.abs(x-28)<1.5+w*.15)return M.ROAD;if(Math.abs(y-24.6)<1.4+w*.1&&x>10&&x<52)return M.ROAD;if(inR(x,y,33,36,47,48))return M.SAND;if(inR(x,y,30,26,48,31.6)||inR(x,y,12,11,48,23))return M.FLAG;if(inR(x,y,11,29,24,50))return M.SAND;if(onPath([[[29,33.4],[31,51],[42,51]]],x,y,1+w))return M.DIRT;if(inR(x,y,49,28,57,52))return M.FIELD;return inR(x,y,9,8,52,54)&&w>0?M.DIRT:M.GRASS}
const buildings=[{id:'diana',k:'temple',x0:33,y0:10,x1:39,y1:16.8,h:3.4},H(12,9.6,19,16,3.4,0,'y',{two:1,shop:1,id:'ctavern'}),H(21,9.6,26,16,2.6,1,'y',{id:'cdomus'}),H(41,10,48,16.4,2.8,5,'y',{shop:1,id:'perfume'}),
 H(6,28,10.6,44,2.6,4,'x',{id:'cells'}),H(11,46.6,22,51.6,2.6,2,'x',{id:'cludus'}),H(49,18.4,55,23.4,2.4,3,'x',{id:'cfarm'}),
 {id:'cn',k:'standN',x0:33,y0:32.4,x1:47,y1:35.9,h:2.8,st:1},{id:'cw',k:'standW',x0:29.4+.1,y0:36,x1:32.9,y1:48,h:2.8,st:1}];
const props=[P('parapet',33,48,6,.3,.8),P('parapet',41,48,6,.3,.8),P('parapet',47,36,.3,6,.8),P('parapet',47,42,.3,6.3,.8),
 ...[31,33.5,36].flatMap(y=>[P('dummy',14,y,.3,.3,1.3),P('dummy',18.4,y+1,.3,.3,1.3)]),P('palis',11.6,28.4,12.6,.3,1.2,{low:1}),
 stall(31.4,27.4,'cloth','#8b5a86'),stall(35,27.4,'food','#a33c2c'),stall(38.6,27.4,'pots','#c79a4b'),stall(42.2,27.4,'cloth','#5f7a6a'),P('fountain',30.6,19.6,2,1.4,1.3),P('statue',36,20.4,.9,.9,2.3,{v:2}),P('statue',24,20,.9,.9,2.3,{v:1}),P('hcol',41,20,1,1,4.4),
 {k:'porch',ax:'y',over:1,x0:41.4,y0:16.4,x1:47.6,y1:17.7,h:2},{k:'porch',ax:'y',over:1,x0:12.4,y0:16,x1:15.6,y1:17.3,h:2},{k:'porch',ax:'x',over:1,x0:22,y0:47,x1:23.3,y1:51,h:2},
 vexil(32.4,17.6),vexil(39.4,17.6),vexil(38.8,48.6),vexil(41,48.6),vexil(24,29),brazier(33,17.8),brazier(38.7,17.8),brazier(39,49),brazier(24.4,47),amph(19.6,16.6),amph(48.6,17),crate(49,24.2),P('table',16.2,17.4,1.5,.6,.5),P('cart',50.5,25.5,2,1,.9)];
export default()=>{const R={id:'capua',size:60,arena:ARENA,mat,buildings,props,amb:'town',spawn:[28,27.5],exits:[[28,57.5],[28,2.4]],
 places:[{id:'seplasia',x:38,y:29.6},{id:'arenac',x:40,y:50.4},{id:'ludusc',x:24.4,y:44},{id:'tavern',x:17,y:18.6},{id:'forumc',x:33.6,y:21.8}],
 doors:[{x:16.2,y:16.9,to:'tavern'},{x:36,y:15.7,to:'temple'},{x:55.5,y:20.8,to:'home',prop:'cfarm'},{x:23.4,y:16.5,to:'domus'}],
 lamps:[[14,16.6,1.5,120],[44,17,1.5,120],[23,48.6,1.4,100],[24,16.8,1.4,90]],smoke:[[14,11,4.5]]};
 R.trees=scatter(R,58,1300,150,(x,y,r)=>{const e=x<8||y<8||x>53||y>53;if(!e&&r()>.12)return null;const q=r();return q<.35?'olive':q<.6?'cypress':q<.8?'pine':'bush'});return R};
