import {G,day,hour,has} from '../core/state.js';import {PEOPLE} from '../data/people.js';import {R} from '../data/map.js';import {route} from '../data/world.js';import {quests} from '../data/dialogues.js';import {TALES} from '../data/talk/tales.js';import {spot,present,placeKey} from '../actors/npcs.js';import {path} from '../world/nav.js';import {men} from './army.js';import {favour,next} from './politics.js';import {ITEMS} from '../data/items.js';import {t} from './i18n.js';
// The guide: always knows one next thing to do, where it is and how to get there.
const HOME={};for(const k in PEOPLE)for(const id in PEOPLE[k])if(id!=='board'&&!HOME[id])HOME[id]=k;
export const st=()=>G.S.guide||(G.S.guide={q:null,path:null,at:null});
const who=(id,o)=>({who:id,r:HOME[id].split(':')[0],in:HOME[id].split(':')[1]||null,...o}),spotAt=(r,x,y,k)=>({r,x,y,k});
const km=(a,b)=>{if(a===b)return 0;const l=route(a,b)||route(a,b,true);return l?l.reduce((s,q)=>s+q.km*(q.theme==='sea'?.6:1),0):9e3};
export const here=()=>G.S.region==='road'||G.S.region==='field'?G.S.trip?.to||'vibianum':G.S.region;
const near=L=>L.slice().sort((a,b)=>km(here(),a.r)-km(here(),b.r))[0];
const board=()=>near(['vibianum','roma','capua','puteoli','montes','bibracte','athenae','alexandria'].map(r=>({board:1,who:'board',r,in:'tavern'})));
const port=()=>near(['nikanor','phormion','capx'].map(i=>who(i)));
const goods=()=>G.S.inv.filter(e=>ITEMS[e.id].good).reduce((a,e)=>a+(e.n||1),0);
const f=()=>G.S.flags,bit=n=>(f().mu||0)&n;
// Where every stage of every story leads. A string is a person.
const STEP={
 arena:{0:'scantius',1:'scantius',2:'scantius'},debt:{1:'attius',2:'volusius'},road:{1:()=>spotAt('vibianum',7.4,12.4,'gd.camp'),2:'velius',4:'velius'},letter:{1:'varius',2:'cicero',3:'cicero'},grain:{1:'foodr',2:'clodius',3:'clodius'},ledger:{1:'argent',2:'cato'},cura:{1:'porter1',2:'vestorius',3:'pompey',4:'pompey'},scent:{1:'spicep',2:'seia'},
 fort:{1:()=>spotAt('montes',17,16.4,'gd.fort'),2:'papius',3:'papius'},son:{1:'woodman',2:'tillius',3:'tillius'},pal:{1:'quarter',2:'princeps'},norb:{1:'argent'},duv:{1:'nikanor'},iris:{1:'vestorius'},sab:{1:()=>spotAt('montes',17,16.4,'gd.fort')},epo:{1:'quarter'},the:{1:'myrrine'},pas:{1:'capx'},navy:{1:port,2:port},
 murder:{1:()=>who(!bit(1)?'philon':!bit(2)?'cornelia':!bit(4)?'velius':!bit(8)?'attius':!bit(16)?'eutych':'guard2')},statue:{1:'goodsr',2:'publius'},glass:{1:()=>who(f().gsk?'vettius':'ennia'),2:'glassp',5:'glassp'},fever:{1:()=>who(f().fvs?'hiller':'lsurgeon'),2:'lsurgeon',3:'varius'},wolf:{1:'lupus'},blood:{1:'breeder',2:'hiller',3:'hiller'},wall:{1:'cornelia',2:'philon',3:'fabia'},will:{1:'fisher',2:'innr',3:'princeps'},
 oath:{1:'varius',2:'diviciac'},hunger:{1:()=>who(has('grain')>=10?'nantia':'umbrenus')},marble:{1:'avianius',2:'praxias'},debate:{1:'philost'},scroll:{1:'heras',2:'ammon'},cat:{1:'petos'}};
