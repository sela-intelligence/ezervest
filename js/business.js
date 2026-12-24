/* Member businesses: the Administrator adds each business with its flier; businesses.html shows them to the public.
   Fliers are stored as compressed JPEGs inside the record (no Firebase Storage needed). */
const BZ={list:null,loading:0,edit:null,flier:''};
function bzShrink(file){
 return new Promise((res,rej)=>{
  const im=new Image(),u=URL.createObjectURL(file);
  im.onload=()=>{URL.revokeObjectURL(u);
   let side=1400,q=.82,out='';
   for(let n=0;n<14;n++){
    const k=Math.min(1,side/Math.max(im.naturalWidth,im.naturalHeight)),c=document.createElement('canvas');
    c.width=Math.max(1,Math.round(im.naturalWidth*k));c.height=Math.max(1,Math.round(im.naturalHeight*k));
    const g=c.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,c.width,c.height);g.drawImage(im,0,0,c.width,c.height);
    out=c.toDataURL('image/jpeg',q);if(out.length<=600000)break;
    if(q>.6)q-=.06;else side=Math.round(side*.85);
   }
   out.length<=700000?res(out):rej(new Error('That flier is too large. Try a smaller image.'));
  };
  im.onerror=()=>{URL.revokeObjectURL(u);rej(new Error('Choose the flier as a JPG, PNG or WebP image.'))};
  im.src=u;
 });
}
async function bzLoad(){
 if(BZ.loading)return;BZ.loading=1;
 try{const s=await db.collection('businesses').orderBy('createdAt','desc').limit(100).get();BZ.list=s.docs.map(d=>({id:d.id,...d.data()}));BZ.err=''}
 catch(e){BZ.list=[];BZ.err=e&&e.code==='permission-denied'?'Publish the updated Firestore rules, then reload this page.':(e.message||String(e))}
 BZ.loading=0;if(tab==='bizAdmin')render();
}
async function bzPick(inp){
 const f=inp.files&&inp.files[0];if(!f)return;
 try{BZ.flier=await bzShrink(f);$('bzPrev').innerHTML=`<img src="${BZ.flier}" alt="Flier preview" style="max-width:100%;max-height:320px;border-radius:10px">`;note('bzMsg','',1)}
 catch(e){inp.value='';note('bzMsg',e.message||String(e))}
}
async function bzSave(){
 const b=$('bzGo');
 try{
  if(me.role!=='admin')throw new Error('Only the administrator can add businesses.');
  const d={name:$('bzName').value.trim(),owner:$('bzOwner').value.trim(),about:$('bzAbout').value.trim(),tagline:$('bzTag').value.trim(),email:$('bzEmail').value.trim(),solve:$('bzSolve').value.trim(),serve:$('bzServe').value.trim(),steps:$('bzSteps').value.trim(),pricing:$('bzPricing').value.trim(),phone:$('bzPhone').value.trim(),link:$('bzLink').value.trim()};
  if(d.name.length<2)throw new Error('Enter the business name.');
  if(d.link&&!/^https?:\/\//i.test(d.link))d.link='https://'+d.link;
  if(!BZ.flier)throw new Error('Choose the flier.');
  d.flier=BZ.flier;b.disabled=true;
  if(BZ.edit)await db.collection('businesses').doc(BZ.edit).update(d);
  else await db.collection('businesses').add({...d,createdBy:U.uid,createdAt:TS()});
  BZ.edit=null;BZ.flier='';BZ.list=null;render();
 }catch(e){b.disabled=false;note('bzMsg',e&&e.code==='permission-denied'?'Not allowed. Publish the updated Firestore rules first.':(e.message||String(e)))}
}
function bzEdit(id){const x=BZ.list.find(v=>v.id===id);if(!x)return;BZ.edit=id;BZ.flier=x.flier;render();jumpTop()}
function bzCancel(){BZ.edit=null;BZ.flier='';render()}
async function bzRemove(id){
 if(!confirm('Remove this business from the website?'))return;
 try{await db.collection('businesses').doc(id).delete();if(BZ.edit===id){BZ.edit=null;BZ.flier=''}BZ.list=null;render()}catch(e){alert(e.message||String(e))}
}
function adminBizPage(){
 if(me.role!=='admin')return `<div class="workspace-page">${workspacePageIntro('ACCESS CONTROL','Page unavailable','Only the administrator can add member businesses.')}</div>`;
 if(!BZ.list)bzLoad();
 const x=(BZ.edit&&(BZ.list||[]).find(v=>v.id===BZ.edit))||{},v=k=>esc(x[k]||'');
 return `<div class="workspace-page">${workspacePageIntro('WEBSITE','Member businesses','Add a business with its flier. It appears on the public Member businesses page.')}
<section class="workspace-section"><h3>${BZ.edit?'Edit business':'Add a business'}</h3>
<label>Business name<input id="bzName" maxlength="100" value="${v('name')}"></label>
<label>Short headline (optional)<input id="bzTag" maxlength="150" value="${v('tagline')}"></label>
<label>Owner (member's name, optional)<input id="bzOwner" maxlength="100" value="${v('owner')}"></label>
<label>About the business<textarea id="bzAbout" rows="4" maxlength="600">${v('about')}</textarea></label>
<label>What we solve (optional, one point per line)<textarea id="bzSolve" rows="4" maxlength="800">${v('solve')}</textarea></label>
<label>Who we serve (optional, one point per line)<textarea id="bzServe" rows="4" maxlength="800">${v('serve')}</textarea></label>
<label>How we work with you (optional, one point per line)<textarea id="bzSteps" rows="4" maxlength="800">${v('steps')}</textarea></label>
<label>Pricing (optional, one point per line)<textarea id="bzPricing" rows="4" maxlength="800">${v('pricing')}</textarea></label>
<label>Email (optional)<input id="bzEmail" type="email" maxlength="100" value="${v('email')}"></label>
<label>Phone or WhatsApp (optional)<input id="bzPhone" type="tel" maxlength="30" value="${v('phone')}"></label>
<label>Website (optional)<input id="bzLink" maxlength="200" value="${v('link')}"></label>
<label>Flier${BZ.edit?' (choose a file only to replace it)':''}<input type="file" accept="image/*" onchange="bzPick(this)"></label>
<div id="bzPrev">${BZ.flier?`<img src="${esc(BZ.flier)}" alt="Flier preview" style="max-width:100%;max-height:320px;border-radius:10px">`:''}</div>
<button id="bzGo" type="button" class="p w" style="margin-top:10px" onclick="bzSave()">${BZ.edit?'Save changes':'Add business'}</button>${BZ.edit?'<button type="button" onclick="bzCancel()">Cancel editing</button>':''}<div id="bzMsg" class="msg"></div></section>
<section class="workspace-section"><h3>On the website (${(BZ.list||[]).length})</h3>${BZ.err?`<div class="workspace-empty">${esc(BZ.err)}</div>`:(BZ.list||[]).map(b=>`<div class="row"><div><b>${esc(b.name)}</b><div class="s">${esc(b.owner||'')}</div></div><div class="fin-actions"><button onclick="bzEdit('${b.id}')">Edit</button><button onclick="bzRemove('${b.id}')">Remove</button></div></div>`).join('')||`<div class="workspace-empty">${BZ.list?'No businesses added yet.':'Loading…'}</div>`}</section></div>`;
}
