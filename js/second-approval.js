/* Second approval (CFO asks, Administrator answers) above UGX 500,000 or 16 shares,
   bank statement references for NowPay, bank account change history and Transaction ID tools.
   The same limits are enforced in firestore.rules. */
const SECOND_LIMIT=500000,SECOND_SHARES=16;
const isLarge=(type,value)=>Number(value)>(type==='share'?SECOND_SHARES:SECOND_LIMIT);
const secondAmount=(type,value)=>type==='share'?value+' share(s)':NF(value);

/* True when the action may go ahead. Otherwise sends the request to the Administrator and returns false. */
async function secondOk(id,uid,type,value,since,force){
 value=Math.abs(Number(value));
 if(!force&&!isLarge(type,value))return true;
 const ref=db.collection('secondApprovals').doc(id),s=await ref.get(),a=s.exists?s.data():null;
 if(a&&a.uid===uid&&a.type===type&&a.value===value){
  if(a.status==='approved'&&(!since||(a.approvedAt&&a.approvedAt.toMillis()>since.toMillis())))return true;
  if(a.status==='requested'){alert('Still waiting for the Administrator or Chairperson to approve '+secondAmount(type,value)+'.');return false}
  if(a.status==='declined'&&!confirm('The Administrator declined this request. Ask again?'))return false;
 }
 await ref.set({uid,type,value,status:'requested',requestedBy:U.uid,requestedAt:TS()});
 alert(secondAmount(type,value)+' is above the limit for one officer. It has been sent to the Administrator. After approval, do this again to complete it.');
 return false;
}

/* Split payments: one member, one payment date, several smaller records that add up to more than the limit. */
const SPLIT_TYPES=['saving','subscription','fine'];
const splitCounts=x=>SPLIT_TYPES.includes(x.type)&&Number(x.amount)>0&&!x.reverses&&!x.movedFromEntry;
function splitTotal(uid,date,skipId){return allA.filter(x=>x.id!==skipId&&x.uid===uid&&x.date===date&&splitCounts(x)).reduce((a,x)=>a+Number(x.amount),0)}
function isSplit(uid,date,type,amount,extra,skipId){return SPLIT_TYPES.includes(type)&&Number(amount)>0&&splitTotal(uid,date,skipId)+(extra||0)+Number(amount)>SECOND_LIMIT}

/* NowPay approval: the CFO enters what the bank statement shows. */
async function askBankRef(q){
 const seen=prompt('Enter the amount shown on the bank statement (UGX):');
 if(seen===null)return '';
 if(Number(seen.replace(/[,\s]/g,''))!==Number(q.amount)){alert('The statement amount does not match '+NF(q.amount)+'. Do not approve. Reject it and give the correct amount as the reason.');return ''}
 const ref=(prompt('Enter the bank statement reference for this payment (each reference can be used once):')||'').toUpperCase().replace(/[^A-Z0-9]/g,'');
 if(!/^[A-Z0-9]{4,40}$/.test(ref)){if(ref)alert('The reference needs 4 to 40 letters or numbers.');return ''}
 return ref;
}
function bankRefSet(writer,ref,entryId){writer.set(db.collection('bankRefs').doc(ref),{entryId,createdBy:U.uid,createdAt:TS()})}

async function nowPayTellOfficers(accountNumber){
 const to=Object.values(members).filter(m=>m.id!==U.uid&&m.status==='active'&&['cfo','admin','auditor'].includes(m.role));
 for(const m of to){try{await db.collection('notices').add({uid:m.id,title:'Payment bank account changed',body:('The account members pay into was changed to '+accountNumber+'. If you did not expect this, check it now.').slice(0,390),read:false,createdAt:TS()})}catch(e){console.warn('Bank change notice not sent',e)}}
}

/* IDs saved before look-alike blocking get their claim added. A failure means the clean form is already claimed. */
async function nowPayBackfillClaims(rows){
 if(!nowPayOfficer()||window.__npClaims)return;window.__npClaims=1;
 const seen={},dup=[];
 for(const r of rows){
  if(!r.transactionId)continue;
  const key=nowPayTxnKey(r.transactionId);
  if(seen[key]){dup.push(r.transactionId);continue}seen[key]=1;
  if(key===r.transactionId||key.length<6)continue;
  try{await db.collection('nowPayTxnIds').doc(key).set({uid:r.uid,journeyId:r.id,transactionId:key,createdAt:TS()})}catch(e){}
 }
 if(dup.length)alert('Check these NowPay Transaction IDs: each appears on more than one payment.\n\n'+dup.join('\n'));
}