export function step(k,v){const q=STEP[k]?.[v];return!q?null:typeof q==='string'?who(q):q()}
// People who have a story to offer, until it has been taken.
const GIVE=[['debt','volusius'],['road','velius',s=>!s.flags.camp],['murder','guard2'],['statue','publius'],['wall','helvius'],['scent','seia'],['maro','doctore',s=>s.arena.wins>1||s.glad.fights>1],['glass','glassp'],['fort','papius',s=>!s.flags.fort],['blood','hiller'],['wolf','shepherd'],['letter','cicero'],['ledger','cato'],['cura','pompey'],['grain','clodius',()=>favour('claudii')>=-25],['bird','pullus'],['will','licinia'],['fever','lsurgeon'],['son','tillius',s=>s.legion.merit>5||(s.rep.castra||0)>4||s.legion.out],['oath','diviciac'],['hunger','nantia'],['marble','praxias'],['debate','philost'],['scroll','ammon'],['cat','fadius']];
const alive=id=>{const d=PEOPLE[HOME[id]]?.[id];return d&&present(d)&&!G.S.dead[id]};
export const givers=()=>GIVE.filter(([k,id,c])=>!G.S.q[k]&&alive(id)&&(!c||c(G.S))).map(([k,id])=>({q:k,...who(id)}));
// Where a person is right now: outdoors by the clock, or asleep until some hour.
export function find(id){const k=HOME[id],d=PEOPLE[k]?.[id];if(!d||!alive(id))return null;const a=placeKey()===k&&G.actors.find(q=>q.id===id);if(a&&!a.hidden)return{x:a.x,y:a.y,a};if(d.patrol)return{x:d.patrol[0][0],y:d.patrol[0][1]};const s=spot(d,hour());if(s[4]==='home'||a?.hidden){const w=d.sched.find(q=>q[4]!=='home');return{x:w[1],y:w[2],sleep:w[0]}}return{x:s[1],y:s[2]}}
// First steps for a newcomer.
const FIRST=[{k:'talk',ok:s=>s.q.debt>0,to:()=>who('volusius')},{k:'debt',ok:s=>s.q.debt>2,to:()=>step('debt',G.S.q.debt)},{k:'eat',ok:s=>s.flags.ate,to:()=>['bread','apple','stew'].some(has)?{ui:'inv'}:who('fabia')},{k:'fight',ok:s=>s.arena.wins+s.arena.losses>0,to:()=>who('scantius')},{k:'path',ok:()=>!!st().path,to:()=>({ui:'quests',tab:'path'})}];
export const firstLeft=()=>{const s=G.S;if(st().first)return null;const i=FIRST.findIndex(q=>!q.ok(s));if(i<0||(i<4&&s.min>1440*12)){if(i<0||st().path){st().first=1;return null}return 4}return i};
// Ways of life: each is a chain of clear milestones.
const O=n=>({ok:s=>s.pol.office>=n,n:()=>[Math.floor(G.S.pol.infl),[0,20,45,80,120,170,230][n]],to:()=>{const o=next();return G.S.pol.cand||o&&G.S.pol.infl>=o.infl?{ui:'politics'}:n<3?who('helvius'):near([who('princeps')])}});
const E=n=>({ok:s=>Object.keys(s.estate).length>=n,n:()=>[Object.keys(G.S.estate).length,n],to:()=>near([who('agent'),who('argent'),who('vestorius')])});
const deal=(have,a,b)=>()=>goods()>=have?who(b):who(a);
export const PATH={
 arena:[{ok:s=>s.arena.wins>0,to:()=>who('scantius')},{ok:s=>s.arena.wins>2,n:()=>[G.S.arena.wins,3],to:()=>who('scantius')},{ok:s=>s.glad.school||s.glad.free,to:()=>who('vettius')},{ok:s=>s.glad.free,n:()=>[G.S.glad.fights,5],to:()=>who('vettius')},{ok:s=>s.arena.tours>0,to:()=>who('vettius')},{ok:s=>s.flags.crixus,to:()=>who('editor')}],
 legion:[{ok:s=>s.legion.on||s.legion.out,to:()=>who('tillius')},...[14,34,64,110].map((m,i)=>({ok:s=>s.legion.rank>i||s.legion.out,n:()=>[Math.floor(G.S.legion.merit),m],to:()=>who('tillius')}))],
 merc:[{ok:s=>s.merc>0,to:board},{ok:s=>s.merc>2,n:()=>[G.S.merc,3],to:board},{ok:s=>s.army.units.length>0,to:()=>near([who('agent'),who('papius'),who('varius')])},{ok:()=>men()>=60,n:()=>[men(),60],to:()=>near([who('agent'),who('papius'),who('varius')])},{ok:s=>s.merc>9,n:()=>[G.S.merc,10],to:board}],
 trade:[{ok:s=>(s.flags.sold||0)>0,to:deal(1,'seia','velius')},{ok:s=>(s.flags.sold||0)>=6400,n:()=>[Math.floor((G.S.flags.sold||0)/16),400],to:deal(6,'spicep','goodsr')},{ok:s=>!!s.horse,to:()=>near([who('groomc'),who('groom'),who('breeder')])},E(1),E(3),{ok:s=>s.money>=160000,n:()=>[Math.floor(G.S.money/16),10000],to:deal(6,'spicep','goodsr')}],
 power:[O(1),O(2),O(3),O(4),O(5),O(6),{ok:s=>!!s.prov||s.flags.provd,to:()=>({ui:'politics'})}],
 sea:[{ok:s=>s.navy?.won>0,to:port},{ok:s=>s.navy?.won>2,n:()=>[G.S.navy?.won||0,3],to:port},{ok:s=>(s.q.navy||0)>2,to:port}],
 free:[]};
