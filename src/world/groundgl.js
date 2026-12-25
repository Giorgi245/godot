// Ground made of rendered stone, grass, sand and water: a shader mixes them by the material map,
// adds the exact shadows of all buildings and dirt along the walls. One tile takes about a millisecond.
import {HX,HY,sx,sy,canvas,noise} from '../core/math.js';import {R as REG,matAt,M,SIZE} from '../data/map.js';import * as A from './assets.js';import {context} from '../actors/gl.js';import {artKey} from './artkey.js';
const PAD=4,MQ=8,SQ=14,LAY=['grass','dirt','sand','field','rock','road','street','flag','wood_','marble_','mosaic','water_'];
const OF=()=>({[M.GRASS]:0,[M.DIRT]:1,[M.SAND]:2,[M.FIELD]:3,[M.ROCK]:4,[M.ROAD]:5,[M.STREET]:6,[M.WOOD]:8,[M.MARBLE]:9,[M.MOSAIC]:10,[M.WATER]:11,[M.VOID]:255});
let P=null,U={},vao=null,tex=null,owner=null,mt=null,st=null,ok=false,shade=null,SW=0;
const VS=`#version 300 es
in vec2 a;void main(){gl_Position=vec4(a,0.,1.);}`;
const FS=`#version 300 es
precision highp float;precision highp sampler2DArray;
uniform sampler2DArray T;uniform sampler2D mat,shd;uniform vec4 V;uniform vec2 O;uniform float size,dry,cold,out0,sunk,ind;uniform vec4 bd;out vec4 o;
float h2(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}
float nz(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
float m0(ivec2 q){ivec2 s=textureSize(mat,0);if(q.x<0||q.y<0||q.x>=s.x||q.y>=s.y)return out0;return floor(texelFetch(mat,q,0).r*255.+.5);}
bool hard(float m){return m>4.5&&m<10.5;}
vec3 tx(float m,vec2 p,out float hgt){vec2 q=p/8.;if(m<.5||m>3.5&&m<4.5||m>.5&&m<1.5){q+=vec2(nz(p*.11),nz(p*.11+7.))*.0;}vec3 c=texture(T,vec3(q,m)).rgb;
 if(m<4.5){vec3 d=texture(T,vec3(mat2(.8,.6,-.6,.8)*q*.71+.37,m)).rgb;c=mix(c,d,smoothstep(.40,.62,nz(p*.33+m*5.)));}hgt=dot(c,vec3(.33));
 if(m<.5){float k=nz(p*.23+3.)*.7+nz(p*.9)*.3;c=mix(vec3(dot(c,vec3(.3,.59,.11))),c,.74);c=mix(c*vec3(1.58,1.50,1.34),c*vec3(2.02,1.74,1.54),k);c=mix(c,vec3(hgt)*vec3(2.35,1.95,1.36),dry*.75*(.6+.6*k));c=mix(c,c*vec3(.80,.92,.95),cold);hgt*=1.25;}
 return c;}
void main(){vec2 F=vec2(gl_FragCoord.x,V.w-gl_FragCoord.y),S=V.xy+F/V.z,p=vec2(S.x/${HX}.+S.y/${HY}.,S.y/${HY}.-S.x/${HX}.)*.5;
 vec2 g=(p+${PAD}.)*${MQ}.,w=vec2(nz(p*2.3),nz(p*2.3+19.))-.5,w2=vec2(nz(p*9.),nz(p*9.+11.))-.5;float a0=m0(ivec2(floor(g)));vec2 gw=g+w*2.6+w2*1.5;float a1=m0(ivec2(floor(gw)));if(ind>.5&&(a0>200.||a1>200.||hard(a0)))g+=w2*.2;else if(!(hard(a0)&&hard(a1)))g=gw;else g+=w2*.3;
 vec2 b=floor(g-.5),f=g-.5-b;f=smoothstep(.1,.9,f);float W[4];W[0]=(1.-f.x)*(1.-f.y);W[1]=f.x*(1.-f.y);W[2]=(1.-f.x)*f.y;W[3]=f.x*f.y;
 vec3 c=vec3(0.);float s=0.,vd=0.,wat=0.;for(int i=0;i<4;i++){float m=m0(ivec2(b)+ivec2(i&1,i>>1));if(m>200.){vd+=W[i];continue;}float h;vec3 t=tx(m,p,h);if(m>10.5)wat+=W[i];float k=W[i]*(.12+pow(h,2.)*2.2)+1e-5;k=mix(k,W[i],step(.98,W[i]));c+=t*k;s+=k;}
 if(s<=0.){o=vec4(.075,.05,.042,1.);return;}c/=s;
 // shore: shallow water and wet edge
 float n=0.,l=0.;for(int i=0;i<12;i++){float an=float(i)*.5236;vec2 d=vec2(cos(an),sin(an))*(i%2==0?5.5:10.);if(m0(ivec2(floor(g+d)))>10.5&&m0(ivec2(floor(g+d)))<12.)n++;}n/=12.;
 if(wat>.5){float sh=1.-n;c=mix(c,vec3(.44,.50,.40),smoothstep(.05,.75,sh)*.62);c+=vec3(.5,.52,.48)*smoothstep(.30,.42,sh)*smoothstep(.62,.46,sh)*smoothstep(.45,.75,nz(p*5.+w*2.))*.55;}else if(n>0.)c*=1.-.32*n*(1.-ind);
 float big=nz(p*.17+5.)*.6+nz(p*.6+9.)*.4;c*=.86+.26*big;if(!(wat>.5)){vec4 q=texture(shd,(p+${PAD}.)/(size+${PAD*2}.));float ao=1.-q.g;c*=mix(vec3(1.),vec3(.70,.62,.52),smoothstep(.05,1.,ao)*.95);c=mix(c,c*vec3(.50,.52,.66),(1.-q.r)*(1.-ind*.5));}else{float q=texture(shd,(p+${PAD}.)/(size+${PAD*2}.)).r;c*=mix(1.,.72,1.-q);}
 if(ind>.5){float k=min(1.,.66+min(p.x-bd.x,p.y-bd.y)*.30);c*=k;}else if(sunk<.5){float e=min(min(p.x,p.y),min(size-p.x,size-p.y));c*=clamp(.42+.58*(e+2.)/3.5,.42,1.);}
 c=mix(c,vec3(.075,.05,.042),vd);o=vec4(c*1.04,1.);}`;
