import {SIZE,buildings,props,trees,matAt,M,ARENA} from '../data/map.js';import {clamp} from '../core/math.js';
export let solids=[],round=[];let N=0,grid=new Uint8Array(0);
const OPEN=['porch','gate','colon','vexil','ship','boat','straw','nets','palisgate','sgate','ladder'],water=(x,y)=>{const m=matAt(x,y);return m===M.WATER||m===M.VOID};
export function init(){N=SIZE*2;grid=new Uint8Array(N*N);solids=[...buildings,...props.filter(p=>!OPEN.includes(p.k))].map(b=>({x0:b.x0,y0:b.y0,x1:b.x1,y1:b.y1}));
 for(const b of props){if(b.k==='sgate')solids.push(...(b.open?[{x0:b.x0,x1:b.x0+.9,y0:b.y0,y1:b.y1},{x0:b.x1-.9,x1:b.x1,y0:b.y0,y1:b.y1}]:[{x0:b.x0,x1:b.x1,y0:b.y0,y1:b.y1,id:'sgate'}]));if(b.k==='gate')solids.push({x0:b.x0,x1:b.x1,y0:b.y0,y1:b.y0+1.25},{x0:b.x0,x1:b.x1,y0:b.y1-1.25,y1:b.y1});if(b.k==='colon')for(const x of[b.x0+.25,b.x1-.25])for(let i=0;i<8;i++){const y=b.y0+.25+(b.y1-b.y0-.5)*i/7;solids.push({x0:x-.13,x1:x+.13,y0:y-.13,y1:y+.13})}}
 round=trees.map(t=>({x:t.x,y:t.y,r:t.k==='bush'?.3:.2}));
 for(let j=0;j<N;j++)for(let i=0;i<N;i++){const x=(i+.5)/2,y=(j+.5)/2;grid[j*N+i]=(x<1||y<1||x>SIZE-1||y>SIZE-1||water(x,y))?1:0}
 for(const b of solids)for(let j=Math.max(0,Math.floor((b.y0-.24)*2));j<=Math.min(N-1,Math.ceil((b.y1+.24)*2));j++)for(let i=Math.max(0,Math.floor((b.x0-.24)*2));i<=Math.min(N-1,Math.ceil((b.x1+.24)*2));i++){const x=(i+.5)/2,y=(j+.5)/2;if(x>b.x0-.24&&x<b.x1+.24&&y>b.y0-.24&&y<b.y1+.24)grid[j*N+i]=1}
 for(const t of round){const i=Math.floor(t.x*2),j=Math.floor(t.y*2);for(let b=-1;b<2;b++)for(let a=-1;a<2;a++){const x=(i+a+.5)/2,y=(j+b+.5)/2;if(i+a>=0&&j+b>=0&&i+a<N&&j+b<N&&Math.hypot(t.x-x,t.y-y)<t.r+.22)grid[(j+b)*N+i+a]=1}}}
// A town gate that has given way.
export const breach=()=>{solids=solids.filter(s=>s.id!=='sgate')};
export function free(x,y){return!grid[clamp(Math.floor(y*2),0,N-1)*N+clamp(Math.floor(x*2),0,N-1)]}
function nearest(i,j){for(let r=0;r<9;r++)for(let b=-r;b<=r;b++)for(let a=-r;a<=r;a++)if(Math.max(Math.abs(a),Math.abs(b))===r){const x=i+a,y=j+b;if(x>=0&&y>=0&&x<N&&y<N&&!grid[y*N+x])return[x,y]}return[i,j]}
export function path(x0,y0,x1,y1){if(!N)return[];const[a,b]=nearest(Math.floor(x0*2),Math.floor(y0*2)),[c,d]=nearest(Math.floor(x1*2),Math.floor(y1*2)),S=b*N+a,T=d*N+c,g=new Float32Array(N*N).fill(1e9),from=new Int32Array(N*N).fill(-1),H=[[0,S]];g[S]=0;
 const push=(f,n)=>{let i=H.length;H.push([f,n]);while(i){const p=i-1>>1;if(H[p][0]<=f)break;H[i]=H[p];i=p}H[i]=[f,n]},pop=()=>{const t=H[0],l=H.pop();if(H.length){let i=0;for(;;){let k=i*2+1;if(k>=H.length)break;if(k+1<H.length&&H[k+1][0]<H[k][0])k++;if(H[k][0]>=l[0])break;H[i]=H[k];i=k}H[i]=l}return t};
 while(H.length){const[,n]=pop();if(n===T)break;const i=n%N,j=n/N|0;for(let q=-1;q<2;q++)for(let p=-1;p<2;p++){if(!p&&!q)continue;const x=i+p,y=j+q;if(x<0||y<0||x>=N||y>=N)continue;const m=y*N+x;if(grid[m]||(p&&q&&(grid[j*N+x]||grid[y*N+i])))continue;const mt=matAt((x+.5)/2,(y+.5)/2),w=g[n]+(p&&q?1.414:1)*(mt===M.GRASS||mt===M.FIELD?1.5:1);if(w<g[m]){g[m]=w;from[m]=n;push(w+Math.hypot(x-c,y-d),m)}}}
 if(from[T]<0&&S!==T)return[];const o=[];for(let n=T;n>=0&&n!==S;n=from[n])o.push([(n%N+.5)/2,((n/N|0)+.5)/2]);return o.reverse()}
// circle against boxes: slide along walls
export function collide(o,r,arena){if(!isFinite(o.x)||!isFinite(o.y)){console.error('pos?',o.id||o.kind,o.state,o.a,o.speed,o.T,o.vx);o.x=isFinite(o.px)?o.px:SIZE/2;o.y=isFinite(o.py)?o.py:SIZE/2;o.vx=o.vy=0;if(!isFinite(o.a))o.a=0;if(!isFinite(o.phase))o.phase=0}for(let k=0;k<2;k++){for(const b of solids){const x=clamp(o.x,b.x0,b.x1),y=clamp(o.y,b.y0,b.y1),dx=o.x-x,dy=o.y-y,d=dx*dx+dy*dy;if(d>=r*r)continue;if(d>1e-6){const l=Math.sqrt(d);o.x=x+dx/l*r;o.y=y+dy/l*r}else{const m=[o.x-b.x0,b.x1-o.x,o.y-b.y0,b.y1-o.y],i=m.indexOf(Math.min(...m));if(i===0)o.x=b.x0-r;else if(i===1)o.x=b.x1+r;else if(i===2)o.y=b.y0-r;else o.y=b.y1+r}}
  for(const t of round){const dx=o.x-t.x,dy=o.y-t.y,R=r+t.r,d=dx*dx+dy*dy;if(d<R*R&&d>1e-6){const l=Math.sqrt(d);o.x=t.x+dx/l*R;o.y=t.y+dy/l*R}}}
 if(arena&&ARENA){o.x=clamp(o.x,ARENA.x0+r,ARENA.x1-r);o.y=clamp(o.y,ARENA.y0+r,ARENA.y1-r)}
 o.x=clamp(o.x,.8,SIZE-.8);o.y=clamp(o.y,.8,SIZE-.8);if(water(o.x,o.y)&&o.px!=null){if(!water(o.x,o.py))o.y=o.py;else if(!water(o.px,o.y))o.x=o.px;else{o.x=o.px;o.y=o.py}}o.px=o.x;o.py=o.y}
