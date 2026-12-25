import {G,hour} from '../core/state.js';import {R} from '../data/map.js';
// All sound is synthesised: no external files.
let A=null,out,mus,amb,noiseB,wind,crowd,water,next=0,beat=0;
export function start(){if(A){A.resume?.();return}try{A=new(window.AudioContext||window.webkitAudioContext)()}catch{return}out=A.createGain();out.connect(A.destination);mus=A.createGain();mus.connect(out);amb=A.createGain();amb.connect(out);
 noiseB=A.createBuffer(1,A.sampleRate*2,A.sampleRate);const d=noiseB.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
 const loop=(f,q,type)=>{const s=A.createBufferSource();s.buffer=noiseB;s.loop=true;s.playbackRate.value=.6+Math.random()*.3;const b=A.createBiquadFilter();b.type=type;b.frequency.value=f;b.Q.value=q;const g=A.createGain();g.gain.value=0;s.connect(b);b.connect(g);g.connect(amb);s.start();return g};
 wind=loop(320,.6,'lowpass');crowd=loop(620,1.3,'bandpass');water=loop(1900,.5,'bandpass');volume()}
export function volume(){if(!A)return;out.gain.value=G.opt.vol;mus.gain.value=G.opt.music*.5;amb.gain.value=.55}
export const suspend=()=>A?.suspend?.();export const resume=()=>A?.resume?.();
function burst(f,q,dur,g,type='bandpass',at=0){const s=A.createBufferSource();s.buffer=noiseB;const b=A.createBiquadFilter();b.type=type;b.frequency.value=f;b.Q.value=q;const v=A.createGain(),t=A.currentTime+at;v.gain.setValueAtTime(g,t);v.gain.exponentialRampToValueAtTime(.0008,t+dur);s.connect(b);b.connect(v);v.connect(out);s.start(t,Math.random());s.stop(t+dur)}
function tone(f,dur,g,type='sine',at=0,to,dest=out){const o=A.createOscillator(),v=A.createGain(),t=A.currentTime+at;o.type=type;o.frequency.setValueAtTime(f,t);if(to)o.frequency.exponentialRampToValueAtTime(to,t+dur);v.gain.setValueAtTime(.0001,t);v.gain.linearRampToValueAtTime(g,t+.006);v.gain.exponentialRampToValueAtTime(.0008,t+dur);o.connect(v);v.connect(dest);o.start(t);o.stop(t+dur+.02)}
const metal=(b,g,d)=>[1,2.76,5.4,8.1].forEach((m,i)=>tone(b*m*(1+Math.random()*.02),d/(1+i*.5),g/(1+i),'sine'));
export function sfx(k,p=1,vol=1){if(!A||A.state!=='running')return;switch(k){
 case'swing':burst(900*p,1.2,.17,.16);break;case'hit':burst(260*p,.8,.16,.6,'lowpass');tone(130*p,.13,.35,'triangle',0,60);break;
 case'clang':metal(820+Math.random()*160,.13,.35);burst(3600,1,.06,.16);break;case'parry':metal(1320,.17,.7);burst(4800,1,.05,.2);break;case'shield':burst(420,1.2,.14,.55);tone(170,.13,.3,'triangle',0,90);break;
 case'step':burst(520*p,.9,.055,.07*vol);break;case'anvil':metal(1750,.05*vol,.5);burst(3000,1,.03,.05*vol);break;case'fall':burst(170,.6,.35,.6,'lowpass');break;
 case'hoof':burst(300*p,1,.06,.16,'lowpass');burst(900*p,1.4,.03,.05,'bandpass',.07);break;case'horse':for(let i=0;i<5;i++)tone(900-i*110,.12,.05,'sawtooth',i*.07,700-i*120);break;case'horn':[196,294].forEach((f,i)=>tone(f*p,.5,.12,'sawtooth',i*.18));break;
 case'coin':[0,.06,.13].forEach((a,i)=>tone(3100+i*420,.14,.06,'sine',a));break;case'click':tone(680,.05,.05,'triangle');break;case'good':[392,494,587,784].forEach((f,i)=>pluck(f,.12,i*.11));break;
 case'cheer':for(let i=0;i<7;i++)burst(520+Math.random()*900,1.5,1.2+Math.random(),.09,'bandpass',i*.09);break;case'bird':{const f=2300+Math.random()*1700;for(let i=0;i<3+Math.random()*3;i++)tone(f*(1+Math.random()*.15),.08,.017*vol,'sine',i*.11,f*(.8+Math.random()*.5));break}
 case'gull':for(let i=0;i<3;i++)tone(1500-i*60,.16,.02*vol,'triangle',i*.2,1050);break;
 case'cricket':for(let i=0;i<4;i++)tone(4300,.035,.011*vol,'triangle',i*.055);break;case'bark':[0,.2].forEach((a,i)=>{tone(420,.09,.1,'sawtooth',a,210);burst(700,1.2,.08,.1,'bandpass',a)});break;case'goat':for(let i=0;i<7;i++)tone(470+(i%2)*46,.06,.035,'sawtooth',i*.06,430);break;case'hen':for(let i=0;i<4;i++)tone(620+(i===3?260:0),.05,.03,'square',i*.12,520);break;case'flap':for(let i=0;i<9;i++)burst(1500+Math.random()*900,1.3,.05,.07,'bandpass',i*.06);break;case'eat':burst(900,.7,.1,.12);burst(700,.7,.1,.12,'bandpass',.16);break}}
