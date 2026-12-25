import {G,gain,day} from '../core/state.js';import {ITEMS} from '../data/items.js';import {PEOPLE} from '../data/people.js';import {path,free,collide} from '../world/nav.js';import {angDiff,clamp,dist} from '../core/math.js';
// Five people with their own opinions. ap = approval, -100..100.
const ai={foe:0,speed:2.15,block:.35,dodge:.15,aggr:1,heavy:.15,react:.16,combo:1,pow:.85,yieldAt:0,pref:0};
export const COMP={
 pallant:{cost:320,wage:28,hp:112,ai:{...ai,block:.6,pow:.98,throws:'pilum',ammo:2},weapon:'gladius',shield:'scutum',armor:'hamata',helmet:'galea',job:'command',like:['mercy','army','law'],hate:['steal','betray']},
 norbanus:{cost:0,wage:40,hp:80,ai:{...ai,dodge:.3,combo:2,pow:.86},weapon:'spatha',shield:'parma',armor:'leather',job:'speech',like:['politics','luxury','glory'],hate:['poor','menial']},
 duvius:{cost:960,wage:20,hp:138,ai:{...ai,heavy:.42,pow:1.14,speed:2.25},weapon:'securis',shield:'parma',armor:null,job:'fight',like:['glory','mercy','free'],hate:['slaver','cruel']},
 iris:{cost:160,wage:32,hp:70,ai:{...ai,dodge:.55,aggr:1.4,combo:3,pow:.74,speed:2.6},weapon:'sica',shield:null,armor:'leather',job:'stealth',like:['steal','trick','free'],hate:['law','cruel']},
 sabina:{cost:200,wage:24,hp:82,ai:{...ai,bow:17,dodge:.25,pow:.8},weapon:'bow',melee:'pugio',shield:null,armor:'leather',job:'scout',like:['free','mercy','law'],hate:['cruel','army']},
 eponina:{cost:480,wage:28,hp:98,ai:{...ai,aggr:1.3,dodge:.3,pow:.96,speed:2.4},weapon:'hasta',shield:'parma',armor:'leather',job:'ride',like:['free','glory','mercy'],hate:['slaver','betray']},
 theron:{cost:640,wage:44,hp:74,ai:{...ai,dodge:.35,aggr:.7,pow:.7},weapon:'pugio',shield:null,armor:null,job:'heal',like:['mercy','politics','law'],hate:['cruel','steal']},
 paser:{cost:400,wage:30,hp:92,ai:{...ai,dodge:.3,combo:2,pow:.88},weapon:'sica',shield:'parma',armor:'leather',job:'pilot',like:['trick','luxury','mercy'],hate:['slaver','law']}};
