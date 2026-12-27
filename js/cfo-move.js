/* CFO: move money a member sent under the wrong category (Savings, Subscription or Fines).
   The original record is reduced and a matching record is added under the right category, in one transaction,
   with an audit entry for each. Uses the existing Firestore rules. */
const MOVE_CATS=['saving','subscription','fine'];
/* Fines carrying a fineKind are penalties charged by the club, not money the member sent, so they cannot be moved. */
function cfoCanMove(e){return !!e&&isCfo()&&MOVE_CATS.includes(e.type)&&e.status==='approved'&&Number(e.amount)>0&&!e.reverses&&!e.fineKind&&![...allA,...cfoAccountRowsCache].some(x=>x.reverses===e.id)}

function cfoMoveOpen(id){
 const e=[...cfoAccountRowsCache,...allA].find(x=>x.id===id);
 if(!cfoCanMove(e))return alert('This record cannot be moved. Only approved Savings, Subscription or Fine payments can.');
 const d=document.createElement('dialog');d.id='cfoMove';
 d.style.cssText='width:min(92vw,380px);border:1px solid #E3E9F5;border-radius:20px;padding:20px;color:#041A4A';
 const f='display:block;width:100%;box-sizing:border-box;margin:6px 0 14px';
 d.innerHTML=`<h3 style="margin:0 0 6px">Move money</h3><p style="margin:0 0 14px">${esc((members[e.uid]||{}).name||'Member')}: ${esc(LB[e.type])} ${NF(e.amount)}, ${esc(e.date)}</p>
 <label>Add it to<select id="mvTo" style="${f}">${MOVE_CATS.filter(t=>t!==e.type).map(t=>`<option value="${t}">${esc(LB[t])}</option>`).join('')}</select></label>
 <label>Amount (UGX)<input id="mvAmt" inputmode="numeric" value="${Number(e.amount)}" style="${f}"></label>
 <label>Reason<input id="mvWhy" maxlength="120" placeholder="e.g. Sent as savings, meant for subscription" style="${f}"></label>
 <div style="display:flex;gap:10px"><button type="button" id="mvNo" style="flex:1">Cancel</button><button type="button" id="mvYes" class="p" style="flex:1">Move money</button></div>`;
 document.body.appendChild(d);d.addEventListener('close',()=>d.remove());d.showModal();
 $('mvNo').onclick=()=>d.close();
 $('mvYes').onclick=async()=>{
  const to=$('mvTo').value,amount=Number($('mvAmt').value.replace(/,/g,'').trim()),why=$('mvWhy').value.trim();
  if(!Number.isInteger(amount)||amount<=0||amount>Number(e.amount))return alert('Enter a whole amount from 1 to '+NF(e.amount)+'.');
  if(why.length<5)return alert('Please give a reason of at least 5 characters.');
  $('mvYes').disabled=true;
  try{
   await cfoMoveMoney(id,to,amount,why);d.close();
   await refresh();cfoAccountRowsUid='';await cfoLoadAccountRows();render();setTimeout(cfoLoadAccountAudit,150);
  }catch(err){console.error('CFO move failed',err);$('mvYes').disabled=false;alert(err.code==='permission-denied'?'Firestore refused the move. Check that the latest firestore.rules are published.':'Could not move the money: '+(err.message||err))}
 };
}