export const pathStep=p=>{const L=PATH[p]||[];return L.findIndex(q=>!q.ok(G.S))};
const goalQ=k=>{const q=quests().find(q=>q.id===k);if(!q||q.fin)return null;const g=step(k,q.st);if(!g||g.who&&!g.board&&!alive(g.who))return null;return{id:'q:'+k,q:k,ti:t('q.'+k),tx:t(`q.${k}.${q.st}`),g}};
const goalC=()=>{const c=G.S.contract;if(!c)return null;const back=c.done;return{id:'c',ti:t('ct.now'),tx:t('ct.'+c.type+'.t',{p:t('reg.'+c.at),n:c.nm}),g:{r:back?c.from:c.at,any:1}}};
const goalP=p=>{const i=pathStep(p);if(i<0)return null;const s=PATH[p][i],n=s.n?.();return{id:'p:'+p,ti:t('pt.'+p),tx:t('pt.'+p+'.'+i)+(n?` (${n[0]} / ${n[1]})`:''),g:s.to(),i,all:PATH[p].length}};
const goalN=k=>{const L=givers(),g=k?L.find(q=>q.q===k):near(L);return g?{id:'n:'+g.q,ti:t('gd.new'),tx:t('gd.newp',{n:t('n.'+g.who),r:t('r.'+g.who)}),g}:null};
const goalF=()=>{const i=firstLeft();if(i==null)return null;const s=FIRST[i];return{id:'f',ti:t('gd.first',{a:i+1,b:FIRST.length}),tx:t('gd.f.'+s.k),g:s.to()}};
export const active=()=>quests().filter(q=>!q.fin&&(q.id!=='arena'||q.st)).map(q=>goalQ(q.id)||{id:'q:'+q.id,q:q.id,ti:t('q.'+q.id),tx:t(`q.${q.id}.${q.st}`),g:null});
export function goal(){const s=st();let g=null;if(G.S.jail)return null;if(s.q){const[a,b]=[s.q[0],s.q.slice(2)];g=a==='q'?goalQ(b):a==='c'?goalC():a==='p'?goalP(s.path):a==='n'?goalN(b):a==='m'&&s.at?{id:'m',ti:t('gd.mark'),tx:s.at.n||t('gd.markp'),g:s.at}:null;if(!g)s.q=null}
 return g||goalF()||goalC()||(s.path&&s.path!=='free'?goalP(s.path):null)||active().filter(q=>q.g).sort((a,b)=>km(here(),a.g.r)-km(here(),b.g.r))[0]||goalN()}
