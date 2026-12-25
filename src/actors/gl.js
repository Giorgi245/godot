// Draws people and animals as lit 3D bodies into a hidden WebGL sheet once per frame;
// the ordinary 2D painter then takes each figure from the sheet in its own place.
import {ITEMS} from '../data/items.js';import {HX,HY,ZS} from '../core/math.js';import {mesh,has,SLOT as K,BONE as B,REST,BEAST} from './mesh.js';import {mem,pose,rig,sweep,wpnOf,xf,beastRig,beastStep} from './pose.js';
const SW=2048,SH=1024,MH=2048,SS=.42;let cv=null,gl=null,P=null,U={},parts={},ok=null,mid=null,mc=null,vao=null,lod=0;
const VS=`#version 300 es
precision highp float;
in vec3 p,n;in vec4 s,b,w;uniform vec4 M[60];uniform vec3 C[16];uniform vec4 T;uniform float sh;
out vec3 N,R,c;out float k,ao,slot;
void main(){ivec4 i=ivec4(b+.5)*3;vec4 q=vec4(p,1.),a=M[i.x]*w.x+M[i.y]*w.y+M[i.z]*w.z+M[i.w]*w.w,d=M[i.x+1]*w.x+M[i.y+1]*w.y+M[i.z+1]*w.z+M[i.w+1]*w.w,e=M[i.x+2]*w.x+M[i.y+2]*w.y+M[i.z+2]*w.z+M[i.w+2]*w.w;
vec3 W=vec3(dot(a,q),dot(d,q),dot(e,q));N=vec3(dot(a.xyz,n),dot(d.xyz,n),dot(e.xyz,n));if(sh>0.){float h=max(W.z,0.);W=vec3(W.x+.581*h,W.y-.698*h,0.);}
R=p;k=floor(s.z*255.+.5);ao=s.y*2.;slot=s.x*255.;c=C[int(slot+.5)];
gl_Position=vec4(T.x+(W.x-W.y)*${HX}.*T.z,T.y-((W.x+W.y)*${HY}.-W.z*${ZS})*T.w,-dot(W,vec3(.612,.612,.5))*.12,1.);}`;
const FS=`#version 300 es
precision highp float;
in vec3 N,R,c;in float k,ao,slot;uniform float sh,fem,aged,dark;uniform vec3 skinc,hairc;out vec4 o;
float h2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}
float nz(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
float el(vec2 p,vec2 r){return length(p/r);}
void main(){if(sh>0.){o=vec4(.035,.028,.055,1.)*.42;return;}
vec3 n=normalize(N)*(gl_FrontFacing?1.:-1.),L=normalize(vec3(-.50,.60,.86)),V=vec3(.612,.612,.5),H=normalize(L+V);vec3 col=c;float sp=0.,gl=18.,wrap=.18,am=ao;
if(k==2.&&R.x>.055){vec2 e=vec2(abs(R.y)-.0305,R.z-1.272);float bl=0.;vec3 sk=col;
 col=mix(col,col*vec3(1.05,.80,.74),.5*smoothstep(1.,.2,el(e+vec2(-.006,.034),vec2(.021,.018))));
 col*=1.-.38*smoothstep(1.25,.55,el(e-vec2(0.,.002),vec2(.021,.0145)));
 float eye=smoothstep(1.12,.88,el(e,vec2(.0135,.0072)));col=mix(col,vec3(.86,.80,.72),eye);col=mix(col,vec3(.17,.10,.06),eye*smoothstep(1.15,.85,el(e+vec2(.001,-.0005),vec2(.0062,.0070))));
 col=mix(col,vec3(.12,.07,.05),.85*smoothstep(1.2,.7,el(e-vec2(0.,.0068),vec2(.0155,.0028+fem*.0008))));
 vec2 br=vec2(e.x-.001,e.y-.0205+e.x*e.x*9.);col=mix(col,hairc*.55,(.92-.25*fem)*smoothstep(1.15,.7,el(br,vec2(.0185,.0036-.0009*fem))));
 vec2 m=vec2(R.y,R.z-1.205+R.y*R.y*3.);col=mix(col,mix(vec3(.50,.23,.19),vec3(.62,.17,.16),fem),(.62+.25*fem)*smoothstep(1.15,.75,el(m,vec2(.0195,.0062))));col=mix(col,vec3(.20,.08,.07),.75*smoothstep(1.2,.6,el(m,vec2(.0205,.0015))));
 col*=1.-.30*smoothstep(1.2,.3,el(vec2(R.y,R.z-1.2255),vec2(.013,.004)));
 col=mix(col,hairc*.75,(1.-fem)*.16*smoothstep(1.226,1.205,R.z)*smoothstep(1.10,1.16,R.z)*(.7+.5*nz(R.yz*900.)));
 if(aged>0.){col*=1.-.16*smoothstep(.4,.9,sin(R.z*620.))*smoothstep(1.285,1.30,R.z)*smoothstep(1.335,1.315,R.z);}}
if(k==1.){float a=nz(R.yz*vec2(60.,22.))*.5+nz(R.xz*vec2(140.,60.))*.5;am*=.90+.18*a;wrap=.24;}
if(k==3.){float a=atan(R.y,R.x+.02);am*=.72+.5*nz(vec2(a*26.,R.z*34.));sp=.10;gl=10.;}
if(k==8.){am*=.80+.22*nz(vec2(R.x*16.,R.z*22.+R.y*18.))+.10*nz(vec2(R.x*60.,(R.z+R.y)*160.));sp=.10;gl=9.;}
if(k==4.){sp=.42;gl=26.;}
if(k==5.){vec2 q=vec2(atan(R.y,R.x)*42.,R.z*150.);q.x+=floor(q.y)*.5;vec2 f=fract(q)-.5;float r=abs(length(f)-.30);am*=.42+.85*smoothstep(.22,.04,r);sp=.55*smoothstep(.2,.05,r);gl=14.;}
if(k==6.){sp=1.1;gl=42.;am*=.86+.2*nz(R.xz*vec2(300.,40.));}
if(k==7.){vec2 q=vec2(R.y+.15,R.z-.598);float r=length(q);vec3 g=vec3(.70,.50,.20);float v=abs(q.x),z=abs(q.y),wing=smoothstep(.012,.004,abs(z-.085-v*.9+v*v*2.2))*step(v,.15)*step(.03,v);wing=max(wing,smoothstep(.012,.004,abs(z-.125-v*.75+v*v*2.))*step(v,.13)*step(.035,v));float bolt=smoothstep(.010,.004,abs(v-.018-.010*sin(z*70.)))*step(.06,z)*step(z,.25);col=mix(col,g,max(wing,bolt)*.85);am*=.82+.25*nz(q*60.);sp=.12;gl=14.;}
if(slot>6.5&&slot<8.5){sp=max(sp,.75);gl=max(gl,30.);am*=.88+.18*nz(R.yz*90.);}
if(slot<.5&&k<3.){sp=.10;gl=16.;}
col=col*col;float nl=dot(n,L),d=max(0.,(nl+wrap)/(1.+wrap)),up=n.z*.5+.5,rim=pow(1.-max(0.,dot(n,V)),3.);
vec3 amb=mix(vec3(.30,.225,.16),vec3(.40,.45,.55),up);vec3 lit=col*(amb*am*am+vec3(1.32,1.20,.98)*d*mix(1.,am,.7)*(1.-dark*.86));if(slot<.5)lit+=col*vec3(.16,.04,.02)*smoothstep(.45,.0,abs(nl))*.8;
float s=pow(max(0.,dot(n,H)),gl)*sp*(1.-dark*.85);vec3 rf=slot>6.5&&slot<7.5?vec3(1.,.80,.46):vec3(1.,.98,.92);lit+=rf*s*(.35+.65*step(0.,nl));if(sp>.6)lit+=col*mix(vec3(.10,.08,.06),vec3(.55,.60,.70),smoothstep(.35,.8,up))*.55;lit+=vec3(.20,.22,.26)*rim*.35*up;
lit=lit*(1.+lit*.10)/(1.+lit*.32);o=vec4(sqrt(lit)*1.06,1.);}`;
const LIST=['body','bodyw','legs','shins','ttop','tunic:0.42','tunic:0.46','tunic:0.36','stola','robe','kilt:0.42','kilt:0.36','strap','toga','palla','veil','cloak','hair','curly','bald','hairw','beard','wreath','monte','samnite','leather','plate','mail','manica','greave','boots','shoes','scutum','round','parmula','bow',...Object.keys(BEAST).map(k=>'beast:'+k)];
function build(){const vs=[],is=[];let nv=0,ni=0;const add=k=>{if(parts[k])return;const m=mesh(k);parts[k]={o:ni,n:m.n,o2:ni+m.n,n2:m.n2};vs.push(m.F);const a=new Uint32Array(m.n+m.n2);for(let i=0;i<m.n;i++)a[i]=m.I[i]+nv;for(let i=0;i<m.n2;i++)a[m.n+i]=m.I2[i]+nv;is.push(a);nv+=m.F.length/17;ni+=a.length};parts={};LIST.forEach(add);const W=new Set();for(const k in ITEMS){const w=ITEMS[k];if(w.model)W.add(weaponKey(w))}for(const w of[['hammer',.32],['hoe',.72],['spear',.95],['club',.4]])W.add(w.join(':'));for(const k of W)if(k)add(k);
 const S=28,buf=new ArrayBuffer(nv*S),f=new Float32Array(buf),i8=new Int8Array(buf),u8=new Uint8Array(buf);let v=0;for(const F of vs)for(let i=0;i<F.length;i+=17,v++){const o=v*S,q=v*7;f[q]=F[i];f[q+1]=F[i+1];f[q+2]=F[i+2];for(let j=0;j<3;j++)i8[o+12+j]=Math.round(F[i+3+j]*127);u8[o+16]=F[i+6];u8[o+17]=Math.max(0,Math.min(255,F[i+7]*127.5));u8[o+18]=F[i+8];let s=0;for(let j=0;j<4;j++){u8[o+20+j]=F[i+9+j];const w=j<3?Math.round(F[i+13+j]*255):Math.max(0,255-s);s+=w;u8[o+24+j]=w}}
 const I=new Uint32Array(ni);let o=0;for(const a of is){I.set(a,o);o+=a.length}
 vao=gl.createVertexArray();gl.bindVertexArray(vao);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,buf,gl.STATIC_DRAW);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,I,gl.STATIC_DRAW);const at=(n,c,t,nr,of)=>{const l=gl.getAttribLocation(P,n);if(l<0)return;gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,c,t,nr,S,of)};at('p',3,gl.FLOAT,false,0);at('n',3,gl.BYTE,true,12);at('s',4,gl.UNSIGNED_BYTE,true,16);at('b',4,gl.UNSIGNED_BYTE,false,20);at('w',4,gl.UNSIGNED_BYTE,true,24)}
