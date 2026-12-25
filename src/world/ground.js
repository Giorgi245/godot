import {HX,HY,ZS,sx,sy,inv,noise,hash,canvas,rng} from '../core/math.js';
import * as GG from './groundgl.js';import {R as REG,matAt,M,SIZE,buildings,props,trees} from '../data/map.js';
// Ground is generated per pixel in chunks, on demand, and kept in a small LRU cache.
const C=320,K=1.5,cache=new Map();let tick=0;
export const stats={chunks:0,ms:0};
function voro(x,y){let a=9,b=9,id=0;const i=Math.floor(x),j=Math.floor(y);
 for(let p=-1;p<2;p++)for(let q=-1;q<2;q++){const u=i+p,v=j+q,dx=u+.15+hash(u,v)*.7-x,dy=v+.15+hash(u+91,v+17)*.7-y,d=dx*dx+dy*dy;if(d<a){b=a;a=d;id=hash(u+5,v+3)}else if(d<b)b=d}
 return[Math.sqrt(b)-Math.sqrt(a),id]}
export function color(x,y,o){
 const m=(x<0||y<0||x>SIZE||y>SIZE)?(REG.indoor?M.VOID:REG.deck||REG.sea&&y>SIZE?M.WATER:M.GRASS):matAt(x,y),n=noise(x*.35+40,y*.35),n2=noise(x*3,y*3),f=noise(x*17,y*17),g=noise(x*42,y*42);let r,gg,b;
 if(m===M.VOID){o[0]=22;o[1]=15;o[2]=12;o[3]=m;return}
 if(m===M.GRASS){const dry=(n*.75+n2*.25)*(REG.cold?.55:1);r=92+dry*62;gg=101+dry*32;b=48+dry*26;const s=(f-.5)*34+(g-.5)*30;r+=s;gg+=s;b+=s*.6;if(REG.dry){const k=REG.dry*.7;r+=(196-r)*k+s*.3;gg+=(168-gg)*k+s*.3;b+=(118-b)*k+s*.3}}
 else if(m===M.DIRT){r=158+n*22;gg=132+n*18;b=95+n*12;const s=(f-.5)*30+(n2-.5)*26+(g-.5)*18;r+=s;gg+=s;b+=s}
 else if(m===M.SAND){r=204;gg=178;b=132;const s=(f-.5)*14+(n2-.5)*20+(g-.5)*18+(n-.5)*18;r+=s;gg+=s;b+=s}
 else if(m===M.FIELD){const w=Math.sin((y+n2*.12)*Math.PI*2/.75);r=128+w*22;gg=98+w*19;b=66+w*14;const s=(f-.5)*30+(g-.5)*18;r+=s;gg+=s;b+=s;if(w>.55&&f>.45){r-=42;gg+=16;b-=18}}
 else if(m===M.ROCK){const s=(f-.5)*26+(n2-.5)*34+(g-.5)*18,e=Math.abs(noise(x*1.6+9,y*1.6)-.5);r=134+n*22+s;gg=126+n*20+s;b=112+n*16+s;if(e<.022){r*=.66;gg*=.64;b*=.62}if(noise(x*2.3,y*2.3+5)>.66){r=r*.6+38;gg=gg*.6+42;b=b*.6+18}}
 else if(m===M.WOOD){const q=y/.34,k=Math.floor(q),fv=q-k,l=x/2.6+hash(k,3)*5,fu=l-Math.floor(l),id=hash(k,Math.floor(l)+9),gr=noise(x*1.6,y*26+id*9);r=126+id*30+gr*26-14;gg=94+id*24+gr*20-10;b=62+id*17+gr*14-7;const s=(g-.5)*12;r+=s;gg+=s;b+=s;if(fv<.07||fu<.012){r*=.5;gg*=.48;b*=.46}}
 else if(m===M.MARBLE){const u=x/1,v=y/1,i=Math.floor(u),j=Math.floor(v),k=(i+j)&1,ve=Math.abs(noise(x*1.3+i*9,y*1.3+j*5)-.5);r=k?206:176;gg=k?192:158;b=k?166:134;if(ve<.03){r-=26;gg-=26;b-=22}const s=(f-.5)*10+(n2-.5)*14;r+=s;gg+=s;b+=s;if(u-i<.025||v-j<.025){r*=.72;gg*=.7;b*=.68}}
 else if(m===M.MOSAIC){const T=.09,i=Math.floor(x/T),j=Math.floor(y/T),q=.98,a=Math.abs(((x%q)+q)%q-q/2),d=Math.abs(((y%q)+q)%q-q/2),e=a+d;const dk=(e>.34&&e<.42)||e<.1||a>.455||d>.455,rd=e>.2&&e<.27;const id=(hash(i,j)-.5)*34;r=dk?58:rd?140:210;gg=dk?48:rd?58:196;b=dk?44:rd?44:168;r+=id;gg+=id;b+=id;if(x/T-i<.14||y/T-j<.14){r*=.78;gg*=.76;b*=.74}}
 else if(m===M.WATER){const s=noise(x*1.5,y*.6);r=62+s*22;gg=92+s*22;b=88+s*18}
 else if(m===M.ROAD||m===M.STREET){const q=m===M.ROAD?1.55:2.3,[e,id]=voro(x*q,y*q);const l=m===M.ROAD?96:132;r=l+id*34;gg=l-2+id*31;b=l-(m===M.ROAD?0:16)+id*26;const s=(f-.5)*16+(g-.5)*14;r+=s;gg+=s;b+=s;if(e<.09){r=r*.3+72;gg=gg*.3+66;b=b*.3+44}else if(e<.17){r+=9;gg+=9;b+=8}}
 else{const u=x/1.25,row=Math.floor(y/.8),v=y/.8-row,k=u+(row&1)*.5,c=Math.floor(k),fu=k-c,id=hash(c+7,row);r=172+id*34;gg=158+id*31;b=130+id*25;if(id>.93){r-=22;gg-=16;b-=26}const mo=noise(x*.9+3,y*.9);if(mo>.68){r-=16;gg-=7;b-=22}const s=(f-.5)*13+(g-.5)*12+(n2-.5)*18;r+=s;gg+=s;b+=s;if(fu<.022||v<.035){r*=.66;gg*=.64;b*=.6}}
 if(REG.indoor){const[a,q,c2,d2]=REG.bounds,k=Math.min(1,.62+Math.min(x-a,y-q)*.32);r*=k;gg*=k;b*=k}
 const e=Math.min(x,y,SIZE-x,SIZE-y);if(!REG.indoor&&!REG.deck&&e<1.5){const k=Math.max(.42,.42+.58*(e+2)/3.5);r*=k;gg*=k;b*=k}
 o[0]=r;o[1]=gg;o[2]=b;o[3]=m}
