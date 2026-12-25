import {G,take,has,gain,equipped,syncGear,rep} from '../core/state.js';import {ITEMS} from '../data/items.js';import {angDiff,clamp,dist,inv} from '../core/math.js';import {collide,path} from '../world/nav.js';import {sfx} from './audio.js';import {fx,floatText,puff} from './effects.js';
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
 retiarius:{...base,hp:104,speed:2.7,block:.1,dodge:.5,aggr:1.25,combo:2,pow:.98,weapon:'trident',pref:1.32,throws:'net',ammo:3,look:{skin:'#c99a74',hair:'#2c1c13',tunic:'#4b6472',bare:1,manica:1}},
 veteran:{...base,hp:112,speed:1.95,block:.62,dodge:.08,aggr:1.15,heavy:.2,combo:2,pow:.98,weapon:'gladius',shield:'scutum',armor:'hamata',helmet:'galea',throws:'pilum',ammo:1,look:{skin:'#b9825c',hair:'#8f8a82',tunic:'#9a2f26',boots:1,scar:1,bulk:1.08}},
 legionary:{...base,hp:88,speed:1.9,block:.5,aggr:1,pow:.84,weapon:'gladius',shield:'scutum',armor:'hamata',helmet:'galea',throws:'pilum',ammo:1,look:{skin:'#c99a74',hair:'#3f2a1b',tunic:'#9a2f26',boots:1}},
 guard:{...base,hp:84,speed:2.1,block:.36,aggr:1,pow:.84,weapon:'hasta',shield:'parma',armor:'hamata',helmet:'galea',pref:1.3,look:{skin:'#a87049',hair:'#2c1c13',tunic:'#8f2f26',boots:1}},
 merc:{...base,hp:86,speed:2.1,block:.4,dodge:.18,aggr:1.15,combo:2,pow:.9,weapon:'spatha',shield:'parma',armor:'leather',look:{skin:'#d8ae8a',hair:'#8f6a3a',beard:1,tunic:'#4f6470',cloak:'#40353a',bulk:1.08}},
 thug:{...base,hp:58,speed:2.15,block:.15,dodge:.12,aggr:1.3,heavy:.3,pow:.78,weapon:'fustis',yieldAt:.24,look:{skin:'#a87049',hair:'#2c1c13',beard:1,tunic:'#7a4a3a'}},
 raider:{...base,hp:78,speed:2.2,block:.3,dodge:.15,aggr:1.35,heavy:.35,combo:2,pow:.92,weapon:'spatha',shield:'parmula',look:{skin:'#d8ae8a',hair:'#8f6a3a',beard:1,tunic:'#4f5f43',cloak:'#6d5a3c',bulk:1.1,size:1.04}},
 captain:{...base,hp:140,speed:2.05,block:.55,dodge:.2,aggr:1.3,heavy:.3,combo:3,pow:1.08,weapon:'gladius_fine',shield:'scutum_vet',armor:'lorica_off',helmet:'galea_off',look:{skin:'#b9825c',hair:'#8f8a82',tunic:'#5f1f2a',cloak:'#7a1230',boots:1,bulk:1.12,scar:1}},
 citizen:{...base,hp:38,speed:2,block:.05,aggr:.7,pow:.5,weapon:'fists',yieldAt:.4,look:{}},
 wolf:{...base,beast:1,hp:50,speed:3.2,block:0,dodge:.4,aggr:2.2,heavy:0,pow:1.35,weapon:'fangs',yieldAt:0,look:{size:.6}},
 boar:{...base,beast:1,hp:115,speed:2.9,block:0,dodge:0,aggr:1.5,heavy:.5,pow:1.5,weapon:'tusks',yieldAt:0,look:{size:.6}},
};
export function makeFoe(kind,x,y,mod={}){const D={...FOES[kind],...mod};return{foe:1,kind,ai:D,beast:D.beast?kind:0,ammo:D.ammo||0,look:D.look,weapon:D.weapon,shield:D.shield,armor:D.armor,helmet:D.helmet,x,y,a:0,hp:D.hp,max:D.hp,sta:100,state:'idle',st:0,anim:Math.random()*9,seed:Math.random(),speed:0,phase:0,drawn:1,cd:.8+Math.random(),side:Math.random()<.5?1:-1,habit:{},name:mod.name,gear:mod.gear}}
const wpn=f=>ITEMS[f.weapon]||ITEMS.fists;
export const busy=f=>f.state==='attack'?f.st<(f.hitDone?.80:1):f.state==='dodge'?f.st<.86:['hit','stagger','dead','yield','use'].includes(f.state);
// A press that comes a little too early is kept and carried out at the first chance.
const later=(f,g)=>{if(isP(f)&&['attack','dodge','hit','throw'].includes(f.state))f.buf={g,t:.42};return false};
// Plain taps grow into a natural series of blows that fits the weapon.
const SERIES={blade:['right','left','thrust','over'],polearm:['thrust','thrust','right'],axe:['right','left','over'],unarmed:['right','left','right','thrust']};
export function tapDir(f){const L=SERIES[wpn(f).cat]||SERIES.blade,n=(f.cmbT||0)>0?(f.cmb||0)+1:0;f.cmb=n;return L[n%L.length]}
const isP=f=>f===G.player;
export function startAttack(f,dir,heavy){if(f.netted>0)return false;if(busy(f))return later(f,()=>startAttack(f,dir,heavy));if(dir==='tap')dir=heavy?'over':tapDir(f);const w=wpn(f),c=w.sta*DIR[dir].s*(heavy?1.7:1);if(f.sta<c*.5)return isP(f)&&floatText(f,'f.tired'),false;f.sta-=c;f.state='attack';f.st=0;f.dir=dir;f.heavy=heavy;f.hitDone=false;f.pf=0;f.reactedTo=0;f.attackId=(f.attackId||0)+1;f.T=w.time*DIR[dir].s*(heavy?1.55:1)*(isP(f)?1.1-.0022*skill():f.ally?1.08:1.18)*((f.cmbT||0)>0&&!heavy?.92:1);f.cmbT=f.T+.55;{const q=near(f,w.reach+.75),d=q?dist(f,q):0;f.lg=q?clamp(d-(w.reach-.12),-.05,.55)+(heavy?.16:.10):heavy?.22:.14}sfx('swing',heavy?.8:1.1);if(isP(f))(G.fight.dirs||={})[dir]=1;return true}
const skill=()=>G.S.skills[wpn(G.player).cat];
export function startDodge(f,dx,dy){if(busy(f))return later(f,()=>startDodge(f,dx,dy));if(f.sta<16)return;puff(f,5);f.sta-=16;f.state='dodge';f.st=0;f.T=.46;const l=Math.hypot(dx,dy);if(l<.1){dx=-Math.cos(f.a);dy=-Math.sin(f.a)}else{dx/=l;dy/=l}f.dx=dx;f.dy=dy;sfx('step',1.2);if(isP(f))gain('athletics',.12)}
export function setBlock(f,on){if(on){if(!busy(f)&&f.state!=='block'){f.state='block';f.st=0;f.bt=0}}else if(f.state==='block')f.state='idle'}
// The closest enemy in front, for whom the fighter steps in.
const near=(f,r)=>{if(!G.fight||G.fight.battle)return null;const L=enemiesOf(f).filter(v=>alive(v)&&dist(f,v)<r&&Math.abs(angDiff(Math.atan2(v.y-f.y,v.x-f.x),f.a))<.9);return L.sort((a,b)=>dist(f,a)-dist(f,b))[0]||null};
const alive=f=>f.state!=='dead'&&f.state!=='yield';
export const enemiesOf=f=>f.foe?[G.player,...(G.fight.allies||[])]:G.fight.foes;
// Thrown pila and nets fly as real objects and can be blocked or dodged.
export function throwItem(f,id){if(busy(f)||f.netted>0)return false;if(isP(f)){if(!has(id))return false;take(id)}else f.ammo--;f.state='throw';f.st=0;f.T=.62;f.thr=id;f.hitDone=false;return true}
export function shoot(f,tgt,id='arrow',dmg=11){f.state='throw';f.st=0;f.T=.95;f.thr=id;f.hitDone=false;f.aim=tgt;f.adm=dmg}
function launch(f){const tg=f.aim||(isP(f)?G.lock||enemiesOf(f).filter(alive).sort((a,b)=>dist(a,f)-dist(b,f)).find(e=>Math.abs(angDiff(Math.atan2(e.y-f.y,e.x-f.x),f.a))<.9):enemiesOf(f).filter(alive).sort((a,b)=>dist(a,f)-dist(b,f))[0]);const a=tg?Math.atan2(tg.y-f.y,tg.x-f.x):f.a,sp=f.thr==='net'?7:f.thr==='arrow'?15:11.5;f.aim=null;(G.fight.proj||=[]).push({k:f.thr,f,x:f.x+Math.cos(a)*.4,y:f.y+Math.sin(a)*.4,a,sp,l:f.thr==='net'?.62:1.1,dmg:f.adm||30});sfx('swing',f.thr==='net'?.6:1.3)}
function flyAll(dt,F){for(const q of F.proj||[]){q.l-=dt;q.x+=Math.cos(q.a)*q.sp*dt;q.y+=Math.sin(q.a)*q.sp*dt;for(const v of enemiesOf(q.f)){if(!alive(v)||Math.hypot(v.x-q.x,v.y-q.y)>.42)continue;q.l=0;if(v.state==='dodge'){floatText(v,'f.dodged');q.l=0;break}if(q.k==='net'){v.netted=2.4;v.state='stagger';v.st=0;v.T=1.1;floatText(v,'f.net');sfx('fall');break}
   const face=Math.abs(angDiff(Math.atan2(q.f.y-v.y,q.f.x-v.x),v.a)),sh=ITEMS[v.shield];if(v.state==='block'&&sh&&face<1.2){v.sta-=q.k==='pilum'?48:14;sfx('shield');fx('spark',v,q.f);if(isP(v))gain('shield',.4);if(q.k==='pilum'&&v.sta<25){floatText(v,'f.shieldlost');v.sta=Math.max(0,v.sta)}break}
   let d=q.dmg*(isP(q.f)?.8+G.S.skills.polearm*.006:q.f.ai?.pow||1)*(.9+Math.random()*.2);d*=1-((ITEMS[v.armor]?.prot||0)+(ITEMS[v.helmet]?.prot||0))*.8;v.hp-=d;sfx('hit');fx('blood',v,q.f,d);push(q.f,v,.2);if(isP(q.f))gain('polearm',.6);if(v.hp<=0)down(v);else if(v.state!=='stagger'){v.state='hit';v.st=0;v.T=.35}break}}F.proj=(F.proj||[]).filter(q=>q.l>0)}
