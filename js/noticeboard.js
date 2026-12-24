/* NOTICE BOARD: the notice card at the top of every member's home page, styled exactly like the "Your next step" card.
   - Shows ONE notice at a time: admin announcements first (important ones first), then the member's own reminders
     (monthly saving, annual subscription, fines, upcoming meeting). Notices slide off to the left every 9 seconds and the
     next slides in; it pauses while the member is hovering, touching or reading. Tap a notice to read it in full.
   - Reminders are calculated from records the member can already read. Nothing here writes financial data.
   - Admin: "Announcements" page (adminNotices) posts to the existing `announcements` collection.
   Edit-safe: this file only wraps home() and adds adminNoticesPage(); it does not change any other screen. */

window.NB=window.NB||{id:'',paused:0,open:0,all:null,loading:0,busy:0};

/* ---------- small helpers ---------- */
const nbKey=()=>'ezNB:'+(U&&U.uid||'x');
function nbRead(){try{return JSON.parse(localStorage.getItem(nbKey())||'{}')||{}}catch(_){return {}}}
function nbWrite(o){try{const k=Object.keys(o);if(k.length>80)k.sort().slice(0,k.length-80).forEach(x=>delete o[x]);localStorage.setItem(nbKey(),JSON.stringify(o))}catch(_){}}
const nbDate=ts=>ts&&ts.toDate?ts.toDate():(ts instanceof Date?ts:null);
const nbFmt=d=>d.toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric'});
const NB_ICON={
 important:'<path d="M12 4 3 19.5h18z"/><path d="M12 10v4.5M12 17v.2"/>',
 news:'<path d="M4 9v6h3l5 4V5L7 9z"/><path d="M16 9.5a4 4 0 0 1 0 5"/>',
 book:'<path d="M4.5 5.5c2.8-.8 5.3-.5 7.5 1 2.2-1.5 4.7-1.8 7.5-1v12.5c-2.8-.8-5.3-.5-7.5 1-2.2-1.5-4.7-1.8-7.5-1z"/><path d="M12 6.5V19"/>',
 meeting:'<rect x="3.5" y="5" width="17" height="15" rx="2"/><path d="M3.5 10h17M8 3.5v3M16 3.5v3"/>',
 saving:'<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5v9M9.5 10.2c0-1 1-1.7 2.5-1.7s2.5.7 2.5 1.7-1 1.5-2.5 1.8-2.5.8-2.5 1.8 1 1.7 2.5 1.7 2.5-.7 2.5-1.7"/>',
 subscription:'<path d="M7 3.5h7l4 4V20a.5.5 0 0 1-.5.5h-10.5a.5.5 0 0 1-.5-.5V4a.5.5 0 0 1 .5-.5z"/><path d="M14 3.5V8h4M9 12.5h6M9 16h6"/>',
 fine:'<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12.5M12 16v.2"/>'
};
const nbSvg=k=>`<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${NB_ICON[k]||NB_ICON.news}</svg>`;

/* ---------- how a notice is written and laid out ----------
   The message stays plain text (so older announcements still work). A few simple line patterns turn it into a tidy notice:
     # Heading  (or a short line ending with a colon, e.g. "What to bring:")   -> heading
     - item  /  • item  /  1. item                                              -> bullet or numbered list
     Date: ...  Time: ...  Venue: ...  Deadline: ...                            -> event detail lines with an icon
     **text**                                                                   -> bold
     any other line                                                             -> paragraph (a blank line separates paragraphs)
   Everything is escaped first, so nothing a poster types can run as code. */
