/* New Year flier: 1 to 28 January 2027, once each time the portal is opened. */
(()=>{
  const FROM=new Date(2027,0,1),UNTIL=new Date(2027,0,29); // UNTIL is the first day it no longer shows
  let shown=false;
  function showFlier(){
    const now=new Date();
    if(shown||now<FROM||now>=UNTIL)return;
    shown=true;
    const img=new Image();
    img.alt='Happy New Year 2027 from Ezervest. Our 2026 in numbers: total savings UGX 1,036,000, subscriptions UGX 125,000, 29 share units, 26 active members.';
    img.style.cssText='display:block;max-width:100%;max-height:calc(100% - 56px);border-radius:14px';
    img.onload=()=>{
      const o=document.createElement('div');
      o.id='ez-flier';
      o.setAttribute('role','dialog');
      o.setAttribute('aria-modal','true');
      o.setAttribute('aria-label','Happy New Year 2027');
      o.style.cssText='position:fixed;inset:0;z-index:2147483000;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px;padding:16px;box-sizing:border-box;background:rgba(4,26,75,.88)';
      const btn=document.createElement('button');
      btn.type='button';btn.textContent='Continue to portal';
      btn.style.cssText='flex:none;min-height:44px;padding:0 24px;border:0;border-radius:999px;background:#F3CB6A;color:#041A4B;font-weight:700;font-size:16px;cursor:pointer';
      const close=()=>{o.remove();document.removeEventListener('keydown',key)},key=e=>{if(e.key==='Escape')close()};
      o.addEventListener('click',e=>{if(e.target===o||e.target===btn)close()});
      document.addEventListener('keydown',key);
      o.append(img,btn);
      document.body.appendChild(o);
    };
    img.src='newyear-2027.jpg';
  }
  auth.onAuthStateChanged(u=>{if(u)showFlier()});
})();
