import {G,day,hour,give,take,gain,rep,att,famed} from '../../core/state.js';import {say,need,bye,S} from './core.js';import {act} from '../../systems/actions.js';import {money} from '../../systems/i18n.js';import {judge} from '../../systems/comps.js';import * as CR from '../../systems/crime.js';import {infl,lean} from '../../systems/politics.js';import {TALES,AFTER,o,attempt,later,q,st,offer} from './tales.js';import {seller,medic,inn,smith} from './towns.js';
// Gaul, Athens and Alexandria: their people and six stories.
Object.assign(AFTER,{gaulgood(){rep('bibracte',12);give('spatha',1,100,2)},gaulgift(){rep('bibracte',5);S().money+=320},gaulbad(){rep('bibracte',-30);rep('castra',4)},hungergood(){rep('bibracte',8);give('wool',4)},hungerbad(){rep('bibracte',-14)},hungerfire(){rep('bibracte',-4)},
 athens(){rep('athenae',10);S().money+=640},athensbad(){rep('athenae',-16)},debate(){infl(6);gain('speech',4)},scrollgood(){rep('alexandria',8);give('salve',3)},scrollbad(){rep('alexandria',-6)},catgood(){rep('alexandria',10)},catship(){S().money+=800;rep('roma',3)},catbad(){rep('castra',-10);rep('roma',-4)}});
// A theft from a place rather than from a person: once a day.
const sneak=(k,b,yes)=>{const c=CR.stealChance(null,b);return o(k,()=>{const F=S().flags;if(F['t.'+k]===day())return say('attius.tired');F['t.'+k]=day();gain('stealth',3);if(Math.random()*100<c){judge('steal');return yes()}CR.offend('burglary',null,2);return say('land.caught')},{c})};
const grain=()=>S().inv.filter(e=>e.id==='grain').reduce((a,e)=>a+(e.n||1),0);
Object.assign(TALES,{
 // A hostage boy and a druid's oath.
 oath:{fin:[3,4,5],at:{
  diviciac:()=>q('oath')===0?[offer('oath','oa.ask','oa.go')]:q('oath')===2?[o('oa.o.back',()=>{const b=S().flags.bail;st('oath',b?3:4);rep('bibracte',b?22:14);judge('mercy');b?later(24,'la.oath3','gaulgood'):later(14,'la.oath4','gaulgift');return say(b?'oa.home3':'oa.home4')})]:[],
  varius:()=>q('oath')===1?[o('oa.o.bail',()=>{S().flags.bail=1;st('oath',2);return say('oa.bail')}),o('oa.o.pay',()=>need(2400,()=>{S().flags.bail=0;st('oath',2);return say('oa.paid')}),{m:money(2400)}),attempt('oa.o.talk',26,()=>{S().flags.bail=0;st('oath',2);return say('oa.talked')},()=>say('oa.no')),o('oa.o.tell',()=>{st('oath',5);S().money+=1600;judge('betray',14);rep('castra',8);later(18,'la.oath5','gaulbad');return say('oa.told')},{m:money(1600)})]:[]}},
 // A winter without bread, and a man who has all of it.
 hunger:{fin:[3,4,5,6],at:{
  nantia:()=>q('hunger')===0?[offer('hunger','hu.ask','hu.go')]:q('hunger')===1&&grain()>=10?[o('hu.o.give',()=>{take('grain',10);st('hunger',3);rep('bibracte',24);judge('mercy');later(30,'la.hunger3','hungergood');return say('hu.given')})]:[],
  umbrenus:()=>q('hunger')===1?[attempt('hu.o.half',22,()=>{st('hunger',6);rep('bibracte',14);later(20,'la.hunger6','hungergood');return say('hu.half')},()=>say('hu.no')),o('hu.o.bribe',()=>{st('hunger',5);S().money+=1200;judge('cruel',8);later(16,'la.hunger5','hungerbad');return say('hu.bribe')},{m:money(1200)}),sneak('hu.o.steal',18,()=>{st('hunger',4);rep('bibracte',18);later(22,'la.hunger4','hungerfire');return say('hu.stolen')})]:[]}},
 // Two Athenas, and only one of them old.
 marble:{fin:[3,4,5,6],at:{
  praxias:()=>q('marble')===0?[offer('marble','ma.ask','ma.go')]:q('marble')===2?[o('ma.o.done',()=>{st('marble',3);rep('athenae',18);S().money+=480;later(35,'la.marble3','athens');return say('ma.done')})]:[],
  avianius:()=>q('marble')===1?[sneak('ma.o.swap',20,()=>{st('marble',2);return say('ma.swapped')}),o('ma.o.buy',()=>need(4800,()=>{st('marble',6);rep('athenae',30);infl(6);later(25,'la.marble6','athens');return say('ma.bought')}),{m:money(4800)}),o('ma.o.tell',()=>{st('marble',5);S().money+=1600;judge('betray',10);later(20,'la.marble5','athensbad');return say('ma.told')},{m:money(1600)})]:[],
  lysis:()=>q('marble')===1?[attempt('ma.o.public',30,()=>{st('marble',4);rep('athenae',22);judge('law');later(18,'la.marble4','athens');return say('ma.public')},()=>say('ma.hush'))]:[]}},
 // A dispute under the painted stoa.
 debate:{fin:[2,3],at:{philost:()=>q('debate')===0?[offer('debate','de.ask','de.go')]:q('debate')===1?[o('de.o.begin',()=>round(1,0))]:[]}},
 // The library keeps the originals.
 scroll:{fin:[3,4,5],at:{
  ammon:()=>q('scroll')===0?[offer('scroll','sc.ask','sc.go')]:q('scroll')===2?[o('sc.o.back',()=>{const c=S().flags.copied;st('scroll',c?4:3);S().money+=960;rep('alexandria',12);later(26,c?'la.scroll4':'la.scroll3',c?'scrollgood':'scrollbad');return say(c?'sc.back4':'sc.back3')})]:[],
  heras:()=>q('scroll')===1?[o('sc.o.take',()=>{S().flags.copied=0;st('scroll',2);att('heras',-40);judge('law');return say('sc.took')}),o('sc.o.copy',()=>{S().flags.copied=1;st('scroll',2);att('heras',50);judge('mercy');act.pass(600);return say('sc.copied')})]:[],
  glassx:()=>q('scroll')===2?[o('sc.o.sell',()=>{st('scroll',5);S().money+=3200;judge('steal',8);rep('alexandria',-8);later(21,'la.scroll5','scrollbad');return say('sc.sold')},{m:money(3200)})]:[]}},
 // One dead cat and a thousand witnesses.
 cat:{fin:[3,4,5],at:{
  fadius:()=>q('cat')===0?[offer('cat','ca.ask','ca.go')]:[],
  petos:()=>q('cat')===1?[o('ca.o.rite',()=>need(960,()=>{st('cat',3);rep('alexandria',14);S().money+=480;later(15,'la.cat3','catgood');return say('ca.rite')}),{m:money(960)}),attempt('ca.o.plead',24,()=>{st('cat',3);rep('alexandria',10);S().money+=480;later(15,'la.cat3','catgood');return say('ca.plead')},()=>say('ca.no')),o('ca.o.give',()=>{st('cat',5);rep('alexandria',12);judge('betray',12);later(12,'la.cat5','catbad');return say('ca.gave')})]:[],
  capx:()=>q('cat')===1?[o('ca.o.ship',()=>hour()<20&&hour()>5?say('ca.day'):need(640,()=>{st('cat',4);rep('alexandria',-6);later(30,'la.cat4','catship');return say('ca.ship')}),{m:money(640)})]:[]}}});