function strike(f){const w=wpn(f),D=DIR[f.dir],reach=w.reach+D.r*(w.model==='spear'||w.model==='trident'?.3:.8),arc=(w.model==='spear'&&f.dir!=='thrust'?1.2:w.arc)*D.arc;
 if(G.fight.battle)return G.fight.battle.playerStrike(f,reach,arc,w,D);const T=enemiesOf(f);let any=false;for(const v of T){if(v.state==='dead'||v.state==='yield')continue;const d=dist(f,v)-.18;if(d>reach||Math.abs(angDiff(Math.atan2(v.y-f.y,v.x-f.x),f.a))>arc/2+.28)continue;any=true;resolve(f,v,w,D);if(w.arc*D.arc<1)break}if(!any&&isP(f))gain('athletics',.02)}
function resolve(f,v,w,D){const P=isP(f),facing=Math.abs(angDiff(Math.atan2(f.y-v.y,f.x-v.x),v.a));
 if(v.state==='dodge'&&v.st<.72){floatText(v,'f.dodged');return}
 let dmg=w.dmg*D.d*(f.heavy?1.6:1)*(.92+Math.random()*.16);if(P){if(G.mighty)dmg*=30;const e=equipped('w');dmg*=.85+skill()*.006;if(e)dmg*=(.6+.4*e.dur/100)*(1+(e.up||0)*.09);if(G.S.inj.arm>0)dmg*=.78;if(f.counter>0){dmg*=1.55;f.counter=0;floatText(f,'f.counter')}}else dmg*=f.ai.pow*(f.ally?1:[.62,1,1.22][G.opt.diff??1]);
 if(facing>2)dmg*=1.35;
 const sh=ITEMS[v.shield];
 if(v.state==='block'&&facing<(sh?1.25:.8)){
  if(v.bt<.2&&!(f.heavy&&!sh)){sfx('parry');fx('spark',v,f);f.state='stagger';f.st=0;f.T=isP(f)?.6:.95;v.counter=1.3;v.sta=Math.min(100,v.sta+12);floatText(v,'f.parry');if(isP(v)){gain('shield',.5);G.fight.parries=(G.fight.parries||0)+1}G.stop=.07;return}
  const bl=clamp((sh?sh.block+(isP(v)?G.S.skills.shield*.0012:0):.5)-(w.pierceShield||0),0,.95),cost=dmg*(sh?sh.cost:1.35)*(w.guardBreak||1)*(f.heavy?1.25:1);v.sta-=cost;v.jolt=.10;v.bt=Math.min(v.bt,.05);sfx(sh?'shield':'clang');fx('spark',v,f);G.stop=Math.max(G.stop||0,.035);push(f,v,.13);if(isP(v)){gain('shield',.28);wear('s',.7)}
  if(v.sta<=0){v.sta=8;v.state='stagger';v.st=0;v.T=.95;floatText(v,'f.broken');dmg*=.5}else{dmg*=1-bl;if(dmg<1.5)return}}
 let prot=(ITEMS[v.armor]?.prot||0)+(ITEMS[v.helmet]?.prot||0);if(isP(v)){const a=equipped('a');if(a)prot*=.5+.5*a.dur/100;wear('a',.8);wear('h',.5);prot+=(equipped('a')?.up||0)*.03}if(f.dir==='thrust')prot*=.75;dmg*=1-prot;
 v.hd=f.dir==='left'?-1:f.dir==='right'?1:Math.random()<.5?1:-1;v.jolt=.13;v.hp-=dmg;f.landed=(f.landed||0)+1;if(P){if(gain(w.cat,.42))floatText(f,'f.skill');wear('w',.45)}sfx('hit',f.heavy?.8:1);fx('blood',v,f,dmg);push(f,v,f.heavy?.4:.2);G.stop=f.heavy?.13:.07;if(G.cam)G.cam.punch=Math.min(.10,(G.cam.punch||0)+(f.heavy?.07:isP(f)||isP(v)?.03:.01));if(isP(v)||f.heavy)G.cam.shake=Math.min(8,3+dmg*.2);
 if(isP(v)&&dmg>15&&Math.random()<.3){const k=f.dir==='over'||f.dir==='right'?'arm':'leg';G.S.inj[k]=Math.max(G.S.inj[k],360);floatText(v,'f.inj.'+k)}
 if(v.hp<=0||(v.ai&&!v.ally&&v.hp<v.max*v.ai.yieldAt&&(G.fight.arena||Math.random()<.45)))return down(v);
 if(v.state!=='stagger'){const poise=v.state==='attack'&&v.heavy&&!f.heavy;if(v.ai){v.pain=(v.pain||0)+1;v.painT=2.2;v.habit[f.dir]=(v.habit[f.dir]||0)+.7}if(!poise&&!(v.ai&&v.pain>2)){v.state='hit';v.st=0;v.T=f.heavy?.5:.3;if(v.ai)v.cd=Math.min(v.cd,.35)}else if(v.ai&&!poise){v.pain=0;v.cd=0}}}