const NB_FACT_ICON={
 date:'<rect x="3.5" y="5" width="17" height="15" rx="2"/><path d="M3.5 10h17M8 3.5v3M16 3.5v3"/>',
 time:'<circle cx="12" cy="12" r="8.5"/><path d="M12 7v5l3 2"/>',
 venue:'<path d="M12 21s6.5-5.6 6.5-11a6.5 6.5 0 0 0-13 0c0 5.4 6.5 11 6.5 11z"/><circle cx="12" cy="10" r="2.3"/>',
 deadline:'<path d="M6 3.5v17M6 5h11l-2.2 3.5L17 12H6"/>',
 other:'<circle cx="12" cy="12" r="3"/>'
};
const NB_FACT_KEYS={date:'date',when:'date',day:'date',starts:'date',ends:'date',time:'time',venue:'venue',where:'venue',location:'venue',place:'venue',deadline:'deadline',due:'deadline','due date':'deadline','pay by':'deadline',rsvp:'deadline',contact:'other',fee:'other',cost:'other',amount:'other',author:'other',book:'other',dress:'other'};
function nbBold(s){return esc(s).replace(/\*\*(.+?)\*\*/g,'<strong>$1</strong>')}
function nbRich(body){
 const lines=String(body||'').replace(/\r/g,'').split('\n'),out=[];let list='',facts=false;
 const close=()=>{if(list){out.push('</'+list+'>');list=''}if(facts){out.push('</div>');facts=false}};
 lines.forEach(raw=>{
  const t=raw.trim();if(!t){close();return}
  let m=t.match(/^#{1,3}\s+(.+)$/);
  if(m){close();out.push('<h4 class="nb-h">'+nbBold(m[1])+'</h4>');return}
  m=t.match(/^([A-Za-z ]{2,12})\s*[:\-–]\s*(.+)$/);
  if(m&&NB_FACT_KEYS[m[1].trim().toLowerCase()]){
   if(list){out.push('</'+list+'>');list=''}
   if(!facts){out.push('<div class="nb-facts">');facts=true}
   const kind=NB_FACT_KEYS[m[1].trim().toLowerCase()],label=m[1].trim().replace(/^./,c=>c.toUpperCase());
   out.push(`<div class="nb-fact nb-fact-${kind}"><span class="nb-fi"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${NB_FACT_ICON[kind]}</svg></span><span class="nb-ft"><small>${esc(label)}</small><b>${nbBold(m[2])}</b></span></div>`);return}
  m=t.match(/^(?:([-•*–])|(\d+)[.)])\s+(.+)$/);
  if(m){if(facts){out.push('</div>');facts=false}const want=m[2]?'ol':'ul';if(list!==want){if(list)out.push('</'+list+'>');out.push('<'+want+' class="nb-list">');list=want}out.push('<li>'+nbBold(m[3])+'</li>');return}
  close();
  if(/^[^:]{2,50}:$/.test(t)&&!/^https?:/i.test(t)){out.push('<h4 class="nb-h">'+nbBold(t.slice(0,-1))+'</h4>');return}
  out.push('<p>'+nbBold(t)+'</p>');
 });
 close();return out.join('');
}

/* ---------- announcements the member should see ---------- */
/* photos stored on an announcement: small embedded JPEGs (no Firebase Storage needed), at most three */
function nbPhotos(p){return Array.isArray(p)?p.filter(u=>typeof u==='string'&&/^data:image\/jpeg;base64,/.test(u)).slice(0,3):[]}
function nbAnnouncements(list){
 const now=Date.now(),out=[];
 (list||[]).forEach(a=>{
  const made=nbDate(a.createdAt),exp=nbDate(a.expiresAt),age=made?(now-made.getTime())/864e5:0,imp=a.kind==='important';
  if(exp?exp.getTime()<now:age>14)return;
  const ed=nbDate(a.editedAt);out.push({id:'ann-'+a.id+(ed?'-e'+ed.getTime():''),kind:a.kind||'news',tone:imp?'important':'news',
   label:imp?'IMPORTANT':({book:'BOOK OF THE MONTH',meeting:'MEETING'}[a.kind]||'ANNOUNCEMENT'),
   when:made?nbFmt(made):'',title:a.title||'Announcement',body:a.body||'',photos:nbPhotos(a.photos),action:null,
   dismissible:!imp,rank:imp?0:1,t:made?made.getTime():now});
 });
 return out.sort((x,y)=>x.rank-y.rank||y.t-x.t);
}

