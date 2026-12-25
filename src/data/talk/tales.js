import {G,day,hour,give,take,has,gain,rep,fame,att,famed} from '../../core/state.js';import {say,Q,pay,chance,roll,need,bye,S} from './core.js';import {act,ok} from '../../systems/actions.js';import {money} from '../../systems/i18n.js';import {judge} from '../../systems/comps.js';import * as CR from '../../systems/crime.js';import {infl,lean} from '../../systems/politics.js';import {market} from '../../systems/market.js';
// Ten stories told by the people of the towns. Every one can end in several ways, and most of them come back later.
export const o=(k,f,v)=>({k,v,f});
// An attempt that depends on skill and may be made once a day.
export const attempt=(k,b,yes,no)=>o(k,()=>{const F=S().flags;if(F['t.'+k]===day())return say('attius.tired');F['t.'+k]=day();return roll(chance(b))?yes():no()},{c:chance(b)});
export const later=(d,k,f)=>(S().later||=[]).push({d:day()+d,k,f});
export const q=k=>S().q[k]||0,st=(k,v)=>{Q(k,v);act.refresh()};
const clue=(k,n)=>{const F=S().flags;F[k]=(F[k]||0)|n},clues=k=>{let n=S().flags[k]||0,c=0;while(n){c+=n&1;n>>=1}return c},knows=(k,n)=>!!((S().flags[k]||0)&n);
export const offer=(k,ask,go,first)=>o('o.work',()=>say(ask,[o('o.accept',()=>{st(k,1);first?.();return say(go)}),o('o.refuse',()=>null)]));
// What happens long after the hero has left.
export const AFTER={x(){},
 attius(){S().dead.attius=1;rep('town',-4)},eutychGift(){S().money+=480},vow(){rep('town',2)},
 glassgift(){give('glass',3);S().money+=160},ennia(){att('glassp',-30)},
 camp(){rep('castra',6)},campbad(){rep('castra',-6)},
 wolfgift(){give('pelt',4);rep('montes',6)},wolfbad(){rep('montes',-3)},
 feudpeace(){rep('montes',10);give('wool',3)},feudwar(){rep('montes',-8)},
 maro(){gain('blade',4)},grain(){const M=market('vibianum');M.grain+=14},
 smith(){give('spatha',1,100,2)},errand(){S().money+=240},school(){infl(4)},
 will(){infl(6);S().money+=640}};
