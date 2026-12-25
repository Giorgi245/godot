import ru from '../locale/ru.json';import en from '../locale/en.json';import de from '../locale/de.json';import {G} from '../core/state.js';
export const LANGS={ru,en,de};
export function t(k,v){let s=(LANGS[G.opt.lang]||ru)[k]??en[k]??k;if(v)for(const q in v)s=s.replaceAll('{'+q+'}',v[q]);return s.replace(/(\p{L})\.\.(?!\.)/gu,'$1.')}
export function money(a){a=Math.round(a);const d=Math.floor(a/16),s=Math.floor(a%16/4),q=a%4;const o=[];if(d)o.push(d+' '+t('c.den'));if(s)o.push(s+' '+t('c.ses'));if(q||!o.length)o.push(q+' '+t('c.as'));return o.join(' ')}
