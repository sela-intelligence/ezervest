/* COMMUNITY 2100: one standard layout for every page under Community. Load AFTER community.js and proposals.js.
   Only the look changes: the same data, field ids, buttons and save functions are used.
   To undo, remove the two "community-2100" lines from portal.html. */
(function(){
const SPACES=[['today','Today'],['biz','Proposals'],['book','Book club'],['circ','Circles'],['msg','Messages'],['lit','Literacy'],['me','My activity']];
const svg=p=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
const BACK=svg('<path d="M15 5l-7 7 7 7"/>'),GRID=svg('<rect x="4" y="4" width="6" height="6" rx="1.5"/><rect x="14" y="4" width="6" height="6" rx="1.5"/><rect x="4" y="14" width="6" height="6" rx="1.5"/><rect x="14" y="14" width="6" height="6" rx="1.5"/>');

/* ---- shared parts ---- */
function nav(){
 const list=SPACES.filter(s=>s[0]!=='biz'||cmCanSocial());
 return `<nav class="c21-nav" aria-label="Community"><div class="c21-bar"><button type="button" class="c21-back" onclick="cmSet('home')">${BACK}<span>Community</span></button><button type="button" class="c21-all" aria-expanded="false" aria-controls="c21grid" onclick="const g=document.getElementById('c21grid');g.hidden=!g.hidden;this.setAttribute('aria-expanded',!g.hidden)">${GRID}<span>${CM_LABEL[cmTab]||'All spaces'}</span></button></div>
<div class="c21-grid" id="c21grid" hidden>${list.map(([k,t])=>`<button type="button"${cmTab===k?' aria-current="page"':''} onclick="cmSet('${k}')"><span>${CM_TI[k]||''}</span>${t}</button>`).join('')}</div></nav>`;
}
const hero=(eye,title,sub,stats,act)=>`<header class="c21-hero"><p class="c21-eye">${eye}</p><h2>${title}</h2>${sub?`<p class="c21-lead">${sub}</p>`:''}${stats?`<dl class="c21-stats">${stats.map(([v,l])=>`<div><dt>${l}</dt><dd>${v}</dd></div>`).join('')}</dl>`:''}${act?`<button type="button" class="c21-act" onclick="${act[1]}">${act[0]}</button>`:''}</header>`;
const h3=(t,n)=>`<h3 class="c21-h">${t}${n===undefined?'':`<span>${n}</span>`}</h3>`;
const empty=(t,s)=>`<div class="c21-empty"><b>${t}</b><span>${s}</span></div>`;
const btn=(label,go,kind)=>`<button type="button" class="c21-btn ${kind||''}" onclick="${go}">${label}</button>`;
const person=(name,sub,right)=>`<div class="c21-who">${cmAv(name)}<div><b>${esc(name)}</b><small>${sub}</small></div>${right||''}</div>`;

/* ---- Today ---- */
cmToday=function(D,need){
 const row=(ic,t,sub,n,go)=>`<button type="button" class="c21-row" onclick="${go}"><span class="c21-ic">${CM_TI[ic]}</span><span class="c21-tx"><b>${t}</b><small>${sub}</small></span>${n?`<em>${n}</em>`:'<i aria-hidden="true">›</i>'}</button>`;
 let rows='';
 if(D.canV){
  rows+=row('today','Surveys',D.sv?'Takes about a minute each':'Nothing waiting',D.sv,"goTab('voice')");
  rows+=row('me','Votes and polls',D.vt?'Motions and polls need your vote':'Nothing open',D.vt,"goTab('vote')");
 }
 if(cmCanMsg())rows+=row('msg','Messages',D.unread?'New messages from members':'Talk privately with a member',D.unread,"cmSet('msg')");
 rows+=row('book','Next month’s book',D.my?'You have voted':D.canV&&D.rank.length?'Cast your vote':D.rank.length?'Votes so far':'Be first to suggest',0,"cmSet('book')");
 const w=D.ev?D.ev.start.toDate():null;
 return hero('Today',need?vcPlural(need,'thing')+' waiting':'All caught up',need?'Take a minute to clear these.':'Nothing needs you right now.')
 +h3('Needs your attention')+`<div class="c21-list">${rows}</div>`
 +h3('Coming up')+`<div class="c21-list"><button type="button" class="c21-row" onclick="goTab('cal')"><span class="c21-date" aria-hidden="true"><i>${w?w.toLocaleDateString('en-GB',{month:'short'}):'Next'}</i><b>${w?w.getDate():'–'}</b></span><span class="c21-tx"><b>${D.ev?esc(D.ev.title||'Next event'):'Nothing scheduled'}</b><small>Open the calendar</small></span><i aria-hidden="true">›</i></button></div>`;
};

/* ---- Library link ---- */
const norm=s=>String(s||'').toLowerCase().replace(/\s+by\s+.*$/,'').replace(/^(the|a|an)\s+/,'').replace(/[^a-z0-9]+/g,'');
const books=()=>typeof bookItems!=='undefined'&&bookItems?bookItems:[];
const inLib=t=>{const k=norm(t);return k?books().find(b=>norm(b.title||b.id)===k):null};
const libOpen=b=>b.url?`<a class="c21-btn ghost sm" href="${esc(b.url)}" target="_blank" rel="noopener">Open</a>`:btn('Read',`bookRead('${esc(b.id)}')`,'ghost sm');
let allLib=false;
window.c21MoreLib=()=>{allLib=!allLib;cmRe()};
function shelf(){
 const L=books(),show=allLib?L:L.slice(0,3);
 const rows=show.map(b=>`<div class="c21-lib"><span class="c21-ic">${CM_TI.book}</span><span class="c21-tx"><b>${esc(b.title||b.id)}</b><small>${esc(b.author||(b.url?'Web link':'PDF'))}</small></span>${libOpen(b)}${cmCanPost()?btn('Nominate',`c21Nominate('${esc(b.id)}')`,'sm'):''}</div>`).join('');
 const none=typeof bookErr!=='undefined'&&bookErr?'The Library could not be loaded.':typeof bookItems!=='undefined'&&bookItems===null?'Loading the Library…':'Nothing has been added to the Library yet.';
 return h3('From the Library',L.length)+(rows?`<div class="c21-list">${rows}</div>`:`<p class="c21-note">${none}</p>`)
 +(L.length>3?btn(allLib?'Show fewer':'Show all '+L.length,'c21MoreLib()','ghost wide'):'')+btn('Open the Library',"goTab('lib')",'ghost wide')
 +'<p id="book-msg" class="c21-note" role="status"></p>'+`<datalist id="c21lib">${L.map(b=>`<option value="${esc(b.title||b.id)}">`).join('')}</datalist>`;
}
const toForm=id=>setTimeout(()=>{const e=document.getElementById(id);if(e)e.scrollIntoView({block:'start'})},80);
/* from a Library book or a Book club card: open the right form with the title filled in */
function start(kind,title){
 if(tab!=='com')goTab('com');
 if(cmTab!=='book')cmSet('book');else cmSave();
 cmCmp=kind;if(kind==='refl')cmD.rt=title;else cmD.bt=title;
 cmNoSave=true;render();toForm(kind==='refl'?'c21rform':'c21sform');
}
const titleOf=id=>{const b=books().find(x=>x.id===id),p=posts.find(x=>x.id===id);return b?b.title||b.id:p?p.title:''};
window.c21Reflect=id=>start('refl',titleOf(id));
window.c21Nominate=id=>{const b=books().find(x=>x.id===id);if(b)cmD.ba=b.author||'';start('book',titleOf(id))};

/* ---- Book club ---- */
cmBook=function(D){
 const top=D.rank[0]?D.rank[0].n:0,mx=Math.max(1,top),month=(k,m)=>new Date(Number(k.slice(0,4)),Number(k.slice(5,7))-1,1).toLocaleDateString('en-GB',{month:m,year:'numeric'});
 const total=D.rank.reduce((a,x)=>a+x.n,0);bookWatch();const open=cmCmp==='book',can=cmCanPost();
 const win=D.win?`<div class="c21-card c21-win"><p class="c21-tag">Book of the month · ${esc(month(D.cur,'long'))}</p><b>${esc(D.win.p.title)}</b><small>${D.win.p.body?esc(D.win.p.body)+' · ':''}won with ${vcPlural(D.win.n,'vote')}</small><div class="c21-foot">${inLib(D.win.p.title)?libOpen(inLib(D.win.p.title)):btn('Find in Library',"goTab('lib')",'ghost sm')}${can?btn('Reflect',`c21Reflect('${D.win.p.id}')`,'sm'):''}</div></div>`:'';
 const list=D.rank.map((x,i)=>{const mine=D.my&&D.my.target===x.p.id;return `<article class="c21-card${mine?' is-mine':''}"><div class="c21-who"><span class="c21-pos">${i+1}</span><div><b>${esc(x.p.title)}</b><small>${x.p.body?esc(x.p.body)+' · ':''}suggested by ${esc(x.p.name)}</small></div>${i===0&&x.n?'<span class="c21-chip">Leading</span>':''}</div><div class="c21-meter" aria-hidden="true"><i style="width:${Math.round(x.n*100/mx)}%"></i></div><div class="c21-foot"><small>${vcPlural(x.n,'vote')}</small>${inLib(x.p.title)?libOpen(inLib(x.p.title)):''}${D.canV?(mine?'<span class="c21-chip gold">Your vote</span>':btn('Vote',`vb('${x.p.id}','${D.mo}')`,'sm')):''}</div></article>`}).join('');
 const form=can&&open?`<section class="c21-card c21-form" id="c21sform"><h3>Suggest a book</h3><label for="sgt">Book title</label><input id="sgt" maxlength="150" list="c21lib" value="${esc(cmD.bt)}"><label for="sgb">Author and why (optional)</label><input id="sgb" maxlength="150" value="${esc(cmD.ba)}"><div class="c21-foot">${btn('Cancel',"cmCmp='';cmRe()",'ghost')}${btn('Suggest this book',`sugg('${D.mo}')`)}</div><div id="cmbm" class="msg" role="status"></div></section>`:'';
 return hero('Book club',month(D.mo,'long'),D.canV?'Vote for one book. Tap another to change your vote.':'Members vote for next month’s book.',[[D.rank.length,'Nominated'],[total,'Votes'],[D.my?'Yes':'No','You voted']],can&&!open&&['Suggest a book',"cmCmp='book';cmRe()"])
 +form+'<div id="cmvm" class="msg" role="status"></div>'+win+h3('Nominations',D.rank.length)+(list||empty('No books yet','Suggest the first book for the circle to vote on.'))+shelf()+reflections(D);
};

/* ---- Reflections ---- */
cmRefCard=function(p){
 const R=reacts.filter(r=>r.post===p.id),my=R.find(r=>r.uid===U.uid),cs=posts.filter(c=>c.kind==='comment'&&c.parent===p.id).sort((a,b)=>cmMs(a)-cmMs(b)),open=cmOpen===p.id,soc=cmCanSocial();
 const fresh=cmFa.likes.filter(r=>r.post===p.id).length+cmFa.comments.filter(c=>c.parent===p.id).length;
 const rx=CM_RX.map(r=>{const n=R.filter(x=>x.kind===r[0]).length,on=my&&my.kind===r[0];return `<button type="button" class="c21-rx${on?' on':''}" aria-pressed="${!!on}" aria-label="${r[2]}${n?', '+n:''}"${soc?` onclick="cmReact('${p.id}','${r[0]}')"`:' disabled'}><span aria-hidden="true">${r[1]}</span><b>${r[2]}</b>${n?`<em>${n}</em>`:''}</button>`}).join('');
 return `<article class="c21-card">${person(p.name,when(p),fresh?`<span class="c21-chip gold">${fresh} new</span>`:'')}<p class="c21-book">${CM_TI.book}<span>${esc(p.title)}</span></p><p class="c21-text">${esc(p.body)}</p><div class="c21-rxs" role="group" aria-label="Reactions">${rx}</div><button type="button" class="c21-more" aria-expanded="${open}" onclick="cmToggle('${p.id}')">${cs.length?vcPlural(cs.length,'comment'):(soc?'Add a comment':'No comments yet')}<i aria-hidden="true">${open?'▴':'▾'}</i></button>${open?cmThreadBox(p,cs):''}</article>`;
};
let allRefl=false;
window.c21MoreRefl=()=>{allRefl=!allRefl;cmRe()};
function reflections(D){
 cmFa=cmRefAct(cmFreshSince);const fn=cmFa.likes.length+cmFa.comments.length;
 const all=D.refl,list=cmFilter==='mine'?D.myR:all,show=list.slice(0,allRefl?30:3),can=cmCanPost(),open=cmCmp==='refl';
 const form=can&&open?`<section class="c21-card c21-form" id="c21rform"><h3>Share your reflection</h3><p>Key lessons from what you read and how you will apply them.</p><label for="rfa">Book title</label><input id="rfa" maxlength="150" list="c21lib" value="${esc(cmD.rt)}"><label for="rfb">Your reflection</label><textarea id="rfb" rows="4" maxlength="1500" oninput="vcCount('rfb','rfc',1500)">${esc(cmD.rb)}</textarea><small id="rfc" class="c21-count">${cmD.rb.length} / 1500</small><div class="c21-foot">${btn('Cancel',"cmCmp='';cmRe()",'ghost')}${btn('Share with members','refl()')}</div><div id="cm" class="msg" role="status"></div></section>`:'';
 const tabs=can?`<div class="c21-seg" role="group" aria-label="Filter reflections">${[['all','All',all.length],['mine','Mine',D.myR.length]].map(([k,t,n])=>`<button type="button" aria-pressed="${cmFilter===k}" onclick="cmFilt('${k}')">${t} <span>${n}</span></button>`).join('')}</div>`:'';
 return `<div id="c21refl">${h3('Reflections',fn?fn+' new':all.length)}</div>`
 +(can&&!open?btn('Share a reflection',"cmCmp='refl';cmRe()",'wide'):'')+form+(all.length?tabs:'')
 +(show.length?show.map(cmRefCard).join(''):empty('No reflections yet','Be the first to share a lesson.'))
 +(list.length>3?btn(allRefl?'Show fewer':'Show all '+Math.min(30,list.length),'c21MoreRefl()','ghost wide'):'');
}

/* ---- Study circles ---- */
cmCirc=function(D){
 const soc=cmCanSocial();
 if(cmCircle){const c=circles.find(x=>x.id===cmCircle);if(c)return cmCircView(c);cmCircle=''}
 const lead=D.rank[0]?D.rank[0].p.title:'',mineN=circles.filter(c=>cmIn(c.id)).length;
 const form=soc&&cmCNew?`<section class="c21-card c21-form"><h3>Start a study circle</h3><p>Read a book together and talk about it with members who join.</p><label for="cmcb">Book</label><input id="cmcb" data-d="1" maxlength="150" placeholder="${esc(lead||'Book title')}" value="${esc(cmD.x.cmcb||'')}"><label for="cmca">What will you focus on? (optional)</label><textarea id="cmca" data-d="1" rows="2" maxlength="300">${esc(cmD.x.cmca||'')}</textarea><div class="c21-foot">${btn('Cancel','cmCNew=false;cmRe()','ghost')}${btn('Start circle','cmCircNew()')}</div><div id="cmcm" class="msg" role="status"></div></section>`:'';
 const list=circles.map(c=>{const ms=cmMembersOf(c.id),inn=cmIn(c.id),np=circPosts.filter(p=>p.circle===c.id).length,un=inn?cmCircUn(c.id):0;
  return `<article class="c21-card"><div class="c21-who"><span class="c21-ic">${CM_TI.book}</span><div><b>${esc(c.book)}</b><small>Started by ${esc(c.name)}</small></div>${un?`<span class="c21-chip gold">${un} new</span>`:inn?'<span class="c21-chip">Joined</span>':''}</div>${c.about?`<p class="c21-text">${esc(c.about)}</p>`:''}<div class="c21-foot"><span class="c21-avs" aria-hidden="true">${ms.slice(0,5).map(m=>cmAv(m.name)).join('')}</span><small>${vcPlural(ms.length,'member')} · ${vcPlural(np,'message')}</small>${btn(inn?'Open':'View',`cmCircOpen('${c.id}')`,inn?'sm':'ghost sm')}</div></article>`}).join('');
 return hero('Study circles','Learn together','Small groups reading and learning together.',[[circles.length,'Circles'],[mineN,'Joined'],[circPosts.length,'Messages']],soc&&!cmCNew&&['Start a study circle','cmCNew=true;cmRe()'])
 +form+h3('All circles',circles.length)+(list||empty('No study circles yet','Start the first one.'));
};
cmCircView=function(c){
 const ms=cmMembersOf(c.id),inn=cmIn(c.id),ps=circPosts.filter(p=>p.circle===c.id).sort((a,b)=>cmMs(a)-cmMs(b)),soc=cmCanSocial();
 if(inn&&ps.length)cmSs('c_'+c.id,cmMs(ps[ps.length-1]));
 return hero('Study circle',esc(c.book),`${c.about?esc(c.about)+' ':''}Started by ${esc(c.name)}.`,[[ms.length,'Members'],[ps.length,'Messages']],soc&&!inn&&['Join circle',`cmCircJoin('${c.id}',false)`])
 +`<button type="button" class="c21-link" onclick="cmCircle='';cmRe();jumpTop()">‹ All circles</button><div id="cmcj" class="msg" role="status"></div>`
 +h3('Members',ms.length)+`<div class="c21-pills">${ms.map(m=>`<span>${cmAv(m.name)}${esc(m.name)}</span>`).join('')}</div>`
 +h3('Discussion',ps.length)+(ps.length?`<div class="c21-list c21-feed">${ps.map(p=>`<div>${person(p.name,when(p))}<p class="c21-text">${esc(p.body)}</p></div>`).join('')}</div>`:empty('No messages yet','Say hello to the circle.'))
 +(inn?cmComposer('cmcp_'+c.id,'Share a thought with the circle','cmCircPost(\''+c.id+'\')','cmcpm','Send')+`<button type="button" class="c21-link danger" onclick="cmCircJoin('${c.id}',true)">Leave circle</button>`:soc?'<p class="c21-note">Join the circle to take part in the discussion.</p>':'');
};

/* ---- My activity ---- */
cmMe=function(D){
 const nSv=svs.length,aSv=resp.filter(r=>r.uid===U.uid).length,vt=ballots.length+pollBallots.filter(b=>b.uid===U.uid).length;
 const bar=(label,val,p)=>`<div class="c21-metric"><p><span>${label}</span><b>${val}</b></p><div class="c21-meter" aria-hidden="true"><i style="width:${Math.round(Math.max(0,Math.min(1,p))*100)}%"></i></div></div>`;
 return hero('My activity',vcPlural(D.bd.length,'badge'),'Earned from reading, saving and attendance.')
 +h3('Progress')+`<div class="c21-list">${bar('Reading streak (months)',D.st,D.st/12)}${bar('Reflections shared',D.myR.length,D.myR.length/12)}${bar('Surveys answered',aSv+' of '+nSv,nSv?aSv/nSv:0)}${bar('Votes cast',vt,motions.length?ballots.length/motions.length:0)}</div>`
 +h3('Badges',D.bd.length)+(D.bd.length?`<div class="c21-badges">${D.bd.map(b=>`<div><span aria-hidden="true">${b[0]}</span><b>${esc(b[1])}</b></div>`).join('')}</div>`:empty('No badges yet','Record a month of reading, save regularly or attend meetings.'));
};

/* ---- Financial Literacy ---- */
cmLit=function(){
 cmLitLoad();
 if(cmLitS===undefined)return hero('Free · open to everyone','Financial Literacy','Loading sessions…');
 const {up,past}=cmLitSplit(),view=cmLitView||(up.length||!past.length?'up':'past');
 const date=x=>{const d=new Date(x.date+'T00:00:00');return isNaN(d)?'<span class="c21-date"></span>':`<span class="c21-date" aria-hidden="true"><i>${d.toLocaleDateString('en-GB',{month:'short'})}</i><b>${d.getDate()}</b></span>`};
 const meta=x=>[cmLitDate(x),x.time&&esc(x.time),x.presenter&&esc(x.presenter)].filter(Boolean).join(' · ');
 const upCard=(x,i)=>`<article class="c21-card${i?'':' is-next'}">${i?'':`<p class="c21-tag">Next session · ${cmLitIn(x)}</p>`}<div class="c21-who">${date(x)}<div><b>${esc(x.title)}</b><small>${meta(x)}</small></div></div>${x.topic?`<p class="c21-text">${esc(x.topic)}</p>`:''}<a class="c21-btn${i?' ghost':''} wide" href="literacy.html" target="_blank" rel="noopener">Register for free</a></article>`;
 const pastCard=x=>{const open=cmLitOpen===x.id;return `<article class="c21-card"><button type="button" class="c21-who c21-open" aria-expanded="${open}" onclick="cmLitOpenToggle('${esc(x.id)}')">${date(x)}<span><b>${esc(x.title)}</b><small>${meta(x)}</small></span><i aria-hidden="true">${open?'▴':'▾'}</i></button>${open?`${x.topic?`<p class="c21-text"><strong>${esc(x.topic)}</strong></p>`:''}<p class="c21-text c21-notes">${x.notes&&x.notes.trim()?esc(x.notes.trim()):'No notes were added for this session.'}</p>`:''}</article>`};
 const seg=`<div class="c21-seg" role="group" aria-label="Sessions">${[['up','Upcoming',up.length],['past','Previous',past.length]].map(([k,t,n])=>`<button type="button" aria-pressed="${view===k}" onclick="cmLitSet('${k}')">${t} <span>${n}</span></button>`).join('')}</div>`;
 return hero('Free · open to everyone','Financial Literacy','Sessions on saving, investing and building generational wealth.',[[up.length,'Upcoming'],[past.length,'Held'],[past.filter(x=>x.notes&&x.notes.trim()).length,'With notes']])
 +(cmLitErr?`<p class="c21-note">${esc(cmLitErr)}</p>`:'')+seg
 +(view==='up'?(up.length?up.map(upCard).join(''):empty('No upcoming sessions yet','New sessions are announced regularly.')):(past.length?past.map(pastCard).join(''):empty('No previous sessions yet','Notes appear here after each session.')));
};

/* Reflections now live on the Book club page: every old "Reflections" button lands there. */
const baseSet=cmSet;
cmSet=function(t){
 const toRefl=t==='refl';if(toRefl)t='book';
 if(t==='book'&&cmTab!=='book'){cmFreshSince=cmSg('refl');cmMarkRefl();allRefl=false;allLib=false}
 baseSet(t);if(toRefl)toForm('c21refl');
};
window.c21LibraryChanged=()=>{const a=document.activeElement;if(tab==='com'&&cmTab==='book'&&!(a&&/INPUT|TEXTAREA/.test(a.tagName)))render()};

/* ---- page frame ---- */
const base=com;
com=function(){
 let h=base.apply(this,arguments);
 if(!h.includes('cx-page'))return h.replace('class="vc cm cx cx-home"','class="cm mv c30"');
 h=h.replace(/<nav class="cq-dock"[\s\S]*?<\/nav>/,()=>nav());
 /* Proposals and Messages keep their working forms; they get the same frame and header */
 if(cmTab==='biz')return h.replace('class="vc cm cx cx-page"','class="vc cm cx cx-page c21 c21-keep mv"').replace(/<div class="cm-head t bz-head">[\s\S]*?<\/div>/,()=>hero('Business proposal','Bring a business idea to Ezervest','Complete the Business Model Canvas. The Investment Officer will review it.'));
 if(cmTab==='msg')return h.replace('class="vc cm cx cx-page"','class="vc cm cx cx-page c21-msg"');
 return h.replace('class="vc cm cx cx-page"','class="cm c21 mv"');
};
})();

