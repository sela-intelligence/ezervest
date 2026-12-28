/* Ask an office: a member chooses an office and chats with it; whoever holds that office replies.
   Collection officeMessages (see firestore.rules). Addressed to the office, not a person, so a change of officer loses nothing. */
const OC_OFFICES={cfo:['The Treasury','Savings, payments, subscriptions, fines, statements'],secretary:['The Registry','Meetings, attendance, minutes, membership records'],cio:['InvestaRoom (CIO)','Investments, proposals and the portfolio'],auditor:['The Watchtower','Concerns about records, accountability and fairness'],admin:['Control Centre','Account access, certificates and portal help']};
let ocFilter='all',ocQuery='',ocMine=[],ocDesk=[],ocUn=[],ocKey='',ocOffice='',ocMember='',ocDraft={},ocError='',ocDeskBy={},ocDeskOffice='';
/* The offices this person answers for: their role's desk, plus any office they are appointed to (js/offices.js). */
const ocRoleDesks=['cfo','secretary','cio','auditor','admin'],
 ocDesks=()=>[...(ocRoleDesks.includes(me.role)?[me.role]:[]),...(typeof ofHeld==='function'?ofHeld():[])];
function ocUseDesk(){const d=ocDesks();if(!d.includes(ocDeskOffice))ocDeskOffice=d[0]||'';ocDesk=ocDeskBy[ocDeskOffice]||[]}
function ocSetDesk(o){ocDeskOffice=o;ocUseDesk()}
const ocTime=m=>m.createdAt&&m.createdAt.toMillis?m.createdAt.toMillis():Date.now(),
 ocSort=a=>[...a].sort((x,y)=>ocTime(x)-ocTime(y)),
 ocIsOfficer=()=>ocDesks().length>0,
 ocUnread=o=>ocMine.filter(m=>m.office===o&&m.from!==U.uid&&!m.readAt).length,
 ocDeskThreads=()=>{const by={};ocSort(ocDesk).forEach(m=>{(by[m.memberUid]=by[m.memberUid]||{id:m.memberUid,name:m.memberName,list:[]}).list.push(m)});
  return Object.values(by).map(t=>({...t,last:t.list[t.list.length-1]})).sort((a,b)=>ocTime(b.last)-ocTime(a.last))},
 ocWaiting=()=>ocDeskThreads().filter(t=>t.last.from===t.id).length,
 ocClock=m=>new Date(ocTime(m)).toLocaleTimeString('en-GB',{hour:'2-digit',minute:'2-digit'}),
 ocDay=m=>{const d=new Date(ocTime(m)),n=Math.round((new Date().setHours(0,0,0,0)-new Date(d).setHours(0,0,0,0))/864e5);return n===0?'Today':n===1?'Yesterday':d.toLocaleDateString('en-GB',{day:'numeric',month:'long',year:'numeric'})},
 ocShort=m=>{const d=ocDay(m);return d==='Today'?ocClock(m):d==='Yesterday'?d:new Date(ocTime(m)).toLocaleDateString('en-GB',{day:'2-digit',month:'2-digit',year:'2-digit'})},
 /* clock = still sending, one tick = sent, two blue ticks = read */
 ocTick=m=>!m.createdAt?'<span class="oc-tk" role="img" aria-label="Sending">◷</span>':`<span class="oc-tk ${m.readAt?'read':''}" role="img" aria-label="${m.readAt?'Read':'Sent'}">${m.readAt?'✓✓':'✓'}</span>`;

/* Office hours: Monday to Friday, 9:00 am to 5:00 pm Uganda time (UTC+3), wherever the member's phone is set. */
function ocOpenAt(ms){const d=new Date(ms+3*36e5),day=d.getUTCDay(),h=d.getUTCHours();return day>0&&day<6&&h>=9&&h<17}
const OC_CLOSED='Our Offices are open Monday to Friday, 9:00 am to 5:00 pm. Your message will be answered when the Offices open.';
/* Shown to the member while their latest message, sent out of hours, is waiting and the Offices are still closed. */
function ocAway(list){const m=list[list.length-1];return m&&m.from===U.uid&&!ocOpenAt(ocTime(m))&&!ocOpenAt(Date.now())?`<p class="oc-away" role="status">${OC_CLOSED}</p>`:''}

