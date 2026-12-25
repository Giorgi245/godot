import {G,gain,equipped,syncGear,rep} from '../core/state.js';import {ITEMS} from '../data/items.js';import {angDiff,clamp,dist,inv} from '../core/math.js';import {collide} from '../world/nav.js';import {sfx} from './audio.js';import {fx,floatText} from './effects.js';
export const DIR={right:{d:1,s:1,arc:1,r:0},left:{d:.95,s:.95,arc:1,r:0},over:{d:1.28,s:1.18,arc:.55,r:0},thrust:{d:.92,s:.9,arc:.42,r:.2}};
const base={hp:80,speed:1.9,block:.35,dodge:.12,aggr:1,heavy:.15,react:.16,combo:1,pow:.8,yieldAt:.16,pref:0};
// Archetypes differ in behaviour, not only in health.
export const FOES={
 samnite:{...base,hp:80,block:.42,aggr:.9,pow:.85,weapon:'gladius',shield:'parma',look:{skin:'#c99a74',hair:'#3f2a1b',tunic:'#8a7a55',bare:1,strap:1,bulk:1.04}},
 thraex:{...base,hp:102,speed:2.45,block:.32,dodge:.42,aggr:1.55,combo:3,heavy:.08,pow:1.24,weapon:'sica',shield:'parmula',helmet:'galea_sam',look:{skin:'#a87049',hair:'#221712',tunic:'#3f5a58',bare:1,manica:1,greave:1}},
 gallus:{...base,hp:128,speed:1.7,block:.58,dodge:0,aggr:1.05,heavy:.42,pow:1.08,weapon:'spatha',shield:'scutum',helmet:'galea',look:{skin:'#d8ae8a',hair:'#8f6a3a',beard:1,tunic:'#6d2f28',bare:1,bulk:1.18,size:1.05}},
 bandit:{...base,hp:46,speed:2.1,block:.12,aggr:1.2,heavy:.25,pow:.72,weapon:'fustis',yieldAt:.2,look:{skin:'#b9825c',hair:'#3f2a1b',beard:1,tunic:'#6f6246',cloak:'#4c4234',hem:.44}},
 spearman:{...base,hp:52,speed:1.85,block:.2,aggr:.9,pow:.72,weapon:'hasta',pref:1.35,yieldAt:.18,look:{skin:'#a87049',hair:'#221712',tunic:'#7d6a4a',cloak:'#5a4a33'}},
 chief:{...base,hp:92,block:.4,dodge:.2,aggr:1.1,heavy:.35,combo:2,pow:.86,weapon:'securis',shield:'parma',armor:'leather',yieldAt:.12,look:{skin:'#c08d68',hair:'#2c1c13',beard:1,scar:1,tunic:'#5a2f2a',bulk:1.13,cloak:'#352c2a'}},
};
export function makeFoe(kind,x,y,mod={}){const D={...FOES[kind],...mod};return{foe:1,kind,ai:D,look:D.look,weapon:D.weapon,shield:D.shield,armor:D.armor,helmet:D.helmet,x,y,a:0,hp:D.hp,max:D.hp,sta:100,state:'idle',st:0,anim:Math.random()*9,seed:Math.random(),speed:0,phase:0,drawn:1,cd:.8+Math.random(),side:Math.random()<.5?1:-1,habit:{},name:mod.name,gear:mod.gear}}
const wpn=f=>ITEMS[f.weapon]||ITEMS.fists;
export const busy=f=>['attack','dodge','hit','stagger','dead','yield','use'].includes(f.state);
const isP=f=>f===G.player;
export function startAttack(f,dir,heavy){if(busy(f))return false;const w=wpn(f),c=w.sta*DIR[dir].s*(heavy?1.7:1);if(f.sta<c*.5)return isP(f)&&floatText(f,'f.tired'),false;f.sta-=c;f.state='attack';f.st=0;f.dir=dir;f.heavy=heavy;f.hitDone=false;f.reactedTo=0;f.attackId=(f.attackId||0)+1;f.T=w.time*DIR[dir].s*(heavy?1.55:1)*(isP(f)?1.1-.0022*skill():1.18);sfx('swing',heavy?.8:1.1);return true}
const skill=()=>G.S.skills[wpn(G.player).cat];
export function startDodge(f,dx,dy){if(busy(f)||f.sta<16)return;f.sta-=16;f.state='dodge';f.st=0;f.T=.46;const l=Math.hypot(dx,dy);if(l<.1){dx=-Math.cos(f.a);dy=-Math.sin(f.a)}else{dx/=l;dy/=l}f.dx=dx;f.dy=dy;sfx('step',1.2);if(isP(f))gain('athletics',.12)}
export function setBlock(f,on){if(on){if(!busy(f)&&f.state!=='block'){f.state='block';f.st=0;f.bt=0}}else if(f.state==='block')f.state='idle'}
function strike(f){const w=wpn(f),D=DIR[f.dir],reach=w.reach+D.r*(w.model==='spear'?.3:.8),arc=(w.model==='spear'&&f.dir!=='thrust'?1.2:w.arc)*D.arc;
 const T=f.foe?[G.player]:G.fight.foes;let any=false;for(const v of T){if(v.state==='dead'||v.state==='yield')continue;const d=dist(f,v)-.18;if(d>reach||Math.abs(angDiff(Math.atan2(v.y-f.y,v.x-f.x),f.a))>arc/2+.28)continue;any=true;resolve(f,v,w,D);if(w.arc*D.arc<1)break}if(!any&&isP(f))gain('athletics',.02)}
