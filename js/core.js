/* Meeting attendance records start on 1 January 2027. Earlier ones stay in the database but are not shown or counted. */
const EZ_ATT_START='2027-01-01';
const ezCounted=e=>e.type!=='attendance'||String(e.date||'')>=EZ_ATT_START;
/* Jump (never glide) to the top when a new page opens; the site CSS has smooth scrolling, which made pages slide upwards. */
function jumpTop(){const h=document.documentElement,b=document.body,p=h.style.scrollBehavior,q=b.style.scrollBehavior;h.style.scrollBehavior='auto';b.style.scrollBehavior='auto';window.scrollTo(0,0);h.scrollTop=0;b.scrollTop=0;h.style.scrollBehavior=p;b.style.scrollBehavior=q;
 /* Some phones keep the old scroll area after a page is swapped; a 1px nudge on the next frame makes them measure the new page. */
 requestAnimationFrame(()=>requestAnimationFrame(()=>{if(window.scrollY===0){window.scrollTo({top:1,behavior:'instant'});window.scrollTo({top:0,behavior:'instant'})}}))}
/* CORE: login/boot view, data refresh, navigation, page routing (render), menu and bottom bar.
   DANGER ZONE: every role uses these functions. Edit only when you really mean to change ALL workspaces. */

function authView(){$('who').innerHTML='<a class="auth-site" href="index.html"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.5 2.6 3.7 5.6 3.7 9s-1.2 6.4-3.7 9c-2.5-2.6-3.7-5.6-3.7-9S9.5 5.6 12 3z"/></svg>Website</a>';show(`<div class="auth-shell"><aside class="auth-brand"><h1>Building generational wealth, together.</h1><p class="auth-lead">Your membership, money and governance records in one secure place.</p><ul class="auth-motto"><li>Read</li><li>Attend</li><li>Save</li><li>Invest</li><li>Grow</li></ul></aside><div class="card auth-card"><h2>Sign in</h2><p class="sub">Use the email from your ROE form. New? <a href="roe.html">Complete the ROE first</a>.</p><form id="af"><label class="auth-label" for="ae">Email address</label><input id="ae" type="email" placeholder="you@example.com" autocomplete="email" required><label class="auth-label" for="ap">Password</label><input id="ap" type="password" placeholder="Your password" autocomplete="current-password" required><button class="p w" style="margin-top:14px">Sign in</button></form><button class="l" id="rs" type="button">Forgot password?</button><div id="am" class="msg"></div></div></div>`);
$('af').onsubmit=async e=>{e.preventDefault();try{await auth.signInWithEmailAndPassword($('ae').value.trim().toLowerCase(),$('ap').value)}catch(x){note('am','Email or password is incorrect.')}};
$('rs').onclick=async()=>{try{await auth.sendPasswordResetEmail($('ae').value.trim());note('am','Reset email sent.',1)}catch(x){note('am','Enter your email first.')}}}

