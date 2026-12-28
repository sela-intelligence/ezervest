/* OFFICES: Chairperson, Vice Chairperson, InvestaRoom (and its offices), Human Resource, Reception, Relationship.
   These are held IN ADDITION to a person's role: offices/{key} lists the holders, and only the Administrator writes it.
   Nothing here changes members' roles or gives access to money records. See the matching blocks in firestore.rules. */
const OF_LIST={
 chair:['The Helm','Leadership, meetings and follow-up of resolutions'],
 invcom:['InvestaRoom','Every part of Ezervest investment, led by the Chief Investment Officer'],
 research:['InsightLab','Research, due diligence, performance and risk'],
 assets:['LandWorks','Land, property and other assets'],
 ventures:['Ezer Forge','Member businesses, Ezervest ventures and new ideas'],
 hr:['The Welcome House','Enquiries, new members, role interviews and oversight of calls'],
 calls:['The Call Room','Calling members and recording their responses']
};
/* Offices merged away: old records still name them. */
const OF_OLD={vice:'chair',portfolio:'research',innovation:'ventures',reception:'hr',relationship:'hr'};
const ofTitle=k=>(OF_LIST[k]||OF_LIST[OF_OLD[k]]||[k])[0];
const OF_INVEST=['invcom','research','assets','ventures'];
let ofData={},ofCache={},ofUn=[],ofUser='',ofDraft={};

const ofHolders=k=>(ofData[k]&&ofData[k].holders)||[];
const ofHeld=()=>U?Object.keys(OF_LIST).filter(k=>ofHolders(k).includes(U.uid)):[];
const ofNames=k=>((ofData[k]&&ofData[k].names)||[]).join(', ')||'Not yet appointed';
const ofInvestHolder=()=>ofHeld().some(k=>OF_INVEST.includes(k));
const ofMs=x=>x&&x.createdAt&&x.createdAt.toMillis?x.createdAt.toMillis():0;

/* New office pages are open to the router; each page checks for itself whether this person holds the office. */
[...Object.keys(OF_LIST),'manage'].forEach(k=>['of_'+k].forEach(t=>{MEMBER_ONLY_TABS.add(t);OVERVIEW_TABS.add(t);EZ_MEMBER_PAGES.add(t)}));

function ofRedraw(){
 const a=document.activeElement;
 if(a&&/^(TEXTAREA|INPUT|SELECT)$/.test(a.tagName))return; /* never wipe something being typed */
 if(typeof render==='function')render();
}
function ofListen(key,query){
 if(ofCache[key])return ofCache[key].rows;
 const c=ofCache[key]={rows:[],error:false};
 ofUn.push(query.onSnapshot(s=>{c.rows=s.docs.map(d=>({id:d.id,...d.data()}));c.error=false;ofRedraw()},e=>{c.error=true;console.warn('offices',key,e&&e.code||e);ofRedraw()}));
 return c.rows;
}
function ofWatch(){
 const id=U&&me?U.uid+':'+me.role:'';
 if(id===ofUser)return;
 ofUn.forEach(u=>{try{u()}catch(e){}});ofUn=[];ofCache={};ofData={};ofDraft={};ofUser=id;
 if(!id)return;
 ofUn.push(db.collection('offices').onSnapshot(s=>{ofData={};s.docs.forEach(d=>ofData[d.id]=d.data());ofRedraw()},e=>console.warn('offices',e&&e.code||e)));
}

/* Menu entries */
const ofBaseCompact=compactNavigationGroups;
compactNavigationGroups=function(groups){
 const out=ofBaseCompact(groups),held=ofHeld(),items=held.map(k=>['of_'+k,OF_LIST[k][0],OF_INVEST.includes(k)?'◈':'♙']);
 if(me.role==='admin')items.push(['of_manage','Offices and appointments','✎']);
 return items.length?out.concat([{label:'MY OFFICES',items}]):out;
};

/* ---------- office page ---------- */
const ofCard=(title,body)=>`<div class="card of-card"><h3>${title}</h3>${body}</div>`;
const ofEmpty=t=>`<p class="s">${t}</p>`;
const ofBtn=(label,call,ghost)=>`<button type="button" class="of-btn${ghost?' ghost':''}" onclick="${call}">${label}</button>`;
const ofVal=id=>ofDraft[id]||'';

