import {HX,HY,ZS,sx,sy,inv,noise,hash,canvas,rng} from '../core/math.js';
import {matAt,M,SIZE,buildings,props,trees} from '../data/map.js';
// Ground is generated per pixel in chunks, on demand, and kept in a small LRU cache.
const C=320,K=1.5,cache=new Map();let tick=0;
export const stats={chunks:0,ms:0};
function voro(x,y){let a=9,b=9,id=0;const i=Math.floor(x),j=Math.floor(y);
 for(let p=-1;p<2;p++)for(let q=-1;q<2;q++){const u=i+p,v=j+q,dx=u+.15+hash(u,v)*.7-x,dy=v+.15+hash(u+91,v+17)*.7-y,d=dx*dx+dy*dy;if(d<a){b=a;a=d;id=hash(u+5,v+3)}else if(d<b)b=d}
 return[Math.sqrt(b)-Math.sqrt(a),id]}
function color(x,y,o){
 const m=(x<0||y<0||x>SIZE||y>SIZE)?M.GRASS:matAt(x,y),n=noise(x*.35+40,y*.35),n2=noise(x*3,y*3),f=noise(x*17,y*17),g=noise(x*42,y*42);let r,gg,b;
 if(m===M.GRASS){const dry=n*.75+n2*.25;r=92+dry*62;gg=101+dry*32;b=48+dry*26;const s=(f-.5)*34+(g-.5)*30;r+=s;gg+=s;b+=s*.6;}
 else if(m===M.DIRT){r=158+n*22;gg=132+n*18;b=95+n*12;const s=(f-.5)*30+(n2-.5)*26+(g-.5)*18;r+=s;gg+=s;b+=s}
 else if(m===M.SAND){r=204;gg=178;b=132;const s=(f-.5)*14+(n2-.5)*20+(g-.5)*18+(n-.5)*18;r+=s;gg+=s;b+=s}
 else if(m===M.FIELD){const w=Math.sin((y+n2*.12)*Math.PI*2/.75);r=128+w*22;gg=98+w*19;b=66+w*14;const s=(f-.5)*30+(g-.5)*18;r+=s;gg+=s;b+=s;if(w>.55&&f>.45){r-=42;gg+=16;b-=18}}
 else if(m===M.WATER){const s=noise(x*1.5,y*.6);r=62+s*22;gg=92+s*22;b=88+s*18}
 else if(m===M.ROAD||m===M.STREET){const q=m===M.ROAD?1.55:2.3,[e,id]=voro(x*q,y*q);const l=m===M.ROAD?96:132;r=l+id*34;gg=l-2+id*31;b=l-(m===M.ROAD?0:16)+id*26;const s=(f-.5)*16+(g-.5)*14;r+=s;gg+=s;b+=s;if(e<.09){r=r*.3+72;gg=gg*.3+66;b=b*.3+44}else if(e<.17){r+=9;gg+=9;b+=8}}
 else{const u=x/1.25,row=Math.floor(y/.8),v=y/.8-row,k=u+(row&1)*.5,c=Math.floor(k),fu=k-c,id=hash(c+7,row);r=172+id*34;gg=158+id*31;b=130+id*25;if(id>.93){r-=22;gg-=16;b-=26}const mo=noise(x*.9+3,y*.9);if(mo>.68){r-=16;gg-=7;b-=22}const s=(f-.5)*13+(g-.5)*12+(n2-.5)*18;r+=s;gg+=s;b+=s;if(fu<.022||v<.035){r*=.66;gg*=.64;b*=.6}}
 const e=Math.min(x,y,SIZE-x,SIZE-y);if(e<1.5){const k=Math.max(.42,.42+.58*(e+2)/3.5);r*=k;gg*=k;b*=k}
 o[0]=r;o[1]=gg;o[2]=b;o[3]=m}
export const shadowOff=h=>[.52*h,-.16*h];
function shadow(c,b){const[dx,dy]=shadowOff(b.h),{x0,y0,x1,y1}=b;
 const p=[[x0,y0],[x0+dx,y0+dy],[x1+dx,y0+dy],[x1+dx,y1+dy],[x1,y1],[x0,y1]];c.beginPath();p.forEach(([x,y],i)=>c[i?'lineTo':'moveTo'](sx(x,y),sy(x,y)));c.closePath();c.fill()}