function ocWatch(){
 if(!U||!me)return;const desks=ocDesks(),key=U.uid+':'+me.role+':'+desks.join();if(key===ocKey){ocUseDesk();return}
 ocUn.forEach(u=>{try{u()}catch(e){}});ocUn=[];ocKey=key;ocMine=[];ocDesk=[];ocDeskBy={};ocError='';if(typeof ofUnreadDesk==='object')ofUnreadDesk={};
 const listen=(field,value,set)=>ocUn.push(db.collection('officeMessages').where(field,'==',value).onSnapshot(
  s=>{set(s.docs.map(d=>({id:d.id,...d.data()})));ocError='';ocRedraw()},
  e=>{ocError='Office messages are not available yet. Please try again later.';console.warn('officeMessages',e&&e.code||e);ocRedraw()}));
 listen('memberUid',U.uid,v=>ocMine=v.map(m=>({...m,office:(typeof OF_OLD==='object'&&OF_OLD[m.office])||m.office})));
 desks.forEach(o=>{const parts={},keys=[o,...Object.entries(typeof OF_OLD==='object'?OF_OLD:{}).filter(e=>e[1]===o).map(e=>e[0])];keys.forEach(k=>listen('office',k,rows=>{parts[k]=rows;const v=Object.values(parts).flat();ocDeskBy[o]=v;if(typeof ofUnreadDesk==='object')ofUnreadDesk[o]=v.filter(m=>m.from===m.memberUid&&!m.readAt).length;ocUseDesk();if(typeof tab!=='undefined'&&tab==='of_'+o)render()}))});
 ocUseDesk();
}
/* Redraw only the live parts, so a half-typed message is never lost. */
function ocRedraw(){
 const b=$('ocbody');
 if(b){const officer=b.dataset.side==='desk',end=b.scrollHeight-b.scrollTop-b.clientHeight<80;b.innerHTML=ocBubbles(officer);if(end)b.scrollTop=b.scrollHeight;ocMarkRead()}
 const l=$('oclist');if(l)l.innerHTML=l.dataset.side==='desk'?ocDeskList():ocOfficeList();
 ocBadges();
}
function ocBadges(){
 if(!U||!me)return;
 const qs=document.querySelectorAll('[data-ask]'),n=Object.keys(OC_OFFICES).reduce((a,o)=>a+ocUnread(o),0);
 qs.forEach(q=>{q.querySelectorAll('em').forEach(x=>x.remove());if(n)q.insertAdjacentHTML('beforeend','<em class="oc-dot">'+n+'</em>')});
 if(typeof navBadges==='function')navBadges();
 const c=document.querySelector('.portal-content');if(!c)return;
 const old=$('ocalert'),w=ocIsOfficer()?ocWaiting():0;if(old)old.remove();
 if(w&&tab==='dash')c.insertAdjacentHTML('afterbegin',`<button type="button" id="ocalert" class="oc-alert" onclick="goTab('officeInbox')">${w} member message${w===1?'':'s'} waiting for your reply ›</button>`);
}
const OC_ICON={back:'<path d="M19 12H5M11 6l-6 6 6 6"/>',send:'<path d="M4 12 20 4l-5 16-3-7z"/><path d="m12 13 8-9"/>',search:'<circle cx="11" cy="11" r="6.5"/><path d="m16 16 4 4"/>'},
 ocSvg=n=>`<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${OC_ICON[n]}</svg>`;