const weaponKey=w=>({blade:w.len<.3?'dagger:':'blade:',sica:'sica:',spear:'spear:',trident:'trident:',axe:'axe:',club:'club:',hammer:'hammer:',hoe:'hoe:'}[w.model]||'')&&({blade:w.len<.3?'dagger:':'blade:'}[w.model]||w.model+':')+w.len;
function init(){if(ok!=null)return ok;ok=false;try{if(typeof document==='undefined')return false;cv=document.createElement('canvas');cv.width=SW;cv.height=SH;cv.addEventListener('webglcontextlost',e=>{e.preventDefault();ok=false;gl=null});cv.addEventListener('webglcontextrestored',()=>{ok=null});start();mid=document.createElement('canvas');mid.width=SW;mid.height=MH;mc=mid.getContext('2d');ok=true}catch(e){console.warn('3D figures off:',e.message);ok=false}return ok}
function start(){gl=cv.getContext('webgl2',{alpha:true,preserveDrawingBuffer:true,antialias:true,premultipliedAlpha:true,depth:true,powerPreference:'high-performance'});if(!gl)throw Error('no webgl2');const sh=(t,s)=>{const q=gl.createShader(t);gl.shaderSource(q,s);gl.compileShader(q);if(!gl.getShaderParameter(q,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(q));return q};P=gl.createProgram();gl.attachShader(P,sh(gl.VERTEX_SHADER,VS));gl.attachShader(P,sh(gl.FRAGMENT_SHADER,FS));gl.linkProgram(P);if(!gl.getProgramParameter(P,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(P));gl.useProgram(P);for(const k of['M','C','T','sh','fem','aged','hairc','dark'])U[k]=gl.getUniformLocation(P,k);build();gl.enable(gl.DEPTH_TEST);gl.clearColor(0,0,0,0)}
// ---- what a person wears, by the same fields the old painter used
const rgb={},hex=c=>rgb[c]||(rgb[c]=c&&c[0]==='#'?[parseInt(c.slice(1,3),16)/255,parseInt(c.slice(3,5),16)/255,parseInt(c.slice(5,7),16)/255]:[.5,.4,.3]),dim=(c,k)=>hex(c).map(x=>Math.max(0,Math.min(1,x*k)));
const SKIN=0;function outfit(e){const L=e.look,sig=[e.weapon,e.shield,e.armor,e.helmet,e.drawn,e.state in{hammer:1,hoe:1,guard:1}?e.state:'',e.torch].join();if(e._o&&e._oL===L&&e._os===sig&&e._oh===L.tunic+L.toga+L.cloak+L.hair)return e._o;
 const fem=!!(L.longhair||L.palla),A=[],w=wpnOf(e),sh=e.shield&&ITEMS[e.shield],ar=e.armor&&ITEMS[e.armor]?.look,he=e.helmet&&e.drawn!==0&&ITEMS[e.helmet]?.look,sd=(e.seed||0)*37%1,hem=(L.hem||.40)>.43?'0.46':(L.hem||.40)<.38?'0.36':'0.42';
 if(!(L.toga||L.long||fem))A.push('legs');A.push(fem?'bodyw':'body',L.boots||ar&&!L.bare?'boots':'shoes');if(L.toga)A.push('ttop','toga');else if(L.long)A.push(fem?'stola':'robe');else if(L.bare)A.push('kilt:'+(hem==='0.36'?'0.36':'0.42'));else A.push(fem?'stola':'tunic:'+hem);
 if(L.bare&&L.strap)A.push('strap');if(L.palla)A.push('palla');if(L.cloak)A.push('cloak');if(ar)A.push(ar);if(L.manica)A.push('manica');if(L.greave)A.push('greave');
 if(he)A.push(he==='samnite'?'samnite':'monte');else if(L.veil||L.palla&&sd<.35)A.push('hairw','veil');else A.push(L.bald?'bald':fem?'hairw':sd<.4?'curly':'hair');if(L.beard)A.push('beard');if(L.wreath&&!he)A.push('wreath');
 const o={parts:A,fem,w,back:null,side:null,bow:w?.model==='bow'};const shk=sh?e.shield.startsWith('scutum')?'scutum':e.shield==='parmula'?'parmula':'round':null;if(w&&!o.bow)A.push(weaponKey(w));if(o.bow)A.push('bow');if(shk){if(e.drawn)A.push(shk);else o.back=shk}o.sh=shk&&e.drawn;
 if(!e.drawn&&e.weapon&&ITEMS[e.weapon]?.model==='blade'&&!L.toga)o.side=weaponKey(ITEMS[e.weapon]);
 const c=new Float32Array(48),set=(k,v)=>c.set(v,k*3),T=L.tunic||'#8a7a55';set(K.skin,hex(L.skin||'#c99a74'));set(K.hair,hex(L.hair||'#3f2a1b'));set(K.tunic,hex(T));set(K.over,hex(L.toga||L.palla||T));set(K.trim,L.toga?(L.stripe?hex(L.stripe):dim(L.toga,.9)):L.manica&&L.bare?hex('#b39b72'):L.trim?hex(L.trim):L.clavi?hex(L.clavi):dim(T,.72));set(K.cloak,hex(L.cloak||'#5a4a33'));set(K.leather,hex(L.belt||'#5e3d26'));set(K.bronze,hex('#b98f4a'));set(K.iron,hex('#a9b0b8'));set(K.shoe,hex(L.shoe||'#5a3d26'));set(K.shield,hex(sh?.col||'#8d3427'));set(K.wood,hex('#7a5634'));set(K.white,hex('#e8dcc0'));set(K.dark,hex('#17100c'));set(K.armor,hex(ar==='mail'?'#8e9299':ar==='plate'?(e.armor==='lorica_off'?'#b08a4c':'#8f7448'):'#7a4c2d'));set(K.crest,hex(L.wreath&&!he?'#6d7f3c':'#8c2e25'));
 o.c=c;o.hair=hex(L.hair||'#3f2a1b');o.aged=/^#(8f8a|9|a|b|c|d|e)/.test(L.hair||'')&&!/^#(9a4|a86)/.test(L.hair)?1:0;e._o=o;e._oL=L;e._os=sig;e._oh=L.tunic+L.toga+L.cloak+L.hair;return o}
const coat={};function hide(e,kind){const q=BEAST[kind],col=e.coat||q.col,k=kind+col;if(coat[k])return coat[k];const c=new Float32Array(48),set=(i,v)=>c.set(v,i*3);set(0,hex(col));set(1,hex(q.mane));set(4,hex('#7b2d24'));set(6,hex('#5a3a24'));set(9,hex(q.hoof));set(12,hex('#eee2c4'));set(13,hex('#17100c'));set(15,hex('#d2a452'));return coat[k]=c}
// ---- one frame
let jobs=[],Q=[],used=0,sheet=0;const tileOf=new Map();
const flat=p=>[(p[0]-p[1])*HX,(p[0]+p[1])*HY-p[2]*ZS],shad=p=>{const h=Math.max(0,p[2]);return flat([p[0]+.581*h,p[1]-.698*h,0])};
const box=(L,pad)=>{let a=1e9,b=1e9,c=-1e9,d=-1e9;for(const[x,y]of L){a=Math.min(a,x);b=Math.min(b,y);c=Math.max(c,x);d=Math.max(d,y)}return[a-pad,b-pad,c+pad,d+pad]};
function prepare(e,dt){const m=mem(e,dt),D=[];let pts=[],tr=null;
 if(e.beast||e.mounted){const kind=e.beast||'horse';const H=e.mounted?Object.assign(e._h||(e._h={}),{a:e.a,anim:e.anim,seed:e.seed,state:'idle',coat:e.coat,mounted:1,saddle:1,look:null}):e;beastStep(e,kind,m,dt);const r=beastRig(H,kind,m);D.push({M:r.M,parts:['beast:'+kind],c:hide(e,kind),fem:0,hair:[0,0,0],aged:0});pts.push(...r.pts);
  if(e.mounted){const o=outfit(e),st=e.state;if(st!=='attack'&&st!=='block'&&st!=='hit'&&st!=='throw')e.state='ride';let p=pose(e,m);if(st==='attack'||st==='block'||st==='hit'||st==='throw'){p.lift=.60;p.fr=[.20,.235,.30];p.fl=[.20,-.235,.30];p.H=.70;p.hf=0;p.tr=p.tl=-.25}const g=rig(e,p,m,{w:o.w,s:o.sh,bow:o.bow});e.state=st;D.push(person(e,o,g));pts.push(...ends(g))}}
 else{const o=outfit(e),wr={w:o.w,s:o.sh,bow:o.bow};tr=sweep(e,m,wr);const g=rig(e,pose(e,m),m,wr);D.push(person(e,o,g));pts.push(...ends(g));if(g.tip){e.tip=flat(g.tip);e.hand=flat(g.hr)}if(o.sh||o.back){const h=g.hl;for(const z of[-.4,.4])for(const q of[-.2,.2])pts.push([h[0]+q,h[1]-q,h[2]+z])}}
 e._tr=tr&&tr.map(([a,b])=>[flat(a),flat(b)]);return{e,D,b:box(pts.map(flat),15),s:box(pts.map(shad),15)}}
const ends=g=>['hr','hl','er','el','fr','fl','kr','kl','head','che','tip','butt'].filter(k=>g[k]).map(k=>g[k]);
function person(e,o,g){const d={M:g.M,parts:o.parts,c:o.c,fem:o.fem?1:0,hair:o.hair,aged:o.aged,ex:null};if(o.back||o.side){d.ex=[];const T=g.M[B.che],PM=g.M[B.pel];if(o.back){const M=g.M.slice();M[B.hdL]=xf.mul(T,xf.aim([0,-REST.shR,.598],[-.10,0,.93],[0,.12,1],[-1,0,0]));d.ex.push([o.back,M])}if(o.side){const M=g.M.slice();M[B.hdR]=xf.mul(PM,xf.aim([.006,REST.shR,.598],[.02,-.165,.80],[-.35,-.06,-.93],[1,0,-.3]));d.ex.push([o.side,M])}}return d}
const mat=new Float32Array(240);const bones=M=>{for(let i=0;i<20;i++){const m=M[i];for(let r=0;r<3;r++){const o=(i*3+r)*4;mat[o]=m[r];mat[o+1]=m[3+r];mat[o+2]=m[6+r];mat[o+3]=m[9+r]}}gl.uniform4fv(U.M,mat)};
function paint(j,x,y,k,shadow){const b=shadow?j.s:j.b;gl.uniform4f(U.T,(x-b[0]*k)/SW*2-1,1-(y-b[1]*k)/SH*2,k/SW*2,k/SH*2);gl.uniform1f(U.sh,shadow?1:0);gl.uniform1f(U.dark,j.e._sd||0);for(const d of j.D){bones(d.M);if(!shadow){gl.uniform3fv(U.C,d.c);gl.uniform1f(U.fem,d.fem);gl.uniform1f(U.aged,d.aged);gl.uniform3fv(U.hairc,d.hair)}const L2=shadow||lod;const put=n=>{const q=parts[n];if(q)gl.drawElements(gl.TRIANGLES,L2?q.n2:q.n,gl.UNSIGNED_INT,(L2?q.o2:q.o)*4)};for(const n of d.parts)put(n);if(d.ex)for(const[n,M]of d.ex){bones(M);put(n)}}}
export const ready=()=>init();export const context=()=>init()&&gl?{gl,cv}:null;
const bind=()=>{gl.useProgram(P);gl.bindVertexArray(vao);gl.enable(gl.DEPTH_TEST)};
// Prepare the figures of this frame. k is device pixels per world unit of the 2D painter.
export function begin(list,k,dt){tileOf.clear();if(!init())return false;if(gl.isContextLost()){ok=false;return false}k=Math.min(k,4);const N=list.length;lod=N>34||k<.9?1:0;jobs=[];for(const e of list)if(!e.bird)try{jobs.push(prepare(e,dt))}catch(err){if(!e._bad){e._bad=1;console.error('figure',e.id||e.kind,e.state,err)}}
 let area=0;for(const j of jobs)area+=(j.b[2]-j.b[0])*(j.b[3]-j.b[1])*k*k+(j.s[2]-j.s[0])*(j.s[3]-j.s[1])*k*k*SS*SS;const room=SW*MH*.74;let q=area>room?k*Math.sqrt(room/area):k;
 for(let tries=0;tries<6;tries++){if(lay(q))break;q*=.88}render(q);return true}
function lay(k){const T=[];for(const j of jobs){T.push([j,0,Math.ceil((j.b[2]-j.b[0])*k)+2,Math.ceil((j.b[3]-j.b[1])*k)+2]);T.push([j,1,Math.ceil((j.s[2]-j.s[0])*k*SS)+2,Math.ceil((j.s[3]-j.s[1])*k*SS)+2])}T.sort((a,b)=>b[3]-a[3]);let x=0,y=0,h=0,pg=0;Q=[];for(const t of T){if(t[2]>SW||t[3]>SH)return false;if(x+t[2]>SW){x=0;y+=h;h=0}if(y+t[3]>SH){pg++;x=0;y=0;h=0}if((pg+1)*SH>MH)return false;Q.push([...t,x,y,pg]);x+=t[2];h=Math.max(h,t[3])}return true}
function render(k){const pages=[];for(const t of Q)(pages[t[6]]||=[]).push(t);mc.setTransform(1,0,0,1,0,0);bind();pages.forEach((L,pg)=>{gl.disable(gl.SCISSOR_TEST);gl.viewport(0,0,SW,SH);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.enable(gl.SCISSOR_TEST);let bot=0;for(const[j,s,w,h,x,y]of L){gl.scissor(x,SH-y-h,w,h);paint(j,x+1,y+1,s?k*SS:k,s);bot=Math.max(bot,y+h);let r=tileOf.get(j.e);if(!r)tileOf.set(j.e,r={});const b=s?j.s:j.b,q=s?k*SS:k;r[s?'s':'f']=[x,y+pg*SH,w,h,b[0]-1/q,b[1]-1/q,w/q,h/q]}gl.flush();bot=Math.min(SH,bot+1);mc.clearRect(0,pg*SH,SW,bot);mc.drawImage(cv,0,0,SW,bot,0,pg*SH,SW,bot)})}
export function shadow(c,e,X,Y){const t=tileOf.get(e)?.s;if(t)c.drawImage(mid,t[0],t[1],t[2],t[3],X+t[4],Y+t[5],t[6],t[7])}
export function figure(c,e,X,Y){const t=tileOf.get(e)?.f;if(!t)return false;c.drawImage(mid,t[0],t[1],t[2],t[3],X+t[4],Y+t[5],t[6],t[7]);
 if(e._tr){const L=e._tr,n=L.length;c.save();c.globalCompositeOperation='screen';for(let i=1;i<n;i++){const a=i/n,[h0,t0]=L[i-1],[h1,t1]=L[i],q=.42;c.fillStyle=`rgba(255,${e.heavy?205:238},${e.heavy?150:210},${a*a*.55})`;c.beginPath();c.moveTo(X+t0[0],Y+t0[1]);c.lineTo(X+t1[0],Y+t1[1]);c.lineTo(X+t1[0]+(h1[0]-t1[0])*q,Y+t1[1]+(h1[1]-t1[1])*q);c.lineTo(X+t0[0]+(h0[0]-t0[0])*q,Y+t0[1]+(h0[1]-t0[1])*q);c.fill()}c.restore()}
 if(e.torch&&!e.drawn&&e.tip){const x=X+e.tip[0],y=Y+e.tip[1],f=1+Math.sin((e.anim||0)*17)*.15;for(const[r,k]of[[10,'rgba(240,110,40,.40)'],[6.5,'rgba(250,170,60,.75)'],[3.4,'#fff0b0']]){c.fillStyle=k;c.beginPath();c.ellipse(x,y-r*.8*f,r*.6,r*f,0,0,7);c.fill()}}
 return true}
// A single figure outside of the scene. stamp() keeps it as small pictures for crowds, once() paints it straight away.
function single(e,k){if(!init()||gl.isContextLost())return null;bind();const keep=lod;lod=0;const j=prepare(e,0),w=Math.min(SW,Math.ceil((j.b[2]-j.b[0])*k)+2),h=Math.min(SH,Math.ceil((j.b[3]-j.b[1])*k)+2),q=Math.max(.6,k*SS),w2=Math.min(SW-w,Math.ceil((j.s[2]-j.s[0])*q)+2),h2=Math.min(SH,Math.ceil((j.s[3]-j.s[1])*q)+2);gl.viewport(0,0,SW,SH);gl.disable(gl.SCISSOR_TEST);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.enable(gl.SCISSOR_TEST);gl.scissor(0,SH-h,w,h);paint(j,1,1,k,0);if(w2>4){gl.scissor(w,SH-h2,w2,h2);paint(j,w+1,1,q,1)}lod=keep;return{f:[0,0,w,h,j.b[0]-1/k,j.b[1]-1/k,w/k,h/k],s:[w,0,w2,h2,j.s[0]-1/q,j.s[1]-1/q,w2/q,h2/q]}}
const lay2=(c,img,t,X,Y,x=t[0],y=t[1])=>c.drawImage(img,x,y,t[2],t[3],X+t[4],Y+t[5],t[6],t[7]);
export function once(c,e,X,Y,k,sh=1){let r;try{r=single(e,k)}catch(err){console.error('figure',err)}if(!r)return false;if(sh)lay2(c,cv,r.s,X,Y);lay2(c,cv,r.f,X,Y);return true}
export function stamp(e,k){const r=single(e,k);if(!r)return null;const cut=t=>{const q=document.createElement('canvas');q.width=t[2];q.height=t[3];q.getContext('2d').drawImage(cv,t[0],t[1],t[2],t[3],0,0,t[2],t[3]);return q};const f=cut(r.f),s=cut(r.s);return{shadow(c,X,Y){lay2(c,s,r.s,X,Y,0,0)},draw(c,X,Y){lay2(c,f,r.f,X,Y,0,0)}}}
