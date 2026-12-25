// Rendered pictures of buildings, ground and shadows. They come in packs (plain scripts next to the page),
// so the same game runs from a link, from a file and inside the Android app. Without a pack the old painter is used.
import {canvas} from '../core/math.js';
const W=typeof window==='undefined'?{}:window;W.__art||={};const wait={},pics=new Map();export let index=null;
const script=n=>wait[n]||(wait[n]=new Promise(r=>{if(W.__art[n])return r(true);const s=document.createElement('script');s.src='art/'+n+'.js';const T=setTimeout(()=>r(false),45000);s.onload=()=>{clearTimeout(T);r(!!W.__art[n])};s.onerror=()=>{clearTimeout(T);delete wait[n];r(false)};document.head.appendChild(s)}));
export async function open(){if(index)return index;if(!await script('base'))return null;return index=W.__art.base.index}
const img=src=>new Promise(r=>{const i=new Image();i.onload=()=>r(i);i.onerror=()=>r(null);i.src=src});
export const raw=async(pack,k)=>{const p=W.__art[pack]?.[k];return p?img('data:image/webp;base64,'+p):null};
// Picture as a canvas {cv,ox,oy,w,h}: offset and size in flat world units.
export function release(keep){for(const[k,v]of pics)if(!keep||!keep.has(k)){if(v?.cv)v.cv.width=v.cv.height=0;pics.delete(k)}}
export async function need(keys,q,prog=()=>{}){if(!await open())return false;const L=[...keys].filter(k=>index.p[k]&&!(pics.get(k)?.q===q)),P=new Set(L.map(k=>index.p[k][4]));let n=0;for(const p of P){await script(p);prog(++n/P.size*.4)}let i=0;const job=async()=>{while(i<L.length){const k=L[i++],[l,t,w,h,p]=index.p[k],m=await raw(p,k);if(!m)continue;const Q=index.q,z=Math.min(1,q/Q),cv=canvas(Math.max(1,Math.round(w*z)),Math.max(1,Math.round(h*z))),c=cv.getContext('2d');c.imageSmoothingQuality='high';c.drawImage(m,0,0,cv.width,cv.height);pics.set(k,{cv,ox:l,oy:t,w:w/Q,h:h/Q,q});prog(.4+i/L.length*.6)}};await Promise.all([job(),job(),job(),job()]);return true}
export const pic=k=>pics.get(k)||null;
const sh=new Map();export async function shadows(keys){if(!await open())return;await Promise.all([...keys].filter(k=>!sh.has(k)&&index.s[k]).map(async k=>{const m=await raw('base','s_'+k);if(m)sh.set(k,m)}))}
export const shadowPic=k=>{const m=sh.get(k);return m?{m,b:index.s[k]}:null};
export const has=k=>!!index?.p[k];
