import ru from '../locale/ru.json';import en from '../locale/en.json';import de from '../locale/de.json';import {G} from '../core/state.js';
export const LANGS={ru,en,de};
// Keys without a translation are collected for the tests.
export const missing=new Set();
export function t(k,v){const L=LANGS[G.opt.lang]||ru;if(!(k in L)&&!missing.has(k)){missing.add(k);console.warn('text?',k)}let s=L[k]??en[k]??k;if(v)for(const q in v)s=s.replaceAll('{'+q+'}',q==='n'?latin(v[q]):v[q]);return s.replace(/(\p{L})\.\.(?!\.)/gu,'$1.')}
// One unit everywhere: the denarius. Small change is shown as tenths.
export const coins=a=>{const d=Math.round(a)/16,v=Math.abs(d)<100?Math.round(d*10)/10:Math.round(d);let x=(a>0&&v===0?.1:v).toLocaleString(G.opt?.lang==='en'?'en':G.opt?.lang==='de'?'de':'ru',{maximumFractionDigits:1});return x};export const money=a=>coins(a)+'\u00a0'+t('c.den')

// Roman names are written in Cyrillic for Russian players.
const CYR={Lucius:'Луций',Gaius:'Гай',Quintus:'Квинт',Sextus:'Секст',Titus:'Тит',Gnaeus:'Гней',Spurius:'Спурий',Manius:'Маний',Numerius:'Нумерий',Servius:'Сервий',Livia:'Ливия',Claudia:'Клавдия',Aurelia:'Аврелия',Valeria:'Валерия',Pompeia:'Помпея',Tullia:'Туллия',Caecilia:'Цецилия',Octavia:'Октавия',Rufina:'Руфина',Marcia:'Марция',Vibius:'Вибий',Pontius:'Понтий',Magius:'Магий',Decius:'Деций',Blossius:'Блоссий',Calavius:'Калавий',Gavius:'Гавий',Statius:'Статий',Herennius:'Геренний',Ofillius:'Офиллий',Satrius:'Сатрий',Trebius:'Требий',Bubo:'Бубон',Cato:'Катон',Niger:'Нигер',Lupus:'Луп',Furius:'Фурий',Claudus:'Клавд',Spiculus:'Спикул',Tegula:'Тегула',Corax:'Коракс'};
export const latin=n=>G.opt.lang==='ru'?String(n).split(' ').map(w=>CYR[w]||w).join(' '):n;
