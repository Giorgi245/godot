import {M,H,P,brazier,vexil,stall,amph,crate,scatter,inR,wob} from './kit.js';
// Puteoli: the great harbour of Campania, where eastern goods and grain come ashore.
const pier=(x,y)=>inR(x,y,17,37,20,53)||inR(x,y,34,37,37,55)||inR(x,y,30,46,34.1,48);
function mat(x,y){const w=wob(x,y);if(pier(x,y))return M.WOOD;if(y>38.6+(x<13?w*1.4-2:0))return M.WATER;if(y>36.4&&x>13)return M.FLAG;if(x<13+w&&y>31+w)return M.SAND;if(Math.abs(y-24)<1.5||Math.abs(x-28)<1.4&&y<37)return M.ROAD;if(inR(x,y,13,33,56,37))return M.STREET;if(inR(x,y,30,25,44,32.4))return M.FLAG;return inR(x,y,10,9,54,34)&&w>-.2?M.DIRT:M.GRASS}
const buildings=[{id:'serapis',k:'temple',x0:32,y0:12.6,x1:38,y1:19.4,h:3.3},H(12,14,20,20.4,3.4,5,'y',{shop:1,two:1,id:'ptavern'}),H(41,13,47,20,2.6,1,'y',{id:'pdomus'}),
 H(12.6,26.4,20,31.6,2.8,2,'x',{id:'horrea1'}),H(46,26,55,32,2.8,2,'y',{id:'horrea2'}),H(21.6,26.4,26.2,31.8,2.2,3,'x',{id:'pshop'}),H(49.6,14,55,20.4,4,4,'y',{two:1,shop:1,id:'pins'})];
const props=[P('ship',21.6,40.6,3.2,9,2.6,{flat:0}),P('ship',38.4,41,3.6,11,3,{big:1}),P('ship',13,42,2.4,6.4,2,{small:1}),P('crane',32.4,37.4,.8,.8,3.6),P('crane',21,37.2,.8,.8,3.6),
 stall(31,27,'food','#4f7a86'),stall(34.6,27,'cloth','#8b5a86'),stall(38.2,27,'pots','#a33c2c'),stall(31,30.4,'food','#c79a4b'),stall(38.2,30.4,'cloth','#7d2f25'),P('statue',35.6,29.8,.9,.9,2.3,{v:2}),
 P('colon',42.6,25.2,1.4,7,2.5,{over:1}),amph(17.2,38),amph(24,37),amph(25,37.4),amph(35.2,44),amph(45,33.4),amph(46.4,33.6),crate(23,34.2),crate(23.8,34.6),crate(48,34),crate(36.2,50),crate(17.4,48),P('sacks',26.6,34,1.4,.9,.6),P('sacks',50,33.2,1.4,.9,.6),P('sacks',35,51.6,1.4,.9,.6),
 {k:'porch',ax:'y',over:1,x0:12.4,y0:20.4,x1:16.2,y1:21.7,h:2},vexil(31.4,20),vexil(38.4,20),brazier(29.8,33.4),brazier(44.6,33.6),brazier(17.2,52),brazier(34.3,54),P('nets',6,33,2.4,1.4,.6),P('boat',3.4,35.2,2.6,1.1,.5),P('boat',8.6,34.4,2.6,1.1,.5),P('table',18,21.4,1.5,.6,.5)];
export default()=>{const R={id:'puteoli',size:58,mat,buildings,props,sea:1,amb:'port',spawn:[28,25.4],exits:[[28,2.4],[2.4,24],[55.6,24]],dock:[35.4,52.4],
 places:[{id:'macellum',x:36,y:28.8},{id:'harbour',x:27,y:35.4},{id:'pier',x:35.4,y:50},{id:'tavern',x:17.6,y:23}],
 doors:[{x:15.6,y:21.2,to:'tavern'},{x:35,y:18.3,to:'temple'},{x:26.8,y:29,to:'home',prop:'pshop'},{x:43.8,y:20.6,to:'domus'}],
 lamps:[[15,20.9,1.5,120],[52,20.9,1.5,110],[27,29,1.4,90],[36,32,1.4,110]],smoke:[[14,16,4.5]]};
 R.trees=scatter(R,73,1200,110,(x,y,r)=>{const e=x<9||y<9||x>56;if(!e&&r()>.12)return null;const q=r();return q<.4?'pine':q<.65?'cypress':q<.85?'olive':'bush'});return R};
