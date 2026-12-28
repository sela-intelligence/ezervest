/* Welcome House call centre. Phone numbers: callContacts. One document per caller sheet: callSheets. */
(function(){
const T={meeting:['Meetings: confirm attendance',['Attending','Not attending','Not sure','No answer']],
savings:['Savings: reminder to save',['Will save','Already saved','Cannot yet','No answer']],
friendship:['Friendship: check on members',['Doing well','Needs support','No answer']]};
const holds=k=>U&&ofHolders(k).includes(U.uid);
let head={},sheets=[],contacts=[],box;
const isHead=()=>holds('hr')&&head.headUid===U.uid;
const may=()=>me&&(me.role==='admin'||me.role==='auditor'||holds('hr')||holds('calls')||holds('chair'));
const C=()=>db.collection('callSheets');
const ms=t=>t&&t.toMillis?t.toMillis():0;
const when=t=>ms(t)?new Date(ms(t)).toLocaleString('en-GB',{dateStyle:'medium',timeStyle:'short'}):'';
const btn=(l,c)=>`<button type="button" onclick="${c}">${l}</button>`;
const fail=e=>alert('Not completed. '+(e.code==='permission-denied'?'You do not have permission, or the deadline has passed.':e.message));
document.head.insertAdjacentHTML('beforeend',`<style>
.drawer-cc.drawer-cc{display:block;width:100%;margin:0 0 12px;padding:14px;border:1px solid #E0A830;border-radius:14px;background:#062B72!important;color:#fff!important;font-weight:700;text-align:left}
a.bottom-nav-item{position:relative}.cc-nb{position:absolute;top:2px;left:calc(50% + 8px);min-width:18px;padding:0 4px;border-radius:9px;background:#C62828;color:#fff;font:700 11px/18px sans-serif;text-align:center}
#cc{width:min(860px,100%);max-width:100%;height:100%;max-height:100%;margin:0 0 0 auto;padding:0;border:0;background:#F4F7FD;color:#041A4A;overflow:auto}
#cc header{display:flex;justify-content:space-between;align-items:center;padding:calc(16px + env(safe-area-inset-top)) 16px 16px;background:#041A4A;color:#fff;border-bottom:3px solid #E0A830}
#cc main{padding:16px 16px calc(32px + env(safe-area-inset-bottom))}
#cc section{background:#fff;border:1px solid #E1E8F5;border-radius:16px;padding:14px;margin-bottom:12px}
#cc button{padding:9px 14px;margin:4px 6px 4px 0;border:0;border-radius:20px;background:#E0A830;color:#041A4A;font-weight:700}
#cc select,#cc input{box-sizing:border-box;width:100%;padding:9px;margin:4px 0;border:1px solid #C9D5F0;border-radius:10px;background:#fff;color:#041A4A}
#cc .x{overflow-x:auto}#cc table{width:100%;min-width:520px;border-collapse:collapse}#cc th,#cc td{padding:7px;border-bottom:1px solid #E1E8F5;text-align:left;vertical-align:top}
#cc label.p{display:block}#cc label.p input{width:auto;margin-right:8px}</style>`);

async function load(){
 head=(await db.collection('callCentre').doc('config').get()).data()||{};
 const q=[];
 if(isHead())q.push(C().get(),db.collection('callContacts').get());
 else{
  if(holds('calls'))q.push(C().where('callerUid','==',U.uid).get());
  if(holds('chair')||me.role==='auditor')q.push(C().where('status','==','shared').get());
 }
 const res=await Promise.all(q),all={};
 contacts=isHead()?res.pop().docs.map(d=>({uid:d.id,...d.data()})).sort((a,b)=>a.name.localeCompare(b.name)):[];
 res.forEach(s=>s.docs.forEach(d=>all[d.id]={id:d.id,...d.data()}));
 sheets=Object.values(all).sort((a,b)=>ms(b.createdAt)-ms(a.createdAt));
}
function table(s){
 const edit=s.callerUid===U.uid&&s.status==='open'&&Date.now()<ms(s.dueAt);
 return `<div class="x"><table><tr><th>Name</th><th>Phone</th><th>Response</th><th>Note</th></tr>${s.rows.map((r,i)=>{const a=(s.responses||{})[i]||{};
  return `<tr><td>${esc(r.name)}</td><td><a href="tel:${esc(r.phone)}">${esc(r.phone)}</a></td>`+(edit?
  `<td><select id="r_${s.id}_${i}" aria-label="Response" onchange="ccSave('${s.id}',${i})"><option value="">Not called</option>${T[s.type][1].map(o=>`<option ${a.r===o?'selected':''}>${o}</option>`).join('')}</select></td><td><input id="n_${s.id}_${i}" aria-label="Note" maxlength="200" value="${esc(a.n||'')}" onchange="ccSave('${s.id}',${i})"></td></tr>`
  :`<td>${esc(a.r||'Not called')}</td><td>${esc(a.n||'')}</td></tr>`)}).join('')}</table></div>`;
}
// The caller sees one member at a time: the next appears only after this response is saved.
function queue(s){
 const done=s.responses||{},i=s.rows.findIndex((r,n)=>!done[n]),r=s.rows[i];
 const past=s.rows.map((x,n)=>done[n]?`<li>${esc(x.name)}: ${esc(done[n].r)}${done[n].n?' · '+esc(done[n].n):''}</li>`:'').join('');
 return (r?(Date.now()<ms(s.dueAt)?`<p><b>${esc(r.name)}</b> (${i+1} of ${s.rows.length})</p><p><a href="tel:${esc(r.phone)}">Call ${esc(r.phone)}</a></p><select id="r_${s.id}_${i}" aria-label="Response"><option value="">Choose their response</option>${T[s.type][1].map(o=>`<option>${o}</option>`).join('')}</select><input id="n_${s.id}_${i}" aria-label="Note" placeholder="Note (optional)" maxlength="200">${btn('Save and show next',`ccSave('${s.id}',${i})`)}`:'<p>Time is up. Submit what you have recorded.</p>'):'<p>All members recorded. You can now submit.</p>')+(past?`<ul>${past}</ul>`:'');
}
function card(s){
 const mine=s.callerUid===U.uid&&s.status==='open',h=isHead();
 return `<section><b>${T[s.type][0]}</b><div>${esc(s.callerName)} · due ${when(s.dueAt)} · ${s.status}${s.status==='open'&&Date.now()>ms(s.dueAt)?' (time is up)':''}</div><details id="d_${s.id}"><summary>${mine?'Start calling':'Open spreadsheet'} (${s.rows.length})</summary>${mine?queue(s):table(s)}</details>${mine&&(Date.now()>=ms(s.dueAt)||Object.keys(s.responses||{}).length>=s.rows.length)?btn('Submit to Head',`ccStatus('${s.id}','submitted')`):''}${h&&s.status==='submitted'?btn('Share with Chair and Auditor',`ccStatus('${s.id}','shared')`):''}${h&&s.status==='open'?btn('Give 24 more hours',`ccExtend('${s.id}')`):''}${mine?'':btn('Download Excel',`ccExcel('${s.id}')`)}</section>`;
}
function assignForm(){
 const who=ofHolders('calls').map((u,i)=>`<option value="${esc(u)}">${esc((ofData.calls.names||[])[i]||'Member')}</option>`).join('');
 return `<section><b>Assign calls</b><select id="ccType" aria-label="Spreadsheet">${Object.entries(T).map(([k,v])=>`<option value="${k}">${v[0]}</option>`).join('')}</select><select id="ccWho" aria-label="Caller">${who}</select><label>Finish by<input id="ccDue" type="datetime-local"></label><details><summary>Choose members to call (${contacts.length})</summary>${contacts.map(c=>`<label class="p"><input type="checkbox" class="ccm" value="${esc(c.uid)}">${esc(c.name)} · ${esc(c.phone)}</label>`).join('')||'<p>The Administrator has not loaded the phone list yet.</p>'}</details>${btn('Assign','ccAssign()')}</section>`;
}
function adminCard(){
 const opts=ofHolders('hr').map((u,i)=>`<option value="${esc(u)}" ${head.headUid===u?'selected':''}>${esc((ofData.hr.names||[])[i]||'Member')}</option>`).join('');
 return `<section><b>Head of The Welcome House</b><select id="ccHead" aria-label="Head">${opts||'<option value="">Appoint someone to The Welcome House first</option>'}</select>${btn('Save head','ccSetHead()')}${btn('Update phone list','ccPhones()')}</section>`;
}
function draw(){
 const open=[...box.querySelectorAll('details[id][open]')].map(d=>d.id);
 box.querySelector('main').innerHTML=(me.role==='admin'?adminCard():'')+(isHead()?assignForm():'')+(me.role==='admin'?'':sheets.map(card).join('')||'<section>No call records yet.</section>');
 open.forEach(id=>{const d=document.getElementById(id);if(d)d.open=true});
}
const refresh=()=>load().then(draw).catch(fail);
window.ccOpen=function(){
 toggleWorkspaceDrawer(false);
 if(!box){box=document.createElement('dialog');box.id='cc';document.body.appendChild(box)}
 box.innerHTML=`<header><b>Call centre</b>${btn('Close',"this.closest('dialog').close()")}</header><main>Loading…</main>`;
 box.showModal();refresh();
};
window.ccAssign=async function(){
 const picked=[...box.querySelectorAll('.ccm:checked')].map(x=>contacts.find(c=>c.uid===x.value)),due=new Date($('ccDue').value),sel=$('ccWho');
 if(!picked.length||!sel.value||!(due>Date.now()))return alert('Choose a caller, at least one member and a future time limit.');
 try{await C().add({type:$('ccType').value,callerUid:sel.value,callerName:sel.options[sel.selectedIndex].text,rows:picked.map(c=>({uid:c.uid,name:c.name,phone:c.phone})),responses:{},status:'open',dueAt:firebase.firestore.Timestamp.fromDate(due),createdBy:U.uid,createdAt:TS()});refresh()}catch(e){fail(e)}
};
window.ccSave=async function(id,i){
 if(!$(`r_${id}_${i}`).value)return alert('Record their response first.');
 const v={r:$(`r_${id}_${i}`).value,n:$(`n_${id}_${i}`).value.trim(),at:Date.now()};
 try{await C().doc(id).update({['responses.'+i]:v});const s=sheets.find(x=>x.id===id);s.responses={...s.responses,[i]:v};draw()}catch(e){fail(e)}
};
window.ccStatus=async function(id,status){
 if(!confirm(status==='shared'?'Share this record with the Chairperson, Vice Chairperson and Auditor?':'Submit to the Head? You cannot edit it afterwards.'))return;
 try{await C().doc(id).update({status,[status+'At']:TS()});refresh()}catch(e){fail(e)}
};
window.ccExtend=async function(id){
 const s=sheets.find(x=>x.id===id),t=new Date(Math.max(Date.now(),ms(s.dueAt))+864e5);
 try{await C().doc(id).update({dueAt:firebase.firestore.Timestamp.fromDate(t)});refresh()}catch(e){fail(e)}
};
window.ccExcel=async function(id){
 const s=sheets.find(x=>x.id===id),wb=new ExcelJS.Workbook(),w=wb.addWorksheet(s.type);
 w.columns=[['Name',28],['Phone',18],['Response',18],['Note',40]].map(([header,width])=>({header,width}));w.getRow(1).font={bold:true};
 s.rows.forEach((r,i)=>{const a=(s.responses||{})[i]||{};w.addRow([r.name,r.phone,a.r||'Not called',a.n||''])});
 const l=document.createElement('a');l.href=URL.createObjectURL(new Blob([await wb.xlsx.writeBuffer()]));l.download=`calls-${s.type}-${new Date(ms(s.dueAt)).toISOString().slice(0,10)}.xlsx`;l.click();
};
window.ccSetHead=async function(){
 const sel=$('ccHead');if(!sel.value)return;
 try{await db.collection('callCentre').doc('config').set({headUid:sel.value,headName:sel.options[sel.selectedIndex].text});alert('Saved.');refresh()}catch(e){fail(e)}
};
window.ccPhones=async function(){
 try{
  const [m,s]=await Promise.all([db.collection('members').where('status','==','active').get(),db.collection('submissions').get()]);
  const phone={};s.docs.forEach(d=>phone[d.id]=d.data().phone);
  const list=m.docs.filter(d=>phone[d.id]);
  for(let i=0;i<list.length;i+=400){const b=db.batch();list.slice(i,i+400).forEach(d=>b.set(db.collection('callContacts').doc(d.id),{name:d.data().name,phone:phone[d.id]}));await b.commit()}
  alert(list.length+' numbers loaded. '+(m.size-list.length)+' active members have no number on record.');
 }catch(e){fail(e)}
};
// Office button on the bottom bar for every officer and office holder, with a count of pending call sheets.
let pending=0,watched='',stop=null;
function watch(){
 const id=U&&me&&holds('calls')?U.uid:'';
 if(id===watched)return;
 if(stop)stop();stop=null;pending=0;watched=id;
 if(id)stop=C().where('callerUid','==',id).where('status','==','open').onSnapshot(q=>{pending=q.size;const n=document.querySelector('.bottom-nav');if(n)n.outerHTML=bottomNav()},e=>console.warn('calls',e.code||e));
}
const nav=bottomNav;
bottomNav=function(){
 let h=nav.apply(this,arguments);if(!h)return h;
 watch();
 const held=ofHeld();
 if(!OFF()&&!held.length)return h;
 const t=document.createElement('template');t.innerHTML=h;
 const bar=t.content.firstElementChild;
 let a=OFF()?bar.querySelector('a[href="#dash"]'):null;
 if(!a){
  a=bar.lastElementChild.cloneNode(true);a.classList.remove('is-active');a.removeAttribute('aria-current');
  a.querySelector('svg').innerHTML='<rect x="3.5" y="7" width="17" height="12.5" rx="2.2"/><path d="M9 7V5.5A1.5 1.5 0 0 1 10.5 4h3A1.5 1.5 0 0 1 15 5.5V7"/><path d="M3.5 12.5h17"/>';
  a.querySelector('span').textContent='Office';bar.appendChild(a);
  bar.style.gridTemplateColumns=`repeat(${bar.children.length},minmax(0,1fr))`;
 }
 const page=pending?'of_calls':OFF()?'dash':'of_'+held[0];
 a.setAttribute('href','#'+page);a.setAttribute('onclick',`if(ezPlain(event)){goTab('${page}');return false}`);
 a.classList.toggle('is-active',tab===page);
 if(pending)a.insertAdjacentHTML('beforeend',`<em class="cc-nb" aria-label="${pending} pending call sheets">${pending}</em>`);
 return bar.outerHTML;
};
const base=sidebarMarkup;
sidebarMarkup=function(){const h=base.apply(this,arguments);return may()?h.replace('<nav class="workspace-nav"','<button type="button" class="drawer-cc" onclick="ccOpen()">Call centre</button><nav class="workspace-nav"'):h};
})();
