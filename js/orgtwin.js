/* ORGANISATION TWIN: officer-only, READ-ONLY picture of the whole organisation.
   It only reads what refresh() has already loaded for the signed-in role: no extra database reads, no writes,
   no schema or rules changes. Every "check" is a fixed rule over real records (not AI, not a forecast). */
let otSec='overview',otArea='all',otLoadedAt=null;
const OT_SECS=[['overview','Overview'],['people','People'],['money','Money'],['governance','Governance'],['activity','Activity']];
const otMs=v=>v&&v.toMillis?v.toMillis():v&&v.toDate?v.toDate().getTime():typeof v==='string'&&/^\d{4}-\d\d-\d\d/.test(v)?new Date(v.slice(0,10)+'T12:00:00+03:00').getTime():0;
const otDate=ms=>ms?new Date(ms).toLocaleDateString('en-GB',{timeZone:'Africa/Kampala',day:'numeric',month:'short',year:'numeric'}):'No date';
const otName=u=>u&&members[u]&&members[u].name?members[u].name:u&&U&&u===U.uid?(me.name||'You'):'Not recorded';
const otCan=t=>canAccessTab(t);
/* Who may see which records follows firestore.rules: CFO and CIO only receive their own acknowledgements, reviews and apologies. */
const otOversight=()=>['admin','secretary','auditor'].includes(me.role);

function otData(){
 const all=Object.values(members),act=all.filter(m=>m.status==='active'),now=new Date(),t0=ymd(now);
 const sum=(type,f)=>allA.filter(e=>e.type===type&&(!f||f(e))).reduce((a,e)=>a+(Number(type==='share'?e.shares:e.amount)||0),0);
 const months=[];for(let k=11;k>=0;k--){const d=new Date(now.getFullYear(),now.getMonth()-k,1),m=ym(d),inM=e=>String(e.date||'').startsWith(m);
  months.push({key:m,label:d.toLocaleDateString('en-GB',{month:'short'}),saving:sum('saving',inM),subscription:sum('subscription',inM)})}
 const open=actionLog.filter(a=>a.status==='open').sort((a,b)=>String(a.due||'').localeCompare(String(b.due||'')));
 const overdue=open.filter(a=>a.due&&a.due<t0);
 const stale=queue.filter(e=>otMs(e.createdAt)&&now-otMs(e.createdAt)>7*864e5);
 const m0=ym(now),m1=ym(new Date(now.getFullYear(),now.getMonth()-1,1)),m2=ym(new Date(now.getFullYear(),now.getMonth()-2,1));
 const has=(u,m)=>allA.some(e=>e.uid===u&&e.type==='saving'&&String(e.date||'').startsWith(m));
 const lapsed=act.filter(m=>m.joinedAt&&m.joinedAt.toDate&&now-m.joinedAt.toDate()>5.4e9&&!has(m.id,m0)&&!has(m.id,m1)&&!has(m.id,m2));
 const reversed=new Set(allA.map(e=>e.reverses).filter(Boolean)),seen={};
 allA.forEach(e=>{if(!['saving','subscription','share','fine','dividend'].includes(e.type)||e.reverses||reversed.has(e.id))return;
  const k=[e.uid,e.type,e.type==='share'?e.shares:e.amount,e.date,e.detail||''].join('|');(seen[k]=seen[k]||[]).push(e)});
 const dupes=Object.values(seen).filter(g=>g.length>1);
 const offices=[['admin','Administrator'],['secretary','Secretary'],['cfo','Chief Financial Officer'],['auditor','Auditor'],['cio','Chief Investment Officer']].map(([r,label])=>({r,label,holders:act.filter(m=>m.role===r)}));
 const vacant=offices.filter(o=>o.r!=='admin'&&!o.holders.length);
 const past=events.filter(e=>{const s=otMs(e.start);return e.type!=='event'&&s&&s<now.getTime()&&now-s<90*864e5&&/meeting/i.test((e.type||'')+' '+(e.title||''))});
 const noMinutes=past.filter(e=>!minutes.some(m=>m.meetingDate===ymd(new Date(otMs(e.start)))));
 const next=events.filter(e=>otMs(e.start)>now.getTime()).sort((a,b)=>otMs(a.start)-otMs(b.start))[0]||null;
 return{all,act,months,open,overdue,stale,lapsed,dupes,offices,vacant,noMinutes,next,saving:sum('saving'),subscription:sum('subscription'),shares:sum('share'),fine:sum('fine'),dividend:sum('dividend')};
}