function wear(k,n){const e=equipped(k);if(e&&!(G.fight?.loan&&k==='w'&&ITEMS[e.id].dmg<14)){e.dur=Math.max(0,e.dur-n);if(e.dur<=0&&e.dur+n>0){floatText(G.player,'f.worn')}}}
function push(f,v,k){const d=dist(f,v)||1;v.vx=(v.x-f.x)/d*k*7;v.vy=(v.y-f.y)/d*k*7}
export function down(v){if(v===G.player&&G.imm){v.hp=100;v.state='idle';return}v.st=0;v.T=.7;v.fell=1;if(G.fight&&!G.fight.battle&&v.foe&&G.fight.foes.every(o=>o===v||!alive(o)))G.slow=.75;if(v.ally){v.state=G.fight.arena?'yield':'dead';v.hp=0;sfx('fall')}else if(v.foe){if(v.beast)v.hp=0;v.state=(v.hp>0||G.fight.arena)?'yield':'dead';if(v.hp<=0)v.hp=0;sfx(v.state==='dead'?'fall':'cheer')}else{v.state=G.fight.arena?'yield':'dead';sfx('fall')}}
export function startFight(o){const p=G.player;G.fight={allies:[],proj:[],...o,t:0,endT:null};p.mounted=G.S.mounted=false;p.netted=0;for(const a of[...o.foes,...G.fight.allies])if(!G.actors.includes(a))G.actors.push(a);for(const a of G.fight.allies){a.ally=1;a.drawn=1;a.sta=100;a.state='idle';a.route=[]}p.drawn=1;p.sta=100;p.state='idle';p.counter=0;syncGear();G.lock=o.foes[0];if(o.arena)sfx('cheer');}
export function step(f,dt){f.anim+=dt;f.cmbT=Math.max(0,(f.cmbT||0)-dt);if(f.jolt>0)f.jolt-=dt;if(f.buf){f.buf.t-=dt;const b=f.buf;if(b.t<=0||['dead','yield','stagger'].includes(f.state))f.buf=null;else if(!busy(f)&&f.state!=='throw'){f.buf=null;b.g()}}f.counter=Math.max(0,(f.counter||0)-dt);if(f.vx||f.vy){f.x+=f.vx*dt;f.y+=f.vy*dt;f.vx*=Math.exp(-9*dt);f.vy*=Math.exp(-9*dt);if(Math.abs(f.vx)+Math.abs(f.vy)<.05)f.vx=f.vy=0}
  if(f.state==='attack'){f.st+=dt/f.T;{const e=s=>{s=clamp((s-.36)/.2,0,1);return s*s*(3-2*s)},k=(e(f.st)-e(f.st-dt/f.T))*(f.lg??.14);if(k){f.x+=Math.cos(f.a)*k;f.y+=Math.sin(f.a)*k}if(!f.pf&&f.st>.5){f.pf=1;if(f.heavy)puff(f,4)}}if(!f.hitDone&&f.st>=.54){f.hitDone=true;strike(f)}if(f.st>=1)f.state='idle'}
  else if(f.state==='dodge'){f.st+=dt/f.T;const k=3.6*Math.sin(Math.min(1,f.st)*Math.PI)*dt;f.x+=f.dx*k;f.y+=f.dy*k;if(f.st>=1)f.state='idle'}
  else if(f.state==='hit'||f.state==='stagger'){f.st+=dt/f.T;if(f.st>=1)f.state='idle'}
  else if(f.state==='dead'||f.state==='yield'){f.st=Math.min(1,f.st+dt/(f.state==='dead'?.95:.7));if(f.fell&&f.state==='dead'&&f.st>.92){f.fell=0;puff(f,9)}}
  else if(f.state==='block'){f.bt+=dt;f.st+=dt}
  else if(f.state==='throw'){f.st+=dt/f.T;if(!f.hitDone&&f.st>.52){f.hitDone=true;launch(f)}if(f.st>=1)f.state='idle'}
  if(f.netted>0)f.netted-=dt;f.sta=clamp(f.sta+dt*(f.state==='block'?6:f.state==='attack'||f.state==='dodge'?0:f.speed>2.4?5:21),0,100);}
