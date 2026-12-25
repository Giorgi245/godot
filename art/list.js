// Lists every distinct object of all maps for the renderer: node art/list.mjs
globalThis.window=globalThis;globalThis.document={createElement:()=>({getContext:()=>({})}),getElementById:()=>null};
import fs from 'fs';import {REGIONS} from '../src/data/map.js';import {ROOMS} from '../src/data/regions/rooms.js';import {road,field} from '../src/data/regions/wild.js';import {artKey,norm} from '../src/world/artkey.js';
const L={},W={},add=(R,id)=>{const B=[...R.buildings,...R.props];for(const b of B)L[artKey(b)]=norm(b);if(id)W[id]={size:R.size,b:B.map(b=>({...b})),t:R.trees}};
for(const r in REGIONS)add(REGIONS[r](),r);for(const r in ROOMS)add(ROOMS[r]());for(const t of['wood','hill','coast','sea'])for(let s=1;s<60;s++)add(road(s,t));for(let s=1;s<9;s++)for(const g of[null,{att:0},{att:1}])add(field(s,g||undefined));
for(const t of['oak','pine','olive','cypress','fir','palm','bush'])for(let v=0;v<3;v++)L['tree_'+t+v]={k:'tree',t,v,x0:0,y0:0,x1:0,y1:0,h:3,s:v*31+t.length*7};
fs.writeFileSync(process.argv[2],JSON.stringify({L,W}));console.log(Object.keys(L).length,'pictures');
