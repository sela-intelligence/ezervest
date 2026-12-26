/* The Administrator writes a reminder here; the free GitHub job (tools/reminders/send.js) delivers it to members' phones. */
let arList=null,arStop=null,arMsg='',arTitle='',arBody='',arTo='all';
function arWatch(){
 if(arStop||!U)return;
 arStop=db.collection('adminReminders').orderBy('createdAt','desc').limit(10).onSnapshot(s=>{arList=s.docs.map(d=>Object.assign({id:d.id},d.data()));if(tab==='adminNotices'&&!/^(INPUT|TEXTAREA|SELECT)$/.test((document.activeElement||{}).tagName))render()},e=>{arStop=null;console.warn('reminders',e&&e.code||e)});
}
function arCard(){
 if(!U||U.email!==ADMIN)return '';arWatch();
 const people=Object.values(members).filter(m=>m.status==='active'&&m.role!=='auditor').sort((a,b)=>String(a.name).localeCompare(String(b.name)));
 return `<div class="card"><h2>Send a phone reminder</h2><p class="s">Goes to the notification bar of members who turned reminders on. Sent every two hours, 10:00 am to 8:00 pm.</p>
 <p><select aria-label="Send to" onchange="arTo=this.value"><option value="all">All members</option>${people.map(m=>`<option value="${esc(m.id)}" ${arTo===m.id?'selected':''}>${esc(m.name||m.email)}</option>`).join('')}</select></p>
 <p><input maxlength="80" placeholder="Title" value="${esc(arTitle)}" oninput="arTitle=this.value" style="width:100%"></p>
 <p><textarea maxlength="240" rows="3" placeholder="Message (it may show on a locked screen)" oninput="arBody=this.value" style="width:100%">${esc(arBody)}</textarea></p>
 <button type="button" class="p" onclick="arSend()">Send reminder</button><p role="status">${esc(arMsg)}</p>
 ${(arList||[]).map(r=>`<p><b>${esc(r.title)}</b><br><small>${r.status==='sent'?'Sent to '+(Number(r.sent)||0)+' phone(s)':'Waiting to be sent'}</small>${r.status==='sent'?'':` <button type="button" onclick="arCancel('${esc(r.id)}')">Cancel</button>`}</p>`).join('')}</div>`;
}
async function arSend(){
 const title=arTitle.trim(),body=arBody.trim();
 if(!title||!body){arMsg='Enter a title and a message.';render();return}
 try{await db.collection('adminReminders').add({title,body,to:arTo,status:'queued',createdAt:TS()});arTitle=arBody='';arMsg='Saved. It will go out at the next sending time.'}
 catch(e){arMsg='Could not save: '+(e&&e.code||e)}
 render();
}
async function arCancel(id){try{await db.collection('adminReminders').doc(id).delete();arMsg='Cancelled.'}catch(e){arMsg='Could not cancel.'}render()}
if(typeof adminNoticesPage==='function'){const base=adminNoticesPage;adminNoticesPage=function(){return arCard()+base.apply(this,arguments)}}