function ocRow(open,initial,name,last,preview,unread,mine){
 return `<button type="button" class="oc-row ${unread?'new':''}" onclick="${open}"><i aria-hidden="true">${esc(initial)}</i><span><span class="oc-line"><b>${esc(name)}</b><time>${last?ocShort(last):''}</time></span><span class="oc-line"><small>${mine?ocTick(last)+' ':''}${esc(preview)}</small>${unread?`<em class="oc-dot">${unread}</em>`:''}</span></span></button>`;
}
const ocMatch=t=>t.toLowerCase().includes(ocQuery.trim().toLowerCase());
function ocOfficeList(){
 const rows=Object.entries(OC_OFFICES).filter(([k])=>!ocDesks().includes(k)&&(typeof OF_LIST==='undefined'||!OF_LIST[k]||ofHolders(k).length||ocMine.some(m=>m.office===k))).map(([k,v])=>{const all=ocSort(ocMine.filter(m=>m.office===k));return {k,v,all,last:all[all.length-1],n:ocUnread(k)}})
  .filter(r=>(ocFilter==='all'||r.n)&&ocMatch(r.v[0]+' '+r.all.map(m=>m.body).join(' ')))
  .sort((a,b)=>(b.last?ocTime(b.last):0)-(a.last?ocTime(a.last):0));
 return rows.map(r=>ocRow(`ocOpen('${r.k}')`,r.v[0][0],r.v[0],r.last,r.last?r.last.body:r.v[1],r.n,r.last&&r.last.from===U.uid)).join('')||`<p class="oc-note">${ocFilter==='unread'?'No unread messages.':'No chats match your search.'}</p>`;
}
function ocDeskList(){
 const rows=ocDeskThreads().map(t=>({...t,n:t.list.filter(m=>m.from===t.id&&!m.readAt).length})).filter(t=>(ocFilter==='all'||t.n)&&ocMatch((t.name||'')+' '+t.list.map(m=>m.body).join(' ')));
 return rows.map(t=>ocRow(`ocOpenMember('${esc(t.id)}')`,(t.name||'M')[0],t.name||'Member',t.last,t.last.body,t.n,t.last.from!==t.id)).join('')||`<p class="oc-note">${ocDesk.length?'Nothing matches.':'No member messages yet.'}</p>`;
}
function ocSetFilter(f,btn){ocFilter=f;btn.parentNode.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',b===btn));ocRedraw()}
function ocListPage(title,back,desk){
 ocQuery='';ocFilter='all';
 const chip=(k,l)=>`<button type="button" aria-pressed="${k==='all'}" onclick="ocSetFilter('${k}',this)">${l}</button>`;
 return `<div class="oc"><header class="oc-bar"><button type="button" class="oc-back" onclick="goTab('${back}')" aria-label="Back">${ocSvg('back')}</button><h1>${title}</h1></header><div class="oc-panel"><label class="oc-search">${ocSvg('search')}<input type="search" placeholder="Search chats" aria-label="Search chats" oninput="ocQuery=this.value;ocRedraw()"></label><div class="oc-chips" role="group" aria-label="Filter chats">${chip('all','All')}${chip('unread','Unread')}</div>${ocError?`<p class="oc-note">${ocError}</p>`:''}<div id="oclist" ${desk?'data-side="desk"':''} class="oc-list">${desk?ocDeskList():ocOfficeList()}</div></div></div>`;
}
function askOfficePage(){ocWatch();return ocListPage('Ask an office','home',false)}
function officeInboxPage(){ocWatch();if(!ocIsOfficer())return askOfficePage();const d=ocDesks(),page=ocListPage(OC_OFFICES[ocDeskOffice][0],OFF()?'dash':'home',true);
 return d.length<2?page:page.replace('<div class="oc-panel">',`<div class="oc-panel"><select class="oc-desk" aria-label="Office" onchange="ocSetDesk(this.value);render()">${d.map(o=>`<option value="${o}" ${o===ocDeskOffice?'selected':''}>${OC_OFFICES[o][0]}</option>`).join('')}</select>`)}
function ocOpen(o){ocOffice=o;goTab('askThread')}
function ocOpenMember(id){ocMember=id;goTab('officeThread')}
function ocBubbles(desk){
 const list=ocSort(desk?ocDesk.filter(m=>m.memberUid===ocMember):ocMine.filter(m=>m.office===ocOffice));
 let day='',side=null;
 return list.map(m=>{const own=desk?m.from!==m.memberUid:m.from===U.uid,d=ocDay(m),head=d!==day||side!==m.from,chip=d!==day?`<div class="oc-day"><span>${d}</span></div>`:'';day=d;side=m.from;
  return `${chip}<div class="oc-msg ${own?'own':''} ${head?'first':''}">${!own&&head?`<b>${esc(m.fromName)}</b>`:''}<p>${esc(m.body)}</p><small>${ocClock(m)}${own?' '+ocTick(m):''}</small></div>`}).join('')+(desk?'':ocAway(list))||'<div class="oc-day"><span>Messages here are private between you and this office</span></div>';
}
/* Mark the other side's messages as read, only while the conversation is actually on screen. */
const ocSeenNow=new Set();
function ocMarkRead(){
 const b=$('ocbody');if(!b||document.hidden||!U)return;
 const desk=b.dataset.side==='desk';
 (desk?ocDesk.filter(m=>m.memberUid===ocMember&&m.from===ocMember):ocMine.filter(m=>m.office===ocOffice&&m.from!==U.uid))
  .filter(m=>!m.readAt&&m.createdAt&&!ocSeenNow.has(m.id)).forEach(m=>{ocSeenNow.add(m.id);db.collection('officeMessages').doc(m.id).update({readAt:TS()}).catch(e=>console.warn('read receipt',e&&e.code||e))});
}
document.addEventListener('visibilitychange',ocMarkRead);
function ocType(el,key){ocDraft[key]=el.value;el.style.height='auto';el.style.height=Math.min(el.scrollHeight,120)+'px';const s=$('ocsend');if(s)s.disabled=!el.value.trim()}
function ocKeys(e,desk){if(e.key==='Enter'&&!e.shiftKey&&!e.isComposing&&matchMedia('(pointer:fine)').matches){e.preventDefault();ocSend(desk)}}
function ocLeave(list){history.state&&history.state.ezervest?history.back():goTab(list)}
function ocThread(desk){
 ocWatch();
 const t=desk?ocDeskThreads().find(x=>x.id===ocMember):null;
 if(desk?!t:!OC_OFFICES[ocOffice])return desk?officeInboxPage():askOfficePage();
 const key=desk?ocMember:ocOffice,name=desk?(t.name||'Member'):OC_OFFICES[ocOffice][0],draft=ocDraft[key]||'';
 setTimeout(()=>{const b=$('ocbody');if(b){b.scrollTop=b.scrollHeight;ocMarkRead()}},0);
 return `<div class="oc-thread"><header class="oc-bar"><button type="button" class="oc-back" onclick="ocLeave('${desk?'officeInbox':'askOffice'}')" aria-label="Back">${ocSvg('back')}</button><i aria-hidden="true">${esc(name[0])}</i><div><h1>${esc(name)}</h1><p>${desk?'Member':esc(OC_OFFICES[ocOffice][1])}</p></div></header>${ocError?`<p class="oc-note">${ocError}</p>`:''}<div id="ocbody" data-side="${desk?'desk':'member'}" class="oc-body" aria-live="polite">${ocBubbles(desk)}</div><div id="ocmsg" class="msg"></div><div class="oc-send"><textarea id="octext" rows="1" maxlength="500" aria-label="Your message" placeholder="Message" oninput="ocType(this,'${esc(key)}')" onkeydown="ocKeys(event,${desk})">${esc(draft)}</textarea><button type="button" id="ocsend" aria-label="Send" ${draft.trim()?'':'disabled'} onpointerdown="event.preventDefault()" onclick="ocSend(${desk})">${ocSvg('send')}</button></div></div>`;
}
const askThreadPage=()=>ocThread(false),officeThreadPage=()=>ocThread(true);
async function ocSend(desk){
 const el=$('octext'),body=(el&&el.value||'').trim(),key=desk?ocMember:ocOffice;
 if(!body){note('ocmsg','Write a message first.');return}
 const t=desk?ocDeskThreads().find(x=>x.id===ocMember):null;
 el.value='';ocType(el,key);
 try{await db.collection('officeMessages').add({office:desk?ocDeskOffice:ocOffice,memberUid:desk?ocMember:U.uid,memberName:desk?t.name:me.name,from:U.uid,fromName:me.name||'Administrator',body:body.slice(0,500),createdAt:TS()})}
 catch(e){ocDraft[key]=body;if(el)el.value=body;note('ocmsg','Not sent. Check your connection and try again.')}
}
(function(){const r=render;render=function(){const x=r.apply(this,arguments);try{ocWatch();ocBadges()}catch(e){console.warn('office-chat',e)}return x}})();
if(typeof EZ_MEMBER_PAGES!=='undefined'&&EZ_MEMBER_PAGES.add)['askOffice','askThread','officeInbox','officeThread'].forEach(t=>EZ_MEMBER_PAGES.add(t));
