/* Choice shown when the app or link is opened: EzerPage or the portal. */
(()=>{try{if(location.hash||sessionStorage.getItem('ezp_door'))return}catch(e){return}
const o=document.createElement('div');o.setAttribute('role','dialog');o.setAttribute('aria-label','Where to?');
o.style.cssText='position:fixed;inset:0;z-index:2147483600;background:#041A4B;display:flex;flex-direction:column;justify-content:center;align-items:center;gap:14px;padding:24px;font-family:system-ui,sans-serif';
const s='width:min(100%,340px);min-height:58px;border-radius:999px;font:800 17px system-ui,sans-serif;display:flex;align-items:center;justify-content:center;text-decoration:none;cursor:pointer;';
o.innerHTML=`<a href="ezerpage.html" style="${s}background:#F3CB6A;color:#041A4B"><img src="ezerpage-icon.svg" alt="" width="34" height="34" style="margin-right:10px">Open EzerPage</a><button type="button" style="${s}background:transparent;color:#fff;border:1px solid #fff8">Continue to portal</button>`;
o.querySelector('button').onclick=()=>{try{sessionStorage.setItem('ezp_door','1')}catch(e){}o.remove()};
document.body.appendChild(o)})();
