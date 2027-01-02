/* MAILER: "Send email" page for the Administrator and the Secretary (menu item Send email, tab id `mail`).
   Write one email and send it to every active member at the same time.
   Two ways to send, both on this page:
   1) Send from the portal (real sending). Saves the email in the `mail` collection, which the Firebase "Trigger Email from Firestore"
      extension delivers. Members are put in BCC (they cannot see each other), in groups of 50, and Reply-To is the shared mailbox.
      Works only after the extension is installed and the Administrator ticks "Real sending is set up" (see MAIL_SETUP.md).
   2) Open in my email app. Opens the sender's own email app with the members in BCC, in groups that fit a link. Needs no setup.
   Collections: mail (create by Administrator or Secretary), settings/mailConfig (Administrator writes). See firestore.rules. */
const ML_FROM='ezervest@gmail.com',ML_GROUP=50,ML_URL_MAX=1900,ML_EMAIL=/^[^\s@]+@[^\s@]+\.[^\s@]+$/;
let mlD={subject:'',body:'',aud:'all',one:'',uid:''},mlCfg=null,mlCfgLoading=false,mlRecent=null,mlConfirm=false,mlBusy=false,mlFlash='',mlErr='';

['input','change'].forEach(t=>document.addEventListener(t,e=>{
 if(!e.target.closest||!e.target.closest('.ml'))return;
 if(e.target.id==='mlSubject')mlD.subject=e.target.value;
 if(e.target.id==='mlBody')mlD.body=e.target.value;
 if(e.target.id==='mlAud'||e.target.id==='mlOne'){if(e.target.id==='mlAud')mlD.aud=e.target.value;else mlD.one=e.target.value;mlConfirm=false;if(typeof tab!=='undefined'&&tab==='mail')render();return}
 if((e.target.id==='mlSubject'||e.target.id==='mlBody')&&mlConfirm){mlConfirm=false;const c=$('mlConfirmBox');if(c)c.innerHTML=''}
}));

