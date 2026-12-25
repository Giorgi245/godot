import {HX,HY,sx,sy,canvas} from '../core/math.js';import {R,SIZE,buildings,props} from '../data/map.js';import {statics,loaded} from './scene.js';import {color,shadowOff} from './ground.js';
// A picture of the whole town from above, painted from the very same houses the hero walks among.
export const TOP=330,LOW=60;export let art=null;let job=null;
export const px=(x,y)=>[(sx(x,y)+HX*art.size)*art.s,(sy(x,y)+TOP)*art.s];
export const back=(X,Y)=>{const a=X/art.s-HX*art.size,b=Y/art.s-TOP;return[(a/HX+b/HY)/2,(b/HY-a/HX)/2]};
export function start(id){if(art?.id===id||job?.id===id)return;const s=Math.min(.42,2100/(2*HX*SIZE)),W=Math.ceil(2*HX*SIZE*s),H=Math.ceil((2*HY*SIZE+TOP+LOW)*s),cv=canvas(W,H),c=cv.getContext('2d');if(art){art.cv.width=art.cv.height=0;art=null}job={id,s,W,H,cv,c,im:c.createImageData(W,H),y:0,n:0,size:SIZE,list:statics,R}}
export const ready=id=>art?.id===id;export const progress=()=>job?job.y/job.H*.8+(job.n/(job.list.length||1))*.2:1;
export function work(ms){const J=job;if(!J)return false;if(J.list!==statics||!statics.length){job=null;return false}const until=performance.now()+ms,o=[0,0,0,0],d=J.im.data,{W,H,s,size}=J;
 while(J.y<H){const y=J.y++,Y=y/s-TOP;for(let i=0;i<W;i++){const X=i/s-HX*size,a=(X/HX+Y/HY)/2,b=(Y/HY-X/HX)/2;const e=Math.min(a,b,size-a,size-b);if(e<0)continue;color(a,b,o);const q=(y*W+i)*4;d[q]=o[0];d[q+1]=o[1];d[q+2]=o[2];d[q+3]=e<1.2?e/1.2*255:255}if((y&1)&&performance.now()>until)return true}
 const c=J.c;if(!J.g){J.g=1;c.putImageData(J.im,0,0);J.im={data:null};c.setTransform(s,0,0,s,HX*size*s,TOP*s);c.imageSmoothingQuality='high';c.fillStyle='rgba(28,22,34,.3)';for(const b of[...buildings,...props])if(b.h>.7&&!['gate','colon','iwall','ship','boat','nets','straw','pool'].includes(b.k)){const[dx,dy]=shadowOff(b.h),{x0,y0,x1,y1}=b;c.beginPath();[[x0,y0],[x0+dx,y0+dy],[x1+dx,y0+dy],[x1+dx,y1+dy],[x1,y1],[x0,y1]].forEach(([x,y],i)=>c[i?'lineTo':'moveTo'](sx(x,y),sy(x,y)));c.fill()}}
 while(J.n<J.list.length){const q=J.list[J.n++];if(!q.gone&&q.s.cv.width)c.drawImage(q.s.cv,q.s.ox,q.s.oy,q.s.w,q.s.h);if(!(J.n&3)&&performance.now()>until)return true}
 art={id:J.id,cv:J.cv,s,W,H,size,R:J.R};job=null;return false}
export {loaded};