// Rows are produced in small time slices so that walking never drops frames.
function begin(i,j){const n=C*K,cv=canvas(n,n),c=cv.getContext('2d');return{i,j,n,cv,c,im:c.createImageData(n,n),py:0}}
function step(J,until){const{i,j,n,cv,c,im}=J,d=im.data,o=[0,0,0,0],t=performance.now();
 while(J.py<n){const py=J.py++;for(let px=0;px<n;px++){const X=i*C+px/K,Y=j*C+py/K;color((X/HX+Y/HY)/2,(Y/HY-X/HX)/2,o);const q=(py*n+px)*4;d[q]=o[0];d[q+1]=o[1];d[q+2]=o[2];d[q+3]=255}if((py&3)===3&&performance.now()>until){stats.ms+=performance.now()-t;return null}}
 c.putImageData(im,0,0);c.setTransform(K,0,0,K,-i*C*K,-j*C*K);
 // grass blades, pebbles
 const r=rng(i*7919+j*104729+5);for(let q=0;q<430;q++){const X=i*C+r()*C,Y=j*C+r()*C,[x,y]=inv(X,Y);if(x<0||y<0||x>SIZE||y>SIZE)continue;const m=matAt(x,y);
  if(m===M.GRASS){const h=3+r()*6;c.strokeStyle=r()<.5?'rgba(70,84,34,.6)':'rgba(176,170,96,.5)';c.lineWidth=.8;c.beginPath();for(let b=-1;b<2;b++){c.moveTo(X+b,Y);c.quadraticCurveTo(X+b*1.5,Y-h*.6,X+b*3+(r()-.5)*2,Y-h)}c.stroke();if(r()<.05){c.fillStyle=r()<.5?'#c9533c':'#e6dcae';c.beginPath();c.arc(X,Y-h,1.4,0,7);c.fill()}}
  else if(m===M.DIRT&&r()<.35){const s=1+r()*2.4;c.fillStyle='rgba(60,48,34,.35)';c.beginPath();c.ellipse(X+1,Y+.6,s,s*.55,0,0,7);c.fill();c.fillStyle='#a99a80';c.beginPath();c.ellipse(X,Y,s,s*.55,0,0,7);c.fill()}}
 c.fillStyle='rgba(28,24,38,.10)';for(const b of[...buildings,...props].filter(b=>!['gate','colon'].includes(b.k)))for(let k=0;k<4;k++)shadow(c,{...b,h:b.h*(1-k*.04),x0:b.x0+(k-1.5)*.03,y0:b.y0,x1:b.x1+(k-1.5)*.03,y1:b.y1});
 c.fillStyle='rgba(28,24,38,.13)';for(const t of trees){const s=t.k==='bush'?.5:1,X=sx(t.x+.35*s,t.y-.1*s),Y=sy(t.x+.35*s,t.y-.1*s);if(X<i*C-90||X>i*C+C+90||Y<j*C-60||Y>j*C+C+60)continue;for(let k=0;k<3;k++){c.beginPath();c.ellipse(X+10*s,Y,(t.k==='cypress'?30:46)*s-k*7,(t.k==='cypress'?9:21)*s-k*4,0,0,7);c.fill()}}
 stats.chunks++;stats.ms+=performance.now()-t;return cv}
let job=null;
export function drawGround(c,x0,y0,x1,y1,ms=5){tick++;const a=Math.floor(x0/C),b=Math.floor(x1/C),e=Math.floor(y0/C),f=Math.floor(y1/C);let miss=0,want=null,wd=1e9;const mi=(a+b)/2,mj=(e+f)/2;
 for(let j=e-1;j<=f+1;j++)for(let i=a-1;i<=b+1;i++){const k=i+','+j,v=cache.get(k),vis=i>=a&&i<=b&&j>=e&&j<=f;if(v){v.t=tick;if(vis)c.drawImage(v.cv,i*C,j*C,C+.6,C+.6)}else{const d=Math.hypot(i-mi,j-mj)+(vis?0:50);if(d<wd){wd=d;want=[i,j]}if(vis){miss++;c.fillStyle='#7f7c4e';c.fillRect(i*C,j*C,C+1,C+1)}}}
 const until=performance.now()+ms;while(want&&performance.now()<until){if(!job)job=begin(...want);const r=step(job,until);if(!r)break;cache.set(job.i+','+job.j,{cv:r,t:tick});job=null;want=null;wd=1e9;for(let j=e-1;j<=f+1;j++)for(let i=a-1;i<=b+1;i++)if(!cache.has(i+','+j)){const d=Math.hypot(i-mi,j-mj)+(i>=a&&i<=b&&j>=e&&j<=f?0:50);if(d<wd){wd=d;want=[i,j]}}}
 const cap=Math.max(48,(b-a+3)*(f-e+3)+6);while(cache.size>cap){let o=null,m=1e9;for(const[k,v]of cache)if(v.t<m){m=v.t;o=k}cache.delete(o)}return miss}