function otChecks(d){
 const out=[],add=(level,title,why,tab,label)=>out.push({level,title,why,tab,label});
 if(membersLoadError)add('high','Member register did not load','Figures about members are incomplete ('+esc(membersLoadError)+').');
 if(d.overdue.length)add('high',vcPlural(d.overdue.length,'action')+' past the due date','Open actions whose due date is before today.',me.role==='secretary'?'resolutions':'resView','View actions');
 if(d.stale.length)add('high',vcPlural(d.stale.length,'record')+' pending for over 7 days','Submitted more than a week ago and not yet approved or rejected.','off','Review');
 else if(queue.length)add('medium',vcPlural(queue.length,'record')+' awaiting approval','Not counted in any total until approved.','off','Review');
 if(d.dupes.length)add('medium',vcPlural(d.dupes.length,'possible duplicate')+' to check','Same member, type, amount, date and note recorded more than once. These may be genuine; confirm before changing anything.',me.role==='cfo'?'led':'auditFinancial','Open records');
 if(d.lapsed.length)add('medium',vcPlural(d.lapsed.length,'member')+' with no saving for 3 months','No approved saving this month or the two before. Check for accepted explanations first.',me.role==='admin'?'adminActions':me.role==='cfo'?'cfoPerf':'','Follow up');
 if(d.vacant.length)add('medium','No active holder: '+d.vacant.map(o=>o.label).join(', '),'No active member is assigned this role in the register.',me.role==='admin'?'mem':'','Assign roles');
 if(d.noMinutes.length)add('low',vcPlural(d.noMinutes.length,'recent meeting')+' without minutes','Meetings in the last 90 days with no minutes filed under the same date.','minutes','Open minutes');
 if(!d.next)add('low','No upcoming meeting scheduled','The calendar has no future entry.',me.role==='secretary'?'schedule':'cal','Open calendar');
 return out;
}

const otGo=(tab,label)=>tab&&otCan(tab)?`<button type="button" class="ot-link" onclick="goTab('${tab}')">${label}</button>`:'';
const otStat=(label,value,note)=>`<div class="ot-stat"><span>${label}</span><b>${value}</b>${note?`<small>${note}</small>`:''}</div>`;
const otCard=(title,sub,body)=>`<section class="ot-card"><h3>${title}</h3>${sub?`<p class="ot-sub">${sub}</p>`:''}${body}</section>`;
const otRow=(t,s,end)=>`<div class="ot-row"><div><b>${t}</b>${s?`<small>${s}</small>`:''}</div>${end?`<div class="ot-end">${end}</div>`:''}</div>`;
const otEmpty=t=>`<p class="ot-empty">${t}</p>`;