async function refresh(){
 const g=c=>db.collection(c),m=x=>x.docs.map(d=>({id:d.id,...d.data()})),safe=q=>q.get().catch(e=>{console.warn('Portal read skipped:',e&&e.code||e);return {docs:[]}});
 const sv2=['secretary','admin','auditor'].includes(me.role),own=c=>sv2?g(c):g(c).where('uid','==',U.uid);
 const pm=['admin','cfo','secretary','cio'].includes(me.role),pr=pm||me.role==='auditor';
 membersLoadError='';
 const jobs={
  polls:pm?safe(g('polls')):Promise.all([safe(g('polls').where('status','==','open')),safe(g('polls').where('status','==','closed'))]).then(a=>({docs:[...a[0].docs,...a[1].docs]})),
  pbal:pr?safe(g('pollBallots')):safe(g('pollBallots').where('uid','==',U.uid)),
  anns:safe(g('announcements').orderBy('createdAt','desc').limit(10)),govDocs:safe(g('governingDocs')),
  mine:safe(g('entries').where('uid','==',U.uid)),
  posts:safe(g('posts').orderBy('createdAt','desc').limit(500)),votes:safe(g('votes')),
  roster:safe(g('roster')),reacts:safe(g('reactions')),circles:safe(g('circles').orderBy('createdAt','desc').limit(100)),circMem:safe(g('circleMembers')),circPosts:safe(g('circlePosts').orderBy('createdAt','desc').limit(300)),msgTo:safe(g('messages').where('to','==',U.uid)),msgFrom:safe(g('messages').where('from','==',U.uid)),
  events:safe(g('events').orderBy('start')),notes:safe(g('notices').where('uid','==',U.uid)),
  transfers:safe(g('transfers')),acks:safe(own('acks')),reviews:safe(own('reviews')),
  certs:safe((['cfo','admin'].includes(me.role)?g('certs'):g('certs').where('uid','==',U.uid))),
  sugs:safe(own('suggestions')),svs:safe(g('surveys')),resp:safe(own('responses')),
  sessions:safe(g('sessions')),motions:safe(g('motions')),checks:safe(own('checkins')),ballots:safe(own('ballots')),
  profs:safe(g('profiles').where('listed','==',true)),myProf:g('profiles').doc(U.uid).get().catch(()=>null),
  toIntros:safe(g('intros').where('to','==',U.uid)),fromIntros:safe(g('intros').where('from','==',U.uid)),
  kin:g('nextOfKin').doc(U.uid).get().catch(()=>null),apos:safe(own('apologies')),
  minutes:safe(g('minutes').orderBy('createdAt','desc').limit(200)),
  investments:safe(g('investments').orderBy('updatedAt','desc').limit(200)),
  bizProps:['cio','admin','auditor'].includes(me.role)?safe(g('businessProposals').orderBy('createdAt','desc').limit(300)):safe(g('businessProposals').where('uid','==',U.uid)),
  cashPositions:me.role==='cfo'||me.role==='admin'?safe(g('cashPositions').orderBy('asOf','desc').limit(100)):Promise.resolve({docs:[]}),
  budgets:me.role==='cfo'||me.role==='admin'?safe(g('budgets').orderBy('period','desc').limit(100)):Promise.resolve({docs:[]}),
  dividendRuns:me.role==='cfo'||me.role==='admin'?safe(g('dividendRuns').orderBy('createdAt','desc').limit(100)):Promise.resolve({docs:[]}),
  financialPeriods:me.role==='cfo'||me.role==='admin'?safe(g('financialPeriods').orderBy('period','desc').limit(100)):Promise.resolve({docs:[]}),
  reconciliations:me.role==='cfo'||me.role==='admin'?safe(g('reconciliations').orderBy('createdAt','desc').limit(100)):Promise.resolve({docs:[]}),
  auditQs:me.role==='admin'||me.role==='cfo'?safe(g('auditQuestions').orderBy('createdAt','desc').limit(200)):safe(g('auditQuestions').where('askedBy','==',U.uid).orderBy('createdAt','desc').limit(200))
 };
 jobs.agendas=safe(secQuery('agendas'));jobs.resolutions=safe(secQuery('resolutions'));jobs.actionLog=safe(secQuery('actionLog'));
 if(OFF()){jobs.members=g('members').get().catch(e=>{membersLoadError=(e&&e.code)||'error';console.warn('Member list read denied:',e&&e.code||e);return {docs:[]}});const seen=st=>me.role==='cio'?Promise.resolve({docs:[]}):me.role==='secretary'?safe(g('entries').where('type','in',['attendance','reading','fine']).where('status','==',st)):safe(g('entries').where('status','==',st));jobs.queue=seen('pending');jobs.allA=seen('approved')}
 const r=await Promise.all(Object.values(jobs)),v=Object.fromEntries(Object.keys(jobs).map((k,i)=>[k,r[i]]));
 anns=m(v.anns);polls=m(v.polls);pollBallots=m(v.pbal);govDocs=Object.fromEntries(m(v.govDocs).map(x=>[x.id,x]));mine=m(v.mine).filter(ezCounted);posts=m(v.posts);votes=m(v.votes);events=m(v.events);notes=m(v.notes);transfers=m(v.transfers);acks=m(v.acks);reviews=m(v.reviews);certs=m(v.certs);sugs=m(v.sugs);svs=m(v.svs);resp=m(v.resp);sessions=m(v.sessions);motions=m(v.motions);checks=m(v.checks);ballots=m(v.ballots);profs=m(v.profs);apos=m(v.apos);minutes=m(v.minutes);investments=m(v.investments);bizProps=m(v.bizProps).sort((a,b)=>((b.createdAt&&b.createdAt.toMillis?b.createdAt.toMillis():0)-(a.createdAt&&a.createdAt.toMillis?a.createdAt.toMillis():0)));auditQs=m(v.auditQs);cashPositions=m(v.cashPositions);budgets=m(v.budgets);dividendRuns=m(v.dividendRuns);financialPeriods=m(v.financialPeriods);reconciliations=m(v.reconciliations);
 roster=m(v.roster);reacts=m(v.reacts);circles=m(v.circles);circMem=m(v.circMem);circPosts=m(v.circPosts);msgs=[...m(v.msgTo),...m(v.msgFrom)];
 myProf=v.myProf&&v.myProf.exists?v.myProf.data():null;intros=[...m(v.toIntros),...m(v.fromIntros)];kin=v.kin&&v.kin.exists?v.kin.data():null;
 agendas=m(v.agendas);resolutions=m(v.resolutions);actionLog=m(v.actionLog);
 if(OFF()){members={};v.members.forEach(d=>members[d.id]={id:d.id,...d.data()});queue=m(v.queue);allA=m(v.allA).filter(ezCounted)}
 // Keep financial records live across member and officer sessions. A CFO approval
 // must update every open member financial page without requiring a sign-out.
 watchEntryUpdates();
 if(typeof checkinWatch==='function')checkinWatch();
 // List every active member in the roster so anyone can be found for private messages.
 if(typeof cmRegister==='function'&&me&&me.status==='active')cmRegister();
 if(typeof rosterBackfill==='function')rosterBackfill().then(()=>{if(typeof render==='function'&&tab==='com')render()});
}

