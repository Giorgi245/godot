import {ITEMS} from '../data/items.js';
export const VERSION=2;
export const G={S:null,player:null,actors:[],mode:'title',fight:null,battle:null,cam:{x:31,y:28,z:Math.min(innerWidth,innerHeight)<500?.76:1.15,ox:0,oy:0,shake:0},fx:[],msg:null,time:0,paused:false,near:null,weather:0,chase:0,opt:{lang:'ru',vol:.7,music:.5,q:2,hints:1}};
export const GOODS=['wine','oil','grain','wool','pottery','garum','perfume','spice','iron','timber','salt','glass'];
export function newState(name){return{v:VERSION,name:name||'Marcus',min:7*60+30,x:26.6,y:31.8,a:-.6,hp:100,food:70,money:64,inv:[],stash:[],eq:{},
 skills:{blade:5,polearm:5,axe:5,unarmed:8,shield:5,athletics:8,trade:5,speech:5,riding:3,command:3,stealth:5},
 q:{},flags:{},rep:{town:0,arena:0},att:{},markets:{},event:null,inj:{arm:0,leg:0},seen:{forum:1},uid:1,arena:{wins:0,losses:0,next:0},log:[],news:[],
 region:'vibianum',inner:null,look:null,origin:'soldier',horse:null,mounted:false,bounty:{},dead:{},comps:{},party:[],army:{units:[],food:0,seq:1},estate:{},glad:{school:null,left:0,fights:0},legion:{rank:0,merit:0,on:false,pay:0,dec:0},merc:0,contract:null,board:{},pol:{infl:0,office:0,senate:false,side:null,cand:0},hist:{},far:{}}}
export const hour=()=>G.S.min/60%24, day=()=>Math.floor(G.S.min/1440)+1;
export const stack=id=>'fgqt'.includes(ITEMS[id].slot);
export function give(id,n=1,dur=100,up=0){const S=G.S;if(stack(id)){const e=S.inv.find(i=>i.id===id);if(e){e.n+=n;return e}}const e={u:S.uid++,id,n,dur};if(up)e.up=up;S.inv.push(e);return e}
export function take(id,n=1){const S=G.S,e=S.inv.find(i=>i.id===id);if(!e||e.n<n)return false;e.n-=n;if(e.n<=0)remove(e);return true}
export function remove(e){const S=G.S;S.inv=S.inv.filter(i=>i!==e);for(const k in S.eq)if(S.eq[k]===e.u)delete S.eq[k]}
export const has=id=>G.S.inv.find(i=>i.id===id)?.n||0;
export const equipped=k=>G.S.inv.find(i=>i.u===G.S.eq[k]);
export function equip(e){const k=ITEMS[e.id].slot;if(G.S.eq[k]===e.u)delete G.S.eq[k];else{G.S.eq[k]=e.u;if(k==='w'&&ITEMS[e.id].two)delete G.S.eq.s;if(k==='s'&&ITEMS[equipped('w')?.id]?.two)delete G.S.eq.w}syncGear()}
export function syncGear(){const p=G.player;if(!p)return;const L=G.fight?.loan;p.weapon=equipped('w')?.id||(L?'gladius':'fists');if(L&&ITEMS[p.weapon].dmg<14)p.weapon='gladius';p.shield=equipped('s')?.id||(L&&!ITEMS[p.weapon].two?'parma':null);p.armor=equipped('a')?.id||null;p.helmet=equipped('h')?.id||null;const c=equipped('c');p.look={...G.S.look,...(c?ITEMS[c.id].wear:{})}}
export function gain(k,v){const s=G.S.skills;if(s[k]==null)s[k]=3;const a=s[k];s[k]=Math.min(100,a+v*(1-a/105));return Math.floor(s[k])>Math.floor(a)}
export function rep(k,v){G.S.rep[k]=Math.max(-100,Math.min(100,(G.S.rep[k]||0)+v))}
// The home town keeps its old key, every other region has its own name in town.
export const repKey=()=>G.S.region==='vibianum'?'town':G.S.region;
export const fame=v=>rep(repKey(),v),famed=()=>G.S.rep[repKey()]||0;
export function att(k,v){G.S.att[k]=Math.max(-100,Math.min(100,(G.S.att[k]||0)+v))}
