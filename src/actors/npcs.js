import {G,hour} from '../core/state.js';import {path} from '../world/nav.js';import {angDiff,hash,rng} from '../core/math.js';
const SK=['#c99a74','#b9825c','#d8ae8a','#a87049','#c08d68'],HR=['#2c1c13','#3f2a1b','#5a4029','#221712','#6d5136','#8f8a82'];
const T={shoe:'#5a3d26'};
// sched: [fromHour, x, y, facing, state]; 'home' means indoors (hidden)
const day=(home,work,ev,h0=6.5,h1=18,h2=21.5)=>[[0,...home,0,'home'],[h0,...work],[h1,...(ev||home),...(ev?[]:[0,'home'])],[h2,...home,0,'home']];
const H={tav:[23.6,21],b1:[24,30.7],b2:[24.3,40.4],ins:[44.6,33],dom:[40,21],med:[32.8,40.4],farm:[9.6,39],lud:[44,57.4],tem:[31.4,21.7],smi:[24.1,27.6]};
export const DEFS={
 volusius:{look:{...T,skin:SK[3],hair:HR[1],bald:1,beard:1,tunic:'#6f5a43',bulk:1.13,trim:'#4a3a2a'},sched:day(H.smi,[25.15,26.35,Math.PI,'hammer'],[22.1,22.3,-1.57,'talk'],6,18)},
 fabia:{look:{...T,skin:SK[0],hair:HR[2],longhair:1,long:1,tunic:'#8a8f6a',palla:'#c08a3f',size:.95,bulk:.92},sched:day(H.ins,[29,25.1,1.57,'sell'],null,6.5,18)},
 velius:{look:{...T,skin:SK[4],hair:HR[2],beard:1,tunic:'#4f6470',clavi:'#d6c79c',cloak:'#7b3a2e',belly:1.16},sched:day(H.dom,[33.6,25.1,1.57,'sell'],[24.9,22.5,2.6,'talk'],7,18.5)},
 cornelia:{look:{...T,skin:SK[2],hair:HR[0],longhair:1,long:1,tunic:'#9a4b38',palla:'#d8c59a',size:.96,bulk:.95},sched:[[0,...H.tav,0,'home'],[7,22.1,21.1,1.4,'idle'],[24,...H.tav,0,'home']]},
 attius:{look:{...T,skin:SK[1],hair:HR[2],beard:1,tunic:'#a08a5f'},sched:day(H.b2,[19.9,21.05,1.57,'sit'],null,9,23,23.5)},
 scantius:{look:{...T,skin:SK[4],hair:HR[5],tunic:'#7b2d26',clavi:'#d9b765',cloak:'#40353a',belly:1.2,scar:1},sched:day(H.lud,[47.6,54.2,2.4,'idle'],null,7,19)},
 philon:{look:{...T,skin:SK[0],hair:HR[5],beard:1,long:1,tunic:'#d8cfb8',palla:'#5d7467'},sched:day(H.med,[33.2,41.5,.8,'idle'],null,6.5,20)},
 publius:{look:{...T,skin:SK[2],hair:HR[5],toga:'#ece4d2',tunic:'#d9ccb0',stripe:'#7a2438',wreath:1},sched:day(H.tem,[31.4,21.75,1.57,'pray'],null,6,17.5)},
 decimus:{look:{...T,skin:SK[1],hair:HR[1],beard:1,tunic:'#97835a',bulk:1.05},sched:day(H.farm,[10.9,39.9,.9,'idle'],null,5.5,18.5)},
 guard1:{guard:1,look:{...T,skin:SK[4],hair:HR[1],tunic:'#8f2f26',cloak:'#8e2a22',boots:1},patrol:[[26.4,34.6],[36.6,34.4],[39.2,29],[39.2,22.4],[27,22.3],[24.3,28.6]]},
 guard2:{guard:1,look:{...T,skin:SK[3],hair:HR[0],beard:1,tunic:'#8f2f26',cloak:'#8e2a22',boots:1},sched:[[0,53,33.5,2.3,'guard'],[24,53,33.5,2.3,'guard']]},
 guard3:{guard:1,legion:1,look:{...T,skin:SK[1],hair:HR[2],tunic:'#9a2f26',cloak:'#97281f',boots:1,bulk:1.06},patrol:[[19.5,34.2],[33,33.8],[31.2,24.6],[33,33.8],[48,34.2]]},
 guard4:{guard:1,legion:1,look:{...T,skin:SK[3],hair:HR[1],tunic:'#9a2f26',cloak:'#97281f',boots:1,bulk:1.04},patrol:[[20.2,35],[33.4,34.8],[32,25.1],[33.4,34.8],[48.6,35]]},
 farmer1:{extra:1,look:{...T,skin:SK[3],hair:HR[0],tunic:'#b39c6c'},sched:day(H.farm,[8.2,45.3,.6,'hoe'],null,6,18)},
 farmer2:{extra:1,look:{...T,skin:SK[1],hair:HR[4],tunic:'#8f8058',beard:1},sched:day(H.farm,[10.2,48.4,2.1,'hoe'],null,6.3,18.2)},
 glad1:{extra:1,look:{...T,skin:SK[1],hair:HR[0],bare:1,tunic:'#6d5a3f',bulk:1.12},sched:day(H.lud,[46.2,56.9,-.1,'train'],null,7,17)},
 glad2:{extra:1,look:{...T,skin:SK[3],hair:HR[1],bare:1,tunic:'#7a3328',bulk:1.1,strap:1},sched:day(H.lud,[48,57.8,-.5,'train'],null,7,17)},
};
const r=rng(91);const tun=['#b79d74','#8a5b45','#6e7564','#c2ab85','#7c4a3a','#a28a55','#59666c','#cbbd9e'];
const spots=[[27.4,28],[31,28.4],[34.6,31.4],[36.4,31],[28,32],[29.2,31.3],[33.6,27.4],[29.2,27.4],[26,22.4],[35.4,22.4],[38.8,30.6],[32,34.4],[22,34.5],[43,34.6],[36.6,30.3],[24.4,33]];
const homes=[H.ins,H.dom,H.b1,H.b2,H.ins,H.dom,H.ins,H.b1,H.ins,H.b2];
for(let i=0;i<10;i++){const f=i%3===1,rich=i===3||i===8;DEFS['cit'+i]={cit:1,female:f,home:homes[i],h0:6.6+r()*2,h1:18+r()*3,look:{...T,skin:SK[Math.floor(r()*5)],hair:HR[Math.floor(r()*6)],tunic:tun[Math.floor(r()*8)],trim:r()<.4?'#7d2f25':null,...(f?{long:1,longhair:1,palla:tun[(i*3+1)%8],size:.94,bulk:.9}:rich?{toga:'#e9e0cc',stripe:i===3?'#7a2438':null}:{beard:r()<.5,cloak:r()<.3?'#6d5a3c':null,bulk:.94+r()*.14}),...(i===6?{size:.74,bulk:.8}:{})}}}
export function spawn(){G.actors=Object.keys(DEFS).map((id,i)=>{const D=DEFS[id],o={id,npc:1,def:D,look:D.look,x:0,y:0,a:0,anim:hash(i,3)*9,seed:hash(i,9),speed:0,phase:0,state:'idle',route:[],wait:0,hidden:false,home:D.home};if(D.guard)Object.assign(o,{armor:'hamata',helmet:'galea',weapon:'hasta',shield:D.legion?'scutum':null,drawn:1});place(o);return o})}
function slot(D,h){let s=D.sched[0];for(const q of D.sched)if(h>=q[0])s=q;return s}
function goalOf(o){const D=o.def,h=hour();if(D.patrol){return{x:D.patrol[o.pi||0][0],y:D.patrol[o.pi||0][1],patrol:1}}
 if(D.cit){if(h<D.h0||h>D.h1)return{x:D.home[0],y:D.home[1],st:'home',k:'home'};return{cit:1}}
 const s=slot(D,h);return{x:s[1],y:s[2],a:s[3],st:s[4],k:s[0]+','+s[1]}}