async function init(){const X=context();if(!X)return false;const gl=X.gl;if(owner===gl)return true;const sh=(t,s)=>{const q=gl.createShader(t);gl.shaderSource(q,s);gl.compileShader(q);if(!gl.getShaderParameter(q,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(q));return q};
 const I=[];for(const l of LAY){const m=await A.raw('base','g_'+l);I.push(m)}if(!I[7])return false;if(X.gl!==context()?.gl)return false;
 P=gl.createProgram();gl.attachShader(P,sh(gl.VERTEX_SHADER,VS));gl.attachShader(P,sh(gl.FRAGMENT_SHADER,FS));gl.linkProgram(P);if(!gl.getProgramParameter(P,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(P));for(const k of['T','mat','shd','V','size','dry','cold','out0','sunk','ind','bd'])U[k]=gl.getUniformLocation(P,k);
 vao=gl.createVertexArray();gl.bindVertexArray(vao);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);const l=gl.getAttribLocation(P,'a');gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,2,gl.FLOAT,false,0,0);
 const N=I[7].width,FB=['#6f7238','#a98a62','#cdb283','#75573a','#8d8575','#7d7a72','#a39476','#c2b18e','#7a5a3a','#c4b594','#b5a384','#285a5c'];tex=gl.createTexture();gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D_ARRAY,tex);gl.texStorage3D(gl.TEXTURE_2D_ARRAY,Math.floor(Math.log2(N))+1,gl.RGBA8,N,N,LAY.length);const cv=canvas(N,N),c=cv.getContext('2d',{willReadFrequently:true});I.forEach((m,i)=>{if(m)c.drawImage(m,0,0,N,N);else{c.fillStyle=FB[i];c.fillRect(0,0,N,N)}gl.texSubImage3D(gl.TEXTURE_2D_ARRAY,0,0,0,i,N,N,1,gl.RGBA,gl.UNSIGNED_BYTE,c.getImageData(0,0,N,N))});gl.generateMipmap(gl.TEXTURE_2D_ARRAY);for(const[a,b]of[[gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.REPEAT],[gl.TEXTURE_WRAP_T,gl.REPEAT]])gl.texParameteri(gl.TEXTURE_2D_ARRAY,a,b);const an=gl.getExtension('EXT_texture_filter_anisotropic');if(an)gl.texParameterf(gl.TEXTURE_2D_ARRAY,an.TEXTURE_MAX_ANISOTROPY_EXT,4);cv.width=0;owner=gl;mt=st=null;return true}
