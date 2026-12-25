import {segDist,noise,rng} from '../core/math.js';
// Region 1: the fictional municipium of Vibianum, Campania, 54 BC.
export const SIZE=60;
export const M={GRASS:0,ROAD:1,FLAG:2,DIRT:3,SAND:4,FIELD:5,WATER:6,STREET:7};
export const ARENA={x0:40,y0:42,x1:52,y1:52};
const paths=[[[14.5,22.3],[10.5,18],[6.8,11]],[[34.6,36],[34.6,54.3],[47,54.3]],[[25,43.8],[25,36]],[[25,43.8],[14,43.8]],[[9.6,39],[11,36]],[[45,54.3],[45.5,57.5]]];
export const river=y=>56.2+Math.sin(y*.16)*1.1;
export function matAt(x,y){
  const w=(noise(x*1.7,y*1.7)-.5)*.9;
  if(Math.abs(y-34.5)<1.55+w*.18)return M.ROAD;
  if(Math.abs(x-river(y))<1.7+w*.4)return M.WATER;
  if(x>25&&x<38.6&&y>23.3&&y<33)return M.FLAG;
  if(y>20.9+w*.1&&y<=23.6+w*.1&&x>14&&x<43)return M.STREET;
  if(x>23.5&&x<=25.1&&y>23&&y<33.2)return M.STREET;
  if(x>38.5&&x<40.1&&y>23&&y<33.2)return M.STREET;
  if(x>ARENA.x0&&x<ARENA.x1&&y>ARENA.y0&&y<ARENA.y1)return M.SAND;
  if(x>2+w&&x<13.6+w&&y>42+w&&y<54+w)return M.FIELD;
  if(Math.hypot(x-6.2,y-9)<3+w*1.6)return M.DIRT;
  for(const p of paths)for(let i=1;i<p.length;i++)if(segDist(x,y,p[i-1],p[i])<.75+w)return M.DIRT;
  if(x>17&&x<47&&y>14&&y<44&&noise(x*.8+9,y*.8)>.56)return M.DIRT;
  return M.GRASS;
}
export const buildings=[
 {id:'temple',k:'temple',x0:28.5,y0:14,x1:34.5,y1:20.4,h:3.3},
 {id:'tavern',k:'house',x0:18,y0:15.5,x1:25,y1:20.4,h:2.9,wall:'#d9c3a0',dado:'#8c3326',ridge:'x',door:'y',shop:1,two:1,s:11},
 {id:'domus',k:'house',x0:37,y0:15.5,x1:42.6,y1:20.4,h:2.3,wall:'#e2d6bd',dado:'#6d2f28',ridge:'x',door:'y',s:22},
 {id:'smithy',k:'house',x0:18.5,y0:24,x1:23.4,y1:28.4,h:2.2,wall:'#bda88a',dado:'#6b6055',ridge:'x',door:'x',shop:1,s:33},
 {id:'house1',k:'house',x0:18.5,y0:29.1,x1:23.4,y1:32.5,h:2.1,wall:'#d8b88c',dado:'#a4753c',ridge:'x',door:'x',s:44},
 {id:'insula',k:'house',x0:40.2,y0:24,x1:46,y1:32.4,h:4.6,wall:'#d3b591',dado:'#7d2f25',ridge:'y',door:'y',shop:1,two:1,s:55},
 {id:'house2',k:'house',x0:18,y0:38,x1:23.8,y1:42.6,h:2.3,wall:'#dccab0',dado:'#87402d',ridge:'x',door:'x',s:66},
 {id:'medicus',k:'house',x0:26.4,y0:38,x1:32.2,y1:42.6,h:2.4,wall:'#e0d0ae',dado:'#4f6a5c',ridge:'x',door:'x',s:77},
 {id:'farm',k:'house',x0:4,y0:37.4,x1:9,y1:40.6,h:1.9,wall:'#c4ad88',dado:'#7c7061',ridge:'x',door:'x',s:88},
 {id:'ludus',k:'house',x0:37,y0:55.8,x1:43.4,y1:58.8,h:2.2,wall:'#c9b593',dado:'#6d2f28',ridge:'x',door:'x',s:99},
 {id:'standN',k:'standN',x0:40,y0:38.4,x1:52,y1:41.9,h:2.4},
 {id:'standW',k:'standW',x0:36.4,y0:42,x1:39.9,y1:52,h:2.4},
];
const F=(x0,y0,x1,y1)=>({k:'fence',x0,y0,x1,y1,h:.75});
export const props=[
 ...[40,42,44].map(x=>F(x,51.95,x+2-(x==44?.6:0),52.1)),F(47,51.95,48.5,52.1),F(48.5,51.95,50.3,52.1),F(50.3,51.95,52,52.1),
 ...[42,44,46,48,50].map(y=>F(51.95,y,52.1,y+2)),
 {k:'stall',x0:28,y0:25.6,x1:30.2,y1:26.5,h:1.7,c:'#a33c2c',g:'food'},{k:'stall',x0:32.6,y0:25.6,x1:34.8,y1:26.5,h:1.7,c:'#c79a4b',g:'cloth'},
 {k:'stall',x0:35.6,y0:28.6,x1:37.8,y1:29.5,h:1.7,c:'#6f7f54',g:'pots'},
 {k:'fountain',x0:29.6,y0:29.3,x1:31.6,y1:30.7,h:1.3},{k:'statue',x0:26.2,y0:24.2,x1:27.1,y1:25.1,h:2.3},{k:'statue',v:1,x0:26,y0:31.4,x1:26.9,y1:32.3,h:2.3},{k:'statue',v:2,x0:37.2,y0:31.4,x1:38.1,y1:32.3,h:2.3},{k:'statue',v:1,x0:35.2,y0:20.9,x1:36,y1:21.7,h:2.3},
 {k:'porch',ax:'y',over:1,x0:18,y0:20.4,x1:20.9,y1:21.75,h:2},{k:'porch',ax:'y',over:1,x0:37,y0:20.4,x1:42.6,y1:21.75,h:2},{k:'porch',ax:'x',over:1,x0:23.4,y0:29.1,x1:24.7,y1:32.5,h:1.9},{k:'porch',ax:'x',over:1,x0:32.2,y0:38,x1:33.5,y1:40.0,h:1.95},
 {k:'vexil',x0:29,y0:21,x1:29.25,y1:21.25,h:3},{k:'vexil',x0:34,y0:21,x1:34.25,y1:21.25,h:3},{k:'vexil',x0:18.1,y0:32.3,x1:18.35,y1:32.55,h:3},{k:'vexil',x0:39.4,y0:36.6,x1:39.65,y1:36.85,h:3},{k:'vexil',x0:44.6,y0:53,x1:44.85,y1:53.25,h:3},{k:'vexil',x0:47.7,y0:53,x1:47.95,y1:53.25,h:3},{k:'vexil',x0:25.3,y0:27.2,x1:25.55,y1:27.45,h:3},
 {k:'hcol',x0:33.2,y0:31.4,x1:34.2,y1:32.4,h:4.4},{k:'hcol',x0:29,y0:31.6,x1:30,y1:32.6,h:4.4},
 {k:'colon',over:1,x0:38.7,y0:23.6,x1:40.1,y1:33,h:2.5},
 {k:'aqueduct',x0:15,y0:10.4,x1:53,y1:11.5,h:4.6},{k:'gate',over:1,x0:15.8,y0:31.7,x1:17.3,y1:37.3,h:4},
 {k:'cwall',x0:16.1,y0:24.3,x1:17,y1:31.7,h:2.1},{k:'cwall',x0:16.1,y0:37.3,x1:17,y1:43,h:2},
 {k:'brazier',x0:27.6,y0:21.3,x1:28,y1:21.7,h:.8},{k:'brazier',x0:35,y0:22,x1:35.4,y1:22.4,h:.8},{k:'brazier',x0:17.6,y0:36.4,x1:18,y1:36.8,h:.8},{k:'brazier',x0:44.2,y0:52.4,x1:44.6,y1:52.8,h:.8},
 {k:'ruin',x0:43.5,y0:11.9,x1:46.5,y1:13.9,h:1.6,s:3},{k:'ruin',x0:20.2,y0:45.4,x1:23,y1:47.4,h:1.4,s:8},{k:'ruin',x0:50,y0:26,x1:52.4,y1:28,h:1.5,s:5},{k:'altar',x0:31,y0:22.2,x1:31.8,y1:22.8,h:.8},
 {k:'anvil',x0:24.1,y0:26,x1:24.6,y1:26.4,h:.6},{k:'forge',x0:23.4,y0:24.3,x1:24.2,y1:25.2,h:1},
 {k:'table',x0:19.2,y0:21.4,x1:20.7,y1:22,h:.5},{k:'table',x0:23,y0:21.4,x1:24.5,y1:22,h:.5},
 {k:'amph',x0:25.1,y0:20.7,x1:25.7,y1:21.2,h:.7},{k:'amph',x0:30.5,y0:25.9,x1:31,y1:26.4,h:.7},{k:'amph',x0:35,y0:25.8,x1:35.5,y1:26.3,h:.7},{k:'amph',x0:46.2,y0:31,x1:46.7,y1:31.5,h:.7},
 {k:'crate',x0:23.6,y0:28,x1:24.2,y1:28.5,h:.5},{k:'crate',x0:35.7,y0:26.6,x1:36.3,y1:27.1,h:.5},{k:'crate',x0:9.3,y0:40,x1:9.9,y1:40.5,h:.5},
 {k:'cart',x0:11.6,y0:36.6,x1:13.6,y1:37.6,h:.9},
 {k:'tent',x0:3,y0:6.4,x1:5.4,y1:8.4,h:1.5},{k:'tent',x0:7.2,y0:5.2,x1:9.6,y1:7.2,h:1.5},{k:'fire',x0:6,y0:9.4,x1:6.6,y1:10,h:.3},{k:'chest',x0:4,y0:9.6,x1:4.7,y1:10.1,h:.45},
 {k:'dummy',x0:46.8,y0:56.4,x1:47.1,y1:56.7,h:1.3},{k:'dummy',x0:48.6,y0:57.2,x1:48.9,y1:57.5,h:1.3},
 {k:'parapet',x0:53.8,y0:32.7,x1:59,y1:32.95,h:.55},{k:'parapet',x0:53.8,y0:36.05,x1:59,y1:36.3,h:.55},
 {k:'tomb',x0:12.4,y0:31.2,x1:13.6,y1:32.4,h:1.9},{k:'tomb',x0:9.6,y0:31.4,x1:10.6,y1:32.4,h:1.4},{k:'tomb',x0:49.6,y0:31.2,x1:50.8,y1:32.4,h:1.9},
];
// Trees are scattered deterministically where ground and buildings allow.
export const trees=[];
{const r=rng(777);const all=[...buildings,...props];
 for(let i=0;i<1500&&trees.length<230;i++){const x=1+r()*57,y=1+r()*57,m=matAt(x,y);if(m!==M.GRASS)continue;
  const town=x>16.5&&x<48&&y>13&&y<44;if(town&&r()>.10)continue;
  const wild=x<17&&y<31,edge=x<3||y<3||x>58||y>57;if(!wild&&!edge&&r()>.38)continue;
  if(all.some(b=>x>b.x0-1.1&&x<b.x1+1.1&&y>b.y0-1.1&&y<b.y1+1.1))continue;
  if([[.8,0],[-.8,0],[0,.8],[0,-.8]].some(([a,b])=>matAt(x+a,y+b)!==M.GRASS))continue;
  if(trees.some(t=>Math.hypot(t.x-x,t.y-y)<(wild?1.35:1.8)))continue;
  const q=r();trees.push({x,y,k:wild?(q<.55?'oak':q<.8?'bush':'pine'):town?(q<.6?'cypress':'bush'):(q<.28?'olive':q<.5?'cypress':q<.68?'pine':q<.85?'bush':'oak'),v:Math.floor(r()*3)})}
 for(let y=45;y<54;y+=2.2)trees.push({x:15.2,y,k:'cypress',v:Math.floor(y)%3});}
export const places=[{id:'forum',x:31,y:28.3},{id:'tavern',x:22,y:22.6},{id:'smithy',x:25,y:27.2},{id:'arena',x:46,y:55.2},{id:'medicus',x:33.4,y:41.2},{id:'farm',x:10.6,y:39},{id:'camp',x:8.4,y:14.5,hidden:1}];
