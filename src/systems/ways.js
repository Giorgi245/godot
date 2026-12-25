import {G,day} from '../core/state.js';import {SHOPS,route,NODES} from '../data/world.js';import {PEOPLE} from '../data/people.js';import {ITEMS} from '../data/items.js';import {wares,factor} from './market.js';import {act} from './actions.js';import {bounty} from './crime.js';import {t,money} from './i18n.js';
// Why something cannot be done yet, what is missing and where to get it.
const HOME={};for(const k in PEOPLE)for(const id in PEOPLE[k])if(!HOME[id])HOME[id]=k;
export const placeOf=id=>{const[r,i]=(HOME[id]||'').split(':');return r?{r,in:i||null}:null};
const dist=(a,b)=>{if(a===b)return 0;const l=route(a,b)||route(a,b,true);return l?l.reduce((s,q)=>s+q.km*(q.theme==='sea'?.6:1),0):9e3};
const here=()=>G.S.region==='road'||G.S.region==='field'?G.S.trip?.to||'vibianum':G.S.region;
const alive=id=>!G.S.dead[id]&&!G.S.comps[id]?.gone;
// Every seller of a thing, nearest first.
export function sellers(id){const h=here(),L=[];for(const s in SHOPS){const p=placeOf(s);if(!p||!alive(s)||!wares(s)?.includes(id))continue;L.push({who:s,...p,d:dist(h,p.r),m:Math.max(1,Math.round(ITEMS[id].val*factor(id,p.r)*1.12))})}return L.sort((a,b)=>a.d-b.d||a.m-b.m)}
export const HORSE=1600,grooms=()=>['groom','groomc','breeder'].map(w=>({who:w,...placeOf(w)})).filter(q=>q.r&&alive(q.who)).map(q=>({...q,d:dist(here(),q.r)})).sort((a,b)=>a.d-b.d);
export const missing=m=>Math.max(0,Math.ceil(m-G.S.money));
export const needMoney=m=>t('why.money',{n:money(missing(m)),h:money(G.S.money)});
const days=h=>String(Math.max(1,Math.round(h/24)));
// All the ways to a town: open ones with their price, closed ones with the reason.
export function ways(to){const S=G.S,L=[],h=here();if(S.jail)return[{m:'stop',why:t('why.jail',{d:S.jail.d})}];if(S.region==='road'||S.region==='field')return[{m:'stop',why:t('why.road')}];
 const foot=act.cost(to,'foot'),sea=act.cost(to,'sea'),bySea=sea?.legs[0].theme==='sea',port=!route(h,to)&&!bySea;
 if(foot)L.push({m:'foot',ok:1,h:foot.h,cost:foot.m,tx:t('go.foot',{d:days(foot.h),m:money(foot.m)}),note:S.money<foot.m?t('why.hungry'):''});
 if(foot){const c=S.horse&&act.cost(to,'horse');if(c)L.push({m:'horse',ok:1,h:c.h,cost:c.m,tx:t('go.horse',{d:days(c.h),m:money(c.m)})});else{const g=grooms()[0];L.push({m:'horse',tx:t('why.b.horse'),why:t('why.horse',{m:money(HORSE),n:t('n.'+g.who),p:t('reg.'+g.r)}),lead:g})}}
 if(bySea){const no=S.money<sea.m;L.push({m:'sea',ok:!no,h:sea.h,cost:sea.m,tx:t('go.sea',{d:days(sea.h),m:money(sea.m)}),why:no?needMoney(sea.m):'',earn:no})}
 if(port){const p='puteoli',f=act.cost(p,'foot');L.push({m:'sea',tx:t('why.b.port',{p:t('reg.'+p)}),why:t('why.port',{t:t('reg.'+to),p:t('reg.'+p),d:f?days(f.h):'?'}),go:p})}
 return L}
export function warnings(to){const S=G.S,L=[],w=S.war;if(w?.hosts?.some(q=>q.st==='siege'&&q.at===to))L.push(t('why.siege'));const b=S.bounty?.[to];if(b)L.push(t('why.wanted',{m:money(b)}));if(S.legion.on&&S.region==='castra'&&to!=='castra'&&day()>(S.flags.leave||0))L.push(t('why.legion'));return L}
