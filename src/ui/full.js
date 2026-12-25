// The whole screen. Computers and Android do it by themselves; an iPhone only shows a page without
// browser bars when it is started from the Home Screen, so the way there is explained step by step.
import {t} from '../systems/i18n.js';import {I} from '../core/input.js';import {setup} from './view.js';
const ua=typeof navigator==='undefined'?'':navigator.userAgent;export const ios=/iPhone|iPad|iPod/.test(ua)||/Macintosh/.test(ua)&&navigator.maxTouchPoints>1;
export const alone=()=>!!navigator.standalone||matchMedia('(display-mode:standalone),(display-mode:fullscreen)').matches||!!document.fullscreenElement;
setup({ios,alone});
const framed=()=>{try{return window.self!==window.top}catch{return true}};
export const can=()=>!!(document.fullscreenEnabled||document.webkitFullscreenEnabled);
export async function enter(){try{const d=document.documentElement;await(d.requestFullscreen?.({navigationUI:'hide'})??d.webkitRequestFullscreen?.());await screen.orientation?.lock?.('landscape')}catch{}}
// On an Android phone the first tap on "play" also opens the whole screen.
export const auto=()=>{if(I.touch&&!ios&&can()&&!alone())enter()};
export const wanted=()=>!alone()&&(ios||can());
export function panel(b){const p=(k,c='')=>{const e=document.createElement(k);e.className=c;return e},add=(k,x,c)=>{const e=p(k,c);e.textContent=x;b.append(e);return e};if(!ios){add('p',t('full.do'));const q=add('button',t('set.full'),'btn');q.onclick=enter;return}
 add('p',t('full.why'));add('h4',t('full.a'));const o=p('ol','steps');for(const k of framed()?[1,2,3,4]:[2,3,4]){const l=p('li');l.textContent=t('full.a'+k);o.append(l)}b.append(o);add('h4',t('full.b'));add('p',t('full.b1'));add('p',t('full.save'),'dim')}