let entryLiveUnsub=null,entryLiveKey='',transferLiveUnsub=null,transferLiveKey='',nowPayJourneyLiveUnsub=null,nowPayJourneyLiveKey='';
function watchEntryUpdates(){
 if(!U||!me)return;
 const uid=U.uid,key=uid+':'+me.role,officer=OFF();
 if(entryLiveKey===key&&entryLiveUnsub)return;
 if(entryLiveUnsub){try{entryLiveUnsub()}catch(e){}entryLiveUnsub=null;}
 entryLiveKey=key;
 if(typeof watchNoticeUpdates==='function')watchNoticeUpdates();
 if(typeof watchSecretariatUpdates==='function')watchSecretariatUpdates();
 if(typeof cmWatchMessages==='function')cmWatchMessages();
 if(typeof pushInit==='function')pushInit();
 const query=officer?db.collection('entries'):db.collection('entries').where('uid','==',U.uid);
 entryLiveUnsub=query.onSnapshot(snapshot=>{
  if(!U||U.uid!==uid||!me)return;
  const rows=snapshot.docs.map(d=>({id:d.id,...d.data()}));
  if(officer){
   mine=rows.filter(e=>e.uid===U.uid&&ezCounted(e));
   queue=rows.filter(e=>e.status==='pending');
   allA=rows.filter(e=>e.status==='approved'&&ezCounted(e));
  }else{
   mine=rows.filter(ezCounted);
  }
  if(typeof nowPayIndex==='function')nowPayIndex();
  if(typeof render==='function')render();
 },err=>console.warn('Live financial record updates unavailable:',err&&err.code||err));
 if(transferLiveKey!==key||!transferLiveUnsub){
  if(transferLiveUnsub){try{transferLiveUnsub()}catch(e){}transferLiveUnsub=null;}
  transferLiveKey=key;
  transferLiveUnsub=db.collection('transfers').onSnapshot(snapshot=>{
   if(!U||U.uid!==uid||!me)return;
   transfers=snapshot.docs.map(d=>({id:d.id,...d.data()}));
   if(typeof render==='function')render();
  },err=>console.warn('Live share-transfer updates unavailable:',err&&err.code||err));
 }
 if(isCfo()){
  if(nowPayJourneyLiveKey!==key||!nowPayJourneyLiveUnsub){
   if(nowPayJourneyLiveUnsub){try{nowPayJourneyLiveUnsub()}catch(e){}nowPayJourneyLiveUnsub=null;}
   nowPayJourneyLiveKey=key;
   nowPayJourneyLiveUnsub=db.collection('nowPayJourneys').onSnapshot(snapshot=>{
    if(!U||U.uid!==uid||!isCfo())return;
    if(typeof nowPayReconcile==='function')nowPayReconcile(snapshot.docs.map(d=>({id:d.id,...d.data()})));
   },err=>console.warn('Live NowPay submissions unavailable:',err&&err.code||err));
  }
 }else if(nowPayJourneyLiveUnsub){
  try{nowPayJourneyLiveUnsub()}catch(e){}
  nowPayJourneyLiveUnsub=null;nowPayJourneyLiveKey='';
 }
}

/* Live messages: an approval or rejection notice reaches the member's open portal at once (inbox, unread count, Overview tasks) and shows a pop-up.
   Entries, transfers and NowPay status were already live (watchEntryUpdates); notices were only read at sign-in. */
let noticeLiveUnsub=null,noticeLiveKey='',noticeSeeded=false;
function watchNoticeUpdates(){
 if(!U||!me)return;
 const uid=U.uid;
 if(noticeLiveKey===uid&&noticeLiveUnsub)return;
 if(noticeLiveUnsub){try{noticeLiveUnsub()}catch(e){}noticeLiveUnsub=null}
 noticeLiveKey=uid;noticeSeeded=false;
 noticeLiveUnsub=db.collection('notices').where('uid','==',uid).onSnapshot(snap=>{
  if(!U||U.uid!==uid)return;
  const fresh=[];
  if(noticeSeeded)snap.docChanges().forEach(c=>{if(c.type==='added'&&!c.doc.metadata.hasPendingWrites){const d=c.doc.data();if(d&&d.read===false)fresh.push(d)}});
  noticeSeeded=true;
  notes=snap.docs.map(d=>({id:d.id,...d.data()}));
  if(fresh.length&&typeof popup==='function'){try{popup(fresh[0].title||'New message',fresh[0].body||'')}catch(e){}}
  if(typeof render==='function')render();
 },err=>console.warn('Live messages unavailable:',err&&err.code||err));
}

function toggleWorkspaceDrawer(force){
 workspaceDrawerOpen=typeof force==='boolean'?force:!workspaceDrawerOpen;
 const side=$('workspaceSidebar'),back=$('workspaceBackdrop'),trigger=$('workspaceMenuTrigger');
 if(side){side.classList.toggle('is-open',workspaceDrawerOpen);side.setAttribute('aria-hidden',String(!workspaceDrawerOpen));}
 if(back){back.classList.toggle('is-open',workspaceDrawerOpen);back.setAttribute('aria-hidden',String(!workspaceDrawerOpen));}
 if(trigger)trigger.setAttribute('aria-expanded',String(workspaceDrawerOpen));
 document.body.classList.toggle('workspace-drawer-open',workspaceDrawerOpen);
 if(workspaceDrawerOpen){const first=side&&side.querySelector('.workspace-nav-item');if(first)setTimeout(()=>first.focus({preventScroll:true}),30);}
}

/* A redraw (new data arriving) builds a fresh, closed menu. Put it back the way the person left it, so it never
   vanishes on its own and never leaves the page locked against scrolling. */
function ezKeepDrawer(navTop){
 const side=$('workspaceSidebar'),back=$('workspaceBackdrop'),trigger=$('workspaceMenuTrigger'),open=!!(workspaceDrawerOpen&&side);
 workspaceDrawerOpen=open;document.body.classList.toggle('workspace-drawer-open',open);
 if(!open)return;
 [side,back].forEach(e=>{if(!e)return;e.style.transition='none';e.classList.add('is-open');e.setAttribute('aria-hidden','false');void e.offsetWidth;e.style.transition=''});
 if(trigger)trigger.setAttribute('aria-expanded','true');
 const nav=side.querySelector('.workspace-nav');if(nav)nav.scrollTop=navTop||0;
}

function canAccessTab(next){
 if(next==='menu')return true;
 if(next==='nowpay')return true;/* every member and every officer (including the Auditor) pays through NowPay */
 if(['askOffice','askThread','officeInbox','officeThread'].includes(next))return true;
  if(next==='aud')return true;/* any active person may ask an audit question */
 if(!OFF())return MEMBER_ONLY_TABS.has(next);
 if(OVERVIEW_TABS.has(next))return true;
 return roleWorkspaceGroups().some(g=>g.items.some(item=>item[0]===next));
}

