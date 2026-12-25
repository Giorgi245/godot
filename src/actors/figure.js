import {HX,HY,ZS,lerp,smooth,clamp,canvas,mix} from '../core/math.js';
import {ITEMS} from '../data/items.js';
// Characters are an animated 3D skeleton (forward, right, up) projected to the screen,
// so any facing angle and any weapon works without pre-drawn frames.
const v=(a,b,t)=>[lerp(a[0],b[0],t),lerp(a[1],b[1],t),lerp(a[2],b[2],t)];
const norm=a=>{const l=Math.hypot(...a)||1;return[a[0]/l,a[1]/l,a[2]/l]};
const S=Math.sin,Co=Math.cos;
const ATK={ // hand and weapon direction: wind-up, contact, follow-through
 right:[[[-.08,.40,1.12],[-.45,.75,.5]],[[.42,.16,1.0],[.93,.3,.02]],[[.26,-.24,.84],[.25,-.95,-.15]]],
 left:[[[.16,-.26,1.14],[-.5,-.75,.45]],[[.44,.04,1.0],[.93,-.3,.05]],[[.10,.44,.86],[-.1,.98,-.1]]],
 over:[[[-.04,.20,1.42],[-.72,.05,.68]],[[.42,.10,1.06],[.86,0,.45]],[[.34,.03,.62],[.72,-.05,-.69]]],
 thrust:[[[-.22,.24,.9],[1,-.05,.05]],[[.5,.08,1.02],[1,0,.02]],[[.3,.14,.96],[1,0,0]]]};
export function pose(e){
 const t=e.anim||0,st=e.state,w=ITEMS[e.weapon]||ITEMS.fists,sp=e.speed||0,armed=e.drawn;
 const p={hip:.70,lean:.02,tw:0,side:0,hr:[.05,.195,.655],hl:[.05,-.195,.655],fr:[.02,.085,0],fl:[-.02,-.085,0],wd:[.35,.12,-.93],fall:0,head:0};
 const br=S((e.seed||0)*9+t*1.8)*.006;p.hip+=br;
 if(armed){p.hip=.665+br;p.lean=.07;p.fr=[-.13,.12,0];p.fl=[.16,-.09,0];p.tw=.25;p.hr=[.17,.24,.86];p.wd=norm([.55,-.12,.82]);p.hl=e.shield?[.24,-.14,.95]:[.2,-.16,.98];if(w.model==='spear'){p.hr=[.02,.25,.92];p.wd=norm([1,-.1,.1])}}
 if(sp>.15){const run=clamp((sp-1.7)/1.6,0,1),f=e.phase||0,A=lerp(.2,.36,run)*clamp(sp/1.1,.5,1),L=lerp(.07,.2,run);p.hip=.685-run*.03+Math.abs(Co(f))*.022;p.lean=lerp(.03,.17,run);
  p.fr=[S(f)*A,.07,Math.max(0,Co(f))*L];p.fl=[-S(f)*A,-.07,Math.max(0,-Co(f))*L];
  if(!armed){const a=lerp(.17,.27,run),u=lerp(.72,.93,run);p.hr=[-S(f)*a+.03+run*.06,.21,u+Math.abs(S(f))*.04];p.hl=[S(f)*a+.03+run*.06,-.21,u+Math.abs(S(f))*.04];p.tw=S(f)*.12}else{p.hr=[p.hr[0]-S(f)*.03,p.hr[1],p.hr[2]+S(f*2)*.015]}}
 switch(st){
 case'attack':{const k=ATK[e.dir]||ATK.right,q=clamp(e.st,0,1),h=e.heavy?1.12:1;let a,b,s;if(q<.42){s=smooth(q/.42);a=[p.hr,p.wd];b=k[0]}else if(q<.58){s=(q-.42)/.16;a=k[0];b=k[1]}else if(q<.74){s=(q-.58)/.16;a=k[1];b=k[2]}else{s=smooth((q-.74)/.26);a=k[2];b=[p.hr,p.wd]}
   p.hr=v(a[0],b[0],s);p.wd=norm(v(a[1],b[1],s));const g=q<.42?-smooth(q/.42):q<.62?lerp(-1,1,(q-.42)/.2):lerp(1,0,smooth((q-.62)/.38));p.lean+=g*.12*h;p.tw+=(e.dir==='left'?-1:1)*-g*.55*h;p.fl=[.12+.1*g*h,-.1,0];p.fr=[-.15+.02*g,.12,0];p.hip-=Math.abs(g)*.025*h;if(w===ITEMS.fists&&e.dir==='left')p.hl=[p.hr[0],-.05,1.05];break}
 case'block':p.lean=.1;p.hip=.63;p.tw=.05;if(e.shield){p.hl=[.33,-.06,1.0];p.hr=[-.02,.27,.92];p.wd=norm([.8,-.1,.45])}else{p.hr=[.33,.16,1.06];p.wd=norm([.25,-.9,.35]);p.hl=[.28,-.13,.95]}break;
 case'dodge':{const q=S(clamp(e.st,0,1)*Math.PI);p.hip=.7-.17*q;p.lean=.24*q;p.side=.05*q;p.fr=[-.24*q,.14,0];p.fl=[.24*q,-.14,.05*q];break}
 case'hit':{const q=S(clamp(e.st,0,1)*Math.PI);p.lean-=.24*q;p.tw+=.3*q;p.head=-.05*q;p.hip-=.03*q;p.hl=[.15,-.3*q-.1,1.0];break}
 case'stagger':{const q=S(clamp(e.st,0,1)*Math.PI);p.lean-=.3*q;p.hip-=.09*q;p.hr=[-.05,.42,.95];p.hl=[-.02,-.42,1.02];p.wd=norm([.1,.8,.5]);break}
 case'dead':p.fall=smooth(clamp(e.st,0,1));p.hr=[-.05,.32,.95];p.hl=[.1,-.34,.9];p.wd=norm([.2,.9,.1]);p.fr=[.05,.13,0];p.fl=[.12,-.12,.04];break;
 case'yield':p.hip=.42;p.lean=.13;p.fr=[-.3,.09,.02];p.fl=[.18,-.09,0];p.hr=[.13,.2,.45];p.wd=norm([.9,.3,0]);p.hl=[.12,-.18,1.3];break;
 case'hammer':{const q=(t*1.15+(e.seed||0))%1,s=q<.55?smooth(q/.55):1-Math.pow((q-.55)/.45,.35);p.lean=.14-s*.07;p.fr=[-.1,.12,0];p.fl=[.13,-.1,0];p.hr=v([.36,.1,.66],[.1,.2,1.3],s);p.wd=norm(v([1,0,-.1],[-.3,0,1],s));p.hl=[.36,-.1,.66];break}
 case'hoe':{const q=(t*.55+(e.seed||0))%1,s=q<.6?smooth(q/.6):1-smooth((q-.6)/.25);p.lean=.32-s*.22;p.fr=[-.14,.12,0];p.fl=[.16,-.1,0];p.hr=v([.36,.07,.62],[.14,.1,1.24],s);p.hl=v([.24,-.04,.78],[.0,-.1,1.1],s);p.wd=norm(v([.75,0,-.65],[.45,0,.9],s));break}
 case'talk':{p.hr=[.2+S(t*2.3)*.05,.18+S(t*1.7)*.07,.92+S(t*3.1)*.06];p.head=S(t*2)*.012;p.lean=.03;break}
 case'sell':p.hr=[.26,.18,.8+S(t*1.4)*.03];p.hl=[.24,-.17,.8];break;
 case'sit':p.hip=.42;p.fr=[.36,.1,0];p.fl=[.33,-.09,0];p.hr=[.3,.12,.66+Math.max(0,S(t*.7))*.42];p.hl=[.26,-.12,.62];p.lean=.09;break;
 case'cheer':p.hr=[.1,.24,1.42+S(t*7)*.05];p.hl=[.1,-.24,1.36+S(t*7+1)*.05];p.wd=norm([.1,.2,1]);break;
 case'guard':p.hr=[.13,.24,.98];p.wd=[0,.02,1];break;
 case'pray':p.hr=[.24,.13,1.1];p.hl=[.24,-.13,1.1];p.lean=-.01;break;
 case'use':p.hr=[.24,.07,1.05];p.hl=[.22,-.07,1.0];break;
 }
 return p}