function resolve(f,v,w,D){const P=isP(f),facing=Math.abs(angDiff(Math.atan2(f.y-v.y,f.x-v.x),v.a));
 if(v.state==='dodge'&&v.st<.72){floatText(v,'f.dodged');return}
 let dmg=w.dmg*D.d*(f.heavy?1.6:1)*(.92+Math.random()*.16);if(P){const e=equipped('w');dmg*=.85+skill()*.006;if(e)dmg*=.6+.4*e.dur/100;if(G.S.inj.arm>0)dmg*=.78;if(f.counter>0){dmg*=1.55;f.counter=0;floatText(f,'f.counter')}}else dmg*=f.ai.pow;
 if(facing>2)dmg*=1.35;
 const sh=ITEMS[v.shield];
 if(v.state==='block'&&facing<(sh?1.25:.8)){
  if(v.bt<.2&&!(f.heavy&&!sh)){sfx('parry');fx('spark',v,f);f.state='stagger';f.st=0;f.T=isP(f)?.6:.95;v.counter=1.3;v.sta=Math.min(100,v.sta+12);floatText(v,'f.parry');if(isP(v))gain('shield',.5);G.stop=.07;return}
  const bl=clamp((sh?sh.block+(isP(v)?G.S.skills.shield*.0012:0):.5)-(w.pierceShield||0),0,.95),cost=dmg*(sh?sh.cost:1.35)*(w.guardBreak||1)*(f.heavy?1.25:1);v.sta-=cost;sfx(sh?'shield':'clang');fx('spark',v,f);push(f,v,.13);if(isP(v)){gain('shield',.28);wear('s',.7)}
  if(v.sta<=0){v.sta=8;v.state='stagger';v.st=0;v.T=.95;floatText(v,'f.broken');dmg*=.5}else{dmg*=1-bl;if(dmg<1.5)return}}
 let prot=(ITEMS[v.armor]?.prot||0)+(ITEMS[v.helmet]?.prot||0);if(isP(v)){const a=equipped('a');if(a)prot*=.5+.5*a.dur/100;wear('a',.8);wear('h',.5)}if(f.dir==='thrust')prot*=.75;dmg*=1-prot;
 v.hp-=dmg;f.landed=(f.landed||0)+1;if(P){if(gain(w.cat,.42))floatText(f,'f.skill');wear('w',.45)}sfx('hit',f.heavy?.8:1);fx('blood',v,f,dmg);push(f,v,f.heavy?.4:.2);G.stop=f.heavy?.08:.045;if(isP(v)||f.heavy)G.cam.shake=Math.min(8,3+dmg*.2);
 if(isP(v)&&dmg>15&&Math.random()<.3){const k=f.dir==='over'||f.dir==='right'?'arm':'leg';G.S.inj[k]=Math.max(G.S.inj[k],360);floatText(v,'f.inj.'+k)}
 if(v.hp<=0||(v.foe&&v.hp<v.max*v.ai.yieldAt&&(G.fight.arena||Math.random()<.45)))return down(v);
 if(v.state!=='stagger'){const poise=v.state==='attack'&&v.heavy&&!f.heavy;if(v.foe){v.pain=(v.pain||0)+1;v.painT=2.2;v.habit[f.dir]=(v.habit[f.dir]||0)+.7}if(!poise&&!(v.foe&&v.pain>2)){v.state='hit';v.st=0;v.T=f.heavy?.5:.3;if(v.foe)v.cd=Math.min(v.cd,.35)}else if(v.foe&&!poise){v.pain=0;v.cd=0}}}