/* ---------- reminders worked out from the member's own records (same formulas as the Overview page) ---------- */
function nbReminders(){
 if(!me||me.status!=='active')return [];
 const now=new Date(),A=mine.filter(e=>e.status==='approved'),out=[],mon=now.toLocaleDateString('en-GB',{month:'long',year:'numeric'}),day=now.toISOString().slice(0,10);
 const push=(o)=>out.push({tone:'reminder',dismissible:true,rank:2,t:0,when:'',action:null,...o});
 if(me.joinedAt&&me.joinedAt.toDate){
  const months=Math.max(0,Math.floor((now-me.joinedAt.toDate())/2629800000)),req=ezSave(months),
   paid=A.filter(e=>e.type==='saving'&&e.date&&e.date.startsWith(ym(now))).reduce((v,e)=>v+(Number(e.amount)||0),0),due=ezDue(A,me.joinedAt.toDate(),now).left;
  if(due>0)push({id:'rem-saving-'+ym(now),kind:'saving',label:'REMINDER · SAVINGS',title:'Monthly saving due',body:'Your savings up to '+mon+' are not complete yet. You can pay in instalments.\n- Still to save: **'+NF(due)+'**\n- Approved this month: '+NF(paid),action:['Open NowPay','nowpay']});
  const yrs=Math.floor(((now-me.joinedAt.toDate())/2629800000)/12),j=me.joinedAt.toDate(),st=new Date(j.getFullYear()+yrs,j.getMonth(),j.getDate()),en=new Date(j.getFullYear()+yrs+1,j.getMonth(),j.getDate()),need=ezSub(st),
   sp=A.filter(e=>e.type==='subscription'&&(yrs===0||e.date>=st.toISOString().slice(0,10))&&e.date<en.toISOString().slice(0,10)).reduce((v,e)=>v+(Number(e.amount)||0),0);
  if(sp<need)push({id:'rem-sub-'+yrs+'-'+day,kind:'subscription',label:'REMINDER · SUBSCRIPTION',title:'Annual subscription',body:'Your subscription for this membership year is not complete.\n- Still due: **'+NF(need-sp)+'**\nDeadline: '+nbFmt(en),action:['Open NowPay','nowpay']});
 }
 /* Fines: the system has no "fine owed" ledger, so this flags an unexcused absence (no accepted apology) from this or last month
    that has no fine record yet. The CFO decides whether a fine applies and records it. */
 try{
  const prev=ym(new Date(now.getFullYear(),now.getMonth()-1,1)),att=mine.filter(e=>e.type==='attendance'&&e.date&&(e.date.startsWith(ym(now))||e.date.startsWith(prev))),
   fines=mine.filter(e=>e.type==='fine'&&e.status!=='rejected'),
   miss=att.filter(e=>{const w=attWord(e);return w!=='present'&&w!=='excused'&&!apos.some(a=>a.uid===U.uid&&a.eventId===e.meetingId&&a.status==='accepted')&&!fines.some(f=>f.date&&f.date.slice(0,7)===e.date.slice(0,7))}).sort((a,b)=>b.date.localeCompare(a.date))[0];
  if(miss)push({id:'rem-fine-'+miss.id,kind:'fine',label:'REMINDER · FINES',title:'Absence recorded on '+nbFmt(new Date(miss.date+'T12:00:00')),body:'No accepted apology is on file for this meeting.\n- If a fine applies, the CFO will record it\n- You can then pay through NowPay\nQuestions? Ask the CFO.',action:['Ask a question','aud']});
 }catch(_){}
 /* Meeting in the next 7 days */
 const nx=events.filter(e=>e.start&&e.start.toDate&&e.start.toDate()>now).sort((a,b)=>a.start.toDate()-b.start.toDate())[0];
 if(nx){const d=nx.start.toDate(),days=Math.ceil((d-now)/864e5);
  if(days<=7)push({id:'rem-meet-'+nx.id,kind:'meeting',label:'REMINDER · MEETING',title:nx.title||'Upcoming meeting',body:(days<=1?'Tomorrow':days===0?'Today':'In '+days+' days')+'. Please be on time.\nDate: '+d.toLocaleDateString('en-GB',{weekday:'long',day:'numeric',month:'long'})+'\nTime: '+d.toLocaleTimeString('en-GB',{hour:'2-digit',minute:'2-digit'})+(nx.location?'\nVenue: '+(typeof meetWhere==='function'?meetWhere(nx.location):nx.location):''),action:['Open calendar','cal']});
 }
 return out;
}

function nbItems(){
 const gone=nbRead(),all=[...nbAnnouncements(anns),...nbReminders()];
 return all.filter(x=>!(x.dismissible&&gone[x.id]));
}

/* ---------- rendering ----------
   The board is built from the same markup as the "Your next step" card (.mv-next), so it has the same size, colours and layout:
   icon tile | label + title + one-line summary | gold button. Every 9 seconds the current notice slides off to the left
   and the next one slides in from the right. Tap a notice (or "Read notice") to open the full message. */