function ofSummary(){
 const n=Date.now(),next=events.filter(e=>e.start&&e.start.toDate&&e.start.toDate()>n).length;
 const fig=(v,l)=>`<div class="of-fig"><b>${v}</b><span>${l}</span></div>`;
 return `<div class="of-figs">${fig(roster.length,'Members listed')}${fig(resolutions.length,'Resolutions')}${fig(next,'Coming meetings')}${fig(polls.filter(p=>p.status==='open').length,'Open polls')}</div>`;
}
function ofLinks(){
 return `<div class="of-links">${[['resView','Resolutions and actions'],['minutes','Meeting minutes'],['cal','Calendar'],['dcs','Governance documents']].map(x=>ofBtn(x[1],`goTab('${x[0]}')`,true)).join('')}</div>`;
}
function ofApprovalsCard(office){
 const done=ofListen('approvals',db.collection('officeApprovals'));
 const row=(kind,id,title,sub)=>{const a=done.find(x=>x.id===kind+'_'+id);return `<div class="of-row"><div><b>${esc(title)}</b><small>${esc(sub)}</small></div>${a?`<span class="of-tag">Approved · ${esc(ofTitle(a.office))}</span>`:ofBtn('Approve',`ofApprove('${kind}','${esc(id)}','${office}')`)}</div>`};
 return ofCard('Resolutions to approve',resolutions.map(r=>row('resolution',r.id,r.title,r.id+' · '+(r.date||''))).join('')||ofEmpty('No resolutions recorded yet.'))
  +ofCard('Minutes to approve',minutes.map(m=>row('minutes',m.id,m.title,m.meetingDate||'')).join('')||ofEmpty('No minutes uploaded yet.'));
}
async function ofApprove(kind,refId,office){
 if(!confirm('Approve this '+(kind==='minutes'?'set of minutes':'resolution')+'? An approval cannot be undone by you.'))return;
 try{await db.collection('officeApprovals').doc(kind+'_'+refId).set({kind,refId,office,by:U.uid,byName:me.name,createdAt:TS()})}
 catch(e){alert('Not approved. '+(e.code==='permission-denied'?'Check that you still hold this office.':e.message))}
}
const OF_VERDICT={support:'Supports',revise:'Needs revision',decline:'Does not support'};
function ofAdviceRows(pid,advice){
 return advice.filter(a=>a.proposalId===pid).map(a=>`<div class="of-advice"><b>${esc(ofTitle(a.office))}: ${OF_VERDICT[a.verdict]||''}</b><small>${esc(a.byName||'')}${a.note?' · '+esc(a.note):''}</small></div>`).join('');
}
function ofProposalsCard(office){
 const list=ofListen('proposals',db.collection('businessProposals')).slice().sort((a,b)=>ofMs(b)-ofMs(a)),advice=ofListen('advice',db.collection('officeAdvice'));
 return ofCard('Proposals to recommend',list.map(p=>{
  const n='n_'+office+p.id,v='v_'+office+p.id;
  return `<details class="of-prop"><summary><b>${esc(p.title)}</b><small>${esc(p.name||'')}</small></summary><p>${esc(p.summary||'')}</p>${p.problem?`<p class="s">${esc(p.problem)}</p>`:''}${ofAdviceRows(p.id,advice)}${p.uid===U.uid?ofEmpty('This is your own proposal, so you cannot recommend it.'):
   `<select id="${v}" aria-label="Recommendation" onchange="ofDraft['${v}']=this.value">${Object.entries(OF_VERDICT).map(([k,l])=>`<option value="${k}" ${ofVal(v)===k?'selected':''}>${l}</option>`).join('')}</select><textarea id="${n}" maxlength="600" placeholder="Reason" aria-label="Reason" oninput="ofDraft['${n}']=this.value">${esc(ofVal(n))}</textarea>${ofBtn('Save recommendation',`ofRecommend('${office}','${esc(p.id)}')`)}`}</details>`;
 }).join('')||ofEmpty('No proposals have been submitted.'));
}
async function ofRecommend(office,pid){
 const note=$('n_'+office+pid).value.trim(),verdict=$('v_'+office+pid).value;
 if(!note){alert('Write the reason for your recommendation.');return}
 try{await db.collection('officeAdvice').doc(pid+'_'+office).set({proposalId:pid,office,verdict,note:note.slice(0,600),by:U.uid,byName:me.name,createdAt:TS()});delete ofDraft['n_'+office+pid];alert('Recommendation saved.')}
 catch(e){alert('Not saved. '+e.message)}
}
function ofMyRequests(type){
 const rows=ofListen('mine_'+type,db.collection('officeRequests').where('by','==',U.uid)).filter(r=>r.type===type).sort((a,b)=>ofMs(b)-ofMs(a));
 return ofCard('Sent to the Administrator',rows.map(r=>`<div class="of-row"><div><b>${esc(r.name)}</b><small>${r.type==='appoint'?esc(ofTitle(r.office)):'Membership activation'}</small></div><span class="of-tag ${r.status}">${esc(r.status)}</span></div>`).join('')||ofEmpty('Nothing sent yet.'));
}
function ofHrCard(){
 const office=ofVal('hr_office'),who=ofVal('hr_who');
 return ofCard('Propose an appointment',`<select id="hr_office" aria-label="Office" onchange="ofDraft.hr_office=this.value"><option value="">Choose an office</option>${Object.entries(OF_LIST).map(([k,v])=>`<option value="${k}" ${office===k?'selected':''}>${v[0]}</option>`).join('')}</select><select id="hr_who" aria-label="Member" onchange="ofDraft.hr_who=this.value"><option value="">Choose a member</option>${roster.slice().sort((a,b)=>String(a.name).localeCompare(String(b.name))).map(r=>`<option value="${esc(r.id)}" ${who===r.id?'selected':''}>${esc(r.name)}</option>`).join('')}</select><textarea id="hr_note" maxlength="300" placeholder="Reason (optional)" oninput="ofDraft.hr_note=this.value">${esc(ofVal('hr_note'))}</textarea>${ofBtn('Send to Administrator','ofPropose()')}`)+ofMyRequests('appoint');
}
async function ofRequest(data){
 await db.collection('officeRequests').add({...data,by:U.uid,byName:me.name,status:'pending',createdAt:TS()});
}
async function ofPropose(){
 const office=$('hr_office').value,uid=$('hr_who').value,r=roster.find(x=>x.id===uid);
 if(!office||!r){alert('Choose an office and a member.');return}
 try{await ofRequest({type:'appoint',office,uid,name:r.name,note:$('hr_note').value.trim().slice(0,300)});ofDraft={};alert('Sent to the Administrator.');render()}
 catch(e){alert('Not sent. '+e.message)}
}
function ofRelationshipCard(){
 const pend=ofListen('pending',db.collection('members').where('status','==','pending'));
 const sent=ofListen('mine_activate',db.collection('officeRequests').where('by','==',U.uid));
 return ofCard('People waiting to join',pend.map(m=>`<div class="of-row"><div><b>${esc(m.name)}</b><small>${esc(m.email||'')}</small></div>${sent.some(r=>r.type==='activate'&&r.uid===m.id&&r.status==='pending')?'<span class="of-tag">Recommended</span>':ofBtn('Recommend',`ofActivate('${esc(m.id)}')`)}</div>`).join('')||ofEmpty('Nobody is waiting.'))+ofMyRequests('activate');
}
async function ofActivate(uid){
 const m=(ofCache.pending&&ofCache.pending.rows||[]).find(x=>x.id===uid);if(!m)return;
 try{await ofRequest({type:'activate',office:'',uid,name:m.name,note:''});render()}catch(e){alert('Not sent. '+e.message)}
}
function officeDeskPage(key){
 if(key==='manage')return ofManagePage();
 const o=OF_LIST[key];
 if(!o||!ofHeld().includes(key))return `<div class="workspace-page">${workspacePageIntro('OFFICES','Office','This page opens for the person appointed to the office.')}</div>`;
 const unread=(ofUnreadDesk[key]||0);
 let body=ofSummary()+ofBtn('Member messages'+(unread?` <em>${unread}</em>`:''),`ofMessages('${key}')`)+ofLinks();
 if(key==='chair')body+=ofApprovalsCard(key);
 if(key==='invcom')body+=ofCard('Offices in InvestaRoom',OF_INVEST.slice(1).map(k=>`<div class="of-row"><div><b>${OF_LIST[k][0]}</b><small>${esc(ofNames(k))}</small></div></div>`).join('')+'<div class="of-row"><div><b>Led by</b><small>Held by the Chief Investment Officer</small></div></div>');
 if(OF_INVEST.includes(key))body+=ofProposalsCard(key);
 if(key==='calls')body+=ofBtn('Open my call sheets','ccOpen()');
 if(key==='hr'&&(ofListen('cchead',db.collection('callCentre'))[0]||{}).headUid===U.uid)body+=ofBtn('Interview applicants','apOpen()');
 if(key==='hr')body+=ofRelationshipCard();
 return `<div class="workspace-page of-page">${workspacePageIntro(OF_INVEST.includes(key)&&key!=='invcom'?'INVESTAROOM':'OFFICE',o[0],o[1]+'.')}${body}</div>`;
}

