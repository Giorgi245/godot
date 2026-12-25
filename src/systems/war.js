import {G,day,has,take,give,rep,gain} from '../core/state.js';import {ROUTES,route} from '../data/world.js';import {act,note} from './actions.js';import {host} from './battle.js';import {men} from './army.js';import {infl,lean} from './politics.js';import {judge} from './comps.js';import {market} from './market.js';import {t,money} from './i18n.js';import {say,chance,roll,bye} from '../data/talk/core.js';import {sfx} from './audio.js';
// Armies that move over the map by themselves, garrisons, sieges and who holds which town.
export const COL={caesar:'#9a2f26',pompeius:'#2f4a6a',rebels:'#5b5a3a'};
const GAR={vibianum:70,capua:130,puteoli:100,roma:420,villa:24,montes:40,castra:420},TOWNS=['vibianum','capua','puteoli','roma'],WALLED=r=>TOWNS.includes(r);
export const W=()=>G.S.war||(G.S.war={hold:{},gar:{...GAR},hosts:[],seq:1,sack:{},last:0});
export const holder=r=>W().hold[r]||(G.S.hist.war?'pompeius':'senate');
const foeOf=(s,r)=>s==='rebels'||(holder(r)!==s&&holder(r)!=='senate'||s==='caesar'&&holder(r)!=='caesar');
const km=(a,b)=>ROUTES.find(e=>e[3]!=='sea'&&(e[0]===a&&e[1]===b||e[0]===b&&e[1]===a))?.[2]||60;
export const siegeAt=r=>W().hosts.find(h=>h.st==='siege'&&h.at===r);
export const campAt=r=>W().hosts.find(h=>h.st==='camp'&&h.at===r);
export const onLeg=(a,b)=>W().hosts.find(h=>h.st==='march'&&(h.at===a&&h.to===b||h.at===b&&h.to===a));
function add(s,n,at,d){const h={id:W().seq++,s,n:Math.round(n),at,to:null,p:0,st:'camp',d};W().hosts.push(h);return h}
const drop=h=>{W().hosts=W().hosts.filter(q=>q!==h)};
// Next goal: rebels want grain and cattle, generals want towns.
function aim(h){const L=(h.s==='rebels'?['vibianum','capua']:TOWNS).filter(r=>r!==h.at&&foeOf(h.s,r)&&!(W().sack[r]>day()-60));let b=null,bd=1e9;for(const r of L){const q=route(h.at,r);if(!q)continue;const k=q.reduce((a,l)=>a+l.km,0)*(.8+Math.random()*.5);if(k<bd){bd=k;b=[r,q]}}if(!b)return false;h.goal=b[0];h.to=b[1][0].to;h.st='march';h.p=0;return true}
export function daily(say){const S=G.S,w=W(),H=S.hist;for(const r in GAR)if(!siegeAt(r)&&w.gar[r]<GAR[r])w.gar[r]=Math.min(GAR[r],w.gar[r]+1.2);
 if(!w.hosts.length&&!H.war&&day()>18&&day()-w.last>200&&Math.random()<(w.last?.008:.03)){w.last=day();add('rebels',90+Math.random()*90,'montes',8);say('wr.rise',{},1)}
 if(H.war&&!w.civil){w.civil=1;w.hosts=[];w.hold={castra:'caesar'};add('caesar',400,'castra',2);add('pompeius',240,'capua',24);w.last=day()}
 if(w.civil===1&&H.done?.pharsalus){w.civil=2;w.hosts=w.hosts.filter(h=>h.s!=='pompeius');if(!H.altered)for(const r of TOWNS)w.hold[r]='caesar'}
 if(H.war&&w.civil===1&&!w.hosts.some(h=>h.s==='pompeius')&&day()-w.last>45){w.last=day();add('pompeius',220+Math.random()*120,'puteoli',6);if(holder('puteoli')==='caesar'){const h=w.hosts.at(-1);h.st='siege';h.d=0;say('wr.land',{},1)}}
 if(!H.war&&w.civil===1){w.civil=2;w.hosts=w.hosts.filter(h=>h.s==='rebels')}
 for(const h of[...w.hosts]){h.d=(h.d||0);
  if(h.st==='camp'){if(--h.d<=0){if(!aim(h)){if(h.s==='rebels'||!H.war){drop(h);continue}h.d=12}else say('wr.march',{s:'side.'+h.s,p:'reg.'+h.goal},h.goal===S.region)}}
  else if(h.st==='march'){h.p+=26/km(h.at,h.to);if(h.p>=1){h.at=h.to;h.p=0;if(h.at===h.goal){if(!foeOf(h.s,h.at)){h.st='camp';h.d=10}else if(h.s==='caesar'&&h.at==='roma'){w.hold.roma='caesar';h.st='camp';h.d=9;say('wr.rome',{},1)}else{h.st='siege';h.d=0;say('wr.siege',{s:'side.'+h.s,p:'reg.'+h.at},1)}}else{const q=route(h.at,h.goal);if(q?.length)h.to=q[0].to;else{h.st='camp';h.d=5}}}}
  else{h.d++;const g=w.gar[h.at];w.gar[h.at]=Math.max(4,g-h.n*.009-Math.random()*2);h.n=Math.max(0,h.n-g*.03-Math.random()*3);const m=market(h.at);m.grain=Math.max(1,m.grain-1.6);if(h.d>6){if(h.n>w.gar[h.at]*1.25&&Math.random()<(h.s==='rebels'?.05:.1)+h.d*.006)fall(h,say);else if((h.n<w.gar[h.at]*.75||h.d>26)&&Math.random()<.4)lift(h,say)}}
  if(h.n<18)drop(h)}}
