/* DASHBOARD HUBS: Administrator, Secretary, Auditor and CIO home pages.
   Same pattern the CFO already uses: greeting, four key figures, then colour-coded dashboard tiles.
   Each tile opens its own uncluttered page (or an existing workspace page) with a "Dashboard" back button.
   Reads the same data and calls the same handlers as before (openRev, decide, closeRev, issueCert, revoke, expE, expM):
   no change to Firestore, rules, permissions or stored data. Styles are injected here so they work even if brand.css is cached. */
const HB_CSS=`
#app .hb-hero{position:relative;overflow:hidden;box-sizing:border-box;margin:0 0 16px;padding:22px 24px;border-radius:18px;color:#fff;background:linear-gradient(112deg,#071F4D 0%,#0D3990 74%,#1456C8 100%);box-shadow:0 8px 22px rgba(7,31,77,.18)}
#app .hb-hero:before{content:"";position:absolute;left:0;top:0;bottom:0;width:5px;background:#EDBB4A}
#app .hb-hero:after{content:"";position:absolute;right:-40px;top:-60px;width:180px;height:180px;border-radius:50%;background:rgba(255,255,255,.06)}
#app .hb-eyebrow{display:block;margin:0 0 6px;font:800 11px/1.3 -apple-system,"Segoe UI",Inter,Arial,sans-serif;letter-spacing:.12em;color:#EDBB4A!important}
#app .portal-content .hb-hero h2,#app .hb-hero h2{margin:0;color:#fff!important;font:700 clamp(22px,3vw,29px)/1.2 -apple-system,"Segoe UI",Inter,Arial,sans-serif;letter-spacing:-.01em}
#app .portal-content .hb-hero p,#app .hb-hero p{margin:6px 0 0;max-width:640px;color:rgba(255,255,255,.84)!important;font:400 14px/1.55 -apple-system,"Segoe UI",Inter,Arial,sans-serif}
#app .hb-hero-sub{padding:18px 22px}
#app .hb-label{margin:6px 2px 10px;font:800 11px/1.3 -apple-system,"Segoe UI",Inter,Arial,sans-serif;letter-spacing:.12em;color:#64748B}
#app .hb-grid{grid-template-columns:repeat(2,minmax(0,1fr))!important}
@media(min-width:1000px){#app .hb-grid{grid-template-columns:repeat(var(--hb-cols,3),minmax(0,1fr))!important}}
@media(max-width:999px){#app .hb-grid>.ez-tile:last-child:nth-child(odd){grid-column:1/-1;min-height:0}}
#app .hb-note{margin:4px 0 24px;padding:14px 16px;border-radius:14px;background:#F4F7FD;border:1px solid #E3E9F4;color:#475A7A;font:400 13px/1.55 -apple-system,"Segoe UI",Inter,Arial,sans-serif}
#app .hb-note b{color:#0F1F3D}
#app .hb-subhead{margin:0 0 12px}
#app .hb-back{appearance:none;display:inline-flex;align-items:center;gap:8px;min-height:40px;padding:9px 16px;border-radius:99px;background:#fff;border:1px solid #D5E0F5;color:#0D3990;font:700 13px/1 -apple-system,"Segoe UI",Inter,Arial,sans-serif;cursor:pointer;box-shadow:0 1px 2px rgba(15,31,61,.05)}
#app .hb-back:hover{background:#EEF3FD}
#app .hb-page{max-width:1100px}
#app .hb-card{box-sizing:border-box;margin:0 0 14px;padding:18px;background:#fff;border:1px solid #E3E9F4;border-radius:18px;box-shadow:0 1px 2px rgba(15,31,61,.04),0 6px 18px rgba(15,31,61,.05)}
#app .hb-card-h{display:flex;align-items:flex-start;justify-content:space-between;gap:12px;margin:0 0 10px}
#app .hb-card-h h3{margin:0;color:#0F1F3D;font:700 16px/1.3 -apple-system,"Segoe UI",Inter,Arial,sans-serif}
#app .hb-card-h p{margin:4px 0 0;color:#64748B;font:400 13px/1.5 -apple-system,"Segoe UI",Inter,Arial,sans-serif}
#app .hb-count{flex:none;min-width:28px;padding:5px 10px;border-radius:99px;background:#EAF1FF;color:#0D3990;font:800 12px/1 -apple-system,"Segoe UI",Inter,Arial,sans-serif;text-align:center}
#app .hb-count.warn{background:#FFF1D6;color:#8A5A00}
#app .hb-count.ok{background:#E5F6EA;color:#1F7A3A}
#app .hb-row{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:12px 0;border-top:1px solid #EEF2F9}
#app .hb-row:first-of-type{border-top:0}
#app .hb-row-main{min-width:0;flex:1}
#app .hb-row-main b{display:block;color:#0F1F3D;font:600 14px/1.35 -apple-system,"Segoe UI",Inter,Arial,sans-serif;overflow-wrap:anywhere}
#app .hb-row-main small{display:block;margin-top:2px;color:#64748B;font:400 12.5px/1.45 -apple-system,"Segoe UI",Inter,Arial,sans-serif;overflow-wrap:anywhere}
#app .hb-row-end{flex:none;display:flex;align-items:center;gap:8px;color:#0F1F3D;font:700 13px/1.2 -apple-system,"Segoe UI",Inter,Arial,sans-serif}
#app .hb-btn{appearance:none;min-height:38px;padding:8px 14px;border-radius:10px;border:1px solid #D5E0F5;background:#fff;color:#0D3990;font:700 13px/1 -apple-system,"Segoe UI",Inter,Arial,sans-serif;cursor:pointer}
#app .hb-btn.p{background:#0D3990;border-color:#0D3990;color:#fff}
#app .hb-btn:hover{filter:brightness(.97)}
#app .hb-empty{margin:4px 0 0;color:#64748B;font:400 13.5px/1.5 -apple-system,"Segoe UI",Inter,Arial,sans-serif}
#app .hb-chips{display:flex;flex-wrap:wrap;gap:8px}
#app .hb-chip{padding:6px 12px;border-radius:99px;background:#F1F5FB;border:1px solid #E3E9F4;color:#2B3B5C;font:600 12.5px/1.2 -apple-system,"Segoe UI",Inter,Arial,sans-serif}
#app .hb-bar{height:7px;margin:8px 0 0;border-radius:99px;background:#E8EEF8;overflow:hidden}
#app .hb-bar i{display:block;height:100%;border-radius:99px;background:linear-gradient(90deg,#1456C8,#0E8F7E)}
#app .hb-mini{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px;margin:0 0 14px}
@media(min-width:760px){#app .hb-mini{grid-template-columns:repeat(4,minmax(0,1fr))}}
#app .hb-mini>div{padding:14px 16px;background:#fff;border:1px solid #E3E9F4;border-radius:16px}
#app .hb-mini b{display:block;color:#0F1F3D;font:800 22px/1.2 -apple-system,"Segoe UI",Inter,Arial,sans-serif;overflow-wrap:anywhere}
#app .hb-mini span{display:block;margin-top:4px;color:#64748B;font:700 11px/1.3 -apple-system,"Segoe UI",Inter,Arial,sans-serif;letter-spacing:.06em;text-transform:uppercase}
#app .hb-links{display:grid;grid-template-columns:1fr;gap:10px;margin:0 0 14px}
@media(min-width:760px){#app .hb-links{grid-template-columns:repeat(2,minmax(0,1fr))}}
#app .hb-link{appearance:none;display:flex;align-items:center;gap:12px;width:100%;min-height:68px;padding:12px 14px;background:#fff;border:1px solid #E3E9F4;border-radius:16px;text-align:left;cursor:pointer;font:inherit;color:#0F1F3D;transition:transform .15s,border-color .15s,box-shadow .15s}
#app .hb-link:hover,#app .hb-link:focus-visible{transform:translateY(-1px);border-color:#0D3990;box-shadow:0 8px 20px rgba(15,31,61,.1);outline:none}
#app .hb-link-ic{flex:none;display:grid;place-items:center;width:40px;height:40px;border-radius:12px;background:#EAF1FF;color:#1456C8}
#app .hb-link-tx{flex:1;min-width:0}
#app .hb-link-tx b{display:block;font:700 14.5px/1.3 -apple-system,"Segoe UI",Inter,Arial,sans-serif}
#app .hb-link-tx small{display:block;margin-top:2px;color:#64748B;font:400 12.5px/1.4 -apple-system,"Segoe UI",Inter,Arial,sans-serif}
#app .hb-link-go{flex:none;color:#64748B;font-size:18px}
#app .hb-form{display:grid;gap:10px}
#app .hb-form select{width:100%;min-height:44px;padding:0 12px;border:1px solid #D5E0F5;border-radius:12px;background:#fff;color:#0F1F3D;font:500 14px -apple-system,"Segoe UI",Inter,Arial,sans-serif}
#app .portal-content .hb-page.hb-page.hb-page.hb-page.hb-page.hb-page.hb-page.hb-page.hb-page.hb-page .hb-btn{background:#fff!important;color:#0D3990!important;border:1px solid #D5E0F5!important;border-radius:10px!important}
#app .portal-content .hb-page.hb-page.hb-page.hb-page.hb-page.hb-page.hb-page.hb-page.hb-page.hb-page .hb-btn.p{background:#0D3990!important;color:#fff!important;border-color:#0D3990!important}
#app .portal-content .hb-page.hb-page.hb-page.hb-page.hb-page.hb-page.hb-page.hb-page.hb-page.hb-page .hb-back{background:#fff!important;color:#0D3990!important;border:1px solid #D5E0F5!important;border-radius:99px!important}
#app .portal-content .hb-page.hb-page.hb-page.hb-page.hb-page.hb-page.hb-page.hb-page.hb-page.hb-page .hb-link{background:#fff!important;color:#0F1F3D!important;border:1px solid #E3E9F4!important}
#app .portal-content .hb-page.hb-page.hb-page.hb-page.hb-page.hb-page.hb-page.hb-page.hb-page.hb-page .hb-form select{background:#fff!important;color:#0F1F3D!important}
@media(max-width:620px){#app .hb-hero{padding:18px 18px;border-radius:14px}#app .hb-card{padding:16px;border-radius:16px}#app .hb-row{align-items:flex-start;flex-wrap:wrap}}
`;
function hbStyles(){
 if(typeof document==='undefined')return '';
 if(typeof cfoEnsureStyles==='function')cfoEnsureStyles();/* supplies the shared .ez-kpi / .ez-tile / .ez-dgrid look */
 if(!document.getElementById('hb-css')){const st=document.createElement('style');st.id='hb-css';st.textContent=HB_CSS;document.head.appendChild(st)}
 return '';
}
const hbIc=(g,s)=>GI_P[g]?`<svg viewBox="0 0 24 24" width="${s||20}" height="${s||20}" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${GI_P[g]}</svg>`:g;
const hbMoney=v=>NF(v).replace(/^UGX\s*/,'');
function hbHub(o){
 hbStyles();
 const h=new Date().getHours(),g=h<12?'morning':h<17?'afternoon':'evening',nm=esc((me.name||'').trim().split(/\s+/)[0]||'');
 const kpi=(k,i)=>`<article class="ez-kpi kpi-${i+1}"><div class="ez-kpi-head"><span class="ez-kpi-icon" aria-hidden="true">${hbIc(k[0])}</span><span class="ez-kpi-label">${k[1]}</span></div><div class="ez-kpi-value">${k[4]?'<small class="ez-kpi-cur">UGX</small>':''}<span>${k[2]}</span></div><div class="ez-kpi-note">${k[3]}</div></article>`;
 const tile=(t,i)=>`<div class="ez-tile tone-${(i%6)+1}" role="button" tabindex="0" aria-label="Open ${t[2]}" onclick="goTab('${t[0]}')" onkeydown="if(event.key==='Enter'||event.key===' '){event.preventDefault();goTab('${t[0]}')}"><div class="ez-tile-top"><span class="ez-tile-icon" aria-hidden="true">${hbIc(t[1],22)}</span>${t[5]?`<em class="ez-tile-flag">${t[5]}</em>`:''}</div><div class="ez-tile-body"><span class="ez-tile-title">${t[2]}</span><strong class="ez-tile-stat">${t[3]}</strong><small class="ez-tile-cap">${t[4]}</small></div><div class="ez-tile-foot"></div></div>`;
 /* Office home: what is urgent, then key figures, then every workspace in one searchable list. */
 const urgent=o.tiles.filter(t=>t[5]);
 const row=t=>`<button type="button" class="wk-row" onclick="goTab('${t[0]}')"><i aria-hidden="true">${hbIc(t[1],20)}</i><span><b>${t[2]}</b><small>${t[4]}</small><em>${t[3]}</em></span><u aria-hidden="true">›</u></button>`;
 const alert=t=>`<button type="button" class="ac2-task" onclick="goTab('${t[0]}')"><i aria-hidden="true">${hbIc(t[1],22)}</i><span><b>${t[2]}</b><small>${t[5]}</small></span><u aria-hidden="true">›</u></button>`;
 const find=o.tiles.length>4?`<input type="search" class="wk-find" placeholder="Find a workspace" aria-label="Find a workspace" oninput="const q=this.value.trim().toLowerCase();this.parentNode.querySelectorAll('.wk-row').forEach(function(r){r.hidden=!r.textContent.toLowerCase().includes(q)});this.parentNode.querySelectorAll('.wk-group').forEach(function(x){x.hidden=!x.querySelector('.wk-row:not([hidden])')})">`:'';
 /* Two views (Today, Workspaces); workspaces are grouped by what they are for. */
 const groups=[['Communication',/announc|meeting|messag|communi/i],['People',/member|people|director/i],['Money and investment',/invest|financ|payment|portfolio|proposal|treasur|saving/i],['Governance and records',/./]];
 const seen=new Set(),parts=groups.map(x=>{const l=o.tiles.filter(t=>!seen.has(t)&&x[1].test(t[2]));l.forEach(t=>seen.add(t));return l.length?`<div class="wk-group"><h3 class="ac2-h">${x[0]}</h3><div class="wk-list">${l.map(row).join('')}</div></div>`:''}),sections=[1,2,3,0].map(i=>parts[i]).join('');
 const tab=window.hbView==='all'?'all':'today';
 const seg=(k,label)=>`<button type="button" data-k="${k}" aria-pressed="${tab===k}" onclick="hbShow(this)">${label}</button>`;
 return `<section class="hb-hero"><span class="hb-eyebrow">${o.eyebrow}</span><h2>Good ${g}${nm?', '+nm:''}</h2><p>${urgent.length?urgent.length+(urgent.length===1?' workspace needs':' workspaces need')+' your attention.':'Nothing is flagged for you right now.'}</p></section>
<div class="wk-seg" role="group" aria-label="Office view">${seg('today','Today')}${seg('all','Workspaces')}</div>
<div class="wk-block" data-view="today"${tab==='today'?'':' hidden'}>${urgent.length?`<h3 class="ac2-h">Needs attention</h3>${urgent.map(alert).join('')}`:''}<h3 class="ac2-h">At a glance</h3><section class="ez-kpis" aria-label="Key figures">${o.kpis.map(kpi).join('')}</section></div>
<div class="wk-block" data-view="all"${tab==='all'?'':' hidden'}>${find}${sections}</div>${o.note?`<p class="hb-note">${o.note}</p>`:''}`;
}
function hbBack(eyebrow,title,sub){hbStyles();return `<section class="hb-hero hb-hero-sub"><span class="hb-eyebrow">${eyebrow}</span><h2>${title}</h2><p>${sub}</p></section>`}
const hbCard=(title,sub,inner,badge,tone)=>`<section class="hb-card"><div class="hb-card-h"><div><h3>${title}</h3>${sub?`<p>${sub}</p>`:''}</div>${badge!==undefined&&badge!==''?`<span class="hb-count ${tone||''}">${badge}</span>`:''}</div>${inner}</section>`;
const hbRow=(t,s,end)=>`<div class="hb-row"><div class="hb-row-main"><b>${t}</b>${s?`<small>${s}</small>`:''}</div>${end?`<div class="hb-row-end">${end}</div>`:''}</div>`;
const hbEmpty=t=>`<p class="hb-empty">${t}</p>`;
const hbMini=l=>`<section class="hb-mini">${l.map(x=>`<div><b>${x[1]}</b><span>${x[0]}</span></div>`).join('')}</section>`;
const hbLinks=l=>`<div class="hb-links">${l.map(x=>`<button type="button" class="hb-link" onclick="goTab('${x[0]}')"><span class="hb-link-ic">${hbIc(x[1],20)}</span><span class="hb-link-tx"><b>${x[2]}</b><small>${x[3]}</small></span></button>`).join('')}</div>`;
const hbWhen=e=>e&&e.start&&e.start.toDate?e.start.toDate().toLocaleString('en-GB',{timeZone:'Africa/Kampala'})+' EAT':'';