export const shadowOff=h=>[.52*h,-.16*h];
function shadow(c,b){const[dx,dy]=shadowOff(b.h),{x0,y0,x1,y1}=b;
 const p=[[x0,y0],[x0+dx,y0+dy],[x1+dx,y0+dy],[x1+dx,y1+dy],[x1,y1],[x0,y1]];c.beginPath();p.forEach(([x,y],i)=>c[i?'lineTo':'moveTo'](sx(x,y),sy(x,y)));c.closePath();c.fill()}
// Rows are produced in small time slices so that walking never drops frames.
function begin(i,j){if(GG.ready())return{i,j};const n=C*K,cv=canvas(n,n),c=cv.getContext('2d');return{i,j,n,cv,c,im:c.createImageData(n,n),py:0}}
function step(J,until){if(GG.ready())return fast(J);const{i,j,n,cv,c,im}=J,d=im.data,o=[0,0,0,0],t=performance.now();
 while(J.py<n){const py=J.py++;for(let px=0;px<n;px++){const X=i*C+px/K,Y=j*C+py/K;color((X/HX+Y/HY)/2,(Y/HY-X/HX)/2,o);const q=(py*n+px)*4;d[q]=o[0];d[q+1]=o[1];d[q+2]=o[2];d[q+3]=255}if((py&3)===3&&performance.now()>until){stats.ms+=performance.now()-t;return null}}
 c.putImageData(im,0,0);c.setTransform(K,0,0,K,-i*C*K,-j*C*K);
 // grass blades, pebbles
 const r=rng(i*7919+j*104729+5);for(let q=0;q<430;q++){const X=i*C+r()*C,Y=j*C+r()*C,[x,y]=inv(X,Y);if(x<0||y<0||x>SIZE||y>SIZE)continue;const m=matAt(x,y);
  if(m===M.GRASS){const h=3+r()*6;c.strokeStyle=r()<.5?'rgba(70,84,34,.6)':'rgba(176,170,96,.5)';c.lineWidth=.8;c.beginPath();for(let b=-1;b<2;b++){c.moveTo(X+b,Y);c.quadraticCurveTo(X+b*1.5,Y-h*.6,X+b*3+(r()-.5)*2,Y-h)}c.stroke();if(r()<.05){c.fillStyle=r()<.5?'#c9533c':'#e6dcae';c.beginPath();c.arc(X,Y-h,1.4,0,7);c.fill()}}
  else if(m===M.DIRT&&r()<.35){const s=1+r()*2.4;c.fillStyle='rgba(60,48,34,.35)';c.beginPath();c.ellipse(X+1,Y+.6,s,s*.55,0,0,7);c.fill();c.fillStyle='#a99a80';c.beginPath();c.ellipse(X,Y,s,s*.55,0,0,7);c.fill()}}
 c.fillStyle='rgba(28,24,38,.10)';if(!REG.indoor)for(const b of[...buildings,...props].filter(b=>!['gate','colon','iwall','ship','boat','nets','straw','pool'].includes(b.k)))for(let k=0;k<4;k++)shadow(c,{...b,h:b.h*(1-k*.04),x0:b.x0+(k-1.5)*.03,y0:b.y0,x1:b.x1+(k-1.5)*.03,y1:b.y1});
 c.fillStyle='rgba(28,24,38,.13)';for(const t of trees){const s=t.k==='bush'?.5:1,X=sx(t.x+.35*s,t.y-.1*s),Y=sy(t.x+.35*s,t.y-.1*s);if(X<i*C-90||X>i*C+C+90||Y<j*C-60||Y>j*C+C+60)continue;for(let k=0;k<3;k++){c.beginPath();c.ellipse(X+10*s,Y,(t.k==='cypress'||t.k==='fir'?30:46)*s-k*7,(t.k==='cypress'||t.k==='fir'?11:21)*s-k*4,0,0,7);c.fill()}}
 stats.chunks++;stats.ms+=performance.now()-t;return cv}