function wear(k,n){const e=equipped(k);if(e&&!(G.fight?.loan&&k==='w'&&ITEMS[e.id].dmg<14)){e.dur=Math.max(0,e.dur-n);if(e.dur<=0&&e.dur+n>0){floatText(G.player,'f.worn')}}}
function push(f,v,k){const d=dist(f,v)||1;v.vx=(v.x-f.x)/d*k*7;v.vy=(v.y-f.y)/d*k*7}
function down(v){v.st=0;v.T=.7;if(v.foe){v.state=(v.hp>0||G.fight.arena)?'yield':'dead';if(v.hp<=0)v.hp=0;sfx(v.state==='dead'?'fall':'cheer')}else{v.state=G.fight.arena?'yield':'dead';sfx('fall')}}
export function startFight(o){const p=G.player;G.fight={...o,t:0,endT:null};G.actors.push(...o.foes);p.drawn=1;p.sta=100;p.state='idle';p.counter=0;syncGear();G.lock=o.foes[0];if(o.arena)sfx('cheer');}
export function update(dt){const F=G.fight,p=G.player;if(!F)return;F.t+=dt;const all=[p,...F.foes];
 for(const f of all){f.anim+=dt;f.counter=Math.max(0,(f.counter||0)-dt);if(f.vx||f.vy){f.x+=f.vx*dt;f.y+=f.vy*dt;f.vx*=Math.exp(-9*dt);f.vy*=Math.exp(-9*dt);if(Math.abs(f.vx)+Math.abs(f.vy)<.05)f.vx=f.vy=0}
  if(f.state==='attack'){f.st+=dt/f.T;if(f.st>.40&&f.st<.56){const k=(f.heavy?1.5:.95)*dt;f.x+=Math.cos(f.a)*k;f.y+=Math.sin(f.a)*k}if(!f.hitDone&&f.st>=.54){f.hitDone=true;strike(f)}if(f.st>=1)f.state='idle'}
  else if(f.state==='dodge'){f.st+=dt/f.T;const k=3.6*Math.sin(Math.min(1,f.st)*Math.PI)*dt;f.x+=f.dx*k;f.y+=f.dy*k;if(f.st>=1)f.state='idle'}
  else if(f.state==='hit'||f.state==='stagger'){f.st+=dt/f.T;if(f.st>=1)f.state='idle'}
  else if(f.state==='dead'||f.state==='yield')f.st=Math.min(1,f.st+dt/.7);
  else if(f.state==='block'){f.bt+=dt;f.st+=dt}
  f.sta=clamp(f.sta+dt*(f.state==='block'?6:f.state==='attack'||f.state==='dodge'?0:f.speed>2.4?5:21),0,100);
  if(f.foe)think(f,dt,F);collide(f,.24,F.arena)}
 for(let i=0;i<all.length;i++)for(let j=i+1;j<all.length;j++){const a=all[i],b=all[j];if(a.state==='dead'||b.state==='dead')continue;const d=dist(a,b);if(d<.5&&d>.001){const k=(.5-d)/2/d,x=(b.x-a.x)*k,y=(b.y-a.y)*k;a.x-=x;a.y-=y;b.x+=x;b.y+=y}}
 const lost=p.state==='dead'||p.state==='yield',won=F.foes.every(f=>f.state==='dead'||f.state==='yield');if((lost||won)&&F.endT==null){F.endT=1.9;F.won=!lost;if(F.arena)sfx('cheer')}
 if(F.endT!=null){F.endT-=dt;if(F.endT<=0){const w=F.won;G.fight=null;G.lock=null;p.state='idle';p.drawn=0;p.speed=0;G.actors=G.actors.filter(a=>!a.foe||(!F.arena&&a.state==='dead'));syncGear();F.done(w,F)}}
 if(G.lock&&(G.lock.state==='dead'||G.lock.state==='yield'))G.lock=G.locked?F.foes.find(f=>f.state!=='dead'&&f.state!=='yield')||null:null}
