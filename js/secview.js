/* Secretariat information for every portal (read-only).
   - resolutionsViewPage(): resolutions register + actions (members see their own actions; officers see all). Tab id: resView.
   - calAgenda(e): published agenda shown under a meeting on the Calendar page.
   - watchSecretariatUpdates(): meetings, announcements, minutes, agendas, resolutions and actions update on every open screen without a reload. */
function secQuery(n){
 const g=c=>db.collection(c),sec=['secretary','admin'].includes(me.role);
 if(n==='events')return g('events').orderBy('start');
 if(n==='anns')return g('announcements').orderBy('createdAt','desc').limit(10);
 if(n==='minutes')return g('minutes').orderBy('createdAt','desc').limit(200);
 if(n==='agendas')return sec?g('agendas').orderBy('createdAt','desc').limit(100):g('agendas').where('status','==','published');
 if(n==='resolutions')return g('resolutions').orderBy('date','desc').limit(200);
 if(n==='actionLog')return OFF()?g('actionLog').orderBy('createdAt','desc').limit(300):g('actionLog').where('ownerUid','==',U.uid);
 return null;
}
const SEC_SETTERS={
 events:v=>{events=v},anns:v=>{anns=v},minutes:v=>{minutes=v},
 agendas:v=>{agendas=v},resolutions:v=>{resolutions=v},actionLog:v=>{actionLog=v}
};
let secLiveUnsubs=[],secLiveKey='',secDeferred=0;
function secLiveRender(){
 if(typeof render!=='function'||!U||!me)return;
 const a=document.activeElement;
 if(a&&/^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName)&&a.closest&&a.closest('#app')){
  /* Someone is typing: do not wipe their form. The data is already updated; redraw shortly after they leave the field. */
  if(!secDeferred){secDeferred=1;a.addEventListener('blur',()=>{setTimeout(()=>{secDeferred=0;const b=document.activeElement;if(!(b&&/^(INPUT|TEXTAREA|SELECT)$/.test(b.tagName)))render()},1500)},{once:true})}
  return;
 }
 render();
}
function secSig(snap){return JSON.stringify(snap.docs.map(d=>[d.id,JSON.stringify(d.data(),(k,v)=>/^(createdAt|updatedAt|doneAt)$/.test(k)?undefined:v)]))}
function watchSecretariatUpdates(){
 if(!U||!me)return;
 const uid=U.uid,key=uid+':'+me.role;
 if(secLiveKey===key&&secLiveUnsubs.length)return;
 secLiveUnsubs.forEach(u=>{try{u()}catch(e){}});secLiveUnsubs=[];secLiveKey=key;
 Object.keys(SEC_SETTERS).forEach(name=>{
  let q;try{q=secQuery(name)}catch(e){return}
  if(!q)return;
  let first=true,last='';
  secLiveUnsubs.push(q.onSnapshot(snap=>{
   if(!U||U.uid!==uid||!me)return;
   const sig=secSig(snap);
   SEC_SETTERS[name](snap.docs.map(d=>({id:d.id,...d.data()})));
   if(first){first=false;last=sig;return}
   if(sig===last)return;
   last=sig;
   /* The author's own save already redraws its page; only redraw for changes made elsewhere. */
   if(snap.metadata.hasPendingWrites)return;
   secLiveRender();
  },err=>console.warn('Live '+name+' updates unavailable:',err&&err.code||err)));
 });
}
const secToday=()=>{const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
function calAgenda(e){
 const a=(typeof agendas!=='undefined'?agendas:[]).find(x=>x.id===e.id&&x.status==='published');
 if(!a||!Array.isArray(a.items)||!a.items.length)return '';
 return `<details style="margin-top:8px"><summary><b>Agenda</b> · ${a.items.length} item${a.items.length===1?'':'s'}</summary><ol class="s" style="margin:6px 0 0 18px">${a.items.map(x=>`<li>${esc(x.t)}${x.o?' — '+esc(x.o):''}${x.m?' · '+esc(x.m)+' min':''}</li>`).join('')}</ol></details>`;
}
function resolutionsViewPage(){
 const all=OFF(),today=secToday();
 const acts=(all?actionLog:actionLog.filter(a=>a.ownerUid===U.uid)).slice().sort((a,b)=>(a.status===b.status?0:a.status==='open'?-1:1)||String(a.due||'').localeCompare(String(b.due||'')));
 const open=acts.filter(a=>a.status==='open'),done=acts.filter(a=>a.status!=='open');
 const resById=Object.fromEntries(resolutions.map(r=>[r.id,r]));
 const row=a=>{const late=a.status==='open'&&a.due&&a.due<today,r=a.resolutionId&&resById[a.resolutionId];return `<div class="row"><div><b>${esc(a.task)}</b><div class="s">${all?esc(a.ownerName||'Member')+' · ':''}Due ${esc(a.due||'—')}${r?' · '+esc(a.resolutionId):''}</div></div><span class="bd ${a.status==='open'?(late?'rejected':'pending'):'approved'}">${a.status==='open'?(late?'overdue':'open'):'done'}</span></div>`};
 const upcoming=(typeof events!=='undefined'?events:[]).filter(e=>e.start&&e.start.toDate&&e.start.toDate()>Date.now()&&agendas.some(a=>a.id===e.id&&a.status==='published')).sort((a,b)=>a.start.toDate()-b.start.toDate());
 const res=resolutions.slice().sort((a,b)=>String(b.date||'').localeCompare(String(a.date||''))||String(b.id).localeCompare(String(a.id)));
 return `<div class="card"><h2>Resolutions &amp; actions</h2><p class="sub">Decisions recorded by the Secretariat, and follow-up actions${all?' for all members':' assigned to you'}.</p></div>`
 +`<div class="card"><h3 style="margin-top:0">${all?'Open actions':'My open actions'} (${open.length})</h3>${open.map(row).join('')||'<p class="s">No open actions.</p>'}${done.length?`<details style="margin-top:8px"><summary class="s">Completed (${done.length})</summary>${done.map(row).join('')}</details>`:''}</div>`
 +(upcoming.length?`<div class="card"><h3 style="margin-top:0">Agendas for upcoming meetings</h3>${upcoming.map(e=>`<div style="margin-bottom:8px"><b>${esc(e.title)}</b><div class="s">${fmt(e.start.toDate())}</div>${calAgenda(e)}</div>`).join('')}</div>`:'')
 +`<div class="card"><h3 style="margin-top:0">Resolutions register (${res.length})</h3>${res.map(r=>`<div class="row"><div><b>${esc(r.id)} · ${esc(r.title)}</b><div class="s">${esc(r.date||'')}</div><div class="s">${esc(r.text||'')}</div></div><span class="bd ${r.outcome==='passed'?'approved':r.outcome==='failed'?'rejected':'pending'}">${esc(r.outcome||'')}</span></div>`).join('')||'<p class="s">No resolutions have been recorded yet.</p>'}</div>`;
}