/* Who receives it. Savings / subscription groups use APPROVED entries only (pending ones do not count as recorded). */
const ML_AUD=[['all','All active members'],['nosav_m','No savings recorded this month'],['nosav_ever','No savings ever recorded'],['nosub_12','No annual subscription recorded in the last 12 months'],['nosub_ever','No annual subscription ever recorded'],['missed','Missed the last recorded meeting'],['one','One member']];
const mlAudName=()=>{const a=ML_AUD.find(x=>x[0]===mlD.aud)||ML_AUD[0];if(a[0]==='one'){const m=(members||{})[mlD.one];return m?m.name:'One member'}return a[1]};
/* Latest meeting that has attendance recorded, and who was Present or Excused (Excused includes an accepted apology) */
function mlLastMeeting(){
 const att=((typeof allA!=='undefined'&&allA)||[]).filter(e=>e.type==='attendance'&&e.date);if(!att.length)return null;
 const date=att.map(e=>e.date).sort().pop(),rows=att.filter(e=>e.date===date),mid=rows[0].meetingId||'',ev=mid&&(typeof events!=='undefined'?events:[]).find(x=>x.id===mid),ok=new Set();
 rows.forEach(e=>{const w=String(e.detail||'').split(' · ')[0].trim().toLowerCase();
  if(w==='present'||w==='excused'||((typeof apos!=='undefined'?apos:[]).some(a=>a.uid===e.uid&&a.eventId===e.meetingId&&a.status==='accepted')))ok.add(e.uid)});
 return{date,title:ev&&ev.title||'',ok};
}
function mlGroupUids(){
 const A=(typeof allA!=='undefined'&&allA)||[],eat=d=>d.toLocaleDateString('en-CA',{timeZone:'Africa/Kampala'}),today=eat(new Date()),month=today.slice(0,7),cut=eat(new Date(Date.now()-365*864e5));
 const has=(type,from)=>{const s=new Set();A.forEach(e=>{if(e.type===type&&e.status==='approved'&&String(e.date||'')>=from)s.add(e.uid)});return s};
 switch(mlD.aud){
  case 'missed':{const L=mlLastMeeting();return L?L.ok:new Set(Object.keys(members||{}))}
  case 'nosav_m':return has('saving',month+'-01');
  case 'nosav_ever':return has('saving','0000');
  case 'nosub_12':{const s=has('subscription',cut);/* members covered under the 2027 carry-over are not chased */
   Object.values(members||{}).forEach(m=>{if(!m.joinedAt||!m.joinedAt.toDate)return;const u=ezSubStatus(A.filter(e=>e.uid===m.id&&e.status==='approved'),m.joinedAt.toDate());if(u.carried&&u.ok)s.add(m.id)});return s}
  case 'nosub_ever':return has('subscription','0000');
 }return null;
}
function mlRecipients(){
 const seen=new Set(),out=[],have=mlGroupUids();
 Object.values(members||{}).filter(m=>m.status==='active').forEach(m=>{
  if(mlD.aud==='one'&&m.id!==mlD.one)return;
  if(have&&have.has(m.id))return;
  const e=String(m.email||'').trim().toLowerCase();
  if(ML_EMAIL.test(e)&&!seen.has(e)){seen.add(e);out.push({name:m.name||e,email:e})}
 });
 return out.sort((a,b)=>String(a.name).localeCompare(String(b.name)));
}
const mlSkipped=()=>{const have=mlGroupUids();return Object.values(members||{}).filter(m=>m.status==='active'&&(mlD.aud!=='one'||m.id===mlD.one)&&!(have&&have.has(m.id))).length-mlRecipients().length};
const mlRole=()=>me.role==='admin'?'Administrator':'Secretary';
function mlBodyText(){
 const sig='\n\n— '+(me.name||mlRole())+', '+mlRole()+', Ezervest';
 return mlD.body.trim()+sig+'\nBuilding Generational Wealth\n\nThis message was sent to you through the Ezervest member portal. Reply to this email to reach Ezervest.';
}
function mlBodyHtml(){
 const p=mlD.body.trim().split(/\n{2,}/).map(x=>'<p style="margin:0 0 14px">'+esc(x).replace(/\n/g,'<br>')+'</p>').join('');
 return '<div style="font-family:Arial,sans-serif;font-size:15px;line-height:1.6;color:#071F4D;max-width:600px">'+p
  +'<p style="margin:18px 0 0"><b>'+esc(me.name||mlRole())+'</b><br>'+mlRole()+', Ezervest<br><span style="color:#B07F10">Building Generational Wealth</span></p>'
  +'<hr style="border:0;border-top:1px solid #E6EDFB;margin:20px 0 10px"><p style="font-size:12px;color:#65728a;margin:0">This message was sent to you through the Ezervest member portal. Reply to this email to reach Ezervest.</p></div>';
}
function mlCheck(){
 const s=mlD.subject.trim(),b=mlD.body.trim();
 if(s.length<3)return 'Write a subject of at least 3 characters.';
 if(s.length>150)return 'The subject is too long (150 characters at most).';
 if(b.length<5)return 'Write the message.';
 if(b.length>5000)return 'The message is too long (5,000 characters at most).';
 if(mlD.aud==='one'&&!mlD.one)return 'Choose the member to email.';
 if(!mlRecipients().length)return mlD.aud==='all'?'No active member has a valid email address on record.':'No member in this group has a valid email address on record.';
 return '';
}

/* Loading the settings and the recent sends (once per sign-in; refreshed after a send) */
async function mlLoad(force){
 if(mlCfgLoading)return;if(mlCfg!==null&&mlRecent!==null&&!force)return;
 mlCfgLoading=true;
 try{const d=await db.collection('settings').doc('mailConfig').get();mlCfg=d.exists?d.data():{enabled:false}}catch(e){mlCfg={enabled:false}}
 try{const q=await db.collection('mail').orderBy('createdAt','desc').limit(60).get();mlRecent=q.docs.map(x=>({id:x.id,...x.data()}))}catch(e){mlRecent=[]}
 mlCfgLoading=false;if(tab==='mail')render();
}
function mlCampaigns(){
 const g={};(mlRecent||[]).forEach(x=>{const k=x.campaign||x.id;(g[k]=g[k]||{id:k,subject:(x.message||{}).subject||'(no subject)',at:x.createdAt,by:x.createdByName||'',total:x.recipients||0,aud:x.audience||'',docs:[]}).docs.push(x)});
 return Object.values(g).sort((a,b)=>((b.at&&b.at.seconds)||0)-((a.at&&a.at.seconds)||0)).slice(0,8);
}
function mlState(c){
 const st=c.docs.map(d=>(d.delivery&&d.delivery.state)||'QUEUED'),ok=st.filter(s=>s==='SUCCESS').length,bad=st.filter(s=>s==='ERROR').length;
 if(bad)return['bad',bad+' of '+st.length+' groups failed'];
 if(ok===st.length)return['ok','Delivered'];
 return['wait',ok+' of '+st.length+' groups delivered'];
}

