/* Officer forms, member data consent, Chair/Vice payment approval, and recording members' investment decisions. */
(function(){
const F={report:'Monthly report',conflict:'Conflict of interest',handover:'Handover'};
const C=()=>db.collection('officerForms');
const officer=()=>me&&(me.role!=='member'||ofHeld().length>0);
const second=()=>ofHeld().some(k=>k==='chair'||k==='vice');
const name=u=>(roster.find(r=>r.id===u)||{}).name||'Member';
const docs=q=>q.get().then(s=>s.docs.map(d=>({id:d.id,...d.data()})));
const btn=(l,c)=>`<button type="button" onclick="${c}">${l}</button>`;
const fail=e=>alert('Not saved. '+e.message);
let box;
document.head.insertAdjacentHTML('beforeend',`<style>
#fmd{width:min(640px,100%);max-width:100%;height:100%;max-height:100%;margin:0 0 0 auto;padding:0;border:0;background:#F4F7FD;color:#041A4A;overflow:auto}
#fmd header{display:flex;justify-content:space-between;align-items:center;padding:calc(16px + env(safe-area-inset-top)) 16px 16px;background:#041A4A;color:#fff;border-bottom:3px solid #E0A830}
#fmd main{padding:16px}#fmd section{background:#fff;border:1px solid #E1E8F5;border-radius:16px;padding:14px;margin-bottom:12px}
#fmd button{padding:9px 14px;margin:4px 6px 4px 0;border:0;border-radius:20px;background:#E0A830;color:#041A4A;font-weight:700}
#fmd select,#fmd textarea{box-sizing:border-box;width:100%;padding:9px;margin:4px 0;border:1px solid #C9D5F0;border-radius:10px;background:#fff;color:#041A4A}</style>`);
const sec=(t,h)=>`<section><b>${t}</b>${h}</section>`;
const options=list=>list.map(([v,l])=>`<option value="${esc(v)}">${esc(l)}</option>`).join('');
async function draw(){
 let h='';
 const c=(await db.collection('dataConsent').doc(U.uid).get()).data()||{};
 h+=sec('Data consent',`<p>I agree to help Ezervest collect data, and to my responses being recorded and seen by authorised officers. I can withdraw at any time.</p><p>Current choice: <b>${c.agreed?'Agreed':'Not agreed'}</b></p>${btn(c.agreed?'Withdraw consent':'I agree',`fmConsent(${!c.agreed})`)}`);
 if(officer()){
  const all=me.role==='admin'||me.role==='auditor'||second();
  const rows=all?await docs(C()):[...await docs(C().where('by','==',U.uid)),...await docs(C().where('toUid','==',U.uid))];
  h+=sec('File a form',`<select id="fmType" aria-label="Form">${options(Object.entries(F))}</select><select id="fmTo" aria-label="Successor"><option value="">Successor (handover only)</option>${options(roster.filter(r=>r.id!==U.uid).map(r=>[r.id,r.name]))}</select><textarea id="fmText" maxlength="2000" aria-label="Details" placeholder="Report: done, pending, risks. Conflict: the matter and your interest. Handover: tasks, records, money, devices."></textarea>${btn('Submit','fmAdd()')}`);
  h+=rows.sort((a,b)=>b.createdAt.seconds-a.createdAt.seconds).map(r=>sec(F[r.type],`<div>${esc(r.byName)}${r.toUid?' to '+esc(name(r.toUid)):''} · ${r.createdAt.toDate().toLocaleDateString('en-GB')} · ${esc(r.status)}</div><p>${esc(r.text)}</p>${r.reply?`<p>Missing: ${esc(r.reply)}</p>`:''}${r.toUid===U.uid&&r.status==='open'?btn('Accept',`fmReply('${r.id}','accepted')`)+btn('Something is missing',`fmReply('${r.id}','incomplete')`):''}`)).join('');
 }
 if(second()){
  const p=await docs(db.collection('secondApprovals').where('status','==','requested'));
  h+=sec('Payments waiting for approval',p.map(a=>`<p>${esc(name(a.uid))} · ${esc(a.type)} · ${a.type==='share'?a.value+' shares':NF(a.value)}<br>${a.requestedBy===U.uid||a.uid===U.uid?'Another approver is needed.':btn('Approve',`fmPay('${a.id}','approved')`)+btn('Decline',`fmPay('${a.id}','declined')`)}</p>`).join('')||'<p>Nothing is waiting.</p>');
 }
 if(me.role==='admin'){
  const inv=await docs(db.collection('investments').where('status','==','member-approval'));
  const polls=(await docs(db.collection('polls').where('status','==','closed'))).filter(p=>(p.result||{}).outcome==='passed');
  h+=sec("Record members' investment approval",inv.length&&polls.length?`<select id="fmInv" aria-label="Investment">${options(inv.map(i=>[i.id,i.title]))}</select><select id="fmPoll" aria-label="Passed poll">${options(polls.map(p=>[p.id,p.title]))}</select>${btn('Record approval','fmApprove()')}`:'<p>Needs an investment awaiting member approval and a closed poll that passed.</p>');
 }
 box.querySelector('main').innerHTML=h;
}
const save=p=>p.then(draw).catch(fail);
window.fmOpen=function(){
 toggleWorkspaceDrawer(false);
 if(!box){box=document.createElement('dialog');box.id='fmd';document.body.appendChild(box)}
 box.innerHTML=`<header><b>Forms and consent</b>${btn('Close',"this.closest('dialog').close()")}</header><main>Loading…</main>`;
 box.showModal();draw().catch(fail);
};
window.fmConsent=agreed=>save(db.collection('dataConsent').doc(U.uid).set({agreed,name:me.name,version:1,updatedAt:TS()}));
window.fmAdd=()=>{
 const type=$('fmType').value,text=$('fmText').value.trim(),toUid=type==='handover'?$('fmTo').value:'';
 if(!text||(type==='handover'&&!toUid))return alert('Write the details, and choose a successor for a handover.');
 save(C().add({type,text,toUid,by:U.uid,byName:me.name,status:'open',createdAt:TS()}));
};
window.fmReply=(id,status)=>{
 const reply=status==='incomplete'?(prompt('What is missing?')||'').trim().slice(0,500):'';
 if(status==='incomplete'&&!reply)return;
 save(C().doc(id).update({status,reply}));
};
window.fmPay=(id,status)=>{if(confirm((status==='approved'?'Approve':'Decline')+' this record?'))save(db.collection('secondApprovals').doc(id).update({status,approvedBy:U.uid,approvedAt:TS()}))};
window.fmApprove=()=>{if(confirm('Record that members approved this investment?'))save(db.collection('investments').doc($('fmInv').value).update({status:'approved',pollId:$('fmPoll').value,updatedAt:TS()}))};
EZ_MORE.push(['✓','Forms and consent','fmOpen',()=>true]);
})();