export function update(dt){const F=G.fight,p=G.player;if(!F||F.battle)return;F.t+=dt;const all=[p,...F.allies,...F.foes];flyAll(dt,F);
 for(const f of all){step(f,dt);
  if(f.ai&&!detour(f,dt,F))think(f,dt,F);collide(f,.24,F.arena)}
 // With the hero down, a fight that drags on is settled by whoever is in better shape.
 if(!alive(p)&&F.endT==null&&(F.dn=(F.dn||0)+dt)>14){const w=L=>L.filter(alive).reduce((a,f)=>a+f.hp,0);for(const f of w(F.allies)>w(F.foes)?F.foes:F.allies)if(alive(f))down(f)}
 for(let i=0;i<all.length;i++)for(let j=i+1;j<all.length;j++){const a=all[i],b=all[j];if(a.state==='dead'||b.state==='dead')continue;if(dist(a,b)<.002)b.x+=.01;const d=dist(a,b);if(d<.5){const k=(.5-d)/2/d,x=(b.x-a.x)*k,y=(b.y-a.y)*k;a.x-=x;a.y-=y;b.x+=x;b.y+=y}}
 const lost=!alive(p)&&!F.allies.some(alive),won=F.foes.every(f=>f.state==='dead'||f.state==='yield');if((lost||won)&&F.endT==null){F.endT=1.9;F.won=won;if(F.arena)sfx('cheer')}
 if(F.endT!=null){F.endT-=dt;if(F.endT<=0){const w=F.won;G.fight=null;G.lock=null;if(w&&p.hp<8)p.hp=8;p.state='idle';p.drawn=0;p.speed=0;p.netted=0;for(const a of F.allies)a.drawn=0;G.actors=G.actors.filter(a=>!a.foe||(!F.arena&&a.state==='dead'));syncGear();F.done(w,F)}}
 if(G.lock&&(G.lock.state==='dead'||G.lock.state==='yield'))G.lock=G.locked?F.foes.find(f=>f.state!=='dead'&&f.state!=='yield')||null:null}