async function cfoMoveMoney(id,to,amount,why){
 if(!isCfo())throw new Error('Only the CFO can move money.');
 const col=db.collection('entries'),srcRef=col.doc(id),moveKey=db.collection('financialAudit').doc().id,newRef=col.doc('mv'+moveKey),shareRef=col.doc('auto'+newRef.id),
  editRef=db.collection('financialAudit').doc('edit_'+id+'_'+moveKey),
  device=await cfoDeviceDetails(),uid=(await srcRef.get()).data().uid,balRef=db.collection('shareConversionBalances').doc(uid),
  history=(await col.where('uid','==',uid).where('status','==','approved').get()).docs.map(d=>d.data());
 const total=t=>history.filter(x=>x.type===t).reduce((s,x)=>s+(Number(x.amount)||0),0),
  auto=history.filter(x=>x.type==='share'&&String(x.detail||'').startsWith(AUTO_SAVING_SHARE_PREFIX)).reduce((s,x)=>s+(Number(x.shares)||0),0);
 await db.runTransaction(async tx=>{
  const snap=await tx.get(srcRef),bal=await tx.get(balRef),e=snap.data();
  if(!e||e.status!=='approved'||!MOVE_CATS.includes(e.type)||e.type===to||!MOVE_CATS.includes(to)||e.fineKind||amount>Number(e.amount))throw new Error('This record has changed. Refresh and try again.');
  const name=(members[uid]||{}).name||'member',label=LB[e.type]+' to '+LB[to];
  let balance=null,shares=bal.exists?Number(bal.data().totalShares)||0:auto,units=0;
  if(e.type==='saving'){
   const left=total('saving')-amount-shares*SAVING_SHARE_PRICE;
   if(left<0)throw new Error('Part of this money has already been converted into shares. Delete '+Math.ceil(-left/SAVING_SHARE_PRICE)+' automatic share(s) first, then move it.');
   if(bal.exists)balance=left;
  }else if(to==='saving'){
   const have=(bal.exists?Number(bal.data().balance)||0:total('saving')-shares*SAVING_SHARE_PRICE)+amount;
   units=Math.max(0,Math.floor(have/SAVING_SHARE_PRICE));if(units>16&&units*SAVING_SHARE_PRICE>amount+SAVING_SHARE_PRICE)units=0;/* converts at the next savings approval */balance=have-units*SAVING_SHARE_PRICE;shares+=units;
  }
  tx.update(srcRef,{amount:Number(e.amount)-amount,lastEditedBy:U.uid,lastEditedAt:TS(),lastEditedDevice:device.deviceLabel+' · '+device.browser+' · '+device.platform,lastEditAuditId:editRef.id});
  tx.set(editRef,{action:'edit',collection:'entries',recordId:id,memberUid:uid,actorUid:U.uid,actorRole:'cfo',summary:('Moved '+NF(amount)+' from '+label+' for '+name+'. Reason: '+why).slice(0,300),beforeValue:LB[e.type]+' '+NF(e.amount),afterValue:LB[e.type]+' '+NF(Number(e.amount)-amount),deviceLabel:device.deviceLabel,deviceModel:device.deviceModel||'',browser:device.browser,platform:device.platform,userAgent:device.userAgent,isMobile:device.isMobile,createdAt:TS()});
  const add=(ref,data,summary)=>{tx.set(ref,{uid,date:e.date,status:'approved',createdBy:U.uid,createdAt:TS(),...data});tx.set(db.collection('financialAudit').doc('create_'+ref.id),{action:'create',collection:'entries',recordId:ref.id,memberUid:uid,actorUid:U.uid,actorRole:'cfo',summary:summary.slice(0,300),createdAt:TS()})};
  add(newRef,{type:to,amount,movedFromEntry:id,detail:('Moved from '+LB[e.type]+': '+why).slice(0,300)},'Moved '+NF(amount)+' from '+label+' for '+name+' (source '+id+')');
  if(units)add(shareRef,{type:'share',shares:units,fromEntry:newRef.id,detail:AUTO_SAVING_SHARE_PREFIX+newRef.id},units+' share(s) converted from savings moved for '+name);
  if(balance!==null)tx.set(balRef,{uid,balance,totalShares:Math.round(shares),updatedBy:U.uid,updatedAt:TS()});
  tx.set(db.collection('notices').doc(),{uid,title:'Financial record updated',body:('The CFO moved '+NF(amount)+' from your '+LB[e.type]+' to your '+LB[to]+'. Reason: '+why+'.').slice(0,390),read:false,createdAt:TS()});
 });
}
