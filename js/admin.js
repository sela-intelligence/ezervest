/* ADMINISTRATOR screens: admin dashboard overview, member management, membership numbers, monitoring, document tracking, certificates. */

function adminWorkspaceOverview(){const active=Object.values(members).filter(m=>m.status==='active').length,pending=Object.values(members).filter(m=>m.status==='pending').length;return `<div class="workspace-page">${workspacePageIntro('ADMINISTRATIVE CONTROL','Workspace overview','Manage authorised functions.')}<div class="workspace-kpi-grid"><div class="workspace-kpi"><span>REGISTERED MEMBERS</span><b>${Object.keys(members).length}</b></div><div class="workspace-kpi"><span>ACTIVE MEMBERS</span><b>${active}</b></div><div class="workspace-kpi"><span>PENDING MEMBERS</span><b>${pending}</b></div><div class="workspace-kpi"><span>INVESTMENT RECORDS</span><b>${investments.length}</b></div></div><button type="button" class="np-home-card" onclick="goTab('nowpay')"><span>NowPay</span></button><section class="workspace-section"><h3>Management destinations</h3><p>Select a work area.</p><div class="workspace-shortcuts">${workspaceShortcut('mem','♙','Member management','Members, status and roles')}${workspaceShortcut('cioInv','◈','Investment register','Manage investment records')}${workspaceShortcut('cioReport','▥','Investment reporting','Pipeline and analysis')}${workspaceShortcut('minutes','PDF','Meeting minutes','Upload and view minutes')}${workspaceShortcut('msg','✉','Communications','Member notices')}${workspaceShortcut('aud','?','Audit oversight','Audit questions')}${workspaceShortcut('dcs','▣','Governance documents','Official documents')}${workspaceShortcut('off','✓','Certificates & administration','Certificates and administration')}</div></section></div>`;}