/* ---------- Administrator ---------- */
function adminData(){
 const act=Object.values(members).filter(m=>m.status==='active'),n=new Date(),mo=k=>ym(new Date(n.getFullYear(),n.getMonth()-k,1)),has=(u,m)=>allA.some(e=>e.uid===u&&e.type==='saving'&&(e.date||'').startsWith(m));
 const sv=allA.filter(e=>e.type==='saving').reduce((a,e)=>a+(e.amount||0),0),sh=allA.filter(e=>e.type==='share').reduce((a,e)=>a+(e.shares||0),0);
 const un=act.filter(m=>!has(m.id,mo(0))),fl=act.filter(m=>m.joinedAt&&m.joinedAt.toDate&&n-m.joinedAt.toDate()>5.4e9&&!has(m.id,mo(1))&&!has(m.id,mo(2)));
 const apo=apos.filter(a=>a.status==='pending').length,openRev=reviews.filter(r=>r.status==='open').length;
 const docState=DOCS.map(d=>{const dn=new Set(acks.filter(a=>a.key===d[0]&&a.version===DV).map(a=>a.uid));return{key:d[0],name:d[1],done:act.length-act.filter(m=>!dn.has(m.id)).length,pending:act.filter(m=>!dn.has(m.id))}});
 const docsDone=docState.filter(d=>act.length&&d.done===act.length).length;
 return{act,sv,sh,un,fl,apo,openRev,docState,docsDone,open:queue.length+apo+fl.length+openRev};
}
function adminHub(){
 const d=adminData(),validCerts=certs.filter(c=>c.status==='valid').length;
 return hbHub({eyebrow:'OFFICER WORKSPACE · '+esc((me.role||'officer').toUpperCase()),sub:'Membership, finance, governance and pending actions in one place. Tap a dashboard to open it.',
  kpis:[['▥','Approved savings',hbMoney(d.sv),'Approved records',1],['♙','Active members',d.act.length.toLocaleString('en-US'),'Current membership'],['◇','Shares recorded',d.sh.toLocaleString('en-US'),'Approved share records'],['✓','Awaiting approval',queue.length.toLocaleString('en-US'),'Records in the queue']],
  tiles:[['adminActions','!','Action centre',d.open+' open','Approvals, apologies and reviews',d.open?d.open+' to do':''],
   ['adminMembers','♙','Members',d.act.length+' active','Participation and member tools',d.un.length?d.un.length+' no saving':''],
   ['adminGovern','▣','Governance',d.docsDone+'/'+DOCS.length+' confirmed','Confirmations and formal reviews',d.openRev?d.openRev+' open':''],
   ['adminCerts','▧','Certificates & exports',validCerts+' valid','Issue, revoke and export records',''],
   ['adminNotices','✦','Announcements',anns.length+' recent','Post notices to every member\'s home page',''],
   ['off','✓','Approvals & notices',queue.length+' waiting','Review submitted records',queue.length?'Review':''],
   ['cioInv','◈','Investments',investments.length+' records','Register and reporting','']]});
}
function adminActionsPage(){
 const d=adminData(),canRev=['secretary','admin'].includes(me.role),todo=[],clear=[];
 const item=(n,icon,title,why,tab)=>n?todo.push(`<button type="button" class="ac2-task" onclick="goTab('${tab}')"><i aria-hidden="true">${icon}</i><span><b>${title}</b><small>${why}</small></span><em>${n}</em><u aria-hidden="true">›</u></button>`):clear.push(title);
 item(queue.length,'✓','Approve records','Submitted records awaiting a decision','off');
 item(d.apo,'✉','Decide apologies','Meeting apologies pending','off');
 item(d.openRev,'▣','Open reviews','Formal reviews in progress','adminGovern');
 item(d.un.length,'◷','Savings follow-up','No approved saving this month','adminMembers');
 if(!d.fl.length)clear.push('Formal reviews');
 const n=todo.length+(d.fl.length?1:0);
 const review=d.fl.length?`<h3 class="ac2-h">Possible formal review</h3>`+hbCard('No saving for two months','Check for accepted explanations first.',d.fl.map(m=>hbRow(esc(m.name),'',canRev?`<button type="button" class="hb-btn p" onclick="openRev('${m.id}')">Open review</button>`:'')).join(''),d.fl.length,'warn'):'';
 return `<div class="hb-page ac2">${hbBack('OFFICER WORKSPACE','Action centre',n?n+(n===1?' item needs':' items need')+' your attention.':'You are all caught up.')}
${todo.length?`<h3 class="ac2-h">Priority</h3>${todo.join('')}`:''}
${review}
${clear.length?`<h3 class="ac2-h">All clear</h3><div class="ac2-ok">${clear.map(t=>`<div><i aria-hidden="true">✓</i>${t}</div>`).join('')}</div>`:''}</div>`;
}
function adminMembersPage(){
 const d=adminData();
 return `<div class="hb-page">${hbBack('EZERVEST · OFFICER WORKSPACE','Members','Participation this month and the tools to manage membership.')}
${hbMini([['Active members',d.act.length],['Approved savings',NF(d.sv)],['Shares recorded',d.sh.toLocaleString('en-US')],['No saving yet',d.un.length]])}
${hbCard('No approved saving yet this month','Members whose saving has not been approved for the current month.',d.un.length?`<div class="hb-chips">${d.un.map(m=>`<span class="hb-chip">${esc(m.name)}</span>`).join('')}</div>`:hbEmpty('Everyone is up to date.'),d.un.length,d.un.length?'warn':'ok')}
${hbLinks([['mem','♙','Member management','Approve, review and manage members'],['membershipNumbers','№','Membership numbers','Assign and check numbers'],['restoreMembers','↺','Restore member access','Approve accounts that were locked out'],['memberMonitor','◷','Member monitoring','Participation and compliance'],['ppl','◎','Member directory','Find and meet members']])}</div>`;
}
function adminGovernPage(){
 const d=adminData(),canRev=['secretary','admin'].includes(me.role),tot=d.act.length;
 const docs=d.docState.map(x=>hbRow(esc(x.name)+' <span style="color:#64748B;font-weight:600">'+x.done+'/'+tot+'</span>',x.pending.length?'Pending: '+x.pending.slice(0,3).map(m=>esc(m.name)).join(', ')+(x.pending.length>3?' and '+(x.pending.length-3)+' more':''):'All confirmed',`<span class="hb-count ${x.pending.length?'warn':'ok'}">${x.pending.length?x.pending.length+' pending':'Done'}</span>`)+`<div class="hb-bar" aria-hidden="true"><i style="width:${tot?Math.round(x.done*100/tot):0}%"></i></div>`).join('');
 const revs=reviews.length?reviews.map(r=>hbRow(esc(r.memberName)+' <span class="hb-count '+(r.status==='closed'?'ok':'warn')+'">'+esc(r.status)+'</span>','Notice: '+esc(r.notice)+(r.response?'<br>Response: '+esc(r.response):'')+(r.decision?'<br>Decision: '+esc(r.decision):'')+(r.appeal?'<br>Appeal: '+esc(r.appeal):''),canRev&&r.status==='open'?(r.decision?'':`<button type="button" class="hb-btn p" onclick="decide('${r.id}')">Record decision</button>`)+`<button type="button" class="hb-btn" onclick="closeRev('${r.id}')">Close</button>`:'')).join(''):hbEmpty('No formal reviews.');
 return `<div class="hb-page">${hbBack('EZERVEST · OFFICER WORKSPACE','Governance','Document confirmations and formal reviews.')}
${hbCard('Document confirmations','Version '+DV+' · members who have confirmed each governing document.',docs,d.docsDone+'/'+DOCS.length,d.docsDone===DOCS.length?'ok':'warn')}
${hbCard('Formal reviews','Notices, responses, decisions and appeals.',revs,reviews.length)}
${hbLinks([['dcs','▤','Governance documents','Read the approved Version '+DV+' documents'],['govEdit','☰','Edit governing documents','Update governing text (administrator)'],['docTracking','▣','Document acknowledgements','Per-member confirmation tracking'],['reviews','⚑','Formal reviews workspace','Full reviews register']].filter(x=>roleWorkspaceGroups().some(g=>g.items.some(i=>i[0]===x[0]))))}</div>`;
}
function adminCertsPage(){
 const act=Object.values(members).filter(m=>m.status==='active');
 const issue=isCertificateAdmin()?hbCard('Issue a certificate','Membership or shareholding certificate for an active member.',`<div class="hb-form"><select id="cu" aria-label="Member">${act.map(m=>`<option value="${m.id}">${esc(m.name)}</option>`).join('')}</select><select id="ck" aria-label="Certificate type"><option value="membership">Membership</option><option value="shares">Shareholding</option></select><button type="button" class="hb-btn p" onclick="issueCert()">Issue</button></div>`)+hbCard('Issued certificates','',certs.length?certs.map(c=>hbRow(esc(c.name)+' · '+esc(c.kind),esc(c.id)+' · '+esc(c.status),c.status==='valid'?`<button type="button" class="hb-btn" onclick="revoke('${c.id}')">Revoke</button>`:'')).join(''):hbEmpty('No certificates issued yet.'),certs.length):'';
 return `<div class="hb-page">${hbBack('EZERVEST · OFFICER WORKSPACE','Certificates & exports','Issue certificates and export records for reporting.')}${issue}
${hbCard('Exports','Download CSV files of the current records.',`<div class="hb-form"><button type="button" class="hb-btn p" onclick="expE()">Export records (CSV)</button><button type="button" class="hb-btn" onclick="expM()">Export members (CSV)</button></div>`)}</div>`;
}