function nbPlain(body){
 return String(body||'').replace(/\r/g,'').split('\n').map(l=>l.trim().replace(/^#{1,3}\s+/,'').replace(/^(?:[-•*–]|\d+[.)])\s+/,'').replace(/\*\*/g,'')).filter(Boolean).join(' · ');
}
function nbCard(x,i,n,preview){
 const act=preview?'':(x.action?`<button type="button" class="mv-btn gold" onclick="goTab('${x.action[1]}')">${esc(x.action[0])}</button>`:`<button type="button" class="mv-btn gold" onclick="nbOpen()">Read notice</button>`),
  tag=esc(x.label)+(n>1?` · ${i+1}/${n}`:''),
  tap=preview?'':' role="button" tabindex="0" onclick="nbOpen()" onkeydown="if(event.key===\'Enter\'||event.key===\' \'){event.preventDefault();nbOpen()}"';
 const ty=x.tone==='important'?'important':(x.kind||'news'),ph=(x.photos||[]),
  thumb=ph.length?`<div class="nb-thumb"${preview?'':' role="button" tabindex="0" aria-label="Open the announcement with its photos" onclick="nbOpen()"'}><img src="${esc(ph[0])}" alt="" loading="lazy">${ph.length>1?`<em>+${ph.length-1}</em>`:''}</div>`:'';
 return `<div class="mv-next nb-next nb-t-${esc(ty)}${ph.length?' nb-has-photo':''}"><span class="mv-next-ico">${nbSvg(x.tone==='important'?'important':x.kind)}</span><div class="mv-next-body"${tap}><p class="mv-eyebrow light">${tag}</p><b>${esc(x.title)}</b><span>${esc(nbPlain(x.body))}</span></div>${thumb}${act}</div>`;
}
function nbInner(){
 const items=nbItems();if(!items.length)return null;
 let i=items.findIndex(x=>x.id===NB.id);if(i<0)i=0;NB.id=items[i].id;
 return {html:nbCard(items[i],i,items.length),tone:items[i].tone,kind:items[i].kind};
}
function nbHTML(){
 const r=nbInner();if(!r)return '';
 return `<section id="nb" class="nb" role="region" aria-roledescription="carousel" aria-label="Notice board" onmouseenter="NB.paused=1" onmouseleave="NB.paused=0" onfocusin="NB.paused=1" onfocusout="NB.paused=0" ontouchstart="NB.paused=1" ontouchend="setTimeout(function(){NB.paused=0},6000)"><div class="nb-slide" aria-live="polite">${r.html}</div></section>`;
}
function nbHint(){}
const nbReduced=()=>window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
/* dir: 1 = slide the next notice in from the right; 0 = swap at once */
function nbPaint(dir){
 const el=$('nb');if(!el)return;const r=nbInner();
 if(!r){el.remove();return}
 const s=el.querySelector('.nb-slide');if(!s)return;
 if(!dir||nbReduced()||!s.firstElementChild){s.innerHTML=r.html;return}
 if(NB.busy)return;NB.busy=1;s.classList.add('nb-out');
 setTimeout(()=>{s.innerHTML=r.html;s.classList.remove('nb-out');s.classList.add('nb-pre');void s.offsetWidth;s.classList.remove('nb-pre');NB.busy=0},430);
}
function nbStep(d){if(NB.busy)return;const it=nbItems();if(it.length<2)return;let i=it.findIndex(x=>x.id===NB.id);if(i<0)i=0;NB.id=it[(i+d+it.length)%it.length].id;nbPaint(1)}
/* full message in a simple sheet */
/* photos in the full message: a column on the right-hand side, text flows beside it; tap a photo to see it full size */
function nbPics(p){p=p||[];if(!p.length)return '';return `<div class="nb-pics nb-pics-${p.length}">${p.map((u,i)=>`<button type="button" class="nb-pic" aria-label="View photo ${i+1} of ${p.length}" onclick="nbZoom(${i})"><img src="${esc(u)}" alt="Announcement photo ${i+1}" loading="lazy"></button>`).join('')}</div>`}
function nbZoom(i){
 const x=nbItems().find(v=>v.id===NB.id);if(!x||!(x.photos||[])[i])return;
 const z=document.createElement('div');z.id='nbZoom';z.className='nb-zoom';z.setAttribute('role','dialog');z.setAttribute('aria-label','Photo');
 z.onclick=()=>z.remove();z.innerHTML=`<img src="${esc(x.photos[i])}" alt="Announcement photo ${i+1}"><button type="button" class="nb-zoom-x" aria-label="Close photo">×</button>`;
 document.body.appendChild(z);
}
function nbNav(d){const it=nbItems(),i=it.findIndex(v=>v.id===NB.id);if(it.length<2||i<0)return;NB.id=it[(i+d+it.length)%it.length].id;nbOpen();try{nbPaint(0)}catch(_){}}
function nbOpen(){
 const it=nbItems(),idx=it.findIndex(v=>v.id===NB.id),x=it[idx];if(!x)return;NB.open=1;NB.paused=1;nbClose(1);
 const m=document.createElement('div');m.id='nbModal';m.className='nb-modal nb-t-'+(x.tone==='important'?'important':(x.kind||'news'));m.onclick=e=>{if(e.target===m)nbClose()};
 /* one clear gold action: the notice's own action (Open calendar, View money...) or "Got it"; Dismiss/Close are quiet */
 const main=x.action?`<button type="button" class="mv-btn gold" onclick="nbClose();goTab('${x.action[1]}')">${esc(x.action[0])}</button>`:`<button type="button" class="mv-btn gold" onclick="nbClose()">Got it</button>`,
  dis=x.dismissible?`<button type="button" class="mv-btn nb-quiet" onclick="nbDismiss('${esc(x.id)}')">Dismiss</button>`:'',
  cls=x.action?`<button type="button" class="mv-btn nb-quiet" onclick="nbClose()">Close</button>`:'',
  arr='<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">',
  nav=it.length>1?`<div class="nb-nav"><button type="button" onclick="nbNav(-1)" aria-label="Previous notice">${arr}<path d="M15 6l-6 6 6 6"/></svg>Previous</button><span>${idx+1} of ${it.length}</span><button type="button" onclick="nbNav(1)" aria-label="Next notice">Next${arr}<path d="M9 6l6 6-6 6"/></svg></button></div>`:'';
 m.innerHTML=`<div class="nb-sheet" role="dialog" aria-modal="true" aria-label="${esc(x.title)}"><div class="nb-grab" aria-hidden="true"></div><div class="nb-sh-top"><span class="nb-sh-ico">${nbSvg(x.tone==='important'?'important':x.kind)}</span><div><p class="nb-sh-tag"><span class="nb-chip">${esc(x.label)}</span>${x.when?'<span>'+esc(x.when)+'</span>':''}</p><h3>${esc(x.title)}</h3></div><button type="button" class="nb-sh-x" aria-label="Close" onclick="nbClose()">×</button></div><div class="nb-full">${nbPics(x.photos)}${nbRich(x.body)}</div>${nav}<div class="nb-sh-act">${main}${cls}${dis}</div></div>`;
 document.body.appendChild(m);document.addEventListener('keydown',nbEsc);
}
function nbEsc(e){if(e.key!=='Escape')return;const z=document.getElementById('nbZoom');if(z){z.remove();return}nbClose()}
function nbClose(keep){const z=document.getElementById('nbZoom');if(z)z.remove();const m=document.getElementById('nbModal');if(m)m.remove();document.removeEventListener('keydown',nbEsc);if(!keep){NB.open=0;NB.paused=0}}
function nbDismiss(id){const o=nbRead();o[id]=Date.now();nbWrite(o);nbClose();nbPaint(0)}
/* automatic rotation: every 9 seconds the notice slides off and the next slides in; stops while reading, hovering or touching */
if(!window.__nbTimer){window.__nbTimer=setInterval(()=>{try{
 if(NB.paused||NB.open||document.hidden||!$('nb'))return;nbStep(1)}catch(_){}},9000)}

/* put the banner at the very top of the member Overview */
(function(){const base=home;home=function(){const h=base.apply(this,arguments);try{const b=nbHTML();if(b){setTimeout(nbHint,0);setTimeout(nbHint,400)}return b?h.replace('<div class="mv">','<div class="mv">'+b):h}catch(e){console.warn('Notice board skipped:',e);return h}}})();

/* ---------- ADMIN: Announcements page ---------- */
/* photos chosen in the composer: [{blob,url}] — shrunk to about 1400 px (JPEG) before upload so they load fast on mobile data */
const NB_MAXPICS=3;
NB.pics=NB.pics||[];
function nbShrink(file){
 return new Promise((res,rej)=>{
  const im=new Image(),u=URL.createObjectURL(file);
  im.onload=()=>{URL.revokeObjectURL(u);
   /* keep each photo under about 140 KB so three fit comfortably inside one Firestore document */
   let side=1000,q=.74,out='';
   for(let n=0;n<12;n++){
    const k=Math.min(1,side/Math.max(im.naturalWidth,im.naturalHeight)),c=document.createElement('canvas');
    c.width=Math.max(1,Math.round(im.naturalWidth*k));c.height=Math.max(1,Math.round(im.naturalHeight*k));
    const g=c.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,c.width,c.height);g.drawImage(im,0,0,c.width,c.height);
    out=c.toDataURL('image/jpeg',q);if(out.length<=190000)break;
    if(q>.5)q-=.08;else side=Math.round(side*.82);
   }
   out.length<=240000?res(out):rej(new Error('That photo is too detailed to shrink enough. Try a different one.'));
  };
  im.onerror=()=>{URL.revokeObjectURL(u);rej(new Error('That file could not be read as a photo. Use a JPG, PNG or WebP image.'))};
  im.src=u;
 });
}
async function nbAddPics(inp){
 const files=[...(inp.files||[])];inp.value='';
 try{
  for(const f of files){
   if(NB.pics.length>=NB_MAXPICS)throw'You can add up to '+NB_MAXPICS+' photos.';
   if(!/^image\//.test(f.type||''))throw'Only photos can be added.';
   NB.pics.push({url:await nbShrink(f),name:f.name});
  }
  note('nbmsg','');
 }catch(e){note('nbmsg',e&&e.message?e.message:e)}
 nbPicsPaint();nbPreview();
}
function nbRmPic(i){NB.pics.splice(i,1);nbPicsPaint();nbPreview()}
function nbPicsHTML(){
 const th=NB.pics.map((p,i)=>`<div class="nbx-ph"><img src="${esc(p.url)}" alt="Photo ${i+1}"><button type="button" class="nbx-rm" aria-label="Remove photo ${i+1}" onclick="nbRmPic(${i})" style="position:absolute!important;top:5px!important;right:5px!important;width:26px!important;height:26px!important;min-width:0!important;min-height:0!important;padding:0!important;margin:0!important;border:0!important;border-radius:50%!important;background:rgba(4,20,56,.82)!important;color:#fff!important;font-size:17px!important;line-height:1!important;box-shadow:none!important;display:grid!important;place-items:center!important">×</button></div>`).join('');
 const add=NB.pics.length<NB_MAXPICS?`<label class="nbx-add"><input type="file" accept="image/*" multiple onchange="nbAddPics(this)"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="3"/><circle cx="9" cy="11" r="2"/><path d="M21 16l-5-5-8 8"/></svg><span>${NB.pics.length?'Add another':'Add photo'}</span></label>`:'';
 return th+add;
}
function nbPicsPaint(){const e=$('nbPics');if(e)e.innerHTML=nbPicsHTML()}
const NB_KINDS=[['important','Important (cannot be dismissed)'],['news','News'],['book','Book of the month'],['meeting','Meeting']];
async function nbLoadAll(){if(NB.loading)return;NB.loading=1;try{const s=await db.collection('announcements').orderBy('createdAt','desc').limit(50).get();NB.all=s.docs.map(d=>({id:d.id,...d.data()}))}catch(e){NB.all=anns.slice()}NB.loading=0;if(tab==='adminNotices')render()}
function nbDraft(){
 const k=($('nbk')||{}).value||'important',t=(($('nbt')||{}).value||'').trim(),b=(($('nbb')||{}).value||'').trim();
 return {id:'draft',kind:k,tone:k==='important'?'important':'news',label:k==='important'?'IMPORTANT':({book:'BOOK OF THE MONTH',meeting:'MEETING'}[k]||'ANNOUNCEMENT'),when:nbFmt(new Date()),title:t||'Your title appears here',body:b||'Your message appears here.',photos:NB.pics.map(p=>p.url),dismissible:k!=='important'};
}
function nbPreview(){const p=$('nbPrev');if(!p)return;const d=nbDraft();p.className='nb nb-preview';p.querySelector('.nb-slide').innerHTML=nbCard(d,0,1,true);const c=$('nbCnt');if(c)c.textContent=(($('nbb')||{}).value||'').length+' / 1000'}
/* composer helpers: add a layout line at the cursor, or start from a ready-made event layout */
function nbInsert(txt){
 const t=$('nbb');if(!t)return;const v=t.value,a=t.selectionStart==null?v.length:t.selectionStart,b=t.selectionEnd==null?a:t.selectionEnd,
  pre=(a>0&&v[a-1]!=='\n')?'\n':'',s=v.slice(0,a)+pre+txt+v.slice(b);
 if(s.length>t.maxLength)return;t.value=s;const c=a+pre.length+txt.length;t.focus();t.setSelectionRange(c,c);nbPreview();
}
function nbTemplate(){
 const t=$('nbb');if(!t)return;if(t.value.trim()&&!confirm('Replace the message with the event layout?'))return;
 t.value='Please join us for the meeting.\nDate: \nTime: \nVenue: \nWhat to bring:\n- \n- \nDeadline: ';t.focus();nbPreview();
}
/* edit an announcement: it is loaded back into the form above; "Save changes" updates it in place */
function nbEdit(id){
 if(me.role!=='admin')return;
 const a=(NB.all||anns).find(x=>x.id===id);if(!a)return;
 NB.edit=id;NB.pics=nbPhotos(a.photos).map(u=>({url:u,name:''}));
 render();
 setTimeout(()=>{
  const set=(i,v)=>{const e=$(i);if(e)e.value=v};
  set('nbk',a.kind||'news');set('nbt',a.title||'');set('nbb',a.body||'');set('nbd','0');
  nbPicsPaint();nbPreview();
  const c=$('nbCompose');if(c)c.scrollIntoView({behavior:'smooth',block:'start'});
 },30);
}
function nbCancelEdit(){NB.edit=null;NB.pics=[];render()}
async function nbPost(){
 try{
  if(me.role!=='admin'&&me.role!=='secretary')throw'Only the administrator can post announcements.';
  const k=$('nbk').value,t=$('nbt').value.trim(),b=$('nbb').value.trim(),days=parseInt($('nbd').value,10)||7;
  if(!t||!b)throw'Enter a title and a message.';if(t.length>120||b.length>1000)throw'Title: 120 characters, message: 1000 characters at most.';
  const btn=$('nbgo');if(btn)btn.disabled=true;
  const photos=NB.pics.map(p=>p.url);
  if(NB.edit){
   if(me.role!=='admin')throw'Only the administrator can edit announcements.';
   const upd={title:t,body:b,kind:k,editedAt:TS(),photos:photos.length?photos:firebase.firestore.FieldValue.delete()},keep=$('nbd').value==='0';
   if(!keep)upd.expiresAt=firebase.firestore.Timestamp.fromDate(new Date(Date.now()+days*864e5));
   await db.collection('announcements').doc(NB.edit).update(upd);NB.edit=null;
  }else{
   const doc={title:t,body:b,kind:k,createdBy:U.uid,createdAt:TS(),expiresAt:firebase.firestore.Timestamp.fromDate(new Date(Date.now()+days*864e5))};
   if(photos.length)doc.photos=photos;
   await db.collection('announcements').add(doc);
  }
  NB.pics=[];
  NB.all=null;NB.id='';await refresh();render();
 }catch(e){const btn=$('nbgo');if(btn){btn.disabled=false;btn.textContent=NB.edit?'Save changes':'Post to all members'}note('nbmsg',e&&e.code&&/permission-denied|unauthorized/.test(e.code)?'You are not allowed to post this. Deploy the updated firestore.rules, then try again.':(e&&e.message)||e)}
}
async function nbRemove(id){
 if(me.role!=='admin')return;if(!confirm('Remove this announcement for every member?'))return;
 try{await db.collection('announcements').doc(id).delete();NB.all=null;await refresh();render()}catch(e){alert(e&&e.code==='permission-denied'?'You are not allowed to remove this announcement.':(e.message||e))}
}
function adminNoticesPage(){
 if(!['admin','secretary'].includes(me.role))return `<div class="workspace-page">${workspacePageIntro('ACCESS CONTROL','Page unavailable','Only the administrator can post announcements.')}</div>`;
 if(!NB.all&&!NB.loading)nbLoadAll();
 const list=NB.all||anns,now=Date.now();
 const isLive=a=>{const made=nbDate(a.createdAt),exp=nbDate(a.expiresAt);return exp?exp.getTime()>now:(made?(now-made.getTime())/864e5<=14:true)};
 const nLive=list.filter(isLive).length,nImp=list.filter(a=>isLive(a)&&a.kind==='important').length;
 const kindName=k=>k==='important'?'Important':({book:'Book of the month',meeting:'Meeting'}[k]||'News');
 const rows=list.map(a=>{const made=nbDate(a.createdAt),exp=nbDate(a.expiresAt),live=isLive(a);
  return `<div class="nbx-item"><span class="nbx-ico nbx-${esc(a.kind||'news')}">${nbSvg(a.kind==='important'?'important':(a.kind||'news'))}</span><div class="nbx-text"><b>${esc(a.title)}</b><span class="nbx-meta"><span class="nbx-chip nbx-${esc(a.kind||'news')}">${esc(kindName(a.kind))}</span>${made?nbFmt(made):'just now'}${exp?' · until '+nbFmt(exp):''}${nbDate(a.editedAt)?' · edited':''}${nbPhotos(a.photos).length?' · '+nbPhotos(a.photos).length+' photo'+(nbPhotos(a.photos).length>1?'s':''):''}</span></div><div class="nbx-side"><span class="nbx-status ${live?'live':'ended'}">${live?'Live':'Ended'}</span>${me.role==='admin'?`<button type="button" class="nbx-edit" onclick="nbEdit('${esc(a.id)}')">Edit</button><button type="button" class="nbx-remove" onclick="nbRemove('${esc(a.id)}')">Remove</button>`:''}</div></div>`}).join('')||'<p class="nbx-empty">No announcements yet. Post your first notice above.</p>';
 return `<div class="workspace-page nbx">${workspacePageIntro('COMMUNICATION','Announcements','Post a notice that appears at the top of every member’s home page. Members see one notice at a time, together with their own reminders.')}
<div class="nbx-stats"><div><b>${nLive}</b><span>Live now</span></div><div><b>${nImp}</b><span>Important</span></div><div><b>${list.length}</b><span>Total posted</span></div></div>
<section id="nbCompose" class="workspace-section nbx-compose"><div class="nbx-head"><span class="nbx-step">1</span><div><h3>${NB.edit?'Edit announcement':'New announcement'}</h3><p>${NB.edit?'Change anything, check the preview, then save. Members see the updated version.':'Write it, check the preview, then post.'}</p></div></div>
<div class="nbx-grid"><label class="s nbx-wide">Type<select id="nbk" onchange="nbPreview()">${NB_KINDS.map(x=>`<option value="${x[0]}">${x[1]}</option>`).join('')}</select></label>
<label class="s nbx-wide">Title<input id="nbt" maxlength="120" placeholder="Short, clear headline" oninput="nbPreview()"></label>
<div class="nbx-wide nbx-msg"><label class="s">Message <span id="nbCnt" class="nbx-cnt">0 / 1000</span></label>
<div class="nbx-tools" role="toolbar" aria-label="Add layout to the message"><button type="button" onclick="nbInsert('# ')">Heading</button><button type="button" onclick="nbInsert('- ')">Bullet</button><button type="button" onclick="nbInsert('Date: ')">Date</button><button type="button" onclick="nbInsert('Time: ')">Time</button><button type="button" onclick="nbInsert('Venue: ')">Venue</button><button type="button" onclick="nbInsert('Deadline: ')">Deadline</button><button type="button" class="nbx-tpl" onclick="nbTemplate()">Event layout</button></div>
<label class="s"><textarea id="nbb" rows="7" maxlength="1000" placeholder="Write the message. Use the buttons above to add a heading, bullets, or Date / Time / Venue lines." oninput="nbPreview()"></textarea></label>
<p class="nbx-hint">Start a line with <b>#</b> for a heading, <b>-</b> for a bullet, or <b>Date:</b> <b>Time:</b> <b>Venue:</b> for event details. Leave a blank line between paragraphs.</p></div>
<div class="nbx-wide nbx-photos"><label class="s">Photos <span class="nbx-cnt">optional · up to 3</span></label><div id="nbPics" class="nbx-pics">${nbPicsHTML()}</div><p class="nbx-hint">Members see the photos on the right-hand side of the announcement. Photos are resized and compressed automatically.</p></div>
<label class="s nbx-wide">Keep it visible for<select id="nbd">${NB.edit?'<option value="0" selected>Keep the current dates</option>':''}<option value="1">1 day</option><option value="3">3 days</option><option value="7"${NB.edit?'':' selected'}>7 days</option><option value="14">14 days</option><option value="30">30 days</option></select></label></div>
<p class="nbx-prev-label">Preview <span>how members will see it</span></p>
<section id="nbPrev" class="nb nb-preview"><div class="nb-slide">${nbCard(nbDraft(),0,1,true)}</div></section>
<button id="nbgo" type="button" class="p w nbx-post" onclick="nbPost()">${NB.edit?'Save changes':'Post to all members'}</button>${NB.edit?'<button type="button" class="nbx-cancel" onclick="nbCancelEdit()">Cancel editing</button>':''}<div id="nbmsg" class="msg"></div></section>
<section class="workspace-section nbx-posted"><div class="nbx-head"><span class="nbx-step">2</span><div><h3>Posted announcements</h3><p>${list.length?nLive+' live · '+(list.length-nLive)+' ended':'Nothing posted yet'}</p></div></div><div class="nbx-list">${rows}</div></section></div>`;
}
