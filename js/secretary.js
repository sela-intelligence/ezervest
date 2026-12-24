/* SECRETARY screens: secretary dashboard, meetings/schedule, agendas, attendance, absences, resolutions & actions. */

function attendanceStatusFor(uid,meetingId,date){
 const rows=allA.filter(e=>e.type==='attendance'&&e.uid===uid&&e.date===date&&(!meetingId||e.meetingId===meetingId));
 return rows.length?String(rows.sort((a,b)=>(((_o)=>_o==null?void 0:_o.seconds)(b.createdAt)||0)-(((_o)=>_o==null?void 0:_o.seconds)(a.createdAt)||0))[0].detail||'').split(' · ')[0].toLowerCase():'';
}
function secretaryAttendancePage(){
 const active=Object.values(members).filter(m=>m.status==='active').sort(byName), meeting=events.find(e=>e.id===attendanceMeetingId), meetingDate=meeting&&meeting.start&&meeting.start.toDate?meeting.start.toDate().toLocaleDateString('en-CA',{timeZone:'Africa/Kampala'}):attendanceDate;
 const rows=active.filter(m=>!attendanceFilter||String(m.name||'').toLowerCase().includes(attendanceFilter.toLowerCase()));
 const marked=active.filter(m=>attendanceStatusFor(m.id,attendanceMeetingId,meetingDate));
 return `<div class="workspace-page attendance-workspace">${workspacePageIntro('OFFICE OF THE SECRETARY','Attendance register','Record member attendance after every meeting using one clean, tickable register. Saved attendance becomes an approved participation record for the selected meeting.')}
 <section class="workspace-section attendance-control"><div class="attendance-control-grid"><label>Meeting<select id="attMeeting" onchange="attendanceMeetingId=this.value;attendanceDate=(events.find(e=>e.id===this.value)?.start?.toDate?events.find(e=>e.id===this.value).start.toDate().toLocaleDateString('en-CA',{timeZone:'Africa/Kampala'}):attendanceDate);render()"><option value="">Select a meeting…</option>${events.slice().sort((a,b)=>((((_o)=>_o==null?void 0:_o.seconds)(b.start)||0)-(((_o)=>_o==null?void 0:_o.seconds)(a.start)||0))).map(e=>{const d=e.start&&e.start.toDate?e.start.toDate().toLocaleDateString('en-CA',{timeZone:'Africa/Kampala'}):'';return `<option value="${e.id}" ${e.id===attendanceMeetingId?'selected':''}>${esc(e.title)} · ${esc(d)}</option>`}).join('')}</select></label><label>Meeting date<input id="attDate" type="date" value="${esc(meetingDate||attendanceDate)}" onchange="attendanceDate=this.value"></label><label>Search members<input id="attSearch" type="search" value="${esc(attendanceFilter)}" placeholder="Search member name" oninput="attendanceFilter=this.value;attendanceRenderRows()"></label></div><div class="attendance-summary"><span><b>${active.length}</b> active members</span><span><b>${marked.length}</b> already marked</span><span><b id="attLiveCount">0</b> selected present</span></div></section>
 <section class="workspace-section"><div class="admin-head"><div><h3>Meeting attendance sheet</h3><p>Tick <b>Present</b> or <b>Excused</b> for each member. Leave both unticked for an unexcused absence. The register records who entered it and when.</p></div><div class="fin-actions"><button onclick="attendanceClearChecks()">Clear checks</button><button class="p" onclick="saveAttendanceRegister()">Save attendance</button><button onclick="exportAttendanceExcel()">Export Excel</button></div></div><div class="attendance-legend"><span><i class="att-dot present"></i> Present</span><span><i class="att-dot excused"></i> Excused</span><span><i class="att-dot absent"></i> Absent / not marked</span></div><div class="scroll"><table class="attendance-table"><thead><tr><th>#</th><th>Member</th><th>Membership No.</th><th class="att-check-head">Present</th><th class="att-check-head">Excused</th><th>Notes</th></tr></thead><tbody id="attendanceRows">${rows.map((m,i)=>{const st=attendanceStatusFor(m.id,attendanceMeetingId,meetingDate);return `<tr data-member-id="${m.id}"><td>${i+1}</td><td><b>${esc(m.name||'Unnamed member')}</b><small>${esc(m.email||'')}</small></td><td>${esc(membershipNumberValue(m)||'—')}</td><td class="att-check"><input type="checkbox" class="att-present" data-uid="${m.id}" ${st==='present'?'checked':''} onchange="attendanceExclusive(this,'present')" aria-label="Mark ${esc(m.name)} present"></td><td class="att-check"><input type="checkbox" class="att-excused" data-uid="${m.id}" ${st==='excused'?'checked':''} onchange="attendanceExclusive(this,'excused')" aria-label="Mark ${esc(m.name)} excused"></td><td><input class="att-note" data-uid="${m.id}" value="${esc(st&&st!=='present'&&st!=='excused'?st:'')}" placeholder="Optional note"></td></tr>`}).join('')||'<tr><td colspan="6">No active members found.</td></tr>'}</tbody></table></div><div id="attMsg" class="msg"></div></section>
 <section class="workspace-section"><h3>Attendance record guidance</h3><p>Use the register after each meeting and save one attendance record per active member for the selected meeting. Attendance is separate from financial contributions and is used for member participation reporting.</p></section></div>`;
}
function attendanceRenderRows(){const q=String(((_o)=>_o==null?void 0:_o.value)($('attSearch'))||'').toLowerCase();document.querySelectorAll('#attendanceRows tr[data-member-id]').forEach(r=>{const name=(((_o)=>_o==null?void 0:_o.innerText)(r.children[1])||'').toLowerCase();r.style.display=!q||name.includes(q)?'':'none';});updateAttendanceCount();}
function attendanceExclusive(el,type){const row=el.closest('tr');if(!row)return;if(el.checked){const other=row.querySelector(type==='present'?'.att-excused':'.att-present');if(other)other.checked=false;}updateAttendanceCount();}
function updateAttendanceCount(){const n=document.querySelectorAll('.att-present:checked').length;const x=$('attLiveCount');if(x)x.textContent=n;}
function attendanceClearChecks(){document.querySelectorAll('.att-present,.att-excused').forEach(x=>x.checked=false);updateAttendanceCount();}
async function saveAttendanceRegister(){
 const meetingId=((_o)=>_o==null?void 0:_o.value)($('attMeeting'))||'',date=((_o)=>_o==null?void 0:_o.value)($('attDate'))||attendanceDate,meeting=events.find(e=>e.id===meetingId),title=((_o)=>_o==null?void 0:_o.title)(meeting)||'Ezervest meeting';
 if(!date)return note('attMsg','Select the meeting date.');
 const rows=[...document.querySelectorAll('#attendanceRows tr[data-member-id]')],out=[],seen=new Set();
 rows.forEach(r=>{if(r.style.display==='none')return;const uid=r.dataset.memberId,p=((_o)=>_o==null?void 0:_o.checked)(r.querySelector('.att-present')),e=((_o)=>_o==null?void 0:_o.checked)(r.querySelector('.att-excused')),n=(((_o)=>_o==null?void 0:_o.value)(r.querySelector('.att-note'))||'').trim();if(p||e){out.push({uid,status:p?'Present':'Excused',note:n});seen.add(uid);}});
 const visibleRows=rows.filter(r=>r.style.display!=='none');
 if(!meetingId && !title) return note('attMsg','Select a meeting or enter a valid meeting date.');
 if(!visibleRows.length)return note('attMsg','There are no members in this register.');
 const missing=visibleRows.filter(r=>!seen.has(r.dataset.memberId));
 if(missing.length && !confirm(`${missing.length} member(s) are not ticked. They will be recorded as Absent / not marked. Continue?`))return;
 const save=document.querySelector('button[onclick="saveAttendanceRegister()"]');if(save){save.disabled=true;save.textContent='Saving attendance…'}
 try{
  const batch=db.batch(),existing=allA.filter(x=>x.type==='attendance'&&x.date===date&&(!meetingId||x.meetingId===meetingId)),existingByUid=new Map(existing.map(x=>[x.uid,x]));
  visibleRows.forEach(r=>{const uid=r.dataset.memberId,member=members[uid]||{},p=((_o)=>_o==null?void 0:_o.checked)(r.querySelector('.att-present')),e=((_o)=>_o==null?void 0:_o.checked)(r.querySelector('.att-excused')),n=(((_o)=>_o==null?void 0:_o.value)(r.querySelector('.att-note'))||'').trim().slice(0,200),status=p?'Present':e?'Excused':'Absent';const data={uid,type:'attendance',date,status:'approved',createdBy:U.uid,createdAt:TS(),meetingId:meetingId||('date_'+date),detail:(status+(n?' · '+n:'')+' · Meeting: '+title).slice(0,300),recordedBy:U.uid,recordedAt:TS()};const old=existingByUid.get(uid);if(old)batch.update(db.collection('entries').doc(old.id),{detail:data.detail,recordedBy:U.uid,recordedAt:TS()});else batch.set(db.collection('entries').doc(),data);});
  await batch.commit();await refresh();render();note('attMsg','Attendance register saved successfully.',1);
 }catch(e){note('attMsg',e.code==='permission-denied'?'Firestore denied the attendance write. Publish the updated Firestore rules first.':(e.message||e))}finally{if(save){save.disabled=false;save.textContent='Save attendance'}}
}
async function exportAttendanceExcel(){
 if(!window.ExcelJS)return alert('The Excel export library could not load.');
 const meeting=events.find(e=>e.id===attendanceMeetingId),date=((_o)=>_o==null?void 0:_o.value)($('attDate'))||attendanceDate,title=((_o)=>_o==null?void 0:_o.title)(meeting)||'Ezervest Meeting';
 const rows=[['EZERVEST — MEETING ATTENDANCE REGISTER'],['Meeting',title],['Date',date],['Recorded by',me.name||U.email||'Secretary'],[],['#','Member','Membership No.','Present','Excused','Status','Notes']];
 document.querySelectorAll('#attendanceRows tr[data-member-id]').forEach((r,i)=>{const p=((_o)=>_o==null?void 0:_o.checked)(r.querySelector('.att-present')),e=((_o)=>_o==null?void 0:_o.checked)(r.querySelector('.att-excused')),n=((_o)=>_o==null?void 0:_o.value)(r.querySelector('.att-note'))||'',status=p?'Present':e?'Excused':'Absent';rows.push([i+1,((_o)=>_o==null?void 0:((_o)=>_o==null?void 0:_o.textContent)(_o.querySelector('b')))(r.children[1])||'',((_o)=>_o==null?void 0:_o.textContent)(r.children[2])||'',p?'✓':'',e?'✓':'',status,n]);});
 const wb=new ExcelJS.Workbook(),ws=wb.addWorksheet('Attendance Register');ws.addRows(rows);ws.mergeCells('A1:G1');ws.getRow(1).font={bold:true,size:16,color:{argb:'FFFFFF'}};ws.getRow(1).fill={type:'pattern',pattern:'solid',fgColor:{argb:'123D91'}};ws.getRow(6).font={bold:true,color:{argb:'FFFFFF'}};ws.getRow(6).fill={type:'pattern',pattern:'solid',fgColor:{argb:'173B67'}};ws.columns=[{width:6},{width:30},{width:18},{width:12},{width:12},{width:16},{width:35}];ws.views=[{state:'frozen',ySplit:6}];const buf=await wb.xlsx.writeBuffer(),blob=new Blob([buf],{type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='Ezervest_Attendance_Register_'+date+'.xlsx';document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);
}
function secretaryWorkspaceOverview(){const upcoming=events.filter(e=>e.start&&e.start.toDate&&e.start.toDate()>new Date()).sort((a,b)=>a.start.toDate()-b.start.toDate());return `<div class="workspace-page">${workspacePageIntro('OFFICE OF THE SECRETARY','Workspace overview','Meetings, records and communications.')}<div class="workspace-kpi-grid"><div class="workspace-kpi"><span>UPCOMING MEETINGS</span><b>${upcoming.length}</b></div><div class="workspace-kpi"><span>MINUTES ARCHIVED</span><b>${minutes.length}</b></div><div class="workspace-kpi"><span>ACTIVE MEMBERS</span><b>${Object.values(members).filter(m=>m.status==='active').length}</b></div><div class="workspace-kpi"><span>OPEN ACTIONS</span><b>${actionLog.filter(a=>a.status==='open').length}</b></div></div><section class="workspace-section"><h3>Secretariat work areas</h3><p>Manage meetings, minutes and notices.</p><div class="workspace-shortcuts">${workspaceShortcut('cal','▦','Meetings & calendar','Schedule and manage events')}${workspaceShortcut('schedule','⏱','Schedule & send','Schedule meetings and send them to every member')}${workspaceShortcut('agenda','☰','Meeting agendas','Build and publish the agenda for a meeting')}${workspaceShortcut('secretaryAttendance','☑','Attendance register','Tick member attendance after each meeting')}${workspaceShortcut('absences','◷','Absence & compliance','Unexcused absences and follow-up')}${workspaceShortcut('resolutions','§','Resolutions & actions','Record decisions and track actions')}${workspaceShortcut('reviews','⚑','Formal reviews','Notices, responses, decisions, appeals')}${workspaceShortcut('minutes','PDF','Meeting minutes','Upload and access approved minutes')}${workspaceShortcut('msg','✉','Member communications','Portal and WhatsApp notices')}${workspaceShortcut('off','✓','Administrative approvals','Review assigned matters')}${workspaceShortcut('dcs','▣','Governance documents','Governance records')}</div></section>${upcoming.length?`<section class="workspace-section"><h3>Next scheduled meeting</h3><b>${esc(upcoming[0].title)}</b><p>${upcoming[0].start.toDate().toLocaleString('en-GB',{timeZone:'Africa/Kampala'})} EAT · ${esc(upcoming[0].location||'Venue to be confirmed')}</p></section>`:'<div class="workspace-empty">There are no upcoming meetings scheduled.</div>'}</div>`;}
function agendaDefaults(){return [{t:'Opening, prayer and welcome',o:'Chairperson',m:5},{t:'Confirmation of quorum and apologies',o:'Secretary',m:5},{t:'Reading and approval of previous minutes',o:'Secretary',m:10},{t:'Matters arising and action log review',o:'Secretary',m:10},{t:'Financial report',o:'CFO',m:15},{t:'Investment report',o:'Investment Committee',m:15},{t:'Motions and resolutions',o:'Chairperson',m:20},{t:'Any other business',o:'All',m:10},{t:'Closing and date of next meeting',o:'Chairperson',m:5}]}
function agendaPage(){
 const evs=[...events].filter(e=>e.start&&e.start.toDate).sort((a,b)=>b.start.toDate()-a.start.toDate());
 const ev=evs.find(e=>e.id===agendaEventId),old=ev?agendaOf(ev.id):null;
 if(ev&&!agendaDraft)agendaDraft=old?old.items.map(x=>({...x})):agendaDefaults();
 const rows=(agendaDraft||[]).map((x,i)=>`<tr><td>${i+1}</td><td><input class="ag-t" maxlength="150" value="${esc(x.t)}"></td><td><input class="ag-o" maxlength="60" value="${esc(x.o)}"></td><td><input class="ag-m" type="number" min="0" max="240" value="${esc(x.m)}" style="width:64px"></td><td style="white-space:nowrap"><button type="button" onclick="agendaMove(${i},-1)">↑</button> <button type="button" onclick="agendaMove(${i},1)">↓</button> <button type="button" onclick="agendaDel(${i})">✕</button></td></tr>`).join('');
 const total=(agendaDraft||[]).reduce((a,x)=>a+(Number(x.m)||0),0);
 return `<div class="workspace-page">${workspacePageIntro('OFFICE OF THE SECRETARY','Meeting agendas','Build the agenda for a scheduled meeting, then publish it so members are notified.')}
<section class="workspace-section"><h3>Choose a meeting</h3><select id="agMeeting" onchange="agendaPick(this.value)"><option value="">Select a scheduled meeting…</option>${evs.map(e=>`<option value="${e.id}" ${e.id===agendaEventId?'selected':''}>${esc(e.title)} — ${esc(evWhen(e))}</option>`).join('')}</select>${evs.length?'':'<p class="s">No meetings are scheduled yet. Add one under Meetings &amp; calendar first.</p>'}</section>
${ev?`<section class="workspace-section"><div class="row"><h3 style="margin:0">Agenda — ${esc(ev.title)}</h3><span class="bd ${old&&old.status==='published'?'approved':''}">${old?esc(old.status):'not saved'}</span></div><p class="s">${esc(evWhen(ev))}${ev.location?' · '+esc(ev.location):''} · Planned time: ${total} min</p><div class="scroll"><table class="cfo-table"><thead><tr><th>#</th><th>Item</th><th>Led by</th><th>Min</th><th></th></tr></thead><tbody id="agRows">${rows}</tbody></table></div><div class="fin-actions" style="margin-top:10px"><button type="button" onclick="agendaAdd()">+ Add item</button><button type="button" onclick="saveAgenda(false)">Save draft</button><button type="button" class="p" onclick="saveAgenda(true)">${old&&old.status==='published'?'Re-publish & notify':'Publish & notify members'}</button><button type="button" onclick="copyAgenda()">Copy for WhatsApp</button></div><div id="agMsg" class="msg"></div></section>`:''}</div>`;
}
function agendaSync(){if($('agRows'))agendaDraft=[...document.querySelectorAll('#agRows tr')].map(tr=>({t:tr.querySelector('.ag-t').value,o:tr.querySelector('.ag-o').value,m:tr.querySelector('.ag-m').value}))}
function agendaPick(v){agendaEventId=v;agendaDraft=null;render()}
function agendaAdd(){agendaSync();if(agendaDraft.length>=AG_MAX)return note('agMsg','An agenda can have at most '+AG_MAX+' items.');agendaDraft.push({t:'',o:'',m:5});render()}
function agendaDel(i){agendaSync();agendaDraft.splice(i,1);render()}
function agendaMove(i,d){agendaSync();const j=i+d;if(j<0||j>=agendaDraft.length)return;[agendaDraft[i],agendaDraft[j]]=[agendaDraft[j],agendaDraft[i]];render()}
function agendaClean(){agendaSync();return (agendaDraft||[]).filter(x=>String(x.t).trim()).slice(0,AG_MAX).map(x=>({t:String(x.t).trim().slice(0,150),o:String(x.o||'').trim().slice(0,60),m:Math.max(0,Math.min(240,parseInt(x.m)||0))}))}
function agendaText(ev,items){return 'AGENDA — '+ev.title+'\n'+evWhen(ev)+(ev.location?'\nVenue: '+ev.location:'')+'\n\n'+items.map((x,i)=>(i+1)+'. '+x.t+(x.o?' ('+x.o+')':'')+(x.m?' — '+x.m+' min':'')).join('\n')}
async function saveAgenda(pub){
 try{
  const ev=events.find(e=>e.id===agendaEventId);if(!ev)throw new Error('Select a meeting first.');
  const items=agendaClean();if(!items.length)throw new Error('Add at least one agenda item.');
  if(pub&&!confirm('Publish this agenda and notify members on their Overview?'))return;
  const old=agendaOf(ev.id),b=db.batch(),ref=db.collection('agendas').doc(ev.id),status=pub?'published':(old&&old.status==='published'?'published':'draft');
  if(old)b.update(ref,{items,status,updatedAt:TS()});
  else b.set(ref,{eventId:ev.id,eventTitle:String(ev.title).slice(0,150),items,status,createdBy:U.uid,createdAt:TS(),updatedAt:TS()});
  if(pub)b.set(db.collection('announcements').doc(),{title:((old&&old.status==='published'?'Agenda updated: ':'Agenda: ')+ev.title).slice(0,120),body:agendaText(ev,items).slice(0,1000),kind:'meeting',createdBy:U.uid,createdAt:TS()});
  await b.commit();agendaDraft=null;await refresh();render();note('agMsg',pub?'Agenda published and members notified.':'Draft saved.',1);
 }catch(e){note('agMsg',e.message||String(e))}
}
async function copyAgenda(){try{const ev=events.find(e=>e.id===agendaEventId),items=agendaClean();if(!ev||!items.length)throw new Error('Nothing to copy yet.');await navigator.clipboard.writeText(agendaText(ev,items));note('agMsg','Agenda copied. Paste it into WhatsApp.',1)}catch(e){note('agMsg',e.message||'Could not copy on this device.')}}

/* Resolutions and action log */
function nextResRef(){const y=new Date().getFullYear(),p='R-'+y+'-',mx=resolutions.reduce((n,r)=>String(r.id).startsWith(p)?Math.max(n,Number(String(r.id).slice(p.length))||0):n,0);return p+String(mx+1).padStart(3,'0')}
function resolutionsPage(){
 const evs=[...events].filter(e=>e.start&&e.start.toDate).sort((a,b)=>b.start.toDate()-a.start.toDate()),closed=motions.filter(m=>m.status==='closed'),act=Object.values(members).filter(m=>m.status==='active').sort(byName),t0=today();
 const open=actionLog.filter(a=>a.status==='open').sort((a,b)=>String(a.due).localeCompare(String(b.due))),done=actionLog.filter(a=>a.status==='done').slice(0,10),overdue=open.filter(a=>a.due<t0);
 return `<div class="workspace-page">${workspacePageIntro('OFFICIAL RECORDS','Resolutions & action log','Record decisions taken at meetings and track who must do what by when.')}
<div class="workspace-kpi-grid"><div class="workspace-kpi"><span>RESOLUTIONS RECORDED</span><b>${resolutions.length}</b></div><div class="workspace-kpi"><span>OPEN ACTIONS</span><b>${open.length}</b></div><div class="workspace-kpi"><span>OVERDUE</span><b>${overdue.length}</b></div><div class="workspace-kpi"><span>COMPLETED</span><b>${actionLog.length-open.length}</b></div></div>
<section class="workspace-section"><h3>Record a resolution</h3><p class="s">Resolutions are permanent. They are numbered automatically and cannot be edited afterwards.</p>
<div class="g2"><select id="rsMeet"><option value="">Meeting (optional)…</option>${evs.map(e=>`<option value="${e.id}">${esc(e.title)} — ${esc(evWhen(e))}</option>`).join('')}</select><select id="rsMotion" onchange="resPrefill(this.value)"><option value="">Fill from a closed motion (optional)…</option>${closed.map(m=>`<option value="${m.id}">${esc(m.title)}</option>`).join('')}</select></div>
<label>Title<input id="rsTitle" maxlength="150" placeholder="e.g. Approval of the 2027 meeting calendar"></label><label>Wording of the resolution<textarea id="rsText" maxlength="1000" rows="3"></textarea></label>
<div class="g2"><label>Outcome<select id="rsOut"><option value="passed">Passed</option><option value="failed">Not passed</option><option value="noted">Noted</option></select></label><label>Date<input id="rsDate" type="date" value="${t0}"></label></div>
<button class="p w" onclick="recordResolution()">Record resolution</button><div id="rsMsg" class="msg"></div></section>
<section class="workspace-section"><div class="row"><h3 style="margin:0">Resolution register</h3><button onclick="exportResolutions()">Export CSV</button></div>${resolutions.map(r=>`<article class="card"><div class="row"><b>${esc(r.id)} · ${esc(r.title)}</b><span class="bd ${r.outcome==='passed'?'approved':r.outcome==='failed'?'rejected':''}">${esc(OUTCOME_LB[r.outcome]||r.outcome)}</span></div><p class="s">${esc(r.date)}</p><p>${esc(r.text)}</p></article>`).join('')||'<div class="workspace-empty">No resolutions have been recorded.</div>'}</section>
<section class="workspace-section"><h3>Assign an action</h3><label>Task<input id="acTask" maxlength="300" placeholder="e.g. Obtain three quotes for the plot survey"></label>
<div class="g2"><select id="acOwner"><option value="">Responsible member…</option>${act.map(m=>`<option value="${m.id}">${esc(m.name)}</option>`).join('')}</select><label>Due date<input id="acDue" type="date"></label></div>
<select id="acRes"><option value="">Linked resolution (optional)…</option>${resolutions.map(r=>`<option value="${esc(r.id)}">${esc(r.id)} · ${esc(r.title)}</option>`).join('')}</select>
<button class="p w" style="margin-top:8px" onclick="addAction()">Assign action and notify member</button><div id="acMsg" class="msg"></div></section>
<section class="workspace-section"><div class="row"><h3 style="margin:0">Open actions (${open.length})</h3><button onclick="exportActions()">Export CSV</button></div>${open.map(a=>`<div class="row"><div><b>${esc(a.task)}</b><div class="s">${esc(a.ownerName)} · due ${esc(a.due)}${a.resolutionId?' · '+esc(a.resolutionId):''}</div></div><div>${a.due<t0?'<span class="bd rejected">Overdue</span> ':''}<button onclick="actionDone('${a.id}')">Mark done</button></div></div>`).join('')||'<div class="workspace-empty">No open actions.</div>'}${done.length?`<h3>Recently completed</h3>${done.map(a=>`<div class="row"><div><b>${esc(a.task)}</b><div class="s">${esc(a.ownerName)} · due ${esc(a.due)}</div></div><span class="bd approved">Done</span></div>`).join('')}`:''}</section></div>`;
}
function resPrefill(id){const mo=motions.find(x=>x.id===id);if(!mo)return;$('rsTitle').value=String(mo.title||'').slice(0,150);$('rsText').value=String(mo.description||'').slice(0,1000);if(mo.result)$('rsOut').value=mo.result.pass?'passed':'failed'}
async function recordResolution(){
 try{
  const title=$('rsTitle').value.trim(),text=$('rsText').value.trim(),outcome=$('rsOut').value,date=$('rsDate').value,meetingId=$('rsMeet').value,motionId=$('rsMotion').value;
  if(title.length<3||text.length<3||!/^\d{4}-\d{2}-\d{2}$/.test(date))throw new Error('Enter a title, the wording of the resolution and a valid date.');
  if(!confirm('Record this resolution? Resolutions are permanent and cannot be edited.'))return;
  const id=nextResRef(),d={title:title.slice(0,150),text:text.slice(0,1000),outcome,date,createdBy:U.uid,createdAt:TS()};
  if(meetingId)d.meetingId=meetingId;if(motionId)d.motionId=motionId;
  await db.collection('resolutions').doc(id).set(d);await refresh();render();note('rsMsg','Resolution '+id+' recorded.',1);
 }catch(e){note('rsMsg',e.code==='permission-denied'?'Could not record. If another officer just added a resolution, refresh the portal and try again.':(e.message||String(e)))}
}
async function addAction(){
 try{
  const task=$('acTask').value.trim(),own=$('acOwner').value,due=$('acDue').value,rid=$('acRes').value,m=members[own];
  if(task.length<3||!m||!/^\d{4}-\d{2}-\d{2}$/.test(due))throw new Error('Enter the task, choose the responsible member and set a due date.');
  const b=db.batch(),d={task:task.slice(0,300),ownerUid:own,ownerName:String(m.name||'').slice(0,120),due,status:'open',createdBy:U.uid,createdAt:TS()};if(rid)d.resolutionId=rid;
  b.set(db.collection('actionLog').doc(),d);
  b.set(db.collection('notices').doc(),{uid:own,title:'New action assigned',body:('You have been assigned: '+d.task+' (due '+due+').').slice(0,400),read:false,createdAt:TS()});
  await b.commit();await refresh();render();note('acMsg','Action assigned and the member notified.',1);
 }catch(e){note('acMsg',e.message||String(e))}
}
async function actionDone(id){try{await db.collection('actionLog').doc(id).update({status:'done',doneAt:TS()});await refresh();render()}catch(e){alert(e.message||e)}}
function exportResolutions(){csv([['Number','Date','Title','Outcome','Wording','Meeting ID','Motion ID'],...resolutions.map(r=>[r.id,r.date,r.title,OUTCOME_LB[r.outcome]||r.outcome,r.text,r.meetingId||'',r.motionId||''])],'Ezervest_Resolutions_'+today()+'.csv')}
function exportActions(){csv([['Task','Responsible','Due','Status','Linked resolution'],...actionLog.map(a=>[a.task,a.ownerName,a.due,a.status,a.resolutionId||''])],'Ezervest_Action_Log_'+today()+'.csv')}
function absenceStats(key){
 const att=allA.filter(e=>e.type==='attendance'&&e.date&&e.date.startsWith(key)),mid=e=>e.meetingId||('date_'+e.date),meetings=[...new Set(att.map(mid))];
 return Object.values(members).filter(m=>m.status==='active').sort(byName).map(m=>{
  const rows=att.filter(e=>e.uid===m.id);let present=0,excused=0,absent=0;const dates=[];
  rows.forEach(e=>{const w=attWord(e);if(w==='present')present++;else if(w==='excused')excused++;else if(apos.some(a=>a.uid===m.id&&a.eventId===e.meetingId&&a.status==='accepted'))excused++;else{absent++;dates.push(e.date)}});
  const rec=new Set(rows.map(mid)),notRecorded=meetings.filter(x=>!rec.has(x)).length;
  return {m,present,excused,absent,notRecorded,dates,meetings:meetings.length};
 });
}
function absSet(v){absMonth=v||'';render()}
function absenceReportPage(){
 const key=absMonth||ym(new Date()),prev=prevYm(key),cur=absenceStats(key),before=absenceStats(prev),fines=[...allA,...queue].filter(e=>e.type==='fine'&&e.status!=='rejected');
 const rows=cur.map(x=>{const p=before.find(y=>y.m.id===x.m.id),fined=fines.some(e=>e.uid===x.m.id&&e.date&&e.date.startsWith(key)),consec=x.absent>0&&p&&p.absent>0,review=reviews.some(r=>r.uid===x.m.id&&r.status==='open');return {...x,fined,consec,review}});
 const meetings=cur[0]?cur[0].meetings:0,flagged=rows.filter(r=>r.absent>0),consec=rows.filter(r=>r.consec);
 return `<div class="workspace-page">${workspacePageIntro('COMPLIANCE FOLLOW-UP','Absence & compliance report','Unexcused absences from the attendance register. An absence with an accepted apology counts as excused. This is a follow-up aid, not an automatic penalty.')}
<section class="workspace-section"><div class="row"><label style="margin:0">Month<input id="absMonth" type="month" value="${key}" onchange="absSet(this.value)"></label><button onclick="exportAbsences('${key}')">Export CSV</button></div></section>
<div class="workspace-kpi-grid"><div class="workspace-kpi"><span>MEETINGS RECORDED</span><b>${meetings}</b></div><div class="workspace-kpi"><span>UNEXCUSED ABSENCES</span><b>${rows.reduce((a,r)=>a+r.absent,0)}</b></div><div class="workspace-kpi"><span>MEMBERS TO FOLLOW UP</span><b>${flagged.length}</b></div><div class="workspace-kpi"><span>TWO MONTHS IN A ROW</span><b>${consec.length}</b></div></div>
${meetings?'':'<div class="workspace-empty">No attendance has been recorded for this month yet.</div>'}
<section class="workspace-section"><h3>Follow-up list</h3>${flagged.map(r=>`<article class="card"><div class="row"><b>${esc(r.m.name)}</b><span class="bd ${r.consec?'rejected':''}">${r.absent} unexcused</span></div><p class="s">Present ${r.present} · Excused ${r.excused} · Absent ${r.absent}${r.notRecorded?' · Not marked '+r.notRecorded:''} · ${esc(r.dates.join(', '))}</p><p class="s">${r.fined?'A fine is already recorded for this month.':'No fine recorded for this month.'}${r.consec?' <b>Also absent without excuse in '+esc(prev)+'.</b> The Rules call for a fair formal review after two consecutive months of non-compliance; confirm savings status with the CFO.':''}</p><div class="fin-actions">${r.fined?'':`<button onclick="notifyCfoFine('${r.m.id}','${key}')">Notify CFO about a fine</button>`}${r.review?'<span class="bd">Review open</span>':(r.consec?`<button class="p" onclick="openRev('${r.m.id}')">Open formal review</button>`:'')}</div></article>`).join('')||'<div class="workspace-empty">No unexcused absences this month.</div>'}</section>
<section class="workspace-section"><h3>All members</h3><div class="scroll"><table class="cfo-table"><thead><tr><th>Member</th><th>Present</th><th>Excused</th><th>Absent</th><th>Not marked</th></tr></thead><tbody>${rows.map(r=>`<tr><td>${esc(r.m.name)}</td><td>${r.present}</td><td>${r.excused}</td><td>${r.absent}</td><td>${r.notRecorded}</td></tr>`).join('')}</tbody></table></div></section></div>`;
}
async function notifyCfoFine(uid,key){
 try{
  const cfo=Object.values(members).find(x=>x.role==='cfo'&&x.status==='active'),m=members[uid],st=absenceStats(key).find(x=>x.m.id===uid);
  if(!cfo)throw new Error('No active CFO was found in the member register.');if(!m||!st||!st.absent)throw new Error('No unexcused absence to report.');
  if(!confirm('Send the CFO a notice about '+m.name+'?'))return;
  await db.collection('notices').add({uid:cfo.id,title:'Unexcused absence: fine review',body:(m.name+' was absent without an accepted excuse on '+st.dates.join(', ')+'. Please review and record a fine if it applies.').slice(0,400),read:false,createdAt:TS()});
  alert('The CFO has been notified.');
 }catch(e){alert(e.message||e)}
}
function exportAbsences(key){csv([['Member','Present','Excused','Unexcused absent','Not marked','Unexcused dates'],...absenceStats(key).map(r=>[r.m.name,r.present,r.excused,r.absent,r.notRecorded,r.dates.join(' ')])],'Ezervest_Absence_Report_'+key+'.csv')}
function meetingText(e){const ag=agendaOf(e.id),items=ag&&ag.status==='published'?ag.items:null;return 'EZERVEST — MEETING NOTICE\n\n📅 '+e.title+'\n🕗 '+evLong(e)+(e.location?'\n📍 '+e.location:'')+(e.note?'\n\n'+e.note:'')+(items?'\n\nAgenda:\n'+items.map((x,i)=>(i+1)+'. '+x.t+(x.o?' ('+x.o+')':'')).join('\n'):'')+'\n\nPlease attend. If you cannot, send your apology in the portal (Calendar) before the meeting.\n— Secretary, Ezervest'}
function scheduleText(list){return 'EZERVEST — MEETING SCHEDULE\n\n'+(list.length?list.map((e,i)=>(i+1)+'. '+evShort(e)+' EAT — '+e.title+(e.location?' ('+e.location+')':'')).join('\n'):'No meetings are scheduled yet.')+'\n\nFull details and apologies: Ezervest portal › Calendar.\n— Secretary, Ezervest'}
function waOpen(text){waShare(text)}
async function copyText(text,msgId){try{await navigator.clipboard.writeText(text);note(msgId,'Copied. Paste it into WhatsApp.',1)}catch(e){note(msgId,'Could not copy on this device.')}}
/* One short inbox notice to every active member, plus (optionally) a full announcement on every Overview. */
async function notifyAllMembers(title,body,annTitle,annBody){
 const targets=Object.values(members).filter(m=>m.status==='active');if(!targets.length)throw new Error('No active members were found.');
 for(let i=0;i<targets.length;i+=400){const b=db.batch();targets.slice(i,i+400).forEach(m=>b.set(db.collection('notices').doc(),{uid:m.id,title:String(title).slice(0,120),body:String(body).slice(0,400),read:false,createdAt:TS()}));await b.commit()}
 if(annTitle)await db.collection('announcements').add({title:String(annTitle).slice(0,120),body:String(annBody).slice(0,1000),kind:'meeting',createdBy:U.uid,createdAt:TS()});
 return targets.length;
}
function schedulePage(){
 const ed=schedEditId?events.find(x=>x.id===schedEditId):null,up=upcomingMeetings(0),last=lastSharedId?events.find(x=>x.id===lastSharedId):null;
 const remind=ed?(ed.remind||[]):[1440,60],rv=[[10080,'7 days before'],[1440,'1 day before'],[180,'3 hours before'],[60,'1 hour before'],[15,'15 minutes before']];
 const range=upcomingMeetings(schedRange),nextMonth=new Date(),nm=ym(new Date(nextMonth.getFullYear(),nextMonth.getMonth()+1,1));
 return `<div class="workspace-page">${workspacePageIntro('OFFICE OF THE SECRETARY','Schedule & send meetings','Schedule or change a meeting, then send it to every member through their portal and WhatsApp.')}
<section class="workspace-section"><h3>${ed?'Edit meeting':'Schedule a meeting'}</h3>
<label>Title<input id="scTitle" maxlength="150" value="${esc(ed?ed.title:'Monthly meeting')}"></label>
<div class="g2"><label>Date<input id="scDate" type="date" value="${ed?evDay(ed):''}"></label><label>Time (EAT)<input id="scTime" type="time" value="${ed?evTime(ed):'20:00'}"></label></div>
<label>Venue or meeting link<input id="scLoc" maxlength="300" value="${esc(ed?ed.location||'':'')}"></label><label>Note for members (optional)<input id="scNote" maxlength="300" value="${esc(ed?ed.note||'':'')}"></label>
<p class="s" style="margin:8px 0 0">Alerts on members' devices:</p>${rv.map(x=>`<label class="s" style="display:block"><input type="checkbox" class="scr" value="${x[0]}" ${remind.includes(x[0])?'checked':''} style="width:auto"> ${x[1]}</label>`).join('')}
<label class="s" style="display:block;margin-top:8px"><input type="checkbox" id="scNotify" checked style="width:auto"> Notify every member in their portal now (inbox notice and Overview announcement)</label>
<div class="fin-actions" style="margin-top:8px"><button class="p" onclick="saveMeeting()">${ed?'Save changes':'Schedule meeting'}</button>${ed?'<button onclick="schedCancelEdit()">Cancel editing</button>':''}</div><div id="scMsg" class="msg"></div></section>
${last?`<section class="workspace-section"><h3>Share: ${esc(last.title)}</h3><p class="s">${esc(evLong(last))}</p><div class="fin-actions"><button class="p" onclick="waMeeting('${last.id}')">Send on WhatsApp</button><button onclick="sendMeetingPortal('${last.id}')">Send to all member portals</button><button onclick="copyText(meetingText(events.find(x=>x.id==='${last.id}')),'scMsg')">Copy text</button></div></section>`:''}
<section class="workspace-section"><h3>Upcoming meetings (${up.length})</h3>${up.map(e=>`<div class="row"><div><b>${esc(e.title)}</b><div class="s">${esc(evShort(e))} EAT${e.location?' · '+esc(e.location):''}</div></div><div class="fin-actions"><button onclick="schedEdit('${e.id}')">Edit</button><button onclick="lastSharedId='${e.id}';render()">Share</button><button onclick="cancelMeeting('${e.id}')">Cancel</button></div></div>`).join('')||'<div class="workspace-empty">No upcoming meetings. Schedule one above.</div>'}</section>
<section class="workspace-section"><h3>Send the meeting schedule to everyone</h3><label>Include meetings in the next<select id="shRange" onchange="schedRange=+this.value;render()">${[[30,'30 days'],[60,'60 days'],[90,'90 days'],[180,'6 months'],[0,'all upcoming']].map(x=>`<option value="${x[0]}" ${x[0]===schedRange?'selected':''}>${x[1]}</option>`).join('')}</select></label>
<pre style="white-space:pre-wrap;font:12px/1.5 Arial;background:#F3F6FD;border:1px solid #E6EDFB;border-radius:9px;padding:12px;margin:10px 0">${esc(scheduleText(range))}</pre>
<div class="fin-actions"><button class="p" onclick="shareSchedule('wa')">Send on WhatsApp</button><button onclick="shareSchedule('portal')">Send to all member portals</button><button onclick="shareSchedule('copy')">Copy text</button></div><div id="shMsg" class="msg"></div></section>
<section class="workspace-section"><h3>Plan the monthly meetings</h3><p class="s">Creates the regular monthly meetings in one step (the Constitution sets the last Friday or Saturday, 8:00 PM EAT). Dates that already have a meeting are skipped.</p>
<div class="g2"><label>Day<select id="mgDay"><option value="5">Last Friday</option><option value="6">Last Saturday</option></select></label><label>Time (EAT)<input id="mgTime" type="time" value="20:00"></label></div>
<div class="g2"><label>Starting month<input id="mgStart" type="month" value="${nm}"></label><label>How many months<select id="mgCount">${[1,2,3,4,6,12].map(n=>`<option value="${n}" ${n===6?'selected':''}>${n}</option>`).join('')}</select></label></div>
<label>Venue or meeting link<input id="mgLoc" maxlength="300"></label><button class="p w" onclick="planMonthly()">Create monthly meetings</button><div id="mgMsg" class="msg"></div></section></div>`;
}
function schedEdit(id){schedEditId=id;lastSharedId='';render();jumpTop()}
function schedCancelEdit(){schedEditId='';render()}
async function saveMeeting(){
 try{
  const t=$('scTitle').value.trim(),d=$('scDate').value,h=$('scTime').value,loc=$('scLoc').value.trim(),nt=$('scNote').value.trim(),remind=[...document.querySelectorAll('.scr:checked')].map(x=>+x.value).slice(0,5),notify=$('scNotify').checked;
  if(t.length<3||!/^\d{4}-\d{2}-\d{2}$/.test(d)||!/^([01]\d|2[0-3]):[0-5]\d$/.test(h))throw new Error('Enter a title, a date and a time.');
  const when=new Date(d+'T'+h+':00+03:00');if(isNaN(when))throw new Error('That date or time is not valid.');
  if(when<new Date()&&!confirm('This date is in the past. Save it anyway?'))return;
  const start=firebase.firestore.Timestamp.fromDate(when),editing=schedEditId?events.find(x=>x.id===schedEditId):null;let id;
  if(editing){await db.collection('events').doc(editing.id).update({title:t.slice(0,150),start,location:loc.slice(0,300),note:nt.slice(0,300),remind});id=editing.id;}
  else{const o={title:t.slice(0,150),start,remind,createdBy:U.uid,createdAt:TS()};if(loc)o.location=loc.slice(0,300);if(nt)o.note=nt.slice(0,300);id=(await db.collection('events').add(o)).id}
  schedEditId='';lastSharedId=id;await refresh();const ev=events.find(x=>x.id===id);let n=0;if(notify&&ev)n=await notifyAllMembers((editing?'Meeting updated: ':'Meeting scheduled: ')+ev.title,ev.title+' — '+evLong(ev)+(ev.location?' · '+ev.location:'')+'. Open Calendar for details.',(editing?'Meeting updated: ':'Meeting: ')+ev.title,meetingText(ev));
  render();note('scMsg',(editing?'Meeting updated. ':'Meeting scheduled. ')+(n?'Sent to '+n+' member portals. ':'')+'Use the buttons below to send it on WhatsApp.',1);
 }catch(e){note('scMsg',e.message||String(e))}
}
async function sendMeetingPortal(id){try{const ev=events.find(x=>x.id===id);if(!ev)throw new Error('Meeting not found.');if(!confirm('Send "'+ev.title+'" to every active member\'s portal?'))return;const n=await notifyAllMembers('Meeting: '+ev.title,ev.title+' — '+evLong(ev)+(ev.location?' · '+ev.location:'')+'. Open Calendar for details.','Meeting: '+ev.title,meetingText(ev));await refresh();render();note('scMsg','Sent to '+n+' member portals.',1)}catch(e){note('scMsg',e.message||String(e))}}
function waMeeting(id){const ev=events.find(x=>x.id===id);if(ev)waOpen(meetingText(ev))}
async function cancelMeeting(id){
 try{const ev=events.find(x=>x.id===id);if(!ev)return;if(!confirm('Cancel and delete "'+ev.title+'"? This removes it from every member\'s calendar.'))return;
  const text='EZERVEST — MEETING CANCELLED\n\n'+ev.title+'\n'+evLong(ev)+'\n\nThis meeting will not take place as scheduled. Watch the portal for a new date.\n— Secretary, Ezervest';
  await db.collection('events').doc(id).delete();if(lastSharedId===id)lastSharedId='';
  await refresh();render();
  if(confirm('Meeting cancelled. Notify every member in their portal?'))await notifyAllMembers('Meeting cancelled: '+ev.title,ev.title+' ('+evShort(ev)+' EAT) has been cancelled.','Meeting cancelled: '+ev.title,text);
  if(confirm('Open WhatsApp with the cancellation message?'))waOpen(text);
 }catch(e){alert(e.message||e)}
}
async function shareSchedule(how){
 try{const list=upcomingMeetings(schedRange),text=scheduleText(list);
  if(how==='wa'){if(!list.length)throw new Error('There are no meetings in this range.');return waOpen(text)}
  if(how==='copy')return copyText(text,'shMsg');
  if(!list.length)throw new Error('There are no meetings in this range.');
  if(!confirm('Send this schedule to every active member\'s portal?'))return;
  const n=await notifyAllMembers('Meeting schedule updated','The Secretary has posted the meeting schedule. Next: '+list[0].title+', '+evShort(list[0])+' EAT. Open Calendar for all meetings.','Meeting schedule',text);
  note('shMsg','Schedule sent to '+n+' member portals.',1);
 }catch(e){note('shMsg',e.message||String(e))}
}
function lastWeekdayOf(y,m,wd){const d=new Date(Date.UTC(y,m+1,0));while(d.getUTCDay()!==wd)d.setUTCDate(d.getUTCDate()-1);return d.toISOString().slice(0,10)}
async function planMonthly(){
 try{const wd=+$('mgDay').value,time=$('mgTime').value,start=$('mgStart').value,count=+$('mgCount').value,loc=$('mgLoc').value.trim();
  if(!/^\d{4}-\d{2}$/.test(start)||!/^([01]\d|2[0-3]):[0-5]\d$/.test(time))throw new Error('Choose a starting month and a time.');
  const [y0,m0]=start.split('-').map(Number),have=new Set(events.filter(e=>e.start&&e.start.toDate).map(evDay)),b=db.batch(),made=[];
  for(let i=0;i<count;i++){const dt=new Date(y0,m0-1+i,1),day=lastWeekdayOf(dt.getFullYear(),dt.getMonth(),wd);if(have.has(day))continue;const when=new Date(day+'T'+time+':00+03:00');if(when<new Date())continue;
   const o={title:'Monthly meeting',start:firebase.firestore.Timestamp.fromDate(when),remind:[1440,60],createdBy:U.uid,createdAt:TS()};if(loc)o.location=loc.slice(0,300);b.set(db.collection('events').doc(),o);made.push(day)}
  if(!made.length)throw new Error('Nothing to create: those dates already have meetings or are in the past.');
  if(!confirm('Create '+made.length+' monthly meeting(s): '+made.join(', ')+'?'))return;
  await b.commit();await refresh();render();note('mgMsg',made.length+' meeting(s) created. Send the schedule to members below.',1);
 }catch(e){note('mgMsg',e.message||String(e))}
}
function secretaryDashboard(){
 const upcoming=events.filter(e=>e.start&&e.start.toDate&&e.start.toDate()>new Date()).sort((a,b)=>a.start.toDate()-b.start.toDate());
 return `<div class="admin-hero"><span class="eyebrow">OFFICE OF THE SECRETARY</span><h2>Secretariat & governance dashboard</h2><p>Manage meetings, minutes and member notices.</p></div><div class="stats"><div class="st"><b>${upcoming.length}</b><span>Upcoming meetings</span></div><div class="st"><b>${minutes.length}</b><span>Minutes uploaded</span></div><div class="st"><b>${Object.values(members).filter(m=>m.status==='active').length}</b><span>Active members</span></div><div class="st"><b>${notes.length}</b><span>Your notices inbox</span></div></div><div class="cfo-workareas"><button class="cfo-workarea" onclick="goTab('cal')"><span class="cfo-workarea-icon">▦</span><span><b>Schedule a meeting</b><small>Set date, time, venue, agenda and member alerts.</small></span></button><button class="cfo-workarea" onclick="goTab('minutes')"><span class="cfo-workarea-icon">PDF</span><span><b>Upload meeting minutes</b><small>Keep approved minutes in the official records archive.</small></span></button><button class="cfo-workarea" onclick="goTab('msg')"><span class="cfo-workarea-icon">✉</span><span><b>Communicate with members</b><small>Send portal notices or prepare a WhatsApp message.</small></span></button></div><div class="card"><h3>Next scheduled meetings</h3>${upcoming.slice(0,5).map(e=>`<div class="row"><div><b>${esc(e.title)}</b><div class="s">${e.start.toDate().toLocaleString('en-GB',{timeZone:'Africa/Kampala'})} EAT · ${esc(e.location||'Venue to be confirmed')}</div></div></div>`).join('')||'<p class="s">No upcoming meetings are scheduled.</p>'}</div>`;
}

/* Member resumes: the Secretary can read the published resume copy of each active member (resume only). */
let secRes,secResQ='',secResOpen=null,secResLoading=false,secResErr=false;
function secResLoad(){if(secResLoading||secRes!==undefined)return;secResLoading=true;db.collection('resumes').get().then(s=>{secRes=s.docs.map(d=>Object.assign({uid:d.id},d.data()))}).catch(()=>{secRes=[];secResErr=true}).finally(()=>{secResLoading=false;if(tab==='resumes')render()})}
function secResSet(q){secResQ=q;render()}
function secResView(u){secResOpen=secResOpen===u?null:u;render()}
function secResPrint(u,download){const x=(secRes||[]).find(r=>r.uid===u);if(!x)return;const m=members[u]||{};pdPrintResume(download,{resume:x.resume||{},name:x.name||m.name||'Member',email:m.email||''})}
function memberResumesPage(){
 secResLoad();
 if(secRes===undefined)return `<section class="ac-card"><h2>Member resumes</h2><p class="ac-muted">Loading…</p></section>`;
 const q=secResQ.trim().toLowerCase(),rows=secRes.filter(x=>{const m=members[x.uid]||{};return !q||String((x.name||m.name||'')+' '+((x.resume&&x.resume.headline)||'')).toLowerCase().includes(q)}).sort((a,b)=>String(a.name||'').localeCompare(String(b.name||'')));
 const card=x=>{const m=members[x.uid]||{},r=x.resume||{},nm=x.name||m.name||'Member',open=secResOpen===x.uid;
  return `<section class="ac-card"><div class="ac-row"><div><h3>${esc(nm)}</h3><p class="ac-muted">${esc(r.headline||'No headline')}</p></div><div class="pd-bar-a pd-acts"><button type="button" class="mv-btn pri" onclick="secResPrint('${esc(x.uid)}',true)">Download PDF</button><button type="button" class="mv-btn" onclick="secResView('${esc(x.uid)}')">${open?'Hide':'View'}</button><button type="button" class="mv-btn" onclick="secResPrint('${esc(x.uid)}')">Print</button></div></div>${open?`<div class="pd">${pdCvHtml(r,nm,m.email||'')}</div>`:''}</section>`};
 return `<section class="ac-hero"><div class="ac-hero-body"><p class="ac-eyebrow">SECRETARIAT</p><h2>Member resumes</h2><p>Resumes members have chosen to complete. Only the resume is shared with you; their career pathway, skills and purpose stay private.</p></div></section><section class="ac-card"><label>Search by name or headline<input value="${esc(secResQ)}" onchange="secResSet(this.value)" placeholder="Type a name, then press Enter"></label></section>${secResErr?'<section class="ac-card"><p class="msg">Could not load resumes.</p></section>':''}${rows.length?rows.map(card).join(''):'<section class="ac-card"><p class="ac-muted">No resumes found yet. A member\'s resume appears here after they save it.</p></section>'}`}


/* Financial Literacy Series (open to non-members): schedule sessions, publish them to the public page, see registrations. */
let litS,litR,litOpen=null,litLoading=false,litErr='';
function litLoad(force){if(litLoading||(litS!==undefined&&!force))return;litLoading=true;Promise.all([db.collection('literacySessions').get(),db.collection('literacyRegistrations').get()]).then(([a,b])=>{litS=a.docs.map(d=>Object.assign({id:d.id},d.data()));litR=b.docs.map(d=>Object.assign({id:d.id},d.data()));litErr=''}).catch(e=>{litS=litS||[];litR=litR||[];litErr='Could not load: '+(e.message||e)}).finally(()=>{litLoading=false;if(tab==='literacy')render()})}
async function litAdd(){const g=id=>(document.getElementById(id)||{value:''}).value.trim(),m=document.getElementById('lt-msg'),title=g('lt-t'),date=g('lt-d');
 if(title.length<3||!/^\d{4}-\d{2}-\d{2}$/.test(date)){m.className='msg';m.textContent='Enter a title and a date.';return}
 try{m.className='msg';m.textContent='Saving…';await db.collection('literacySessions').add({title,topic:g('lt-tp'),presenter:g('lt-p'),date,time:g('lt-tm'),published:false,createdAt:TS(),updatedAt:TS()});litLoad(true)}catch(e){m.className='msg';m.textContent='Could not save: '+(e.message||e)}}
async function litPublish(id,v){try{await db.collection('literacySessions').doc(id).update({published:v,updatedAt:TS()});litLoad(true)}catch(e){litErr='Could not update: '+(e.message||e);render()}}
function litToggle(id){litOpen=litOpen===id?null:id;litNOpen=null;render()}
let litNOpen=null;
function litNotesToggle(id){litNOpen=litNOpen===id?null:id;litOpen=null;render()}
async function litNotesSave(id){const t=document.getElementById('ln-'+id),m=document.getElementById('lnm-'+id);if(!t)return;const v=t.value.trim();
 if(v.length>6000){m.className='msg';m.textContent='Notes are limited to 6,000 characters.';return}
 try{m.className='msg';m.textContent='Saving…';await db.collection('literacySessions').doc(id).update({notes:v,updatedAt:TS()});litLoad(true)}catch(e){m.className='msg';m.textContent='Could not save: '+(e.message||e)}}
function literacyPage(){
 litLoad();
 if(litS===undefined)return `<section class="ac-card"><h2>Financial Literacy Series</h2><p class="ac-muted">Loading…</p></section>`;
 const rows=litS.slice().sort((a,b)=>String(b.date).localeCompare(String(a.date))),regs=id=>litR.filter(r=>r.sessionId===id).sort((a,b)=>String(a.name).localeCompare(String(b.name)));
 const card=x=>{const rg=regs(x.id),open=litOpen===x.id;
  return `<section class="ac-card"><div class="ac-row"><div><h3>${esc(x.title)}</h3><p class="ac-muted">${esc(x.date)}${x.time?' · '+esc(x.time):''}${x.presenter?' · '+esc(x.presenter):''} · ${x.published?'<b>Published</b>':'Draft'} · ${rg.length} registered</p></div><div class="pd-bar-a"><button type="button" class="mv-btn" onclick="litPublish('${esc(x.id)}',${!x.published})">${x.published?'Unpublish':'Publish'}</button><button type="button" class="mv-btn" onclick="litNotesToggle('${esc(x.id)}')">${litNOpen===x.id?'Hide notes':(x.notes?'Edit notes':'Add notes')}</button><button type="button" class="mv-btn" onclick="litToggle('${esc(x.id)}')">${open?'Hide':'Registrations'}</button></div></div>${litNOpen===x.id?`<div class="ac-form"><label>Session notes <small>(shown to members under Previous sessions once the session is published)</small><textarea id="ln-${esc(x.id)}" maxlength="6000" rows="8">${esc(x.notes||'')}</textarea></label><div class="ac-actions"><button class="p" onclick="litNotesSave('${esc(x.id)}')">Save notes</button></div><div id="lnm-${esc(x.id)}" class="msg"></div></div>`:''}${open?(rg.length?`<ul class="pd-ul">${rg.map(r=>`<li><b>${esc(r.name)}</b> · ${esc(r.email)}${r.phone?' · '+esc(r.phone):''}</li>`).join('')}</ul>`:'<p class="ac-muted">No registrations yet.</p>'):''}</section>`};
 return `<section class="ac-hero"><div class="ac-hero-body"><p class="ac-eyebrow">SERVICES</p><h2>Financial Literacy Series</h2><p>Free online sessions open to members and non-members. Published sessions appear on the public page <b>literacy.html</b> where anyone can register.</p></div></section>
<section class="ac-card"><h3>New session</h3><div class="ac-form"><label>Title<input id="lt-t" maxlength="120"></label><label>Topic<textarea id="lt-tp" maxlength="600" rows="3"></textarea></label><label>Presenter<input id="lt-p" maxlength="120"></label><div class="pd-two"><label>Date<input id="lt-d" type="date"></label><label>Time<input id="lt-tm" maxlength="20" placeholder="e.g. 18:00 EAT"></label></div><div class="ac-actions"><button class="p" onclick="litAdd()">Save as draft</button></div><div id="lt-msg" class="msg"></div></div></section>
${litErr?`<section class="ac-card"><p class="msg">${esc(litErr)}</p></section>`:''}${rows.length?rows.map(card).join(''):'<section class="ac-card"><p class="ac-muted">No sessions yet.</p></section>'}`}
