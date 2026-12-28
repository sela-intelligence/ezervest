/* Attendance tracker on the Secretary's register: fill from the Twin Circle and apologies, and each member's record over recent meetings. */
async function atFill(){
  if(!attendanceMeetingId)return alert('Choose a meeting first.');
  try{
    const of=c=>db.collection(c).where('eventId','==',attendanceMeetingId).get().then(q=>q.docs.map(d=>d.data()));
    const [circle,replies]=await Promise.all([of('meetingTwin'),of('meetingRsvp')]);
    const here=new Set(circle.map(r=>r.uid)),no=new Set(replies.filter(r=>r.answer==='no').map(r=>r.uid));const yes=[],ex=[];
    document.querySelectorAll('#attendanceRows tr[data-member-id]').forEach(r=>{
      const p=r.querySelector('.att-present'),x=r.querySelector('.att-excused'),id=r.dataset.memberId;
      if(p.checked||x.checked)return;
      const name=r.querySelector('td b').textContent;
      if(here.has(id)){p.checked=true;yes.push(name)}else if(no.has(id)){x.checked=true;ex.push(name)}
    });
    updateAttendanceCount();const list=(label,names)=>`<p><b>${label} (${names.length}):</b> ${names.map(esc).join(', ')||'none'}</p>`;
    $('atFillOut').innerHTML=list('Ticked Present',yes)+list('Ticked Excused',ex)+'<p>Compare with the Google Meet participant list, then tap Save attendance.</p>';
  }catch(err){alert('Meeting activity could not be loaded. Try again.')}
}
function atFilter(btn,mode){
  const box=btn.closest('.at-board');box.dataset.show=mode;
  box.querySelectorAll('.at-chips button').forEach(x=>x.classList.toggle('on',x===btn));
}
function atTracker(){
  const rec=allA.filter(e=>e.type==='attendance'&&e.date),key=e=>e.date+'|'+(e.meetingId||''),word=e=>String(e.detail||'').split(' · ')[0].toLowerCase();
  const meetings=[...new Set(rec.map(key))].sort().slice(-10);
  if(!meetings.length)return '';
  const rate=w=>{const c=w.filter(v=>v!=='excused');return c.length?Math.round(c.filter(v=>v==='present').length/c.length*100):null};
  const rows=Object.values(members).filter(m=>m.status==='active').map(m=>{
    const marks=meetings.map(k=>{const e=rec.find(x=>x.uid===m.id&&key(x)===k);return e?word(e):''}).filter(Boolean),pct=rate(marks);
    return {name:String(m.name||'Member'),marks,pct,group:pct==null?'none':pct<50?'low':pct===100?'full':'mid'};
  }).sort((a,b)=>(a.pct==null?101:a.pct)-(b.pct==null?101:b.pct));
  const all=rows.flatMap(r=>r.marks),avg=rate(all),last=rec.filter(e=>key(e)===meetings[meetings.length-1]);
  const tile=(v,l)=>`<div class="at-tile"><b>${v}</b><span>${l}</span></div>`;
  return `<section class="workspace-section at-board" data-show="all"><h3>Attendance tracker</h3>
  <div class="at-hero"><div class="at-ring big" style="--p:${avg||0}"><span>${avg==null?'—':avg+'%'}</span></div>
  <div class="at-tiles">${tile(last.filter(e=>word(e)==='present').length,'present last meeting')}${tile(rows.filter(r=>r.group==='low').length,'need follow-up')}${tile(rows.filter(r=>r.group==='full').length,'full attendance')}${tile(meetings.length,'meetings counted')}</div></div>
  <div class="at-chips"><button class="on" onclick="atFilter(this,'all')">Everyone</button><button onclick="atFilter(this,'low')">Below 50%</button><button onclick="atFilter(this,'full')">100%</button></div>
  <div class="at-grid">${rows.map(r=>`<article class="at-card ${r.group}"><div class="at-face">${esc(r.name.split(/\s+/).slice(0,2).map(x=>x[0]||'').join('').toUpperCase())}</div><div><b>${esc(r.name)}</b><div class="at-dots">${r.marks.map(w=>`<i class="${w==='present'?'p':w==='excused'?'e':'a'}" title="${esc(w)}"></i>`).join('')}</div></div><div class="at-ring" style="--p:${r.pct||0}"><span>${r.pct==null?'—':r.pct+'%'}</span></div></article>`).join('')}</div>
  <p class="at-key"><i class="p"></i>Present <i class="e"></i>Excused <i class="a"></i>Absent</p></section>`;
}
const atBasePage=secretaryAttendancePage;
secretaryAttendancePage=function(){
  const bar=`<section class="workspace-section"><button onclick="atFill()">Fill from meeting</button><p>Ticks Present for members in the Twin Circle and Excused for apologies. Check before saving.</p><div id="atFillOut" role="status"></div></section>`;
  return atBasePage().replace('<section class="workspace-section"><div class="admin-head">',()=>bar+'<section class="workspace-section"><div class="admin-head">').replace(/<\/div>\s*$/,()=>atTracker()+'</div>');
};
const atBaseSave=saveAttendanceRegister;
saveAttendanceRegister=async function(){
  const date=($('attDate')&&$('attDate').value)||attendanceDate;
  if(date&&date<EZ_ATT_START)return alert('Meeting records start on 1 January 2027. Choose a meeting from that date onwards.');
  return atBaseSave();
};

