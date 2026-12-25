// The name under which a rendered picture of a map object is stored. The renderer and the game share this file.
const O=['g','c','v','mil','big','st','low','small','open','up','wall','dado','ax','ridge','door','shop','two','thatch','flat','rough','pure','plain','n','s'];
const n=x=>Math.round(x*100)/100;
// Boulders come in twelve shapes and are scaled to the place they fill.
export const rockOf=b=>{const t=b.h>1.6;return{k:'rock',x0:0,y0:0,x1:t?1.5:1.7,y1:t?1.5:1.6,h:t?2.1:1.1,s:(b.s||0)%6}};
export function norm(b){if(b.k==='rock')return rockOf(b);const q={k:b.k,x0:0,y0:0,x1:n(b.x1-b.x0),y1:n(b.y1-b.y0),h:n(b.h)};for(const k of O)if(b[k]&&!(k==='s'&&b.k!=='house'&&b.k!=='ruin'))q[k]=b[k];if(b.k==='ruin')q.s=(b.s||0)%3+1;return q}
export function artKey(b){const q=norm(b),s=JSON.stringify(q);let h=2166136261;for(let i=0;i<s.length;i++)h=Math.imul(h^s.charCodeAt(i),16777619);return b.k+(h>>>0).toString(36)}
