/* Account edits on request. A member asks the Administrator for a change. The Administrator then either lets the member
   edit the details themselves (granted:true on the request) or makes the change. Either way the permission ends at the first
   save, each save is logged, and the savings lock period can never be changed here (all enforced in firestore.rules). */
let aeKey='',aeUn=[],aeMine=null,aeAll={},aeTarget='',aeData=null,aeSig='',aeSelf={};
function aeWatch(){
 if(!U||!me)return;const key=U.uid+':'+me.role;if(key===aeKey)return;
 aeUn.forEach(u=>{try{u()}catch(e){}});aeUn=[];aeKey=key;aeMine=null;aeAll={};aeTarget='';aeData=null;aeSig='';aeSelf={};
 const fail=e=>console.warn('account edit',e&&e.code||e);
 if(isCertificateAdmin())aeUn.push(db.collection('accountEditRequests').onSnapshot(s=>{aeAll=Object.fromEntries(s.docs.map(d=>[d.id,d.data()]));if(U&&me&&!(tab==='accountEdit'&&aeTarget))render()},fail));
 else aeUn.push(db.collection('accountEditRequests').doc(U.uid).onSnapshot(s=>{aeMine=s.exists?s.data():null;if(U&&me&&tab==='prof')render()},fail));
}

/* ---- Member: My account ---- */
function aeMemberCard(){
 if(isCertificateAdmin()||me.status!=='active')return '';
 if(aeMine&&aeMine.granted)return aeSelfCard();
 return `<section class="mx-card ac-card"><h3>Change my account details</h3>${aeMine?`<p class="ac-sub">Your request has been sent. The Administrator can let you edit your details yourself, or make the change for you.</p><div class="ac-actions"><button type="button" class="mv-btn" onclick="aeWithdraw()">Withdraw request</button></div>`
 :`<p class="ac-sub">Ask the Administrator for permission to edit your personal details and signature.</p><div class="ac-form"><label>What should be changed?<input id="aeNote" maxlength="300" placeholder="e.g. New phone number and signature"></label><div class="ac-actions"><button type="button" class="p" onclick="aeAsk()">Send request</button></div></div>`}</section>`;
}
function aeSelfCard(){
 const s=mySub,head='<h3>Edit my details</h3>';
 if(s===undefined)return `<section class="mx-card ac-card">${head}<p class="ac-muted">Loading your details…</p></section>`;
 const field=(k,label,value,extra)=>`<label>${label}<input value="${esc(aeSelf[k]!==undefined?aeSelf[k]:value||'')}" oninput="aeSelf.${k}=this.value" ${extra}></label>`;
 return `<section class="mx-card ac-card" id="aeSelfForm">${head}<p class="ac-sub">The Administrator has given you permission. You can save once.</p><div class="ac-form">
 ${field('name','Full name',(s&&s.name)||me.name,'maxlength="120"')}${field('greet','Greeting name',me.greetName,'maxlength="60"')}
 ${s?`${field('email','Contact email (your sign-in email stays the same)',s.email,'type="email" maxlength="254"')}${field('phone','Phone number',s.phone,'maxlength="25" inputmode="tel"')}${field('nin','National ID (NIN), 14 characters',s.nin,'maxlength="14"')}
 <p class="ac-muted">Savings lock period: <b>${esc(s.lockPeriod||me.lockPeriod||'Not recorded')}</b> (cannot be changed)</p>
 <div><img id="aeSigView" class="ae-sig" src="${sigOk(aeSig||s.signatureData)?aeSig||s.signatureData:''}" alt="Your signature"><label>Replace with a photo of your new signature<input type="file" accept="image/*" onchange="aePickSig(this)"></label></div>`:''}
 <div class="ac-actions"><button type="button" class="p" id="aeSelfSave" onclick="aeSaveSelf()">Save my changes</button></div></div></section>`;
}
async function aeSaveSelf(){
 const s=mySub,id=U.uid,val=(k,old)=>String(aeSelf[k]!==undefined?aeSelf[k]:old||'').trim();
 try{
  const name=val('name',(s&&s.name)||me.name).replace(/\s+/g,' '),greet=val('greet',me.greetName).slice(0,60),changed=[],before={},note=(f,a,b)=>{if(String(a||'')!==String(b||'')){changed.push(f);before[f]=String(a||'')}};
  if(name.length<2)throw new Error('Enter your full name.');
  const batch=db.batch();
  note('name',me.name,name);note('greetName',me.greetName,greet);
  if(changed.length)batch.update(db.collection('members').doc(id),{name,greetName:greet});
  let u=null;
  if(s){
   u={name,email:val('email',s.email),phone:val('phone',s.phone),nin:val('nin',s.nin).toUpperCase(),signatureData:aeSig||s.signatureData};
   if(u.nin.length!==14)throw new Error('The NIN must be 14 characters.');
   if(u.phone.length<7)throw new Error('Enter a valid phone number.');
   const n=changed.length;
   ['email','phone','nin'].forEach(f=>note(f,s[f],u[f]));
   if(aeSig){changed.push('signature');before.signature=String(s.signatureData||'')}
   if(s.name!==name&&!changed.includes('name'))note('name',s.name,name);
   if(changed.length>n||s.name!==name)batch.update(db.collection('submissions').doc(id),u);else u=null;
  }
  if(!changed.length)throw new Error('Nothing has been changed.');
  $('aeSelfSave').disabled=true;
  batch.set(db.collection('accountEditLog').doc(),{uid:id,by:id,at:TS(),changed,before});
  batch.delete(db.collection('accountEditRequests').doc(id));
  await batch.commit();
  if(changed.includes('name')){const r=db.collection('roster').doc(id);try{if((await r.get()).exists)await r.set({name,updatedAt:TS()})}catch(e){console.warn('roster',e&&e.code||e)}}
  me={...me,name,greetName:greet};if(u)mySub={...s,...u};
  aeMine=null;aeSelf={};aeSig='';document.activeElement&&document.activeElement.blur();render();alert('Your changes are saved.');
 }catch(e){const b=$('aeSelfSave');if(b)b.disabled=false;alert(e.message||e)}
}
async function aeAsk(){
 try{await db.collection('accountEditRequests').doc(U.uid).set({uid:U.uid,name:me.name,note:$('aeNote').value.trim(),createdAt:TS()});alert('Request sent to the Administrator.')}
 catch(e){alert(e.message||e)}
}
async function aeWithdraw(){try{await db.collection('accountEditRequests').doc(U.uid).delete()}catch(e){alert(e.message||e)}}