function certificatesPage(){const canIssue=isCertificateAdmin(),act=Object.values(members).filter(m=>m.status==='active').sort(byName);return `<div class="workspace-page">${workspacePageIntro('OFFICIAL RECORDS','Certificates','Only the verified Ezervest administrative account can issue or revoke certificates.')} ${canIssue?`<section class="workspace-section"><h3>Issue a certificate</h3><label>Member<select id="cu">${act.map(m=>`<option value="${m.id}">${esc(m.name)}</option>`).join('')}</select></label><label>Certificate type<select id="ck"><option value="membership">Membership</option><option value="shares">Shareholding</option></select></label><button class="p" style="margin-top:10px" onclick="issueCert()">Issue certificate</button></section>`:''}<section class="workspace-section"><h3>Certificate register (${certs.length})</h3>${certs.map(c=>`<div class="row"><div><b>${esc(c.name||'Member')}</b><div class="s">${esc(c.id)} · ${esc(c.kind||'Certificate')}${c.status==='valid'&&!c.auditorName?' · no Auditor signature: issue again, then revoke this one':''}</div></div><span class="bd ${c.status==='valid'?'approved':'rejected'}">${esc(c.status||'unknown')}</span>${isCertificateAdmin()&&c.status==='valid'?`<button onclick="revoke('${c.id}')">Revoke</button>`:''}</div>`).join('')||'<div class="workspace-empty">No certificates have been issued.</div>'}</section></div>`;}
function membershipNumbersPage(){
 if(me.role!=='admin')return `<div class="workspace-page">${workspacePageIntro('ACCESS CONTROL','Page unavailable','Only the verified administrative email can manage membership numbers.')}</div>`;
 const list=Object.values(members).filter(m=>m.status==='active').sort((a,b)=>String(a.membershipNumber||'').localeCompare(String(b.membershipNumber||''))||(a.name||'').localeCompare(b.name||''));
 const assigned=list.filter(m=>m.membershipNumber||m.memberNumber||m.memberNo).length;
 return `<div class="workspace-page">${workspacePageIntro('ADMINISTRATIVE REGISTER','Membership numbers','View, allocate and correct the official EZV membership numbers assigned to approved members.')}<div class="workspace-kpi-grid"><div class="workspace-kpi"><span>ACTIVE MEMBERS</span><b>${list.length}</b></div><div class="workspace-kpi"><span>NUMBERS ASSIGNED</span><b>${assigned}</b></div><div class="workspace-kpi"><span>AWAITING NUMBER</span><b>${list.length-assigned}</b></div><div class="workspace-kpi"><span>NEXT NUMBER</span><b>${'EZV-'+String(maxKnownMembershipNumber()+1).padStart(3,'0')}</b></div></div><section class="workspace-section"><div class="admin-head"><div><h3>Approved member number register</h3><p class="sub">Only active members appear here. Editing a number updates the member’s portal record.</p></div><button class="p" onclick="allocateMissingMembershipNumbers()">Allocate missing numbers</button></div><div class="scroll"><table><thead><tr><th>Member</th><th>Email</th><th>Membership number</th><th>Action</th></tr></thead><tbody>${list.map(m=>`<tr><td><b>${esc(m.name||'Unnamed member')}</b></td><td>${esc(m.email||'—')}</td><td><input id="mn-${m.id}" value="${esc(m.membershipNumber||m.memberNumber||m.memberNo||'')}" placeholder="EZV-007" aria-label="Membership number for ${esc(m.name||'member')}" style="min-width:120px;max-width:150px"></td><td><button class="p" onclick="saveMembershipNumber('${m.id}')">Save</button></td></tr>`).join('')||'<tr><td colspan="4">No approved members yet.</td></tr>'}</tbody></table></div><p class="s">Number format: EZV- followed by at least three digits, for example EZV-007. Duplicate numbers are rejected.</p><div id="mnmsg" class="msg"></div></section></div>`;
}
function membershipNumberValue(m){return m.membershipNumber||m.memberNumber||m.memberNo||'';}
function maxKnownMembershipNumber(){return Object.values(members).reduce((n,m)=>{const hit=String(membershipNumberValue(m)).match(/^EZV-(\d+)$/i);return Math.max(n,hit?Number(hit[1]):0)},0);}
async function allocateMissingMembershipNumbers(){
 if(me.role!=='admin'||(U.email||'').toLowerCase()!==ADMIN||!U.emailVerified){alert('Only the verified administrative email can allocate membership numbers.');return;}
 const targets=Object.values(members).filter(m=>m.status==='active'&&!membershipNumberValue(m)).sort((a,b)=>(a.name||'').localeCompare(b.name||''));
 if(!targets.length){alert('All active members already have membership numbers.');return;}
 try{for(const m of targets)await assignMembershipNumber(m.id);await refresh();render();alert('Membership numbers allocated successfully.');}catch(e){alert('Allocation stopped: '+(e.message||e));}
}
async function assignMembershipNumber(memberId){
 const memberRef=db.collection('members').doc(memberId),counterRef=db.collection('settings').doc('membershipSequence'),seed=maxKnownMembershipNumber();
 await db.runTransaction(async tx=>{
  const counterSnap=await tx.get(counterRef),memberSnap=await tx.get(memberRef);
  if(!memberSnap.exists)throw new Error('Member record no longer exists.');
  const current=memberSnap.data();if(current.status!=='active')throw new Error('Only approved active members can receive a membership number.');
  if(membershipNumberValue(current))return;
  const next=Math.max(0,Number(counterSnap.exists?counterSnap.data().lastMembershipNumber:0)||0,seed)+1;
  tx.set(counterRef,{lastMembershipNumber:next,updatedBy:U.uid,updatedAt:TS()},{merge:true});
  tx.update(memberRef,{membershipNumber:'EZV-'+String(next).padStart(3,'0'),membershipNumberAssignedAt:TS(),membershipNumberAssignedBy:U.uid});
 });
}
async function saveMembershipNumber(id){
 if(me.role!=='admin'||(U.email||'').toLowerCase()!==ADMIN||!U.emailVerified){alert('Only the verified administrative email can edit membership numbers.');return;}
 const input=$('mn-'+id),value=(input.value||'').trim().toUpperCase(),match=value.match(/^EZV-(\d{3,})$/);
 if(!match){alert('Enter a valid number such as EZV-007.');return;}
 const n=Number(match[1]);
 try{
  if(Object.values(members).some(m=>m.id!==id&&String(membershipNumberValue(m)).toUpperCase()===value))throw new Error('That membership number is already assigned to another member.');
  const duplicate=await db.collection('members').where('membershipNumber','==',value).get();
  if(duplicate.docs.some(d=>d.id!==id))throw new Error('That membership number is already assigned to another member.');
  const memberRef=db.collection('members').doc(id),counterRef=db.collection('settings').doc('membershipSequence');
  await db.runTransaction(async tx=>{const c=await tx.get(counterRef),m=await tx.get(memberRef);if(!m.exists||m.data().status!=='active')throw new Error('Only an approved active member can have a membership number.');tx.set(counterRef,{lastMembershipNumber:Math.max(Number(c.exists?c.data().lastMembershipNumber:0)||0,n),updatedBy:U.uid,updatedAt:TS()},{merge:true});tx.update(memberRef,{membershipNumber:value,membershipNumberUpdatedAt:TS(),membershipNumberUpdatedBy:U.uid});});
  await refresh();render();alert('Membership number saved.');
 }catch(e){alert(e.message||'Could not save the membership number.');}
}

