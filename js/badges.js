/* Badges and Membership experiences.
   One badge per share held: approved share records, plus shares received by transfer, less shares sold or transferred away.
   The badge therefore moves with the share. The count is worked out from the records, so it cannot drift.
   Phone reminders are sent by tools/reminders/send.js. */
const BG_PRICE=30000;
let bgReady=false,bgKey='',bgUn=[],bgBal,bgOpened,bgBoard=null,bgSyncing=false,bgPick=0,bgNotes={},bgDraft={},bgExtra={},bgMsg='';

const bgCount=(entries,uid)=>Math.max(0,entries.filter(e=>e.uid===uid&&e.status==='approved'&&e.type==='share').reduce((a,e)=>a+(Number(e.shares)||0),0)
 +transfers.filter(t=>t.status==='completed').reduce((a,t)=>a+(t.buyerUid===uid?Number(t.shares)||0:0)-(t.sellerUid===uid?Number(t.shares)||0:0),0));
const bgMine=()=>bgCount(mine,U.uid);
const bgMember=()=>!!(U&&me&&me.status==='active'&&me.email);

/* Money still needed for the next share. The stored carry-forward balance wins; before the first conversion it is worked out from the records. */
function bgToGo(){
 let have;
 if(bgBal)have=Number(bgBal.balance)||0;
 else{const A=mine.filter(e=>e.status==='approved');
  have=A.filter(e=>e.type==='saving').reduce((a,e)=>a+(Number(e.amount)||0),0)-A.filter(e=>e.type==='share'&&String(e.detail||'').startsWith(AUTO_SAVING_SHARE_PREFIX)).reduce((a,e)=>a+(Number(e.shares)||0),0)*BG_PRICE;}
 if(have>=BG_PRICE)have%=BG_PRICE;
 return {have:Math.max(0,have),left:Math.ceil(BG_PRICE-have),waiting:mine.filter(e=>e.status==='pending'&&e.type==='saving').reduce((a,e)=>a+(Number(e.amount)||0),0)};
}

function bgWatch(){
 if(!U||!me)return;const key=U.uid+':'+me.role;if(key===bgKey)return;
 bgUn.forEach(u=>{try{u()}catch(e){}});bgUn=[];bgKey=key;bgBal=undefined;bgOpened=undefined;bgBoard=null;bgReady=false;bgPick=0;bgNotes={};bgDraft={};bgExtra={};bgMsg='';
 const listen=(ref,set)=>bgUn.push(ref.onSnapshot(s=>{set(s);if(U&&me)render()},e=>console.warn('badges',e&&e.code||e)));
 listen(db.collection('shareConversionBalances').doc(U.uid),s=>bgBal=s.exists?s.data():null);
 listen(db.collection('experienceOpened').doc(U.uid),s=>bgOpened=s.exists?Number(s.data().opened)||0:0);
 listen(db.collection('experienceNotes').doc(U.uid),s=>bgNotes=s.exists&&s.data().notes||{});
 listen(db.collection('experiences'),s=>bgExtra=Object.fromEntries(s.docs.map(d=>[d.id,d.data()])));
 if(OFF())listen(db.collection('badgeBoard'),s=>bgBoard=Object.fromEntries(s.docs.map(d=>[d.id,d.data()])));
}

/* The CFO's or Administrator's portal keeps the official badge record up to date. */
async function bgSync(){
 if(bgSyncing||!bgReady||!bgBoard||!allA.length||!(isCfo()||isCertificateAdmin()))return;
 const stale=Object.values(members).map(m=>({id:m.id,name:String(m.name||'Member'),badges:bgCount(allA,m.id)}))
  .filter(x=>{const o=bgBoard[x.id];return o?o.badges!==x.badges||o.name!==x.name:x.badges>0}).slice(0,200);
 if(!stale.length)return;
 bgSyncing=true;
 try{const b=db.batch();stale.forEach(x=>b.set(db.collection('badgeBoard').doc(x.id),{name:x.name,badges:x.badges,updatedAt:TS()}));await b.commit()}
 catch(e){console.warn('Badge record not updated:',e&&e.code||e);bgBoard=null}
 bgSyncing=false;
}