/* ---- Administrator ---- */
function aeButton(id){return isCertificateAdmin()&&aeAll[id]?`<button class="p" onclick="aeCancel();goTab('accountEdit')">Account edit request</button>`:''}
const aeNotice=(uid,title,body)=>db.collection('notices').add({uid,title,body,read:false,createdAt:TS()}).catch(e=>console.warn('notice',e&&e.code||e));
async function aeGrant(id){
 try{await db.collection('accountEditRequests').doc(id).update({granted:true});await aeNotice(id,'You can now edit your account','Open My account, make your changes and save. You can save once.')}
 catch(e){alert(e.message||e)}
}
async function aeRemove(id){
 if(!confirm('Close this request? The member will not be able to edit unless they ask again.'))return;
 try{await db.collection('accountEditRequests').doc(id).delete();await aeNotice(id,'Account edit request closed','The Administrator closed your request without further changes. You can send a new one.')}
 catch(e){alert(e.message||e)}
}
async function aeStart(id){
 try{
  const [s,k]=await Promise.all([db.collection('submissions').doc(id).get(),db.collection('nextOfKin').doc(id).get()]);
  aeTarget=id;aeSig='';aeData={sub:s.exists?s.data():null,kin:k.exists?k.data():{}};
  if(tab==='accountEdit')render();else goTab('accountEdit');
 }catch(e){alert(e.message||e)}
}
function aeCancel(){aeTarget='';aeData=null;aeSig='';render()}
const aeField=(id,label,value,extra)=>`<label>${label}<input id="${id}" value="${esc(value)}" ${extra||''}></label>`;
function accountEditPage(){
 if(!isCertificateAdmin())return `<div class="workspace-page">${workspacePageIntro('ACCESS CONTROL','Page unavailable','Only the verified administrative email can edit member accounts.')}</div>`;
 const m=members[aeTarget];
 if(!aeTarget||!aeData||!m||!aeAll[aeTarget]){
  const list=Object.entries(aeAll);
  return `<div class="workspace-page">${workspacePageIntro('MEMBER REQUESTS','Account edit requests','Let the member edit their own details, or make the change yourself.')}<section class="workspace-section">${list.map(([id,r])=>`<div class="row ae-row"><div><b>${esc((members[id]||{}).name||r.name)}</b><div class="s">${esc(r.note||'No note')}</div>${r.granted?'<div class="s"><b>Permission given.</b> Waiting for the member to save.</div>':''}</div><div class="ae-acts">${r.granted?'':`<button class="p" onclick="aeGrant('${esc(id)}')">Allow member to edit</button> `}<button onclick="aeStart('${esc(id)}')">Edit it myself</button> <button onclick="aeRemove('${esc(id)}')">${r.granted?'Withdraw permission':'Decline'}</button></div></div>`).join('')||'<div class="workspace-empty">No open requests.</div>'}</section></div>`;
 }
 const s=aeData.sub,k=aeData.kin;
 return `<div class="workspace-page">${workspacePageIntro('MEMBER REQUEST','Edit '+esc(m.name||'member'),esc(aeAll[aeTarget].note||'The member asked you to edit this account.'))}<section class="workspace-section ae-form">
 ${aeField('aeName','Full name',(s&&s.name)||m.name||'','maxlength="120"')}${aeField('aeGreet','Greeting name',m.greetName||'','maxlength="60"')}
 ${s?`${aeField('aeEmail','Contact email (the sign-in email stays the same)',s.email||'','type="email" maxlength="254"')}${aeField('aePhone','Phone number',s.phone||'','maxlength="25" inputmode="tel"')}${aeField('aeNin','National ID (NIN), 14 characters',s.nin||'','maxlength="14"')}
 <p class="s">Savings lock period: <b>${esc(s.lockPeriod||m.lockPeriod||'Not recorded')}</b> (cannot be changed)</p>
 <div><span class="s">Signature</span><img id="aeSigView" class="ae-sig" src="${sigOk(aeSig||s.signatureData)?aeSig||s.signatureData:''}" alt="Member signature"><label>Replace with a photo of the member's new signature<input type="file" accept="image/*" onchange="aePickSig(this)"></label></div>`:'<p class="s">This member has no signed Rules of Engagement form, so phone, NIN and signature cannot be edited.</p>'}
 <h3>Next of kin</h3>${aeField('aeKn','Name',k.name||'','maxlength="120"')}${aeField('aeKr','Relationship',k.relationship||'','maxlength="60"')}${aeField('aeKp','Phone',k.phone||'','maxlength="25" inputmode="tel"')}
 <p class="s">Saving closes the request. Certificates already issued keep the old name and signature, so issue them again if these changed.</p>
 <div><button class="p" id="aeSaveBtn" onclick="aeSave()">Save changes</button> <button onclick="aeCancel()">Cancel</button></div></section></div>`;
}
function aePickSig(input){
 const f=input.files&&input.files[0];if(!f)return;
 const url=URL.createObjectURL(f),img=new Image();
 img.onload=()=>{const k=Math.min(1,900/img.width,500/img.height),c=document.createElement('canvas');c.width=Math.round(img.width*k);c.height=Math.round(img.height*k);
  const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);x.drawImage(img,0,0,c.width,c.height);URL.revokeObjectURL(url);
  const out=c.toDataURL('image/jpeg',.82);if(out.length>=480000)return alert('This photo is too large. Crop it closer to the signature.');
  aeSig=out;$('aeSigView').src=out};
 img.onerror=()=>{URL.revokeObjectURL(url);alert('That file could not be read as an image.')};
 img.src=url;
}
async function aeSave(){
 const id=aeTarget,m=members[id],s=aeData.sub,k=aeData.kin,v=x=>($(x)?$(x).value.trim():'');
 try{
  const name=v('aeName').replace(/\s+/g,' '),greet=v('aeGreet').slice(0,60),changed=[],before={},note=(f,a,b)=>{if(String(a||'')!==String(b||'')){changed.push(f);before[f]=String(a||'')}};
  if(name.length<2)throw new Error('Enter the member\'s full name.');
  const batch=db.batch();
  note('name',m.name,name);note('greetName',m.greetName,greet);
  if(changed.length)batch.update(db.collection('members').doc(id),{name,greetName:greet});
  if(s){
   const u={name,email:v('aeEmail'),phone:v('aePhone'),nin:v('aeNin').toUpperCase(),signatureData:aeSig||s.signatureData};
   if(u.nin.length!==14)throw new Error('The NIN must be 14 characters.');
   if(u.phone.length<7)throw new Error('Enter a valid phone number.');
   const n=changed.length;
   ['email','phone','nin'].forEach(f=>note(f,s[f],u[f]));
   if(aeSig){changed.push('signature');before.signature=String(s.signatureData||'')}
   if(changed.length>n||s.name!==name){batch.update(db.collection('submissions').doc(id),u);if(s.name!==name&&!changed.includes('name'))note('name',s.name,name)}
  }
  const kin={name:v('aeKn'),relationship:v('aeKr'),phone:v('aeKp')};
  if(['name','relationship','phone'].some(f=>kin[f]!==String(k[f]||''))){
   if(!kin.name||!kin.relationship||!kin.phone)throw new Error('Complete the next of kin name, relationship and phone.');
   ['name','relationship','phone'].forEach(f=>note('kin_'+f,k[f],kin[f]));
   batch.set(db.collection('nextOfKin').doc(id),{...kin,updatedAt:TS()});
  }
  if(!changed.length)throw new Error('Nothing has been changed.');
  $('aeSaveBtn').disabled=true;
  batch.set(db.collection('accountEditLog').doc(),{uid:id,by:U.uid,at:TS(),changed,before});
  batch.delete(db.collection('accountEditRequests').doc(id));
  await batch.commit();
  if(changed.includes('name')){const r=db.collection('roster').doc(id);try{if((await r.get()).exists)await r.set({name,updatedAt:TS()})}catch(e){console.warn('roster',e&&e.code||e)}}
  await db.collection('notices').add({uid:id,title:'Your account was updated',body:('The Administrator saved the changes you requested: '+changed.join(', ').replace(/kin_/g,'next of kin ')+'.').slice(0,390),read:false,createdAt:TS()}).catch(e=>console.warn('notice',e&&e.code||e));
  aeTarget='';aeData=null;aeSig='';delete aeAll[id];await refresh();render();alert('Changes saved and the request is closed.');
 }catch(e){const b=$('aeSaveBtn');if(b)b.disabled=false;alert(e.message||e)}
}

(function(){
 const r=render;render=function(){
  /* Do not redraw over a form the Administrator is filling in. */
  const own=$('aeSelfForm');if(tab==='prof'&&own&&own.contains(document.activeElement))return;
  if(tab==='accountEdit'&&aeTarget&&$('aeSaveBtn')&&$('aeName')&&$('aeName').dataset.for===aeTarget)return;
  const x=r.apply(this,arguments);
  try{aeWatch();if($('aeName'))$('aeName').dataset.for=aeTarget;
   const n=Object.keys(aeAll).length,c=document.querySelector('.portal-content');
   if(n&&c&&tab==='dash'&&isCertificateAdmin())c.insertAdjacentHTML('afterbegin',`<button type="button" class="oc-alert" onclick="goTab('accountEdit')">${n} account edit request${n===1?'':'s'} ›</button>`);
  }catch(e){console.warn('account edit',e)}
  return x};
})();
