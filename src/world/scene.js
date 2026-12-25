import {G} from '../core/state.js';import {sx,sy,canvas} from '../core/math.js';import * as map from '../data/map.js';import {setRegion} from '../data/map.js';import {makeSprite,treeSprite,setQuality} from './sprites.js';import {resetGround} from './ground.js';import * as nav from './nav.js';
// Loads one region at a time: sprites of the previous one are released because phones limit canvas memory.
export let statics=[],lamps=[];let trees={},cur='';
export const loaded=()=>cur;
export function order(l){const n=l.length,out=[],ind=new Array(n).fill(0),adj=l.map(()=>[]);const bx=l.map(b=>[sx(b.x0,b.y1),sx(b.x1,b.y0)]);
 for(let i=0;i<n;i++)for(let j=i+1;j<n;j++){if(bx[i][1]+60<bx[j][0]||bx[j][1]+60<bx[i][0])continue;const a=l[i],b=l[j];const ab=a.x1<=b.x0+.01||a.y1<=b.y0+.01,ba=b.x1<=a.x0+.01||b.y1<=a.y0+.01;let k=ab&&!ba?1:ba&&!ab?-1:(a.x0+a.x1+a.y0+a.y1<b.x0+b.x1+b.y0+b.y1?1:-1);if(k>0){adj[i].push(j);ind[j]++}else{adj[j].push(i);ind[i]++}}
 const done=new Array(n).fill(false);for(let q=0;q<n;q++){let m=-1,md=1e9;for(let i=0;i<n;i++)if(!done[i]){const d=l[i].x0+l[i].y0+ind[i]*1e4;if(d<md){md=d;m=i}}done[m]=true;out.push(l[m]);for(const j of adj[m])ind[j]--}return out}
export async function load(id,o={},prog=()=>{}){const key=id+(o.seed||'')+(o.siege?'s'+o.siege.att:'');if(key===cur)return;for(const s of statics)if(!s.tree)s.s.cv.width=s.s.cv.height=0;statics=[];cur=key;const q0=G.opt.q<2?1.3:matchMedia('(pointer:coarse)').matches?(id==='roma'?1.35:id==='vibianum'?1.55:1.65):2;if(trees.q!==q0)trees={q:q0};setQuality(q0);
 const R=setRegion(id,o);resetGround();const L=[],B=R.buildings,all=[...B,...R.props];let t=performance.now();
 for(let i=0;i<all.length;i++){const b=all[i];L.push({...b,...(b.k==='sgate'&&b.open?{gone:1}:{}),s:makeSprite(b),big:B.includes(b)});if(performance.now()-t>40){prog(i/all.length*.8);await new Promise(r=>setTimeout(r));t=performance.now()}}
 for(const q of R.trees){const k=q.k+q.v,s=trees[k]||(trees[k]=treeSprite(q.k,q.v));L.push({x0:q.x-.15,y0:q.y-.15,x1:q.x+.15,y1:q.y+.15,tree:q,s:{...s,ox:sx(q.x,q.y)+s.ox,oy:sy(q.x,q.y)+s.oy}})}
 prog(.9);await new Promise(r=>setTimeout(r));nav.init();const S=order(L);
 for(const s of S)if(s.big||s.tree||s.over||['aqueduct','cwall','iwall','tower','rock','ship','tent','palis','icol','rampart','sgate'].includes(s.k)){const q=s.s;if(!q.cv.mask){const w=Math.ceil(q.w/8),h=Math.ceil(q.h/8),m=canvas(w,h),x=m.getContext('2d',{willReadFrequently:true});x.drawImage(q.cv,0,0,w,h);const d=x.getImageData(0,0,w,h).data,a=new Uint8Array(w*h);for(let i=0;i<a.length;i++)a[i]=d[i*4+3]>90?1:0;q.cv.mask={w,h,a}}s.mask=q.cv.mask}
 statics=S;lamps=[...R.lamps];for(const p of R.props)if(p.k==='brazier'&&!R.indoor)lamps.push([p.x0+.2,p.y0+.2,1.4,165]);G.camX=null;prog(1)}
export const covers=(s,x,y)=>{const m=s.mask,i=(x-s.s.ox)/8|0,j=(y-s.s.oy)/8|0;return m&&i>=0&&j>=0&&i<m.w&&j<m.h&&m.a[j*m.w+i]};
export const mem=()=>{const u=new Set(statics.map(s=>s.s.cv));let n=0,b=0;for(const c of u){n+=c.width*c.height*4;b=Math.max(b,c.width*c.height)}return{spritesMB:n/1e6|0,biggestMpx:b/1e6}};