function think(f,dt,F){const p=G.player,A=f.ai;if(p.state==='dead'||p.state==='yield'){f.speed=0;if(f.state==='block')f.state='idle';if(F.arena&&!busy(f))f.state='cheer';return}
 const dx=p.x-f.x,dy=p.y-f.y,d=Math.hypot(dx,dy),ang=Math.atan2(dy,dx);f.cd-=dt;if((f.painT=(f.painT||0)-dt)<0)f.pain=0;f.speed=0;if(f.state==='cheer')f.state='idle';
 if(!busy(f)||(f.state==='attack'&&f.st<.3))f.a+=clamp(angDiff(ang,f.a),-6.5*dt,6.5*dt);
 // learns the player's favourite direction: repeating one attack makes it easier to stop
 if(p.state==='attack'&&f.seenId!==p.attackId&&p.st>A.react&&d<wpn(p).reach+.75&&!busy(f)){f.seenId=p.attackId;const h=f.habit;for(const k in h)h[k]*=.62;const known=h[p.dir]||0;h[p.dir]=known+1;const r=Math.random(),bl=clamp(A.block+known*.26-(p.heavy?.05:0),0,.92);if(r<bl&&f.sta>18){setBlock(f,1);f.hold=.45+Math.random()*.3;f.bt=Math.random()<.12+known*.05?0:.25}else if(r<bl+A.dodge&&f.sta>20)startDodge(f,-dx*.6-dy*f.side,-dy*.6+dx*f.side)}
 if(f.state==='block'){f.hold-=dt;if(f.hold<=0&&!(p.state==='attack'&&p.st<.55))f.state='idle';return}
 if(busy(f))return;const w=wpn(f),R=w.reach+.05,pref=A.pref||R*.82;
 const act=F.foes.filter(o=>o!==f&&o.state==='attack').length,turn=act<(F.foes.length>2?2:1);
 let mx=0,my=0;const tired=f.sta<26;
 if(tired){mx=-dx/d*.7-dy/d*f.side*.5;my=-dy/d*.7+dx/d*f.side*.5}
 else if(d>pref+.12){mx=dx/d;my=dy/d;if(!turn){mx=mx*.35-dy/d*f.side*.8;my=my*.35+dx/d*f.side*.8}}else if(d<pref-.3){mx=-dx/d*.8;my=-dy/d*.8}else{mx=-dy/d*f.side*.45;my=dx/d*f.side*.45}
 if(Math.random()<dt*.35)f.side*=-1;
 const near=p.state==='stagger'||p.sta<12;
 if(d<R+.1&&turn&&(f.cd<=0||near&&f.cd<.4)&&!tired&&Math.abs(angDiff(ang,f.a))<.35){const ds=w.model==='spear'?['thrust','thrust','thrust','right']:['right','left','over','thrust'],dir=ds[Math.floor(Math.random()*ds.length)],hv=Math.random()<A.heavy;if(startAttack(f,dir,hv)){f.left=f.left>0?f.left-1:Math.floor(Math.random()*A.combo);f.cd=f.left>0?f.T+.06:f.T+(.75+Math.random()*1.25)/A.aggr;return}}
 const s=A.speed*(d>3?1.25:.72);f.x+=mx*s*dt;f.y+=my*s*dt;f.speed=Math.hypot(mx,my)*s;f.phase+=f.speed*dt*5.2*(mx*Math.cos(f.a)+my*Math.sin(f.a)<-.2?-1:1)}