/* ---------- Secretary ---------- */
function secretaryHub(){
 const upcoming=events.filter(e=>e.start&&e.start.toDate&&e.start.toDate()>new Date()),apo=apos.filter(a=>a.status==='pending').length,act=Object.values(members).filter(m=>m.status==='active').length;
 return hbHub({eyebrow:'OFFICE OF THE SECRETARY',sub:'Meetings, minutes, compliance and member communication. Tap a dashboard to open it.',
  kpis:[['▦','Upcoming meetings',upcoming.length,'On the calendar'],['PDF','Minutes uploaded',minutes.length,'In the records archive'],['♙','Active members',act.toLocaleString('en-US'),'Current membership'],['✉','Notices inbox',notes.length,'Your notices']],
  tiles:[['secMeetings','▦','Meetings',upcoming.length+' upcoming','Schedule, agendas and attendance',''],
   ['minutes','PDF','Minutes',minutes.length+' uploaded','Official records archive',''],
   ['absences','◷','Attendance & compliance',apo+' apologies','Absences and follow-ups',apo?apo+' waiting':''],
   ['resolutions','§','Resolutions & actions',motions.length+' motions','Decisions and follow-up',''],
   ['msg','✉','Communications',notes.length+' notices','Notices, email and WhatsApp',''],
   ['off','✓','Approvals & reviews',queue.length+' waiting','Administrative approvals',queue.length?'Review':'']]});
}
function secMeetingsPage(){
 const upcoming=events.filter(e=>e.start&&e.start.toDate&&e.start.toDate()>new Date()).sort((a,b)=>a.start.toDate()-b.start.toDate());
 return `<div class="hb-page">${hbBack('OFFICE OF THE SECRETARY','Meetings','Upcoming meetings and the tools to prepare them.')}
${hbLinks([['schedule','⏱','Schedule & send','Set date, time, venue and member alerts'],['agenda','☰','Meeting agendas','Prepare and share agendas'],['secretaryAttendance','☑','Attendance register','Record who attended'],['cal','▦','Calendar','All meetings and events']])}
${hbCard('Next scheduled meetings','',upcoming.length?upcoming.slice(0,8).map(e=>hbRow(esc(e.title),hbWhen(e)+' · '+(e.location?meetWhere(e.location):'Venue to be confirmed'))).join(''):hbEmpty('No upcoming meetings are scheduled.'),upcoming.length)}</div>`;
}