function memberMonitoringPage(){const now=new Date(),active=Object.values(members).filter(m=>m.status==='active'),key=ym(now),approved=allA.filter(e=>e.status==='approved'&&e.type==='saving'&&e.date&&e.date.startsWith(key)),without=active.filter(m=>!approved.some(e=>e.uid===m.id)),older=active.filter(m=>m.joinedAt&&m.joinedAt.toDate&&now-m.joinedAt.toDate()>5.4e9&&!allA.some(e=>e.uid===m.id&&e.type==='saving'&&e.date&&[1,2].some(k=>e.date.startsWith(ym(new Date(now.getFullYear(),now.getMonth()-k,1))))));return `<div class="workspace-page">${workspacePageIntro('MEMBERSHIP OVERSIGHT','Member monitoring','Review contribution activity and identify members who may need follow-up. This is a monitoring aid, not an automatic disciplinary decision.')}<div class="workspace-kpi-grid"><div class="workspace-kpi"><span>ACTIVE MEMBERS</span><b>${active.length}</b></div><div class="workspace-kpi"><span>NO APPROVED SAVING THIS MONTH</span><b>${without.length}</b></div><div class="workspace-kpi"><span>POSSIBLE FOLLOW-UP</span><b>${older.length}</b></div><div class="workspace-kpi"><span>MONTH</span><b>${now.toLocaleDateString('en-GB',{month:'short',year:'numeric'})}</b></div></div><section class="workspace-section"><h3>No approved saving recorded this month</h3>${without.map(m=>`<div class="row"><div><b>${esc(m.name)}</b><div class="s">${esc(m.email||'')}</div></div><button onclick="goTab('mem')">View member</button></div>`).join('')||'<div class="workspace-empty">All active members have an approved saving entry this month.</div>'}</section><section class="workspace-section"><h3>Potential follow-up list</h3><p>Check for explanations and supporting context before opening any formal review.</p>${older.map(m=>`<div class="row"><b>${esc(m.name)}</b><button onclick="openRev('${m.id}')">Open formal review</button></div>`).join('')||'<div class="workspace-empty">No members currently meet this monitoring condition.</div>'}</section></div>`;}
function documentTrackingPage(){const act=Object.values(members).filter(m=>m.status==='active');return `<div class="workspace-page">${workspacePageIntro('GOVERNANCE ASSURANCE','Document acknowledgements','Track member acknowledgements against the current approved document version.')}<section class="workspace-section"><h3>Document confirmation status · Version ${DV}</h3>${DOCS.map(d=>{const done=new Set(acks.filter(a=>a.key===d[0]&&a.version===DV).map(a=>a.uid)),pending=act.filter(m=>!done.has(m.id));return `<article class="card"><div class="row"><b>${esc(d[1])}</b><span class="bd ${pending.length?'':'approved'}">${act.length-pending.length}/${act.length} confirmed</span></div><p class="s">${pending.length?'Awaiting acknowledgement: '+pending.map(m=>esc(m.name)).join(', '):'All active members have acknowledged this document version.'}</p></article>`}).join('')}</section></div>`;}
function mem(){if(membersLoadError)setTimeout(()=>{try{runMemDiag()}catch(e){}},50);const all=Object.values(members),count=k=>all.filter(m=>m.status===k).length;return `<div class="admin-hero"><span class="eyebrow">INSTITUTIONAL CONTROL CENTRE</span><h2>Membership</h2><p>Manage member records and services.</p></div><div class="stats admin-stats"><div class="st"><b>${all.length}</b><span>Total registered members</span></div><div class="st"><b>${count('active')}</b><span>Active members</span></div><div class="st"><b>${count('pending')}</b><span>Awaiting activation</span></div><div class="st"><b>${count('suspended')}</b><span>Suspended memberships</span></div></div>${membersLoadError?`<div class="card" role="alert" style="border-left:4px solid #b00020"><b>The member list could not be loaded (${esc(membersLoadError)}).</b><p class="s">Sign out and sign in again with the verified administrator email. If this stays, check that the Firebase account email is verified and that the latest firestore.rules are published.</p><p class="s" id="memDiag">Checking sign-in…</p><button type="button" onclick="sendAdminVerify()">Send verification email</button> <button type="button" onclick="runMemDiag()">Re-check</button></div>`:''}<div class="card"><div class="admin-head"><div><h2>Member register</h2><p class="sub">Search members and filter by status.</p></div><div class="fin-actions"><button class="p" onclick="roeAll()">View signed ROEs</button><button onclick="roeAll(1)">Download all ROEs</button><button onclick="expM()">Export member register</button></div></div><div class="admin-filters"><label>Search members<input id="memberSearch" type="search" placeholder="Type a name, email or member number" value="${esc(memberQuery)}" oninput="memberQuery=this.value;memRefresh()"></label><label>Membership status<select id="memberStatus" onchange="memberStatus=this.value;memRefresh()"><option value="all" ${memberStatus==='all'?'selected':''}>All statuses</option>${['pending','active','suspended'].map(x=>`<option value="${x}" ${memberStatus===x?'selected':''}>${x[0].toUpperCase()+x.slice(1)}</option>`).join('')}</select></label></div><div id="memberList">${memList()}</div></div>`}
/* Search: every typed word must appear somewhere in the member's name, greeting name, email or membership number (any order, any case). */
const memHay=m=>((m.name||'')+' '+(m.greetName||'')+' '+(m.email||'')+' '+(m.membershipNumber||m.memberNumber||m.memberNo||'')).toLowerCase();
function memRefresh(){const box=document.getElementById('memberList');if(box)box.innerHTML=memList()}
function memList(){const terms=memberQuery.trim().toLowerCase().split(/\s+/).filter(Boolean),hay=memHay,list=Object.values(members).filter(m=>(memberStatus==='all'||m.status===memberStatus)&&(!terms.length||terms.every(t=>hay(m).includes(t)))).sort((a,b)=>(a.name||'').localeCompare(b.name||''));return list.map(m=>`<article class="member-admin-card"><div class="member-admin-title"><div><b>${esc(m.name||'Unnamed member')}</b><div class="s">${esc(m.email||'No email recorded')} · ${esc(m.id)}</div></div><span class="bd ${m.status==='active'?'approved':m.status==='suspended'?'rejected':''}">${esc(m.status||'unknown')}</span></div><div class="admin-edit-grid"><label>Membership status<select id="s${m.id}">${['pending','active','suspended'].map(x=>`<option value="${x}" ${m.status===x?'selected':''}>${x[0].toUpperCase()+x.slice(1)}</option>`).join('')}</select></label><label>Role (change in Offices and appointments)<select id="r${m.id}" disabled>${['member','cfo','secretary','auditor','cio','committee'].map(x=>`<option value="${x}" ${m.role===x?'selected':''}>${x.toUpperCase()}</option>`).join('')}${!['member','cfo','secretary','auditor','cio','committee'].includes(m.role)?`<option selected value="${esc(m.role)}">${esc(m.role)}</option>`:''}</select></label><label>Greeting name (English name)<input id="g${m.id}" maxlength="60" placeholder="e.g. Judith Praise" value="${esc(m.greetName||'')}" autocomplete="off"></label><label>Membership commencement<input id="j${m.id}" type="date" value="${m.joinedAt&&m.joinedAt.toDate?ymd(m.joinedAt.toDate()):''}"></label></div><div class="admin-member-actions"><button class="p" onclick="sv('${m.id}')">Save changes</button><button onclick="roeView('${m.id}')">View signed ROE</button><button onclick="roeView('${m.id}',1)">Download ROE</button><button onclick="kinView('${m.id}')">Next-of-kin record</button>${typeof aeButton==='function'?aeButton(m.id):''}${me&&me.role==='admin'?`<button onclick="adminMoveRecords('${m.id}')">Move records here…</button>`:''}${memberDeletable(m)?`<button class="danger" onclick="adminDeleteMember('${m.id}')">Delete member…</button>`:''}</div></article>`).join('')||'<p class="s">No members match these filters.</p>'}
function normaliseOfficialName(v){return String(v||'').trim().replace(/\s+/g,' ').toLocaleUpperCase('en');}
async function getSignedOfficialRoe(member,title){
 if(!member||member.status!=='active')throw new Error(title+' must have an active member record.');
 const snap=await db.collection('submissions').doc(member.id).get();
 if(!snap.exists)throw new Error('No signed Rules of Engagement document was found for '+title+' ('+member.name+').');
 const d=snap.data();
 if(d.ownerUid!==member.id||normaliseOfficialName(d.name)!==normaliseOfficialName(member.name))throw new Error('The Rules of Engagement identity does not match the '+title+' member record.');
 if(d.documentVersion!=='Ezervest Rules of Engagement Version 1.0')throw new Error('The '+title+' Rules of Engagement document is not the approved version.');
 if(!sigOk(d.signatureData))throw new Error('The '+title+' Rules of Engagement document has no usable original signature image.');
 return {signatureData:d.signatureData,signatoryName:title==='CHAIRPERSON'?'MUGANYIZI HOSEA':member.name,signatoryTitle:title,sourceDocumentVersion:d.documentVersion,extractedAt:TS()};
}
/* Signatures each certificate carries, in the order printed. The Auditor is always in the middle. */
const CERT_SIGNERS={membership:['chairperson','auditor','secretary'],shares:['cfo','auditor','chairperson']};
const SIGNER_TITLE={chairperson:'CHAIRPERSON',secretary:'SECRETARY',auditor:'AUDITOR',cfo:'CHIEF FINANCIAL OFFICER'};
function certOfficial(slot){
 const list=Object.values(members).filter(x=>x.status==='active'&&(slot==='chairperson'?normaliseOfficialName(x.name)==='MUGANYIZI HOSEA':x.role===slot));
 if(list.length!==1)throw new Error(slot==='chairperson'?'Could not uniquely identify the active Chairperson, MUGANYIZI HOSEA, in the member register.':'Could not identify exactly one active member with the '+slot.toUpperCase()+' role. Assign the role in Member management first.');
 return list[0];
}
async function issueCert(){
 try{
  if(!isCertificateAdmin())throw new Error('Only the verified administrative email account can issue certificates.');
  const u=$('cu').value,m=members[u],kind=$('ck').value;if(!m)throw new Error('Choose a member.');
  const extra={};let shares=0,since='';
  if(kind==='membership'){
   if(m.status!=='active')throw new Error('A membership certificate can only be issued to an active member.');
   const no=membershipNumberValue(m);if(!/^EZV-\d{3,}$/i.test(String(no)))throw new Error('This member does not yet have an official membership number. Allocate the membership number before issuing the certificate.');
   extra.membershipNumber=no;since=m.joinedAt&&m.joinedAt.toDate?m.joinedAt.toDate().toLocaleDateString('en-GB',{timeZone:'Africa/Kampala'}):'';
  }else{
   shares=allA.filter(e=>e.uid===u&&e.type==='share').reduce((a,e)=>a+(e.shares||0),0)+transfers.filter(t=>t.status==='completed').reduce((a,t)=>a+(t.buyerUid===u?t.shares:0)-(t.sellerUid===u?t.shares:0),0);
   if(shares<1)throw new Error('This member has no approved shares.');
   since=m.joinedAt&&m.joinedAt.toDate?ymd(m.joinedAt.toDate()):'';
  }
  const signed=await Promise.all(CERT_SIGNERS[kind].map(async slot=>{const who=certOfficial(slot);return{slot,who,data:await getSignedOfficialRoe(who,SIGNER_TITLE[slot])}}));
  signed.forEach(x=>{extra[{chairperson:'chairName',secretary:'secretaryName',auditor:'auditorName',cfo:'cfoName'}[x.slot]]=x.data.signatoryName});
  const a=new Uint8Array(6);crypto.getRandomValues(a);const id=[...a].map(x=>x.toString(16).padStart(2,'0')).join('').toUpperCase();
  const batch=db.batch(),root=db.collection('certificateSignatures').doc(id).collection('signatures');
  batch.set(db.collection('certs').doc(id),{uid:u,name:m.name,kind,shares,since,...extra,status:'valid',issuedBy:U.uid,issuedAt:TS()});
  signed.forEach(x=>batch.set(root.doc(x.slot),x.data));
  await batch.commit();
  await refresh();render();alert((kind==='shares'?'Shareholding':'Membership')+' certificate issued with the signatures of the '+CERT_SIGNERS[kind].map(x=>SIGNER_TITLE[x].toLowerCase()).join(', ')+'.');
 }catch(e){alert(e.message||e)}
}
async function revoke(id){
 if(!isCertificateAdmin())return alert('Only the verified administrative email account can revoke certificates.');
 if(confirm('Revoke this certificate?'))try{await db.collection('certs').doc(id).update({status:'revoked',revokedAt:TS(),revokedBy:U.uid,revocationReason:'Revoked by Ezervest administration.'});await refresh();render()}catch(e){alert(e.message)}
}