function otOverview(d){
 const c=otChecks(d),lv={high:'Act now',medium:'Check',low:'Note'};
 return `<div class="ot-stats">${otStat('Active members',d.act.length,d.all.length+' in register')}${otStat('Approved savings',NF(d.saving),'Portal records')}${otStat('Open actions',d.open.length,d.overdue.length+' overdue')}${otStat('Next meeting',d.next?otDate(otMs(d.next.start)):'None',d.next?esc(d.next.title||''):'Nothing scheduled')}</div>
${otCard('Needs attention','Rule-based checks on current records. Not AI and not a forecast.',c.length?c.map(x=>`<div class="ot-check ${x.level}"><em>${lv[x.level]}</em><div><b>${x.title}</b><small>${x.why}</small></div>${otGo(x.tab,x.label)}</div>`).join(''):otEmpty('No checks are raised by the current records.'))}`;
}
function otPeople(d){
 const by=s=>d.all.filter(m=>m.status===s).length;
 return `<div class="ot-stats">${otStat('Active',d.act.length)}${otStat('Awaiting activation',by('pending'))}${otStat('Suspended',by('suspended'))}${otStat('All registered',d.all.length)}</div>
${otCard('Offices and responsibilities','Who holds each role now, from the member register.',d.offices.map(o=>otRow(o.label,OT_DUTY[o.r],o.holders.length?o.holders.map(m=>`<span class="ot-pill">${esc(m.name)}</span>`).join(''):o.r==='admin'?'<span class="ot-pill">System account</span>':'<span class="ot-pill warn">Vacant</span>')).join(''))}
${otCard('Open actions by owner','Accountability for decisions not yet completed.',d.open.length?Object.entries(d.open.reduce((a,x)=>{const k=x.ownerName||otName(x.ownerUid);(a[k]=a[k]||[]).push(x);return a},{})).map(([n,l])=>otRow(esc(n),l.map(x=>esc(x.task)+' (due '+esc(x.due||'not set')+')').join('<br>'),`<span class="ot-pill">${l.length}</span>`)).join(''):otEmpty('No open actions.'))}`;
}
const OT_DUTY={admin:'Membership, roles and certificates',secretary:'Meetings, minutes, resolutions and communication',cfo:'The only role that records and approves money',auditor:'Independent read-only review',cio:'Investment research and recommendations'};
function otMoney(d){
 const max=Math.max(1,...d.months.map(m=>m.saving+m.subscription));
 const cur=d.months[11],prev=d.months.slice(8,11),avg=Math.round(prev.reduce((a,m)=>a+m.saving,0)/3);
 return `<div class="ot-stats">${otStat('Savings',NF(d.saving),'Approved')}${otStat('Subscriptions',NF(d.subscription),'Approved')}${otStat('Share units',d.shares.toLocaleString('en-US'),'Approved')}${otStat('Dividends paid',NF(d.dividend),'Fines '+NF(d.fine))}</div>
${otCard('Last 12 months','Approved savings and subscriptions by transaction date.',`<div class="ot-chart" role="img" aria-label="Monthly approved savings and subscriptions. The table below gives the figures.">${d.months.map(m=>`<div class="ot-col"><div class="ot-bars"><i class="s2" style="height:${Math.max(0,m.subscription)*100/max}%"></i><i class="s1" style="height:${Math.max(0,m.saving)*100/max}%"></i></div><span>${m.label}</span></div>`).join('')}</div><p class="ot-key"><i class="s1"></i>Savings<i class="s2"></i>Subscriptions</p>
<details class="ot-details"><summary>Show figures</summary><table><thead><tr><th>Month</th><th>Savings</th><th>Subscriptions</th></tr></thead><tbody>${d.months.map(m=>`<tr><td>${m.key}</td><td>${NF(m.saving)}</td><td>${NF(m.subscription)}</td></tr>`).join('')}</tbody></table></details>
<p class="ot-sub">This month so far: ${NF(cur.saving)} saved. Average of the previous 3 full months: ${NF(avg)}. The month is still in progress.</p>`)}
<p class="ot-note">These totals cover records approved in the portal. Held previous-member funds are shown separately on the CFO pages and are not added here.</p>`;
}
function otGovernance(d){
 const passed=resolutions.filter(r=>r.outcome==='passed').length,done=actionLog.filter(a=>a.status==='done').length;
 let docs='';
 if(otOversight()&&typeof DOCS!=='undefined')docs=otCard('Governing document confirmations','Version '+DV+', active members.',DOCS.map(x=>{const n=d.act.filter(m=>acks.some(a=>a.uid===m.id&&a.key===x[0]&&a.version===DV)).length,p=d.act.length?Math.round(n*100/d.act.length):0;return otRow(esc(x[1]),`<span class="ot-meter"><i style="width:${p}%"></i></span>`,`<span class="ot-pill">${n}/${d.act.length}</span>`)}).join(''));
 return `<div class="ot-stats">${otStat('Resolutions',resolutions.length,passed+' passed')}${otStat('Actions done',done+'/'+actionLog.length)}${otStat('Motions',motions.length,motions.filter(m=>m.status==='open').length+' open')}${otStat('Minutes filed',minutes.length)}</div>
${otCard('Recent resolutions','The latest recorded decisions.',resolutions.length?resolutions.slice().sort((a,b)=>String(b.id).localeCompare(String(a.id))).slice(0,6).map(r=>otRow(esc(r.id)+' · '+esc(r.title),esc(r.date||''),`<span class="ot-pill">${esc(r.outcome||'')}</span>`)).join(''):otEmpty('No resolutions recorded yet.'))}${docs}`;
}
function otEvents(){
 const out=[],add=(area,at,what,who,status)=>{const ms=otMs(at);if(ms)out.push({area,ms,what,who,status})};
 const mine_=e=>(LB[e.type]||e.type||'Record')+' for '+otName(e.uid)+(e.type==='share'?' · '+(e.shares||0)+' units':e.amount!=null?' · '+NF(e.amount):'');
 [...allA,...queue].forEach(e=>{add('money',e.createdAt,'Recorded: '+mine_(e),otName(e.createdBy),e.status);if(e.reviewedAt)add('money',e.reviewedAt,'Approved: '+mine_(e),otName(e.reviewedBy),e.status)});
 resolutions.forEach(r=>add('governance',r.createdAt||r.date,'Resolution '+r.id+': '+(r.title||''),otName(r.createdBy),r.outcome));
 actionLog.forEach(a=>{add('governance',a.createdAt,'Action assigned: '+(a.task||''),otName(a.createdBy),'owner: '+(a.ownerName||otName(a.ownerUid)));if(a.doneAt)add('governance',a.doneAt,'Action completed: '+(a.task||''),a.ownerName||otName(a.ownerUid),'done')});
 motions.forEach(m=>add('governance',m.closedAt||m.createdAt,'Motion '+(m.status==='closed'?'closed':'opened')+': '+(m.title||''),otName(m.createdBy),m.status));
 minutes.forEach(m=>add('records',m.createdAt,'Minutes filed: '+(m.title||''),otName(m.createdBy),'meeting '+(m.meetingDate||'')));
 anns.forEach(a=>add('records',a.createdAt,'Announcement: '+(a.title||''),otName(a.createdBy),'published'));
 if(otOversight())reviews.forEach(r=>add('governance',r.createdAt,'Formal review opened for '+(r.memberName||''),otName(r.createdBy),r.status));
 return out.sort((a,b)=>b.ms-a.ms);
}
function otActivity(){
 const areas=[['all','All'],['money','Money'],['governance','Governance'],['records','Records']],l=otEvents().filter(e=>otArea==='all'||e.area===otArea);
 return `<div class="ot-chips" role="group" aria-label="Filter activity">${areas.map(a=>`<button type="button" aria-pressed="${otArea===a[0]}" onclick="otFilter('${a[0]}')">${a[1]}</button>`).join('')}</div>
${otCard('What happened','When it happened, who did it and its current status. Newest first'+(l.length>40?', latest 40 of '+l.length:'')+'.',l.length?l.slice(0,40).map(e=>otRow(esc(e.what),otDate(e.ms)+' · by '+esc(e.who),e.status?`<span class="ot-pill">${esc(e.status)}</span>`:'')).join(''):otEmpty('Nothing recorded in this area yet.'))}
<p class="ot-note">Built from the records themselves. The full financial audit log remains in the finance and audit workspaces.</p>`;
}
function orgTwinPage(){
 if(!OFF())return '';
 if(!otLoadedAt)otLoadedAt=new Date();
 const d=otData(),body=otSec==='people'?otPeople(d):otSec==='money'?otMoney(d):otSec==='governance'?otGovernance(d):otSec==='activity'?otActivity():otOverview(d);
 return `<div class="ot"><section class="ot-hero"><p>EZERVEST · DIGITAL TWIN</p><h2>Organisation Twin</h2><span>A read-only picture of Ezervest built from its own records.</span><button type="button" onclick="otRefresh(this)">Refresh</button></section>
<nav class="ot-tabs" aria-label="Organisation Twin sections">${OT_SECS.map(s=>`<button type="button" aria-current="${otSec===s[0]?'true':'false'}" onclick="otSet('${s[0]}')">${s[1]}</button>`).join('')}</nav>${body}</div>`;
}
function otSet(s){otSec=s;render()}
function otFilter(a){otArea=a;render()}
async function otRefresh(b){b.disabled=true;b.textContent='Refreshing…';try{await refresh();otLoadedAt=new Date()}catch(e){alert(e.message||e)}render()}