const FEUD=[['pallant','duvius'],['norbanus','iris'],['eponina','pallant'],['theron','duvius']];
const defOf=id=>{for(const k in PEOPLE)if(PEOPLE[k][id])return PEOPLE[k][id];return{}};
export const inParty=id=>G.S.party.includes(id);
export const state=id=>G.S.comps[id]||={ap:10,hp:100,met:day()};
export function recruit(id){const c=state(id);c.joined=day();c.gone=0;G.S.party.push(id);const a=G.actors.find(q=>q.id===id);if(a)G.actors=G.actors.filter(q=>q!==a);addParty(a)}
export function dismiss(id,why){G.S.party=G.S.party.filter(q=>q!==id);G.actors=G.actors.filter(a=>a.id!==id);const c=state(id);if(why)c.gone=why;for(const u of G.S.army.units)if(u.cmd===id)u.cmd=null}
export const make=(id,x,y)=>{const C=COMP[id],c=state(id),d=defOf(id);return{id,npc:1,comp:1,follow:1,def:{look:d.look,extra:0,sched:[[0,x,y,0,'idle']]},look:d.look,ai:{...C.ai,hp:C.hp},x,y,a:0,hp:C.hp*c.hp/100,max:C.hp,sta:100,state:'idle',st:0,anim:0,seed:.4,speed:0,phase:0,drawn:0,weapon:C.weapon,shield:C.shield,armor:C.armor,helmet:null,ammo:C.ai.ammo||0,cd:1,side:1,habit:{},route:[],kind:id}};
export function addParty(at){const p=G.player;G.S.party.forEach((id,i)=>{if(G.actors.some(a=>a.id===id))return;let x=at?.x??p.x-.9-i*.3,y=at?.y??p.y+.8+i*.4;if(!free(x,y)){x=p.x;y=p.y}G.actors.push(make(id,x,y))})}
export const allies=()=>G.actors.filter(a=>a.comp&&a.hp>a.max*.15&&state(a.id).hp>15);
export function afterFight(lethal){for(const a of G.actors)if(a.comp){const c=state(a.id);if(a.state==='dead'&&lethal&&Math.random()<.14&&c.joined<day()-3){c.gone='dead';G.S.dead[a.id]=1;G.S.party=G.S.party.filter(q=>q!==a.id);G.S.news.push({d:day(),k:'news.compdead',v:{n:'n.'+a.id}})}else{c.hp=Math.max(12,a.hp/a.max*100);if(a.state==='dead'||a.state==='yield'){a.hp=a.max*.12}a.state='idle';a.ammo=a.ai.ammo||0}}}
// Everything the hero does is judged by those who watch.
export function judge(tag,k=6){for(const id of G.S.party){const C=COMP[id],c=state(id);if(C.like.includes(tag))c.ap=clamp(c.ap+k,-100,100);if(C.hate.includes(tag))c.ap=clamp(c.ap-k*1.3,-100,100)}}
export function daily(say){const S=G.S;if(S.party.includes('theron')){for(const k of['arm','leg'])S.inj[k]=Math.max(0,S.inj[k]-900);if(!G.fight&&G.player)G.player.hp=Math.min(100,G.player.hp+30);for(const id of S.party)state(id).hp=Math.min(100,state(id).hp+16)}for(const id of[...S.party]){const C=COMP[id],c=state(id);c.hp=Math.min(100,c.hp+14);const a=G.actors.find(q=>q.id===id);if(a&&!G.fight)a.hp=a.max*c.hp/100;
  if((day()-(c.joined||0))%7===0&&day()>c.joined){if(S.money>=C.wage*7)S.money-=C.wage*7;else{c.ap-=14;say('co.unpaid',{n:'n.'+id})}}
  if(c.ap<-45){if(id==='norbanus'&&S.money>200||id==='iris'&&S.money>200){const m=Math.floor(S.money*.35);S.money-=m;dismiss(id,'betrayed');say('co.betray.'+id,{m})}else{dismiss(id,'left');say('co.left',{n:'n.'+id})}}}
 for(const[a,b]of FEUD)if(inParty(a)&&inParty(b)&&!state(a)['feud'+b]&&day()-(state(a).joined||0)>3){state(a)['feud'+b]=1;S.flags.feud=[a,b]}}
export function follow(o,dt,i){const p=G.player;o.anim+=dt;if(o.talk>0){o.talk-=dt;o.speed=0;if(o.talk<=0)o.state='idle';return}const d=dist(o,p);if(d>13){for(const[q,w]of[[-.9,.7],[.8,.8],[0,1.1],[1.1,0],[0,0]])if(free(p.x+q,p.y+w)){o.x=p.x+q;o.y=p.y+w;break}o.route=[];return}
 const far=1.25+i*.55;if(d<far){o.speed*=.7;if(o.speed<.1){o.speed=0;o.state='idle'}o.route=[];return}const sp=clamp(d*1.35,1.4,G.player.mounted?6.2:3.7);let tx=p.x,ty=p.y;o.rt=(o.rt||0)-dt;if(d>3.2){if(o.rt<=0){o.rt=.7;o.route=path(o.x,o.y,p.x,p.y)}if(o.route.length){while(o.route.length&&Math.hypot(o.route[0][0]-o.x,o.route[0][1]-o.y)<.35)o.route.shift();if(o.route[0])[tx,ty]=o.route[0]}}
 const dx=tx-o.x,dy=ty-o.y,l=Math.hypot(dx,dy)||1;o.x+=dx/l*sp*dt;o.y+=dy/l*sp*dt;o.a+=angDiff(Math.atan2(dy,dx),o.a)*Math.min(1,dt*9);o.speed=sp;o.phase+=sp*dt*(sp>2.3?4.2:5.2);o.state='walk';o.mounted=0;collide(o,.2,false)}
