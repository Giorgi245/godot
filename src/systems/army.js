import {G,day,gain,GOODS} from '../core/state.js';import {clamp} from '../core/math.js';
// Unit types; atk/def are per man, cost and pay in asses.
export const TYPES={
 recruit:{cost:30,pay:12,atk:7,def:6,mor:48,speed:1.5,cls:'inf',in:['vibianum','capua','montes']},spear:{cost:55,pay:16,atk:9,def:9,mor:56,speed:1.45,cls:'inf',anti:1.7,in:['montes','capua']},
 heavy:{cost:95,pay:24,atk:12,def:13,mor:68,speed:1.4,cls:'inf',in:['capua','roma']},veteran:{cost:190,pay:40,atk:16,def:16,mor:88,speed:1.45,cls:'inf',in:['castra','roma'],need:25},
 archer:{cost:85,pay:22,atk:6,def:4,mor:52,speed:1.6,cls:'miss',range:13,dmg:8,in:['puteoli','roma']},slinger:{cost:45,pay:14,atk:4,def:3,mor:46,speed:1.75,cls:'miss',range:11,dmg:6,in:['puteoli','montes']},
 horse:{cost:210,pay:46,atk:15,def:10,mor:70,speed:3.5,cls:'cav',in:['castra','capua'],need:15},gaul:{cost:80,pay:18,atk:12,def:8,mor:62,speed:1.6,cls:'inf',in:['bibracte']}};
export const A=()=>G.S.army;
export const men=()=>A().units.reduce((a,u)=>a+u.n,0);
export const cap=()=>Math.round(20+G.S.skills.command*4+(G.S.pol.office||0)*20+(G.S.hist.side?80:0)+(G.S.legion.rank>=3?40:0));
export const pay=()=>A().units.reduce((a,u)=>a+u.n*TYPES[u.t].pay,0);
export function hire(t,n=10){const S=G.S,T=TYPES[t];if(S.money<T.cost*n||men()+n>cap())return false;S.money-=T.cost*n;let u=A().units.find(q=>q.t===t&&q.n+n<=40);if(u){u.xp=(u.xp*u.n)/(u.n+n);u.n+=n}else A().units.push({id:A().seq++,t,n,xp:0,cmd:null,mor:T.mor});return true}
export const disband=id=>{A().units=A().units.filter(u=>u.id!==id)};
export const foodNeed=()=>Math.ceil(men()/12);
export function daily(say){const a=A();if(!a.units.length)return;const need=foodNeed();if(a.food>=need)a.food-=need;else{a.food=0;for(const u of a.units)u.mor=Math.max(0,u.mor-7);if(day()%2)say('ar.hungry')}for(const u of[...a.units]){const T=TYPES[u.t];u.mor+=clamp(T.mor+u.xp*.2+(u.cmd?8:0)-u.mor,-1.5,1.5);if(u.mor<18){const n=Math.ceil(u.n*.15);u.n-=n;say('ar.desert',{n});if(u.n<3)disband(u.id)}}
 if(day()%7===0){const p=pay();if(G.S.money>=p){G.S.money-=p;say('ar.paid',{m:p})}else{for(const u of a.units)u.mor=Math.max(0,u.mor-22);say('ar.unpaid')}}
 if(men()>120&&!G.S.hist.side&&!G.S.legion.on&&G.S.pol.office<4&&day()%9===0){G.S.pol.infl=Math.max(0,G.S.pol.infl-6);say('ar.suspect')}}
export const train=()=>{for(const u of A().units)u.xp=Math.min(100,u.xp+4);gain('command',.8)};