/* When a share leaves, its experience leaves too, so the next share bought is offered as a new one. */
function bgFollow(){
 const n=bgMine();if(bgOpened===undefined||n>=bgOpened)return;
 bgOpened=n;db.collection('experienceOpened').doc(U.uid).set({opened:n,updatedAt:TS()}).catch(e=>console.warn('experience',e&&e.code||e));
}
function bgOpen(){bgPick=bgMine();goTab('experience')}
/* Seeing the experience page counts as opening the newest experience. */
function bgSeen(){
 const n=bgMine();if(bgOpened===undefined||n<=bgOpened)return;
 bgOpened=n;db.collection('experienceOpened').doc(U.uid).set({opened:n,updatedAt:TS()}).catch(e=>console.warn('experience',e&&e.code||e));
}
function bgTopUp(){
 nowPayKind='saving';nowPayAmount=String(bgToGo().left);
 nowPayStage='network';nowPayNetwork='';nowPayJourney=null;
 goTab('nowpay');
}

const bgMedal=n=>`<svg viewBox="0 0 48 48" width="100%" height="100%" aria-hidden="true"><path d="M13 27 9 45l8-4 6 5 3-15zM35 27l4 18-8-4-6 5-3-15z" fill="#0D3990"/><circle cx="24" cy="19" r="17" fill="#E0A830"/><circle cx="24" cy="19" r="12.5" fill="#062B72"/><text x="24" y="24" text-anchor="middle" font-size="${n>99?10:14}" font-weight="800" fill="#fff" font-family="Arial,sans-serif">${n}</text></svg>`;

function bgNewBadge(){
 const n=bgMine();if(!(bgOpened!==undefined&&n>bgOpened))return '';
 return `<section class="bg-new" role="status"><span class="bg-medal">${bgMedal(n)}</span><div><b>New badge earned!</b><p>You now have ${n} badge${n===1?'':'s'}.</p></div><button type="button" onclick="bgOpen()">Open a new Membership experience</button></section>`;
}

