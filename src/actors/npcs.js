import {G,hour} from '../core/state.js';import {path,free} from '../world/nav.js';import {angDiff,hash,dist} from '../core/math.js';import {PEOPLE,CROWD,crowdDef} from '../data/people.js';import {inYears} from '../systems/calendar.js';
export const placeKey=()=>G.S.inner?G.S.region+':'+G.S.inner.to:G.S.region;
// Historical people are only where the sources place them on that date.
export const present=q=>(!q.on||!!q.on(G.S))&&(!q.when||q.when.some(inYears)||!!(q.saved&&G.S.hist.saved));
export function spawn(){const key=placeKey(),D={...(PEOPLE[key]||{})},C=CROWD[key];if(C)for(let i=0;i<C.n;i++)D['cit'+i]=crowdDef(key,i);
 G.actors=Object.keys(D).filter(id=>{const q=D[id];return present(q)&&!(q.comp&&(G.S.party.includes(id)||G.S.comps[id]?.gone))&&!(G.S.dead[id]&&!q.cit)}).map((id,i)=>make(id,D[id],i));return G.actors}
function make(id,q,i){const o={id,npc:1,def:q,look:q.look,x:0,y:0,a:0,anim:hash(i,3)*9,seed:hash(i,9),speed:0,phase:0,state:'idle',route:[],wait:0,hidden:false,home:q.home,armor:q.armor,helmet:q.helmet,shield:q.shield};if(q.guard)Object.assign(o,{armor:'hamata',helmet:'galea',weapon:'hasta',shield:q.legion?'scutum':null,drawn:1});if(q.drill)o.drawn=1;if(q.prop)o.look=null;place(o);return o}
// People of a story appear and leave as it moves on, without reloading the town.
export function refresh(){const D=PEOPLE[placeKey()]||{};G.actors=G.actors.filter(a=>!a.npc||a.life||a.comp||!a.def.on||present(a.def));for(const id in D)if(D[id].on&&present(D[id])&&!G.S.dead[id]&&!G.actors.some(a=>a.id===id))G.actors.push(make(id,D[id],id.length))}
export function spot(D,h){let s=D.sched[0];for(const q of D.sched)if(h>=q[0])s=q;return s}
function goalOf(o){const D=o.def,h=hour();if(D.patrol)return{x:D.patrol[o.pi||0][0],y:D.patrol[o.pi||0][1],patrol:1};if(D.sit)return{x:D.sit[0],y:D.sit[1],a:-1.57,st:'sit',k:'sit'};
 if(D.cit){if(h<D.h0||h>D.h1||G.weather>.7&&o.seed>.6)return{x:D.home[0],y:D.home[1],st:'home',k:'home'};return{cit:1}}
 const s=spot(D,h);return{x:s[1],y:s[2],a:s[3],st:s[4],k:s[0]+','+s[1]}}