// Tiles from the shader: at once and finer. A few tall tufts and flowers are added by hand.
export const kq={v:1.8};
function fast({i,j}){const k=kq.v,n=Math.round(C*k),cv=canvas(n,n),c=cv.getContext('2d');GG.paint(c,i*C,j*C,k,n,n);c.setTransform(k,0,0,k,-i*C*k,-j*C*k);const r=rng(i*7919+j*104729+5);for(let q=0;q<150;q++){const X=i*C+r()*C,Y=j*C+r()*C,[x,y]=inv(X,Y),z=r(),f=r();if(x<0||y<0||x>SIZE||y>SIZE||matAt(x,y)!==M.GRASS)continue;const h=4+z*7,L=1-GG.shadeAt(x,y)*.45;c.lineWidth=.75;for(let b=-2;b<3;b++){const g=(b+3)*7;c.strokeStyle=`rgba(${(88+g+f*50)*L|0},${(100+g+f*22)*L|0},${(40+g*.4+f*18)*L|0},.85)`;c.beginPath();c.moveTo(X+b*.6,Y);c.quadraticCurveTo(X+b*1.1,Y-h*.6,X+b*2.2+(f-.5)*3,Y-h*(1-Math.abs(b)*.13));c.stroke()}if(z<.07){c.fillStyle=f<.4?'#b8452f':f<.7?'#e8dfb8':'#c9a53c';c.beginPath();c.arc(X+(f-.5)*3,Y-h,1.3,0,7);c.fill()}}stats.chunks++;return cv}
let job=null;export function resetGround(){cache.clear();job=null}
export function drawGround(c,x0,y0,x1,y1,ms=5){tick++;if(!GG.ready())GG.revive();const a=Math.floor(x0/C),b=Math.floor(x1/C),e=Math.floor(y0/C),f=Math.floor(y1/C);let miss=0,want=null,wd=1e9;const mi=(a+b)/2,mj=(e+f)/2;
 for(let j=e-1;j<=f+1;j++)for(let i=a-1;i<=b+1;i++){const k=i+','+j,v=cache.get(k),vis=i>=a&&i<=b&&j>=e&&j<=f;if(v){v.t=tick;if(vis)c.drawImage(v.cv,i*C,j*C,C+.6,C+.6)}else{const d=Math.hypot(i-mi,j-mj)+(vis?0:50);if(d<wd){wd=d;want=[i,j]}if(vis){miss++;c.fillStyle=REG.indoor?'#1a110e':'#7f7c4e';c.fillRect(i*C,j*C,C+1,C+1)}}}
 const until=performance.now()+ms;while(want&&performance.now()<until){if(!job)job=begin(...want);const r=step(job,until);if(!r)break;cache.set(job.i+','+job.j,{cv:r,t:tick});job=null;want=null;wd=1e9;for(let j=e-1;j<=f+1;j++)for(let i=a-1;i<=b+1;i++)if(!cache.has(i+','+j)){const d=Math.hypot(i-mi,j-mj)+(i>=a&&i<=b&&j>=e&&j<=f?0:50);if(d<wd){wd=d;want=[i,j]}}}
 const cap=Math.max(GG.ready()?26:48,(b-a+3)*(f-e+3)+6);while(cache.size>cap){let o=null,m=1e9;for(const[k,v]of cache)if(v.t<m){m=v.t;o=k}cache.delete(o)}return miss}
