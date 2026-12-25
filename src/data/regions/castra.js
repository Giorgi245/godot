import {M,H,P,brazier,vexil,stall,amph,crate,scatter,inR,wob,onPath} from './kit.js';
import {rng} from '../../core/math.js';
// A legionary camp near Ravenna, in Caesar's province of Cisalpine Gaul: ditch, rampart, straight streets.
const river=y=>55+Math.sin(y*.13)*1.2;
function mat(x,y){const w=wob(x,y);if(Math.abs(x-river(y))<1.5+w*.4&&Math.abs(y-30)>1.6)return M.WATER;if(Math.abs(y-30)<1.5+w*.2)return x>10&&x<50?M.DIRT:M.ROAD;if(Math.abs(x-30)<1.5+w*.2)return M.DIRT;if(inR(x,y,33,34,48,48))return M.SAND;if(inR(x,y,10,10,50,50)&&w>-.25)return M.DIRT;return M.GRASS}
const r=rng(3),tents=[];for(const y of[13,16.4,34,37.4,40.8,44.2])for(const x of[12.4,15.8,19.2,22.6])if(!(y<20&&x>20))tents.push(P('tent',x,y,2.4,2,1.5,{mil:1}));for(const y of[13,16.4,19.8,23.2])for(const x of[37,40.4,43.8])tents.push(P('tent',x,y,2.4,2,1.5,{mil:1}));
const wall=[];const pal=(x,y,w,d)=>wall.push(P('palis',x,y,w,d,1.9));for(const y of[10,49.6]){pal(10,y,9,.4);pal(19,y,8.6,.4);pal(32.4,y,8.6,.4);pal(41,y,9,.4)}for(const x of[9.8,49.8]){pal(x,10.4,.4,8.6);pal(x,19,.4,8.6);pal(x,32.4,.4,8.6);pal(x,41,.4,8.6)}
const buildings=[P('tent',25.6,17,8.6,6.4,3.2,{mil:1,big:1,id:'praet'}),P('tent',17,20.6,4.6,3.4,2.1,{mil:1,id:'valet'})];
const props=[...tents,...wall,P('tower',26,8.6,2,2,4.2),P('tower',32.4,8.6,2,2,4.2),P('tower',8.6,26,2,2,4.2),P('tower',8.6,32.4,2,2,4.2),P('tower',49.6,26,2,2,4.2),P('tower',49.6,32.4,2,2,4.2),
 vexil(25,24.4),vexil(34.8,24.4),P('aquila',29.6,25,.4,.4,3.4),brazier(26.4,25),brazier(33.2,25),brazier(27.6,48),brazier(12,28),brazier(47.6,28),P('altar',30,26.4,.8,.6,.8),
 ...[36,39.4,42.8].flatMap(y=>[P('dummy',46,y,.3,.3,1.3),P('dummy',35,y,.3,.3,1.3)]),crate(22.4,24.4),crate(23.2,24.8),amph(16.4,25),P('sacks',18.4,25,1.4,.9,.6),P('fire',14.4,31.6+1,.6,.6,.3),P('fire',42,27.6,.6,.6,.3),P('fire',21.6,33,.6,.6,.3),P('cart',12,24.6,2,1,.9),P('forge',44.6,31.9,.8,.9,1),P('anvil',46,32.4,.5,.4,.6),
 P('parapet',52.6,28.2,5,.25,.55),P('parapet',52.6,31.6,5,.25,.55)];
export default()=>{const R={id:'castra',size:60,mat,buildings,props,river,amb:'camp',cold:1,spawn:[30,47],exits:[[30,57.6],[30,2.4],[2.4,30]],
 places:[{id:'praetorium',x:30,y:27.6},{id:'drill',x:40,y:35.4},{id:'smithc',x:45.4,y:33.6}],doors:[],lamps:[[14.7,32.9,.4,190],[42.3,27.9,.4,190],[21.9,33.3,.4,190],[30,22,1,160]],smoke:[[14.7,32.9,1],[42.3,27.9,1]]};
 R.trees=scatter(R,99,1700,190,(x,y,r)=>{if(inR(x,y,6,6,54,54))return null;const q=r();return q<.6?'oak':q<.8?'pine':'bush'},()=>1.5);return R};
