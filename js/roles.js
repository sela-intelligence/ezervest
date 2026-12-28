/* Role Description: a button in the menu that opens a guide to every office. */
(function(){
// [name, purpose, responsibilities, portal tools, office key]
const G=[
['Leadership and administration',[
['The Helm','Chairperson and Vice Chairperson.',['Leads meetings and coordinates leadership','Approves and follows up resolutions and minutes','The Vice Chairperson supports, and acts when authorised'],'Approvals and member messages.','chair'],
['Control Centre','Administrator.',['Manages membership, roles and the portal','Confirms appointments and activates members','Maintains governing documents'],'Member management, Offices and appointments, Communications.']]],
['Records, finance and oversight',[
['The Registry','Secretary.',['Manages notices, meetings, agendas and minutes','Keeps attendance and official records'],'Secretary dashboard, Meetings, Attendance register.'],
['The Treasury','Chief Financial Officer.',['Maintains financial records and member accounts','Keeps the Share Register'],'CFO Workspace and member messages.'],
['The Watchtower','Auditor.',['Reviews controls, records and compliance','Raises audit questions independently'],'Audit dashboard, Financial records, Audit questions.']]],
['InvestaRoom',[
['InvestaRoom','Led by the Chief Investment Officer.',['Manages the investment pipeline and portfolio','Makes the final recommendation on proposals; members approve major investments','Reports on investments'],'Investment dashboard, pipeline, portfolio and proposals.'],
['InsightLab','Research and risk desk.',['Checks proposals before investment','Tracks performance and risk afterwards'],'Reviews and recommends member proposals.','research'],
['LandWorks','Assets desk.',['Assesses land and property opportunities','Follows the condition and records of assets'],'Reviews and recommends member proposals.','assets'],
['Ezer Forge','Ventures and innovation desk.',['Develops member businesses and Ezervest ventures','Gathers and shapes new ideas'],'Reviews and recommends member proposals.','ventures']]],
['Member service',[
['The Welcome House','Headed by the Human Resource Manager, with Reception and Relationship.',['Handles general enquiries and directs members','Welcomes new members and recommends activations','The Human Resource Manager interviews office applicants and supports handovers','Oversees the call centre: assigns calls, sets time limits and shares records'],'Role interviews, waiting list, call assignments and member messages.','hr'],
['The Call Room','Callers, under The Welcome House.',['Calls assigned members within the time limit','Records each response before the next call','Submits records to the Head of The Welcome House'],'Call centre sheets.','calls']]]];
const css=`.drawer-roles.drawer-roles{display:block;width:100%;margin:0 0 12px;padding:14px;border:0;border-radius:14px;background:#E0A830!important;color:#041A4A!important;font-weight:700;text-align:left}
#rd{width:min(720px,100%);max-width:100%;height:100%;max-height:100%;margin:0 0 0 auto;padding:0;border:0;background:#F4F7FD;color:#041A4A;overflow:auto}
#rd::backdrop{background:#041A4Acc}
#rd header{position:sticky;top:0;display:flex;justify-content:space-between;align-items:center;gap:12px;padding:calc(16px + env(safe-area-inset-top)) 18px 16px;background:#041A4A;border-bottom:3px solid #E0A830}
#rd h2{margin:0;color:#fff;font:700 24px/1.2 "Source Serif 4",Georgia,serif}
#rd header button{padding:9px 16px;border:1px solid #E0A830;border-radius:20px;background:none;color:#fff}
#rd main{padding:4px 16px calc(32px + env(safe-area-inset-bottom))}
#rd h3{margin:24px 0 10px;font:700 18px "Source Serif 4",Georgia,serif}
#rd details{margin-bottom:10px;background:#fff;border:1px solid #E1E8F5;border-radius:16px}
#rd summary{padding:15px 16px;cursor:pointer;font-weight:700}
#rd summary small{display:block;margin-top:3px;font-weight:400;color:#56688A}
#rd details>div{padding:0 16px 16px;line-height:1.55}
#rd h4{margin:10px 0 4px;font-size:13px;color:#56688A}
#rd ul{margin:0;padding-left:18px}#rd p{margin:4px 0}`;
document.head.insertAdjacentHTML('beforeend',`<style>${css}</style>`);
function holders(k){return k&&typeof ofNames==='function'?`<h4>Held by</h4><p>${esc(ofNames(k))}</p>`:''}
window.showRoles=function(){
 toggleWorkspaceDrawer(false);
 let d=document.getElementById('rd');
 if(!d){d=document.createElement('dialog');d.id='rd';d.setAttribute('aria-labelledby','rdTitle');document.body.appendChild(d)}
 d.innerHTML=`<header><h2 id="rdTitle">Role Description</h2><button type="button" onclick="this.closest('dialog').close()">Close</button></header><main>${G.map(([g,list])=>`<h3>${g}</h3>${list.map(([n,p,r,t,k])=>`<details><summary>${n}<small>${p}</small></summary><div><h4>Responsibilities</h4><ul>${r.map(x=>`<li>${x}</li>`).join('')}</ul><h4>In the portal</h4><p>${t}</p>${holders(k)}</div></details>`).join('')}`).join('')}<h3>Standards for every officer</h3><p>Act honestly and in members’ interests, protect confidential information, declare conflicts of interest, stay within approved limits, report on your work and hand over records fully when you leave.</p></main>`;
 d.showModal();d.scrollTop=0;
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