async function runMemDiag(){const el=document.getElementById('memDiag');if(!el||!U)return;try{await U.reload();const t=await U.getIdTokenResult(true);el.textContent='Signed in as: '+(U.email||'?')+' | Verified in account: '+(U.emailVerified?'YES':'NO')+' | Verified in sign-in token: '+(t.claims.email_verified===true?'YES':'NO')+' | Token email: '+(t.claims.email||'none')+(U.emailVerified&&t.claims.email_verified===true&&(t.claims.email||'').toLowerCase()===ADMIN?' | Sign-in looks correct; the published firestore.rules differ from this project.':'');}catch(e){el.textContent='Could not check: '+(e&&e.code||e);}}
async function sendAdminVerify(){const el=document.getElementById('memDiag');try{await U.sendEmailVerification();if(el)el.textContent='Verification email sent to '+U.email+'. Open the link in it, then sign out, sign in again and tap Re-check.';}catch(e){if(el)el.textContent='Could not send: '+(e&&e.code||e);}}


/* ===== Administrator: delete a member and ALL their records =====
   Plan first (read everything that belongs to the member, abort on any read error), then confirm, then write a
   memberDeletions/{uid} log, delete the records in batches and delete members/{uid} LAST. If it is interrupted the member
   still exists and the action can simply be repeated. financialAudit (the CFO's append-only audit trail) is never deleted. */