function splitList(){
 const g={},from=new Date(Date.now()-30*864e5).toISOString().slice(0,10);
 allA.filter(x=>splitCounts(x)&&x.date>=from&&Number(x.amount)<=SECOND_LIMIT).forEach(x=>{const k=x.uid+'|'+x.date;(g[k]=g[k]||[]).push(Number(x.amount))});
 const rows=Object.entries(g).filter(([k,l])=>l.length>1&&l.reduce((a,b)=>a+b,0)>SECOND_LIMIT);
 if(!rows.length)return '';
 return `<p class="s"><b>Check these split payments (last 30 days)</b></p>${rows.map(([k,l])=>{const [uid,date]=k.split('|');return `<p class="s">${esc((members[uid]||{}).name||'Member')} · ${esc(date)} · ${l.length} records totalling ${NF(l.reduce((a,b)=>a+b,0))}</p>`}).join('')}`;
}

/* Officer card: waiting second approvals, bank account history, and (Administrator) releasing a Transaction ID. */
function secondApprovalCard(){
 if(!me||!['admin','cfo'].includes(me.role))return '';
 setTimeout(secondApprovalLoad,0);
 return `<div class="card"><h3 style="margin-top:0">Second approvals</h3><p class="s">Records above ${NF(SECOND_LIMIT)} or ${SECOND_SHARES} shares need the CFO, and the Administrator, Chairperson or Vice Chairperson.</p><div id="secondList"><p class="s">Loading…</p></div>${splitList()}${me.role==='admin'?'<p><button type="button" onclick="nowPayReleaseId()">Release a Transaction ID</button></p>':''}</div>`;
}
async function secondApprovalLoad(){
 const host=$('secondList');if(!host)return;
 try{
  const s=await db.collection('secondApprovals').where('status','==','requested').get();
  host.innerHTML=s.docs.map(d=>{const a=d.data();return `<div class="row"><div><b>${esc((members[a.uid]||{}).name||'Member')}</b> ${d.id.startsWith('del_')?'<b>Delete</b> ':d.id.startsWith('cut_')?'<b>Reduce to</b> ':d.id.startsWith('rvx')?'<b>Reverse</b> ':''}${esc(LB[a.type]||a.type)} ${esc(secondAmount(a.type,a.value))}<div class="s">Asked by ${esc((members[a.requestedBy]||{}).name||'CFO')}</div></div>${me.role==='admin'?`<div><button class="p" onclick="secondAnswer('${esc(d.id)}','approved')">Approve</button> <button onclick="secondAnswer('${esc(d.id)}','declined')">Decline</button></div>`:'<span class="s">Waiting</span>'}</div>`}).join('')||'<p class="s">None waiting.</p>';
 }catch(e){host.innerHTML='<p class="s">Could not load. Check that the latest firestore.rules are published.</p>'}
}
async function secondAnswer(id,status){
 if(!confirm((status==='approved'?'Approve':'Decline')+' this record?'))return;
 try{await db.collection('secondApprovals').doc(id).update({status,approvedBy:U.uid,approvedAt:TS()});secondApprovalLoad()}
 catch(e){alert('Not allowed. The person who asked cannot also approve.')}
}
function bankHistoryCard(){
 if(!me||!['admin','cfo','auditor'].includes(me.role))return '';
 setTimeout(bankHistoryLoad,0);
 return '<section class="np-admin-card"><h3>Bank account changes</h3><div id="bankHistory"><p class="s">Loading…</p></div></section>';
}
async function bankHistoryLoad(){
 const host=$('bankHistory');if(!host)return;
 try{
  const s=await db.collection('bankAccountHistory').orderBy('changedAt','desc').limit(10).get();
  host.innerHTML=s.docs.map(d=>{const h=d.data();return `<p class="s">${h.changedAt&&h.changedAt.toDate?esc(h.changedAt.toDate().toLocaleString('en-GB')):''} · ${esc((members[h.changedBy]||{}).name||'Administrator')}<br>${esc(h.previousAccountNumber||'none')} → <b>${esc(h.accountNumber)}</b> (${esc(h.bankName)}, ${esc(h.accountName)})</p>`}).join('')||'<p class="s">No changes recorded yet.</p>';
 }catch(e){host.innerHTML='<p class="s">History could not be loaded.</p>'}
}
async function nowPayReleaseId(){
 const id=nowPayNormTxn(prompt('Transaction ID to release (mistyped or rejected):')||'');if(!id)return;
 try{
  const all=await db.collection('nowPayJourneys').get(),j=all.docs.find(d=>nowPayTxnKey(d.data().transactionId)===nowPayTxnKey(id));
  if(!j&&!confirm('No payment uses this ID. Remove any claim on it?'))return;
  if(j&&!confirm('Release '+id+' from '+(j.data().memberName||'this member')+'? They can then enter the correct ID.'))return;
  const b=db.batch();
  if(j)b.update(j.ref,{transactionId:firebase.firestore.FieldValue.delete(),transactionIdAt:firebase.firestore.FieldValue.delete()});
  b.delete(db.collection('nowPayTxnIds').doc(nowPayTxnKey(id)));
  if(j&&j.data().transactionId!==nowPayTxnKey(id))b.delete(db.collection('nowPayTxnIds').doc(j.data().transactionId));
  await b.commit();alert('Released.');
 }catch(e){alert('Could not release it. An approved payment cannot be released.')}
}
