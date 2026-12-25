import {G,has,take,give,rep,att,gain,hour,day,syncGear} from '../core/state.js';import {ITEMS} from './items.js';import {repairCost} from '../systems/market.js';import {money} from '../systems/i18n.js';
// Every node: {t: text key, v: variables, o: options}. Option: {k, v, f} where f returns the next node or null.
let ui,act;export const bind=(u,a)=>{ui=u;act=a};
const bye={k:'o.bye',f:()=>null};const say=(t,o,v)=>({t,v,o:o||[bye]});
const S=()=>G.S;const Q=(k,v)=>{S().q[k]=v;ui.toast('quest.updated');act.autosave()};
const pay=n=>{if(S().money<n)return false;S().money-=n;return true};
export const chance=(base)=>Math.min(95,Math.round(base+S().skills.speech*1.1+S().rep.town*.3));
const roll=c=>{gain('speech',.9);return Math.random()*100<c};
const D={
 volusius(){const s=S(),q=s.q.debt||0,o=[{k:'o.shop',f:()=>ui.trade('smith')}],worn=s.inv.filter(e=>'wsah'.includes(ITEMS[e.id].slot)&&e.dur<96),c=worn.reduce((a,e)=>a+repairCost(e),0);
  if(worn.length)o.push({k:'o.repair',v:{m:money(c)},f:()=>pay(c)?(worn.forEach(e=>e.dur=100),say('volusius.fixed')):say('nomoney')});
  if(!q)o.unshift({k:'o.work',f:()=>say('volusius.debt',[{k:'o.accept',f:()=>(Q('debt',1),say('volusius.go'))},{k:'o.refuse',f:()=>null}])});
  if(q===2)o.unshift({k:'o.debtgive',v:{m:money(96)},f:()=>{if(!pay(96))return say('nomoney');s.money+=32;Q('debt',3);att('volusius',30);rep('town',4);return say(s.flags.debt==='paid'?'volusius.thx2':'volusius.thx')}},{k:'o.debtlie',v:{c:chance(30)},f:()=>{Q('debt',4);if(roll(chance(30)))return say('volusius.believed');att('volusius',-70);rep('town',-10);return say('volusius.caught')}});
  return say((s.att.volusius||0)<-40?'volusius.angry':q===3?'volusius.friend':'volusius.hi',[...((s.att.volusius||0)<-40?[]:o),bye])},
 attius(){const s=S(),q=s.q.debt||0;if(q===1)return say('attius.debt',[
   {k:'attius.o.talk',v:{c:chance(38)},f:()=>{if(s.flags.attTry===day())return say('attius.tired');s.flags.attTry=day();if(!roll(chance(38)))return say('attius.no');s.money+=96;s.flags.debt='talk';att('attius',8);Q('debt',2);return say('attius.gives')}},
   {k:'attius.o.press',f:()=>{s.money+=96;s.flags.debt='threat';att('attius',-60);rep('town',-7);Q('debt',2);return say('attius.scared')}},
   {k:'attius.o.pay',v:{m:money(96)},f:()=>{if(s.money<96)return say('nomoney');s.flags.debt='paid';s.flags.tip=1;att('attius',60);rep('town',7);Q('debt',2);return say('attius.saved')}},bye]);
  const a=s.att.attius||0;return say(a>30?'attius.friend':a<-30?'attius.fear':'attius.hi')},
 fabia:()=>say(S().rep.town<-15?'fabia.cold':'fabia.hi',[{k:'o.shop',f:()=>ui.trade('food')},{k:'o.news',f:()=>say(S().event?'ev.'+S().event:'ev.none')},bye]),
 velius(){const s=S(),q=s.q.road||0,o=[];if((s.att.velius||0)<-40)return say('velius.never');o.push({k:'o.market',f:()=>ui.trade('goods')});
  if(!q&&!s.flags.camp)o.unshift({k:'o.work',f:()=>say('velius.road',[{k:'o.accept',f:()=>(Q('road',1),s.seen.camp=1,say(s.flags.tip?'velius.go':'velius.go'))},{k:'o.refuse',f:()=>null}])});
  if(has('strongbox'))o.unshift({k:'velius.o.box',f:()=>{take('strongbox');s.money+=256;Q('road',3);att('velius',50);rep('town',9);return say('velius.thx')}});
  if(q===4)o.unshift({k:'velius.o.lie',v:{c:chance(25)},f:()=>{Q('road',5);if(roll(chance(25)))return say('velius.believed');att('velius',-80);rep('town',-14);return say('velius.caught')}});
  return say(q===3?'velius.friend':'velius.hi',[...o,bye])},
 cornelia:()=>say(S().arena.wins>2?'cornelia.star':'cornelia.hi',[{k:'cornelia.o.room',v:{m:money(8)},f:()=>{if(!pay(8))return say('nomoney');act.sleep();return null}},{k:'o.shop',f:()=>ui.trade('inn')},{k:'o.news',f:()=>say(['rum.1','rum.2','rum.3','rum.4'][(day()+Math.floor(hour()/5))%4])},bye]),
 philon(){const s=S(),bad=G.player.hp<96||s.inj.arm>0||s.inj.leg>0,c=16+(s.inj.arm>0||s.inj.leg>0?24:0);return say(bad?'philon.hurt':'philon.hi',[...(bad?[{k:'philon.o.heal',v:{m:money(c)},f:()=>{if(!pay(c))return say(s.money<8&&!s.flags.free?'philon.free':'nomoney',[...(s.money<8&&!s.flags.free?[{k:'philon.o.thanks',f:()=>{s.flags.free=1;heal();return null}}]:[bye])]);heal();return say('philon.done')}}]:[]),{k:'o.shop',f:()=>ui.trade('medic')},bye])},
 publius:()=>say('publius.hi',[{k:'publius.o.give',v:{m:money(16)},f:()=>{if(!pay(16))return say('nomoney');if(S().flags.gift!==day()){S().flags.gift=day();rep('town',3)}return say('publius.thx')}},{k:'publius.o.rome',f:()=>say('publius.rome',[{k:'publius.o.more',f:()=>say('publius.rome2')},bye])},bye]),
 decimus:()=>say('decimus.hi',[{k:'decimus.o.work',v:{m:money(12)},f:()=>{if(hour()>15||hour()<6)return say('decimus.late');if(S().food<18)return say('decimus.hungry');act.pass(240,()=>{S().money+=12;S().food=Math.max(5,S().food-20);gain('athletics',1.4)});return null}},bye]),
 scantius(){const s=S(),w=s.arena.wins,o=[];const n=Math.min(w,3);o.push({k:'scantius.o.fight',f:()=>{if(hour()<7.5||hour()>18.5)return say('scantius.late');if(G.player.hp<35)return say('scantius.hurt');if(s.min<s.arena.next)return say('scantius.wait');return say('scantius.f'+n,[{k:'scantius.o.go',v:{m:money([128,320,800,360][n])},f:()=>{act.arena(n);return null}},{k:'o.refuse',f:()=>null}])}});
  o.push({k:'scantius.o.train',v:{m:money(32)},f:()=>{if(hour()>17||hour()<6.5)return say('scantius.late');if(!pay(32))return say('nomoney');act.pass(120,()=>{const k=ITEMS[G.player.weapon].cat;gain(k,3.2);gain('shield',2.2);gain('athletics',1.2);S().food=Math.max(5,S().food-10)});return null}},{k:'scantius.o.how',f:()=>say('scantius.how')});return say(w>2?'scantius.star':w?'scantius.again':'scantius.hi',[...o,bye])},
 guard1:()=>say(S().rep.town<-15?'guard.bad':hour()>20||hour()<5?'guard.night':'guard.hi'),guard2:()=>say('guard.bridge'),guard3:()=>say('legion.1'),guard4:()=>say('legion.2'),
 farmer1:()=>say('farmer.hi'),farmer2:()=>say('farmer.hi2'),glad1:()=>say(S().arena.wins?'glad.resp':'glad.hi'),glad2:()=>say('glad.hi2'),
 camp(){const s=S(),b=s.arena.wins>1?35:12;return say(s.q.road===1?'camp.box':'camp.hi',[{k:'camp.o.fight',f:()=>{act.camp();return null}},{k:'camp.o.pay',v:{m:money(120)},f:()=>{if(!pay(120))return say('camp.poor',[{k:'camp.o.fight',f:()=>{act.camp();return null}},{k:'camp.o.leave',f:()=>{act.campLeave();return null}}]);act.campDone('paid');return say('camp.sold')}},
   {k:'camp.o.talk',v:{c:chance(b)},f:()=>{if(roll(chance(b))){act.campDone('talked');return say('camp.convinced')}return say('camp.no',[{k:'camp.o.fight',f:()=>{act.camp();return null}}])}},{k:'camp.o.leave',f:()=>{act.campLeave();return null}}])},
};
function heal(){G.player.hp=100;S().inj.arm=S().inj.leg=0;act.pass(60)}
export function talk(o){if(o.def?.cit){const s=S(),n=(Math.floor(o.seed*97)+day())%6;return say(s.arena.wins>1&&o.seed>.4?'cit.fan':s.rep.town<-15?'cit.bad':s.rep.town>14&&o.seed<.3?'cit.good':hour()>19?'cit.night':G.weather>.4?'cit.rain':'cit.'+n)}return(D[o.id]||(()=>say('cit.0')))()}
export const nodeFor=id=>D[id]();
export const quests=()=>{const s=S(),o=[];const add=(id,st,fin)=>o.push({id,st,fin});const w=s.arena.wins;add('arena',Math.min(w,3),w>2);if(s.q.debt)add('debt',s.q.debt,s.q.debt>2);if(s.q.road)add('road',s.q.road,s.q.road>2&&s.q.road!==4);return o};
