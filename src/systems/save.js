import {G,VERSION,newState} from '../core/state.js';
// Each slot keeps the current save and the previous one; a checksum detects damage.
const mem={};const store={get(k){try{return localStorage.getItem(k)??mem[k]??null}catch{return mem[k]??null}},set(k,v){mem[k]=v;try{localStorage.setItem(k,v);return true}catch{return false}},del(k){delete mem[k];try{localStorage.removeItem(k)}catch{}}};
const sum=s=>{let h=2166136261;for(let i=0;i<s.length;i++)h=Math.imul(h^s.charCodeAt(i),16777619);return(h>>>0).toString(36)};
const pack=o=>{const s=JSON.stringify(o);return sum(s)+'|'+s};
const unpack=t=>{if(!t)return null;const i=t.indexOf('|'),s=t.slice(i+1);if(sum(s)!==t.slice(0,i))return null;try{const o=JSON.parse(s);return o&&o.v<=VERSION?merge(o):null}catch{return null}};
// Older saves gain new fields; nested tables are merged one by one.
const merge=o=>{const n=newState(),r={...n,...o,v:VERSION};for(const k of['skills','rep','flags','arena','army','glad','legion','pol','hist','inj'])r[k]={...n[k],...o[k]};if(!Array.isArray(r.army.units))r.army.units=[];delete r.market;return r};
const K=n=>'imperium.slot'+n;
export function save(n){const p=G.player,S=G.S;if(G.fight||!p||S.region==='field'||S.region==='road'&&G.enc)return false;S.x=p.x;S.y=p.y;S.a=p.a;S.hp=p.hp;S.stamp=Date.now();const old=store.get(K(n));if(unpack(old))store.set(K(n)+'.bak',old);const c=pack(S),ok=store.set(K(n),c);push(n,c);return ok||!!cloud}
// When the page runs as a claude.ai artifact, slots are mirrored to the player's private storage there.
let cloud=null;const queue={},busy={};
async function push(n,c){queue[n]=c;if(!cloud||busy[n])return;busy[n]=1;try{while(queue[n]){const v=queue[n];queue[n]=null;await cloud.doc('slot'+n).set({save:v})}}catch{}busy[n]=0}
export async function connect(changed){try{if(!window.claude?.use)return;const[db,user]=await Promise.all([window.claude.use('db'),window.claude.use('user')]);if(!db||!user)return;const id=await user.id();if(!id)return;const col=db.collection('data/users/'+id);let hit=false;for(let n=0;n<4;n++){const s=await col.doc('slot'+n).get(),r=s.exists&&s.data().save,o=r&&unpack(r),l=load(n);if(o&&(!l||(o.stamp||0)>(l.stamp||0))){store.set(K(n),r);hit=true}}cloud=col;for(const n in queue)if(queue[n])push(n,queue[n]);if(hit)changed()}catch{}}
export function load(n){return unpack(store.get(K(n)))||unpack(store.get(K(n)+'.bak'))}
export const slots=()=>[0,1,2,3].map(load);
export const exportCode=()=>{save(0);return btoa(unescape(encodeURIComponent(pack(G.S))))};
export const importCode=t=>{try{return unpack(decodeURIComponent(escape(atob(t.trim()))))}catch{return null}};
// One more copy outside the slots, made before the first miracle.
export const keep=S=>store.set('imperium.before',pack(S));export const kept=()=>unpack(store.get('imperium.before'));
export const saveOpt=()=>store.set('imperium.opt',JSON.stringify(G.opt));
export function loadOpt(){try{Object.assign(G.opt,JSON.parse(store.get('imperium.opt'))||{})}catch{}}