export const track=id=>{st().q=id;now.t=0;G.auto=0};
export const started=k=>{st().q='q:'+k;now.t=0};
// The next point to walk to inside the scene that is on the screen.
export function point(g){const S=G.S;if(!g||g.ui||S.jail||S.region==='field')return null;if(S.region==='road'){const e=R.exits[0];return e?{x:e[0],y:e[1],w:'road',tx:t(R.deck?'gd.w.deck':'gd.w.road')}:null}
 const I=S.inner,out=()=>({x:R.leave[0],y:R.leave[1],w:'out',tx:t('gd.w.out')});
 if(g.r!==S.region){if(I)return out();const land=route(S.region,g.r),via=!land&&!R.dock?'puteoli':g.r,L=[...R.exits];if(R.dock&&!land||!L.length)return{x:R.dock[0],y:R.dock[1],w:'exit',to:via,tx:t('gd.w.sea',{p:t('reg.'+via)})};const p=G.player,e=L.sort((a,b)=>Math.hypot(a[0]-p.x,a[1]-p.y)-Math.hypot(b[0]-p.x,b[1]-p.y))[0];return{x:e[0],y:e[1],w:'exit',to:via,tx:t('gd.w.trip',{p:t('reg.'+via)})}}
 if(g.any)return I?out():null;
 if(g.in){if(I&&I.to===g.in){const a=G.actors.find(q=>q.id===g.who);return a?{x:a.x,y:a.y,w:'who',a,tx:g.board?t('gd.w.board'):name(g.who)}:null}if(I)return out();const d=R.doors.find(q=>q.to===g.in);return d?{x:d.x,y:d.y,w:'door',tx:t('gd.w.in',{p:t('in.'+g.in)})}:null}
 if(I)return out();if(g.who){const a=find(g.who);return a?{...a,w:'who',tx:a.sleep!=null?t('gd.w.sleep',{n:t('n.'+g.who),h:clock(a.sleep)}):name(g.who)}:null}return{x:g.x,y:g.y,w:'spot',tx:g.n||t(g.k||'gd.markp')}}
export const clock=h=>Math.floor(h)+':'+String(Math.round(h%1*60)).padStart(2,'0');
const name=id=>t('gd.w.talk',{n:t('n.'+id),r:t('r.'+id)});
// Refreshed a few times a second, read by the renderer and the interface.
export const now={t:0,g:null,p:null,way:[],d:0,marks:new Map(),k:''};
export function tick(dt){now.t-=dt;if(now.t>0||!G.S||!G.player)return;now.t=G.auto?.25:.55;if(G.fight||G.naval||G.battle){now.p=null;now.way=[];return}const g=goal(),p=point(g?.g),P=G.player;now.g=g;now.p=p;now.marks=new Map();if(!G.S.inner)for(const q of givers())if(q.r===G.S.region)now.marks.set(q.who,1);
 if(!p){now.way=[];now.d=0;return}const k=[P.x*2|0,P.y*2|0,p.x*2|0,p.y*2|0].join();if(k!==now.k){now.k=k;now.way=path(P.x,P.y,p.x,p.y)}let d=0,x=P.x,y=P.y;for(const q of now.way){d+=Math.hypot(q[0]-x,q[1]-y);x=q[0];y=q[1]}now.d=d||Math.hypot(p.x-P.x,p.y-P.y)}
// Walking by itself. Returns a direction or null when there is nothing to follow.
export function steer(dt){const P=G.player,p=now.p,A=G.auto;if(!p){A.idle=(A.idle||0)+dt;if(A.idle>1.5)G.auto=0;return null}A.idle=0;const d=Math.hypot(p.x-P.x,p.y-P.y),n=G.near;if(n&&Math.hypot(n.x-p.x,n.y-p.y)<.9&&d<(p.w==='exit'||p.w==='road'?2.6:1.5)){if(p.w==='exit')A.to=p.to;const to=p.to;if(p.w!=='door'&&p.w!=='out')G.auto=0;now.t=0;if(p.w==='who'&&st().q?.[0]==='m'){st().q=null;st().at=null}n.f(to);return null}if(p.w==='spot'&&d<1.4){G.auto=0;if(st().q?.[0]==='m'){st().q=null;st().at=null}return null}
 A.t=(A.t||0)+dt;if(A.t>1){if(Math.hypot((A.x??-9)-P.x,(A.y??-9)-P.y)<.35){if((A.stuck=(A.stuck||0)+1)>3){G.auto=0;return null}now.k=''}else A.stuck=0;A.t=0;A.x=P.x;A.y=P.y}
 while(now.way.length&&Math.hypot(now.way[0][0]-P.x,now.way[0][1]-P.y)<.42)now.way.shift();const q=now.way[0]||[p.x,p.y],a=q[0]-P.x,b=q[1]-P.y,l=Math.hypot(a,b)||1;return{x:a/l,y:b/l,m:1}}