/* ---------- Auditor ---------- */
function auditHub(){
 const act=Object.values(members).filter(m=>m.status==='active'),open=auditQs.filter(q=>q.status!=='answered').length;
 return hbHub({eyebrow:'INDEPENDENT INTERNAL AUDIT',sub:'Read-only access. Review records and submit audit questions.',
  kpis:[['♙','Active members',act.length.toLocaleString('en-US'),'Membership register'],['▤','Approved entries',allA.length.toLocaleString('en-US'),'Financial records'],['◷','Pending entries',queue.length.toLocaleString('en-US'),'Not yet approved'],['?','Audit questions',open,'Open questions']],
  tiles:[['auditFinancial','▤','Financial records',allA.length+' approved','Latest approved and pending',queue.length?queue.length+' pending':''],
   ['auditMembers','♙','Membership register',act.length+' active','Read-only register',''],
   ['auditInvestments','◈','Investment register',investments.length+' records','Pipeline and holdings',''],
   ['auditMeetings','▦','Meetings & minutes',minutes.length+' minutes','Meetings and archive',''],
   ['auditGovernance','▣','Governance & decisions',motions.length+' motions','Votes, sessions and reviews',''],
   ['aud','?','Audit questions',open+' open','Ask and track questions',open?open+' open':'']]});
}