/* NATIVE NAVIGATION helpers (see js/history.js).
   ezPlain: true for an ordinary tap/click, false for Ctrl/Cmd/Shift/Alt/middle-click so the browser can open the link's address (#page) in a new tab.
   ezStartTab: the page named in the address (#nowpay etc.) when the person opens a shared link, reloads, or opens an app shortcut. Unknown or not-permitted names fall back to Home. */
function ezPlain(e){return !e||(e.button===0||e.button===undefined)&&!e.metaKey&&!e.ctrlKey&&!e.shiftKey&&!e.altKey}
function ezHashTab(){const h=String(window.location.hash||'').replace(/^#/,'');return /^[A-Za-z0-9_-]{1,40}$/.test(h)?h:''}
function ezStartTab(){
 let t='home';
 try{const h=ezHashTab();if(h&&canAccessTab(h))t=h;
  const base=window.location.href.split('#')[0];
  history.replaceState({ezervest:true,tab:t},'',t==='home'?base:base+'#'+t);
  if(t==='menu')menuReturnTab='home';
 }catch(e){}
 return t;
}

function goTab(next){
 if(!canAccessTab(next)){alert('This feature is not available to your account.');return;}
 const base=window.location.href.split('#')[0];
 /* If the menu drawer is open it owns one history entry; the new page takes that entry over, so Back returns to the page the person came from. */
 const fromDrawer=!!(history.state&&history.state.dw);
 const enter=(st,url)=>fromDrawer?history.replaceState(st,'',url):history.pushState(st,'',url);
 if(next==='menu'&&tab!=='menu'){
  menuReturnTab=tab;
  enter({ezervest:true,tab:'menu',returnTab:menuReturnTab},base+'#menu');
  tab='menu';toggleWorkspaceDrawer(false);render();jumpTop();return;
 }
 if(tab==='menu'&&next!=='menu'){
  history.replaceState({ezervest:true,tab:next},'',base+'#'+next);
  tab=next;toggleWorkspaceDrawer(false);render();jumpTop();return;
 }
 if(tab===next){toggleWorkspaceDrawer(false);return;}
 enter({ezervest:true,tab:next},base+'#'+next);
 tab=next;toggleWorkspaceDrawer(false);render();jumpTop();
}

function roleWorkspaceGroups(){
 const base=[
  {label:'MEMBER',items:[['home','Overview','⌂'],['twin','My Twin','❖'],['nowpay','NowPay','₦'],['stm','My money','▤'],['inv','Investments','◈'],['shr','Shares','◇'],['rec','Transactions','⇄']]},
  {label:'INSTITUTION',items:[['dcs','Governance','▣'],['vote','Voting & motions','✓'],['resView','Resolutions & actions','§'],['com','Community','◎'],['lib','Knowledge library','▤'],['voice','Voice','◖'],['ppl','Member directory','♙']]},
  {label:'SERVICES',items:[['inb','Notifications','✉'],['cal','Calendar & events','▦'],['minutes','Meeting minutes','PDF'],['yr','My journey','▧'],['myCerts','My certificates','▧'],['proDev','Professional development','↗'],['prof','My account','⚙'],['experience','My badges','✦']]}
 ];
 if(me.role==='admin')return base.concat([{label:'MEMBER MESSAGES',items:[['officeInbox','Member messages','✉']]},{label:'DASHBOARDS',items:[['adminActions','Action centre','!'],['adminMembers','Members','♙'],['adminGovern','Governance','▣'],['adminCerts','Certificates & exports','▧'],['accountEdit','Account edit requests','✎'],['badgeBoard','Badge leaders','✦']]},{label:'OFFICER TOOLS · INSTITUTIONAL OPERATIONS',items:[['orgtwin','Organisation Twin','⬡'],['dash','Admin dashboard','⌂'],['adminNotices','Announcements','✦'],['bizAdmin','Member businesses','◆'],['nowpay','NowPay','₦'],['literacy','Financial Literacy','◆'],['mem','Member management','♙'],['membershipNumbers','Membership numbers','№'],['restoreMembers','Restore member access','↺'],['memberMonitor','Member monitoring','◷'],['reviews','Formal reviews','⚑'],['docTracking','Document acknowledgements','▣'],['cioInv','Investment register','◈'],['cioPortfolio','Investment portfolio','◔'],['cioReport','Investment reporting','▥'],['msg','Communications','✉'],['mail','Send email to all','✉'],['aud','Audit oversight','?'],['dcs','Governance documents','▤'],['govEdit','Edit governing documents','✎'],['certificates','Certificates','▧'],['off','Approvals & notices','✓'],['polls','Polls & elections','☑']]}]);
 if(me.role==='cfo')return base.concat([{label:'MEMBER MESSAGES',items:[['officeInbox','Member messages','✉']]},
  {label:'TODAY',items:[['dash','Finance home','⌂'],['orgtwin','Organisation Twin','⬡'],['nowpay','NowPay','₦'],['led','Record transactions','＋'],['off','Review approvals','✓'],['aud','Financial questions','?']]},
  {label:'DASHBOARDS',items:[['cfoActions','Action centre','!'],['cfoOps','Transactions & payments','＋'],['cfoTreasury','Members & treasury','▣'],['cfoPlanning','Planning & reporting','◫'],['cfoPerf','Financial performance','↗'],['cfoActivity','Recent activity','▤'],['badgeBoard','Badge leaders','✦']]},
  {label:'MEMBERS & MONEY',items:[['cfoPreviousFunds','Previous members’ funds','◷'],['cfoAccounts','Member account records','✎'],['cfoStatements','Member statements','▤'],['cfoCash','Cash position','▣'],['cfoRecon','Reconciliation','⇄'],['shr','Share transfers','◇']]},
  {label:'PLANNING & REPORTS',items:[['cfoBudget','Budget & expenses','◫'],['cfoDividends','Dividend workspace','◇'],['cfoClose','Period closing','✓'],['finReport','Reports & exports','▥']]},
  {label:'OTHER',items:[['minutes','Meeting minutes','PDF'],['certificates','Certificates','▧'],['polls','Polls & elections','☑']]}
 ]);
 if(me.role==='secretary')return base.concat([{label:'MEMBER MESSAGES',items:[['officeInbox','Member messages','✉'],['badgeBoard','Badge leaders','✦']]},{label:'OFFICER TOOLS · SECRETARIAT',items:[['dash','Secretary dashboard','⌂'],['secMeetings','Meetings overview','▦'],['cal','Meetings & calendar','▦'],['schedule','Schedule & send','⏱'],['agenda','Meeting agendas','☰'],['secretaryAttendance','Attendance register','☑'],['absences','Absence & compliance','◷'],['literacy','Financial Literacy','◆'],['resolutions','Resolutions & actions','§'],['resumes','Member resumes','▤'],['reviews','Formal reviews','⚑'],['msg','Member communications','✉'],['mail','Send email to all','✉'],['off','Administrative approvals','✓'],['dcs','Governance documents','▣'],['polls','Polls & elections','☑']]}]);
 if(me.role==='auditor')return base.concat([{label:'MEMBER MESSAGES',items:[['officeInbox','Member messages','✉'],['com','Private messages','◎'],['badgeBoard','Badge leaders','✦']]},{label:'OFFICER TOOLS · INDEPENDENT OVERSIGHT',items:[['orgtwin','Organisation Twin','⬡'],['dash','Audit dashboard','⌂'],['auditFinancial','Financial records','▤'],['auditMembers','Membership register','♙'],['auditInvestments','Investment register','◈'],['auditMeetings','Meetings & minutes','▦'],['auditGovernance','Governance & decisions','▣'],['aud','Audit questions','?'],['dcs','Governance documents','▤']]}]);
 if(me.role==='cio')return base.concat([{label:'MEMBER MESSAGES',items:[['officeInbox','Member messages','✉'],['badgeBoard','Badge leaders','✦']]},{label:'OFFICER TOOLS · INVESTMENT OFFICE',items:[['dash','Investment dashboard','⌂'],['cioInv','Investment pipeline','◈'],['cioPortfolio','Investment portfolio','◔'],['inv','Member proposals','◇'],['cioReport','Investment reporting','▥'],['polls','Investment polls','☑']]}]);
 return base;
}

function pageMeta(groups){const all=groups.flatMap(g=>g.items);return all.find(x=>x[0]===tab)||all[0]||['home','Overview','⌂'];}

function compactNavigationGroups(groups){
 const idSets={
  member:['lib','experience','twin','home','nowpay','stm','inv','shr','rec','dcs','vote','resView','inb','cal','minutes','prof','myCerts','proDev','aud'],
  admin:['lib','experience','badgeBoard','accountEdit','officeInbox','orgtwin','twin','dash','adminNotices','bizAdmin','literacy','resView','cal','adminActions','adminMembers','adminGovern','adminCerts','nowpay','prof','myCerts','proDev','mem','membershipNumbers','restoreMembers','memberMonitor','reviews','docTracking','cioInv','cioPortfolio','cioReport','minutes','msg','mail','aud','dcs','govEdit','certificates','off','polls'],
  cfo:['lib','experience','badgeBoard','officeInbox','orgtwin','twin','dash','resView','cal','minutes','cfoActions','cfoOps','cfoTreasury','cfoPlanning','cfoPerf','cfoActivity','nowpay','prof','myCerts','proDev','led','off','aud','cfoPreviousFunds','cfoRecon','cfoAccounts','cfoStatements','cfoCash','cfoBudget','cfoDividends','cfoClose','shr','finReport','certificates','polls'],
  secretary:['lib','experience','badgeBoard','officeInbox','orgtwin','twin','dash','secMeetings','prof','myCerts','proDev','cal','schedule','agenda','secretaryAttendance','absences','literacy','resumes','resolutions','reviews','minutes','msg','mail','off','dcs','polls'],
  auditor:['lib','experience','badgeBoard','officeInbox','com','orgtwin','twin','dash','prof','myCerts','proDev','resView','cal','minutes','auditFinancial','auditMembers','auditInvestments','auditMeetings','auditGovernance','aud','dcs'],
  cio:['lib','experience','badgeBoard','officeInbox','orgtwin','twin','dash','prof','myCerts','proDev','resView','cal','minutes','cioInv','cioPortfolio','inv','cioReport','polls']
 };
 const allowed=new Set(idSets[me.role]||idSets.member);
 const labels={admin:{MEMBERSHIP:'MEMBERSHIP & OVERSIGHT', 'INSTITUTIONAL OPERATIONS':'INSTITUTIONAL OPERATIONS'},cfo:{'FINANCE & TREASURY':'THE TREASURY'},secretary:{SECRETARIAT:'THE REGISTRY'},auditor:{'INDEPENDENT OVERSIGHT':'THE WATCHTOWER'},cio:{'INVESTMENT OFFICE':'INVESTAROOM'}};
 return groups.map(g=>({...g,label:(labels[me.role]||{})[g.label]||g.label,items:g.items.filter(x=>allowed.has(x[0]))})).filter(g=>g.items.length);
}

function sidebarMarkup(groups){return `<aside class="portal-sidebar workspace-drawer" id="workspaceSidebar" aria-label="Main menu" aria-hidden="true"><div class="sidebar-user"><div class="avatar">${esc((me.name||'E').trim().charAt(0).toUpperCase())}</div><div><b>${esc(me.name||U.email||'Leader')}</b><small>${esc(me.role||'Member')} workspace</small></div></div><nav class="workspace-nav" aria-label="Administrative workspace navigation">${groups.map(g=>`<div class="workspace-nav-group"><div class="workspace-nav-label">${g.label}</div>${g.items.map(x=>`<a href="#${x[0]}" class="workspace-nav-item ${tab===x[0]?'active':''}" aria-current="${tab===x[0]?'page':'false'}" onclick="if(ezPlain(event)){goTab('${x[0]}');return false}"><span class="workspace-nav-icon">${x[2]}</span><span>${x[1]}</span></a>`).join('')}</div>`).join('')}<button type="button" class="drawer-signout" onclick="auth.signOut()">Sign Out</button><footer class="drawer-foot"><div class="fl"><span>Authorised access · ${esc((me.role||'').toUpperCase())}</span></div><p class="cr">Ezervest Digital Twin</p></footer></nav></aside>`;}

function decorateIcons(){
 document.querySelectorAll('#app '+GI_SEL).forEach(el=>{
  if(el.querySelector('svg'))return;
  const t=el.textContent.trim(),p=el.classList.contains('hamb')?GI_P['☰ ']:GI_P[t];
  if(!p)return;
  const big=el.matches('.menu-page-icon,.workspace-shortcut-icon,.cfo-action-icon,.cfo-dash-icon,.ez-tile-icon,.ez-kpi-icon,.cfo-workarea-icon,.cfo-task-icon,.cfo-tool-grid>button>span:first-child'),n=big?20:18;
  el.setAttribute('aria-hidden','true');
  el.innerHTML=`<svg viewBox="0 0 24 24" width="${n}" height="${n}" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${p}</svg>`;
  el.style.fontSize='0';
 });
}

/* SECURITY: a record's ID is chosen by whoever creates it and is placed inside button handlers on several screens.
   A crafted ID could therefore run script in another person's session. No genuine record ID contains these characters, so such records are ignored. */
const EZ_BAD_ID=/[\'"`<>&\\\r\n]/;
function ezScrub(){
 const ok=a=>Array.isArray(a)&&a.some(x=>x&&EZ_BAD_ID.test(String(x.id||'')))?a.filter(x=>!(x&&EZ_BAD_ID.test(String(x.id||'')))):a;
 anns=ok(anns);posts=ok(posts);votes=ok(votes);events=ok(events);notes=ok(notes);mine=ok(mine).filter(ezCounted);queue=ok(queue);allA=ok(allA).filter(ezCounted);transfers=ok(transfers);acks=ok(acks);reviews=ok(reviews);certs=ok(certs);sugs=ok(sugs);svs=ok(svs);resp=ok(resp);sessions=ok(sessions);motions=ok(motions);checks=ok(checks);ballots=ok(ballots);profs=ok(profs);intros=ok(intros);apos=ok(apos);minutes=ok(minutes);investments=ok(investments);bizProps=ok(bizProps);auditQs=ok(auditQs);resolutions=ok(resolutions);actionLog=ok(actionLog);agendas=ok(agendas);
 if(typeof polls!=='undefined'){polls=ok(polls);roster=ok(roster);reacts=ok(reacts);circles=ok(circles);circMem=ok(circMem);circPosts=ok(circPosts);msgs=ok(msgs)}
}
const EZ_MEMBER_PAGES=new Set(['experience','home','twin','ovMoney','ovProgress','ovServices','menu','nowpay','stm','rec','dcs','vote','resView','com','lib','voice','ppl','inb','cal','minutes','yr','myCerts','proDev','prof']);
function render(){
 ezScrub();
 const oldNav=document.querySelector('#workspaceSidebar .workspace-nav'),navTop=oldNav?oldNav.scrollTop:0;
 const isLeader=OFF(),groups=isLeader?roleWorkspaceGroups():[
  {label:'MEMBER',items:[['home','Overview','⌂'],['twin','My Twin','❖'],['nowpay','NowPay','₦'],['stm','My money','▤'],['inv','Investments','◈'],['shr','Shares','◇'],['rec','Transactions','⇄']]},
  {label:'INSTITUTION',items:[['dcs','Governance','▣'],['vote','Voting & motions','✓'],['resView','Resolutions & actions','§'],['com','Community','◎'],['lib','Knowledge library','▤'],['voice','Voice','◖'],['ppl','Member directory','♙']]},
  {label:'SERVICES',items:[['inb','Inbox','✉'],['cal','Calendar & events','▦'],['minutes','Meeting minutes','PDF'],['yr','My journey','▧'],['myCerts','My certificates','▧'],['proDev','Professional development','↗'],['prof','My account','⚙'],['experience','My badges','✦']]}
 ];
 const navGroups=compactNavigationGroups(groups);
 const current=pageMeta(groups),rawTitle=current[1].replace(/ · \d+$/,''),title=rawTitle.replace(/\b(membership|overview)\b/ig,'').replace(/\s{2,}/g,' ').replace(/^\s+|\s+$/g,'').replace(/^[·|–—-]+|[·|–—-]+$/g,'').trim();
 const routes={experience:experiencePage,badgeBoard:badgeBoardPage,accountEdit:accountEditPage,askOffice:askOfficePage,askThread:askThreadPage,officeInbox:officeInboxPage,officeThread:officeThreadPage,orgtwin:orgTwinPage,cioPortfolio:cioPortfolioPage,proDev,myCerts:myCertificatesPage,nowpay:nowPayPage,home,ovMoney,ovProgress,ovServices,inb,rec,shr,stm,cal,com,dcs:docs,prof,dash,workspace:()=>me.role==='admin'?adminWorkspaceOverview():me.role==='cfo'?cfoWorkspaceOverview():me.role==='secretary'?secretaryWorkspaceOverview():me.role==='auditor'?auditorWorkspaceOverview():cioWorkspaceOverview(),led:ledger,voice,vote:vting,twin:twinPage,ppl,inv:()=>me.role==='cio'?cioProposalsPage():inv(),lib,yr,off,mem,minutes:minutesPage,msg:messagesPage,mail:mailerPage,aud:auditQuestionsPage,cioInv:cioInvestmentsPage,finReport:financialReportingPage,cioReport:investmentReportingPage,certificates:certificatesPage,reviews:formalReviewsPage,memberMonitor:memberMonitoringPage,secretaryAttendance:secretaryAttendancePage,membershipNumbers:membershipNumbersPage,restoreMembers:restoreMembersPage,docTracking:documentTrackingPage,govEdit:governingEditorPage,cfoPreviousFunds:previousFundsPage,cfoAccounts:cfoAccountsPage,cfoStatements:cfoMemberStatementsPage,cfoCash:cfoCashPositionPage,cfoRecon:cfoReconPage,cfoBudget:cfoBudgetPage,cfoDividends:cfoDividendPage,cfoClose:cfoClosePage,cfoActions:cfoActionsPage,cfoOps:cfoOpsPage,cfoTreasury:cfoTreasuryPage,cfoPlanning:cfoPlanningPage,cfoPerf:cfoPerfPage,cfoActivity:cfoActivityPage,auditFinancial:auditFinancialPage,auditMembers:auditMembersPage,auditInvestments:auditInvestmentsPage,auditMeetings:auditMeetingsPage,auditGovernance:auditGovernancePage,agenda:agendaPage,schedule:schedulePage,absences:absenceReportPage,literacy:literacyPage,resumes:memberResumesPage,resolutions:resolutionsPage,resView:resolutionsViewPage,polls:pollsEntry,adminActions:adminActionsPage,adminNotices:adminNoticesPage,bizAdmin:()=>adminBizPage(),adminMembers:adminMembersPage,adminGovern:adminGovernPage,adminCerts:adminCertsPage,secMeetings:secMeetingsPage};

 // CORRECTED PERMISSION: NowPay is available to ordinary members, CFOs and Admins.
 const permitted=['askOffice','askThread','officeInbox','officeThread'].includes(tab)?true:tab==='nowpay'?true:tab==='aud'?true:(isLeader?(OVERVIEW_TABS.has(tab)||groups.some(g=>g.items.some(x=>x[0]===tab))):MEMBER_ONLY_TABS.has(tab));

 const content=tab==='menu'?menuPage(navGroups):tab.startsWith('of_')?officeDeskPage(tab.slice(3)):(permitted?(companyFundsCard(tab)+(routes[tab]||home)()):`<div class="workspace-page">${workspacePageIntro('ACCESS CONTROL','Page unavailable','This page is not included in the permissions assigned to your role. Use the navigation to open an authorised member feature.')}<div class="workspace-empty">Access to this destination is not available for your account.</div></div>`);
 show(`<div class="portal-layout"><section class="portal-main"><div class="portal-topbar"><div class="portal-brand"><img src="logo.jpg" alt="Ezervest"><span class="portal-brand-copy"><b>Ezervest</b><small>Digital Twin</small></span></div><div class="top-user header-actions">${typeof topMsgBtn==='function'?topMsgBtn():''}<button type="button" class="menu-toggle" aria-label="Open menu" id="workspaceMenuTrigger" aria-expanded="false" aria-controls="workspaceSidebar" onclick="toggleWorkspaceDrawer(true)"><span class="hamb">☰</span></button></div></div><div class="portal-content">${content}</div></section><div class="workspace-drawer-backdrop" id="workspaceBackdrop" aria-hidden="true" onclick="toggleWorkspaceDrawer(false)"></div>${sidebarMarkup(navGroups)}${bottomNav()}</div>`);
 /* Officer workspace pages get the shared office design (css/office.css); member pages do not. */
 if(isLeader&&!EZ_MEMBER_PAGES.has(tab))document.querySelector('.portal-content').classList.add('office');
 if($('ft'))ftc();if($('rmt'))rm();
 decorateIcons();
 ezKeepDrawer(navTop);
 if(tab==='checkin'&&typeof ckRecalc==='function')ckRecalc();
}

function menuPage(groups){
 const sections=groups.map(g=>`<section class="menu-page-section"><div class="menu-page-section-head"><span>${g.label}</span></div><div class="menu-page-grid">${g.items.map(t=>`<a href="#${t[0]}" class="menu-page-item" onclick="if(ezPlain(event)){goTab('${t[0]}');return false}"><span class="menu-page-icon">${t[2]}</span><span class="menu-page-copy"><b>${t[1]}</b></span></a>`).join('')}</div></section>`).join('');
 return `<section class="menu-page">${sections}<button type="button" class="drawer-signout" onclick="auth.signOut()">Sign Out</button></section>`;
}

function bottomNav(){if(!me)return '';const items=OFF()?BOTTOM_NAV.concat([['dash','Office','<rect x="3.5" y="7" width="17" height="12.5" rx="2.2"/><path d="M9 7V5.5A1.5 1.5 0 0 1 10.5 4h3A1.5 1.5 0 0 1 15 5.5V7"/><path d="M3.5 12.5h17"/>']]):BOTTOM_NAV;return `<nav class="bottom-nav" style="grid-template-columns:repeat(${items.length},minmax(0,1fr))" aria-label="${OFF()?'Member pages and office':'Member pages'}">${items.map(x=>`<a href="#${x[0]}" class="bottom-nav-item${tab===x[0]?' is-active':''}"${tab===x[0]?' aria-current="page"':''} onclick="if(ezPlain(event)){goTab('${x[0]}');return false}"><svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${x[2]}</svg><span>${x[1]}</span></a>`).join('')}</nav>`}

/* Accessible right-side workspace menu controls */
if(!window.__ezWorkspaceDrawerKeys){
 window.__ezWorkspaceDrawerKeys=true;
 document.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&workspaceDrawerOpen)toggleWorkspaceDrawer(false);
 });
     }