function pick(f){const T=enemiesOf(f).filter(alive);if(!T.length)return null;f.tt=(f.tt||0)-1;if(f.tg&&alive(f.tg)&&f.tt>0)return f.tg;f.tt=40;return f.tg=T.sort((a,b)=>dist(a,f)-dist(b,f)+(isP(a)?-.6:0)-(isP(b)?-.6:0))[0]}
// Fighters blocked by walls stop pushing and walk around them.
function detour(f,dt,F){if(!alive(f)||busy(f)||f.netted>0||F.arena)return false;if(f.way?.length){const w=f.way[0],dx=w[0]-f.x,dy=w[1]-f.y,d=Math.hypot(dx,dy),q=pick(f);f.wayT-=dt;if(d<.3)f.way.shift();if(!q||dist(f,q)<1.5||f.wayT<0){f.way=[];return false}if(d>.01){const v=f.ai.speed*dt;f.x+=dx/d*v;f.y+=dy/d*v;f.a+=angDiff(Math.atan2(dy,dx),f.a)*Math.min(1,dt*9);f.speed=f.ai.speed;f.phase+=v*4.9;f.state='idle'}return true}
 f.pt=(f.pt||0)+dt;if(f.pt<.9)return false;const m=Math.hypot(f.x-(f.ox??1e9),f.y-(f.oy??1e9));f.pt=0;f.ox=f.x;f.oy=f.y;const q=pick(f);if(q&&m<.3&&dist(f,q)>1.9){f.way=path(f.x,f.y,q.x,q.y);f.wayT=6}return false}
