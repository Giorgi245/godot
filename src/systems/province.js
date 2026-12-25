import {G,day,rep,gain,give} from '../core/state.js';import {clamp} from '../core/math.js';import {infl,lean} from './politics.js';import {say,node,need,chance,roll} from '../data/talk/core.js';import {act,ok} from './actions.js';import {money} from './i18n.js';import {judge} from './comps.js';import {men,A} from './army.js';import {host} from './battle.js';
// A former praetor or consul governs a province for a year: taxes, order, and the temptation to come home rich.
export const PROV={sicilia:{tax:1.1,ord:62,love:52},hispania:{tax:1.3,ord:44,love:44},cilicia:{tax:1,ord:50,love:50},macedonia:{tax:.9,ord:54,love:56}};
export const P=()=>G.S.prov;
export const canGo=()=>{const S=G.S;return S.pol.office>=5&&!P()?.on&&(!S.flags.provd||day()-S.flags.provd>360)&&!S.pol.cand};
export function start(id){const q=PROV[id];G.S.prov={on:1,id,mo:0,tax:1,garr:1,ord:q.ord,love:q.love,own:0,pub:0,seen:[]};G.S.flags.provd=day()}
const TAX=[[520,5],[1000,0],[1700,-8]],GARR=[[0,-6],[220,2],[520,8]];
const add=(o=0,l=0,own=0,pub=0)=>{const p=P();p.ord=clamp(p.ord+o,0,100);p.love=clamp(p.love+l,0,100);p.own=Math.max(0,p.own+own*16);p.pub+=pub*16;if(own>0)G.S.money+=own*16};
// [order, love, private gain, public gain] of every answer, in denarii.
const EV=[
 [[0,-12,700,300],[2,12,0,-200],[-2,4,0,100]],[[-3,-14,900,0],[0,10,0,0],[0,2,-150,0]],[[4,-16,0,0],[-4,14,0,0],[0,4,0,-150]],[[0,-10,600,0],[2,10,0,0],[-2,-2,250,0]],
 [[-2,-12,500,200],[2,14,0,-700],[0,4,-300,0]],[[0,4,-200,0],[0,8,0,0],[0,-6,350,0]],[[8,-8,0,-100],[-10,4,0,0],[4,8,-250,0]],[[0,-3,-120,0],[0,5,0,0],[0,0,150,0]],
 [[6,2,0,-300],[-8,-6,0,0],[0,-4,450,0]],[[-2,8,0,-100],[4,-6,0,150],[0,-10,800,0]]];
export function monthly(say2){const p=P();if(!p?.on)return;p.mo++;const q=PROV[p.id],T=TAX[p.tax],g=GARR[p.garr];p.pub+=Math.round(T[0]*q.tax*(.5+p.ord/120))*16-g[0]*16;p.love=clamp(p.love+T[1]+(p.garr>1?-2:0),0,100);p.ord=clamp(p.ord+g[1]+(p.love-50)*.08,0,100);
 const Q=G.S.queue||=[];if(p.mo>=12){Q.push({pr:'end'});return}if(p.ord<22&&!p.reb){p.reb=1;Q.push({pr:'reb'});return}if(p.seen.length>=EV.length)p.seen=[];let i=Math.floor(Math.random()*EV.length);while(p.seen.includes(i))i=(i+1)%EV.length;p.seen.push(i);Q.push({pr:i})}
export function scene(k){const p=P();if(!p?.on)return null;if(k==='end')return finish();
 if(k==='reb')return node('pv.reb',[{k:'pv.o.fight',f:()=>{if(men()<20)return node('pv.noarmy',[{k:'pv.o.legate',f:legate}]);act.battle({ally:[{id:840,t:'heavy',n:30,xp:20},{id:841,t:'archer',n:12,xp:10}],enemy:host(Math.max(420,men()*13),[['gaul',.6],['slinger',.2],['horse',.12]]),done(r){if(r.won){add(40,-4);p.tri=1;infl(12);judge('glory',10);act.note('pv.rebwon',{a:r.lost[0],b:r.lost[1]})}else{add(12,-6,0,-600);infl(-10);act.note('pv.reblost',{})}}});return null}},{k:'pv.o.talk',v:{c:chance(20)},f:()=>{if(roll(chance(20))){add(30,16,0,-300);judge('mercy');return node('pv.rebtalk',[ok])}add(8,-4,0,-500);infl(-6);return node('pv.reblost',[ok])}},{k:'pv.o.legate',f:legate}]);
 const E=EV[k];return node('pv.e'+k,E.map((e,j)=>({k:`pv.e${k}.o${j}`,f:()=>{add(...e);if(e[2]>0)judge('cruel',4);else if(e[1]>7)judge('mercy',4);gain('speech',.6);return node(`pv.e${k}.r${j}`,[ok])}})))}
const legate=()=>{const w=Math.random()<.55;add(w?28:10,-10,0,-500);infl(w?0:-6);return node(w?'pv.leg.ok':'pv.reblost',[ok])};
// The year is over. A robbed province sends its own envoys to Rome.
function finish(){const p=P(),S=G.S;p.on=0;const guilt=p.own/320+Math.max(0,45-p.love);infl(p.pub>90000?16:p.pub>40000?8:2);if(p.tri&&p.ord>45){S.flags.triumph=day();infl(30);S.money+=9600}
 if(p.love>=66&&p.own<8000){infl(20);rep('roma',14);lean('porcii',14);p.end=1;return node(p.tri?'pv.end.tri':'pv.end.good',[ok],{m:money(Math.max(0,p.pub))})}
 if(guilt<30||p.own<3200){rep('roma',4);p.end=2;return node(p.tri?'pv.end.tri':'pv.end.ok',[ok],{m:money(Math.max(0,p.pub))})}
 const base=clamp(Math.round(78-guilt*.55+S.skills.speech*.3),6,92),v=win=>{if(win){p.end=3;infl(-4);return node('pv.acq',[ok])}const f=Math.min(S.money,Math.round(p.own*1.6));S.money-=f;infl(-50);rep('roma',-18);p.end=4;return node('pv.conv',[ok],{m:money(f)})},cic=S.dead.cicero?0:3200,br=Math.round(p.own*.5);
 return node('pv.trial',[{k:'pv.o.self',v:{c:base-14},f:()=>v(Math.random()*100<base-14)},...(cic?[{k:'pv.o.cicero',v:{m:money(cic),c:Math.min(95,base+12)},f:()=>need(cic,()=>v(Math.random()*100<base+12))}]:[]),{k:'pv.o.jury',v:{m:money(br),c:Math.min(96,base+26)},f:()=>need(br,()=>{judge('betray',6);lean('porcii',-14);return v(Math.random()*100<base+26)})},{k:'pv.o.giveback',v:{m:money(p.own)},f:()=>need(p.own,()=>{p.end=5;infl(-6);lean('porcii',8);judge('mercy');return node('pv.back',[ok])})}],{m:money(p.own)})}
