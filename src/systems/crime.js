import {G,hour,day,gain,give,fame} from '../core/state.js';import {dist,angDiff,hash} from '../core/math.js';import {judge} from './comps.js';import {solids} from '../world/nav.js';
// Every offence needs a witness. Fines are owed per region.
export const FINE={theft:160,burglary:320,assault:480,murder:2400,escape:640,smuggle:400,desert:1600,fraud:300};
const blocked=(a,b)=>{const n=Math.ceil(dist(a,b)*3);for(let i=1;i<n;i++){const x=a.x+(b.x-a.x)*i/n,y=a.y+(b.y-a.y)*i/n;for(const s of solids)if(x>s.x0&&x<s.x1&&y>s.y0&&y<s.y1&&s.x1-s.x0>1.2)return true}return false};
export function witnesses(skip,loud=1){const p=G.player,h=hour(),night=h>20.5||h<5.5,R=(night?4.5:8.5)*loud*(1-G.S.skills.stealth*.0035);return G.actors.filter(a=>a.npc&&!a.comp&&!a.hidden&&a!==skip&&!a.def.prop&&a.state!=='sleep'&&dist(a,p)<R&&(loud>1.2||Math.abs(angDiff(Math.atan2(p.y-a.y,p.x-a.x),a.a))<1.75||dist(a,p)<1.6)&&!blocked(a,p))}
export const bounty=()=>G.S.bounty[G.S.region]||0;
export function addBounty(k,r=G.S.region){G.S.bounty[r]=(G.S.bounty[r]||0)+FINE[k]}
export function offend(k,skip,loud=1){const w=witnesses(skip,loud);if(!w.length)return 0;addBounty(k);fame(k==='murder'?-22:k==='assault'?-9:-6);judge(k==='theft'||k==='burglary'?'steal':'cruel',4);for(const a of w){a.route=[];if(a.def.guard)a.chase=1;else if(Math.random()<.7){a.scared=3+Math.random()*2}}return w.length}
export const stealChance=(skip,base=46)=>Math.max(4,Math.min(95,Math.round(base+G.S.skills.stealth*.85+(hour()>20.5||hour()<5.5?14:0)-witnesses(skip).length*9+(G.S.party.includes('iris')?12:0))));
export function tick(){if(!bounty()||G.fight||G.S.inner)return;for(const a of G.actors)if(a.npc&&a.def.guard&&!a.chase&&dist(a,G.player)<(bounty()>1000?8:5.5)&&Math.abs(angDiff(Math.atan2(G.player.y-a.y,G.player.x-a.x),a.a))<1.2&&!blocked(a,G.player)&&!(G.S.flags.lay>G.S.min))a.chase=1;for(const a of G.actors)if(a.chase&&dist(a,G.player)>14){a.chase=0;a.state='idle';a.route=[]}}
export const jailDays=()=>Math.max(1,Math.min(30,Math.round(bounty()/220)));