function think(f,dt,F){const p=pick(f),A=f.ai;if(!p){f.speed=0;if(f.state==='block')f.state='idle';if(F.arena&&!busy(f))f.state='cheer';return}
 const dx=p.x-f.x||.01,dy=p.y-f.y,d=Math.hypot(dx,dy),ang=Math.atan2(dy,dx);f.cd-=dt;if((f.painT=(f.painT||0)-dt)<0)f.pain=0;f.speed=0;if(f.state==='cheer')f.state='idle';
 if(!busy(f)||(f.state==='attack'&&f.st<.3))f.a+=clamp(angDiff(ang,f.a),-6.5*dt,6.5*dt);
 // learns the player's favourite direction: repeating one attack makes it easier to stop
 if(A.block+A.dodge>0&&p.state==='attack'&&f.seenId!==p.attackId&&p.st>A.react&&d<wpn(p).reach+.75&&!busy(f)){f.seenId=p.attackId;const h=f.habit;for(const k in h)h[k]*=.62;const known=h[p.dir]||0;h[p.dir]=known+1;const r=Math.random(),bl=clamp(A.block+known*.26-(p.heavy?.05:0),0,.92);if(r<bl&&f.sta>18){setBlock(f,1);f.hold=.45+Math.random()*.3;f.bt=Math.random()<.12+known*.05?0:.25}else if(r<bl+A.dodge&&f.sta>20)startDodge(f,-dx*.6-dy*f.side,-dy*.6+dx*f.side)}
 if(f.state==='block'){f.hold-=dt;if(f.hold<=0&&!(p.state==='attack'&&p.st<.55))f.state='idle';return}
 if(busy(f)||f.state==='attack'&&f.st<.97&&!(f.left>0)){f.wx=f.wy=0;return}if(f.netted>0)return;if(f.ammo>0&&A.throws&&d>1.9&&d<6&&f.cd<.5&&Math.random()<dt*1.6){f.a=ang;throwItem(f,A.throws);f.cd=1.1;return}if(A.bow&&d>2.4){f.cd-=0;if(f.cd<=0&&d<11){f.a=ang;shoot(f,p,'arrow',A.bow);f.cd=1.7+Math.random()*.7;return}if(d<8.5)return}const w=wpn(f),R=w.reach+.05,pref=A.pref||R*.82;
 const mates=f.foe?F.foes:F.allies,act=mates.filter(o=>o!==f&&o.tg===p&&o.state==='attack').length,turn=act<(F.foes.length>2?2:1)||!isP(p);
 let mx=0,my=0;const tired=f.sta<26;
 if(tired){mx=-dx/d*.7-dy/d*f.side*.5;my=-dy/d*.7+dx/d*f.side*.5}
 else if(d>pref+.12){mx=dx/d;my=dy/d;if(!turn){mx=mx*.35-dy/d*f.side*.8;my=my*.35+dx/d*f.side*.8}}else if(d<pref-.3){mx=-dx/d*.8;my=-dy/d*.8}else{mx=-dy/d*f.side*.45;my=dx/d*f.side*.45}
 if(Math.random()<dt*.35)f.side*=-1;
 const near=p.state==='stagger'||p.sta<12;
 if(d<R+.1&&turn&&(f.cd<=0||near&&f.cd<.4)&&!tired&&Math.abs(angDiff(ang,f.a))<.35){const ds=f.beast?['thrust']:w.model==='spear'||w.model==='trident'?['thrust','thrust','thrust','right']:['right','left','over','thrust'],dir=ds[Math.floor(Math.random()*ds.length)],hv=Math.random()<A.heavy;if(startAttack(f,dir,hv)){f.left=f.left>0?f.left-1:Math.floor(Math.random()*A.combo);f.cd=f.left>0?f.T+.06:f.T+(.75+Math.random()*1.25)/A.aggr;return}}
 const s=A.speed*(d>3?1.25:.72),kk=1-Math.exp(-dt*(f.beast?6:8));f.wx=(f.wx||0)+(mx-(f.wx||0))*kk;f.wy=(f.wy||0)+(my-(f.wy||0))*kk;mx=f.wx;my=f.wy;f.x+=mx*s*dt;f.y+=my*s*dt;f.speed=Math.hypot(mx,my)*s;f.phase+=f.speed*dt*5.2*(mx*Math.cos(f.a)+my*Math.sin(f.a)<-.2?-1:1)}