function ik(a,b,l1,l2,bend){const d=[b[0]-a[0],b[1]-a[1],b[2]-a[2]];let L=Math.hypot(...d);const m=l1+l2-.004;if(L>m){const k=m/L;b=[a[0]+d[0]*k,a[1]+d[1]*k,a[2]+d[2]*k];d[0]*=k;d[1]*=k;d[2]*=k;L=m}if(L<.02)L=.02;
 const x=(l1*l1-l2*l2+L*L)/(2*L),h=Math.sqrt(Math.max(0,l1*l1-x*x)),u=[d[0]/L,d[1]/L,d[2]/L],k=bend[0]*u[0]+bend[1]*u[1]+bend[2]*u[2],n=norm([bend[0]-u[0]*k,bend[1]-u[1]*k,bend[2]-u[2]*k]);
 return[[a[0]+u[0]*x+n[0]*h,a[1]+u[1]*x+n[1]*h,a[2]+u[2]*x+n[2]*h],b]}
let mailP=null;const mail=c=>{if(!mailP){const m=canvas(6,6),q=m.getContext('2d');q.fillStyle='#73757b';q.fillRect(0,0,6,6);q.lineWidth=.9;for(const[x,y]of[[1.5,1.5],[4.5,1.5],[0,4.5],[3,4.5],[6,4.5]]){q.strokeStyle='#33343a';q.beginPath();q.arc(x,y+.5,1.4,0,7);q.stroke();q.strokeStyle='#b9bcc4';q.beginPath();q.arc(x,y,1.4,3.4,5.8);q.stroke()}mailP=c.createPattern(m,'repeat')}return mailP};
const cc={};const sh=(col,k)=>cc[col+k]||(cc[col+k]=mix(col,k));
function cap(c,p,q,r1,r2){const a=Math.atan2(q[1]-p[1],q[0]-p[0]);c.beginPath();c.arc(p[0],p[1],r1,a+1.571,a-1.571);c.arc(q[0],q[1],r2,a-1.571,a+1.571);c.closePath();c.fill()}
function limb(c,p,q,r1,r2,col){c.fillStyle=sh(col,-.42);cap(c,p,q,r1,r2);c.fillStyle=col;cap(c,[p[0]-r1*.2,p[1]-r1*.08],[q[0]-r2*.2,q[1]-r2*.08],r1*.74,r2*.74);c.fillStyle=sh(col,.2);cap(c,[p[0]-r1*.42,p[1]-r1*.1],[q[0]-r2*.42,q[1]-r2*.1],r1*.26,r2*.26)}
export function weapon(c,W,h,tip,back,id){const m=W.model,dx=tip[0]-h[0],dy=tip[1]-h[1],l=Math.hypot(dx,dy)||1,nx=-dy/l,ny=dx/l;c.lineCap='round';
 if(m==='spear'){c.strokeStyle='#4b3320';c.lineWidth=2.6;c.beginPath();c.moveTo(back[0],back[1]);c.lineTo(tip[0],tip[1]);c.stroke();c.strokeStyle='#93704a';c.lineWidth=1;c.stroke();const e=[tip[0]+dx/l*Math.min(15,l*.35),tip[1]+dy/l*Math.min(15,l*.35)];c.fillStyle='#5e636b';c.beginPath();c.moveTo(tip[0]-dx/l*2,tip[1]-dy/l*2);c.quadraticCurveTo(tip[0]+nx*4.5,tip[1]+ny*4.5,e[0],e[1]);c.quadraticCurveTo(tip[0]-nx*4.5,tip[1]-ny*4.5,tip[0]-dx/l*2,tip[1]-dy/l*2);c.fill();c.strokeStyle='#d5dae0';c.lineWidth=.9;c.beginPath();c.moveTo(tip[0],tip[1]);c.lineTo(e[0],e[1]);c.stroke();return}
 if(m==='axe'||m==='club'||m==='hammer'||m==='hoe'){c.strokeStyle=m==='club'?'#4d3420':'#573c25';c.lineWidth=m==='club'?5.4:2.8;c.beginPath();c.moveTo(back[0],back[1]);c.lineTo(tip[0],tip[1]);c.stroke();c.strokeStyle='rgba(205,165,110,.55)';c.lineWidth=1;c.stroke();if(m==='club')return;
  const s=m==='axe'?10:6;c.fillStyle='#4e535b';c.beginPath();c.moveTo(tip[0]-dx/l*6-nx*2,tip[1]-dy/l*6-ny*2);c.lineTo(tip[0]-dx/l*8+nx*s,tip[1]-dy/l*8+ny*s);c.quadraticCurveTo(tip[0]+nx*(s+2),tip[1]+ny*(s+2),tip[0]+dx/l*4+nx*s,tip[1]+dy/l*4+ny*s);c.lineTo(tip[0]-nx*2,tip[1]-ny*2);c.closePath();c.fill();c.strokeStyle='#cfd5dc';c.lineWidth=1.2;c.beginPath();c.moveTo(tip[0]-dx/l*8+nx*s,tip[1]-dy/l*8+ny*s);c.lineTo(tip[0]+dx/l*4+nx*s,tip[1]+dy/l*4+ny*s);c.stroke();return}
 const w=2.7,g=[h[0]+dx/l*4,h[1]+dy/l*4];c.strokeStyle='#c69b52';c.lineWidth=3.4;c.beginPath();c.moveTo(h[0]-dx/l*5,h[1]-dy/l*5);c.lineTo(g[0],g[1]);c.stroke();c.fillStyle='#8a6a3a';c.beginPath();c.arc(h[0]-dx/l*6,h[1]-dy/l*6,2.6,0,7);c.fill();c.beginPath();c.lineWidth=2.6;c.strokeStyle='#7d5c33';c.moveTo(g[0]+nx*4,g[1]+ny*4);c.lineTo(g[0]-nx*4,g[1]-ny*4);c.stroke();
 const bend=m==='sica'?l*.28:0,mx=(g[0]+tip[0])/2+nx*bend,my=(g[1]+tip[1])/2+ny*bend;for(const[s,k]of[[1,'#dfe4ea'],[-1,'#838a94']]){c.fillStyle=k;c.beginPath();c.moveTo(g[0]+nx*w*s,g[1]+ny*w*s);c.quadraticCurveTo(mx+nx*w*s*1.5,my+ny*w*s*1.5,tip[0],tip[1]);c.quadraticCurveTo(mx,my,g[0],g[1]);c.fill()}}