/* MEETING LINKS + WHATSAPP: a meeting's "Venue or meeting link" may hold a Google Meet (or Zoom/Teams) address; show it as a tappable Join button. WhatsApp buttons open the WhatsApp app (or WhatsApp Web on a computer). */
function meetParse(loc){const s=String(loc||'');const m=s.match(/(https?:\/\/[^\s<>"']+)|((?:meet\.google\.com|[a-z0-9-]+\.zoom\.us|zoom\.us|teams\.microsoft\.com|teams\.live\.com)\/[^\s<>"']+)/i);if(!m)return{text:s.trim(),url:'',label:''};let url=m[0].replace(/[.,;)]+$/,'');if(!/^https?:\/\//i.test(url))url='https://'+url;const rest=s.replace(m[0],'').replace(/\s{2,}/g,' ').replace(/^[\s:·\-–—]+|[\s:·\-–—]+$/g,'');const label=/meet\.google\.com/i.test(url)?'Join Google Meet':/zoom\.us/i.test(url)?'Join Zoom meeting':/teams\.(microsoft|live)\.com/i.test(url)?'Join Teams meeting':'Open meeting link';return{text:rest.replace(/^(google\s*meet|meet|zoom|teams|link|online)$/i,'').trim(),url,label}}
function meetWhere(loc,pin){const p=meetParse(loc);if(!p.url)return p.text?(pin?'📍 ':'')+esc(p.text):'';return(p.text?(pin?'📍 ':'')+esc(p.text)+' ':'')+`<a class="mv-join" href="${esc(p.url)}" target="_blank" rel="noopener noreferrer">${esc(p.label)}</a>`}
function waShare(text){const url='https://wa.me/?text='+encodeURIComponent(String(text||''));const standalone=(window.matchMedia&&matchMedia('(display-mode: standalone)').matches)||navigator.standalone;if(standalone){window.location.href=url;return}const w=window.open(url,'_blank','noopener');if(!w)window.location.href=url}

/* EXPECTED CONTRIBUTIONS. Change the rules here only. */
const EZ_SUB_FIRST_YEAR=2026;
const ezSave=m=>Math.min(50000,5000*(Math.floor(m/6)+1));
const ezSub=d=>Math.min(25000,5000*Math.max(1,d.getFullYear()-EZ_SUB_FIRST_YEAR+1));
const isCompany=m=>!!m&&(m.email||'').trim().toLowerCase()==='ezervest@gmail.com';
const ezCal=d=>ezSave(Math.max(0,(d.getFullYear()-2026)*12+d.getMonth()-6));
const ezStart=j=>new Date(j.getFullYear(),j.getMonth()+(j.getDate()>1?1:0),1);
/* SUBSCRIPTION. One calendar year at a time, with one exception: anyone already a member on 2 January 2027
   is not asked again until 2028. What they owed for 2026 covers 2027 too. */
const EZ_SUB_CARRY_CUTOFF=Date.parse('2027-01-03T00:00:00+03:00');
function ezSubStatus(A,j,n=new Date()){
  const y=n.getFullYear(),carried=y===2027&&j.getTime()<EZ_SUB_CARRY_CUTOFF,from=carried?2026:y,
    need=carried&&j.getFullYear()===2027?0:ezSub(new Date(from,0,1)),
    paid=A.filter(e=>e.type==='subscription'&&(j.getFullYear()===y||String(e.date)>=from+'-01-01')&&String(e.date)<(y+1)+'-01-01').reduce((v,e)=>v+(Number(e.amount)||0),0);
  return {need,paid,left:Math.max(0,need-paid),ok:paid>=need,carried,from,deadline:new Date(y,11,31)};
}
/* Each calendar month stands alone. Extra money is carried forward and only protects against a fine. */
function ezMonths(A,j,n=new Date()){
  const out=[],d=ezStart(j),S=A.filter(e=>e.type==='saving'&&e.date);
  let credit=0;
  for(let i=0;ym(d)<=ym(n)&&i<600;i++){
    const key=ym(d),req=ezCal(d),
      paid=S.filter(e=>{const m=e.date.slice(0,7);return i?m===key:m<=key}).reduce((v,e)=>v+(Number(e.amount)||0),0);
    const used=key<ym(n)&&paid<req/2?Math.min(credit,req-paid):0;
    credit+=Math.max(0,paid-req)-used;
    out.push({key,req,left:Math.max(0,req-paid),covered:paid+used,ahead:credit});
    d.setMonth(d.getMonth()+1);
  }
  return out;
}
function ezDue(A,j,n=new Date()){
  if(typeof me!=='undefined'&&isCompany(me))return {month:0,left:0,ahead:0};
  const r=ezMonths(A,j,n).pop()||{req:ezCal(n),left:0,ahead:0};
  return {month:r.req,left:r.left,ahead:r.ahead};
}
