import {G} from '../core/state.js';import {hash,rng} from '../core/math.js';
export const SK=['#c99a74','#b9825c','#d8ae8a','#a87049','#c08d68'],HR=['#2c1c13','#3f2a1b','#5a4029','#221712','#6d5136','#8f8a82','#8f6a3a'];
const T={shoe:'#5a3d26'},P2=Math.PI/2;
const L=(s,h,tunic,o={})=>({...T,skin:SK[s],hair:HR[h],tunic,...o}),W=(s,h,tunic,palla,o={})=>L(s,h,tunic,{longhair:1,long:1,palla,size:.95,bulk:.92,...o}),TG=(s,h,o={})=>L(s,h,'#d9ccb0',{toga:'#ece4d2',...o}),LEG=(s,h,o={})=>L(s,h,'#9a2f26',{cloak:'#97281f',boots:1,bulk:1.05,...o});
// schedule rows: from hour, x, y, facing, activity; 'home' = indoors
const day=(home,work,ev,h0=6.5,h1=18,h2=21.5)=>[[0,...home,0,'home'],[h0,...work],[h1,...(ev||home),...(ev?[]:[0,'home'])],[h2,...home,0,'home']];
const all=(x,y,a,st='idle')=>[[0,x,y,a,st]];
const H={tav:[23.6,21],b1:[24,30.7],b2:[24.3,40.4],ins:[44.6,33],dom:[40,21],med:[32.8,40.4],farm:[9.6,39],lud:[44,57.4],tem:[31.4,21.7],smi:[24.1,27.6]};
const guard=(look,patrol,o={})=>({guard:1,extra:1,look,patrol,...o});
export const PEOPLE={
vibianum:{
 volusius:{look:L(3,1,'#6f5a43',{bald:1,beard:1,bulk:1.13,trim:'#4a3a2a'}),sched:day(H.smi,[25.15,26.35,Math.PI,'hammer'],[22.1,22.3,-P2,'talk'],6,18)},
 fabia:{look:W(0,2,'#8a8f6a','#c08a3f'),sched:day(H.ins,[29,25.1,P2,'sell'],null,6.5,18)},
 velius:{look:L(4,2,'#4f6470',{beard:1,clavi:'#d6c79c',cloak:'#7b3a2e',belly:1.16}),sched:day(H.dom,[33.6,25.1,P2,'sell'],[24.9,22.5,2.6,'talk'],7,18.5)},
 cornelia:{look:W(2,0,'#9a4b38','#d8c59a'),sched:[[0,...H.tav,0,'home'],[7,22.1,21.1,1.4,'idle'],[24,...H.tav,0,'home']]},
 attius:{look:L(1,2,'#a08a5f',{beard:1}),sched:day(H.b2,[19.9,21.05,P2,'sit'],null,9,23,23.5)},
 scantius:{look:L(4,5,'#7b2d26',{clavi:'#d9b765',cloak:'#40353a',belly:1.2,scar:1}),sched:day(H.lud,[47.6,54.2,2.4,'idle'],null,7,19)},
 philon:{look:L(0,5,'#d8cfb8',{beard:1,long:1,palla:'#5d7467'}),sched:day(H.med,[33.2,41.5,.8,'idle'],null,6.5,20)},
 publius:{look:TG(2,5,{stripe:'#7a2438',wreath:1}),sched:day(H.tem,[31.4,21.75,P2,'pray'],null,6,17.5)},
 decimus:{look:L(1,1,'#97835a',{beard:1,bulk:1.05}),sched:day(H.farm,[10.9,39.9,.9,'idle'],null,5.5,18.5)},
 eutych:{on:S=>(S.q.murder||0)>0&&S.q.murder!==5&&!(S.q.murder===6),look:L(1,0,'#59666c',{beard:0,cloak:'#6d5a3c'}),sched:day(H.ins,[33,31.2,2.4,'idle'],[24.9,24.2,2.6,'talk'],7,18.5)},
 clothv:{look:W(4,1,'#5f7a6a','#d8c59a'),sched:day(H.ins,[36.7,28.1,P2,'sell'],null,7,18)},
 guard1:guard(L(4,1,'#8f2f26',{cloak:'#8e2a22',boots:1}),[[26.4,34.6],[36.6,34.4],[39.2,29],[39.2,22.4],[27,22.3],[24.3,28.6]]),
 guard2:{guard:1,extra:1,look:L(3,0,'#8f2f26',{beard:1,cloak:'#8e2a22',boots:1}),sched:all(53,33.5,2.3,'guard')},
 guard3:guard(LEG(1,2),[[19.5,34.2],[33,33.8],[31.2,24.6],[33,33.8],[48,34.2]],{legion:1}),
 guard4:guard(LEG(3,1),[[20.2,35],[33.4,34.8],[32,25.1],[33.4,34.8],[48.6,35]],{legion:1}),
 farmer1:{extra:1,look:L(3,0,'#b39c6c'),sched:day(H.farm,[8.2,45.3,.6,'hoe'],null,6,18)},
 farmer2:{extra:1,look:L(1,4,'#8f8058',{beard:1}),sched:day(H.farm,[10.2,48.4,2.1,'hoe'],null,6.3,18.2)},
 glad1:{extra:1,look:L(1,0,'#6d5a3f',{bare:1,bulk:1.12}),sched:day(H.lud,[46.2,56.9,-.1,'train'],null,7,17)},
 glad2:{extra:1,look:L(3,1,'#7a3328',{bare:1,bulk:1.1,strap:1}),sched:day(H.lud,[48,57.8,-.5,'train'],null,7,17)}},
'vibianum:tavern':{pallant:{comp:1,look:L(3,5,'#8a3a2e',{boots:1,beard:1,scar:1,bulk:1.1}),sched:all(9.3,8.1,-P2,'sit')},board:{prop:1,sched:all(4.2,9.6,0)}},
'vibianum:domus':{helvius:{look:TG(4,5,{stripe:'#7a2438',belly:1.12}),sched:all(8.4,11.6,P2,'idle')}},
roma:{
 cicero:{hist:1,when:[[60,1,1,51,5,1],[49,1,4,49,6,7],[47,10,1,43,1,1]],look:TG(0,5,{stripe:'#7a2438',belly:1.06}),sched:day([48.8,21],[43.2,30.2,2.4,'talk'],null,8,17)},
 cato:{hist:1,when:[[60,1,1,49,1,17]],look:TG(4,1,{stripe:'#7a2438',beard:1,shoe:'#c08d68'}),sched:day([25.5,21],[40,28.4,P2,'idle'],null,7,16)},
 clodius:{hist:1,when:[[60,1,1,52,1,18]],look:TG(2,0,{}),sched:day([46.4,56.6],[51.2,48.4,2.4,'talk'],null,9,20)},
 milo:{hist:1,when:[[60,1,1,52,4,8]],look:TG(1,1,{beard:1,bulk:1.1}),sched:day([25.5,21],[27.4,30,.4,'idle'],null,9,18)},
 brutus:{hist:1,when:[[60,1,1,53,2,1],[52,3,1,49,1,17],[45,4,1,44,4,12]],look:TG(2,0,{}),sched:day([48.8,21],[46.4,24.6,2,'idle'],null,8,17)},
 antony:{hist:1,when:[[50,9,1,49,1,7],[47,10,1,43,1,1]],look:TG(1,0,{beard:1,bulk:1.14}),sched:day([46.4,56.6],[35,40,-.6,'talk'],null,10,20)},
 caesarr:{hist:1,who:'caesar',when:[[46,8,1,44,3,15]],saved:1,look:TG(2,5,{stripe:'#7a2438',wreath:1,bald:1}),sched:day([48.8,21],[41,24.4,P2,'idle'],null,8,17)},
 licinia:{look:W(2,5,'#3a3230','#5a4a5a',{}),sched:day([48.8,21],[45.4,30.6,2.2,'idle'],null,8,18)},
 pullus:{on:S=>[undefined,0,3].includes(S.q.bird),look:L(0,1,'#a28a55',{size:.7,bulk:.8}),sched:day([46.4,56.6],[47.6,47.6,.4,'idle'],null,7,21)},
 argent:{look:L(4,2,'#6d6a52',{clavi:'#d6c79c',belly:1.1,beard:1}),sched:day([63.4,30],[24.6,34,0,'sell'],null,7,18)},
 clothr:{look:W(0,1,'#7a4a6a','#d6c79c'),sched:day([63.4,30],[35.5,36.9,P2,'sell'],null,7,18)},
 foodr:{look:L(1,0,'#a28a55'),sched:day([63.4,30],[39.3,36.9,P2,'sell'],null,6,18)},
 goodsr:{look:L(3,1,'#3f5a58',{beard:1,cloak:'#5f2a44'}),sched:day([63.4,30],[43,36.9,P2,'sell'],null,7,18)},
 smithr:{look:L(3,0,'#6f5a43',{beard:1,bulk:1.15}),sched:day([50,60.4],[50.2,61.6,0,'hammer'],null,7,18)},
 editor:{look:L(0,5,'#7b2d26',{clavi:'#d9b765',cloak:'#40353a',belly:1.2}),sched:day([50,60.4],[32,65.8,-P2,'idle'],null,7,18.5)},
 groom:{look:L(4,2,'#8a5b45'),sched:day([50,58.4],[64.6,45,2.6,'idle'],null,7,19)},
 medicr:{look:L(0,5,'#d8cfb8',{beard:1,long:1,palla:'#5d6a74'}),sched:day([64,37],[64.4,36.4,.4,'idle'],null,7,20)},
 lictor1:guard(L(1,1,'#8f2f26',{cloak:'#6d211b',boots:1}),[[30,24],[46,24],[49,34],[48,44],[28,44],[25,34]]),lictor2:guard(L(3,0,'#8f2f26',{cloak:'#6d211b',boots:1}),[[52,40],[52,48],[41,47],[41,58],[52,60]]),
 thug1:{extra:1,look:L(3,0,'#6f6246',{beard:1,scar:1}),sched:day([46.4,56.6],[50.1,49,0,'talk'],null,9,22)},thug2:{extra:1,look:L(1,1,'#7a4a3a',{bulk:1.1}),sched:day([46.4,56.6],[52.6,48.8,2.8,'idle'],null,9,22)}},
'roma:tavern':{innr:{look:L(4,2,'#8a5b45',{belly:1.2}),sched:all(5.4,4.5,P2,'idle')},norbanus:{comp:1,look:TG(2,4,{}),sched:all(11.9,8.1,-P2,'sit')},board:{prop:1,sched:all(4.2,9.6,0)}},
'roma:curia':{senator1:{extra:1,look:TG(4,5,{stripe:'#7a2438',bald:1}),sched:all(6.4,7,-.4,'talk')},senator2:{extra:1,look:TG(0,5,{stripe:'#7a2438'}),sched:all(8.2,6.6,2.6,'talk')},princeps:{look:TG(2,5,{stripe:'#7a2438',belly:1.1}),sched:all(11.6,6.4,2.2,'idle')}},
'roma:domus':{pompey:{hist:1,when:[[60,1,1,49,1,17]],look:TG(2,5,{stripe:'#7a2438',belly:1.12,bulk:1.06}),sched:all(8.6,11.8,P2,'idle')},pguard:{guard:1,extra:1,look:LEG(1,1),sched:all(12.6,10.4,2.4,'guard')}},
'roma:carcer':{jailer:{look:L(3,0,'#5a4a3a',{beard:1,bulk:1.15}),sched:all(9.6,5.2,P2,'idle')}},
capua:{
 vettius:{look:L(4,5,'#5f2a44',{clavi:'#d9b765',belly:1.2,cloak:'#40353a'}),sched:day([23,48],[25,43.6,2.8,'idle'],null,7,20)},
 doctore:{look:L(3,1,'#6d5a3f',{bare:1,scar:1,bulk:1.15,beard:1}),sched:day([11,37],[16,38.6,-.4,'idle'],null,6.5,18)},
 duvius:{comp:1,look:L(2,6,'#6d2f28',{bare:1,beard:1,bulk:1.18,size:1.04}),sched:day([11,37],[19.4,41.6,-.6,'train'],null,7,18)},
 cglad1:{extra:1,look:L(1,0,'#7a3328',{bare:1,bulk:1.1,manica:1}),sched:day([11,37],[15,32.1,-1.4,'train'],null,7,17)},cglad2:{extra:1,look:L(3,3,'#3f5a58',{bare:1,bulk:1.06}),sched:day([11,37],[19.5,33.6,-2,'train'],null,7,17)},cglad3:{extra:1,look:L(0,2,'#6d5a3f',{bare:1}),sched:day([11,37],[14.9,37,-1.2,'train'],null,7,17)},
 seia:{look:W(0,3,'#7a4a6a','#d6b98c'),sched:day([44.4,18],[32.4,26.9,P2,'sell'],null,7,18)},foodc:{look:L(1,2,'#a28a55'),sched:day([44.4,18],[36,26.9,P2,'sell'],null,7,18)},smithc:{look:L(3,0,'#6f5a43',{bulk:1.14,beard:1}),sched:day([44.4,18],[39.6,26.9,P2,'sell'],null,7,18)},clothc:{look:W(2,1,'#8a8f6a','#7b3a2e'),sched:day([44.4,18],[43.2,26.9,P2,'sell'],null,7,18)},
 ennia:{on:S=>S.q.glass===1||S.q.glass===5||S.q.glass===6,look:W(2,3,'#6e7564','#d8c59a'),sched:day([23.4,17],[27.2,38.6,2.6,'idle'],null,7,20)},
 agent:{look:TG(4,2,{belly:1.1}),sched:day([23.4,17],[34,22,2.6,'idle'],null,8,18)},groomc:{look:L(1,0,'#8a5b45'),sched:day([55.6,21],[51.6,24.9,2.8,'idle'],null,7,19)},medicc:{look:L(0,5,'#d8cfb8',{beard:1,long:1,palla:'#5d7467'}),sched:day([23.4,17],[25.4,19,.8,'idle'],null,7,20)},
 cguard1:guard(L(4,1,'#8f2f26',{cloak:'#8e2a22',boots:1}),[[28,20],[28,30],[40,25],[48,24.6],[16,24.6]]),cguard2:guard(L(1,0,'#8f2f26',{cloak:'#8e2a22',boots:1}),[[30,33.6],[31,50],[40,50.4],[28,52]])},
'capua:tavern':{innc:{look:W(1,2,'#9a4b38','#cbbd9e',{belly:1.1}),sched:all(5.4,4.5,P2,'idle')},board:{prop:1,sched:all(4.2,9.6,0)}},
puteoli:{
 vestorius:{hist:1,look:TG(4,5,{belly:1.16}),sched:day([43.8,21],[29.4,30.4,2.4,'idle'],null,8,18)},nikanor:{look:L(3,0,'#4f6470',{beard:1,cloak:'#8a6a3a'}),sched:day([35.4,39],[35.4,47.2,-P2,'idle'],null,6,20)},
 iris:{comp:1,look:W(1,0,'#5a3b3a','#6d5a3c',{size:.93,long:0,hem:.3}),sched:[[0,47.6,34.4,2.2,'idle'],[8,39.4,32.2,2.4,'idle'],[18,47.6,34.4,2.2,'idle']]},
 fisher:{look:L(3,4,'#7a6f56',{beard:1}),sched:day([13.6,30],[8,32,1.2,'use'],null,5,19)},foodp:{look:W(0,2,'#8a8f6a','#c08a3f'),sched:day([52,21],[32,26.4,P2,'sell'],null,6,18)},spicep:{look:L(3,3,'#8a3a2e',{beard:1,long:1,palla:'#d6b254'}),sched:day([52,21],[35.6,26.4,P2,'sell'],null,7,18)},glassp:{look:L(1,3,'#3f5a58',{beard:1}),sched:day([52,21],[39.2,26.4,P2,'sell'],null,7,18)},
 porter1:{extra:1,look:L(3,0,'#b39c6c'),sched:day([20.6,29],[24.6,35.4,.4,'use'],null,6,18)},porter2:{extra:1,look:L(1,4,'#8f8058'),sched:day([20.6,29],[35.8,43,1.6,'use'],null,6,18)},
 pguard1:guard(L(4,1,'#8f2f26',{cloak:'#8e2a22',boots:1}),[[28,30],[30,35],[44,35],[54,35],[28,24],[14,24]]),pguard2:guard(L(1,0,'#8f2f26',{cloak:'#8e2a22',boots:1}),[[15,35.6],[26,35.6],[28,20],[50,24]])},
'puteoli:tavern':{innp:{look:L(3,3,'#4f6470',{beard:1,belly:1.15}),sched:all(5.4,4.5,P2,'idle')},board:{prop:1,sched:all(4.2,9.6,0)}},
castra:{
 tillius:{look:LEG(1,5,{scar:1,bulk:1.14}),armor:'cardio',helmet:'galea_sam',sched:day([22,23],[31.6,31.8,-2,'idle'],null,5.5,21)},varius:{look:LEG(2,0,{}),armor:'lorica_off',sched:day([30,22],[28,26.6,.8,'idle'],null,7,21)},
 quarter:{look:LEG(4,5,{belly:1.15,cloak:null}),sched:day([18,24.4],[21.4,25.6,.8,'idle'],null,6,20)},
 caesar:{hist:1,when:[[53,12,10,52,2,10],[50,10,15,49,1,12]],look:L(2,5,'#8d1f2a',{cloak:'#7a1230',bald:1,boots:1}),armor:'lorica_off',sched:day([30,22],[31.2,25.4,1.2,'idle'],null,7,22)},
 smithl:{look:L(3,0,'#6f5a43',{bulk:1.12,beard:1}),sched:day([44,30],[46.9,32.8,Math.PI,'hammer'],null,6,19)},lsurgeon:{look:L(0,5,'#d8cfb8',{beard:1,palla:'#7b3a2e',long:1}),sched:day([18,24.4],[24.8,26.8,.8,'idle'],null,6,21)},
 ...Object.fromEntries([0,1,2,3,4,5].map(i=>['leg'+i,{extra:1,legion:1,drill:1,look:LEG(i%5,i%4,{cloak:null}),armor:'hamata',helmet:'galea',shield:'scutum',sched:day([22,36],[36.4+(i%3)*3,37.4+Math.floor(i/3)*4.4,-1.6,'train'],[14.6+(i%3)*1.2,33.9,-1.2,'talk'],6,17.5,22)}])),
 lguard1:guard(LEG(4,1),[[30,46],[30,33],[30,46]],{legion:1}),lguard2:{guard:1,legion:1,extra:1,look:LEG(1,1),sched:all(28.4,49.2,P2,'guard')},lguard3:{guard:1,legion:1,extra:1,look:LEG(3,0),sched:all(31.6,49.2,P2,'guard')}},
montes:{
 papius:{look:L(1,5,'#7d6a4a',{beard:1,cloak:'#5a4a33'}),sched:day([25.4,25],[30,31.2,.6,'idle'],null,6,20)},sabina:{comp:1,look:W(0,1,'#6f6246','#5a4a33',{long:0,hem:.32,palla:null,boots:1}),sched:day([24,36.6],[36.6,34.6,-2.4,'idle'],null,5.5,20)},
 lupus:{on:S=>S.q.wolf===1,look:L(2,4,'#9a2f26',{cloak:'#4a4038',boots:1,size:.94,bulk:.9}),sched:all(8.6,20.4,.6,'sit')},
 breeder:{look:L(3,4,'#8a5b45',{beard:1}),sched:day([50.6,24],[46.6,28.4,2,'idle'],null,6,20)},hiller:{look:W(4,5,'#8a7a5c','#6f6246'),sched:day([34.4,24.6],[33.4,27.2,1.2,'sell'],null,6,20)},shepherd:{extra:1,look:L(1,2,'#a2927a',{cloak:'#7d6a4a'}),sched:day([33.4,38],[39.4,42,1,'idle'],null,5,20)},woodman:{extra:1,look:L(3,1,'#7a6f56',{beard:1,bulk:1.1}),sched:day([25.4,25],[22,31,-2.4,'hoe'],null,6,18)}},
'montes:tavern':{innm:{look:W(4,5,'#7d6a4a','#6f6246'),sched:all(5.4,4.5,P2,'idle')},board:{prop:1,sched:all(4.2,9.6,0)}},
villa:{
 stichus:{look:L(4,2,'#6d6a52',{beard:1}),sched:day([44.8,20],[27,21.6,.8,'idle'],null,5.5,20)},vint1:{extra:1,look:L(3,0,'#b39c6c'),sched:day([44.8,20],[11,31,.4,'hoe'],null,6,18)},vint2:{extra:1,look:L(1,4,'#8f8058'),sched:day([44.8,20],[33,34.6,2,'hoe'],null,6,18)},vint3:{extra:1,look:W(0,2,'#8a8f6a','#c08a3f'),sched:day([44.8,20],[20,38.2,1,'use'],null,6,18)},press:{extra:1,look:L(1,1,'#7a4c3a',{beard:1}),sched:day([44.8,20],[41.6,16,P2,'use'],null,6,18)}},

bibracte:{
 diviciac:{hist:1,look:L(2,5,'#e6dfcc',{beard:1,long:1,cloak:'#e9e4d6',trim:'#8c6a2e'}),sched:day([34,25],[32.6,27.2,1.2,'idle'],[15.2,16.2,-2.4,'idle'],6,16,21)},
 nantia:{look:W(2,6,'#5f7a4a','#8a3b2c'),sched:day([22.4,25],[27,25.8,P2,'sell'],null,6,18)},smithg:{look:L(2,6,'#7a5a3a',{beard:1,bulk:1.15,boots:1}),sched:day([22.4,25],[18,28.4,-P2,'hammer'],null,6,19)},
 umbrenus:{look:L(4,2,'#4f6470',{clavi:'#d6c79c',cloak:'#7b3a2e',belly:1.2}),sched:day([50.4,27],[45.4,28.6,2.6,'idle'],null,7,19)},medicg:{look:W(2,5,'#6f6246','#5a6a44'),sched:day([25.8,43.4],[24.6,34.2,.4,'idle'],null,6,20)},
 segor:{on:S=>S.q.oath===3||S.q.oath===4,look:L(2,6,'#8a5b45',{size:.78,bulk:.84}),sched:day([34,25],[29.4,33.4,.6,'idle'],null,7,20)},
 eponina:{comp:1,look:W(2,6,'#8a3b2c','#4f6a5c',{long:0,hem:.34,palla:null,boots:1,cloak:'#4f6470'}),sched:day([22.4,25],[42.4,31.6,2.2,'idle'],null,6,21)},
 gwar1:{extra:1,look:L(2,6,'#4f6a5c',{beard:1,cloak:'#8a3b2c',boots:1}),armor:'hamata',sched:day([34,25],[29.4,26,1.4,'idle'],null,6,21)},gwar2:{extra:1,look:L(2,1,'#7c4a3a',{beard:1,cloak:'#4f6470',boots:1}),sched:day([34,25],[39.4,25.8,1.8,'idle'],null,6,21)},
 gguard1:guard(L(2,6,'#6d5a3c',{beard:1,cloak:'#5a6a44',boots:1}),[[49,29.4],[36,30],[28,31],[17,30]])},
'bibracte:tavern':{inng:{look:L(2,6,'#8a5b45',{beard:1,belly:1.1}),sched:all(5.4,4.5,P2,'idle')},board:{prop:1,sched:all(4.2,9.6,0)}},
athenae:{
 philost:{look:L(0,5,'#d9d0b8',{beard:1,palla:'#8f8a78',long:1}),sched:day([44,33.8],[37,18,.9,'idle'],null,7,19)},praxias:{look:L(3,1,'#a08a5f',{beard:1}),sched:day([47.6,29.6],[46.4,23.2,.2,'hammer'],null,6.5,19)},
 avianius:{look:TG(4,2,{belly:1.12}),sched:day([44,33.8],[33.4,25.4,1.2,'idle'],null,8,18.5)},lysis:{look:L(0,2,'#e4dcc6',{beard:1,palla:'#6d3a5a',long:1}),sched:day([20,33.4],[25.6,22.6,.8,'idle'],null,8,18)},
 kleon:{look:L(3,0,'#8a5b45',{beard:1}),sched:day([50.4,29],[34,26.8,P2,'sell'],null,6,18)},myrrine:{look:W(0,1,'#8a8f6a','#5b7a86'),sched:day([20,33.4],[38,26.8,P2,'sell'],null,6,18)},clotha:{look:W(1,0,'#8b5a86','#d8c59a'),sched:day([44,33.8],[42,26.8,P2,'sell'],null,6.5,18)},
 asklep:{look:L(0,5,'#e2dac4',{beard:1,long:1}),sched:day([15,30.4],[16.4,31.2,.4,'idle'],null,6,21)},phormion:{look:L(3,4,'#4f6470',{beard:1,cloak:'#6d5a3c'}),sched:day([31.4,43],[29.4,47,P2,'idle'],null,5.5,21)},
 theron:{comp:1,look:L(0,5,'#6d7a86',{beard:1,palla:'#c2ab85',long:1}),sched:day([31.4,43],[31.4,40.4,-2,'idle'],null,7,20)},
 pupil1:{extra:1,look:L(0,1,'#cbbd9e',{palla:'#7b6a4a'}),sched:day([44,33.8],[38.4,18.8,-2.6,'idle'],null,8,18)},pupil2:{extra:1,look:L(3,0,'#b79d74',{}),sched:day([44,33.8],[37.8,17.3,1.6,'sit'],null,8,18)},
 aguard1:guard(L(3,1,'#8f8a78',{cloak:'#4f5f6d',boots:1}),[[28.6,40],[28.6,24],[22,28],[44,31]])},
'athenae:tavern':{inna:{look:W(0,0,'#8c4a6a','#d8c59a'),sched:all(5.4,4.5,P2,'idle')},board:{prop:1,sched:all(4.2,9.6,0)}},
alexandria:{
 cleopatra:{hist:1,when:[[51,3,20,49,9,1],[47,1,15,46,6,1]],look:W(0,0,'#ece2c8','#7a1f4a',{trim:'#d9b365'}),sched:day([37,15.4],[37,16.4,P2,'idle'],null,9,17)},
 ammon:{look:L(3,5,'#e4dcc6',{beard:1,palla:'#5a6f7a',long:1}),sched:day([23,25],[18.6,17.4,P2,'idle'],null,7,20)},petos:{look:L(3,3,'#efe8d6',{bald:1,long:1,palla:'#cbb88a'}),sched:day([37,15.4],[35.4,16.6,.9,'idle'],null,5.5,20)},
 fadius:{look:LEG(1,5,{scar:1}),armor:'cardio',sched:day([48,25],[43.6,27.4,2.4,'idle'],null,7,21)},heras:{look:W(1,1,'#d8cfb8','#5a7566'),sched:day([20.4,33],[21,35,.2,'idle'],null,6,21)},
 spicex:{look:L(1,3,'#8a3a2e',{beard:1,long:1,palla:'#c79a4b'}),sched:day([37,37.4],[32.6,29,P2,'sell'],null,6,18.5)},glassx:{look:L(3,0,'#3f6b7c',{beard:1,cloak:'#c9a25c'}),sched:day([48,25],[26,29,P2,'sell'],null,6,18.5)},foodx:{look:W(1,3,'#b79d74','#3f6b7c'),sched:day([23,25],[23,29,P2,'sell'],null,6,18)},clothx:{look:W(3,0,'#c9a25c','#7a1f4a'),sched:day([37,37.4],[43,29,P2,'sell'],null,6,18)},
 paser:{comp:1,look:L(3,3,'#3f6b7c',{bald:1,cloak:'#c9a25c'}),sched:day([27.6,40],[26.6,42,1.2,'idle'],null,6,21.5)},
 capx:{look:L(3,4,'#6e7564',{beard:1,cloak:'#8a3a2e'}),sched:day([27.6,40],[22,47,P2,'idle'],null,5.5,21)},porterx:{extra:1,look:L(1,3,'#cbbd9e'),sched:day([44,38.4],[37,41.4,.4,'use'],null,6,18)},
 xguard1:guard(L(1,3,'#e4dcc6',{cloak:'#3f6474',boots:1}),[[29,38],[29,27],[14,27],[44,27]]),xguard2:guard(L(3,0,'#e4dcc6',{cloak:'#3f6474',boots:1}),[[30,41.4],[46,41.6],[14.6,41.6]])},
'alexandria:tavern':{innx:{look:L(3,3,'#8a3a2e',{beard:1,belly:1.1}),sched:all(5.4,4.5,P2,'idle')},board:{prop:1,sched:all(4.2,9.6,0)}},
};
// Anonymous townsfolk: number, meeting places, homes.
export const CROWD={
 vibianum:{n:10,homes:[H.ins,H.dom,H.b1,H.b2,H.ins,H.dom,H.ins,H.b1,H.ins,H.b2],spots:[[27.4,28],[31,28.4],[34.6,31.4],[36.4,31],[28,32],[29.2,31.3],[33.6,27.4],[29.2,27.4],[26,22.4],[35.4,22.4],[38.8,30.6],[32,34.4],[22,34.5],[43,34.6],[36.6,30.3],[24.4,33]]},
 roma:{n:22,toga:.34,homes:[[63.4,30],[59.4,43],[46.4,55.6],[49.6,60],[57.4,56],[63.4,61]],spots:[[28,28],[32,30],[36,33],[42,33],[46,31],[29,36],[33,40],[38,43],[45,40],[37,46.8],[30,47],[46,47],[52,30],[52,54],[45,56.6],[51,58],[26,22.4],[37,22],[48,22.4],[21.6,34],[24.4,28],[56,46.6],[41,60]]},
 capua:{n:13,toga:.2,homes:[[44.4,18],[23.4,17],[15,17.4],[55.6,21]],spots:[[33,29.6],[37,30],[41,29.4],[45,30],[28,28],[28,21],[33,21],[38,22],[44,20],[20,22],[14,21],[30,34],[36,50],[43,50.4],[28,14]]},
 puteoli:{n:14,toga:.1,homes:[[52,21],[20.6,29],[15,22],[43.8,21]],spots:[[32,28.8],[36,29],[40,28.8],[34,31.6],[30,34.4],[41,35],[50,35],[21,35],[16,35.6],[28,27],[28,20],[22,24],[44,24],[35.4,41],[18.6,41],[35,49]]},
 castra:{n:0,homes:[],spots:[]},montes:{n:5,homes:[[25.4,25],[24,36.6],[33.4,38]],spots:[[26,31],[29,32.6],[31,34],[24.6,33],[36,32],[29.4,29],[22,33]]},villa:{n:0,homes:[],spots:[]},
 bibracte:{n:9,homes:[[22.4,25],[25.8,43.4],[39.6,42],[50.4,27]],spots:[[27,28],[30.6,28],[34,29],[37.6,28.6],[31,32],[34.4,33.4],[25,32],[28,34.4],[39,32],[20,30.6],[44,30.4]]},
 athenae:{n:14,homes:[[20,33.4],[44,33.8],[50.4,29],[31.4,43]],spots:[[29,26],[33.6,22],[38,22.6],[43,23],[30,30],[36,30],[42,30.4],[24,25],[22,30],[28,20],[34,18.6],[43,18],[28.6,34],[28.6,39],[40,39.4]]},
 alexandria:{n:17,homes:[[23,25],[48,25],[37,37.4],[20.4,33],[44,38.4]],spots:[[29,30],[24,27],[18,27.4],[33,27],[38,26.6],[44,28],[50,27],[29,35],[29,20],[37,22],[35,39.6],[42,41.4],[22,41.6],[16,18.6],[23,18.4],[36.6,24.4],[29,12]]},
 'bibracte:tavern':{n:4,sit:[[9.8,6.1],[7.2,8.6],[12.4,7.8],[10.6,9.8]]},'athenae:tavern':{n:4,sit:[[9.8,6.1],[7.2,8.6],[12.4,7.8],[6.2,10]]},'alexandria:tavern':{n:4,sit:[[9.8,6.1],[7.2,8.6],[12.4,7.8],[10.6,9.8]]},
 'vibianum:tavern':{n:3,sit:[[9.8,7.3],[12.4,7.8],[7.2,8.6]]},'roma:tavern':{n:4,sit:[[9.8,6.1],[7.2,8.6],[12.6,7],[6.2,10]]},'capua:tavern':{n:4,sit:[[9.8,6.1],[7.2,8.6],[12.4,7.8],[10.6,9.8]]},'puteoli:tavern':{n:4,sit:[[9.8,6.1],[7.2,8.6],[12.4,7.8],[6.2,10]]},'montes:tavern':{n:2,sit:[[9.8,6.1],[7.2,8.6]]},
};
const tun=['#b79d74','#8a5b45','#6e7564','#c2ab85','#7c4a3a','#a28a55','#59666c','#cbbd9e'];
const NM=['Lucius','Gaius','Quintus','Sextus','Titus','Gnaeus','Spurius','Manius','Numerius','Servius'],NF=['Livia','Claudia','Aurelia','Valeria','Pompeia','Tullia','Caecilia','Octavia','Rufina','Marcia'],GN=['Vibius','Pontius','Magius','Decius','Blossius','Calavius','Gavius','Statius','Herennius','Ofillius','Satrius','Trebius'];
// Names and dress of other lands: [men, women, second part, tunics].
const FOLK={bibracte:[['Cotus','Viridos','Eporix','Lucterios','Cavaros','Segomaros','Dubnos','Critognatos','Drappes','Adbucillos'],['Nemeta','Epona','Belisama','Suadugena','Carata','Vindona','Litugena','Boudilla','Senila','Matugena'],null,['#4f6a5c','#8a3b2c','#5f7a4a','#7c5a3a','#4f6470','#a07a3a','#6d5a3c','#8a5b45']],athenae:[['Nikias','Timon','Lykon','Demeas','Sosias','Kallias','Menon','Xenon','Dion','Philon'],['Chloe','Lysilla','Phano','Doris','Melitta','Rhode','Theano','Kleio','Glykera','Eirene'],null,['#e4dcc6','#d8c7a5','#b79d74','#cbbd9e','#8f8a78','#a5533d','#6d7a86','#c2ab85']],alexandria:[['Ptolemaios','Horos','Pasion','Isidoros','Paneb','Harpalos','Demetrios','Serapion','Yakob','Apion'],['Berenike','Isias','Tausert','Arsinoe','Miriam','Senosiris','Thermouthis','Philotera','Tamit','Apollonia'],null,['#efe6d0','#e4dcc6','#c9a25c','#3f6b7c','#d8c7a5','#8a3a2e','#cbbd9e','#7a8f86']]};
export function crowdDef(key,i){const d=romanDef(key,i),K=key.split(':')[0],F=FOLK[K];if(!F)return d;const h=(i*7+3)%10,l=d.look;d.name=F[d.female?1:0][h];l.toga=null;l.stripe=null;l.tunic=F[3][(i*5+2)%8];if(l.palla)l.palla=F[3][(i*3+5)%8];if(K==='bibracte'){l.skin=SK[2];l.hair=['#8f6a3a','#a5763f','#6d5136','#8a4a24'][i%4];l.boots=1;if(!d.female&&l.size!==.72)l.beard=i%3?1:0;if(l.cloak||i%2)l.cloak=F[3][(i*3+1)%8]}else if(K==='alexandria'){l.skin=SK[[1,3,0,3,4][i%5]];l.hair=HR[i%3];if(!d.female&&i%4===0)l.bald=1}else if(!d.female&&i%2)l.palla=F[3][(i+4)%8];return d}
function romanDef(key,i){const C=CROWD[key],r=rng(i*77+key.length*131+key.charCodeAt(0)*7+(G.S.dead['c:'+key+i]||0)*991),f=r()<.36,toga=!f&&r()<(C.toga||.12),child=!C.sit&&r()<.1;
 return{cit:1,female:f,name:(f?NF:NM)[Math.floor(r()*10)]+(f?'':' '+GN[Math.floor(r()*12)]),home:C.homes?.[i%C.homes.length],spots:C.spots,sit:C.sit?.[i],h0:6.4+r()*2.2,h1:17.6+r()*3.4,look:{...T,skin:SK[Math.floor(r()*5)],hair:HR[Math.floor(r()*6)],tunic:tun[Math.floor(r()*8)],trim:r()<.4?'#7d2f25':null,...(f?{long:1,longhair:1,palla:tun[Math.floor(r()*8)],size:.94,bulk:.9}:toga?{toga:'#e9e0cc',stripe:r()<.2?'#7a2438':null}:{beard:r()<.5,cloak:r()<.3?'#6d5a3c':null,bulk:.94+r()*.14}),...(child?{size:.72,bulk:.8,toga:null,beard:0}:{})}}}