/* ---------- CIO ---------- */
function cioHub(){
 const live=investments.filter(x=>!['closed','declined'].includes(x.status)),total=live.reduce((a,x)=>a+(Number(x.amount)||0),0),needs=investments.filter(x=>x.status==='due-diligence').length;
 return hbHub({eyebrow:'CHIEF INVESTMENT OFFICER',sub:'Assess opportunities and prepare recommendations. Tap a dashboard to open it.',
  kpis:[['◈','Opportunities',investments.length,'Recorded'],['↗','Active pipeline',live.length,'Not closed or declined'],['▥','Pipeline value',hbMoney(total),'Indicative',1],['◷','Due diligence',needs,'In progress']],
  tiles:[['cioInv','◈','Investment pipeline',live.length+' active','Register and assess opportunities',needs?needs+' in review':''],
   ['inv','◇','Member proposals',bizProps.filter(x=>(x.status||'submitted')==='submitted').length+' new','Business ideas from members',bizProps.filter(x=>(x.status||'submitted')==='submitted').length?bizProps.filter(x=>(x.status||'submitted')==='submitted').length+' to review':''],
   ['cioReport','▥','Investment reporting','Reports','Performance and exports',''],
   ['polls','☑','Investment polls','Manage','Set up and close investment polls','']],
  note:'<b>Governance guardrails.</b> The CIO researches opportunities, prepares risk and return assessments and recommends action. Approval remains with the authority prescribed by the Constitution; no individual may commit funds or dispose of assets without documented approval.'});
}

/* Office home: switch between Today and Workspaces without redrawing the page. */
function hbShow(b){const k=b.getAttribute('data-k'),root=b.closest('.official-dashboard')||document;window.hbView=k;
 root.querySelectorAll('[data-view]').forEach(v=>v.hidden=v.getAttribute('data-view')!==k);
 root.querySelectorAll('.wk-seg button').forEach(x=>x.setAttribute('aria-pressed',x.getAttribute('data-k')===k))}
