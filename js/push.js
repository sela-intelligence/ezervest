/* Message alerts when the portal is closed (web push). Dormant until EZ_VAPID_KEY is set.
   Firebase console > Project settings > Cloud Messaging > Web configuration > Web Push certificates > Generate key pair,
   then paste the PUBLIC key between the quotes below. Also deploy functions/ (see functions/index.js). */
const EZ_VAPID_KEY='BIzEM76tZyle2IocPwp0c6drBQg9bYKl0vbqL4tsjFqw82sPUiUlGt1bRpBeIGXk4eliQVuRkwvV4La_3p6FEXk';
/* Free sender: the address of the Cloudflare Worker in workers/push-worker.js, e.g. 'https://ezervest-push.NAME.workers.dev'. */
const EZ_PUSH_URL='https://ezervest-push.kehosea7.workers.dev';
function pushSend(ref){
 if(!EZ_PUSH_URL||!ref||!ref.id)return;
 auth.currentUser.getIdToken().then(t=>fetch(EZ_PUSH_URL,{method:'POST',keepalive:true,headers:{Authorization:'Bearer '+t,'Content-Type':'application/json'},body:JSON.stringify({messageId:ref.id})})).catch(e=>console.warn('Alert not sent:',e&&e.message||e));
}
const pushBrowserOk=()=>'serviceWorker' in navigator&&'PushManager' in window&&'Notification' in window;
const pushSupported=()=>!!EZ_VAPID_KEY&&pushBrowserOk()&&!!me&&me.status==='active';
const pushOffKey=()=>'ez_push_off_'+(U?U.uid:'');
const pushIsOff=()=>{try{return !!localStorage.getItem(pushOffKey())}catch(e){return false}};
const pushIsOn=()=>pushSupported()&&Notification.permission==='granted'&&!pushIsOff();
const pushNeedsInstall=()=>/iPad|iPhone|iPod/.test(navigator.userAgent)&&!(window.navigator.standalone||matchMedia('(display-mode: standalone)').matches);
function pushRedraw(){if(typeof tab!=='undefined'&&tab==='com'&&typeof cmRe==='function')cmRe();else if(typeof render==='function')render()}
async function pushDisable(){try{localStorage.setItem(pushOffKey(),'1')}catch(e){}await pushDetach();pushRedraw()}
const pushTokKey=()=>'ez_push_tok_'+(U?U.uid:'');
let pushSdk=null,pushWrapped=false,pushBusy=false,pushErr='';
function pushLoadSdk(){
 if(window.firebase&&firebase.messaging)return Promise.resolve();
 if(pushSdk)return pushSdk;
 pushSdk=new Promise((res,rej)=>{const s=document.createElement('script');s.src='https://www.gstatic.com/firebasejs/10.12.2/firebase-messaging-compat.js';s.onload=res;s.onerror=()=>{pushSdk=null;rej(new Error('Could not load the alerts library. Check your connection.'))};document.head.appendChild(s)});
 return pushSdk;
}
async function pushRegister(){
 await pushLoadSdk();
 const reg=await navigator.serviceWorker.register('firebase-messaging-sw.js');
 await navigator.serviceWorker.ready;
 const tok=await firebase.messaging().getToken({vapidKey:EZ_VAPID_KEY,serviceWorkerRegistration:reg});
 if(!tok)throw new Error('No alert token was issued.');
 await db.collection('pushTokens').doc(tok).set({uid:U.uid,updatedAt:TS()});
 try{localStorage.setItem(pushTokKey(),tok)}catch(e){}
 return tok;
}
/* On sign-out, stop this device receiving the signed-out person's alerts (shared phones). */
async function pushDetach(){
 try{const t=localStorage.getItem(pushTokKey());if(t){await db.collection('pushTokens').doc(t).delete();localStorage.removeItem(pushTokKey())}}catch(e){}
}
function pushInit(){
 try{
  if(!pushSupported())return;
  if(!pushWrapped){pushWrapped=true;const so=auth.signOut.bind(auth);auth.signOut=async function(){try{await Promise.race([pushDetach(),new Promise(r=>setTimeout(r,2500))])}catch(e){}return so()}}
  if(Notification.permission==='granted'&&!pushIsOff())pushRegister().catch(e=>console.warn('Message alerts not refreshed:',e&&e.message||e));
 }catch(e){}
}
async function pushEnable(){
 if(pushBusy)return;pushBusy=true;pushErr='';
 try{
  const p=await Notification.requestPermission();
  if(p==='granted'){try{localStorage.removeItem(pushOffKey())}catch(e){}await pushRegister();pushInit()}
 }catch(e){pushErr=e&&e.message||'Could not turn on alerts.'}
 pushBusy=false;pushRedraw();
}
function pushCard(){
 if(!pushSupported())return '';
 const ios=/iPad|iPhone|iPod/.test(navigator.userAgent)&&!(window.navigator.standalone||matchMedia('(display-mode: standalone)').matches);
 let body;
 if(pushIsOn())body='<small>✓ Message alerts are on. Senders see a gold double tick as soon as your device is online, even with the portal closed.</small>';
 else if(Notification.permission==='denied')body='<small>Alerts are blocked in your browser settings. Allow notifications for this site to turn them on.</small>';
 else body=`<small>${ios?'On iPhone, first add Ezervest to your Home Screen. ':''}Get an alert for new messages even when the portal is closed, and let senders see that your device received it.</small><div class="vc-row"><span class="vc-gap"></span><button type="button" class="vc-btn sm" onclick="pushEnable()" ${pushBusy?'disabled':''}>Turn on message alerts</button></div>`;
 return `<section class="vc-card"><h3>Message alerts</h3>${body}${pushErr?`<div class="msg" role="status">${esc(pushErr)}</div>`:''}</section>`;
}