const plain=(gl,f,t,u)=>{const q=gl.createTexture();gl.activeTexture(gl.TEXTURE0+u);gl.bindTexture(gl.TEXTURE_2D,q);for(const[a,b]of[[gl.TEXTURE_MIN_FILTER,f],[gl.TEXTURE_MAG_FILTER,f],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,a,b);return q};
let keep=null;// what the current region uploaded, so that a lost context can be filled again
// Builds the material and shadow maps of the current region.
export async function region(statics){ok=false;shade=null;keep=null;try{if(!await init())return false;const n=(SIZE+PAD*2)*MQ,D=new Uint8Array(n*n),of=OF(),out=REG.indoor?255:REG.deck?11:0;let t=performance.now();for(let j=0;j<n;j++){for(let i=0;i<n;i++){const x=(i+.5)/MQ-PAD,y=(j+.5)/MQ-PAD;D[j*n+i]=x<0||y<0||x>SIZE||y>SIZE?(REG.indoor?255:REG.deck||REG.sea&&y>SIZE?11:0):(of[matAt(x,y)]??7)}if(performance.now()-t>45){await new Promise(r=>setTimeout(r));t=performance.now()}}
 const keys=new Set();for(const s of statics)keys.add(s.tree?'tree_'+s.tree.k+s.tree.v:artKey(s));await A.shadows(keys);const m=Math.round((SIZE+PAD*2)*SQ),cv=canvas(m,m),c=cv.getContext('2d',{willReadFrequently:true});c.fillStyle='#fff';c.fillRect(0,0,m,m);
 const flat=['gate','colon','iwall','ship','boat','nets','straw','pool','mast','rail','bars'];
 // green: dirt along the walls
 c.save();c.globalCompositeOperation='multiply';c.setTransform(SQ,0,0,SQ,PAD*SQ,PAD*SQ);if(!REG.deck)for(const s of statics){if(s.tree||flat.includes(s.k)||s.over||s.h<.35)continue;for(let k=0;k<5;k++){const e=.10+k*.11*Math.min(1.4,.5+s.h*.3);c.fillStyle='rgb(255,216,255)';c.fillRect(s.x0-e,s.y0-e,s.x1-s.x0+2*e,s.y1-s.y0+2*e)}}
 for(const s of statics)if(s.tree){const r=s.tree.k==='bush'?.5:.8;c.fillStyle='rgb(255,205,255)';for(let k=0;k<4;k++){c.beginPath();c.arc((s.x0+s.x1)/2,(s.y0+s.y1)/2,r*(.35+k*.25),0,7);c.fill()}}
 c.restore();
 // red: shadows. They are gathered apart so that two shadows never add up.
 const c2=canvas(m,m),d=c2.getContext('2d');d.imageSmoothingQuality='high';for(const s of statics){if(s.gone)continue;const k=s.tree?'tree_'+s.tree.k+s.tree.v:artKey(s),q=A.shadowPic(k);if(!q)continue;const[bx,by,w,h]=q.b;let x=s.x0,y=s.y0,zx=1,zy=1,z=1;if(s.tree){x=s.tree.x;y=s.tree.y}else if(s.k==='rock'){const r=s.h>1.6;zx=(s.x1-s.x0)/(r?1.5:1.7);zy=(s.y1-s.y0)/(r?1.5:1.6);z=s.h/(r?2.1:1.1)}d.drawImage(q.m,(x+PAD+bx*zx)*SQ,(y+PAD+by*zy)*SQ,w/16*SQ*zx,h/16*SQ*zy)}
 d.globalCompositeOperation='source-in';d.fillStyle='rgb(0,255,255)';d.fillRect(0,0,m,m);c.globalCompositeOperation='multiply';c.drawImage(c2,0,0);const im=c.getImageData(0,0,m,m);cv.width=c2.width=0;SW=m;shade=new Uint8Array(m*m);for(let i=0;i<shade.length;i++)shade[i]=255-im.data[i*4];keep={D,n,im,m,out};up();ok=true}catch(e){console.warn('ground:',e.message);ok=false}return ok}
function up(){const{gl}=context(),{D,n,im,m}=keep;if(mt){gl.deleteTexture(mt);gl.deleteTexture(st)}mt=plain(gl,gl.NEAREST,0,1);gl.pixelStorei(gl.UNPACK_ALIGNMENT,1);gl.texImage2D(gl.TEXTURE_2D,0,gl.R8,n,n,0,gl.RED,gl.UNSIGNED_BYTE,D);st=plain(gl,gl.LINEAR,0,2);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,m,m,0,gl.RGBA,gl.UNSIGNED_BYTE,im)}
export const ready=()=>ok&&owner&&owner===context()?.gl&&!owner.isContextLost();
let again=false;export function revive(){if(again||!keep)return;again=true;init().then(r=>{if(r){up();ok=true}again=false}).catch(()=>{again=false})}
// How much of the sun is hidden at a place, 0..1. People standing in the shade are painted darker.
export const shadeAt=(x,y)=>{if(!shade)return 0;const i=(x+PAD)*SQ|0,j=(y+PAD)*SQ|0;return i<0||j<0||i>=SW||j>=SW?0:shade[j*SW+i]/255};
// Paints w by h pixels of ground into a 2D canvas at (dx,dy). X,Y is the corner in flat units, k pixels per unit.
export function paint(c,X,Y,k,w,h,dx=0,dy=0){const{gl,cv}=context();if(w>cv.width||h>cv.height)return false;gl.useProgram(P);gl.bindVertexArray(vao);gl.disable(gl.DEPTH_TEST);gl.disable(gl.SCISSOR_TEST);gl.viewport(0,0,w,h);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D_ARRAY,tex);gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,mt);gl.activeTexture(gl.TEXTURE2);gl.bindTexture(gl.TEXTURE_2D,st);gl.uniform1i(U.T,0);gl.uniform1i(U.mat,1);gl.uniform1i(U.shd,2);gl.uniform4f(U.V,X,Y,k,h);gl.uniform1f(U.size,SIZE);gl.uniform1f(U.dry,REG.dry||0);gl.uniform1f(U.cold,REG.cold?1:0);gl.uniform1f(U.out0,keep.out);gl.uniform1f(U.sunk,REG.deck?1:0);gl.uniform1f(U.ind,REG.indoor?1:0);const b=REG.bounds||[0,0,0,0];gl.uniform4f(U.bd,b[0],b[1],b[2],b[3]);gl.drawArrays(gl.TRIANGLES,0,3);gl.flush();c.drawImage(cv,0,cv.height-h,w,h,dx,dy,w,h);return true}
