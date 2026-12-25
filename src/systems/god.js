// The will of the gods: the owner of the game may change everything about the hero.
// Only the fingerprint of the secret word is kept here, never the word itself.
import {G,day,give,GOODS} from '../core/state.js';import * as CP from './comps.js';import * as AR from './army.js';import {EST} from './estate.js';import * as FA from './family.js';import {PEOPLE} from '../data/people.js';import {FIN} from '../data/dialogues.js';import {saveOpt,keep,kept} from './save.js';
const MARK='aac4f72553817450c03a1e870ff95627e3c7c829a80a7a1d4d6f1b9fad0b9dd2';
export function sha(s){const K=[],H=[],R=(x,n)=>x>>>n|x<<32-n,F=x=>(x-Math.floor(x))*4294967296|0;for(let n=2;K.length<64;n++){let p=1;for(let i=2;i*i<=n;i++)if(n%i===0){p=0;break}if(p){if(H.length<8)H.push(F(Math.sqrt(n)));K.push(F(Math.cbrt(n)))}}
 const L=s.length,N=((L+8>>6)+1)*16,W=new Array(N).fill(0);for(let i=0;i<L;i++)W[i>>2]|=s.charCodeAt(i)<<24-i%4*8;W[L>>2]|=128<<24-L%4*8;W[N-1]=L*8;
 for(let o=0;o<N;o+=16){const w=W.slice(o,o+16),v=[...H];for(let i=0;i<64;i++){if(i>15){const a=w[i-15],b=w[i-2];w[i]=w[i-16]+(R(a,7)^R(a,18)^a>>>3)+w[i-7]+(R(b,17)^R(b,19)^b>>>10)|0}const e=v[4],a=v[0],t=v[7]+(R(e,6)^R(e,11)^R(e,25))+(e&v[5]^~e&v[6])+K[i]+w[i]|0,u=(R(a,2)^R(a,13)^R(a,22))+(a&v[1]^a&v[2]^v[1]&v[2])|0;v.pop();v.unshift(t+u|0);v[4]=v[4]+t|0}for(let i=0;i<8;i++)H[i]=H[i]+v[i]|0}
 return H.map(x=>(x>>>0).toString(16).padStart(8,'0')).join('')}
const norm=s=>String(s||'').toUpperCase().replace(/[^A-Z0-9]/g,'');
let seen=null,good=false;
export const on=()=>{const w=G.opt.word;if(w!==seen){seen=w;good=!!w&&sha('imperium:'+norm(w))===MARK}return good};
export function speak(w){G.opt.word=norm(w);if(on()){saveOpt();return true}G.opt.word='';return false}
export function hush(){G.opt.word='';saveOpt();tick()}
export const has=k=>on()&&!!G.S?.god?.[k];
// Lasting gifts, renewed every moment.
export function tick(){const p=G.player,S=G.S;G.imm=has('imm');G.mighty=has('str');if(!p||!S||!on()||!S.god)return;if(G.imm){if(p.state!=='dead'&&p.state!=='yield')p.hp=100;S.inj.arm=S.inj.leg=0}if(has('sta'))p.sta=100;if(has('food'))S.food=100}
// The save as it was before the first miracle.
export const before=()=>kept();
export const remember=()=>keep(G.S);
export function ready(){G.S.god||={};if(!kept())remember()}
export const SKILLS=()=>Object.keys(G.S.skills);
export const REPS=['town','roma','capua','puteoli','castra','montes','villa','bibracte','athenae','alexandria','arena'];
export function heal(){const p=G.player,S=G.S;p.hp=100;p.sta=100;S.food=100;S.inj={arm:0,leg:0};for(const id of S.party)CP.state(id).hp=100;for(const a of G.actors)if(a.comp&&a.max)a.hp=a.max}
export function office(n){const P=G.S.pol;P.office=n;P.senate=n>=3;P.cand=0;P.gifts=0}
export function legion(r){const L=G.S.legion;if(r<0){L.on=false;L.rank=0;L.merit=0;return}L.on=true;L.out=0;L.awol=0;L.rank=r;L.merit=Math.max(L.merit||0,[0,14,34,64,110][r]);L.pay||=day();G.S.flags.leave=day()+36500}
export function comp(id,yes){const S=G.S;if(!yes)return CP.dismiss(id,null);if(CP.inParty(id))return;delete S.dead[id];const c=CP.state(id);c.hp=100;c.ap=Math.max(c.ap||0,60);CP.recruit(id)}
export function estate(id,yes){const S=G.S;if(!yes){delete S.estate[id];return}S.estate[id]={w:EST[id].max||0,up:EST[id].max||EST[id].rent?3:0,mgr:EST[id].max||EST[id].rent?1:0,stock:0,since:day(),log:0}}
export const MEN=640;
export function troop(t,n=40){const a=AR.A();n=Math.min(n,MEN-AR.men());if(n<1)return false;a.units.push({id:a.seq++,t,n,xp:100,cmd:null,mor:100});a.food=Math.max(a.food,AR.foodNeed()*60);return true}
export function spouse(k){const S=G.S,f=FA.F();f.due=0;if(!k){f.sp=null;return}if(!FA.home()||FA.home()==='room')estate('house',1);f.ex=f.ex.filter(x=>x!==k);f.sp={k,house:FA.HOUSES[k]?.f||null,love:90,day:day(),home:FA.home()};S.att[k]=100}
export const loved=()=>{const S=G.S;for(const r in PEOPLE)for(const id in PEOPLE[r])S.att[id]=100;for(const id of S.party)CP.state(id).ap=100};
export const QS=()=>Object.keys(FIN);
export const qv=k=>k==='arena'?Math.min(3,G.S.arena.wins):G.S.q[k]||0;
export const qdone=k=>!!qv(k)&&!!FIN[k](qv(k));
export function finish(k){if(k==='arena'){G.S.arena.wins=Math.max(3,G.S.arena.wins);return}for(let i=1;i<60;i++)if(FIN[k](i)){G.S.q[k]=i;return}}
export function again(k){const S=G.S;if(k==='arena'){S.arena.wins=0;return}delete S.q[k];if(k==='road'){delete S.flags.camp;delete S.flags.tip}if(k==='fort')delete S.flags.fort}
export function item(id,n=1){give(id,n,100)}
export const goods=()=>GOODS.forEach(g=>give(g,20));
const KN={m:['Gaius','Lucius','Marcus','Quintus','Titus','Sextus'],f:['Prima','Secunda','Tertia','Quarta','Quinta','Sexta']};
// A grown child, so that a son may at once be named as heir.
export function child(g){const f=FA.F(),i=f.kids.filter(k=>k.g===g).length;f.kids.push({n:'kn.'+KN[g][i%6],g,b:day()-365*15-i*40,love:60})}
