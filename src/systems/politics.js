import {G,day,rep} from '../core/state.js';import {today,num,now} from './calendar.js';import {hash,clamp} from '../core/math.js';
// Offices open to a newcomer. Local ones belong to Vibianum, the others to Rome. Elections are yearly.
export const OFFICES=[null,{id:'aedilis',r:'vibianum',m:2,infl:20,cost:3200,rep:20},{id:'duumvir',r:'vibianum',m:2,infl:45,cost:6400,rep:34},{id:'quaestor',r:'roma',m:6,infl:80,cost:24000,rep:22,sen:1},{id:'tribunus',r:'roma',m:6,infl:120,cost:40000,rep:34,sen:1},{id:'praetor',r:'roma',m:6,infl:170,cost:80000,rep:46,sen:1}];
export const next=()=>OFFICES[G.S.pol.office+1];
const nameIn=r=>G.S.rep[r==='vibianum'?'town':r]||0;
export const FAM=['claudii','pompeii','porcii','iulii'];
export const favour=f=>G.S.pol['f_'+f]||0;
export function lean(f,v){const P=G.S.pol;P['f_'+f]=clamp((P['f_'+f]||0)+v,-100,100)}
export const infl=v=>{G.S.pol.infl=Math.max(0,Math.round(G.S.pol.infl+v))};
export const odds=o=>clamp(Math.round(18+(G.S.pol.infl-o.infl)*.55+nameIn(o.r)*.7+G.S.skills.speech*.35+(o.sen?Math.max(...FAM.map(favour))*.35:0)+(G.S.pol.gifts||0)*4),3,95);
export const canStand=()=>{const o=next(),P=G.S.pol;return o&&!P.cand&&P.infl>=o.infl&&nameIn(o.r)>=o.rep&&G.S.money>=o.cost&&!(G.S.hist.war&&o.sen)};
export function stand(){const o=next();G.S.money-=o.cost;G.S.pol.cand=G.S.pol.office+1;G.S.pol.gifts=0}
export const pass=k=>hash(day()*7+k,53)*100;
export function monthly(say){const S=G.S,P=S.pol,q=today();if(P.office){const o=OFFICES[P.office],m=[0,120,240,700,1100,2000][P.office];S.money+=m;infl(P.office);say('po.income',{m})}
 if(P.cand){const o=OFFICES[P.cand];if(q.m===o.m){const ok=Math.random()*100<odds(o);if(ok){P.office=P.cand;if(o.sen)P.senate=true;say('po.won',{o:'of.'+o.id});infl(10)}else say('po.lost',{o:'of.'+o.id});P.cand=0;P.gifts=0}}}
// Real chronology of the years 54-44 BC. The player's decisions may bend a few of the threads.
export const HIST=[
 {n:num(54,9,15),k:'julia'},{n:num(54,12,20),k:'ambiorix'},{n:num(53,6,25),k:'carrhae'},{n:num(52,1,18),k:'clodius',f:S=>{if(S.hist.clodius!=='saved')S.dead.clodius=1;else return'clodius2'}},{n:num(52,2,24),k:'solecos'},{n:num(52,4,8),k:'milo'},{n:num(52,9,27),k:'alesia'},{n:num(51,5,10),k:'cicero51'},{n:num(50,12,2),k:'curio'},
 {n:num(49,1,12),k:'rubicon',f:S=>{S.hist.war=1;S.hist.choose=1}},{n:num(49,3,17),k:'brundisium'},{n:num(48,8,9),k:'pharsalus',f:S=>S.hist.side==='pompeius'&&S.hist.battles>1?(S.hist.altered=1,'pharsalus2'):null},{n:num(48,9,28),k:'pompeydead',f:S=>S.hist.altered?'pompeylives':null},{n:num(47,10,1),k:'return'},{n:num(46,4,6),k:'thapsus',f:S=>{S.dead.cato=1}},{n:num(46,9,25),k:'triumph'},{n:num(45,3,17),k:'munda',f:S=>{S.hist.war=0}},{n:num(44,2,14),k:'dictator',f:S=>{S.hist.ides=1}},{n:num(44,3,15),k:'ides',f:S=>S.hist.saved?'ides2':(S.dead.caesar=1,null)}];
export function history(say){const S=G.S,n=now();S.hist.done||={};for(const e of HIST)if(n>=e.n&&!S.hist.done[e.k]){S.hist.done[e.k]=day();const k=(e.f&&e.f(S))||e.k;say('hi.'+(typeof k==='string'?k:e.k),{},1)}}