/* ADMINISTRATOR: permanently delete meetings, minutes, attendance and fines from before EZ_ATT_START, after saving a backup file. */
async function atPurge(){
  const msg=t=>{const el=$('atPurgeMsg');if(el)el.textContent=t};
  try{
    msg('Collecting old records…');
    const get=async q=>(await q.get()).docs,col=c=>db.collection(c),old=d=>{const v=String(d.data().date||d.data().meetingDate||'');return v!==''&&v<EZ_ATT_START};
    const [att,fines,sums,polls,minutes,events,agendaDocs,rsvp,twin,live]=await Promise.all([get(col('entries').where('type','==','attendance')),get(col('entries').where('type','==','fine')),get(col('attendanceSummaries')),get(col('attendancePolls')),get(col('minutes')),get(col('events').where('start','<',new Date(EZ_ATT_START+'T00:00:00+03:00'))),get(col('agendas')),get(col('meetingRsvp')),get(col('meetingTwin')),get(col('meetingLive'))]);
    const gone=new Set(events.map(d=>d.id)),ofOld=d=>gone.has(d.data().eventId);
    const oldFines=fines.filter(old),oldMinutes=minutes.filter(old);
    const answers=(await Promise.all(polls.map(d=>get(d.ref.collection('answers'))))).flat();
    const all=[...answers,...polls,...att.filter(old),...oldFines,...sums.filter(old),...oldMinutes,...agendaDocs.filter(d=>gone.has(d.id)),...rsvp.filter(ofOld),...twin.filter(ofOld),...live.filter(d=>gone.has(d.id)),...events]
      .filter(d=>!d.ref.path.startsWith('entries/')||['attendance','fine'].includes(d.data().type)); // never savings, subscriptions or shares
    if(!all.length)return msg('There are no old meeting records or fines to delete.');
    const file=new Blob([JSON.stringify(all.map(d=>({path:d.ref.path,data:d.data()})),null,1)],{type:'application/json'});
    const a=document.createElement('a');a.href=URL.createObjectURL(file);a.download='ezervest-old-records-backup.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000);
    const total=oldFines.reduce((t,d)=>t+(Number(d.data().amount)||0),0);
    const ask='Permanently delete '+events.length+' meetings, '+oldMinutes.length+' minutes and '+oldFines.length+' fines (UGX '+total.toLocaleString('en-US')+'), plus their related records?\n\nThe backup does NOT contain the minutes PDF files. Download those first.\n\nType DELETE to continue.';
    if(prompt(ask)!=='DELETE')return msg('Nothing was deleted.');
    msg('Deleting…');
    for(const d of oldMinutes){
      const path=d.data().storagePath;
      if(path)await firebase.storage().ref(path).delete().catch(e=>{if(e.code!=='storage/object-not-found')throw e});
    }
    for(let i=0;i<all.length;i+=400){const b=db.batch();all.slice(i,i+400).forEach(d=>b.delete(d.ref));await b.commit()}
    await refresh();msg(all.length+' old records deleted.');
  }catch(err){msg(/permission|unauthorized/.test(err&&err.code||'')?'Not allowed. Publish the new firestore.rules and storage.rules, and sign in as Administrator.':'Stopped before finishing. Tap the button again.')}
}
const atBaseAdmin=adminMembersPage;
adminMembersPage=function(){
  return atBaseAdmin().replace(/<\/div>\s*$/,()=>`<section class="workspace-section"><h3>Old records</h3><p>Permanently delete meetings, minutes, attendance and fines dated before 1 January 2027, and all old poll data.</p><button onclick="atPurge()">Delete old records</button><p id="atPurgeMsg" role="status"></p></section></div>`);
};