/* ---------- Administrator ---------- */
// Offices that go with a main role: one holder each, set here by the Administrator only.
const OF_ROLES={secretary:'The Registry (Secretary)',cfo:'The Treasury (CFO)',auditor:'The Watchtower (Auditor)',cio:'InvestaRoom lead (CIO)'};
function ofMainCards(active){
 return Object.entries(OF_ROLES).map(([k,t])=>{const who=active.filter(m=>m.role===k);
  return ofCard(t,(who.map(m=>`<div class="of-row"><div><b>${esc(m.name)}</b></div>${ofBtn('Remove',`ofRole('${esc(m.id)}','member')`,true)}</div>`).join('')||ofEmpty('Not yet appointed.'))+`<div class="of-add"><select id="role_${k}" aria-label="Member to appoint"><option value="">Choose a member</option>${active.filter(m=>m.role!==k&&m.role!=='admin').map(m=>`<option value="${esc(m.id)}">${esc(m.name)}</option>`).join('')}</select>${ofBtn('Appoint',`ofRole(document.getElementById('role_${k}').value,'${k}')`)}</div>`)}).join('')
  +ofCard('Control Centre (Administrator)',ofEmpty('Held by the verified administrator account. It cannot be reassigned here.'));
}
async function ofRole(uid,role){
 const m=members[uid];if(me.role!=='admin'||!m||m.role==='admin')return;
 const others=role==='member'?[]:Object.values(members).filter(x=>x.role===role&&x.id!==uid);
 const note=(OF_ROLES[m.role]?' They will leave '+OF_ROLES[m.role]+'.':'')+(others.length?' '+others.map(x=>x.name).join(', ')+' will become an ordinary member.':'');
 if(!confirm((role==='member'?'Remove '+m.name+' from office?':'Appoint '+m.name+' to '+OF_ROLES[role]+'?'+note)))return;
 try{const b=db.batch();others.forEach(x=>b.update(db.collection('members').doc(x.id),{role:'member'}));b.update(db.collection('members').doc(uid),{role});await b.commit();return true}
 catch(e){alert('Not saved. '+e.message)}
}
function ofHeadCard(){
 const head=ofListen('cchead',db.collection('callCentre'))[0]||{};
 return ofCard('Human Resource Manager (Head of The Welcome House)',`<select id="of_head" aria-label="Head"><option value="">Choose from The Welcome House</option>${ofHolders('hr').map((u,i)=>`<option value="${esc(u)}" ${head.headUid===u?'selected':''}>${esc((ofData.hr.names||[])[i]||'Member')}</option>`).join('')}</select>${ofBtn('Save head','ofSetHead()')}`);
}
async function ofSetHead(){
 const s=$('of_head');if(!s.value)return;
 try{await db.collection('callCentre').doc('config').set({headUid:s.value,headName:s.options[s.selectedIndex].text});alert('Saved.')}catch(e){alert('Not saved. '+e.message)}
}
function ofManagePage(){
 if(me.role!=='admin')return `<div class="workspace-page">${workspacePageIntro('ACCESS CONTROL','Page unavailable','Only the Administrator appoints officers.')}</div>`;
 const reqs=ofListen('requests',db.collection('officeRequests')).filter(r=>r.status==='pending');
 const active=Object.values(members).filter(m=>m.status==='active').sort((a,b)=>String(a.name).localeCompare(String(b.name)));
 const card=k=>`<div class="card of-card${OF_INVEST.includes(k)&&k!=='invcom'?' of-sub':''}"><h3>${OF_LIST[k][0]}</h3>${ofHolders(k).map((u,i)=>`<div class="of-row"><div><b>${esc((ofData[k].names||[])[i]||'Member')}</b></div>${ofBtn('Remove',`ofRemove('${k}','${esc(u)}')`,true)}</div>`).join('')||ofEmpty('Not yet appointed.')}<div class="of-add"><select id="add_${k}" aria-label="Member to appoint"><option value="">Choose a member</option>${active.filter(m=>!ofHolders(k).includes(m.id)).map(m=>`<option value="${esc(m.id)}">${esc(m.name)}</option>`).join('')}</select>${ofBtn('Appoint',`ofAdd('${k}',document.getElementById('add_${k}').value)`)}</div></div>`;
 const req=reqs.map(r=>`<div class="of-row"><div><b>${esc(r.name)}</b><small>${r.type==='appoint'?'Appoint as '+esc(ofTitle(r.office)):'Activate membership'} · from ${esc(r.byName)}${r.note?' · '+esc(r.note):''}</small></div><span class="of-acts">${ofBtn(r.type==='appoint'?'Confirm':'Review',`ofDecide('${r.id}',true)`)}${ofBtn(r.type==='appoint'?'Decline':'Close',`ofDecide('${r.id}',false)`,true)}</span></div>`).join('');
 return `<div class="workspace-page of-page">${workspacePageIntro('ADMINISTRATOR','Offices and appointments','Appoint the people who hold each office. Their existing role stays the same.')}${ofCard('Waiting for your confirmation',req||ofEmpty('Nothing is waiting.'))}${typeof apAdminCard==='function'?apAdminCard():''}${ofMainCards(active)}${Object.keys(OF_LIST).map(card).join('')}${ofHeadCard()}</div>`;
}
async function ofSave(k,holders,names){await db.collection('offices').doc(k).set({holders,names,updatedAt:TS()})}
async function ofAdd(k,uid){
 const m=members[uid];if(!m){alert('Choose a member.');return false}
 const h=ofHolders(k).slice(),n=((ofData[k]&&ofData[k].names)||[]).slice();
 if(h.includes(uid))return true;
 try{h.push(uid);n.push(m.name);await ofSave(k,h,n);return true}catch(e){alert('Not saved. '+e.message);return false}
}
async function ofRemove(k,uid){
 const i=ofHolders(k).indexOf(uid);if(i<0||!confirm('Remove this person from '+OF_LIST[k][0]+'?'))return;
 const h=ofHolders(k).slice(),n=(ofData[k].names||[]).slice();h.splice(i,1);n.splice(i,1);
 try{await ofSave(k,h,n)}catch(e){alert('Not saved. '+e.message)}
}
async function ofDecide(id,yes){
 const r=(ofCache.requests&&ofCache.requests.rows||[]).find(x=>x.id===id);if(!r)return;
 /* Membership is activated on the usual Member management screen, so the membership number is allocated as always. */
 if(r.type==='activate'&&yes){memberQuery=r.name;memberStatus='pending';goTab('mem');return}
 if(r.type==='appoint'&&yes&&!await ofAdd(r.office,r.uid))return;
 try{await db.collection('officeRequests').doc(id).update({status:yes||r.type==='activate'&&members[r.uid]&&members[r.uid].status==='active'?'confirmed':'declined',decidedAt:TS()})}catch(e){alert(e.message)}
}

/* ---------- member messages for the new offices ---------- */
let ofUnreadDesk={};
Object.assign(OC_OFFICES,OF_LIST);
function ofMessages(k){ocSetDesk(k);goTab('officeInbox')}

/* The committee's advice, shown to the CIO and Administrator beside the proposals. */
function ofAdviceFooter(){
 if(!['inv','cioInv'].includes(tab)||!['cio','admin'].includes(me.role))return '';
 const advice=ofListen('advice',db.collection('officeAdvice'));
 if(!advice.length)return '';
 const list=ofListen('proposals',db.collection('businessProposals'));
 return ofCard('InvestaRoom recommendations',list.filter(p=>advice.some(a=>a.proposalId===p.id)).map(p=>`<div class="of-prop"><b>${esc(p.title)}</b>${ofAdviceRows(p.id,advice)}</div>`).join(''));
}
(function(){const r=render;render=function(){ofWatch();const x=r.apply(this,arguments);try{const c=document.querySelector('.portal-content'),f=c&&ofAdviceFooter();if(f)c.insertAdjacentHTML('beforeend',f)}catch(e){console.warn('offices',e)}return x}})();
