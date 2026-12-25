import ru from '../locale/ru.json';import en from '../locale/en.json';import de from '../locale/de.json';import {G} from '../core/state.js';
export const LANGS={ru,en,de};
// Keys without a translation are collected for the tests.
export const missing=new Set();
export function t(k,v){const L=LANGS[G.opt.lang]||ru;if(!(k in L)&&!missing.has(k)){missing.add(k);console.warn('text?',k)}let s=L[k]??en[k]??k;if(v)for(const q in v)s=s.replaceAll('{'+q+'}',q==='n'?latin(v[q]):v[q]);return s.replace(/(\p{L})\.\.(?!\.)/gu,'$1.')}
export function money(a){a=Math.round(a);const d=Math.floor(a/16),s=Math.floor(a%16/4),q=a%4;const o=[];if(d)o.push(d+' '+t('c.den'));if(s)o.push(s+' '+t('c.ses'));if(q||!o.length)o.push(q+' '+t('c.as'));return o.join(' ')}

// Roman names are written in Cyrillic for Russian players.
const CYR={Lucius:'Луций',Gaius:'Гай',Quintus:'Квинт',Sextus:'Секст',Titus:'Тит',Gnaeus:'Гней',Spurius:'Спурий',Manius:'Маний',Numerius:'Нумерий',Servius:'Сервий',Livia:'Ливия',Claudia:'Клавдия',Aurelia:'Аврелия',Valeria:'Валерия',Pompeia:'Помпея',Tullia:'Туллия',Caecilia:'Цецилия',Octavia:'Октавия',Rufina:'Руфина',Marcia:'Марция',Vibius:'Вибий',Pontius:'Понтий',Magius:'Магий',Decius:'Деций',Blossius:'Блоссий',Calavius:'Калавий',Gavius:'Гавий',Statius:'Статий',Herennius:'Геренний',Ofillius:'Офиллий',Satrius:'Сатрий',Trebius:'Требий',Bubo:'Бубон',Cato:'Катон',Niger:'Нигер',Lupus:'Луп',Furius:'Фурий',Claudus:'Клавд',Spiculus:'Спикул',Tegula:'Тегула',Corax:'Коракс'};
export const latin=n=>G.opt.lang==='ru'?String(n).split(' ').map(w=>CYR[w]||w).join(' '):n;