/* ===== Community homepage, 2100: orbital command centre ===== */
(function(){
cmHome=function(D,need){
 const soc=cmCanSocial(),me_=typeof me!=='undefined'&&me?me:{},first=esc(String(me_.name||'').trim().split(/\s+/)[0]||''),month=ym(new Date());
 const nodes=[soc&&['biz','Proposals',0,"cmSet('biz')"],['book','Book club',D.al.refl,"cmSet('book')"],['circ','Circles',D.al.circ,"cmSet('circ')"],['msg','Messages',D.al.msg,"cmSet('msg')"],['dir','Members',0,"goTab('ppl')"],['lit','Literacy',0,"cmSet('lit')"],['me','My activity',0,"cmSet('me')"]].filter(Boolean);
 const at=n=>{const a=n/nodes.length*2*Math.PI-Math.PI/2;return [(50+37*Math.cos(a)).toFixed(2),(48+37*Math.sin(a)).toFixed(2)]};
 const steps=[D.canV&&(D.my||D.rank.length)&&['Vote on a book',!!D.my,"cmSet('book')"],soc&&['Share a reflection',D.myR.some(p=>p.month===month),"cmSet('refl')"],soc&&['Join a study circle',circles.some(c=>cmIn(c.id)),"cmSet('circ')"]].filter(Boolean);
 const done=steps.filter(x=>x[1]).length,pct=steps.length?Math.round(done*100/steps.length):100;
 const R=46,C=2*Math.PI*R;
 const today=new Date().toLocaleDateString('en-GB',{weekday:'long',day:'numeric',month:'long'});
 const feed=[D.ev&&['today',esc(D.ev.title||'Next event'),'Next event · open the calendar',"goTab('cal')"],
  ['book','Book club',D.win?'Reading: '+esc(D.win.p.title):D.my?'You have voted':D.rank.length?vcPlural(D.rank.length,'book')+' to vote on':'Suggest a book',"cmSet('book')"],
  ['lit','Financial Literacy',cmLitSub(),"cmSet('lit')"],
  cmCanMsg()&&['msg','Messages',D.unread?vcPlural(D.unread,'unread conversation'):'You are up to date',"cmSet('msg')"]].filter(Boolean);
 const voice=soc?D.refl.filter(p=>p.uid!==(typeof U!=='undefined'&&U&&U.uid)).sort((a,b)=>cmMs(b)-cmMs(a))[0]:null;
 return `<header class="c30-hero"><p class="c30-date">Community · ${today}</p><h1>${first?'Hello, '+first:'Community'}</h1><p class="c30-lead">${need?vcPlural(need,'thing')+' waiting for you.':'You are all caught up.'}</p><button type="button" onclick="cmSet('today')">${need?'Review now':'Open Today'}</button></header>
<section class="c30-sky">
<div class="c30-stage"><svg class="c30-orbits" viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="48" r="37"/></svg>
<button type="button" class="c30-core" onclick="cmSet('today')" aria-label="${need?need+' waiting for you':'All clear'}. Open Today"><b>${need||'✓'}</b><small>${need?'waiting':'all clear'}</small></button>
${nodes.map((s,n)=>`<button type="button" class="c30-node${s[2]?' live':''}" style="left:${at(n)[0]}%;top:${at(n)[1]}%" onclick="${s[3]}"><span>${CM_TI[s[0]]}${s[2]?`<em aria-label="${s[2]} new">${s[2]}</em>`:''}</span><small>${s[1]}</small></button>`).join('')}</div>
<dl class="c30-read">${[[D.refl.length,'Reflections'],[circles.length,'Circles'],steps.length?[pct+'%','Your month']:[D.rank.length,'Books']].map(([v,l])=>`<div><dt>${l}</dt><dd>${v}</dd></div>`).join('')}</dl>
</section>
${steps.length?`<section class="c30-panel"><h2>Your month<span>${done} of ${steps.length}</span></h2><div class="c30-steps">${steps.map(([t,ok,go])=>`<button type="button" class="${ok?'ok':''}" onclick="${go}"><i aria-hidden="true">${ok?'✓':''}</i><b>${t}</b><em>${ok?'Done':'Start ›'}</em></button>`).join('')}</div></section>`:''}
<section class="c30-panel"><h2>Happening now</h2><div class="c30-feed">${feed.map(([ic,t,s,go])=>`<button type="button" onclick="${go}"><span>${CM_TI[ic]}</span><b>${t}<small>${s}</small></b><i aria-hidden="true">›</i></button>`).join('')}</div></section>
${voice?`<section class="c30-panel c30-voice"><h2>From the community</h2><p class="who">${esc(voice.name||'A member')} · ${esc(voice.title||'')}</p><blockquote>${esc(voice.body||'')}</blockquote><button type="button" onclick="cmSet('refl')">Read and reply</button></section>`:''}`;
};
})();