/* When each badge now held was earned, oldest first. A share that leaves takes the newest badge with it. */
function bgEarned(){
 const at=x=>x.createdAt&&x.createdAt.toDate?x.createdAt.toDate():null,ev=[];
 mine.filter(e=>e.uid===U.uid&&e.status==='approved'&&e.type==='share').forEach(e=>ev.push({d:at(e),day:e.date,n:Number(e.shares)||0}));
 transfers.filter(t=>t.status==='completed').forEach(t=>{const n=Number(t.shares)||0;if(t.buyerUid===U.uid)ev.push({d:at(t),n});if(t.sellerUid===U.uid)ev.push({d:at(t),n:-n})});
 const key=x=>x.d?x.d.getTime():Date.parse(x.day)||0,held=[];
 ev.sort((a,b)=>key(a)-key(b)).forEach(x=>{if(x.n<0)held.splice(Math.max(0,held.length+x.n));else for(let i=0;i<x.n&&held.length<1000;i++)held.push(x)});
 return held;
}
function bgWhen(x){
 if(!x)return 'Date not recorded';
 const o={timeZone:'Africa/Kampala',day:'numeric',month:'short',year:'numeric'};
 if(x.d)return x.d.toLocaleString('en-GB',Object.assign({hour:'2-digit',minute:'2-digit'},o));
 return x.day?new Date(x.day+'T12:00:00+03:00').toLocaleDateString('en-GB',o):'Date not recorded';
}
const bgExp=i=>bgExtra[i]||EXPERIENCES[i-1]||null;
function bgStory(i){
 const x=bgExp(i);
 if(!x)return `<p>Your new experience is being prepared. It will appear here as soon as it is ready.</p>`;
 const note=bgDraft[i]!==undefined?bgDraft[i]:bgNotes[i]||'';
 return `<p class="bx-story">${esc(x.story)}</p>
 <div class="bx-note"><b>The lesson</b><p>${esc(x.lesson)}</p></div><div class="bx-note act"><b>Try this week</b><p>${esc(x.action)}</p></div>
 <label class="bx-label">My note <small>Only you can see this</small><textarea rows="3" maxlength="300" placeholder="What did you do?" oninput="bgDraft[${i}]=this.value">${esc(note)}</textarea></label>
 <button type="button" class="bg-save" onclick="bgKeep(${i})">Save my note</button><p class="bg-sub" role="status">${esc(bgMsg)}</p>`;
}
async function bgKeep(i){
 const text=String(bgDraft[i]!==undefined?bgDraft[i]:bgNotes[i]||'').trim().slice(0,300);
 try{await db.collection('experienceNotes').doc(U.uid).set({notes:{[i]:text},updatedAt:TS()},{merge:true});bgMsg='Saved.'}catch(e){bgMsg='Could not save. Check your connection.'}
 render();
}
function bgGoTo(){window.scrollTo(0,0)}
function bgShow(i){bgPick=i;bgMsg='';render();bgGoTo()}
function bgLatest(){bgPick=bgMine();bgMsg='';render();bgGoTo(bgPick)}
async function bgPublish(){
 const v=k=>document.getElementById('bgx-'+k).value.trim(),n=parseInt(v('n'),10),d={title:v('title'),story:v('story'),lesson:v('lesson'),action:v('action')},say=t=>document.getElementById('bgx-msg').textContent=t;
 if(!(n>0&&n<=1000)||Object.values(d).some(x=>!x)){say('Fill in every box.');return}
 try{await db.collection('experiences').doc(String(n)).set(d);say('Experience '+n+' saved.')}catch(e){say('Could not save: '+(e&&e.code||e))}
}
function bgAdminForm(){
 return `<section class="bg-card"><h3>Add an experience (Administrator)</h3>${[['n','Badge number'],['title','Title'],['story','Story'],['lesson','Lesson'],['action','Action for the week']].map(([k,l])=>k==='story'?`<textarea id="bgx-${k}" rows="5" maxlength="1500" aria-label="${l}" placeholder="${l}"></textarea>`:`<input id="bgx-${k}" maxlength="300" aria-label="${l}" placeholder="${l}">`).join('')}<button type="button" class="bg-save" onclick="bgPublish()">Save experience</button><p id="bgx-msg" role="status"></p></section>`;
}
let bgTab='over',bgAll=false,bgAdd=false;
function bgSetTab(t){bgTab=t;bgPick=0;bgMsg='';render()}
function experiencePage(){
 if(!bgReady)return '<div class="bg-page"><p>Loading your badges…</p></div>';
 const n=bgMine(),g=bgToGo(),held=bgEarned(),pct=Math.max(0,Math.min(100,Math.round(g.have*100/BG_PRICE))),title=i=>esc((bgExp(i)||{}).title||'Experience '+i),top=Math.min(n,1000);
 /* One experience has its own page. */
 if(bgPick>0&&bgPick<=top)return `<div class="bg-page bx"><button type="button" class="bx-board bx-back" onclick="bgShow(0)">‹ Back to badges</button>
 <section class="bx-card"><div class="bx-top"><span class="bg-medal">${bgMedal(bgPick)}</span><div><h2>${title(bgPick)}</h2><small>${esc(bgWhen(held[bgPick-1]))}</small></div></div><div class="bx-body">${bgStory(bgPick)}</div></section></div>`;
 const tabs=[['over','Overview'],['all','Collection'],['notes','My notes']].map(t=>`<button type="button" aria-pressed="${bgTab===t[0]}" onclick="bgSetTab('${t[0]}')">${t[1]}</button>`).join('');
 let body='';
 if(bgTab==='all'){
  const from=bgAll?1:Math.max(1,top-10),medals=Array.from({length:Math.max(0,top-from+1)},(_,k)=>top-k).map(i=>`<button type="button" class="bx-medal" onclick="bgShow(${i})"><span class="bg-medal">${bgMedal(i)}</span><b>${title(i)}</b></button>`).join('');
  body=`<section class="bx-card"><div class="bx-grid"><div class="bx-medal locked"><span class="bg-medal">${bgMedal(n+1)}</span><b>Locked</b></div>${medals}</div>${top>11?`<button type="button" class="bx-board" onclick="bgAll=!bgAll;render()">${bgAll?'Show newest only':'View all '+top}</button>`:''}</section>`;
 }else if(bgTab==='notes'){
  const list=Object.keys(bgNotes).map(Number).filter(i=>bgNotes[i]).sort((x,y)=>y-x);
  body=list.map(i=>`<button type="button" class="bx-card bx-mine" onclick="bgShow(${i})"><small>${i}. ${title(i)}</small><span>${esc(bgNotes[i])}</span></button>`).join('')||'<section class="bx-card"><p>No notes yet. Open a badge and write what you did.</p></section>';
 }else{
  body=`<section class="bx-hero"><div class="bx-top"><span class="bg-medal">${bgMedal(n)}</span><div><p>My badges</p><h2>${n} badge${n===1?'':'s'}</h2></div></div>
 <div class="bx-progress"><p><span>Next badge</span><b>${NF(g.left)} to go</b></p><div role="progressbar" aria-label="Savings toward the next badge" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${pct}"><i style="width:${pct}%"></i></div>${g.waiting?`<small>${NF(g.waiting)} awaiting CFO approval</small>`:''}</div>
 <button type="button" class="bx-save" onclick="bgTopUp()">${n?'Save for my next badge':'Start my first Membership experience'}</button></section>
 ${n?`<button type="button" class="bx-latest" onclick="bgLatest()"><span><small>Latest experience</small><b>${n}. ${title(n)}</b></span><span aria-hidden="true">›</span></button>`:''}
 ${OFF()?'<button type="button" class="bx-board" onclick="goTab(\'badgeBoard\')">See members with the most badges</button>':''}
 ${bookAdmin()?`<button type="button" class="bx-board" onclick="bgAdd=!bgAdd;render()">${bgAdd?'Close':'Add experience'}</button>${bgAdd?bgAdminForm():''}`:''}`;
 }
 return `<div class="bg-page bx"><div class="bx-tabs" role="group" aria-label="Badges view">${tabs}</div>${body}</div>`;
}
function badgeBoardPage(){
 if(!OFF())return experiencePage();
 const list=Object.values(bgBoard||{}).filter(x=>x.badges>0).sort((a,b)=>b.badges-a.badges||String(a.name).localeCompare(b.name));
 let rank=0,last=null;
 return `<div class="bg-page"><section class="bg-card"><h3>Members with the most badges</h3><p class="bg-sub">One badge for each share held. A sold or transferred share takes its badge with it. Updated when the CFO or Administrator is signed in.</p>${list.map((x,i)=>{if(x.badges!==last){rank=i+1;last=x.badges}return `<div class="bg-row${rank===1?' top':''}"><em>${rank}</em><b>${esc(x.name)}</b><span>${x.badges} badge${x.badges===1?'':'s'}</span></div>`}).join('')||`<p>${bgBoard?'No badges recorded yet.':'Loading…'}</p>`}</section></div>`;
}

