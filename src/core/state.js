import {ITEMS} from '../data/items.js';
export const VERSION=1;
export const G={S:null,player:null,actors:[],mode:'title',fight:null,cam:{x:31,y:28,z:Math.min(innerWidth,innerHeight)<500?.88:1.15,ox:0,oy:0,shake:0},fx:[],msg:null,time:0,paused:false,near:null,weather:0,opt:{lang:'ru',vol:.7,music:.5,q:2,hints:1}};
let uid=1;
export function newState(name){return{v:VERSION,name:name||'Marcus',min:7*60+30,x:26.6,y:31.8,a:-.6,hp:100,food:70,money:64,inv:[],eq:{},skills:{blade:5,polearm:5,axe:5,unarmed:8,shield:5,athletics:8,trade:5,speech:5},q:{},flags:{},rep:{town:0,arena:0},att:{},market:{wine:20,oil:20,grain:20,wool:20,pottery:20},event:null,inj:{arm:0,leg:0},seen:{forum:1},uid:1,arena:{wins:0,losses:0,next:0},log:[]}}
export const hour=()=>G.S.min/60%24, day=()=>Math.floor(G.S.min/1440)+1;
export const stack=id=>'fgq'.includes(ITEMS[id].slot);
export function give(id,n=1,dur=100){const S=G.S;if(stack(id)){const e=S.inv.find(i=>i.id===id);if(e){e.n+=n;return e}}const e={u:S.uid++,id,n,dur};S.inv.push(e);return e}
export function take(id,n=1){const S=G.S,e=S.inv.find(i=>i.id===id);if(!e||e.n<n)return false;e.n-=n;if(e.n<=0)remove(e);return true}
export function remove(e){const S=G.S;S.inv=S.inv.filter(i=>i!==e);for(const k in S.eq)if(S.eq[k]===e.u)delete S.eq[k]}
export const has=id=>G.S.inv.find(i=>i.id===id)?.n||0;
export const equipped=k=>G.S.inv.find(i=>i.u===G.S.eq[k]);
export function equip(e){const k=ITEMS[e.id].slot;if(G.S.eq[k]===e.u)delete G.S.eq[k];else G.S.eq[k]=e.u;syncGear()}
export function syncGear(){const p=G.player;if(!p)return;const L=G.fight?.loan;p.weapon=equipped('w')?.id||(L?'gladius':'fists');if(L&&ITEMS[p.weapon].dmg<14)p.weapon='gladius';p.shield=equipped('s')?.id||(L?'parma':null);p.armor=equipped('a')?.id||null;p.helmet=equipped('h')?.id||null}
export function gain(k,v){const s=G.S.skills,a=s[k];s[k]=Math.min(100,a+v*(1-a/105));return Math.floor(s[k])>Math.floor(a)}
export function rep(k,v){G.S.rep[k]=Math.max(-100,Math.min(100,(G.S.rep[k]||0)+v))}
export function att(k,v){G.S.att[k]=Math.max(-100,Math.min(100,(G.S.att[k]||0)+v))}