function fall(h,say){const S=G.S,w=W(),r=h.at,here=S.region===r&&S.trip==null;if(h.s==='rebels'){w.sack[r]=day();const m=market(r);for(const k in m)m[k]=Math.max(1,m[k]*.3);w.gar[r]=20;drop(h);say('wr.sacked',{p:'reg.'+r},1);if(here){const l=Math.round(S.money*.3);S.money-=l;say('wr.robbed',{m:l},1)}rep(r==='vibianum'?'town':r,-2)}else{w.hold[r]=h.s;w.gar[r]=60;h.st='camp';h.d=50;say('wr.fell',{s:'side.'+h.s,p:'reg.'+r},1)}}
function lift(h,say){say('wr.lift',{s:'side.'+h.s,p:'reg.'+h.at},h.at===G.S.region);if(h.s==='rebels')drop(h);else{h.st='camp';h.d=40;h.n+=60}}
// ---- what the hero can do about it
const MIX={rebels:[['recruit',.45],['spear',.35],['slinger',.2]],caesar:[['heavy',.42],['veteran',.24],['archer',.18],['horse',.16]],pompeius:[['heavy',.5],['spear',.18],['archer',.2],['horse',.12]]};
const PER={rebels:8.5,caesar:15,pompeius:13};
const force=h=>host(h.n*PER[h.s],MIX[h.s]);
const guards=(r,k=.62)=>{const n=W().gar[r]*k,o=[];o.push({id:811,t:'heavy',n:Math.max(6,Math.round(n*.45)),xp:15},{id:812,t:'spear',n:Math.max(4,Math.round(n*.3)),xp:10},{id:813,t:'archer',n:Math.max(4,Math.round(n*.25)),xp:10});return o};
const name=r=>r==='vibianum'?'town':r;
function saved(r,x){const S=G.S,m=x.m;W().gar[r]=Math.min(GAR[r],W().gar[r]+20);rep(name(r),22);infl(10);S.money+=m;judge('glory',10);S.flags.saviour=r;sfx('good');note('wr.won',{p:t('reg.'+r),m:money(m),a:x.a,b:x.b})}
const lossy=(h,r)=>{h.n=Math.max(12,h.n-r.lost[1]*.8);W().gar[h.at]=Math.max(6,W().gar[h.at]-r.lost[0]*.4)};
export const D={
 sally(h){act.battle({ally:guards(h.at,.4),enemy:force(h),done(r){if(r.won){drop(h);saved(h.at,{m:3600,a:r.lost[0],b:r.lost[1]})}else{lossy(h,r);infl(-3);note('bt.lost',{a:r.lost[0],b:r.lost[1]})}}})},
 wall(h){W().wall=day();act.battle({siege:{att:1},ally:guards(h.at,.75),enemy:force(h),done(r){if(r.won){h.n*=.45;h.d=99;if(h.n<60||h.s==='rebels')drop(h);saved(h.at,{m:2800,a:r.lost[0],b:r.lost[1]})}else{lossy(h,r);if(!r.fled&&Math.random()<.7){const q=[];fall(h,(k,v)=>q.push([k,v]));const f=q[0];note(f[0],{s:t(f[1].s||'side.rebels'),p:t(f[1].p)})}else note('bt.lost',{a:r.lost[0],b:r.lost[1]})}}})},
 strike(h){act.battle({enemy:force(h),done(r){if(r.won){drop(h);rep(name(h.at),14);infl(8);G.S.money+=2600;judge('glory',8);note('wr.strike.won',{m:money(2600),a:r.lost[0],b:r.lost[1]})}else{h.n=Math.max(12,h.n-r.lost[1]);note('bt.lost',{a:r.lost[0],b:r.lost[1]})}}})},
 assault(r){const w=W(),S=G.S,side=S.hist.side,h=w.hosts.find(q=>q.s===side&&q.at===r&&q.st==='siege');act.battle({siege:{att:0},ally:h?[{id:830,t:'heavy',n:Math.min(40,Math.round(h.n*.3)),xp:25},{id:832,t:'archer',n:20,xp:20}]:[],enemy:guards(r,1),done(q){if(q.won){w.hold[r]=side;w.gar[r]=50;for(const e of[...w.hosts])if(e.at===r&&e.s!==side)drop(e);if(h){h.st='camp';h.d=10}S.hist.battles=(S.hist.battles||0)+1;S.money+=6400;infl(16);rep(name(r),-14);rep('castra',8);judge('glory',10);judge('cruel',5);S.bounty[r]=0;note('wr.taken',{p:t('reg.'+r),m:money(6400),a:q.lost[0],b:q.lost[1]})}else{w.gar[r]=Math.max(10,w.gar[r]-q.lost[1]);note('bt.lost',{a:q.lost[0],b:q.lost[1]})}}})},
};
// Buttons for the war panel: key, whether possible now, action. The hero is always inside the town he is visiting.
export function deeds(){const S=G.S,r=S.region,h=siegeAt(r),c=campAt(r),L=[],w=W();if(S.jail||S.inner||r==='road')return L;const ally=h&&h.s===S.hist.side;
 if(h&&!ally){L.push({k:'wr.o.wall',ok:w.wall!==day(),f:()=>D.wall(h)},{k:'wr.o.sally',ok:men()>=20,f:()=>D.sally(h)},{k:'wr.o.grain',ok:has('grain')>=5&&w.fed!==day(),f:()=>{take('grain',5);w.fed=day();w.gar[r]=Math.min(GAR[r],w.gar[r]+7);rep(name(r),6);judge('mercy',5);act.toast('wr.fed')}});if(h.s==='rebels'){const k=chance(8+(S.origin==='freedman'||S.origin==='gaul'?18:0));L.push({k:'wr.o.parley',v:{c:k},ok:(w.par||0)<day()-2,f:()=>{w.par=day();if(roll(k)){drop(h);rep(name(r),14);judge('mercy',12);infl(5);note('wr.parley.ok')}else note('wr.parley.no')}})}}
 if((h&&ally||!h&&S.hist.war&&WALLED(r)&&['caesar','pompeius'].includes(S.hist.side)&&holder(r)!==S.hist.side))L.push({k:'wr.o.assault',ok:men()>=30,f:()=>D.assault(r)});
 if(c&&c.s!==S.hist.side&&(c.s==='rebels'||S.hist.side&&S.hist.side!=='none'))L.push({k:'wr.o.strike',ok:men()>=20,f:()=>D.strike(c)});return L}
