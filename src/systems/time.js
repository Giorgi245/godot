import {G,day} from '../core/state.js';import {newDay} from './market.js';
// One place where time passes: hunger, healing, daily and weekly settlements.
const daily=[];export const onDay=f=>daily.push(f);
export function dayTurn(){newDay();for(const f of daily)f()}
export function advance(m,sleep){const S=G.S,p=G.player,d=day();S.min+=m;S.food=Math.max(sleep===2?22:0,S.food-m/60*(sleep?1.4:2.6));if(S.food>15)p.hp=Math.min(100,p.hp+m/60*(sleep?7:1.6));for(const k of['arm','leg'])S.inj[k]=Math.max(0,S.inj[k]-m*(sleep?1.7:1));// Every midnight on the way is lived through on its own date, so weekly and monthly settlements are not lost.
 const end=S.min,n=day();for(let i=d;i<n;i++){S.min=i*1440+1;dayTurn()}S.min=end}