export function place(o){const g=goalOf(o);if(g.cit){const sp=o.def.spots,s=sp[Math.floor(hash(G.S.min|0,o.seed*999)*sp.length)];o.x=s[0]+o.seed*.6;o.y=s[1]+o.seed*.4;o.a=o.seed*6;o.state='idle';o.wait=2+o.seed*7}else{if(o.def.patrol)o.pi=Math.floor(o.seed*o.def.patrol.length);const q=o.def.patrol?goalOf(o):g;o.x=q.x;o.y=q.y;o.a=q.a||0;o.state=g.st==='home'?'idle':g.st||'idle';o.key=g.k}o.hidden=g.st==='home';o.route=[]}
export const placeAll=()=>{G.actors=G.actors.filter(a=>!a.life&&(!a.npc||present(a.def)));refresh();G.actors.forEach(a=>a.npc&&!a.follow&&place(a))};
let budget=0,frame=0;export function updateNpcs(dt){budget=1;frame++;const h=hour(),P=G.player;for(const o of G.actors){if(!o.npc||o.def.prop)continue;o.anim+=dt;
  // far away residents think in slow motion: less work per frame, same daily life
  const pd=Math.hypot(P.x-o.x,P.y-o.y);let step=dt;if(pd>17){o.acc=(o.acc||0)+dt;if((frame+Math.floor(o.seed*97))%5)continue;step=Math.min(.25,o.acc);o.acc=0}
  if(o.def.guard){o.torch=!o.def.legion&&!G.S.inner&&(h>19.5||h<5.5);if(o.state!=='talk')o.weapon=o.torch&&o.def.patrol?null:'hasta'}
  if(o.chase){chase(o,step,pd);continue}
  if(o.scared>0){o.scared-=step;const dx=o.x-P.x,dy=o.y-P.y,d=Math.hypot(dx,dy)||1,nx=o.x+dx/d*3.1*step,ny=o.y+dy/d*3.1*step;if(free(nx,ny)){o.x=nx;o.y=ny}else if(free(nx,o.y))o.x=nx;else if(free(o.x,ny))o.y=ny;o.a=Math.atan2(dy,dx);o.speed=3.1;o.phase+=3.1*step*4.2;o.state='walk';if(o.scared<=0){o.state='idle';o.route=[];o.key=null;o.wait=1}continue}
  if(o.talk>0){o.talk-=step;o.speed=0;const d=Math.atan2(P.y-o.y,P.x-o.x);o.a+=angDiff(d,o.a)*Math.min(1,step*7);if(o.talk<=0){o.state='idle';o.key=null}continue}
  if(o.brain){o.brain(o,step);continue}
  if(o.route.length){o.hidden=false;const[x,y]=o.route[0],dx=x-o.x,dy=y-o.y,d=Math.hypot(dx,dy),sp=o.def.patrol?1:1.12+o.seed*.35;
   if(pd<.5&&!G.fight&&((P.x-o.x)*dx+(P.y-o.y)*dy)>0){o.speed=0;o.state='idle';continue}
   if(d<Math.max(.16,sp*step)){o.x=x;o.y=y;o.route.shift();if(!o.route.length){o.speed=0;arrive(o)}}else{o.a+=angDiff(Math.atan2(dy,dx),o.a)*Math.min(1,step*8);o.x+=dx/d*sp*step;o.y+=dy/d*sp*step;o.speed=sp;o.phase+=sp*step*5.4;o.state='walk'}continue}
  o.speed=0;if(o.wait>0){o.wait-=step;continue}const g=goalOf(o);
  if(g.cit){if(budget-->0){const sp=o.def.spots,s=sp[Math.floor(Math.random()*sp.length)];go(o,s[0]+Math.random()*.8,s[1]+Math.random()*.6)}}
  else if(g.patrol){if(Math.hypot(g.x-o.x,g.y-o.y)<.8){o.pi=((o.pi||0)+1)%o.def.patrol.length;o.state='idle';o.wait=1.5+Math.random()*3}else if(budget-->0&&!go(o,g.x,g.y))o.pi=((o.pi||0)+1)%o.def.patrol.length}
  else if(g.k!==o.key){if(budget-->0){if(!go(o,g.x,g.y)){o.x=g.x;o.y=g.y;arrive(o)}}}
  else if(g.st&&g.st!=='home')work(o,g.st,step)}}
function chase(o,dt,pd){const P=G.player;o.state='walk';o.rt=(o.rt||0)-dt;if(o.rt<=0){o.rt=.6;o.route=path(o.x,o.y,P.x,P.y)}const[x,y]=o.route[0]||[P.x,P.y],dx=x-o.x,dy=y-o.y,d=Math.hypot(dx,dy)||1,s=3.05;if(d<.2)o.route.shift();o.x+=dx/d*s*dt;o.y+=dy/d*s*dt;o.a+=angDiff(Math.atan2(dy,dx),o.a)*Math.min(1,dt*9);o.speed=s;o.phase+=s*dt*4.2}
export function go(o,x,y){o.route=path(o.x,o.y,x,y);return o.route.length>0}
function arrive(o){const g=o.def.cit&&!o.def.sit||o.def.patrol?null:goalOf(o);o.state='idle';if(g){o.key=g.k;if(g.a!=null)o.a=g.a;if(g.st==='home')o.hidden=true;else{o.x=g.x;o.y=g.y}}else{const c=goalOf(o);if(c.st==='home')o.hidden=true;else{o.wait=3+Math.random()*9;const f=G.actors.find(q=>q!==o&&q.npc&&!q.hidden&&!q.def.prop&&Math.hypot(q.x-o.x,q.y-o.y)<1.7);if(f){o.a=Math.atan2(f.y-o.y,f.x-o.x);o.state='talk'}}}}
function work(o,st,dt){if(st==='train'){o.drawn=1;o.weapon='fustis';if(o.state!=='attack'){o.tw=(o.tw||0)-dt;o.state='idle';if(o.tw<=0){o.state='attack';o.st=0;o.dir=['right','left','over','thrust'][Math.floor(Math.random()*4)];o.tw=.5+Math.random()*1.6}}else{o.st+=dt/.75;if(o.st>=1)o.state='idle'}}else o.state=st}
