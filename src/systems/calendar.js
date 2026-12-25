import {G} from '../core/state.js';import {t} from './i18n.js';
// Day 1 is 1 September 54 BC. Months are given their later lengths for clarity: the Republican calendar of 355 days
// with intercalary months would only confuse the player.
const LEN=[31,28,31,30,31,30,31,31,30,31,30,31];
export function dateOf(d){let y=54,m=8,k=d-1;for(;;){if(k<LEN[m]){return{y,m,d:k+1}}k-=LEN[m];if(++m>11){m=0;y--}}}
export const today=()=>dateOf(Math.floor(G.S.min/1440)+1);
// BC years count down, so dates are compared as growing numbers.
export const num=(y,m=1,d=1)=>-y*10000+m*100+d;
export const now=()=>{const q=today();return num(q.y,q.m+1,q.d)};
export const inYears=([a,b,c,d,e,f])=>{const n=now();return n>=num(a,b,c)&&n<num(d,e,f)};
export const dateText=()=>{const q=today();return t('date',{d:q.d,m:t('mon.'+q.m),y:q.y})};
export const seasonOf=()=>{const m=today().m;return m<2||m>10?'winter':m<5?'spring':m<8?'summer':'autumn'};