/* Keeps the badge count in the top bar on every page, and the new badge banner on Home, My Twin and Notifications. */
function bgDecorate(){
 bgWatch();
 if(!bgReady||!bgMember())return;
 bgFollow();
 if(tab==='experience')bgSeen();
 const bar=document.querySelector('.header-actions'),n=bgMine();
 if(bar&&!bar.querySelector('.bg-chip'))bar.insertAdjacentHTML('afterbegin',`<button type="button" class="bg-chip${bgOpened!==undefined&&n>bgOpened?' fresh':''}" onclick="goTab('experience')" aria-label="${n} badge${n===1?'':'s'}" title="My badges"><span>${bgMedal(n)}</span></button>`);
 if(['home','twin','inb'].includes(tab)){
  const c=document.querySelector('.portal-content'),html=bgNewBadge();
  if(c&&html&&!c.querySelector('.bg-new')){
   const hero=tab==='home'&&c.querySelector('.mh-hero'),box=`<div class="bg-wrap">${html}</div>`;
   if(hero)hero.insertAdjacentHTML('afterend',box);else c.insertAdjacentHTML('afterbegin',box);
  }
 }
 bgSync();
}
(function(){
 const rf=refresh;refresh=async function(){const x=await rf.apply(this,arguments);bgReady=true;return x};
 const r=render;render=function(){const x=r.apply(this,arguments);try{bgDecorate()}catch(e){console.warn('badges',e)}return x};
})();