const MEMBER_BY_UID=[['entries','uid','Financial records & attendance/reading entries'],['nowPayJourneys','uid','NowPay payment journeys'],['nowPayTxnIds','uid','NowPay transaction IDs'],['notices','uid','Notices'],['apologies','uid','Apologies'],['acks','uid','Acknowledgements / ROE records'],['reviews','uid','Reviews'],['certs','uid','Certificates'],['suggestions','uid','Suggestions'],['responses','uid','Survey responses'],['checkins','uid','Check-ins'],['ballots','uid','Meeting ballots'],['pollBallots','uid','Poll ballots'],['votes','uid','Votes'],['businessProposals','uid','Business proposals'],['posts','uid','Community posts'],['circleMembers','uid','Circle memberships'],['circlePosts','uid','Circle posts'],['reactions','uid','Reactions'],['pushTokens','uid','Notification tokens'],['accountEditLog','uid','Account edit history'],['auditQuestions','askedBy','Financial questions asked']];
const MEMBER_BY_EITHER=[['messages','from','to','Private messages'],['intros','from','to','Introductions'],['transfers','sellerUid','buyerUid','Share transfers']];
const MEMBER_BY_ID=[['submissions','Signed Rules of Engagement form'],['nextOfKin','Next-of-kin record'],['profiles','Directory profile'],['professionalDevelopment','Professional development'],['shareConversionBalances','Share-conversion balance'],['roster','Roster entry'],['accessRequests','Access request'],['accountEditRequests','Account edit request'],['badgeBoard','Badge record'],['experienceOpened','Membership experiences']];
function memberDeletable(m){return !!m&&me&&me.role==='admin'&&m.id!==U.uid&&String(m.email||'').toLowerCase()!==ADMIN&&m.role!=='admin'}
async function memberDeletionPlan(uid){
 const refs=new Map(),counts={},add=(label,docs)=>{docs.forEach(d=>{refs.set(d.ref.path,d.ref)});if(docs.length)counts[label]=(counts[label]||0)+docs.length};
 const rd=async(label,q)=>{try{return await q.get()}catch(e){throw new Error('Could not read '+label+' ('+(e.code||e.message)+'). Nothing was deleted. Publish the latest firestore.rules and try again.')}};
 let entriesSnap=null,certSnap=null;
 for(const [c,f,label] of MEMBER_BY_UID){const sn=await rd(label,db.collection(c).where(f,'==',uid));if(c==='entries')entriesSnap=sn;if(c==='certs')certSnap=sn;add(label,sn.docs)}
 for(const [c,f1,f2,label] of MEMBER_BY_EITHER){const a=await rd(label,db.collection(c).where(f1,'==',uid)),b=await rd(label,db.collection(c).where(f2,'==',uid)),seen=new Set();add(label,[...a.docs,...b.docs].filter(d=>!seen.has(d.id)&&seen.add(d.id)))}
 for(const [c,label] of MEMBER_BY_ID){const d=await rd(label,db.collection(c).doc(uid));if(d.exists)add(label,[d])}
 const polls=await rd('Attendance poll answers',db.collection('attendancePolls'));
 for(const p of polls.docs){const d=await rd('Attendance poll answers',p.ref.collection('answers').doc(uid));if(d.exists)add('Attendance poll answers',[d])}
 for(const c of certSnap.docs)for(const sg of ['chairperson','secretary','auditor','cfo']){const d=await rd('Certificate signatures',db.collection('certificateSignatures').doc(c.id).collection('signatures').doc(sg));if(d.exists)add('Certificate signatures',[d])}
 const fin={saving:0,subscription:0,share:0,fine:0,dividend:0};
 entriesSnap.docs.forEach(d=>{const e=d.data();if(e.status==='approved'&&e.type in fin)fin[e.type]+=e.type==='share'?(Number(e.shares)||0):(Number(e.amount)||0)});
 return {refs:[...refs.values()],counts,fin};
}
async function adminDeleteMember(id){
 try{
  if(me.role!=='admin'||(U.email||'').toLowerCase()!==ADMIN||!U.emailVerified)return alert('Only the verified administrative email can delete members.');
  const m=members[id];if(!m)return alert('This member could not be found. The list will refresh.');
  if(!memberDeletable(m))return alert('The Administrator account cannot be deleted from here.');
  const btn=document.activeElement;if(btn&&btn.tagName==='BUTTON')btn.disabled=true;
  let plan;try{plan=await memberDeletionPlan(id)}finally{if(btn&&btn.tagName==='BUTTON')btn.disabled=false}
  const total=plan.refs.length+1,lines=Object.entries(plan.counts).map(([k,v])=>'  • '+k+': '+v).join('\n')||'  • (no other records)';
  let msg='PERMANENTLY delete '+(m.name||'this member')+' ('+(m.email||id)+') and ALL their records?\n\n'+lines+'\n  • Member account record\n\nTotal: '+total+' record(s).';
  if(['cfo','secretary','auditor','cio','committee'].includes(m.role))msg+='\n\nWARNING: this member currently holds the role '+String(m.role).toUpperCase()+'.';
  msg+='\n\nThis cannot be undone. The CFO financial audit trail is kept. A removal log (name, counts and approved financial totals) is kept for accountability. The person is signed out if online. Their sign-in account itself is not deleted.';
  if(!confirm(msg))return;
  const reason=prompt('Reason for deleting this member (at least 5 characters). It is kept in the removal log:');
  if(reason===null)return;if(reason.trim().length<5)return alert('Please give a reason of at least 5 characters.');
  const word=prompt('Type DELETE (capital letters) to confirm the permanent deletion of '+(m.name||'this member')+'.');
  if(word!=='DELETE')return alert('Deletion cancelled. Nothing was deleted.');
  const logRef=db.collection('memberDeletions').doc(id),ex=await logRef.get();
  if(!ex.exists){const rec={uid:id,name:String(m.name||'').slice(0,120),email:String(m.email||'').slice(0,200),role:String(m.role||''),status:String(m.status||''),counts:plan.counts,financial:plan.fin,reason:reason.trim().slice(0,300),deletedBy:U.uid,deletedAt:TS()};if(m.membershipNumber)rec.membershipNumber=String(m.membershipNumber);await logRef.set(rec)}
  for(let i=0;i<plan.refs.length;i+=400){const b=db.batch();plan.refs.slice(i,i+400).forEach(r=>b.delete(r));await b.commit()}
  await db.collection('members').doc(id).delete();
  delete members[id];
  await refresh();render();
  alert((m.name||'The member')+' and '+plan.refs.length+' related record(s) were deleted.');
 }catch(e){console.error('Member deletion failed:',e);alert('Deletion did not finish: '+(e.message||e)+'\n\nThe member still exists if the last step did not run. You can repeat the action safely.')}
}