function pluck(f,g,at=0){const v=A.createGain(),t=A.currentTime+at;v.gain.setValueAtTime(0,t);v.gain.linearRampToValueAtTime(g,t+.004);v.gain.exponentialRampToValueAtTime(.0006,t+1.7);v.connect(mus);[1,2,3.01].forEach((m,i)=>{const o=A.createOscillator();o.type=i?'sine':'triangle';o.frequency.value=f*m;const q=A.createGain();q.gain.value=[1,.34,.13][i];o.connect(q);q.connect(v);o.start(t);o.stop(t+1.8)})}
const dor=[0,2,3,5,7,9,10],hz=(n,b)=>b*2**((dor[((n%7)+7)%7]+12*Math.floor(n/7))/12);let mel=4,rest=0;
let tb=0;
// Each kind of place has its own bed of sound: [crowd, water, wind, birds].
const BED={town:[.15,.04,.10,1],city:[.26,.03,.08,.35],port:[.14,.22,.17,.5],camp:[.08,0,.13,.6],mountain:[.02,.05,.24,1],farm:[.02,.02,.10,1.4],forest:[0,.02,.14,1.5],battle:[.34,0,.16,0],tavern:[.24,0,.02,0],temple:[.02,.02,.05,0],room:[.02,0,.03,0],cave:[.01,.05,.08,0]};
export function update(dt){if(!A||A.state!=='running')return;const p=G.player,h=hour(),night=h>20.5||h<5.5,F=G.fight,B=BED[R?.amb]||BED.town;const T=A.currentTime,set=(n,v)=>n.gain.setTargetAtTime(v,T,.6);
 const near=G.actors.reduce((a,q)=>a+(q.npc&&!q.hidden&&Math.hypot(q.x-p.x,q.y-p.y)<9?1:0),0),wet=R?.sea?Math.max(.25,1-Math.max(0,34-p.y)/26):R?.river?Math.max(0,1-Math.abs(p.x-R.river(p.y))/9)*4:1;
 set(wind,B[2]+(R?.indoor?0:G.weather*.12));set(crowd,F?.arena?.30:F?.battle?.34:B[0]*Math.min(1,near/7)*(night&&!R?.indoor?.25:1));set(water,B[1]*wet+(R?.indoor?0:G.weather*.14));
 tb-=dt;if(tb<0){tb=night?.5+Math.random():(1.4+Math.random()*5)/Math.max(.2,B[3]);if(!F&&!G.weather&&B[3]&&!R?.indoor)sfx(R?.amb==='port'&&!night&&Math.random()<.6?'gull':night?'cricket':'bird',1,near>5?.6:1.2)}
 const v=G.actors.find(a=>a.state==='hammer');if(v){const q=(v.anim*1.15+v.seed)%1;if(q<v.lq){const d=Math.hypot(p.x-v.x,p.y-v.y);if(d<12)sfx('anvil',1,1.4*(1-d/12))}v.lq=q}
 // generative lyre: calm in town, sparse at night, driven in combat
 if(T>next){const tempo=F?.21:night?.62:.4,b=F?146.8:night?110:({city:146.8,port:123.5,camp:98,mountain:110,farm:138.6,tavern:155.6,temple:87.3,forest:116.5})[R?.amb]||130.8;next=T+tempo;beat++;if(F){if(beat%4===0)tone(78,.2,.32,'sine',0,46,mus);if(beat%4===2)tone(112,.1,.14,'sine',0,70,mus);if(beat%2===0||Math.random()<.35){mel+=Math.floor(Math.random()*3)-1;mel=Math.max(0,Math.min(9,mel));pluck(hz(mel,b),.11)}}
  else{if(rest>0){rest--;return}if(beat%8===0){pluck(hz(-7,b*2),.12);pluck(hz(-3,b*2),.07,.05)}if(Math.random()<(night?.4:.62)){mel+=[-2,-1,-1,1,1,2][Math.floor(Math.random()*6)];mel=Math.max(0,Math.min(11,mel));pluck(hz(mel,b),.10)}if(beat%48===0)rest=30+Math.floor(Math.random()*40)}}}
