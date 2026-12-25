import {G,day,give,remove,gain,equipped,GOODS} from '../core/state.js';import {ITEMS,shopStock} from '../data/items.js';import {hash} from '../core/math.js';import {PRICE,EVENTS,SHOPS} from '../data/world.js';
// Scarce goods cost more; stock drifts back to normal every day; local events shift it.
const reg=()=>PRICE[G.S.region]?G.S.region:'vibianum';
export function market(r=reg()){const M=G.S.markets;if(!M[r]){M[r]={};GOODS.forEach((g,i)=>M[r][g]=14+hash(i,r.length*7+r.charCodeAt(0))*12)}return M[r]}
export const factor=(id,r=reg())=>{const s=market(r)[id];return s==null?1:Math.min(2.4,Math.max(.5,(20/Math.max(1,s))**.55))*(PRICE[r][id]||1)*(G.S.hist.war&&(id==='grain'||id==='iron')?1.35:1)*strain(id,r)};
// A town under siege or lately plundered is short of everything.
const strain=(id,r)=>{const w=G.S.war;if(!w)return 1;const f=['grain','wine','oil','salt','garum'].includes(id);if(w.hosts.some(h=>h.st==='siege'&&h.at===r))return f?1.9:1.3;return w.sack[r]>day()-25?1.35:1};
const attK=s=>(G.S.att[s]||0)*.0012;
export const wares=s=>{const q=SHOPS[s];return q[0]==='goods'?q[1]||GOODS:shopStock[q[0]]};
const tier=id=>ITEMS[id].tier||0;
export function buyPrice(id,s){return Math.max(1,Math.round(ITEMS[id].val*factor(id)*(1.12-G.S.skills.trade*.0016-attK(s))))}
export function sellPrice(e,s){const I=ITEMS[e.id];return Math.max(I.val?1:0,Math.floor(I.val*(1+(e.up||0)*.25)*factor(e.id)*(I.good?.88:.46)*(1+G.S.skills.trade*.0012+attK(s))*('wsah'.includes(I.slot)?.35+.65*e.dur/100:1)))}
export const accepts=(id,s)=>{const I=ITEMS[id],k=SHOPS[s][0];if(I.slot==='q')return false;if(k==='goods')return I.good?wares(s).includes(id):id==='ring'||id==='pelt';if(/smith|army/.test(k))return'wsaht'.includes(I.slot);if(k==='hill')return['pelt','wool','meat'].includes(id)||'wsah'.includes(I.slot)&&tier(id)<2;if(k==='cloth')return I.slot==='c'||id==='wool'||id==='pelt';return k==='food'||k==='inn'?['wine','oil','grain','meat','garum'].includes(id):false};
export function buy(id,s){const p=buyPrice(id,s),m=market();if(G.S.money<p)return false;G.S.money-=p;give(id);if(m[id]!=null)m[id]=Math.max(1,m[id]-1);gain('trade',Math.min(1,.05+p*.002));return true}
export function sell(e,s){const p=sellPrice(e,s),m=market();G.S.money+=p;const id=e.id;if(ITEMS[id].good)G.S.flags.sold=(G.S.flags.sold||0)+p;if(e.n>1)e.n--;else remove(e);if(m[id]!=null)m[id]++;gain('trade',Math.min(1,.05+p*.002));return p}
export function newDay(){const S=G.S;for(const r in S.markets)for(const k in S.markets[r]){const base=S.markets[r];base[k]+=(20-base[k])*.12}S.event=null;const rs=Object.keys(PRICE);rs.forEach((r,i)=>{const e=EVENTS[Math.floor(hash(day(),41+i*13)*EVENTS.length)];if(e){market(r)[e.g]=e.s;(S.evs||={})[r]=e.k}else if(S.evs)delete S.evs[r]})}
export const repairCost=e=>Math.ceil(ITEMS[e.id].val*.3*(1-e.dur/100));
export const upgradeCost=e=>Math.ceil(ITEMS[e.id].val*.7*((e.up||0)+1)+64);
