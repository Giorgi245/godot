import {rng,noise,segDist} from '../../core/math.js';
export const M={GRASS:0,ROAD:1,FLAG:2,DIRT:3,SAND:4,FIELD:5,WATER:6,STREET:7,ROCK:8,WOOD:9,MOSAIC:10,VOID:11,MARBLE:12};
const WALL=[['#d9c3a0','#8c3326'],['#e2d6bd','#6d2f28'],['#bda88a','#6b6055'],['#d8b88c','#a4753c'],['#d3b591','#7d2f25'],['#dccab0','#87402d'],['#e0d0ae','#4f6a5c'],['#c4ad88','#7c7061']];
// house(x0,y0,x1,y1,height,colour,door side,extra)
export const H=(x0,y0,x1,y1,h,c,door,o={})=>({k:'house',x0,y0,x1,y1,h,wall:WALL[c%8][0],dado:WALL[c%8][1],ridge:x1-x0>=y1-y0?'x':'y',door,s:Math.round(x0*7+y0*13+c),...o});
export const P=(k,x,y,w,d,h,o={})=>({k,x0:x,y0:y,x1:x+w,y1:y+d,h,...o});
export const brazier=(x,y)=>P('brazier',x,y,.4,.4,.8),vexil=(x,y,o)=>P('vexil',x,y,.25,.25,3,o),stall=(x,y,g,c)=>P('stall',x,y,2.2,.9,1.7,{g,c}),amph=(x,y)=>P('amph',x,y,.6,.5,.7),crate=(x,y)=>P('crate',x,y,.6,.5,.5);
export function scatter(R,seed,tries,max,kind,gap=()=>1.7){const r=rng(seed),T=[],all=[...R.buildings,...R.props].filter(b=>!b.flat),n=R.size-2;
 for(let i=0;i<tries&&T.length<max;i++){const x=1+r()*n,y=1+r()*n;if(R.mat(x,y)!==M.GRASS)continue;const k=kind(x,y,r);if(!k)continue;
  if(all.some(b=>x>b.x0-1.1&&x<b.x1+1.1&&y>b.y0-1.1&&y<b.y1+1.1))continue;if([[.8,0],[-.8,0],[0,.8],[0,-.8]].some(([a,b])=>R.mat(x+a,y+b)!==M.GRASS))continue;
  const g=gap(x,y);if(T.some(t=>Math.hypot(t.x-x,t.y-y)<g))continue;T.push({x,y,k,v:Math.floor(r()*3)})}return T}
export const onPath=(paths,x,y,w)=>{for(const p of paths)for(let i=1;i<p.length;i++)if(segDist(x,y,p[i-1],p[i])<w)return true;return false};
export const wob=(x,y,k=.9)=>(noise(x*1.7,y*1.7)-.5)*k;
export const inR=(x,y,a,b,c,d)=>x>a&&x<c&&y>b&&y<d;

// A long aqueduct is cut into pieces of a few arches so that no single picture grows too large for phones.
export const aqueduct=(x0,x1,y,h,n)=>{const o=[],w=(x1-x0)/n;for(let i=0;i<n;i+=4){const k=Math.min(4,n-i);o.push({k:'aqueduct',x0:x0+i*w,x1:x0+(i+k)*w,y0:y,y1:y+1.1,h,n:k})}return o};
