/* Office applications: a member applies, The Welcome House (HR) interviews, the Administrator decides. */
(function(){
const ROLES={secretary:'The Registry (Secretary)',cfo:'The Treasury (CFO)',auditor:'The Watchtower (Auditor)',cio:'InvestaRoom lead (CIO)'};
const title=k=>ROLES[k]||ofTitle(k);
const all=()=>({...ROLES,...Object.fromEntries(Object.entries(OF_LIST).map(([k,v])=>[k,v[0]]))});
const A=()=>db.collection('officeApplications');
let headUid='';
const hr=()=>U&&headUid===U.uid&&ofHolders('hr').includes(U.uid);
const VERDICT={recommended:'Recommended',reserve:'Possible later',not:'Not recommended'};
let box,rows=[];
document.head.insertAdjacentHTML('beforeend',`<style>
.drawer-ap.drawer-ap{display:block;width:100%;margin:0 0 12px;padding:14px;border:1px solid #E0A830;border-radius:14px;background:transparent!important;color:inherit!important;font-weight:700;text-align:left}
#ap{width:min(640px,100%);max-width:100%;height:100%;max-height:100%;margin:0 0 0 auto;padding:0;border:0;background:#F4F7FD;color:#041A4A;overflow:auto}
#ap header{display:flex;justify-content:space-between;align-items:center;padding:calc(16px + env(safe-area-inset-top)) 16px 16px;background:#041A4A;color:#fff;border-bottom:3px solid #E0A830}
#ap main{padding:16px 16px calc(32px + env(safe-area-inset-bottom))}
#ap section{background:#fff;border:1px solid #E1E8F5;border-radius:16px;padding:14px;margin-bottom:12px}
#ap button{padding:9px 14px;margin:4px 0;border:0;border-radius:20px;background:#E0A830;color:#041A4A;font-weight:700}
#ap select,#ap textarea{box-sizing:border-box;width:100%;padding:9px;margin:4px 0;border:1px solid #C9D5F0;border-radius:10px;background:#fff;color:#041A4A}</style>`);
function interviewCard(a){
 const form=a.status==='applied'&&a.uid!==U.uid;
 return `<section><b>${esc(a.name)}</b><div>${esc(title(a.office))} · ${esc(a.status)}</div><p>${esc(a.reason)}</p>${form?
 `<select id="v_${a.id}" aria-label="Interview outcome"><option value="">Interview outcome</option>${Object.entries(VERDICT).map(([k,v])=>`<option value="${k}">${v}</option>`).join('')}</select><textarea id="t_${a.id}" aria-label="Interview notes" maxlength="1000" placeholder="Interview notes"></textarea><button type="button" onclick="apInterview('${a.id}')">Save interview</button>`
 :a.verdict?`<p><b>${VERDICT[a.verdict]}</b>: ${esc(a.interviewNotes)} (${esc(a.interviewerName)})</p>`:''}</section>`;
}
async function refresh(){
 headUid=((await db.collection('callCentre').doc('config').get()).data()||{}).headUid||'';
 const mine=(await A().where('uid','==',U.uid).get()).docs.map(d=>d.data());
 rows=hr()?(await A().get()).docs.map(d=>({id:d.id,...d.data()})):[];
 box.querySelector('main').innerHTML=`<section><b>Apply for an office</b><select id="apOffice" aria-label="Office">${Object.entries(all()).map(([k,v])=>`<option value="${k}">${v}</option>`).join('')}</select><textarea id="apReason" maxlength="1000" aria-label="Why you are applying" placeholder="Why you are applying and relevant experience"></textarea><button type="button" onclick="apSend()">Send application</button>${mine.map(a=>`<div>${esc(title(a.office))}: ${esc(a.status)}</div>`).join('')}</section>`+(hr()?`<h3>Applications to interview</h3>`+(rows.map(interviewCard).join('')||'<section>No applications yet.</section>'):'');
}
const fail=e=>alert('Not saved. '+e.message);
window.apOpen=function(){
 toggleWorkspaceDrawer(false);
 if(!box){box=document.createElement('dialog');box.id='ap';document.body.appendChild(box)}
 box.innerHTML=`<header><b>Office applications</b><button type="button" onclick="this.closest('dialog').close()">Close</button></header><main>Loading…</main>`;
 box.showModal();refresh().catch(fail);
};
window.apSend=async function(){
 const office=$('apOffice').value,reason=$('apReason').value.trim();
 if(!reason)return alert('Say why you are applying.');
 try{
  const open=(await A().where('uid','==',U.uid).get()).docs.some(d=>d.data().office===office&&['applied','interviewed'].includes(d.data().status));
  if(open)return alert('You already have an application for this office.');
  await A().add({office,uid:U.uid,name:me.name,reason,status:'applied',createdAt:TS()});await refresh();
 }catch(e){fail(e)}
};
window.apInterview=async function(id){
 const verdict=$('v_'+id).value,interviewNotes=$('t_'+id).value.trim();
 if(!verdict||!interviewNotes)return alert('Choose an outcome and write your notes.');
 try{await A().doc(id).update({verdict,interviewNotes,interviewerUid:U.uid,interviewerName:me.name,interviewedAt:TS(),status:'interviewed'});await refresh()}catch(e){fail(e)}
};
// Shown on the Administrator's Offices and appointments page.
window.apAdminCard=function(){
 const list=ofListen('applications',A()).filter(a=>a.status==='applied'||a.status==='interviewed');
 return ofCard('Applications for offices',list.map(a=>`<div class="of-row"><div><b>${esc(a.name)} · ${esc(title(a.office))}</b><small>${a.verdict?VERDICT[a.verdict]+': '+esc(a.interviewNotes):'Waiting for interview'}</small></div><span class="of-acts">${a.status==='interviewed'?ofBtn('Appoint',`apDecide('${a.id}',true)`):''}${ofBtn('Decline',`apDecide('${a.id}',false)`,true)}</span></div>`).join('')||ofEmpty('No applications waiting.'));
};
window.apDecide=async function(id,yes){
 const a=((ofCache.applications||{}).rows||[]).find(x=>x.id===id);if(!a||me.role!=='admin')return;
 try{
  if(yes&&!await(ROLES[a.office]?ofRole(a.uid,a.office):ofAdd(a.office,a.uid)))return;
  if(!yes&&!confirm('Decline this application?'))return;
  await A().doc(id).update({status:yes?'appointed':'declined',decidedAt:TS()});
 }catch(e){fail(e)}
};
const base=sidebarMarkup;
sidebarMarkup=function(){return base.apply(this,arguments).replace('<nav class="workspace-nav"','<button type="button" class="drawer-ap" onclick="apOpen()">Office applications</button><nav class="workspace-nav"')};
})();