export function place(o){const g=goalOf(o);if(g.cit){const s=spots[Math.floor(hash(G.S.min|0,o.seed*999)*spots.length)];o.x=s[0]+o.seed*.6;o.y=s[1]+o.seed*.4;o.a=o.seed*6;o.state='idle';o.wait=2+o.seed*7}else{o.x=g.x;o.y=g.y;o.a=g.a||0;o.state=g.st==='home'?'idle':g.st||'idle';o.key=g.k}o.hidden=g.st==='home';o.route=[]}
export const placeAll=()=>G.actors.forEach(a=>a.npc&&place(a));
let budget=0;export function updateNpcs(dt){budget=1;for(const o of G.actors){if(!o.npc)continue;o.anim+=dt;const h=hour();if(o.def.guard)o.torch=!o.def.legion&&(h>19.5||h<5.5),o.state!=='talk'&&(o.weapon=o.torch&&o.def.patrol?null:'hasta');
  if(o.talk>0){o.talk-=dt;o.speed=0;const d=Math.atan2(G.player.y-o.y,G.player.x-o.x);o.a+=angDiff(d,o.a)*Math.min(1,dt*7);o.state='talk';if(o.talk<=0){o.state='idle';o.key=null}continue}
  if(o.route.length){o.hidden=false;const[x,y]=o.route[0],dx=x-o.x,dy=y-o.y,d=Math.hypot(dx,dy),sp=(o.def.patrol?1:1.12+o.seed*.35)*(o.rush?2.2:1);
   const pd=Math.hypot(G.player.x-o.x,G.player.y-o.y);if(pd<.5&&!G.fight&&((G.player.x-o.x)*dx+(G.player.y-o.y)*dy)>0){o.speed=0;o.state='idle';continue}
   if(d<.16){o.route.shift();if(!o.route.length){o.speed=0;arrive(o)}}else{o.a+=angDiff(Math.atan2(dy,dx),o.a)*Math.min(1,dt*8);o.x+=dx/d*sp*dt;o.y+=dy/d*sp*dt;o.speed=sp;o.phase+=sp*dt*5.4;o.state='walk'}continue}
  o.speed=0;if(o.wait>0){o.wait-=dt;continue}const g=goalOf(o);
  if(g.cit){if(budget-->0){const s=spots[Math.floor(Math.random()*spots.length)];go(o,s[0]+Math.random()*.8,s[1]+Math.random()*.6)}}
  else if(g.patrol){if(Math.hypot(g.x-o.x,g.y-o.y)<.6){o.pi=((o.pi||0)+1)%o.def.patrol.length;o.state='idle';o.wait=1.5+Math.random()*3}else if(budget-->0)go(o,g.x,g.y)}
  else if(g.k!==o.key){if(budget-->0){o.goal=g;if(!go(o,g.x,g.y)){o.x=g.x;o.y=g.y;arrive(o)}}}
  else if(g.st&&g.st!=='home')work(o,g.st,dt)}}
function go(o,x,y){o.route=path(o.x,o.y,x,y);return o.route.length>0}
function arrive(o){const g=o.def.cit||o.def.patrol?null:goalOf(o);o.state='idle';if(g){o.key=g.k;if(g.a!=null)o.a=g.a;if(g.st==='home')o.hidden=true;else{o.x=g.x;o.y=g.y}}else{const c=goalOf(o);if(c.st==='home')o.hidden=true;else{o.wait=3+Math.random()*9;const f=G.actors.find(q=>q!==o&&q.npc&&!q.hidden&&Math.hypot(q.x-o.x,q.y-o.y)<1.7);if(f){o.a=Math.atan2(f.y-o.y,f.x-o.x);o.state='talk'}}}}
function work(o,st,dt){if(st==='train'){o.drawn=1;o.weapon='fustis';if(o.state!=='attack'){o.tw=(o.tw||0)-dt;o.state='idle';if(o.tw<=0){o.state='attack';o.st=0;o.dir=['right','left','over','thrust'][Math.floor(Math.random()*4)];o.tw=.5+Math.random()*1.6}}else{o.st+=dt/.75;if(o.st>=1)o.state='idle'}}else o.state=st}
