/* Badges, Membership experiences and share reminders.
   One badge per share held: approved share records, plus shares received by transfer, less shares sold or transferred away.
   The badge therefore moves with the share. The count is worked out from the records, so it cannot drift.
   Phone reminders are sent by tools/reminders/send.js. */
const BG_PRICE=30000;
let bgReady=false,bgKey='',bgUn=[],bgBal,bgOpened,bgBoard=null,bgSyncing=false,bgAsked=0;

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
 bgUn.forEach(u=>{try{u()}catch(e){}});bgUn=[];bgKey=key;bgBal=undefined;bgOpened=undefined;bgBoard=null;bgReady=false;bgAsked=0;
 const listen=(ref,set)=>bgUn.push(ref.onSnapshot(s=>{set(s);if(U&&me)render()},e=>console.warn('badges',e&&e.code||e)));
 listen(db.collection('shareConversionBalances').doc(U.uid),s=>bgBal=s.exists?s.data():null);
 listen(db.collection('experienceOpened').doc(U.uid),s=>bgOpened=s.exists?Number(s.data().opened)||0:0);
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
async function bgOpen(){
 const n=bgMine();
 try{bgOpened=n;goTab('experience');await db.collection('experienceOpened').doc(U.uid).set({opened:n,updatedAt:TS()})}catch(e){console.warn('experience',e&&e.code||e)}
}
function bgTopUp(){
 nowPayKind='saving';nowPayAmount=String(bgToGo().left);
 goTab('nowpay');
}

const bgMedal=n=>`<svg viewBox="0 0 48 48" width="100%" height="100%" aria-hidden="true"><path d="M13 27 9 45l8-4 6 5 3-15zM35 27l4 18-8-4-6 5-3-15z" fill="#0D3990"/><circle cx="24" cy="19" r="17" fill="#E0A830"/><circle cx="24" cy="19" r="12.5" fill="#062B72"/><text x="24" y="24" text-anchor="middle" font-size="${n>99?10:14}" font-weight="800" fill="#fff" font-family="Arial,sans-serif">${n}</text></svg>`;

function bgReminder(){
 const g=bgToGo(),n=bgMine(),fresh=bgOpened!==undefined&&n>bgOpened;
 return `${fresh?`<section class="bg-new" role="status"><span class="bg-medal">${bgMedal(n)}</span><div><b>New badge earned!</b><p>You now have ${n} badge${n===1?'':'s'}.</p></div><button type="button" onclick="bgOpen()">Open a new Membership experience</button></section>`:''}
 <section class="bg-remind" aria-label="Share reminder"><p class="bg-k">YOUR TWIN REMINDS YOU</p><h3>${NF(g.left)} remaining</h3><p>Top up this amount to buy another share and go to Membership experience ${n+1}.</p>
 <div class="bg-track" aria-hidden="true"><i style="width:${Math.min(100,g.have/BG_PRICE*100)}%"></i></div><small>${NF(g.have)} of ${NF(BG_PRICE)} saved towards it${g.waiting?' · '+NF(g.waiting)+' awaiting CFO approval':''}</small>
 <button type="button" onclick="bgTopUp()">Top up ${NF(g.left)}</button>${typeof pushReminderControl==='function'?pushReminderControl():''}</section>`;
}

function experiencePage(){
 if(!bgReady)return '<div class="bg-page"><p>Loading your badges…</p></div>';
 const n=bgMine(),fresh=bgOpened!==undefined&&n>bgOpened;
 return `<div class="bg-page"><div class="bg-hero"><span class="bg-medal big">${bgMedal(n)}</span><h2>${n} badge${n===1?'':'s'}</h2><p>${n?'You are in Membership experience '+(fresh?bgOpened||0:n)+'.':'Buy your first share to earn your first badge.'}</p></div>
 ${bgReminder()}
 ${n?`<section class="bg-card"><h3>Your Membership experiences</h3><div class="bg-grid">${Array.from({length:Math.min(n,120)},(_,i)=>`<div class="${bgOpened!==undefined&&i<bgOpened?'':'shut'}"><span class="bg-medal">${bgMedal(i+1)}</span><small>${bgOpened!==undefined&&i<bgOpened?'Opened':'Ready to open'}</small></div>`).join('')}</div></section>`:''}
 ${OFF()?'<button type="button" class="p" onclick="goTab(\'badgeBoard\')">See members with the most badges</button>':''}</div>`;
}

function badgeBoardPage(){
 if(!OFF())return experiencePage();
 const list=Object.values(bgBoard||{}).filter(x=>x.badges>0).sort((a,b)=>b.badges-a.badges||String(a.name).localeCompare(b.name));
 let rank=0,last=null;
 return `<div class="bg-page"><section class="bg-card"><h3>Members with the most badges</h3><p class="bg-sub">One badge for each share held. A sold or transferred share takes its badge with it. Updated when the CFO or Administrator is signed in.</p>${list.map((x,i)=>{if(x.badges!==last){rank=i+1;last=x.badges}return `<div class="bg-row${rank===1?' top':''}"><em>${rank}</em><b>${esc(x.name)}</b><span>${x.badges} badge${x.badges===1?'':'s'}</span></div>`}).join('')||`<p>${bgBoard?'No badges recorded yet.':'Loading…'}</p>`}</section></div>`;
}

/* Keeps the badge count in the top bar on every page, and the reminder on Home, My Twin and Notifications. */
function bgDecorate(){
 bgWatch();
 if(!bgReady||!bgMember())return;
 bgFollow();
 const bar=document.querySelector('.header-actions'),n=bgMine();
 if(bar&&!bar.querySelector('.bg-chip'))bar.insertAdjacentHTML('afterbegin',`<button type="button" class="bg-chip${bgOpened!==undefined&&n>bgOpened?' fresh':''}" onclick="goTab('experience')" aria-label="${n} badge${n===1?'':'s'}" title="My badges"><span>${bgMedal(n)}</span></button>`);
 if(['home','twin','inb'].includes(tab)){
  const c=document.querySelector('.portal-content');
  if(c&&!c.querySelector('.bg-remind')){
   const hero=tab==='home'&&c.querySelector('.mh-hero');
   const html=`<div class="bg-wrap">${bgReminder()}</div>`;
   if(hero)hero.insertAdjacentHTML('afterend',html);else c.insertAdjacentHTML('afterbegin',html);
  }
 }
 bgNudge();bgSync();
}
/* A pop-up (and a device notification where the member allowed it) once a day. */
function bgNudge(){
 if(bgBal===undefined||bgOpened===undefined||bgAsked)return;bgAsked=1;
 const k='ez_share_reminder_'+U.uid,today=ymd(new Date());
 try{if(localStorage.getItem(k)===today)return;localStorage.setItem(k,today)}catch(e){}
 const n=bgMine(),g=bgToGo();
 popup(n>bgOpened?'Open a new Membership experience':'Your Twin reminds you',(n>bgOpened?'You earned a new badge. ':'')+NF(g.left)+' remaining to buy your next share.');
}

(function(){
 const rf=refresh;refresh=async function(){const x=await rf.apply(this,arguments);bgReady=true;return x};
 const r=render;render=function(){const x=r.apply(this,arguments);try{bgDecorate()}catch(e){console.warn('badges',e)}return x};
})();