function mailerPage(){
 if(mlD.uid!==U.uid){mlD={subject:'',body:'',aud:'all',one:'',uid:U.uid};mlCfg=null;mlRecent=null;mlConfirm=false;mlFlash='';mlErr=''}
 mlLoad();
 const R=mlRecipients(),skipped=mlSkipped(),on=!!(mlCfg&&mlCfg.enabled),fl=mlFlash,er=mlErr;mlFlash='';
 const camp=mlCampaigns(),groups=Math.ceil(R.length/ML_GROUP);
 const admin=me.role==='admin';
 return `<div class="ml"><div class="admin-hero"><span class="eyebrow">MEMBER COMMUNICATIONS</span><h2>Send an email to members</h2><p>Write one email and send it to all active members, a group (for example no savings recorded) or one member. Members cannot see each other's addresses, and replies come to you.</p></div>
${fl?`<div class="msg ok" role="status">${esc(fl)}</div>`:''}
<div class="card"><h3>Your email</h3>
<label>Send to<select id="mlAud">${ML_AUD.map(x=>`<option value="${x[0]}"${mlD.aud===x[0]?' selected':''}>${x[1]}</option>`).join('')}</select></label>${mlD.aud==='one'?`<label>Member<select id="mlOne"><option value="">Choose a member…</option>${Object.values(members||{}).filter(m=>m.status==='active').sort((a,b)=>String(a.name).localeCompare(String(b.name))).map(m=>`<option value="${esc(m.id)}"${mlD.one===m.id?' selected':''}>${esc(m.name)}</option>`).join('')}</select></label>`:''}${mlD.aud==='missed'?(mlLastMeeting()?`<div class="s">Last recorded meeting: <b>${esc(mlLastMeeting().title||'Ezervest meeting')}</b>, ${esc(mlLastMeeting().date)}. Members recorded as Present or Excused (or with an accepted apology) are left out; everyone else, including members not marked, is included.</div>`:'<div class="s">No meeting attendance has been recorded yet, so this group is empty.</div>'):''}${['nosav_m','nosav_ever','nosub_12','nosub_ever'].includes(mlD.aud)?'<div class="s">Only approved entries count as recorded. Check the ledger is up to date before sending.</div>':''}
<div class="ml-to"><b>${R.length}</b> member${R.length===1?'':'s'} will receive this${skipped>0?` <span class="ml-warn">(${skipped} active member${skipped===1?' has':'s have'} no valid email on record and will be skipped)</span>`:''}.
 <button type="button" class="l" onclick="mlToggleList()">Show / hide recipients</button></div>
<div id="mlList" class="ml-list" style="display:none">${R.map(x=>`<span>${esc(x.name)} · ${esc(x.email)}</span>`).join('')||'<i>No recipients.</i>'}</div>
<label>Subject<input id="mlSubject" maxlength="150" placeholder="e.g. Monthly meeting this Friday" value="${esc(mlD.subject)}"></label>
<label>Message<textarea id="mlBody" rows="10" maxlength="5000" placeholder="Write your message here. Leave a blank line between paragraphs.">${esc(mlD.body)}</textarea></label>
<div class="s">Your name, role and the Ezervest footer are added automatically. They are sent from the shared Ezervest mailbox (${ML_FROM}), and replies go there.</div>
${er?`<div class="msg" role="alert">${esc(er)}</div>`:''}
<div id="mlConfirmBox">${mlConfirm?mlConfirmHtml(R.length,groups):''}</div>
<div class="ml-actions">
 <button type="button" class="p" id="mlSend" onclick="mlAsk()" ${mlBusy?'disabled':''}>${mlBusy?'Sending…':'Send to all members'}</button>
 <button type="button" class="ml-sec" onclick="mlTest()" ${mlBusy?'disabled':''}>Send a test to me</button>
 <button type="button" class="ml-sec" onclick="mlPreview()">Preview</button>
</div>
${on?'':`<div class="ml-note"><b>Sending from the portal is not switched on yet.</b> ${admin?'After the one-time setup in <code>MAIL_SETUP.md</code>, tick the box below.':'Ask the Administrator to finish the one-time setup.'} Until then, use <b>Open in my email app</b> below.</div>`}
</div>
<div class="card"><h3>Open in my email app</h3><p class="s">Opens your own email app with the members already in BCC. You check it and press Send in your app. ${groups>1?`Because a link can only hold so many addresses, the members are split into <b>${mlLinkGroups().length} emails</b>; open and send each one.`:''}</p>
<div class="ml-links">${mlLinkGroups().map((g,i)=>`<button type="button" class="ml-sec" onclick="mlOpen(${i})">Open email ${mlLinkGroups().length>1?(i+1)+' of '+mlLinkGroups().length+' ':''}(${g.length} member${g.length===1?'':'s'})</button>`).join('')}</div>
<div class="ml-actions"><button type="button" class="l" onclick="mlCopy('emails')">Copy all email addresses</button><button type="button" class="l" onclick="mlCopy('message')">Copy the message</button></div>
<div id="mlCopyMsg" class="s" role="status"></div></div>
${admin?`<div class="card"><h3>Sending from the portal</h3><p class="s">Every email from the portal, whether written by the Administrator or the Secretary, is sent from <b>${ML_FROM}</b>, and replies go to that mailbox.</p><label class="ml-check"><input type="checkbox" id="mlCfgOn" ${mlCfg&&mlCfg.enabled?'checked':''}><span>Real sending is set up (the Trigger Email extension is installed and working)</span></label><div class="s">The extension's default FROM address and SMTP account must be this mailbox (see <code>MAIL_SETUP.md</code>). Only tick the box after a successful test. While it is unticked, the Send button is blocked.</div><button type="button" class="p" onclick="mlSetCfg()">Save</button><div id="mlCfgMsg" class="msg" style="display:none"></div></div>`:''}
<div class="card"><h3>Recent emails sent from the portal</h3>${mlRecent===null?'<p class="s">Loading…</p>':camp.length?camp.map(c=>{const s=mlState(c);return `<div class="ml-row"><div><b>${esc(c.subject)}</b><div class="s">${c.at&&c.at.toDate?c.at.toDate().toLocaleString('en-GB',{timeZone:'Africa/Kampala',dateStyle:'medium',timeStyle:'short'})+' EAT':''}${c.by?' · '+esc(c.by):''}${c.total?' · '+c.total+' member'+(c.total===1?'':'s'):''}${c.aud?' · '+esc(c.aud):''}</div></div><span class="ml-chip ${s[0]}">${s[1]}</span></div>`}).join(''):'<p class="s">Nothing sent from the portal yet.</p>'}</div></div>`;
}
const mlConfirmHtml=(n,g)=>`<div class="ml-confirm" role="alertdialog" aria-label="Confirm sending"><b>Send this email to ${n} member${n===1?'':'s'} (${esc(mlAudName())})?</b><div class="s">Subject: ${esc(mlD.subject.trim())}. This cannot be undone once it is sent.</div><div class="ml-actions"><button type="button" class="p" onclick="mlSend()">Yes, send now</button><button type="button" class="ml-sec" onclick="mlCancel()">Cancel</button></div></div>`;

function mlToggleList(){const l=$('mlList');if(l)l.style.display=l.style.display==='none'?'flex':'none'}
function mlCancel(){mlConfirm=false;const c=$('mlConfirmBox');if(c)c.innerHTML=''}
function mlAsk(){
 mlErr='';const bad=mlCheck();if(bad){mlErr=bad;return render()}
 if(!(mlCfg&&mlCfg.enabled)){mlErr='Sending from the portal is not switched on yet. Use "Open in my email app" below.';return render()}
 mlConfirm=true;render();const c=$('mlConfirmBox');if(c)c.scrollIntoView({block:'center'});
}
function mlPreview(){
 mlErr='';const bad=mlCheck();if(bad){mlErr=bad;return render()}
 const w=window.open('','_blank');if(!w){mlErr='Allow pop-ups to see the preview.';return render()}
 w.document.write('<!doctype html><meta charset="utf-8"><title>Preview</title><body style="margin:20px;background:#f3f6fd"><p style="font:13px Arial;color:#65728a">Subject: <b>'+esc(mlD.subject.trim())+'</b></p><div style="background:#fff;padding:20px;border-radius:10px">'+mlBodyHtml()+'</div>');w.document.close();
}
async function mlSend(){
 if(mlBusy)return;mlErr='';const bad=mlCheck();if(bad){mlErr=bad;mlConfirm=false;return render()}
 if(!(mlCfg&&mlCfg.enabled)){mlErr='Sending from the portal is not switched on yet.';mlConfirm=false;return render()}
 const R=mlRecipients(),campaign=(crypto.randomUUID?crypto.randomUUID():String(Date.now())+Math.random().toString(16).slice(2)).replace(/-/g,'').slice(0,24),n=Math.ceil(R.length/ML_GROUP);
 mlBusy=true;mlConfirm=false;render();
 try{
  const b=db.batch(),msg={subject:mlD.subject.trim(),text:mlBodyText(),html:mlBodyHtml()};
  for(let i=0;i<n;i++)b.set(db.collection('mail').doc(),{to:[ML_FROM],bcc:R.slice(i*ML_GROUP,(i+1)*ML_GROUP).map(x=>x.email),replyTo:ML_FROM,message:msg,campaign,batch:i+1,of:n,recipients:R.length,audience:mlAudName().slice(0,60),createdBy:U.uid,createdByName:me.name||mlRole(),createdAt:TS()});
  await b.commit();
  mlFlash='Your email to '+R.length+' member'+(R.length===1?'':'s')+' has been queued for delivery. Check "Recent emails" below for the status.';mlD.subject='';mlD.body='';
  mlBusy=false;await mlLoad(true);if(tab==='mail')render();
 }catch(e){mlBusy=false;mlErr='Could not send: '+((e&&e.code==='permission-denied')?'you do not have permission.':(e&&e.message)||'try again.');render()}
}
/* Test: the same email, to the sender only (subject starts with [TEST]) */
async function mlTest(){
 if(mlBusy)return;mlErr='';const s=mlD.subject.trim(),b=mlD.body.trim(),to=(U&&U.email||'').toLowerCase();
 if(s.length<3||s.length>140)mlErr='Write a subject of 3 to 140 characters first.';
 else if(b.length<5||b.length>5000)mlErr='Write the message first (5,000 characters at most).';
 else if(!(mlCfg&&mlCfg.enabled))mlErr='Sending from the portal is not switched on yet. Use "Open in my email app" below.';
 else if(!ML_EMAIL.test(to))mlErr='Your account has no email address to send the test to.';
 if(mlErr)return render();
 mlBusy=true;mlConfirm=false;render();
 try{
  await db.collection('mail').doc().set({to:[ML_FROM],bcc:[to],replyTo:ML_FROM,message:{subject:'[TEST] '+s,text:mlBodyText(),html:mlBodyHtml()},campaign:(crypto.randomUUID?crypto.randomUUID():String(Date.now())+Math.random().toString(16).slice(2)).replace(/-/g,'').slice(0,24),batch:1,of:1,recipients:1,audience:'Test to myself',createdBy:U.uid,createdByName:me.name||mlRole(),createdAt:TS()});
  mlFlash='A test email has been queued for '+to+'. Check your inbox (and spam) in a minute; your message is kept so you can send it to members.';
  mlBusy=false;await mlLoad(true);if(tab==='mail')render();
 }catch(e){mlBusy=false;mlErr='Could not send the test: '+((e&&e.code==='permission-denied')?'you do not have permission.':(e&&e.message)||'try again.');render()}
}
async function mlSetCfg(){
 const m=$('mlCfgMsg'),say=(t,ok)=>{if(m){m.style.display='block';m.className='msg'+(ok?' ok':'');m.textContent=t}};
 const on=$('mlCfgOn').checked;
 try{await db.collection('settings').doc('mailConfig').set({enabled:on,updatedBy:U.uid,updatedAt:TS()});mlCfg={enabled:on};mlFlash=on?'Saved. Sending from the portal is switched on, from '+ML_FROM+'.':'Saved. Sending from the portal is switched off.';render()}
 catch(e){say('Could not save the setting.')}
}

/* Email-app method: split the members so every link stays short enough */
function mlMailto(list){
 return 'mailto:?bcc='+encodeURIComponent(list.join(','))+'&subject='+encodeURIComponent(mlD.subject.trim())+'&body='+encodeURIComponent(mlBodyText());
}
function mlLinkGroups(){
 const R=mlRecipients().map(x=>x.email),out=[];let cur=[];
 const baseLen=mlMailto([]).length;
 for(const e of R){
  if(cur.length&&(baseLen+encodeURIComponent(cur.concat(e).join(',')).length>ML_URL_MAX||cur.length>=ML_GROUP)){out.push(cur);cur=[]}
  cur.push(e);
 }
 if(cur.length)out.push(cur);return out;
}
function mlOpen(i){
 mlErr='';const bad=mlCheck();if(bad){mlErr=bad;return render()}
 const g=mlLinkGroups()[i];if(g)window.location.href=mlMailto(g);
}
async function mlCopy(what){
 const t=what==='emails'?mlRecipients().map(x=>x.email).join(', '):(mlD.subject.trim()?'Subject: '+mlD.subject.trim()+'\n\n':'')+mlBodyText(),m=$('mlCopyMsg');
 try{await navigator.clipboard.writeText(t);if(m)m.textContent=what==='emails'?'All addresses copied. Paste them into the BCC field.':'Message copied.'}
 catch(e){if(m)m.textContent='Could not copy automatically. Select the text and copy it yourself.'}
}
window.addEventListener('load',()=>{try{auth.onAuthStateChanged(u=>{if(!u){mlD={subject:'',body:'',aud:'all',one:'',uid:''};mlCfg=null;mlRecent=null;mlConfirm=false}})}catch(e){}});
