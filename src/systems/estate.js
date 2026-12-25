import {G,GOODS,has,take,give,day} from '../core/state.js';import {market,factor} from './market.js';import {ITEMS} from '../data/items.js';
// Property works on its own: every seventh day income, wages and stock are settled, even when the owner is away.
export const EST={
 room:{r:'vibianum',price:640,keep:12},house:{r:'vibianum',price:4800,keep:20,door:'house1'},kiln:{r:'vibianum',price:7200,keep:60,out:'pottery',per:6.6,max:6},
 farm:{r:'capua',price:9600,keep:70,out:'grain',per:7.6,max:8,door:'cfarm'},perfumery:{r:'capua',price:16000,keep:120,out:'perfume',per:2.4,max:6},
 store:{r:'puteoli',price:14400,keep:90,out:'garum',per:6.7,max:6,door:'pshop'},ship:{r:'puteoli',price:32000,keep:420,ship:1,max:8},
 insula:{r:'roma',price:48000,keep:380,rent:1500},domus:{r:'roma',price:64000,keep:300,door:'domusr'},
 villa:{r:'villa',price:40000,keep:260,out:'wine',per:28,max:14,door:'manor'},ghouse:{r:'bibracte',price:3600,keep:14,door:'b2'},mine:{r:'bibracte',price:11200,keep:80,out:'iron',per:5.4,max:8},ahouse:{r:'athenae',price:8000,keep:20,door:'ahouse1'},apots:{r:'athenae',price:9600,keep:70,out:'pottery',per:13,max:8},xhouse:{r:'alexandria',price:11200,keep:26,door:'xhouse1'},xglass:{r:'alexandria',price:19200,keep:130,out:'glass',per:3.7,max:10},flock:{r:'montes',price:5600,keep:40,out:'wool',per:6.2,max:5}};
export const own=id=>G.S.estate[id];
export const upCost=id=>Math.round(EST[id].price*.22*((own(id).up||0)+1));
export function buy(id){const S=G.S,e=EST[id];if(S.money<e.price)return false;S.money-=e.price;S.estate[id]={w:e.max?2:0,up:0,mgr:0,stock:0,since:day(),log:0};return true}
export function sell(id){G.S.money+=Math.round(EST[id].price*.72+(own(id).up||0)*EST[id].price*.1);delete G.S.estate[id]}
export const homeHere=()=>Object.keys(G.S.estate).find(id=>EST[id].r===G.S.region&&(EST[id].door||id==='room'));
// Expected week, shown before paying anything.
export function week(id,o=own(id)){const e=EST[id],eff=(o.mgr?1.15:.8)*(1+.2*(o.up||0));let made=0,gross=0;if(e.out){made=o.w*e.per*eff;gross=made*ITEMS[e.out].val*factor(e.out,e.r)*.84}if(e.rent)gross=e.rent*(1+.18*(o.up||0))*(o.mgr?1.1:.9);if(e.ship)gross=o.w*330*eff;const cost=e.keep+o.w*42+(o.mgr?130:0);return{made,gross:Math.round(gross),cost:Math.round(cost),net:Math.round(gross-cost)}}
export function weekly(say){let sum=0;for(const id in G.S.estate){const e=EST[id],o=own(id),w=week(id);let g=w.gross*(.86+Math.random()*.28);if(e.ship&&Math.random()<.05){g=0;o.w=Math.max(0,o.w-2);say('es.storm')}if(e.out){const m=market(e.r);if(o.keep){o.stock=Math.round((o.stock||0)+w.made);g=0}else m[e.out]=Math.min(60,m[e.out]+w.made*.12)}const n=Math.round(g-w.cost);o.log=n;sum+=n;if(!o.mgr&&o.w>3&&Math.random()<.12){o.w--;say('es.quit',{e:'es.'+id})}}G.S.money+=sum;if(G.S.money<0){const d=-G.S.money;G.S.money=0;for(const id in G.S.estate)own(id).w=Math.max(0,own(id).w-1);say('es.debt',{m:d})}else if(Object.keys(G.S.estate).length)say(sum>=0?'es.gain':'es.loss',{m:Math.abs(sum)})}