/* Keeps asking until phone reminders are on: on every visit, then again 10 minutes after "Later". */
const PUSH_NAG_GAP=10*60*1000;
let pushNagNext=0;
function pushNagTick(){
 const box=document.getElementById('ez-nag');
 const due=!!EZ_VAPID_KEY&&!!U&&!!me&&me.status==='active'&&me.role!=='auditor'&&(pushNeedsInstall()||(pushBrowserOk()&&!pushIsOn()));
 if(!due){if(box)box.remove();return}
 if(document.getElementById('ez-flier'))return;/* the New Year flier goes first */
 if(box||Date.now()<pushNagNext||document.hidden)return;
 const a=document.activeElement;if(a&&/^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName))return;/* never interrupt typing */
 pushNagShow();
}
function pushNagLater(){pushNagNext=Date.now()+PUSH_NAG_GAP;const b=document.getElementById('ez-nag');if(b)b.remove()}
function pushNagShow(){
 const ios=pushNeedsInstall(),blocked=!ios&&Notification.permission==='denied';
 const text=ios?'On iPhone, tap Share, then “Add to Home Screen”. Open Ezervest from that icon and turn reminders on.'
  :blocked?'Notifications are blocked for Ezervest. Open your browser or phone settings, allow notifications for this site, then come back.'
  :'Get your share reminder on your phone every morning at 8:00.';
 const d=document.createElement('div');d.id='ez-nag';d.setAttribute('role','dialog');d.setAttribute('aria-labelledby','ez-nag-h');
 d.style.cssText='position:fixed;inset:0;z-index:2147483000;background:rgba(3,20,55,.6);display:flex;align-items:flex-end;justify-content:center;padding:16px 16px calc(16px + env(safe-area-inset-bottom,0px))';
 const btn='width:100%;padding:14px;border-radius:12px;font:inherit;font-weight:700;cursor:pointer;';
 d.innerHTML=`<div style="background:#fff;color:#0b1f46;border-radius:18px;padding:22px;width:100%;max-width:420px;text-align:center">
 <h3 id="ez-nag-h" style="margin:0 0 8px;color:#062B72">Turn on reminders</h3><p style="margin:0 0 14px">${text}</p>
 <p id="ez-nag-err" role="status" style="margin:0 0 10px;color:#a11"></p>
 ${ios||blocked?'':`<button type="button" id="ez-nag-on" style="${btn}background:#062B72;color:#fff;border:0;margin-bottom:8px">Turn on reminders</button>`}
 <button type="button" id="ez-nag-later" style="${btn}background:#fff;color:#062B72;border:1px solid #062B72">${ios||blocked?'OK':'Later'}</button></div>`;
 document.body.appendChild(d);
 d.querySelector('#ez-nag-later').onclick=pushNagLater;
 const on=d.querySelector('#ez-nag-on');
 if(on)on.onclick=async()=>{on.disabled=true;await pushEnable();
  if(pushIsOn()&&!pushErr){d.remove();return}
  if(Notification.permission==='denied'){d.remove();pushNagShow();return}
  on.disabled=false;d.querySelector('#ez-nag-err').textContent=pushErr||'Reminders are still off. Tap the button and choose Allow.'};
}
if(typeof setInterval==='function')setInterval(pushNagTick,3000);
