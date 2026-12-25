// Road network drawn as a schematic itinerary, the way Romans themselves mapped roads. Distances in kilometres.
export const NODES={bibracte:[11,12],castra:[55,10],roma:[33,33],montes:[64.7,43],villa:[29.3,54],vibianum:[49.7,61],capua:[58.7,74],puteoli:[38.3,86],athenae:[87,48],alexandria:[84,92]};
// Lands beyond the sea have no road home.
export const OVERSEAS=['athenae','alexandria'];
export const ROUTES=[['roma','castra',360,'hill'],['roma','villa',175,'wood'],['villa','vibianum',22,'wood'],['vibianum','capua',24,'wood'],['capua','puteoli',36,'coast'],['villa','puteoli',48,'coast'],['capua','montes',62,'hill'],['vibianum','montes',58,'hill'],['roma','montes',190,'hill'],['puteoli','roma',230,'sea'],['castra','bibracte',430,'hill'],['puteoli','athenae',1290,'sea'],['puteoli','alexandria',1900,'sea'],['athenae','alexandria',960,'sea']];
export const SPEED={foot:32,horse:60,sea:120};
export function route(a,b,sea){const D={[a]:0},from={},todo=new Set(Object.keys(NODES));const E=ROUTES.filter(r=>sea||r[3]!=='sea');while(todo.size){let u=null;for(const k of todo)if(D[k]!=null&&(u==null||D[k]<D[u]))u=k;if(u==null||u===b)break;todo.delete(u);for(const[p,q,km,th]of E){const v=p===u?q:q===u?p:null;if(!v||!todo.has(v))continue;const c=D[u]+km*(th==='sea'?.25:1);if(D[v]==null||c<D[v]){D[v]=c;from[v]=[u,km,th]}}}const legs=[];let v=b;while(v!==a){const f=from[v];if(!f)return null;legs.unshift({from:f[0],to:v,km:f[1],theme:f[2]});v=f[0]}return legs}
// Ordinary price level of every ware by region: production is cheap, distance is dear.
export const PRICE={
 vibianum:{wine:.8,oil:.8,grain:.9,wool:1,pottery:1.1,garum:1.25,perfume:1.2,spice:1.4,iron:1.2,timber:.9,salt:1.1,glass:1.3},
 roma:{wine:1.45,oil:1.4,grain:1.35,wool:1.35,pottery:1.3,garum:1.5,perfume:1.55,spice:1.45,iron:1.2,timber:1.5,salt:1.05,glass:1.45},
 capua:{wine:1,oil:.95,grain:1,wool:1.1,pottery:.75,garum:1.1,perfume:.65,spice:1.2,iron:1,timber:1.1,salt:1.1,glass:1.15},
 puteoli:{wine:1.1,oil:1.05,grain:.7,wool:1.2,pottery:1,garum:.6,perfume:1.1,spice:.65,iron:.75,timber:1.2,salt:.7,glass:.6},
 castra:{wine:1.8,oil:1.6,grain:1.3,wool:1.5,pottery:1.3,garum:1.8,perfume:1,spice:1.5,iron:1.5,timber:.8,salt:1.2,glass:1.2},
 montes:{wine:1.4,oil:1.4,grain:1.3,wool:.55,pottery:1.3,garum:1.6,perfume:1,spice:1.5,iron:1.3,timber:.5,salt:1.6,glass:1.4},
 villa:{wine:.6,oil:.75,grain:.85,wool:1,pottery:1.1,garum:1.3,perfume:1.2,spice:1.5,iron:1.3,timber:.8,salt:1.2,glass:1.4},
 bibracte:{wine:2.7,oil:2.2,grain:1.2,wool:.6,pottery:1.7,garum:2.2,perfume:1.7,spice:2,iron:.6,timber:.45,salt:1.1,glass:2.1},
 athenae:{wine:1,oil:.6,grain:1.75,wool:1.2,pottery:.55,garum:1.2,perfume:1,spice:1,iron:1.3,timber:1.6,salt:.8,glass:1.1},
 alexandria:{wine:1.8,oil:1.7,grain:.42,wool:1.7,pottery:1.3,garum:1.3,perfume:.5,spice:.42,iron:1.7,timber:2.3,salt:.7,glass:.45}};
export const EVENTS=[null,{g:'grain',s:6,k:'grain_low'},null,{g:'wine',s:46,k:'wine_high'},{g:'spice',s:7,k:'spice_low'},null,{g:'iron',s:7,k:'iron_low'},{g:'wool',s:46,k:'wool_high'},null,{g:'oil',s:7,k:'oil_low'},{g:'grain',s:44,k:'grain_high'},{g:'glass',s:8,k:'glass_low'}];
// Which seller carries what: [shop stock key, wares].
export const SHOPS={volusius:['smith'],fabia:['food'],velius:['goods'],cornelia:['inn'],philon:['medic'],clothv:['cloth'],
 clothr:['cloth'],foodr:['food'],goodsr:['goods'],smithr:['smithr'],medicr:['medic'],innr:['inn'],seia:['goods',['perfume','oil','spice','glass']],foodc:['food'],smithc:['smithc'],clothc:['cloth'],medicc:['medic'],innc:['inn'],
 fisher:['fisher'],foodp:['food'],spicep:['goods',['spice','perfume','salt','garum']],glassp:['goods',['glass','iron','grain','wine','oil','wool','pottery','timber']],innp:['inn'],quarter:['army'],lsurgeon:['medic'],hiller:['hill'],innm:['inn'],breeder:['goods',['wool','timber','salt']],peddler:['hill'],
 nantia:['food'],smithg:['smithg'],umbrenus:['goods',['wine','oil','garum','iron','wool','timber','glass','pottery']],medicg:['medic'],inng:['inn'],
 kleon:['goods',['pottery','oil','wine','perfume','glass']],myrrine:['food'],clotha:['cloth'],asklep:['medic'],inna:['inn'],
 spicex:['goods',['spice','perfume','salt','garum']],glassx:['goods',['glass','pottery','iron','wool','timber','wine','oil']],foodx:['food'],clothx:['cloth'],heras:['medic'],innx:['inn']};