const TOOL={hammer:{model:'hammer',len:.32},hoe:{model:'hoe',len:.72},guard:{model:'spear',len:.62}};
export function drawFigure(c,e,px,py){
 const L=e.look,p=pose(e),ca=Co(e.a),sa=S(e.a),fall=p.fall*1.5,cf=Co(fall),sf=S(fall),k=L.size||1;
 const W3=a=>{let[f,r,u]=a;if(p.fall){const z=u;u=z*cf+.07*p.fall;f=f*cf-z*sf}return[(f*ca-r*sa)*k,(f*sa+r*ca)*k,u*k]};
 const P=a=>{const[x,y,u]=W3(a);return[px+(x-y)*HX,py+(x+y)*HY-u*ZS,x+y+u*.12]};
 const tilt=(f,r,u)=>{const q=u-p.hip,a=p.tw*clamp(q/.35,0,1),R=r*Co(a)+f*S(a),F=f*Co(a)-r*S(a);return[F+q*p.lean*1.6,R+p.side,u-Math.abs(q*p.lean)*.12]};
 const H=p.hip,b=L.bulk||1;
 const sR=tilt(0,.142*b,H+.412),sL=tilt(0,-.142*b,H+.412),hR=[0,.07,H-.01],hL=[0,-.07,H-.01];
 const[eR,HR]=ik(sR,p.hr,.25,.235,[-.7,.16,-.45]),[eL,HL]=ik(sL,p.hl,.25,.235,[-.7,-.16,-.45]);
 const aR=[p.fr[0],p.fr[1],p.fr[2]+.06],aL=[p.fl[0],p.fl[1],p.fl[2]+.06],[kR,AR]=ik(hR,aR,.324,.324,[1,.05,.1]),[kL,AL]=ik(hL,aL,.324,.324,[1,-.05,.1]);
 const w=(e.drawn&&e.weapon&&ITEMS[e.weapon].model?ITEMS[e.weapon]:null)||TOOL[e.state]||(e.torch?{model:'club',len:.4}:null);
 // projected ground shadow
 const gs=a=>{const[x,y,u]=W3(a),X=x+.52*u,Y=y-.16*u;return[px+(X-Y)*HX,py+(X+Y)*HY]};
 c.strokeStyle='rgba(24,18,34,.26)';c.lineCap='round';c.lineJoin='round';const line=(...q)=>{q.forEach((a,i)=>{const g=gs(a);c[i?'lineTo':'moveTo'](g[0],g[1])})};
 c.lineWidth=7.5;c.beginPath();line(AR,kR,[0,0,H],kL,AL);line([0,0,H],tilt(0,0,H+.42),tilt(.02,0,H+.55));c.stroke();
 const sk=L.skin,parts=[],add=(d,f)=>parts.push([d,f]),u=ZS*k/58.8;
 const PR=P(HR),PL=P(HL),long=L.long||L.toga;
 const leg=(h,q,a,s)=>{const A=P(h),B=P(q),D=P(a),t=P([a[0]+.13,a[1]+s*.02,Math.max(.018,a[2]-.045)]),h2=P([a[0]-.035,a[1],Math.max(.018,a[2]-.05)]);add(p.state==='x'||e.state==='sit'||e.state==='yield'||p.fall?(A[2]+D[2])/2:-900+(A[2]+D[2])/2,()=>{limb(c,h2,t,2.8*u,2.1*u,L.shoe||'#5a3d26');limb(c,B,D,3.9*u,2.3*u,sk);if(!long)limb(c,A,B,5.4*u,3.8*u,sk);if(L.boots){c.strokeStyle='#4a301d';c.lineWidth=1;for(let i=1;i<4;i++){const f=.45+i*.15,X=lerp(B[0],D[0],f),Y=lerp(B[1],D[1],f);c.beginPath();c.moveTo(X-3.2,Y-.8);c.lineTo(X+3.2,Y+.9);c.stroke()}}if(L.greave){limb(c,B,D,4.8*u,3.3*u,'#a9864c')}})};
 leg(hR,kR,AR,1);leg(hL,kL,AL,-1);
 // torso rings -> smooth silhouette
 const ring=(f,r,z,rx,ry,til)=>{let a=null,d=null;const pts=[];for(let i=0;i<12;i++){const o=i*Math.PI/6,q=til?tilt(f+S(o)*ry,r+Co(o)*rx,z):[f+S(o)*ry,r+Co(o)*rx,z],s=P(q);pts.push(s);if(!a||s[0]<a[0])a=s;if(!d||s[0]>d[0])d=s}const fr=pts.reduce((m,s)=>s[1]>m[1]?s:m);return{l:a,r:d,f:fr}};
 const hemU=L.toga?.15:long?.09:(L.hem||.40),fm=(p.fr[0]+p.fl[0])/2,fd=Math.abs(p.fr[0]-p.fl[0]),hz=Math.min(H-.12,p.state==='sit'?H:H-(.70-hemU));
 const r1=ring(0,0,H+.435,.135*b,.07,1),r2=ring(.01,0,H+.33,.168*b,.105*b,1),r3=ring(0,0,H+.10,.122*(L.belly||b),.088*(L.belly||b),1),r4=ring(0,0,H-.06,.142*b,.1*b,0),r5=ring(fm*.55+(e.state==='sit'||e.state==='yield'?.14:0),0,hz,(long?.17:.158)*b,.105*b+fd*.30,0);
 const minX=Math.min(r2.l[0],r5.l[0]),maxX=Math.max(r2.r[0],r5.r[0]);
 const grad=(col)=>{const g=c.createLinearGradient(minX,0,maxX,0);g.addColorStop(0,sh(col,.16));g.addColorStop(.38,col);g.addColorStop(1,sh(col,-.5));return g};
 const hull=(...R)=>{c.beginPath();c.moveTo(R[0].l[0],R[0].l[1]);for(let i=1;i<R.length;i++){const a=R[i-1].l,q=R[i].l;c.quadraticCurveTo(a[0],(a[1]+q[1])/2,q[0],q[1])}const z=R[R.length-1];c.quadraticCurveTo(z.l[0]+1,z.f[1]+1,z.f[0],z.f[1]);c.quadraticCurveTo(z.r[0]-1,z.f[1]+1,z.r[0],z.r[1]);for(let i=R.length-2;i>=0;i--){const a=R[i+1].r,q=R[i].r;c.quadraticCurveTo(a[0],(a[1]+q[1])/2,q[0],q[1])}c.quadraticCurveTo((R[0].l[0]+R[0].r[0])/2,Math.min(R[0].l[1],R[0].r[1])-2.5,R[0].l[0],R[0].l[1]);c.closePath()};
 const td=P([0,0,H+.1])[2],back=(ca+sa)<0;
 add(td,()=>{const bare=L.bare;const TC=L.toga||L.tunic;c.fillStyle=grad(TC);hull(bare?r3:r1,...(bare?[]:[r2,r3]),r4,r5);c.fill();
  c.save();c.clip();c.lineWidth=1.1*u;const n=long?6:5;for(let i=0;i<n;i++){const t=(i+.6)/n,X=lerp(r3.l[0],r3.r[0],t),X2=lerp(r5.l[0],r5.r[0],t)+S((e.phase||0)+i)*1.2;c.strokeStyle=i%2?sh(TC,-.36):sh(TC,-.22);c.beginPath();c.moveTo(X,r3.f[1]);c.quadraticCurveTo(X+(i-n/2)*.8,(r3.f[1]+r5.f[1])/2,X2,r5.f[1]+2);c.stroke()}
  if(L.trim&&!L.toga){c.strokeStyle=L.trim;c.lineWidth=2.6*u;c.beginPath();c.moveTo(r5.l[0],r5.l[1]);c.quadraticCurveTo(r5.f[0]-6,r5.f[1]+1,r5.f[0],r5.f[1]-1);c.quadraticCurveTo(r5.f[0]+6,r5.f[1]+1,r5.r[0],r5.r[1]);c.stroke()}
  if(L.clavi&&!bare&&!L.toga){c.strokeStyle=L.clavi;c.lineWidth=1.5*u;for(const s of[.3,.7]){c.beginPath();c.moveTo(lerp(r1.l[0],r1.r[0],s),r1.f[1]-3);c.lineTo(lerp(r5.l[0],r5.r[0],s),r5.f[1]);c.stroke()}}c.restore();
  if(bare){c.fillStyle=grad(sk);hull(r1,r2,r3);c.fill();if(!back){const m=P(tilt(.1,0,H+.28)),n1=P(tilt(.1,0,H+.12));c.strokeStyle=sh(sk,-.32);c.lineWidth=1;c.beginPath();c.moveTo(m[0],m[1]-3);c.lineTo(n1[0],n1[1]);c.moveTo(r2.l[0]+3,m[1]+1);c.quadraticCurveTo(m[0]-4,m[1]+5,m[0],m[1]+1);c.quadraticCurveTo(m[0]+5,m[1]+5,r2.r[0]-3,m[1]+2);c.stroke()}if(L.strap){c.strokeStyle='#5b3b25';c.lineWidth=2.4*u;c.beginPath();c.moveTo(r1.l[0]+2,r1.l[1]);c.lineTo(r3.r[0]-1,r3.r[1]);c.stroke()}}
  const ar=e.armor&&ITEMS[e.armor]?.look;if(ar){const g=ar==='mail'?mail(c):null;hull(r1,r2,r3,ar==='mail'?ring(0,0,H-.13,.15*b,.112*b,0):r4);c.fillStyle=ar==='leather'?grad('#7a4c2d'):ar==='plate'?grad('#6d4a30'):g;c.fill();if(ar==='mail'){const q=c.createLinearGradient(minX,0,maxX,0);q.addColorStop(0,'rgba(255,255,255,.2)');q.addColorStop(.4,'rgba(255,255,255,0)');q.addColorStop(1,'rgba(12,10,24,.62)');c.fillStyle=q;c.fill()}
   else{const m=P(tilt((back?-1:1)*.1,0,H+.3));c.strokeStyle='rgba(35,16,8,.5)';c.lineWidth=1;c.beginPath();c.moveTo(m[0],r1.f[1]-2);c.lineTo(P(tilt((back?-1:1)*.09,0,H+.1))[0],r3.f[1]);c.stroke();if(ar==='plate'){c.fillStyle='#c79c52';c.beginPath();c.ellipse(m[0]-1,m[1]+1,7*u,6.6*u,0,0,7);c.fill();c.strokeStyle='#6f4f22';c.stroke();c.fillStyle='#ecd193';c.beginPath();c.ellipse(m[0]-3,m[1]-1,2*u,1.8*u,0,0,7);c.fill()}
    for(let i=0;i<6;i++){const X=lerp(r4.l[0]+2,r4.r[0]-2,i/5),Y=lerp(r4.l[1],r4.r[1],i/5)+S(i/5*3.14)*(r4.f[1]-r4.l[1]);c.strokeStyle=i%2?'#6b4128':'#885636';c.lineWidth=4.2*u;c.beginPath();c.moveTo(X,Y-1);c.lineTo(X+(i-2.5)*.7,Y+9*u);c.stroke()}}}
  const bl=0;if(!L.toga){c.strokeStyle=L.belt||'#4b2f1c';c.lineWidth=3*u;c.beginPath();c.moveTo(r3.l[0]-.3,(r3.l[1]+r4.l[1])/2);c.quadraticCurveTo(r3.f[0],(r3.f[1]+r4.f[1])/2+2,r3.r[0]+.3,(r3.r[1]+r4.r[1])/2);c.stroke();if(!back){c.fillStyle='#c79c52';c.fillRect(P(tilt(.09,0,H+.03))[0]-1.6,(r3.f[1]+r4.f[1])/2-1.4,3.2,3)}}
  if(L.toga){const f=back?1:-1,A=P(tilt(-.02*f,-.13,H+.44)),B=P(tilt(-.11*f,.15,H+.06)),N0=P(tilt(0,.02,H+.44)),RS=P(tilt(0,.16,H+.4));c.save();hull(r1,r2,r3,r4,r5);c.clip();
   if(!back){c.fillStyle=grad(L.tunic);c.beginPath();c.moveTo(N0[0],N0[1]-4);c.lineTo(RS[0]+(RS[0]>N0[0]?9:-9),RS[1]-4);c.lineTo(B[0]+(RS[0]>N0[0]?9:-9),B[1]-5);c.lineTo(B[0],B[1]-3);c.quadraticCurveTo(lerp(N0[0],B[0],.35),lerp(N0[1],B[1],.62),N0[0],N0[1]-4);c.fill();
    if(L.stripe){c.strokeStyle=L.stripe;c.lineWidth=2.6;c.beginPath();c.moveTo(N0[0],N0[1]-3);c.quadraticCurveTo(lerp(N0[0],B[0],.35),lerp(N0[1],B[1],.62)+1,B[0],B[1]-2);c.stroke()}}
   c.lineWidth=1.1;for(let i=1;i<9;i++){c.strokeStyle=i%2?sh(L.toga,-.3):sh(L.toga,-.17);c.beginPath();c.moveTo(A[0]+(i%3)-1,A[1]+i*2);c.quadraticCurveTo(lerp(A[0],B[0],.35),lerp(A[1],B[1],.7)+i*4.6,B[0]+(B[0]-A[0])*.35,B[1]+i*4.4);c.stroke()}c.restore();return}
  if(L.palla){c.fillStyle=grad(L.palla);c.beginPath();c.moveTo(r1.l[0]-1,r1.l[1]-1);c.quadraticCurveTo(r1.f[0],r1.f[1]+7,r1.r[0]+1,r1.r[1]-1);c.quadraticCurveTo(r2.r[0]+5,r2.r[1]+7,r3.r[0]+5,r3.r[1]+9);c.quadraticCurveTo(r3.f[0]+3,r3.f[1]+8,r3.l[0]-4,r3.l[1]+3);c.quadraticCurveTo(r2.l[0]-5,r2.l[1]+4,r1.l[0]-1,r1.l[1]-1);c.fill();c.strokeStyle=sh(L.palla,-.32);c.lineWidth=1;for(let i=0;i<4;i++){c.beginPath();c.moveTo(r1.l[0]+2+i,r1.f[1]+3+i*4);c.quadraticCurveTo(r1.f[0]+1,r1.f[1]+9+i*4.5,r3.r[0]+2,r3.r[1]-4+i*3.4);c.stroke()}}
  void bl});
 if(L.cloak)add(td+(back?.3:-.3),()=>{const a=P(tilt(-.07,-.15,H+.44)),d=P(tilt(-.07,.15,H+.44)),z=(e.speed||0)*.05,f=P([-.17-z*2,-.19,.32+z*.5]),g=P([-.17-z*2,.19,.32+z*.5]);c.fillStyle=grad(L.cloak);c.beginPath();c.moveTo(a[0],a[1]);c.quadraticCurveTo(a[0]-2,(a[1]+f[1])/2,f[0],f[1]);c.quadraticCurveTo((f[0]+g[0])/2,(f[1]+g[1])/2+4,g[0],g[1]);c.quadraticCurveTo(d[0]+2,(d[1]+g[1])/2,d[0],d[1]);c.closePath();c.fill();c.strokeStyle=sh(L.cloak,-.35);c.lineWidth=1;for(let i=1;i<5;i++){c.beginPath();c.moveTo(lerp(a[0],d[0],i/5),lerp(a[1],d[1],i/5)+2);c.lineTo(lerp(f[0],g[0],i/5),lerp(f[1],g[1],i/5)+1);c.stroke()}});
 const arm=(s,el,h,sl)=>{const A=P(s),B=P(el),D=P(h);add((B[2]+D[2])/2+.04,()=>{limb(c,A,B,3.7*u*b,3*u,sk);limb(c,B,D,3*u,2.1*u,sk);if(!L.bare||L.manica&&sl){const m=[lerp(A[0],B[0],.6),lerp(A[1],B[1],.6)];limb(c,A,L.manica&&sl?B:m,4.4*u*b,4.5*u,L.manica&&sl?'#b39b72':e.armor?'#8d7a5e':L.palla||(L.toga&&!sl?L.toga:L.tunic))}if(L.manica&&sl){limb(c,B,D,3.7*u,2.8*u,'#b39b72')}c.fillStyle=sh(sk,-.1);c.beginPath();c.arc(D[0],D[1],2.5*u,0,7);c.fill();c.fillStyle=sh(sk,.12);c.beginPath();c.arc(D[0]-.7,D[1]-.6,1.6*u,0,7);c.fill()})};
 arm(sR,eR,HR,1);arm(sL,eL,HL,0);
 if(w){const l=w.len||.4,bk=w.model==='spear'?.62:w.model==='hoe'?.3:.08,T=[HR[0]+p.wd[0]*l,HR[1]+p.wd[1]*l,HR[2]+p.wd[2]*l],B=[HR[0]-p.wd[0]*bk,HR[1]-p.wd[1]*bk,Math.max(.02,HR[2]-p.wd[2]*bk)],t=P(T),q=P(B);e.tip=[t[0]-px,t[1]-py];e.hand=[PR[0]-px,PR[1]-py];add((PR[2]+t[2])/2+.03,()=>weapon(c,w,PR,t,q));if(e.torch&&!e.drawn)add(9,()=>{const f=1+S(e.anim*17)*.15;for(const[r,k]of[[9,'rgba(240,110,40,.45)'],[6,'rgba(250,170,60,.75)'],[3,'#fff0b0']]){c.fillStyle=k;c.beginPath();c.ellipse(t[0],t[1]-r*.8*f,r*.6,r*f,0,0,7);c.fill()}})}
 const shd=e.shield&&e.drawn&&ITEMS[e.shield];
 if(shd){const n=norm(e.state==='block'?[1,-.08,.02]:[.85,-.6,.05]),sd=norm([-n[1],n[0],0]),o=[HL[0]+n[0]*.05,HL[1]+n[1]*.05,HL[2]-.02],C=P(o),A=P([o[0]+sd[0]*shd.size[0],o[1]+sd[1]*shd.size[0],o[2]]),U=P([o[0]-n[0]*.04,o[1],o[2]+shd.size[1]]);const wn=n[0]*(ca+sa)+n[1]*(ca-sa),front=wn>0;
  add(C[2]+(front?.16:-.02)+.05,()=>{c.save();c.transform(A[0]-C[0],A[1]-C[1],U[0]-C[0],U[1]-C[1],C[0],C[1]);const R=(r,f)=>{c.fillStyle=f;c.beginPath();c.arc(0,0,r,0,7);c.fill()};R(1.06,'#3c2a1c');R(1,'#b58a48');R(.92,front?shd.col:'#6b4c30');if(front){const g=c.createRadialGradient(-.4,.4,.1,0,0,1.1);g.addColorStop(0,'rgba(255,235,200,.30)');g.addColorStop(1,'rgba(20,0,20,.38)');R(.92,g);c.strokeStyle='#d6ac5e';c.lineWidth=.07;c.beginPath();c.moveTo(0,-.8);c.lineTo(0,.8);c.stroke();c.beginPath();for(const s of[-1,1]){c.moveTo(.15*s,.3);c.quadraticCurveTo(.6*s,.2,.62*s,.5);c.moveTo(.15*s,-.3);c.quadraticCurveTo(.6*s,-.2,.62*s,-.5)}c.stroke();R(.24,'#8a6a3a');c.fillStyle='#e6c684';c.beginPath();c.arc(-.05,.05,.13,0,7);c.fill()}else{c.strokeStyle='#3c2818';c.lineWidth=.1;c.beginPath();c.moveTo(-.85,0);c.lineTo(.85,0);c.moveTo(0,-.85);c.lineTo(0,.85);c.stroke()}c.restore()})}
 // head
 const N=P(tilt(0,0,H+.42)),Hd=P(tilt(.03+p.head,0,H+.56)),hx=(ca-sa)*.7071*(p.fall>.5?.3:1),hy=(ca+sa)*.7071;
 add(P(tilt(0,0,H+.3))[2]+.12,()=>{limb(c,N,Hd,3.5*u,3.3*u,sk);head(c,e,L,Hd[0],Hd[1],hx,hy,u,p.fall)});
 parts.sort((a,b)=>a[0]-b[0]);for(const q of parts)q[1]();
}
function head(c,e,L,x,y,hx,hy,u,fall){c.save();c.translate(x,y);if(fall)c.rotate((hx>=0?-1:1)*fall*1.3);c.scale(u,u);const sk=L.skin,hair=L.hair,E=(cx,cy,rx,ry,f,r=0)=>{c.fillStyle=f;c.beginPath();c.ellipse(cx,cy,rx,ry,r,0,7);c.fill()};
 const back=hy<-.25,helm=e.helmet&&e.drawn!==0&&ITEMS[e.helmet]?.look;
 if(L.longhair&&!helm){E(-hx*2.4,2.6,5.4,7.4,sh(hair,-.3));E(-hx*4.4,-1,3.2,3.2,hair)}
 E(-hx*.8,-1.4,5.3,5.9,L.bald?sk:sh(hair,-.18));
 if(!back){const g=c.createLinearGradient(-5,0,6,0);g.addColorStop(0,sh(sk,.13));g.addColorStop(.5,sk);g.addColorStop(1,sh(sk,-.38));c.fillStyle=g;c.beginPath();const o=hx*1.4;c.moveTo(o-4.1,-3.4);c.quadraticCurveTo(o-4.4,2,o-2.2+hx,5);c.quadraticCurveTo(o+hx*1.5,6.7,o+2.4+hx,4.9);c.quadraticCurveTo(o+4.4,2,o+4.1,-3.4);c.quadraticCurveTo(o,-6.4,o-4.1,-3.4);c.fill();
  if(L.beard){c.fillStyle=sh(hair,-.05);c.beginPath();c.moveTo(o-4.2,.6);c.quadraticCurveTo(o-3.6,6,o+hx*1.6,7.6);c.quadraticCurveTo(o+3.8,6,o+4.2,.6);c.quadraticCurveTo(o+2.2,2.4,o+hx*2,2);c.quadraticCurveTo(o-2.2,2.4,o-4.2,.6);c.fill()}
  const f=o+hx*2.1,sp=2*Math.max(.35,Math.abs(hy));for(const s of[-1,1]){const X=f+s*sp;if(Math.abs(X-o)>3.9)continue;E(X,-1,1.05,.62,'#efe6d6');E(X+hx*.35,-.95,.55,.62,'#241812');c.strokeStyle=sh(hair,-.35);c.lineWidth=.8;c.beginPath();c.moveTo(X-1.3,-2.5+(s>0?-.1:.1));c.lineTo(X+1.3,-2.5);c.stroke()}
  c.strokeStyle=sh(sk,-.42);c.lineWidth=.8;c.beginPath();c.moveTo(f+hx*.6,-1.6);c.lineTo(f+hx*1.9+.3,1);c.lineTo(f+hx*.5,1.35);c.stroke();c.strokeStyle='#8a4a3c';c.lineWidth=.85;c.beginPath();c.moveTo(f-1.2,3);c.lineTo(f+1.2,2.95);c.stroke();
  if(L.scar){c.strokeStyle='#e3b59b';c.lineWidth=.6;c.beginPath();c.moveTo(f+2.4,-2);c.lineTo(f+1.6,2.2);c.stroke()}
  if(!L.bald){c.fillStyle=hair;c.beginPath();c.moveTo(o-4.6,-1);c.quadraticCurveTo(-6-hx,-7.6,-hx*.6,-7.8);c.quadraticCurveTo(6-hx,-7.6,o+4.6,-1);c.quadraticCurveTo(o+3.8,-4.1,o+1.4,-4.2);c.quadraticCurveTo(o-1.6,-3.6,o-3.5,-3.5);c.closePath();c.fill();c.strokeStyle=sh(hair,.25);c.lineWidth=.6;for(let i=0;i<4;i++){c.beginPath();c.moveTo(-3+i*1.7-hx,-7);c.quadraticCurveTo(-3.4+i*1.9,-5.6,-2.6+i*1.7+o*.4,-4.1);c.stroke()}}else{c.fillStyle=sh(hair,-.1);for(const s of[-1,1])if(s*hx<.6)E(o+s*4.3,-1,1.1,2.2,sh(hair,-.1))}
  if(Math.abs(hx)>.3)E(-Math.sign(hx)*2.2+o*.3,.1,1.1,1.6,sh(sk,-.16))}
 else{if(L.bald)E(-hx,1.2,4.9,3.4,sh(hair,-.1));else{c.strokeStyle=sh(hair,.2);c.lineWidth=.6;for(let i=0;i<5;i++){c.beginPath();c.moveTo(0,-7);c.quadraticCurveTo(-4+i*2,-4,-3.4+i*1.7,3.4);c.stroke()}}}
 if(L.wreath&&!helm){for(let i=0;i<7;i++)E(-4.6+i*1.5,-4.4-S(i/6*3.14)*1.2,1.3,.7,i%2?'#6d7f3c':'#8d9c52',i)}
 if(helm){const s=helm==='samnite',m=s?'#a88a55':'#8f7a4c',g=c.createLinearGradient(-6,0,7,0);g.addColorStop(0,sh(m,.45));g.addColorStop(.4,m);g.addColorStop(1,sh(m,-.55));
  if(s){c.fillStyle='#8c2e25';c.beginPath();c.moveTo(-6.5-hx*3,-6);c.quadraticCurveTo(-hx*2,-19,6.5-hx*3,-8);c.quadraticCurveTo(0,-13,-6.5-hx*3,-6);c.fill()}
  c.fillStyle=g;c.beginPath();c.moveTo(-6.1,-1.6);c.quadraticCurveTo(-6.4,-10,0,-10.4);c.quadraticCurveTo(6.4,-10,6.1,-1.6);c.quadraticCurveTo(0,-3.4+(back?5:0),-6.1,-1.6);c.fill();c.strokeStyle=sh(m,-.5);c.lineWidth=.9;c.beginPath();c.moveTo(-6.3,-1.7);c.quadraticCurveTo(0,-3.4+(back?5:0),6.3,-1.7);c.stroke();E(-hx*4.5,0,4.4,1.7,sh(m,-.28));
  if(!back){c.fillStyle=g;for(const q of[-1,1]){const X=hx*1.4+q*3.9;c.beginPath();c.moveTo(X-1.3,-2);c.lineTo(X+1.3,-2);c.quadraticCurveTo(X+1.2-q*.6,3,X-q*1.2,5);c.quadraticCurveTo(X-1.4,2,X-1.3,-2);c.fill()}if(s){c.fillRect(hx*3-.6,-3,1.3,3.6)}}
  if(!s){E(0,-11,1.5,1.7,m);c.strokeStyle='#7c2b22';c.lineWidth=2.6;c.lineCap='round';c.beginPath();c.moveTo(0,-12);c.quadraticCurveTo(-hx*4,-15,-hx*7,-7);c.stroke()}}
 c.restore()}