export function tales(news){const s=S();if(!s.later?.length)return;for(const e of s.later.filter(e=>e.d<=day())){AFTER[e.f]?.();news(e.k,{},1)}s.later=s.later.filter(e=>e.d>day())}
const sick=()=>S().flags.fvs?[]:[o('fv.o.sick',()=>{S().flags.fvs=1;return say('fv.sick')})];
const s4=n=>rep('town',n),sfxCheer=()=>gain('speech',3);
export const TALES={
 // A muleteer dead under the bridge. The town wants a name, not necessarily the right one.
 murder:{fin:[4,5,6,7],at:{
  guard2:()=>q('murder')===0?[offer('murder','mu.ask','mu.go')]:q('murder')===1&&clues('mu')?[o('mu.o.name',()=>say('mu.name',[
    o('mu.o.attius',()=>{st('murder',4);later(6,'la.attius','attius');s4(-2);S().money+=320;return say('mu.attius')}),
    ...(knows('mu',16)||clues('mu')>2?[o('mu.o.eutych',()=>{st('murder',5);S().money+=320;rep('town',6);judge('law');later(5,'la.eutych','vow');return say('mu.eutych')})]:[]),
    o('mu.o.bandits',()=>{st('murder',6);S().money+=80;later(12,'la.gift','eutychGift');return say('mu.bandits')}),bye]))]:[],
  philon:()=>q('murder')===1&&!knows('mu',1)?[o('mu.o.body',()=>{clue('mu',1);return say('mu.philon')})]:[],
  cornelia:()=>q('murder')===1&&!knows('mu',2)?[o('mu.o.last',()=>{clue('mu',2);return say('mu.cornelia')})]:[],
  velius:()=>q('murder')===1&&!knows('mu',4)?[o('mu.o.cart',()=>{clue('mu',4);return say('mu.velius')})]:[],
  attius:()=>q('murder')===1&&!knows('mu',8)?[o('mu.o.you',()=>{clue('mu',8);return say('mu.me')})]:[],
  eutych(){const v=q('murder');if(v===5)return[];if(v!==1||knows('mu',16))return v===1?[o('mu.o.take',()=>{st('murder',7);S().money+=960;judge('steal');att('eutych',-80);return say('mu.black')},{m:money(960)})]:[];return[clues('mu')>1?attempt('mu.o.confess',clues('mu')*14+10,()=>{clue('mu',16);return say('mu.truth')},()=>say('mu.lies')):o('mu.o.where',()=>say('mu.lies'))]}}},
 // The little bronze Fortune stolen from the temple.
 statue:{fin:[3,4,5,6],at:{
  publius:()=>q('statue')===0?[offer('statue','fo.ask','fo.go')]:q('statue')===2?[o('fo.o.give',()=>{st('statue',3);rep('town',10);att('publius',50);S().flags.luck=1;return say('fo.thx')}),o('fo.o.tell',()=>{st('statue',4);rep('town',14);infl(-3);att('helvius',-70);att('publius',50);judge('law');later(9,'la.helvius','vow');return say('fo.told')})]:[],
  goodsr:()=>q('statue')===1?[o('fo.o.buy',()=>need(960,()=>{st('statue',2);return say('fo.got')}),{m:money(960)}),attempt('fo.o.threat',26,()=>{st('statue',2);rep('roma',2);return say('fo.scared')},()=>say('fo.laugh')),o('fo.o.steal',()=>{const c=CR.stealChance(null,24);gain('stealth',2);if(Math.random()*100<c){st('statue',2);judge('steal');return say('fo.stolen')}CR.offend('theft',null,2);return say('fo.caught')},{c:CR.stealChance(null,24)})]:[],
  helvius:()=>q('statue')===2?[o('fo.o.black',()=>{st('statue',5);S().money+=1600;infl(8);judge('betray');rep('town',-4);return say('fo.black')},{m:money(1600)})]:[],
  argent:()=>q('statue')===2?[o('fo.o.sell',()=>{st('statue',6);S().money+=2400;judge('steal',8);later(15,'la.fortuna','vow');return say('fo.sold')},{m:money(2400)})]:[]}},
 // The glassmaker's daughter and a gladiator.
 glass:{fin:[3,4,6],at:{
  glassp:()=>q('glass')===0?[offer('glass','gs.ask','gs.go')]:q('glass')===2?[o('gs.o.home',()=>{st('glass',3);S().money+=960;later(40,'la.ennia','ennia');return say('gs.thx')})]:q('glass')===5?[attempt('gs.o.bless',30,()=>{S().flags.gsb=1;st('glass',6);S().money+=640;later(45,'la.child','glassgift');return say('gs.bless')},()=>say('gs.curse')),o('gs.o.lie',()=>{st('glass',4);return say('gs.lied')})]:[],
  ennia:()=>q('glass')===1?[attempt('gs.o.persuade',18,()=>{st('glass',2);return say('gs.goes')},()=>say('gs.stays')),o('gs.o.why',()=>{S().flags.gsk=1;return say('gs.love')})]:q('glass')===5||q('glass')===6?[o('gs.o.how',()=>say('gs.happy'))]:[],
  vettius:()=>q('glass')===1&&S().flags.gsk?[o('gs.o.buyout',()=>need(3200,()=>{st('glass',5);judge('free',12);return say('gs.free')}),{m:money(3200)}),...(S().glad.free||S().arena.wins>5?[o('gs.o.fame',()=>{st('glass',5);judge('free',12);return say('gs.fame')})]:[])]:[],
  cglad2:()=>q('glass')===1&&S().flags.gsk?[o('gs.o.night',()=>{if(hour()<20&&hour()>5)return say('gs.day');const c=CR.stealChance(null,20);gain('stealth',3);if(Math.random()*100<c){st('glass',5);judge('free',14);return say('gs.fled')}CR.offend('burglary',null,2.2);return say('gs.failed')},{c:CR.stealChance(null,20)})]:[]}},
 // Fever in the winter camp. The surgeon blames the marsh, the sacks say otherwise.
 fever:{fin:[4,5,6],at:{
  lsurgeon:()=>q('fever')===0?[offer('fever','fv.ask','fv.go')]:q('fever')===2?[...sick(),o('fv.o.herbs',()=>{st('fever',S().flags.fvg?3:6);rep('castra',5);S().money+=320;if(!S().flags.fvg)later(14,'la.fever','campbad');return say(S().flags.fvg?'fv.better':'fv.thx')})]:q('fever')===1?sick():[],
  hiller:()=>q('fever')===1?[o('fv.o.root',()=>need(120,()=>{st('fever',2);return say('fv.root')}),{m:money(120)})]:[],
  quarter:()=>[1,2,3].includes(q('fever'))&&S().flags.fvs?[...(S().flags.fvg?[o('fv.o.bribe',()=>{st('fever',5);S().money+=1280;judge('betray');later(14,'la.fever','campbad');return say('fv.bribe')},{m:money(1280)})]:[o('fv.o.sack',()=>{const c=CR.stealChance(null,40);if(Math.random()*100<c){S().flags.fvg=1;gain('stealth',2);act.autosave();return say('fv.rot')}return say('fv.nosack')},{c:CR.stealChance(null,40)})])]:[],
  varius:()=>S().flags.fvg&&[1,2,3].includes(q('fever'))?[o('fv.o.report',()=>{st('fever',4);rep('castra',14);S().legion.merit+=12;S().money+=640;judge('army');judge('law');later(10,'la.camp','camp');return say('fv.just')})]:[]}},
 // A wolf that wears boots.
 wolf:{fin:[2,3,4,5],at:{
  shepherd:()=>q('wolf')===0?[offer('wolf','wf.ask','wf.go')]:q('wolf')===1&&S().flags.wfm?[attempt('wf.o.keep',34,()=>{st('wolf',2);rep('montes',6);judge('mercy',10);later(30,'la.wolf','wolfgift');return say('wf.keep')},()=>say('wf.nokeep')),o('wf.o.pay',()=>need(200,()=>{st('wolf',2);rep('montes',5);judge('mercy',10);later(30,'la.wolf','wolfgift');return say('wf.keep')}),{m:money(200)})]:[],
  lupus:()=>q('wolf')===1?[...(S().flags.wfm?[]:[o('wf.o.who',()=>{S().flags.wfm=1;act.autosave();return say('wf.boy')})]),...(S().flags.wfm?[o('wf.o.money',()=>need(160,()=>{st('wolf',3);judge('free',8);later(25,'la.wolfgone','vow');return say('wf.gone')}),{m:money(160)}),o('wf.o.seize',()=>{st('wolf',4);judge('cruel');S().flags.wfb=1;return say('wf.seized')})]:[])]:[],
  tillius:()=>q('wolf')===4&&S().flags.wfb?[o('wf.o.hand',()=>{S().flags.wfb=0;S().money+=480;S().legion.merit+=6;rep('castra',5);later(4,'la.fustuarium','wolfbad');return say('wf.handed')})]:[]}},
 // Blood for a well.
 blood:{fin:[4,5,6],at:{
  hiller:()=>q('blood')===0?[offer('blood','bl.ask','bl.go')]:q('blood')===2?[attempt('bl.o.price',44,()=>{st('blood',4);rep('montes',10);judge('mercy',10);later(20,'la.peace','feudpeace');return say('bl.peace')},()=>say('bl.spit')),o('bl.o.keep',()=>{st('blood',6);judge('steal');later(12,'la.blood','feudwar');return say('bl.kept')})]:q('blood')===3?[o('bl.o.done',()=>{st('blood',5);give('samnis');later(12,'la.blood','feudwar');return say('bl.dead')})]:[],
  breeder:()=>q('blood')===1?[attempt('bl.o.pay',30,()=>{st('blood',2);return say('bl.pays')},()=>say('bl.refuse')),o('bl.o.fight',()=>{act.fight({solo:1,noloot:1,foes:[act.foe('merc',G.player.x+2,G.player.y+.4,{name:'n.statius'})],win(){st('blood',3);judge('cruel');act.say(say('bl.won',[ok]),{name:'—'})}});return null})]:[],
  papius:()=>q('blood')===1&&!S().flags.blp?[o('bl.o.well',()=>{S().flags.blp=1;gain('speech',2);S().skills.speech=Math.min(100,S().skills.speech+2);return say('bl.well')})]:[]}},
 // The old trainer wants to die on sand, not on straw.
 maro:{fin:[2,3,4],at:{
  doctore:()=>q('maro')===0&&(S().arena.wins>1||S().glad.fights>1)?[o('ma.o.sad',()=>say('ma.ask',[o('ma.o.fight',()=>{act.fight({solo:1,noloot:1,foes:[act.foe('samnite',G.player.x+2,G.player.y-.4,{name:'n.doctore',hp:105,pow:.95,yieldAt:0})],win(){act.say(say('ma.end',[o('ma.o.spare',()=>{st('maro',2);rep('capua',8);judge('mercy',10);later(12,'la.maro','maro');return say('ma.spared')}),o('ma.o.kill',()=>{st('maro',3);S().dead.doctore=1;G.actors=G.actors.filter(a=>a.id!=='doctore');rep('capua',5);judge('glory');give('gladius_fine',1,100,1);return say('ma.killed')})]),{name:'—'})},lose(){G.player.hp=30;G.player.state='idle';st('maro',4);rep('capua',4);later(9,'la.marowon','vow');act.say(say('ma.won',[bye]),{name:'—'})}});return null}),attempt('ma.o.live',22,()=>{st('maro',2);judge('mercy',10);later(12,'la.maro','maro');return say('ma.spared')},()=>say('ma.nolive')),bye]))]:[]}},
 // Verses on the wall.
 wall:{fin:[4,5,6],at:{
  helvius:()=>q('wall')===0?[offer('wall','wa.ask','wa.go')]:q('wall')===3?[o('wa.o.betray',()=>{st('wall',4);S().money+=480;infl(4);att('fabia',-90);att('helvius',30);judge('betray');later(5,'la.fabia','vow');return say('wa.betray')}),o('wa.o.none',()=>{st('wall',5);att('fabia',50);return say('wa.none')})]:[],
  cornelia:()=>q('wall')===1?[o('wa.o.hand',()=>{st('wall',2);return say('wa.cornelia')})]:[],
  philon:()=>q('wall')===2?[o('wa.o.letters',()=>{st('wall',3);return say('wa.philon')})]:[],
  fabia:()=>q('wall')===3?[o('wa.o.you',()=>say('wa.fabia',[attempt('wa.o.write',28,()=>{st('wall',6);rep('town',10);att('fabia',70);att('helvius',-30);judge('trick');sfxCheer();later(8,'la.grain','grain');return say('wa.verse')},()=>say('wa.badverse')),bye]))]:[]}},
 // A boy of the Subura.
 bird:{fin:[2,3,4,5],at:{
  pullus:()=>q('bird')===0?[o('bi.o.hand',()=>say('bi.caught',[
    o('bi.o.smith',()=>need(480,()=>{st('bird',2);judge('mercy',10);later(60,'la.smith','smith');return say('bi.smith')}),{m:money(480)}),
    o('bi.o.errand',()=>{st('bird',3);S().flags.bird=1;later(30,'la.errand','errand');return say('bi.errand')}),
    o('bi.o.school',()=>need(960,()=>{st('bird',4);judge('mercy',8);later(70,'la.school','school');return say('bi.school')}),{m:money(960)}),
    o('bi.o.lictor',()=>{st('bird',5);judge('law');judge('cruel');rep('roma',1);later(20,'la.mines','x');return say('bi.lictor')}),bye]))]:q('bird')===3?[o('bi.o.news',()=>say('bi.news'+(day()%4)))]:[]}},
 // A will with two endings.
 will:{fin:[4,5,6],at:{
  licinia:()=>q('will')===0?[offer('will','wi.ask','wi.go')]:[2,3].includes(q('will'))?[o('wi.o.truth',()=>say('wi.angry'))]:[],
  fisher:()=>q('will')===1?[o('wi.o.seal',()=>{st('will',2);return say('wi.tin')})]:[],
  innr:()=>q('will')===2?[o('wi.o.chrys',()=>{st('will',3);return say('wi.chrys')})]:[],
  princeps:()=>q('will')>1&&q('will')<4?[attempt('wi.o.just',36,()=>{st('will',4);rep('roma',8);judge('law',10);S().money+=320;later(25,'la.will','will');return say('wi.just')},()=>say('wi.unsure')),attempt('wi.o.lie',12,()=>{st('will',5);S().money+=3200;judge('betray');lean('porcii',-6);return say('wi.lie')},()=>{rep('roma',-6);return say('wi.caught')}),...(q('will')===3?[o('wi.o.share',()=>{if(S().skills.speech<25)return say('wi.unsure');st('will',6);S().money+=1280;rep('roma',5);infl(4);judge('mercy');return say('wi.share')})]:[])]:[]}},
};
export function taleOpts(id){const L=[];for(const k in TALES){const f=TALES[k].at[id];if(f)L.push(...f())}
 // One new request at a time, so that nobody greets a stranger with a list of errands.
 let first=0;return L.filter(x=>x.k!=='o.work'||!first++)}