/* ===== Administrator: move a member's records from an old registration to the new one =====
   For a person who re-registered under a new account/number: their savings, shares, subscriptions, fines, dividends and other
   entries, share transfers and share-conversion balance still belong to the OLD account id. This re-points them to the NEW one,
   stamps each entry (movedFrom / movedBy / movedAt) and writes an append-only memberMerges log. Nothing is deleted except the
   old share-conversion balance after it is combined into the new one. The old registration is left as it is (delete it separately). */
async function adminMoveRecords(toId){
 try{
  if(me.role!=='admin'||(U.email||'').toLowerCase()!==ADMIN||!U.emailVerified)return alert('Only the verified administrative email can move member records.');
  const to=members[toId];if(!to)return alert('Member not found.');
  const q=prompt('Move records INTO '+(to.name||'this member')+' ('+(to.membershipNumber||toId)+').\n\nType the name, email or membership number of the OLD registration to move records FROM:');
  if(q===null)return;const terms=q.trim().toLowerCase().split(/\s+/).filter(Boolean);if(!terms.length)return;
  const hits=Object.values(members).filter(m=>m.id!==toId&&terms.every(t=>memHay(m).includes(t)));
  if(!hits.length)return alert('No other member matches "'+q+'".');
  let from=hits[0];
  if(hits.length>1){const pick=prompt('Several members match. Type the number of the OLD registration:\n\n'+hits.slice(0,15).map((m,i)=>(i+1)+'. '+(m.name||'')+' · '+(m.membershipNumber||'no number')+' · '+(m.email||'')+' · '+(m.status||'')).join('\n'));if(pick===null)return;from=hits[parseInt(pick,10)-1];if(!from)return alert('Not a valid choice. Nothing was moved.')}
  const fid=from.id;
  const rd=async(label,qq)=>{try{return await qq.get()}catch(e){throw new Error('Could not read '+label+' ('+(e.code||e.message)+'). Nothing was moved.')}};
  const ents=await rd('financial records',db.collection('entries').where('uid','==',fid)),
   ta=await rd('share transfers',db.collection('transfers').where('sellerUid','==',fid)),tb=await rd('share transfers',db.collection('transfers').where('buyerUid','==',fid)),
   fb=await rd('share-conversion balance',db.collection('shareConversionBalances').doc(fid)),tbal=await rd('share-conversion balance',db.collection('shareConversionBalances').doc(toId));
  const seen=new Set(),trs=[...ta.docs,...tb.docs].filter(d=>!seen.has(d.id)&&seen.add(d.id)),
   fin={saving:0,subscription:0,share:0,fine:0,dividend:0},cnt={};
  ents.docs.forEach(d=>{const e=d.data();cnt[e.type]=(cnt[e.type]||0)+1;if(e.status==='approved'&&e.type in fin)fin[e.type]+=e.type==='share'?(Number(e.shares)||0):(Number(e.amount)||0)});
  if(!ents.size&&!trs.length&&!fb.exists)return alert((from.name||'That member')+' has no records to move.');
  const lines=Object.entries(cnt).map(([t,n])=>'  • '+(LB[t]||t)+': '+n+' record(s)').join('\n');
  const msg='Move ALL records\nFROM: '+(from.name||'')+' · '+(from.membershipNumber||'no number')+' · '+(from.email||'')+'\nTO:   '+(to.name||'')+' · '+(to.membershipNumber||'no number')+' · '+(to.email||'')+'\n\n'+(lines||'  • no entries')+'\n  • Share transfers: '+trs.length+'\n\nApproved totals moving: savings '+NF(fin.saving)+', subscriptions '+NF(fin.subscription)+', shares '+fin.share+', fines '+NF(fin.fine)+', dividends '+NF(fin.dividend)+'.\n\nCheck that these are the SAME person. The move is logged. The old registration is not deleted.';
  if(!confirm(msg))return;
  const reason=prompt('Reason (at least 5 characters), e.g. "Re-registered under new number":');if(reason===null)return;if(reason.trim().length<5)return alert('Please give a reason of at least 5 characters.');
  await db.collection('memberMerges').add({fromUid:fid,toUid:toId,fromName:String(from.name||'').slice(0,120),toName:String(to.name||'').slice(0,120),fromNumber:String(from.membershipNumber||''),toNumber:String(to.membershipNumber||''),counts:{...cnt,transfers:trs.length},financial:fin,reason:reason.trim().slice(0,300),movedBy:U.uid,movedAt:TS()});
  const ops=[];
  ents.docs.forEach(d=>ops.push(b=>b.update(d.ref,{uid:toId,movedFrom:fid,movedBy:U.uid,movedAt:TS()})));
  trs.forEach(d=>{const t=d.data(),u={};if(t.sellerUid===fid){u.sellerUid=toId;u.sellerName=String(to.name||'').slice(0,120)}if(t.buyerUid===fid){u.buyerUid=toId;u.buyerName=String(to.name||'').slice(0,120)}ops.push(b=>b.update(d.ref,u))});
  if(fb.exists){const a=fb.data(),c=tbal.exists?tbal.data():{balance:0,totalShares:0};ops.push(b=>b.set(db.collection('shareConversionBalances').doc(toId),{uid:toId,balance:(Number(a.balance)||0)+(Number(c.balance)||0),totalShares:(Number(a.totalShares)||0)+(Number(c.totalShares)||0),updatedBy:U.uid,updatedAt:TS()}));ops.push(b=>b.delete(fb.ref))}
  ops.push(b=>b.set(db.collection('notices').doc(),{uid:toId,title:'Your earlier records were linked to your account',body:('Your records from your previous registration'+(from.membershipNumber?' ('+from.membershipNumber+')':'')+' have been moved to this account. Your totals and statements now include them.').slice(0,390),read:false,createdAt:TS()}));
  for(let i=0;i<ops.length;i+=400){const b=db.batch();ops.slice(i,i+400).forEach(f=>f(b));await b.commit()}
  await refresh();render();
  alert('Moved '+ents.size+' record(s) and '+trs.length+' transfer(s) from '+(from.name||'the old registration')+' to '+(to.name||'this member')+'.');
 }catch(e){console.error('Move records failed:',e);alert('Move did not finish: '+(e.message||e)+'\n\nIt is safe to run it again: records already moved are skipped.')}
}