// Three questions; an answer earns nothing by being clever if it is not honest.
const RIGHT=[1,2,0];
function round(i,n){if(i>3){const w=n>1;st('debate',w?2:3);gain('speech',w?6:3);rep('athenae',w?14:5);if(w)later(28,'la.debate','debate');return say(w?'de.win':'de.lose')}return say('de.q'+i,[0,1,2].map(k=>o(`de.a${i}${k}`,()=>round(i+1,n+(RIGHT[i-1]===k?1:0)))))}
const estate=()=>o('o.estate',()=>{act.panel('estate');return null});
const far=()=>o('sea.o.far',()=>{act.panel('map',{tab:'world'});return null});
export const T={
 diviciac:()=>say(q('oath')===5?'div.cold':S().hist.war?'div.war':'div.hi',[o('div.o.gods',()=>say('div.gods')),o('div.o.rome',()=>say('div.rome')),bye]),
 nantia:seller('nantia','nan.hi'),smithg:()=>smith('smithg','smg.hi'),umbrenus(){const n=seller('umbrenus','umb.hi')();n.o=[estate(),...n.o];return n},medicg:medic('medicg'),inng:inn('inng',8),segor:()=>say(q('oath')===3?'seg.3':'seg.4'),gwar1:()=>say(famed()<-15?'gwar.bad':'gwar.1'),gwar2:()=>say('gwar.2'),gguard1:()=>say(famed()<-15?'gwar.bad':'gwar.3'),
 philost:()=>say(q('debate')===2?'phi.friend':'phi.hi',[o('phi.o.study',()=>{if(S().flags.phi===day())return say('cic.tomorrow');return need(200,()=>{S().flags.phi=day();act.pass(180,()=>gain('speech',5));return null})},{m:money(200)}),o('phi.o.sulla',()=>say('phi.sulla')),bye]),
 praxias:()=>say(q('marble')===5?'pra.cold':'pra.hi'),avianius:()=>say(q('marble')===5?'avi.thx':'avi.hi',[estate(),bye]),lysis:()=>say('lys.hi'),kleon:seller('kleon','kle.hi'),myrrine:seller('myrrine','myr.hi'),clotha:seller('clotha','cloth.hi'),asklep:medic('asklep'),phormion:()=>say('phor.hi',[far(),bye]),inna:inn('inna',12),pupil1:()=>say('pup.1'),pupil2:()=>say('pup.2'),aguard1:()=>say(famed()<-15?'guard.bad':'agu.hi'),
 cleopatra(){const s=S(),O=[];if(!s.flags.cleo)O.push(o('cle.o.gift',()=>need(3200,()=>{s.flags.cleo=day();rep('alexandria',20);infl(10);give('perfume',4);return say('cle.gift')}),{m:money(3200)}));return say(s.flags.cleo?'cle.friend':'cle.hi',[...O,o('cle.o.rome',()=>say('cle.rome')),bye])},
 ammon:()=>say('amm.hi',[o('amm.o.read',()=>{if(S().flags.lib===day())return say('cic.tomorrow');S().flags.lib=day();act.pass(240,()=>{gain('trade',2);gain('speech',2)});return null}),bye]),petos:()=>say('pet.hi',[o('pet.o.serapis',()=>say('pet.serapis')),bye]),fadius:()=>say(q('cat')===5?'fad.cold':'fad.hi',[estate(),bye]),heras:medic('heras'),
 spicex:seller('spicex','spx.hi'),glassx:seller('glassx','glx.hi'),foodx:seller('foodx','fox.hi'),clothx:seller('clothx','cloth.hi'),capx:()=>say('cap.hi',[far(),bye]),innx:inn('innx',12),porterx:()=>say('porx.hi'),xguard1:()=>say(famed()<-15?'guard.bad':'xgu.1'),xguard2:()=>say('xgu.2')};
