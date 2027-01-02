/* New Year flier (1 to 28 January 2027) with a button for the member's 2026 statement under it.
   The flier shows each time the portal is opened in those dates. The statement keeps showing, also after
   28 January, until the member downloads it. */
(()=>{
  const FROM=new Date(2027,0,1),UNTIL=new Date(2027,0,29); // UNTIL is the first day the flier no longer shows
  let shown=false;
  async function show(uid){
    const now=new Date();
    if(shown||now<FROM)return;
    shown=true;
    const flier=now<UNTIL,waiting=st26Done(uid)?Promise.resolve(null):st26Load(uid).catch(e=>{console.warn('Statement:',e);return null});
    if(!flier&&!await waiting)return;
    const o=document.createElement('div');
    o.id='ez-flier';
    /* Flier and buttons share one width, small enough that all of it fits on the screen, centred as one block. */
    const W='width:min(100%,420px,calc((100vh - 190px) * 0.8));min-width:min(100%,260px);box-sizing:border-box;';
    o.setAttribute('role','dialog');
    o.setAttribute('aria-modal','true');
    o.setAttribute('aria-label',flier?'Happy New Year 2027':'Your 2026 statement');
    o.style.cssText='position:fixed;inset:0;z-index:2147483000;display:flex;flex-direction:column;align-items:center;justify-content:safe center;gap:14px;padding:20px;box-sizing:border-box;overflow-y:auto;overscroll-behavior:contain;background:#041A4B';
    if(flier){
      const img=new Image();
      img.alt='Happy New Year 2027 from Ezervest. Our 2026 in numbers: total savings UGX 1,036,000, subscriptions UGX 125,000, 29 share units, 26 active members.';
      img.style.cssText=W+'display:block;flex:none;height:auto;aspect-ratio:4/5;border-radius:16px';
      img.src='newyear-2027.jpg';
      o.append(img);
    }
    const slot=document.createElement('div');slot.style.cssText='display:contents';o.append(slot);
    const btn=document.createElement('button');
    btn.type='button';btn.textContent='Continue to portal';
    btn.style.cssText=W+'flex:none;min-height:54px;padding:0 24px;border:0;border-radius:999px;background:#F3CB6A;color:#041A4B;font-weight:700;font-size:16px;cursor:pointer';
    const close=()=>{o.remove();document.removeEventListener('keydown',key);off()},key=e=>{if(e.key==='Escape')close()};
    btn.onclick=close;
    const off=auth.onAuthStateChanged(u=>{if(!u||u.uid!==uid){o.remove();shown=false}})||(()=>{}); // never leave one member's figures after sign-out
    document.addEventListener('keydown',key);
    o.append(btn);
    document.body.appendChild(o);
    const d=await waiting;
    if(!d)return;
    const dl=document.createElement('button'),msg=document.createElement('p');
    dl.type='button';dl.id='s26dl';dl.textContent='Download My Statement';
    dl.style.cssText=W+'flex:none;min-height:54px;border:0;border-radius:999px;background:#F3CB6A;color:#041A4B;font-weight:800;font-size:17px;cursor:pointer';
    msg.setAttribute('role','status');msg.style.cssText='display:none;margin:0;flex:none;color:#fff;font-size:13px;text-align:center';
    slot.append(dl,msg);
    /* The statement is the main action, so "Continue" steps back to an outline button. */
    btn.style.background='transparent';btn.style.color='#fff';btn.style.border='1px solid rgba(255,255,255,.6)';
    dl.onclick=async()=>{
      dl.disabled=true;
      try{await st26Download(d,uid);dl.textContent='Download again';msg.style.display='';msg.textContent='Downloaded. Check your phone\u2019s Downloads folder.'}
      catch(x){msg.style.display='';msg.textContent='The download did not start. Please try again.'}
      dl.disabled=false;
    };
  }
  auth.onAuthStateChanged(u=>{if(u)show(u.uid)});
})();
