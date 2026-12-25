import {G,day,has,give,remove,take,gain} from '../core/state.js';import {ITEMS} from '../data/items.js';import {hash} from '../core/math.js';
const EV=[null,['grain',7],null,['wine',8],['oil',46],null,['wool',44],['pottery',9],null,['oil',8]];
// Scarce goods cost more; stock drifts back to normal every day; events shift it.
export const factor=id=>{const s=G.S.market[id];return s==null?1:Math.min(2.4,Math.max(.5,(20/Math.max(1,s))**.55))};
const attK=s=>(G.S.att[s]||0)*.0012;
export const SELLER={smith:'volusius',food:'fabia',goods:'velius',medic:'philon',inn:'cornelia'};
export function buyPrice(id,shop){return Math.max(1,Math.round(ITEMS[id].val*factor(id)*(1.12-G.S.skills.trade*.0016-attK(SELLER[shop]))))}
export function sellPrice(e,shop){const I=ITEMS[e.id];return Math.max(I.val?1:0,Math.floor(I.val*factor(e.id)*(I.good?.86:.46)*(1+G.S.skills.trade*.0012+attK(SELLER[shop]))*('wsah'.includes(I.slot)?.35+.65*e.dur/100:1)))}
export const accepts=(id,shop)=>{const s=ITEMS[id].slot;return s!=='q'&&(shop==='smith'?'wsah'.includes(s):shop==='goods'?!!ITEMS[id].good||id==='ring':shop==='food'?['wine','oil','grain'].includes(id):false)};
export function buy(id,shop){const p=buyPrice(id,shop);if(G.S.money<p)return false;G.S.money-=p;give(id);if(G.S.market[id]!=null)G.S.market[id]=Math.max(1,G.S.market[id]-1);gain('trade',Math.min(1,.05+p*.002));return true}
export function sell(e,shop){const p=sellPrice(e,shop);G.S.money+=p;if(e.n>1)e.n--;else remove(e);if(G.S.market[e.id]!=null)G.S.market[e.id]++;gain('trade',Math.min(1,.05+p*.002));return p}
export function newDay(){const S=G.S,m=S.market;for(const k in m)m[k]+=(20-m[k])*.45;const e=EV[Math.floor(hash(day(),41)*EV.length)];S.event=e?e[0]+(e[1]<20?'_low':'_high'):null;if(e)m[e[0]]=e[1]}
export const repairCost=e=>Math.ceil(ITEMS[e.id].val*.3*(1-e.dur/100));
