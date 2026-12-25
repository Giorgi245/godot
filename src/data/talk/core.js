import {G,day,gain,famed,give,take,has,att,fame,rep} from '../../core/state.js';import {act} from '../../systems/actions.js';import {money} from '../../systems/i18n.js';
// Shared helpers of all conversations. Node: {t,v,o:[{k,v,f}]}; f returns the next node or null.
export const S=()=>G.S,bye={k:'o.bye',f:()=>null};
export const node=(t,o,v)=>({t,v,o:o||[bye]});
export const say=node;
export const Q=(k,v)=>{S().q[k]=v;act.guide(k);act.toast('quest.updated');act.autosave()};
export const pay=n=>{if(S().money<n)return false;S().money-=n;return true};
export const chance=b=>Math.max(3,Math.min(95,Math.round(b+S().skills.speech*1.1+famed()*.3+(S().party.includes('norbanus')?8:0))));
export const roll=c=>{gain('speech',.9);return Math.random()*100<c};
export const need=(m,yes)=>pay(m)?yes():say('nomoney');
