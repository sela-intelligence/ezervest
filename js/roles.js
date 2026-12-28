/* Role Description: a button in the menu that opens a guide to every office. */
(function(){
// Keyed by role (members.role) or office (offices/{key}). f: [title, held as, purpose, responsibilities, routine, authority, limits, works with, portal]
const D={
admin:['Control Centre','Administrator','Keep membership, access and governing records correct so every office can work.',['Manage membership applications, activation and membership numbers','Assign roles and appoint or remove office holders','Issue and revoke membership and shareholding certificates','Maintain the governing documents','Correct accounts through the approved edit process','Remove access when responsibilities change'],['Review pending members, requests and applications','Check that each office has the right holder','Follow up handovers after every change of officer'],['Appoints officers and controls portal access','Issues and revokes certificates'],['Does not use access to bypass approvals','Never shares passwords or private keys'],'All offices, The Welcome House for new members and applicants.','Member management, Offices and appointments, Certificates, Communications.'],
secretary:['The Registry','Secretary','Keep Ezervest informed and its official record complete.',['Issue meeting notices and prepare agendas','Take, publish and keep the minutes','Keep the resolutions and action log','Keep attendance, apologies and official records','Open formal reviews with written notice and a chance to respond','Send official communications to members'],['Before a meeting: notice and agenda','During: attendance and decisions','After: minutes, actions and compliance report'],['Publishes notices, agendas and minutes','Records attendance'],['Does not record or change money','Does not alter a decision after it is approved'],'The Helm for approvals, Auditor for record checks.','Secretary dashboard, Meetings, Attendance register, Mail.'],
cfo:['The Treasury','Chief Financial Officer','Protect members’ money and keep every record accurate and traceable.',['Record savings, subscriptions, shares, fines and dividends','Confirm payments against the bank statement','Maintain member accounts and the Share Register','Reconcile accounts and report the cash position','Prepare budgets and dividend calculations','Close financial periods and keep the audit trail'],['Daily: review payments waiting for approval','Monthly: reconcile, report and close the period','At dividend time: calculate and present for approval'],['The only office that writes financial records','Completes or declines share transfers'],['No unrestricted control of funds or assets','Stays within approved budgets and limits'],'Auditor for review, InvestaRoom for investment funds.','CFO Workspace, Share Register, Member messages.'],
auditor:['The Watchtower','Auditor','Give members independent assurance that controls and records can be trusted.',['Review financial records, reconciliations and periods','Check compliance with the governing documents','Raise audit questions and follow the answers','Watch for conflicts of interest and weak controls','Report findings honestly, including unresolved ones'],['Monthly: review reconciliations and exceptions','Each period: report findings and follow-up'],['Reads the records needed to audit them','Raises questions with any office'],['Does not record or approve transactions','Cannot hold another office'],'Treasury and Registry, while staying independent of both.','Audit dashboard, Financial records, Audit questions.'],
cio:['InvestaRoom','Chief Investment Officer','Lead disciplined investment that grows collective wealth.',['Manage the investment pipeline and portfolio','Direct research, due diligence and risk review','Weigh desk advice and make the final recommendation on proposals','Report performance and risk to members','Disclose conflicts and step aside where conflicted'],['Weekly: move proposals to their next stage','Monthly: portfolio and risk report'],['Recommends investments and leads the desks'],['Members approve major investments','Above 25% of total investment capital needs a two-thirds vote','Does not move or record money'],'InsightLab, LandWorks, Ezer Forge, Treasury.','Investment dashboard, pipeline, portfolio and proposals.'],
chair:['The Helm','Chairperson','Lead Ezervest and make sure decisions are carried out.',['Chair meetings and keep them fair and orderly','Coordinate the leadership team','Approve resolutions and minutes','Follow up resolutions until done','Uphold ethics, accountability and due process'],['Before a meeting: agree the agenda','After: approve minutes and follow up actions','Monthly: review progress with officers'],['Approves resolutions and minutes; an approval cannot be changed'],['Has one vote as a member','Cannot control funds or assets alone'],'Registry, Vice Chairperson and all officers.','Approvals, shared call records, Member messages.'],
vice:['The Helm','Vice Chairperson','Support the Chairperson and keep leadership continuous.',['Help coordinate officers and follow up resolutions','Chair or act when authorised','Stay briefed to take over at short notice'],['Before meetings: review the agenda','Monthly: check open actions'],['Acts within written delegation; may record approvals'],['Does not replace the Chairperson without authority'],'Chairperson and Registry.','Approvals, shared call records, Member messages.'],
research:['InsightLab','Research and risk desk','Test every opportunity with evidence before members’ money is committed.',['Check proposals and their assumptions','Assess risk and expected return','Recommend support, revise or decline, with reasons','Track performance and risk after investment'],['On each new proposal: review and advise','Monthly: update risks'],['Gives advice on proposals'],['Advice moves no money and changes no proposal'],'CIO, LandWorks, Ezer Forge.','Proposal reviews and recommendations.'],
assets:['LandWorks','Assets desk','Find sound assets and look after those Ezervest holds.',['Assess land and property opportunities','Check ownership papers and site condition','Keep asset records up to date','Recommend support, revise or decline'],['On each asset proposal: inspect and advise','Regularly: review the condition of assets'],['Gives advice on proposals'],['Cannot buy, sell or commit to an asset'],'CIO, InsightLab, Registry.','Proposal reviews and recommendations.'],
ventures:['Ezer Forge','Ventures and innovation desk','Turn members’ ideas and businesses into workable ventures.',['Head of the Forge: publish company case studies with the problem statement and value proposition','Set problem challenges and review members’ suggested value propositions','Assess each idea and name the most viable one, never your own','Gather and shape new ideas','Support member businesses and Ezervest ventures','Test practicality and recommend support, revise or decline','Follow progress of ventures'],['On each venture proposal: review and advise','Monthly: follow up active ventures'],['Gives advice on proposals'],['Cannot commit funds'],'CIO, InsightLab, members with businesses.','Proposal reviews and recommendations.'],
hr:['The Welcome House','Human Resource, Reception and Relationship','Make members welcome, heard and well placed to serve.',['Answer enquiries and direct members','Welcome new members and recommend activation','Head: interview office applicants and record the outcome','Head: assign call sheets, set time limits and share results','Support handovers between officers','Protect members’ personal information'],['Daily: enquiries and messages','Weekly: assign and review calls'],['Recommends; the Administrator activates and appoints'],['Does not activate members or appoint officers'],'Administrator, The Call Room.','Role interviews, call assignments, Member messages.'],
calls:['The Call Room','Caller, under The Welcome House','Keep members connected through timely, respectful calls.',['Call assigned members within the time limit','Record each response before the next call','Submit the sheet to the Head','Use phone numbers only for assigned calls'],['On each sheet: call, record, submit'],['Sees only the sheets assigned to you'],['Does not share numbers or records','Cannot edit a sheet after submitting'],'The Head of The Welcome House.','Call centre sheets.']};
const css=`.drawer-roles.drawer-roles{display:block;width:100%;margin:0 0 12px;padding:14px;border:0;border-radius:14px;background:#E0A830!important;color:#041A4A!important;font-weight:700;text-align:left}
#rd{width:min(480px,100%);max-width:100%;height:100%;max-height:100%;padding:0;border:0;background:#020C2B;color:#EAF0FF;font-size:15px;line-height:1.55;overflow-y:auto}
#rd::backdrop{background:rgba(2,12,43,.85)}
#rd *{box-sizing:border-box}
#rd h2,#rd h3,#rd p{margin:0;color:inherit}
#rd button{font:inherit;cursor:pointer;min-height:44px}
#rd :focus-visible{outline:2px solid #F3CB6A;outline-offset:2px}
#rd .rd-top{display:flex;justify-content:space-between;align-items:center;padding:calc(12px + env(safe-area-inset-top,0px)) 16px 8px}
#rd .rd-top h2{font-size:17px;font-weight:700}
#rd .rd-x{width:44px;border-radius:50%;border:1px solid #ffffff2e;background:#ffffff0f!important;color:#fff!important}
#rd input{display:block;width:calc(100% - 32px);margin:0 16px;min-height:46px;padding:0 18px;border-radius:14px;border:1px solid #ffffff24;background:#ffffff0d;color:#fff;font:inherit}
#rd input::placeholder{color:#8FA9E0}
#rd svg.rd-map{display:block;width:100%;background:radial-gradient(circle at 50% 50%,#0D399066,transparent 68%)}
#rd .rd-n{cursor:pointer}
#rd .rd-n circle{fill:#0A1C4F;stroke:#3A5699;stroke-width:1.2}
#rd .rd-n path{fill:none;stroke:#C9D6F2;stroke-width:1.6;stroke-linecap:round;stroke-linejoin:round}
#rd .rd-n text,#rd .rd-c{fill:#A9BCE8;font-size:10.5px;text-anchor:middle}
#rd .rd-n.link circle{stroke:#F0BC48;stroke-width:2}
#rd .rd-n.on circle{fill:#E0A830;stroke:#FBF0D3;filter:drop-shadow(0 0 9px #E0A830)}
#rd .rd-n.on path{stroke:#041A4B}
#rd .rd-n.on text{fill:#F3CB6A;font-weight:700}
#rd .rd-n.mine circle{stroke-dasharray:3 3;stroke:#fff}
#rd .rd-ray{fill:none;stroke:#F0BC48;stroke-width:1.5;stroke-dasharray:300;animation:rd-draw .7s ease-out}
@keyframes rd-draw{from{stroke-dashoffset:300}}
@media(prefers-reduced-motion:reduce){#rd .rd-ray{animation:none}}
#rd main{min-height:45%;padding:22px 18px calc(28px + env(safe-area-inset-bottom,0px));border-radius:26px 26px 0 0;background:#F6F8FE;color:#041A4B}
#rd .rd-name{font-size:28px;font-weight:800;letter-spacing:-.02em;line-height:1.15}
#rd .rd-as{color:#8A5F0E;font-weight:600}
#rd .rd-purpose{font-size:17px;margin-top:8px}
#rd .rd-who{margin-top:10px;color:#41527F}
#rd .rd-seg{display:grid;grid-template-columns:repeat(3,1fr);gap:4px;margin:18px 0 12px;padding:4px;border-radius:14px;background:#E1E9F7}
#rd .rd-seg button{border:0;border-radius:11px;background:transparent!important;color:#041A4B!important}
#rd .rd-seg button[aria-pressed=true]{background:#041A4B!important;color:#fff!important;font-weight:700}
#rd ul{list-style:none;margin:0;padding:0;display:grid;gap:8px}
#rd li{background:#fff;border:1px solid #DCE5F7;border-radius:14px;padding:12px 14px}
#rd main h3{font-size:16px;margin:16px 0 8px}
#rd .rd-limit li{background:#FEF8E8;border-color:#F3CB6A}
#rd .rd-hit{display:block;width:100%;text-align:left;margin-top:8px;padding:10px 14px;border-radius:14px;border:1px solid #DCE5F7;background:#fff!important;color:#041A4B!important}
#rd .rd-go{width:100%;margin-top:18px;border:0;border-radius:14px;background:#E0A830!important;color:#041A4B!important;font-weight:700}`;
document.head.insertAdjacentHTML('beforeend',`<style>${css}</style>`);
/* Offices each one works with, for the tappable links. */
const LINKS={admin:['hr'],secretary:['chair','auditor'],cfo:['auditor','cio'],auditor:['cfo','secretary'],cio:['research','assets','ventures','cfo'],chair:['secretary','vice'],vice:['chair','secretary'],research:['cio','assets','ventures'],assets:['cio','research','secretary'],ventures:['cio','research'],hr:['admin','calls'],calls:['hr']};
const list=(x,c)=>`<ul${c?` class="${c}"`:''}>${x.map(i=>`<li>${i}</li>`).join('')}</ul>`;
const block=(h,body)=>`<section><h3>${h}</h3>${body}</section>`;
const held=()=>[me.role,...(typeof ofHeld==='function'?ofHeld():[])].filter(k=>D[k]);
/* Names only when this person's app has already loaded them. */
function holders(k){
 const o=typeof ofData!=='undefined'&&ofData[k];
 const n=o?o.names||[]:Object.values(members).filter(m=>m.role===k&&m.status==='active').map(m=>m.name);
 return n.map(x=>esc(x)).join(', ');
}
/* Map order, short label and line icon for each office. */
const MAP=[['chair','Chair','M4 17h16M4 17 3 7l5 4 4-6 4 6 5-4-1 10'],['vice','Vice','M12 3l8 4v5c0 5-8 9-8 9s-8-4-8-9V7z'],['secretary','Registry','M6 3h9l4 4v14H6zM9 11h7M9 15h7'],['admin','Control','M4 7h16M4 17h16M9 4v6M15 14v6'],['hr','Welcome','M4 20v-9l8-7 8 7v9zM10 20v-6h4v6'],['calls','Calls','M5 4h4l2 5-3 2a12 12 0 0 0 5 5l2-3 5 2v4C11 20 4 12 5 4'],['auditor','Audit','M10 4a6 6 0 1 0 0 12 6 6 0 0 0 0-12M15 15l5 5'],['cfo','Treasury','M3 9l9-5 9 5zM6 11v7M12 11v7M18 11v7M4 20h16'],['cio','Invest','M4 19h16M5 15l5-5 3 3 6-7M14 6h5v5'],['research','Insight','M9 3h6M10 3v6l-5 9a2 2 0 0 0 2 3h10a2 2 0 0 0 2-3l-5-9V3'],['assets','Land','M12 21s7-6 7-11a7 7 0 0 0-14 0c0 5 7 11 7 11M12 8a2 2 0 1 0 0 4 2 2 0 0 0 0-4'],['ventures','Forge','M12 3a6 6 0 0 0-3 11v3h6v-3a6 6 0 0 0-3-11M10 21h4']];
const at=k=>{const a=MAP.findIndex(m=>m[0]===k)*Math.PI/6-Math.PI/2;return [Math.round(180+132*Math.cos(a)),Math.round(178+132*Math.sin(a))]};
function map(k){
 const [x,y]=at(k),mine=held();
 return LINKS[k].map(l=>{const [a,b]=at(l);return `<path class="rd-ray" d="M${x} ${y}Q180 178 ${a} ${b}"/>`}).join('')
  +`<text class="rd-c" x="180" y="182">Ezervest</text>`
  +MAP.map(([r,t,i])=>{const [a,b]=at(r);return `<g class="rd-n${r===k?' on':LINKS[k].includes(r)?' link':mine.includes(r)?' mine':''}" data-role="${r}" role="button" tabindex="0" aria-label="${D[r][0]}, ${D[r][1]}" aria-pressed="${r===k}" transform="translate(${a} ${b})"><circle r="23"/><path transform="translate(-12 -12)" d="${i}"/><text y="37">${t}</text></g>`}).join('');
}
function body(k,tab){
 const d=D[k],own=held().includes(k),go=own?(typeof OF_LIST!=='undefined'&&OF_LIST[k]?'of_'+k:'home'):'';
 const panel=tab===0?list(d[3]):tab===1?list(d[4]):`<h3>You may</h3>${list(d[5])}<h3>Limits</h3>${list(d[6],'rd-limit')}<h3>Standards for every officer</h3><p>Act honestly and in members’ interests, protect confidential information, declare conflicts of interest, stay within approved limits, report on your work and hand over records fully when you leave.</p>`;
 const who=holders(k);
 return `<p class="rd-name">${d[0]}</p><p class="rd-as">${d[1]}</p><p class="rd-purpose">${d[2]}</p>${who||own?`<p class="rd-who">${own?'You hold this office. ':''}${who?'Held by '+who:''}</p>`:''}<div class="rd-seg">${['Duties','Routine','Authority'].map((t,i)=>`<button type="button" data-tab="${i}" aria-pressed="${i===tab}">${t}</button>`).join('')}</div>${panel}<h3>Works with</h3><p>${d[7]}</p><h3>In the portal</h3><p>${d[8]}</p>${go?`<button type="button" class="rd-go" data-go="${go}">${go==='home'?'Go to my workspace':'Open '+d[0]}</button>`:''}`;
}
function find(q){
 const hits=Object.keys(D).map(k=>[k,[D[k][2],...D[k][3],...D[k][4],...D[k][5]].find(t=>t.toLowerCase().includes(q))]).filter(x=>x[1]);
 return block('Who handles it',hits.map(([k,t])=>`<button type="button" class="rd-hit" data-role="${k}"><b>${D[k][0]}</b><br>${t}</button>`).join('')||'<p>No office lists that. Try a shorter word, such as “minutes” or “dividend”.</p>');
}
function show(d,k){
 d.dataset.k=k;
 d.querySelector('.rd-map').innerHTML=map(k);
 d.querySelector('main').innerHTML=body(k,0);
}
window.showRoles=function(){
 toggleWorkspaceDrawer(false);
 let d=document.getElementById('rd');
 if(!d){d=document.createElement('dialog');d.id='rd';d.setAttribute('aria-labelledby','rdTitle');document.body.appendChild(d);
  const press=e=>{const b=e.target.closest('[data-role],[data-go],[data-tab],.rd-x');if(!b)return;
   if(b.dataset.role){d.querySelector('input').value='';show(d,b.dataset.role)}
   else if(b.dataset.tab)d.querySelector('main').innerHTML=body(d.dataset.k,+b.dataset.tab);
   else if(b.dataset.go){d.close();goTab(b.dataset.go)}
   else d.close()};
  d.addEventListener('click',press);
  d.addEventListener('keydown',e=>{if((e.key==='Enter'||e.key===' ')&&e.target.closest('g')){e.preventDefault();const k=e.target.dataset.role;press(e);d.querySelector(`g[data-role="${k}"]`).focus()}});
  d.addEventListener('input',e=>{const q=e.target.value.trim().toLowerCase();if(q.length<3)show(d,d.dataset.k);else d.querySelector('main').innerHTML=find(q)})}
 d.innerHTML=`<div class="rd-top"><h2 id="rdTitle">Role Description</h2><button type="button" class="rd-x" aria-label="Close">✕</button></div><input type="search" aria-label="Find who handles a task" placeholder="Who handles… minutes, dividends, land"><svg class="rd-map" viewBox="0 0 360 356" aria-label="Map of offices"></svg><main></main>`;
 d.showModal();show(d,held()[0]||'chair');d.scrollTop=0;
};
/* Extra menu rows, shared by the drawer and the full-page menu. Other scripts add [icon, label, function name, who sees it]. */
window.EZ_MORE=[['▣','Role Description','showRoles',()=>me.role!=='member'||(typeof ofHeld==='function'&&ofHeld().length>0)]];
const more=(wrap,row)=>`<${wrap==='drawer'?'div class="workspace-nav-group"><div class="workspace-nav-label">MORE</div>':'section class="menu-page-section"><div class="menu-page-section-head"><span>MORE</span></div><div class="menu-page-grid">'}${EZ_MORE.filter(x=>x[3]()).map(row).join('')}${wrap==='drawer'?'</div>':'</div></section>'}`;
const signOut='<button type="button" class="drawer-signout"';
const base=sidebarMarkup;
sidebarMarkup=function(){return base.apply(this,arguments).replace(signOut,more('drawer',x=>`<a href="#" class="workspace-nav-item" onclick="${x[2]}();return false"><span class="workspace-nav-icon">${x[0]}</span><span>${x[1]}</span></a>`)+signOut)};
const page=menuPage;
menuPage=function(){return page.apply(this,arguments).replace(signOut,more('page',x=>`<a href="#" class="menu-page-item" onclick="${x[2]}();return false"><span class="menu-page-icon">${x[0]}</span><span class="menu-page-copy"><b>${x[1]}</b></span></a>`)+signOut)};
})();
