/* Dark theme for the website and portal. Recolours what is on screen: light surfaces turn dark and hard-to-read text is lightened.
   Logos, photos, and anything being typed in a rich editor are left alone. Choice is shared with EzerPage. */
(()=>{
let light=false;try{light=localStorage.getItem('ez_theme')==='light'}catch(e){}
const H=document.documentElement;
function button(){const b=document.createElement('button');b.type='button';b.id='ezTheme';b.textContent=light?'🌙':'☀️';b.setAttribute('aria-label',light?'Dark theme':'Light theme');
  b.style.cssText='position:fixed;left:10px;bottom:calc(84px + env(safe-area-inset-bottom,0px));width:42px;height:42px;border-radius:50%;border:1px solid #8896c4;background:#1b2547;font-size:18px;z-index:99990;cursor:pointer;padding:0';
  b.onclick=()=>{try{localStorage.setItem('ez_theme',light?'dark':'light')}catch(e){}location.reload()};document.body.appendChild(b)}
if(light){addEventListener('DOMContentLoaded',button);return}
H.classList.add('ez-dark');
const css=document.createElement('style');
css.textContent='@media screen{html.ez-dark{color-scheme:dark;background:#0b1020!important}html.ez-dark body{background-color:#0b1020;color:#e8ecfa}html.ez-dark *{transition:none!important}html.ez-dark .portal-content::before{background:#0b1020!important}html.ez-dark .mh-q svg{color:#062b72!important}html.ez-dark img[src="logo.jpg"]{mix-blend-mode:normal!important;background:#fff;border-radius:50%}html.ez-dark summary i,html.ez-dark summary i::before,html.ez-dark summary i::after{background:#e8ecfa!important}html.ez-dark ::placeholder{color:#9aa4c6!important;opacity:1}}';
document.head.appendChild(css);
const rgb=s=>{s=s.replace(/^color\(srgb ([\d.]+) ([\d.]+) ([\d.]+)(?: \/ ([\d.]+))?\)$/,(m,r,g,b,a)=>'rgba('+r*255+', '+g*255+', '+b*255+', '+(a??1)+')');const m=s.match(/[\d.]+/g);return m&&s.startsWith('rgb')?{r:+m[0],g:+m[1],b:+m[2],a:m[3]===undefined?1:+m[3]}:null};
const lum=c=>{const f=v=>(v/=255)<=.03928?v/12.92:Math.pow((v+.055)/1.055,2.4);return .2126*f(c.r)+.7152*f(c.g)+.0722*f(c.b)};
const ratio=(a,b)=>{const x=lum(a),y=lum(b);return(Math.max(x,y)+.05)/(Math.min(x,y)+.05)};
const mix=(a,b,t)=>({r:a.r+(b.r-a.r)*t|0,g:a.g+(b.g-a.g)*t|0,b:a.b+(b.b-a.b)*t|0,a:a.a});
const str=c=>`rgba(${c.r}, ${c.g}, ${c.b}, ${c.a})`,BASE={r:11,g:16,b:32,a:1},SURF={r:21,g:28,b:52,a:1},WHITE={r:255,g:255,b:255,a:1};
const darken=c=>lum(c)>.4&&Math.max(c.r,c.g,c.b)-Math.min(c.r,c.g,c.b)<90?{...mix(SURF,c,.07),a:c.a}:null;
const done=new Map(),bgOf=new WeakMap();
function restore(el){const o=done.get(el);if(!o)return;o.forEach(([p,v,i])=>v?el.style.setProperty(p,v,i):el.style.removeProperty(p));done.delete(el)}
const skip=el=>el.id==='ezTheme'||el.closest('svg,[contenteditable="true"],#ez-flier')||/^(IMG|VIDEO|CANVAS|SCRIPT|STYLE)$/.test(el.tagName);
function paint(root){
  if(!root.isConnected)return;
  const list=[root,...root.querySelectorAll('*')].filter(e=>!skip(e));list.forEach(restore);
  const writes=[];
  list.forEach(el=>{const s=getComputedStyle(el),set=[];
    let under=bgOf.get(el.parentElement)||BASE,bg=rgb(s.backgroundColor);
    if(bg&&bg.a>0){const d=el.offsetHeight>=16&&el.offsetWidth>=40?darken(bg):null;if(d){set.push(['background-color',str(d)]);bg=d}under=mix(under,{...bg,a:1},bg.a)}
    if(bg&&bg.a>0&&lum(bg)<.2&&el.offsetHeight>0&&el.offsetHeight<=4&&el.offsetWidth<60)set.push(['background-color','#e8ecfa']);
    const img=s.backgroundImage;
    if(img.includes('gradient')){let last;const out=img.replace(/(?:rgba?|color)\([^)]*\)/g,m=>{const c=rgb(m),d=darken(c);last=d||c;return d?str(d):m});if(out!==img)set.push(['background-image',out]);if(last&&last.a>.5)under=last}
    bgOf.set(el,under);
    let fg=rgb(s.color);
    if(fg){let t=0,c=fg;while(ratio(c,under)<6&&t<1){t+=.2;c=mix(fg,lum(under)>.35?BASE:WHITE,t)}if(t)set.push(['color',str(c)])}
    const line=rgb(s.borderTopColor);if(line&&line.a>0&&lum(line)>.55)set.push(['border-color','#2b3558']);
    if(set.length)writes.push([el,set])});
  writes.forEach(([el,set])=>{done.set(el,set.map(([p])=>[p,el.style.getPropertyValue(p),el.style.getPropertyPriority(p)]));set.forEach(([p,v])=>el.style.setProperty(p,v,'important'))});
}
let queue=new Set(),wait=0;
const later=el=>{queue.add(el);if(!wait)wait=requestAnimationFrame(()=>{wait=0;const q=[...queue];queue=new Set();q.filter(e=>!q.some(o=>o!==e&&o.contains(e))).forEach(paint)})};
addEventListener('DOMContentLoaded',()=>{button();paint(document.body);
  new MutationObserver(ms=>ms.forEach(m=>{if(m.type==='attributes')later(m.target);else m.addedNodes.forEach(n=>n.nodeType===1&&later(n))}))
    .observe(document.body,{subtree:true,childList:true,attributes:true,attributeFilter:['class','hidden','open','aria-selected']})});
addEventListener('load',()=>later(document.body));
addEventListener('beforeprint',()=>{H.classList.remove('ez-dark');[...done.keys()].forEach(restore)});
addEventListener('afterprint',()=>{H.classList.add('ez-dark');paint(document.body)});
})();
