// Simulated checks for the web-push delivery path (no Firebase needed). Run: node tools/push-check.js
const fs=require('fs'),vm=require('vm'),Module=require('module'),path=require('path');
let ok=0,bad=0;const T=(n,c)=>{c?ok++:(bad++,console.log('FAIL',n))};
(async()=>{
 /* 1. Cloud Function */
 const sent=[],deleted=[];let tokenDocs=[];
 const fakeAdmin={initializeApp(){},firestore:()=>({collection:n=>({where:()=>({get:async()=>({docs:tokenDocs.map(id=>({id}))})}),doc:id=>({delete:async()=>{deleted.push(id)}})})}),
  messaging:()=>({sendEachForMulticast:async p=>{sent.push(p);return{responses:p.tokens.map(t=>t==='dead'?{success:false,error:{code:'messaging/registration-token-not-registered'}}:t==='flaky'?{success:false,error:{code:'messaging/internal-error'}}:{success:true})}}})};
 let handler;const orig=Module._load;
 Module._load=function(r,...a){if(r==='firebase-admin')return fakeAdmin;if(r==='firebase-functions/v2/firestore')return{onDocumentCreated:(p,h)=>{handler=h;return h}};return orig.call(this,r,...a)};
 require(path.resolve(__dirname,'../functions/index.js'));Module._load=orig;
 const ev=(d,id='m1')=>({data:{data:()=>d},params:{id}});
 tokenDocs=[];await handler(ev({to:'ann',from:'bob',fromName:'BOB',body:'secret text'}));
 T('no tokens: nothing sent',sent.length===0);
 tokenDocs=['good1','dead','flaky'];await handler(ev({to:'ann',from:'bob',fromName:'BOB',body:'secret text'}));
 T('push sent to every token',sent.length===1&&sent[0].tokens.length===3);
 T('data-only push with message id',sent[0].data.messageId==='m1'&&sent[0].data.type==='message'&&!sent[0].notification);
 T('message body never put in the push',!JSON.stringify(sent[0]).includes('secret text'));
 T('only dead token removed',deleted.length===1&&deleted[0]==='dead');
 await handler(ev({from:'bob'}));T('message without recipient ignored',sent.length===1);
 /* 2. Service worker */
 const updates=[],shown=[];let signedIn={uid:'ann'},bg;
 const sw={importScripts(){},self:{registration:{showNotification:async(t,o)=>{shown.push([t,o])}},addEventListener(){}},clients:{matchAll:async()=>[],openWindow:async()=>{}},
  firebase:{initializeApp(){},messaging:()=>({onBackgroundMessage:h=>{bg=h}}),auth:()=>({onAuthStateChanged:cb=>{setTimeout(()=>cb(signedIn),0);return()=>{}}}),
   firestore:Object.assign(()=>({collection:()=>({doc:id=>({update:async u=>{if(id==='bad')throw new Error('denied');updates.push([id,u])}})})}),{FieldValue:{serverTimestamp:()=>'SERVER_TS'}})}};
 vm.createContext(sw);vm.runInContext(fs.readFileSync(__dirname+'/../firebase-messaging-sw.js','utf8'),sw);
 await bg({data:{type:'message',messageId:'m7',from:'bob',title:'New message from BOB',body:'Open Ezervest to read it.'}});
 T('notification shown',shown.length===1&&shown[0][0]==='New message from BOB');
 T('delivered written with server time',updates.length===1&&updates[0][0]==='m7'&&Object.keys(updates[0][1]).join()==='deliveredAt'&&updates[0][1].deliveredAt==='SERVER_TS');
 T('delivered only, never readAt',!('readAt' in updates[0][1]));
 signedIn=null;await bg({data:{type:'message',messageId:'m8'}});T('signed out: notification but no write',shown.length===2&&updates.length===1);
 signedIn={uid:'ann'};await bg({data:{type:'message',messageId:'bad'}});T('refused write does not crash',shown.length===3);
 /* 3. push.js client */
 const store={},docs={},dels=[];
 const cx={EZ:0,console,setTimeout,me:{role:'member',status:'active'},U:{uid:'ann'},cmCanSocial:()=>true,cmCanMsg:()=>true,TS:()=>'TS',esc:s=>String(s),cmRe(){},
  navigator:{serviceWorker:{register:async()=>({}),ready:Promise.resolve({})},userAgent:'Android'},PushManager:{},matchMedia:()=>({matches:false}),
  Notification:{permission:'default',requestPermission:async()=>{cx.Notification.permission='granted';return'granted'}},
  localStorage:{getItem:k=>store[k]||null,setItem:(k,v)=>{store[k]=v},removeItem:k=>{delete store[k]}},
  db:{collection:()=>({doc:id=>({set:async d=>{docs[id]=d},delete:async()=>{dels.push(id);delete docs[id]}})})},
  auth:{signOut:async()=>{cx.signedOut=true}},document:{head:{appendChild(){}},createElement:()=>({})},
  firebase:{messaging:()=>({getToken:async()=>'TOKEN_abcdefghijklmnopqrstuvwxyz'})}};
 cx.window=cx;cx.firebase.messaging=Object.assign(cx.firebase.messaging,{});
 vm.createContext(cx);
 const src=fs.readFileSync(__dirname+'/../js/push.js','utf8');
 vm.runInContext(src.replace(/const EZ_VAPID_KEY='[^']*';/,"const EZ_VAPID_KEY='test-key';")+'\nthis.P={pushCard,pushEnable,pushInit,pushDetach,pushSupported};',cx);
 const P=cx.P;
 T('card offers the button',P.pushCard().includes('Turn on message alerts'));
 await P.pushEnable();
 T('token stored for the signed-in user',docs['TOKEN_abcdefghijklmnopqrstuvwxyz']&&docs['TOKEN_abcdefghijklmnopqrstuvwxyz'].uid==='ann');
 T('card shows alerts are on',P.pushCard().includes('Message alerts are on'));
 P.pushInit();await cx.auth.signOut();
 T('sign-out removes this device token first',dels.includes('TOKEN_abcdefghijklmnopqrstuvwxyz')&&cx.signedOut===true);
 // with no VAPID key, everything stays dormant (checked even after a real key has been pasted in)
 const c2=vm.createContext({...cx,window:cx});
 vm.runInContext(src.replace(/const EZ_VAPID_KEY='[^']*';/,"const EZ_VAPID_KEY='';")+'\nthis.P2={pushCard,pushSupported};',c2);
 T('dormant when no key is set (no card, not supported)',c2.P2.pushSupported()===false&&c2.P2.pushCard()==='');
 console.log(ok+' passed, '+bad+' failed');process.exit(bad?1:0);
})();
