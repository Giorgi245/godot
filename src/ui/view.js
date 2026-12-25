// Size of the picture. Started from the Home Screen in landscape, an iPhone reports a page that is
// shorter than the glass by the height of the status bar and leaves a dark strip below. There the whole
// page is laid out in a box of the real size instead.
export const V={w:innerWidth,h:innerHeight,fixed:false};
export function real(w,h,sw,sh,ios,alone){const long=Math.max(sw,sh),short=Math.min(sw,sh),side=w>h;if(!ios||!alone||Math.abs(w-(side?long:short))>2)return h;const f=side?short:long;return f>h&&f-h<130?f:h}
let ios=false,alone=()=>false;
export function setup(o){ios=o.ios;alone=o.alone}
export function measure(){const w=innerWidth,i=innerHeight,h=real(w,i,screen.width,screen.height,ios,alone()),d=document.documentElement;V.w=w;V.h=h;V.fixed=h>i;d.classList.toggle('tall',V.fixed);if(V.fixed){d.style.setProperty('--vh',h+'px');if(scrollY)scrollTo(0,0)}return V}