// A column met on the road.
export function column(h,done){const S=G.S,O=[],s=h.s,mine=s===S.hist.side;const close=()=>{done();return null};if(has('grain')>=3){const n=Math.min(12,has('grain')),m=Math.round(n*22);O.push({k:'wr.o.sell',v:{n,m:money(m)},f:()=>{take('grain',n);S.money+=m;gain('trade',1.5);rep('castra',s==='caesar'?4:0);done();return say('wr.sold')}})}
 if(s==='rebels'){const c=chance(30+(S.origin==='freedman'?20:0));O.push({k:'wr.o.bread',v:{},f:()=>{if(!take('bread'))return say('st.ch.nobread');judge('mercy',8);done();return say('wr.shared')}},{k:'wr.o.pass',v:{c},f:()=>{if(roll(c)){done();return say('wr.letgo')}const l=Math.round(S.money*.25);S.money-=l;done();return say('wr.toll',[bye],{m:money(l)})}})}else{if(!mine&&S.hist.side&&S.hist.side!=='none'){const c=chance(26);O.push({k:'wr.o.pass',v:{c},f:()=>{done();if(roll(c))return say('wr.letgo');const l=Math.round(S.money*.35);S.money-=l;return say('wr.toll',[bye],{m:money(l)})}});return say('wr.col.foe',O,{s:t('side.'+s)})}O.push({k:'wr.o.cheer',f:()=>{lean(s==='caesar'?'iulii':'pompeii',3);done();return say('wr.cheered')}})}
 O.push({k:'o.leave',f:close});return say('wr.col.'+s,O,{n:Math.round(h.n*10)})}
