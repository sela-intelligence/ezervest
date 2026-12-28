/* Ezer Forge programme: company case studies, and problem challenges that members answer with value propositions.
   The Forge (ventures office) publishes. A member's suggestion is seen only by that member, the Forge and the Administrator. */
(function(){
const S=()=>db.collection('forgeStudies'),I=()=>db.collection('forgeIdeas');
const forge=()=>ofHeld().includes('ventures');
const reviewer=()=>forge()||me.role==='admin';
let box,studies=[],ideas=[],view='all',assess=[],winners=[],live=[],watched='',stop=null;
const CRIT=[['solves','Solves the problem'],['feasible','Can be done'],['viable','Can sustain itself']];
const score=a=>a?a.solves+a.feasible+a.viable:0;
const assessOf=i=>assess.find(a=>a.id===i.id);
function judged(i,s,won){
 const a=assessOf(i),mineToJudge=forge()&&s.status!=='open'&&!won&&i.uid!==U.uid;
 let h=`<blockquote><b>${esc(i.name)}</b>${a?`<span class="fg-score">${score(a)} / 15</span>`:''}${para(i.text)}${a?`<p class="fg-hint">Assessment: ${esc(a.note)}</p>`:''}`;
 if(mineToJudge)h+=`<details class="fg-assess" id="fga_${i.id}"><summary>${a?'Change assessment':'Assess this idea'}</summary>${CRIT.map(([k,l])=>`<label>${l}<select id="fg_${k}_${i.id}"><option value="">Score 1 to 5</option>${[1,2,3,4,5].map(n=>`<option ${a&&a[k]===n?'selected':''}>${n}</option>`).join('')}</select></label>`).join('')}<textarea id="fg_note_${i.id}" maxlength="600" aria-label="Reason" placeholder="Reason for these scores">${esc(a?a.note:'')}</textarea><button type="button" onclick="fgAssess('${i.id}')">Save assessment</button></details>`+(a?`<button type="button" onclick="fgChoose('${i.id}')">Choose as most viable</button>`:'');
 return h+'</blockquote>';
}
const winCard=w=>`<div class="fg-win"><em>★ Most viable idea</em><b>${esc(w.name)}</b><span>${esc(w.title)}</span></div>`;
const step=(label,body,cls)=>`<li class="${cls||''}"><h4>${label}</h4>${body}</li>`;
const para=v=>`<p>${esc(v)}</p>`;
const rows=s=>s.docs.map(d=>({id:d.id,...d.data()}));
const fail=e=>alert('Not saved. '+(e.code==='permission-denied'?'You may not have permission, or this challenge has closed.':e.message));
const text=(h,v)=>`<h4>${h}</h4><p style="white-space:pre-wrap;overflow-wrap:anywhere">${esc(v)}</p>`;
const field=(id,label,max,area)=>area?`<textarea id="${id}" maxlength="${max}" placeholder="${label}" aria-label="${label}"></textarea>`:`<input id="${id}" maxlength="${max}" placeholder="${label}" aria-label="${label}">`;
function composer(){
 return `<details class="fg-compose" id="fgNew"><summary>Publish something new</summary><div><select id="fgKind" aria-label="Type" onchange="fgKind(this.value)"><option value="study">Company case study</option><option value="challenge">Problem challenge</option></select>${field('fgTitle','Title',150)}<div id="fgCo">${field('fgCompany','Company studied',120)}</div>${field('fgProblem','Problem statement',3000,1)}<div id="fgVp">${field('fgValue','Value proposition',3000,1)}</div><button type="button" onclick="fgPublish()">Publish</button></div></details>`;
}
function card(s){
 const open=s.status==='open',challenge=s.kind==='challenge',mine=ideas.find(i=>i.studyId===s.id&&i.uid===U.uid),all=ideas.filter(i=>i.studyId===s.id).sort((x,y)=>score(assessOf(y))-score(assessOf(x))),won=winners.find(w=>w.id===s.id),own=mine&&assessOf(mine);
 let answer;
 if(!challenge)answer=step('Value proposition',para(s.value),'fg-solved');
 else if(open&&!forge())answer=step('Your value proposition',`<p class="fg-hint">How would you solve this? Say who it helps, what you offer and why it is better. If yours is chosen, your name and idea are shown to all members.</p><textarea id="fg_${s.id}" maxlength="2000" aria-label="Your value proposition" placeholder="Start with: We help…" oninput="this.nextElementSibling.textContent=this.value.length+' of 2000'">${esc(mine?mine.text:'')}</textarea><small>${mine?mine.text.length:0} of 2000</small><button type="button" onclick="fgSuggest('${s.id}')">${mine?'Update my idea':'Send my idea'}</button>`,mine?'fg-solved':'fg-empty');
 else answer=mine?step('Your value proposition',para(mine.text),'fg-solved'):'';
 let more='';
 if(challenge&&reviewer())more+=`<div class="fg-ideas"><h4>Members’ ideas (${all.length})</h4>${open&&forge()?'<p class="fg-hint">Close the challenge to assess the ideas.</p>':''}${all.map(i=>judged(i,s,won)).join('')||'<p>None yet.</p>'}</div>`;
 if(won)more=`<div class="fg-ideas">${winCard(won)}<blockquote>${para(won.idea)}<p class="fg-hint">Why it was chosen: ${esc(won.reason)}</p></blockquote></div>`+more;
 if(own&&!reviewer())more+=`<p class="fg-hint">Your idea scored ${score(own)} of 15. ${esc(own.note)}</p>`;
 if(challenge&&forge()&&!won)more+=`<button type="button" class="fg-ghost" onclick="fgStatus('${s.id}','${open?'closed':'open'}')">${open?'Close':'Reopen'} challenge</button>`;
 const tag=!challenge?'Case study':won?'★ Winner: '+esc(won.name):!open?'Closed':mine?'Your idea is in':'Open challenge';
 return `<details class="fg-card ${challenge?'fg-ch':'fg-cs'}" data-kind="${s.kind}" id="fgc_${s.id}"${view!=='all'&&view!==s.kind?' hidden':''}><summary><em>${tag}</em><b>${esc(s.title)}</b><small>${challenge?(open?'Ezer Forge wants your idea':'This challenge has ended'):esc(s.company)}</small></summary><div><ol class="fg-path">${step('The problem',para(s.problem))}${answer}</ol>${more}</div></details>`;
}
window.fgView=v=>{
 view=v;
 box.querySelectorAll('.fg-card').forEach(c=>c.hidden=v!=='all'&&c.dataset.kind!==v);
 box.querySelectorAll('.fg-tabs button').forEach(x=>x.setAttribute('aria-pressed',x.dataset.v===v));
};
async function load(){
 studies=rows(await S().orderBy('createdAt','desc').limit(100).get());
 ideas=rows(await (reviewer()?I():I().where('uid','==',U.uid)).get());
 assess=rows(await (reviewer()?db.collection('forgeAssess'):db.collection('forgeAssess').where('uid','==',U.uid)).get());
 winners=rows(await db.collection('forgeWinners').get());
 const seen=box.querySelector('.fg-card'),open=[...box.querySelectorAll('details[open]')].map(d=>d.id);
 const n=k=>studies.filter(s=>k==='all'||s.kind===k).length;
 box.querySelector('main').innerHTML=`<nav class="fg-tabs" aria-label="Show">${[['all','All'],['study','Case studies'],['challenge','Challenges']].map(([k,l])=>`<button type="button" data-v="${k}" aria-pressed="${view===k}" onclick="fgView('${k}')">${l} <span>${n(k)}</span></button>`).join('')}</nav>${winners.length?`<div class="fg-wall">${winners.map(winCard).join('')}</div>`:''}${forge()?composer():''}${studies.map(card).join('')||'<section>The first case study is on its way.</section>'}`;
 if(seen)open.forEach(id=>{const d=document.getElementById(id);if(d)d.open=true});
 else{const first=box.querySelector('.fg-ch')||box.querySelector('.fg-card');if(first)first.open=true}
}
window.fgOpen=function(){
 toggleWorkspaceDrawer(false);
 if(!box){box=document.createElement('dialog');box.id='fg';box.className='tw';document.body.appendChild(box)}
 box.innerHTML=`<header><button type="button" onclick="this.closest('dialog').close()">Close</button><div class="fg-orbit" aria-hidden="true"><i></i><i></i><i></i></div><p>Ezer Forge</p><h2>Real problems.<br>Better ideas.</h2><p>Study how others solve them, then forge your own.</p></header><main>Loading…</main>`;
 box.showModal();load().catch(e=>{box.querySelector('main').textContent='Could not load. '+e.message});
};
window.fgKind=k=>{$('fgCo').hidden=$('fgVp').hidden=k==='challenge'};
window.fgPublish=async function(){
 const kind=$('fgKind').value,v=id=>$(id).value.trim(),study=kind==='study';
 const d={kind,title:v('fgTitle'),company:study?v('fgCompany'):'',problem:v('fgProblem'),value:study?v('fgValue'):'',status:'open',by:U.uid,byName:me.name,createdAt:TS()};
 if(!d.title||!d.problem||study&&(!d.company||!d.value))return alert('Fill in every field.');
 if(!confirm('Publish this to all members?'))return;
 try{await S().add(d);await load()}catch(e){fail(e)}
};
window.fgSuggest=async function(id){
 const t=$('fg_'+id).value.trim();if(!t)return alert('Write your value proposition first.');
 try{await I().doc(id+'_'+U.uid).set({studyId:id,uid:U.uid,name:me.name,text:t,updatedAt:TS()});await load();alert('Sent to Ezer Forge.')}catch(e){fail(e)}
};
window.fgStatus=async function(id,status){try{await S().doc(id).update({status});await load()}catch(e){fail(e)}};
window.fgAssess=async function(id){
 const i=ideas.find(x=>x.id===id),d={studyId:i.studyId,uid:i.uid,note:$('fg_note_'+id).value.trim(),by:U.uid,byName:me.name,at:TS()};
 CRIT.forEach(([k])=>d[k]=Number($('fg_'+k+'_'+id).value));
 if(CRIT.some(([k])=>!d[k])||!d.note)return alert('Give all three scores and a reason.');
 try{await db.collection('forgeAssess').doc(id).set(d);await load()}catch(e){fail(e)}
};
window.fgChoose=async function(id){
 const i=ideas.find(x=>x.id===id),s=studies.find(x=>x.id===i.studyId),a=assessOf(i);
 if(!confirm('Name '+i.name+' as the most viable idea? All members will see it and this cannot be changed.'))return;
 try{await db.collection('forgeWinners').doc(s.id).set({uid:i.uid,name:i.name,title:s.title,idea:i.text,reason:a.note,by:U.uid,createdAt:TS()});await load()}catch(e){fail(e)}
};
/* Recognition across the twin: home pages, My Twin and every office page show the latest chosen idea for 30 days. */
function recognise(){
 const c=document.querySelector('.portal-content'),w=live[0];
 if(!c||!w||!(['home','twin','dash'].includes(tab)||tab.startsWith('of_')))return;
 const at=w.createdAt&&w.createdAt.toMillis?w.createdAt.toMillis():Date.now();
 if(Date.now()-at>2592e6||c.querySelector('.fg-honour'))return;
 c.insertAdjacentHTML('afterbegin',`<button type="button" class="fg-honour" onclick="fgOpen()"><i aria-hidden="true">★</i><span><small>${w.uid===U.uid?'Congratulations, your idea was chosen':'Most viable idea'}</small><b>${esc(w.name)}</b><em>${esc(w.title)}</em></span></button>`);
}
function watch(){
 const id=U&&me&&me.status!=='pending'?U.uid:'';
 if(id===watched)return;
 if(stop)stop();stop=null;live=[];watched=id;
 if(id)stop=db.collection('forgeWinners').orderBy('createdAt','desc').limit(1).onSnapshot(q=>{live=rows(q);recognise()},e=>console.warn('forge',e.code||e));
}
const draw=render;render=function(){const r=draw.apply(this,arguments);try{watch();recognise()}catch(e){console.warn('forge',e)}return r};
EZ_MORE.push(['◈','Forge case studies','fgOpen',()=>true]);
})();
