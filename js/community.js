/* COMMUNITY: the "Member engagement" hub (route com).
   Four dashboards: Today (what needs you), Book club (next month's vote), Reflections (feed + composer), My activity (rings and badges).
   Uses the existing collections posts, votes, surveys, responses, polls, pollBallots, motions, ballots and events with the same stored fields as before:
   no change to firestore.rules or saved data. Uses the Voice (.vc) styles plus SECTION 36. */
let roster=[],cmRegd='',reacts=[],circles=[],circMem=[],circPosts=[],msgs=[];
let cmTab='home',cmFilter='all',cmFlash='',cmBusy=false,cmUid='',cmNoSave=false,cmD={bt:'',ba:'',rt:'',rb:'',x:{}},cmOpen='',cmReply='',cmCircle='',cmCNew=false,cmThread='',cmNew=false,cmCmp='',cmPq='',cmJi=-1,cmJc='';
const cmCanVote=()=>!['auditor','admin'].includes(me.role),cmCanPost=()=>me.role!=='auditor',cmCanSocial=()=>!['auditor','admin'].includes(me.role),cmCanMsg=()=>me.role!=='admin';
const CM_IC={
 survey:'<svg viewBox="0 0 24 24"><rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 4V3h6v1M9 11h6M9 15h4"/></svg>',
 vote:'<svg viewBox="0 0 24 24"><path d="M4 14h16v6H4zM7 14l2-10 6 2-2 8M9 20v-3"/></svg>',
 book:'<svg viewBox="0 0 24 24"><path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2zM4 19a2 2 0 0 1 2-2h13"/></svg>',
 msg:'<svg viewBox="0 0 24 24"><path d="M4 6.5A2.5 2.5 0 0 1 6.5 4h11A2.5 2.5 0 0 1 20 6.5v7a2.5 2.5 0 0 1-2.5 2.5H11l-4.5 4v-4A2.5 2.5 0 0 1 4 13.5z"/></svg>',
 people:'<svg viewBox="0 0 24 24"><circle cx="9" cy="8" r="3.2"/><path d="M3 20c0-3.5 2.7-6 6-6s6 2.5 6 6M16 5.5a3 3 0 0 1 0 5.5M18 14.3c1.8.8 3 2.7 3 5.7"/></svg>'};
const cmRow=(ic,k,title,sub,count,go)=>`<button type="button" class="cx-item cx-k${k}${count?'':' rest'}" onclick="${go}"><span class="cx-chip" aria-hidden="true">${CM_IC[ic]}</span><span><b>${title}</b><small>${sub}</small></span>${count?`<span class="cx-badge" aria-label="${count} waiting">${count}</span>`:''}</button>`;
function cmSave(){
 if(!document.querySelector('.cm'))return;const g=id=>document.getElementById(id);
 if(g('sgt'))cmD.bt=g('sgt').value;if(g('sgb'))cmD.ba=g('sgb').value;if(g('rfa'))cmD.rt=g('rfa').value;if(g('rfb'))cmD.rb=g('rfb').value;
 document.querySelectorAll('.cm [data-d]').forEach(e=>{cmD.x[e.id]=e.value});
}
['input','change'].forEach(t=>document.addEventListener(t,e=>{if(e.target.closest&&e.target.closest('.cm'))cmSave()}));
function cmSet(t){if(typeof cmRec!=='undefined'){if(cmRec)cmRecStop(false);if(cmAtt)cmAttClear()}if(t==='refl'&&cmTab!=='refl'){cmFreshSince=cmSg('refl');cmMarkRefl()}cmTab=t;cmCmp='';cmFilter='all';cmThread='';cmNew=false;cmCircle='';cmCNew=false;render();jumpTop()}
/* Community navigation v3: a dashboard home (cmHome) of tiles; every tile opens its own page (cmSet) with a back button (cmBar).
   Page ids are unchanged: today, book, refl, circ, msg, jr, me. Directory opens the existing ppl page. */
const CM_SVG=p=>`<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
document.head.insertAdjacentHTML('beforeend',`<style>
#app .cq{max-width:520px;margin:0 auto;color:#041A4B}
#app .cq-sky{border-radius:28px;padding:22px 12px 8px;background:radial-gradient(circle at 50% 58%,#1B4DB3 0,#062B72 30%,#020C2B 75%);color:#fff;text-align:center;overflow:hidden}
#app .cq h1{margin:0;font-size:30px;font-weight:800;letter-spacing:-.02em;color:#fff!important}
#app .cq-sky>p{margin:4px 0 0;color:#C9D6F2!important}
#app .cq-map{position:relative;aspect-ratio:1;margin-top:8px}
#app .cq-map>svg{position:absolute;inset:0;width:100%;height:100%;fill:none;stroke:#8FA9E040;stroke-width:.3}
#app .cq-map line.live{stroke:#F0BC48;stroke-width:.7}
#app .cq button{font-family:inherit;cursor:pointer}
#app .cq-core,#app .cq-node{position:absolute;transform:translate(-50%,-50%);border:0;padding:0;background:none!important;color:#fff!important}
#app .cq-core{left:50%;top:49%;width:27%;aspect-ratio:1;border-radius:50%;background:#E0A830!important;color:#041A4B!important;box-shadow:0 0 0 8px #E0A83026,0 0 34px #E0A83080;display:grid;place-content:center}
#app .cq-core b{font-size:28px;line-height:1}
#app .cq-core small{font-size:10px;font-weight:700;padding:0 6px}
#app .cq-node{width:23%;display:grid;justify-items:center;gap:5px}
#app .cq-node>span{position:relative;display:grid;place-content:center;width:52px;height:52px;border-radius:50%;background:#0A1C4F;border:1px solid #5F7DC4;color:#EAF0FF}
#app .cq-node.live>span{border:2px solid #F0BC48}
#app .cq svg{stroke-linecap:round;stroke-linejoin:round}
#app .cq-node span svg,#app .cq-row span svg{width:23px;height:23px}
#app .cq-node small{font-size:11.5px;color:#EAF0FF}
#app .cq-node em{position:absolute;top:-4px;right:-4px;min-width:19px;border-radius:10px;background:#F0BC48;color:#041A4B;font:700 11px/19px sans-serif;font-style:normal}
#app .cq-now h2{margin:22px 4px 10px;font-size:18px}
#app .cq-row{display:flex;gap:14px;align-items:center;width:100%;min-height:64px;margin-bottom:10px;padding:12px 16px;border:1px solid #DCE5F7;border-radius:18px;background:#fff!important;color:#041A4B!important;text-align:left}
#app .cq-row>span:first-child{display:grid;place-content:center;width:42px;height:42px;border-radius:13px;background:#E1E9F7;flex:none}
#app .cq-row b,#app .cq-row small{display:block;overflow-wrap:anywhere}
#app .cq-row small{color:#41527F}
#app .cq-pulse,#app .cq-voice{margin-top:16px;padding:18px;border-radius:22px;background:#fff;border:1px solid #DCE5F7}
#app .cq-pulse h2,#app .cq-voice h2{margin:0;font-size:18px}
#app .cq-pulse p{margin:2px 0 0;color:#41527F}
#app .cq-bar{display:flex;gap:6px;margin:12px 0}
#app .cq-bar i{flex:1;height:8px;border-radius:4px;background:#E1E9F7}
#app .cq-bar i.on{background:#E0A830}
#app .cq ul{list-style:none;margin:0;padding:0}
#app .cq li button{display:flex;align-items:center;gap:12px;width:100%;min-height:48px;border:0;background:none!important;color:#041A4B!important;text-align:left}
#app .cq li i{display:grid;place-content:center;width:24px;height:24px;border-radius:50%;border:2px solid #8FA9E0;font-style:normal;font-weight:700}
#app .cq li .ok i{background:#E0A830;border-color:#E0A830}
#app .cq li span{margin-left:auto;color:#8A5F0E}
#app .cq-next,#app .cq-voice button{width:100%;min-height:50px;margin-top:12px;border:0;border-radius:15px;background:#041A4B!important;color:#fff!important;font-weight:700}
#app .cq-voice{background:#FEF8E8;border-color:#F3CB6A}
#app .cq-voice b{display:block;margin-top:10px;font-size:17px;overflow-wrap:anywhere}
#app .cq-voice p{margin:4px 0 8px;display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden}
#app .cq button:active{filter:brightness(1.15);scale:.96}
#app .cq-node.live>span{animation:cq-pulse 1.6s 3}
@keyframes cq-pulse{50%{box-shadow:0 0 0 9px #F0BC4840}}
@media(prefers-reduced-motion:reduce){#app .cq-node.live>span{animation:none}}
#app#app#app .cq-dock{display:flex;gap:8px;overflow-x:auto;margin:0 0 14px;padding:8px;border-radius:20px;background:#020C2B;scrollbar-width:none}
#app#app#app .cq-dock button{flex:none;min-height:42px;padding:0 15px;border:0;border-radius:14px;background:none!important;color:#C9D6F2!important;cursor:pointer}
#app#app#app .cq-dock button[aria-current]{background:#E0A830!important;color:#041A4B!important;font-weight:700}
#app#app#app .cx-page .cm-head,#app#app#app .cx-page .cx-hero{border-radius:26px;padding:24px 20px;background:radial-gradient(circle at 90% 0,#1B4DB3,transparent 62%),#031440!important;box-shadow:0 14px 34px #03144033}
#app .cx-page .cm-head :is(h1,h2,h3,p,b,small){color:#fff!important}
#app .cx-page :is(.vc-card,.vc-item,.cx-card,.lt-card,.tz-card,.cm-bk,.cc-post,.cx-item){border:1px solid #DCE5F7;border-radius:20px;box-shadow:0 6px 18px #03144012}
#app .cx-page .vc-empty{border:1px dashed #8FA9E0;border-radius:20px;background:#fff;padding:22px;text-align:center}
#app .cx-page .vc-btn{min-height:48px;border-radius:15px;font-weight:700}
#app .cx-page .vc-btn.p{background:#041A4B!important;border-color:#041A4B!important;color:#fff!important}
#app .cx-page .vc-chips{margin-top:14px}
#app .cx-page .vc-chip{border-radius:14px;min-height:40px}
#app .cx-page :is(input:not([type=checkbox]):not([type=radio]),textarea,select){border-radius:14px;border:1px solid #C9D6F2;background:#F8FAFF;min-height:46px}
#app .cx-page :is(input,textarea,select,button):focus-visible{outline:3px solid #E0A830;outline-offset:2px}
</style>`);
const CM_TI={
 today:CM_SVG('<rect x="3.5" y="5" width="17" height="15" rx="2"/><path d="M3.5 10h17M8 3v4M16 3v4M9 15l2 2 4-4"/>'),
 book:CM_SVG('<path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2zM4 19a2 2 0 0 1 2-2h13"/>'),
 refl:CM_SVG('<path d="M4 6.5A2.5 2.5 0 0 1 6.5 4h11A2.5 2.5 0 0 1 20 6.5v7a2.5 2.5 0 0 1-2.5 2.5H11l-4.5 4v-4A2.5 2.5 0 0 1 4 13.5z"/><path d="M8 9h8M8 12h5"/>'),
 circ:CM_SVG('<circle cx="9" cy="8" r="3.2"/><path d="M3 20c0-3.5 2.7-6 6-6s6 2.5 6 6M16 5.5a3 3 0 0 1 0 5.5M18 14.3c1.8.8 3 2.7 3 5.7"/>'),
 msg:CM_SVG('<rect x="3" y="5" width="18" height="14" rx="2.5"/><path d="M3.5 7.5l8.5 6 8.5-6"/>'),
 me:CM_SVG('<path d="M3.5 17l6-6 4 4 7-8"/><path d="M15.5 7h5v5"/>'),
 twin:CM_SVG('<path d="M12 21v-8"/><path d="M12 13c0-4 2.6-6.5 7-6.5 0 4-2.6 6.5-7 6.5z"/><path d="M12 15c0-3-2-5-5.5-5 0 3 2 5 5.5 5z"/>'),

 biz:CM_SVG('<path d="M9 18h6M10 21h4"/><path d="M12 3a6 6 0 0 0-3.6 10.8c.6.5.9 1.1.9 1.7V16h5.4v-.5c0-.6.3-1.2.9-1.7A6 6 0 0 0 12 3z"/>'),
 dir:CM_SVG('<circle cx="12" cy="8" r="3.4"/><path d="M5 20c0-3.9 3.1-6.5 7-6.5s7 2.6 7 6.5"/>'),
 mtg:CM_SVG('<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21M8.5 21h7"/>'),
 lit:CM_SVG('<path d="M2.5 9.5L12 5l9.5 4.5L12 14z"/><path d="M6.5 11.8V16c0 1.2 2.5 2.5 5.5 2.5s5.5-1.3 5.5-2.5v-4.2M21.5 9.5V15"/>')
},CM_LABEL={home:'Community',today:'Today',book:'Book club',refl:'Reflections',circ:'Study circles',msg:'Messages',me:'My activity',biz:'Business proposal',lit:'Financial Literacy'};
/* Financial Literacy Series: members read published sessions (upcoming + notes from previous sessions) */
let cmLitS,cmLitLoading=false,cmLitErr='',cmLitOpen='';
function cmLitLoad(force){if(cmLitLoading||(cmLitS!==undefined&&!force))return;cmLitLoading=true;
 db.collection('literacySessions').where('published','==',true).get().then(q=>{cmLitS=q.docs.map(d=>Object.assign({id:d.id},d.data()));cmLitErr=''}).catch(e=>{cmLitS=cmLitS||[];cmLitErr='Could not load sessions. Please try again.'}).finally(()=>{cmLitLoading=false;if(typeof tab!=='undefined'&&tab==='com'&&(cmTab==='lit'||cmTab==='home')){const a=document.activeElement;if(!(a&&/INPUT|TEXTAREA|SELECT/.test(a.tagName)))render()}})}
const cmLitToday=()=>{const d=new Date(),z=n=>String(n).padStart(2,'0');return d.getFullYear()+'-'+z(d.getMonth()+1)+'-'+z(d.getDate())};
const cmLitKey=x=>String(x.date||'')+' '+String(x.time||'');
function cmLitSplit(){const t=cmLitToday(),a=cmLitS||[];return{up:a.filter(x=>x.date>=t).sort((p,q)=>cmLitKey(p).localeCompare(cmLitKey(q))),past:a.filter(x=>x.date<t).sort((p,q)=>cmLitKey(q).localeCompare(cmLitKey(p)))}}
function cmLitDate(x,long){const d=new Date(x.date+'T00:00:00');return isNaN(d)?esc(x.date):d.toLocaleDateString('en-GB',long?{weekday:'long',day:'numeric',month:'long',year:'numeric'}:{day:'numeric',month:'short',year:'numeric'})}
function cmLitBadge(x){const d=new Date(x.date+'T00:00:00');if(isNaN(d))return '';return `<span class="lt-date" aria-hidden="true"><i>${d.toLocaleDateString('en-GB',{month:'short'}).toUpperCase()}</i><b>${d.getDate()}</b></span>`}
const cmLitMeta=x=>`<div class="lt-meta"><span>${CM_LI.cal}${cmLitDate(x,true)}</span>${x.time?`<span>${CM_LI.clock}${esc(x.time)}</span>`:''}${x.presenter?`<span>${CM_LI.user}${esc(x.presenter)}</span>`:''}</div>`;
const CM_LI={cal:'<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3.5" y="5" width="17" height="15" rx="2"/><path d="M3.5 10h17M8 3v4M16 3v4"/></svg>',clock:'<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/></svg>',user:'<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8" r="3.5"/><path d="M5 20c0-3.9 3.1-6.5 7-6.5s7 2.6 7 6.5"/></svg>'};
function cmLitOpenToggle(id){cmLitOpen=cmLitOpen===id?'':id;render()}
let cmLitView='';
function cmLitSet(v){cmLitView=v;cmLitOpen='';render()}
function cmLitIn(x){const t=new Date(cmLitToday()+'T00:00:00'),d=new Date(x.date+'T00:00:00'),n=Math.round((d-t)/864e5);return n<=0?'Today':n===1?'Tomorrow':'In '+n+' days'}
function cmLit(){
 cmLitLoad();
 if(cmLitS===undefined)return `<div class="cx-hero lt-hero"><h2>Financial Literacy</h2><p>Loading sessions…</p></div>`;
 const {up,past}=cmLitSplit(),withNotes=past.filter(x=>x.notes&&x.notes.trim()).length,view=cmLitView||(up.length||!past.length?'up':'past');
 const next=up[0],rest=up.slice(1);
 const reg=(x,c)=>`<a class="lt-btn${c?' '+c:''}" href="literacy.html" target="_blank" rel="noopener">Register for free</a>`;
 const feat=x=>`<article class="lt-feat"><span class="lt-pill">NEXT SESSION · ${cmLitIn(x).toUpperCase()}</span><h4>${esc(x.title)}</h4>${cmLitMeta(x)}${x.topic?`<p class="lt-ftopic">${esc(x.topic)}</p>`:''}${reg(x,'gold')}</article>`;
 const upCard=x=>`<article class="lt-card">${cmLitBadge(x)}<div class="lt-body"><span class="lt-in">${cmLitIn(x)}</span><h4>${esc(x.title)}</h4>${cmLitMeta(x)}${x.topic?`<p class="lt-topic">${esc(x.topic)}</p>`:''}${reg(x)}</div></article>`;
 const pastCard=x=>{const open=cmLitOpen===x.id,n=(x.notes||'').trim(),has=!!n,pv=n.length>110?n.slice(0,110).replace(/\s+\S*$/,'')+'…':n;
  return `<article class="lt-card lt-past${open?' on':''}"><div role="button" tabindex="0" class="lt-head" aria-expanded="${open}" onclick="cmLitOpenToggle('${esc(x.id)}')" onkeydown="if(event.key==='Enter'||event.key===' '){event.preventDefault();cmLitOpenToggle('${esc(x.id)}')}">${cmLitBadge(x)}<span class="lt-body"><h4>${esc(x.title)}</h4><span class="lt-sub">${cmLitDate(x)}${x.presenter?' · '+esc(x.presenter):''}</span>${!open&&has?`<span class="lt-pv">${esc(pv.replace(/\s+/g,' '))}</span>`:''}</span></div>${open?`<div class="lt-notes">${x.topic?`<p class="lt-topic">${esc(x.topic)}</p>`:''}${has?`<h5>Session notes</h5><div class="lt-text">${esc(x.notes)}</div>`:'<p class="lt-empty">Notes for this session have not been added yet.</p>'}</div>`:''}</article>`};
 const tab=(v,l,n)=>`<div role="tab" tabindex="0" aria-selected="${view===v}" class="lt-t${view===v?' on':''}" onclick="cmLitSet('${v}')" onkeydown="if(event.key==='Enter'||event.key===' '){event.preventDefault();cmLitSet('${v}')}">${l}<em>${n}</em></div>`;
 const body=view==='up'
  ?(up.length?feat(next)+(rest.length?`<h3 class="cx-grp">Also coming up</h3>${rest.map(upCard).join('')}`:''):'<div class="lt-none"><b>No upcoming sessions yet</b><span>New sessions are announced regularly. Please check back soon.</span></div>')
  :(past.length?past.map(pastCard).join(''):'<div class="lt-none"><b>No previous sessions yet</b><span>Notes will appear here after each session.</span></div>');
 return `<div class="cx-hero lt-hero"><span class="lt-eyebrow">FREE · OPEN TO EVERYONE</span><h2>Financial Literacy</h2><p>Sessions on saving, investing and building generational wealth.</p><div class="lt-stats"><div><b>${up.length}</b><span>Upcoming</span></div><div><b>${past.length}</b><span>Held</span></div><div><b>${withNotes}</b><span>With notes</span></div></div></div>
${cmLitErr?`<p class="lt-err">${esc(cmLitErr)}</p>`:''}
<div class="lt-tabs" role="tablist">${tab('up','Upcoming',up.length)}${tab('past','Previous',past.length)}</div>
<div class="lt-sec" role="tabpanel">${body}</div>`}
function cmBack(){
 if(typeof cmRec!=='undefined'){if(cmRec)cmRecStop(false);if(cmAtt)cmAttClear()}
 if(cmTab==='circ'&&cmCircle){cmCircle='';cmRe();jumpTop();return}
 if(cmTab==='msg'&&cmThread){cmThread='';cmRe();jumpTop();return}
 cmSet('home');
}
const cmBar=()=>''; /* moving back is left to the device's own back gesture or button */
/* one dashboard tile: tone = navy | gold | blue */
const cmTile=(cls,tone,icon,title,sub,badge,go)=>`<button type="button" class="cx-tile ${cls||''} t-${tone}" onclick="${go}"><span class="cx-ti" aria-hidden="true">${icon}</span><span class="cx-tt"><b>${title}</b><small>${sub}</small></span>${badge?`<em class="cx-tb${tone==='feat'?'':' bl'}" aria-label="${badge}">${badge}</em>`:''}</button>`;
function cmLitSub(){cmLitLoad();if(cmLitS===undefined)return 'Sessions & notes';const {up,past}=cmLitSplit();return up.length?'Next: '+cmLitDate(up[0]):past.length?vcPlural(past.length,'past session')+' · notes':'Sessions & notes'}
function cmMtgSub(){try{if(typeof mtList==='undefined'||!mtList.length)return 'Join by audio · minutes';
 if(mtList.some(m=>m.status==='live'))return 'Live now';
 const up=mtList.filter(m=>m.status==='scheduled'&&mtEnd(m)>Date.now()).sort((a,b)=>mtMs(a)-mtMs(b))[0];
 return up?'Next: '+mtDayLabel(mtMs(up)):'No meetings scheduled'}catch(e){return 'Join by audio · minutes'}}
function cmHome(D,need){
 const cs=circles.length,ms=cmConvs().length,soc=cmCanSocial(),cur=D.A.length?cmCum(D.A,ym(new Date())):null,stg=cur?cmStage(cur.gp):0,nxt=CM_ST[stg+1];
 const twin=!cur?'Starts with your first entry':CM_ST[stg][1]+(nxt?' · '+(nxt[0]-cur.gp)+' pts to '+nxt[1].toLowerCase():' · fully grown');
 const nextEv=D.ev?esc(D.ev.title||'Next event'):'';
 const twinIc=CM_TI.twin;
 const row=(ic,t,sub,n,go)=>`<button type="button" class="mx-line" onclick="${go}"><span class="mx-ico">${ic}</span><span class="mx-txt"><b>${t}</b><small>${sub}</small></span>${n?`<span class="mx-count">${Number(n)||'New'}</span>`:'<span class="mx-go" aria-hidden="true">›</span>'}</button>`,card=(t,rows)=>`<section class="mx-card"><h2>${t}</h2>${rows}</section>`;
 const book=D.win?'Reading: '+esc(D.win.p.title):D.my?'You have voted':D.rank.length?vcPlural(D.rank.length,'book')+' to vote on':'Suggest a book';
 const spaces=[soc&&['biz','Proposals',0,"cmSet('biz')"],['book','Book club',0,"cmSet('book')"],['refl','Reflections',D.al.refl,"cmSet('refl')"],['circ','Circles',D.al.circ,"cmSet('circ')"],['msg','Messages',D.al.msg,"cmSet('msg')"],['dir','Members',0,"goTab('ppl')"],['lit','Literacy',0,"cmSet('lit')"],['me','My activity',0,"cmSet('me')"]].filter(Boolean);
 const xy=n=>{const a=n/spaces.length*2*Math.PI-Math.PI/2;return [(50+38*Math.cos(a)).toFixed(1),(49+38*Math.sin(a)).toFixed(1)]};
 const now=(k,t,sub,go)=>`<button type="button" class="cq-row" onclick="${go}"><span>${CM_TI[k]}</span><span><b>${t}</b><small>${sub}</small></span></button>`;
 const first=esc(String((typeof me!=='undefined'&&me&&me.name)||'').trim().split(/\s+/)[0]||''),month=ym(new Date());
 const steps=[D.canV&&(D.my||D.rank.length)&&['Vote on a book',!!D.my,"cmSet('book')"],soc&&['Share a reflection',D.myR.some(p=>p.month===month),"cmSet('refl')"],soc&&['Join a study circle',circles.some(c=>cmIn(c.id)),"cmSet('circ')"]].filter(Boolean);
 const done=steps.filter(x=>x[1]).length,next=steps.find(x=>!x[1]);
 const pulse=steps.length?`<section class="cq-pulse"><h2>Your month</h2><p>${done} of ${steps.length} done</p><div class="cq-bar">${steps.map((x,n)=>`<i${n<done?' class="on"':''}></i>`).join('')}</div><ul>${steps.map(([t,ok,go])=>`<li><button type="button" class="${ok?'ok':''}" onclick="${go}"><i aria-hidden="true">${ok?'✓':''}</i>${t}<span>${ok?'Done':''}</span></button></li>`).join('')}</ul>${next?`<button type="button" class="cq-next" onclick="${next[2]}">${next[0]}</button>`:'<p>You showed up in full this month. Thank you.</p>'}</section>`:'';
 const v=D.refl.filter(p=>p.uid!==(typeof U!=='undefined'&&U&&U.uid)).sort((a,b)=>cmMs(b)-cmMs(a))[0];
 const voice=soc&&v?`<section class="cq-voice"><h2>From the community</h2><b>${esc(v.title||'')}</b><p>${esc(v.body||'')}</p><small>${esc(v.name||'A member')}</small><button type="button" onclick="cmSet('refl')">Read and reply</button></section>`:'';
 return `<div class="cq"><section class="cq-sky"><h1>${first?'Hello, '+first:'Community'}</h1><p>${cs?vcPlural(cs,'study circle'):'Your circle starts here'}${D.refl.length?', '+vcPlural(D.refl.length,'reflection')+' shared':''}</p><div class="cq-map"><svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="49" r="38"/>${spaces.map((s,n)=>`<line x1="50" y1="49" x2="${xy(n)[0]}" y2="${xy(n)[1]}"${s[2]?' class="live"':''}/>`).join('')}</svg><button type="button" class="cq-core" onclick="cmSet('today')"><b>${need||'✓'}</b><small>${need?'waiting for you':'all clear'}</small></button>${spaces.map(([k,t,n,go],x)=>`<button type="button" class="cq-node${n?' live':''}" style="left:${xy(x)[0]}%;top:${xy(x)[1]}%" onclick="${go}"><span>${CM_TI[k]}${n?`<em>${Number(n)||'•'}</em>`:''}</span><small>${t}</small></button>`).join('')}</div></section>${pulse}${voice}<section class="cq-now"><h2>Happening now</h2>${D.ev?now('me',nextEv,'Next event. Open Today',"cmSet('today')"):''}${now('book','Book club',book,"cmSet('book')")}${now('lit','Financial Literacy',cmLitSub(),"cmSet('lit')")}</section></div>`;
}
function cmFilt(f){cmFilter=f;render()}
function cmRing(p,val,lab,c){const r=26,L=2*Math.PI*r,d=Math.max(0,Math.min(1,p))*L;return `<div class="cm-ring"><svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="${r}" class="bg"/><circle cx="32" cy="32" r="${r}" class="fg" style="stroke:${c};stroke-dasharray:${d.toFixed(1)} ${L.toFixed(1)}${d<=0?';stroke-opacity:0':''}"/></svg><b>${val}</b><span>${lab}</span></div>`}
function cmData(){
 const now=new Date(),mo=ym(new Date(now.getFullYear(),now.getMonth()+1,1)),A=mine.filter(e=>e.status==='approved'),canV=cmCanVote();
 const sg=posts.filter(p=>p.kind==='suggestion'&&p.month===mo),cnt=id=>votes.filter(v=>v.kind==='book'&&v.target===id).length,my=votes.find(v=>v.id===mo+'_'+U.uid);
 const rank=sg.map(p=>({p,n:cnt(p.id)})).sort((a,b)=>b.n-a.n||cmMs(a.p)-cmMs(b.p)),refl=posts.filter(p=>p.kind==='reflection');
 const sv=canV?svs.filter(s=>s.status==='open'&&!resp.some(r=>r.survey===s.id)).length:0;
 const pl=canV?polls.filter(p=>p.status==='open'&&!pollBallots.some(b=>b.id===p.id+'_'+U.uid)).length:0;
 const mt=canV?motions.filter(m=>m.status==='open'&&!ballots.some(b=>b.motion===m.id)).length:0;
 const ev=events.filter(e=>e.start&&e.start.toDate&&e.start.toDate()>now)[0];
 const cur=ym(now),rc=posts.filter(p=>p.kind==='suggestion'&&p.month===cur).map(p=>({p,n:cnt(p.id)})).sort((a,b)=>b.n-a.n||cmMs(a.p)-cmMs(b.p)),win=rc.length&&rc[0].n>0?rc[0]:null;
 return{al:cmAlerts(),mo,cur,win,my,rank,refl,sv,vt:pl+mt,ev,A,st:streak(A),bd:badges(A),myR:refl.filter(p=>p.uid===U.uid),canV,unread:cmConvs().filter(c=>c.un).length};
}
function cmRegister(){
 if(cmRegd===U.uid||!cmCanMsg())return;cmRegd=U.uid;
 if(roster.some(r=>r.id===U.uid&&r.name===me.name))return;
 db.collection('roster').doc(U.uid).set({name:me.name,updatedAt:TS()}).then(()=>{if(!roster.some(r=>r.id===U.uid))roster=[...roster,{id:U.uid,name:me.name}]}).catch(()=>{cmRegd=''});
}
/* Lists every ACTIVE member in the roster (officers/Administrator only, once per sign-in), so members can message people who have never opened Community. */
let rosterTried='';
async function rosterBackfill(){
 try{
  if(!U||!me||rosterTried===U.uid||!['admin','cfo','secretary','auditor','cio'].includes(me.role))return;
  rosterTried=U.uid;
  const have=new Map(roster.map(r=>[r.id,r.name])),need=Object.values(members||{}).filter(m=>m&&m.id&&m.id!==U.uid&&m.status==='active'&&m.role!=='admin'&&m.name&&have.get(m.id)!==m.name);
  for(let i=0;i<need.length;i+=10){const b=db.batch();need.slice(i,i+10).forEach(m=>b.set(db.collection('roster').doc(m.id),{name:m.name,updatedAt:TS()}));await b.commit();need.slice(i,i+10).forEach(m=>{roster=[...roster.filter(r=>r.id!==m.id),{id:m.id,name:m.name}]})}
 }catch(e){console.warn('Member roster update skipped:',e&&e.code||e)}
}
function com(){
 cmRegister();
 if(cmUid!==U.uid){cmUid=U.uid;cmTab='home';cmFilter='all';cmFlash='';cmD={bt:'',ba:'',rt:'',rb:'',x:{}};cmOpen='';cmReply='';cmCircle='';cmCNew=false;cmThread='';cmNew=false;cmCmp='';cmJi=-1;cmJc=''}else if(!cmNoSave)cmSave();
 cmNoSave=false;const D=cmData(),fl=cmFlash;cmFlash='';
 const need=D.sv+D.vt+(D.canV&&!D.my&&D.rank.length?1:0)+D.unread;
 const page=cmTab==='book'?cmBook(D):cmTab==='refl'?cmRefl(D):cmTab==='me'?cmMe(D):cmTab==='circ'?cmCirc(D):cmTab==='msg'?cmMsg(D):cmTab==='today'?cmToday(D,need):cmTab==='biz'?cmBiz(D):cmTab==='lit'?cmLit():'';
 const flash=fl?`<div class="vc-flash" role="status">${esc(fl)}</div>`:'';
 if(cmTab==='home'||!page)return `<div class="vc cm cx cx-home">${flash}${cmHome(D,need)}</div>`;
 const dock=cmThread?'':`<nav class="cq-dock" aria-label="Community spaces">${[['home','Map'],['today','Today'],cmCanSocial()&&['biz','Proposals'],['book','Book club'],['refl','Reflections'],['circ','Circles'],['msg','Messages'],['lit','Literacy'],['me','My activity']].filter(Boolean).map(([k,t])=>`<button type="button"${cmTab===k?' aria-current="page"':''} onclick="cmSet('${k}')">${t}</button>`).join('')}</nav>`;
 /* keep the open space visible in the switcher */
 setTimeout(()=>{const c=document.querySelector('.cq-dock [aria-current]');if(c)c.parentNode.scrollLeft=c.offsetLeft-c.parentNode.offsetLeft-40},0);
 return `<div class="vc cm cx cx-page">${dock}<div role="region" aria-label="${CM_LABEL[cmTab]||'Community'}">${flash}${page}</div></div>`;
}
function cmToday(D,need){
 const rows=[];
 if(D.canV){
  rows.push(cmRow('survey',1,'Surveys',D.sv?'Takes about a minute each':'Nothing waiting',D.sv,"goTab('voice')"));
  rows.push(cmRow('vote',2,'Votes and polls',D.vt?'Motions and polls need your vote':'Nothing open',D.vt,"goTab('vote')"));
 }
 if(cmCanMsg())rows.push(cmRow('msg',5,'Messages',D.unread?'New messages from members':'Talk privately with a member',D.unread,"cmSet('msg')"));
 rows.push(cmRow('book',3,'Next month’s book',D.my?'You have voted':D.canV&&D.rank.length?'Cast your vote':D.rank.length?'Votes so far':'Be first to suggest',0,"cmSet('book')"));
 const when=D.ev?D.ev.start.toDate():null,
 ev=`<div class="cx-card cx-when"><div class="cx-date" aria-hidden="true"><i>${when?when.toLocaleDateString('en-GB',{month:'short'}).toUpperCase():'NEXT'}</i><b>${when?when.getDate():'–'}</b></div><div><h3>${D.ev?esc(D.ev.title||'Next event'):'Nothing scheduled'}</h3><p>Events and meetings</p></div><button type="button" class="vc-btn ghost sm cx-cal" onclick="goTab('cal')">Calendar</button></div>`;
 return `<div class="cm-head t"><span>TODAY</span><b>${need?vcPlural(need,'thing')+' waiting':'All caught up'}</b><small>${need?'Take a minute to clear these.':'Nothing needs you right now.'}</small></div>
<h3 class="cx-sec first">Needs your attention</h3><div class="cx-card cx-list">${rows.join('')}</div>
<h3 class="cx-sec">Coming up</h3>${ev}`;
}
function cmBook(D){
 const top=D.rank[0]?D.rank[0].n:0,mx=Math.max(1,top),lab=new Date(Number(D.mo.slice(0,4)),Number(D.mo.slice(5,7))-1,1).toLocaleDateString('en-GB',{month:'long',year:'numeric'});
 const list=D.rank.length?D.rank.map((x,i)=>{const mine=D.my&&D.my.target===x.p.id;return `<article class="vc-item cm-bk${mine?' is-mine':''}"><div class="vc-ih"><span class="cm-pos">${i+1}</span><div class="vc-who"><b>${esc(x.p.title)}</b><span>${esc(x.p.body||'')}${x.p.body?' · ':''}suggested by ${esc(x.p.name)}</span></div>${i===0&&x.n?'<span class="vc-chip is-ok">Leading</span>':''}</div><div class="vc-prog" aria-hidden="true"><i style="width:${Math.round(x.n*100/mx)}%"></i></div><div class="vc-row"><span class="vc-count">${vcPlural(x.n,'vote')}</span><span class="vc-gap"></span>${D.canV?`<button type="button" class="vc-btn${mine?'':' ghost'} sm" onclick="vb('${x.p.id}','${D.mo}')">${mine?'Your vote ✓':D.my?'Vote for this instead':'Vote'}</button>`:''}</div></article>`}).join(''):'<p class="vc-empty">No suggestions for next month yet. Suggest a book below.</p>';
 const form=!cmCanPost()?'':cmCmp!=='book'?`<div class="vc-row"><button type="button" class="vc-btn p" onclick="cmCmp='book';cmRe()">Suggest a book</button></div>`:`<section class="vc-card"><h3>Suggest a book</h3><label for="sgt">Book title</label><input id="sgt" maxlength="150" value="${esc(cmD.bt)}"><label for="sgb">Author and why (optional)</label><input id="sgb" maxlength="150" value="${esc(cmD.ba)}"><div class="vc-row"><span class="vc-gap"></span><button type="button" class="vc-btn" onclick="sugg('${D.mo}')">Suggest this book</button></div><div id="cmbm" class="msg" role="status"></div></section>`;
 const curLab=new Date(Number(D.cur.slice(0,4)),Number(D.cur.slice(5,7))-1,1).toLocaleDateString('en-GB',{month:'long',year:'numeric'}),win=D.win?`<div class="bk-win"><span>BOOK OF THE MONTH · ${esc(curLab)}</span><b>${esc(D.win.p.title)}</b><small>${D.win.p.body?esc(D.win.p.body)+' · ':''}won with ${vcPlural(D.win.n,'vote')}</small></div>`:'';
 return `${win}<div class="cm-head b"><span>NEXT MONTH’S BOOK · ${esc(lab)}</span><b>${D.rank.length?vcPlural(D.rank.length,'book')+' nominated':'No books yet'}</b><small>${D.canV?'Look through the list and vote for one book. Tap another book to change your vote. The book with the most votes becomes the book of the month.':'Members vote for the next book. The book with the most votes becomes the book of the month.'}</small></div><div id="cmvm" class="msg" role="status"></div>${list}${form}`;
}
function cmPost(p){return `<article class="vc-item"><div class="vc-ih"><span class="vc-av" aria-hidden="true">${esc((p.name||'?').trim()[0].toUpperCase())}</span><div class="vc-who"><b>${esc(p.name)}</b><span>${when(p)}</span></div><span class="vc-chip is-anon">${esc(p.title)}</span></div><p class="vc-text">${esc(p.body)}</p></article>`}
function cmRefl(D){
 cmFa=cmRefAct(cmFreshSince);const fn=cmFa.likes.length+cmFa.comments.length,fresh=fn?`<div class="cx-fresh" role="status"><b>${fn}</b><span>new on your reflections: ${[cmFa.likes.length&&vcPlural(cmFa.likes.length,'like'),cmFa.comments.length&&vcPlural(cmFa.comments.length,'comment')].filter(Boolean).join(' and ')}</span></div>`:'';
 const all=D.refl,show=(cmFilter==='mine'?D.myR:all).slice(0,30);
 const form=!cmCanPost()?'':cmCmp!=='refl'?`<div class="vc-row"><button type="button" class="vc-btn p" onclick="cmCmp='refl';cmRe()">Share a reflection</button></div>`:`<section class="vc-card"><h3>Share your reflection</h3><p class="vc-help">Key lessons from what you read and how you will apply them.</p><label for="rfa">Book title</label><input id="rfa" maxlength="150" value="${esc(cmD.rt)}"><label for="rfb">Your reflection</label><textarea id="rfb" rows="4" maxlength="1500" oninput="vcCount('rfb','rfc',1500)">${esc(cmD.rb)}</textarea><div class="vc-row"><span id="rfc" class="vc-count">${cmD.rb.length} / 1500</span><span class="vc-gap"></span><button type="button" class="vc-btn" onclick="refl()">Share with members</button></div><div id="cm" class="msg" role="status"></div></section>`;
 return `<div class="cm-head r"><span>REFLECTIONS</span><b>${all.length}</b><small>shared by members so far</small></div>${fresh}${form}<div class="vc-chips" role="group" aria-label="Filter reflections"><button type="button" aria-pressed="${cmFilter==='all'}" onclick="cmFilt('all')">All<em>${all.length}</em></button>${cmCanPost()?`<button type="button" aria-pressed="${cmFilter==='mine'}" onclick="cmFilt('mine')">Mine<em>${D.myR.length}</em></button>`:''}</div>${show.length?show.map(cmRefCard).join(''):`<p class="vc-empty">${cmFilter==='mine'?'You have not shared a reflection yet.':'No reflections yet.'}</p>`}`;
}
function cmMe(D){
 const nSv=svs.length,aSv=resp.filter(r=>r.uid===U.uid).length,vt=ballots.length+pollBallots.filter(b=>b.uid===U.uid).length;
 return `<div class="cm-head m"><span>MY ACTIVITY</span><b>${D.bd.length} badge${D.bd.length===1?'':'s'}</b><small>earned from reading, saving and attendance</small></div>
<div class="cm-rings">${cmRing(D.st/12,D.st,'Reading streak (months)','#E0A830')}${cmRing(D.myR.length/12,D.myR.length,'Reflections shared','#062B72')}${cmRing(nSv?aSv/nSv:0,aSv+'/'+nSv,'Surveys answered','#1B4DB3')}${cmRing(motions.length?Math.min(1,ballots.length/motions.length):0,vt,'Votes cast','#8A5F0E')}</div>
<h3 class="vc-sec">Badges <span>${D.bd.length}</span></h3>${D.bd.length?`<div class="cm-badges">${D.bd.map(b=>`<div><span aria-hidden="true">${b[0]}</span><b>${esc(b[1])}</b></div>`).join('')}</div>`:'<p class="vc-empty">No badges yet. Record a month of reading, save regularly or attend meetings to earn them.</p>'}`;
}
async function sugg(mo){
 if(cmBusy)return;cmSave();
 try{const t=cmD.bt.trim();if(!t)throw'Enter a book title.';cmBusy=true;
  await db.collection('posts').add({kind:'suggestion',title:t.slice(0,150),body:cmD.ba.trim().slice(0,1500),month:mo,uid:U.uid,name:me.name,createdAt:TS()});
  cmD.bt='';cmD.ba='';cmCmp='';cmNoSave=true;cmFlash='Book suggested. Members can vote for it now.';await refresh();render()}
 catch(e){note('cmbm',e)}finally{cmBusy=false}
}
async function refl(){
 if(cmBusy)return;cmSave();
 try{const t=cmD.rt.trim(),b=cmD.rb.trim();if(!t||!b)throw'Enter the book and your reflection.';cmBusy=true;
  await db.collection('posts').add({kind:'reflection',title:t.slice(0,150),body:b.slice(0,1500),month:ym(new Date()),uid:U.uid,name:me.name,createdAt:TS()});
  cmD.rt='';cmD.rb='';cmCmp='';cmNoSave=true;cmFlash='Reflection shared with members.';await refresh();render()}
 catch(e){note('cm',e)}finally{cmBusy=false}
}
async function vb(target,mo){
 if(cmBusy)return;const id=mo+'_'+U.uid,r=db.collection('votes').doc(id);
 try{cmBusy=true;if(votes.find(v=>v.id===id))await r.update({target,createdAt:TS()});else await r.set({kind:'book',key:mo,target,choice:'yes',uid:U.uid,createdAt:TS()});cmFlash='Vote saved.';await refresh();render()}
 catch(e){note('cmvm',e)}finally{cmBusy=false}
}

/* ================= SECTION B: Twin journey, comments and reactions, study circles, private messages =================
   New collections (see firestore.rules): reactions, messages, circles, circleMembers, circlePosts.
   Comments and replies reuse posts (kind 'comment', parent = reflection id; a reply has title 're:<comment id>'). */
const CM_RX=[['like','👍','Like'],['inspiring','✨','Inspiring'],['helpful','💡','Helpful']];
const cmMs=p=>p&&p.createdAt&&p.createdAt.toMillis?p.createdAt.toMillis():0;
const cmAv=n=>`<span class="vc-av" aria-hidden="true">${esc(((n||'?').trim()[0]||'?').toUpperCase())}</span>`;
const cmT=p=>p.createdAt&&p.createdAt.toDate?p.createdAt.toDate().toLocaleString('en-GB',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'}):'sending…';
const cmRe=()=>{cmSave();cmNoSave=true;render()};
const cmMon=k=>{const[y,m]=k.split('-').map(Number);return new Date(y,m-1,1).toLocaleDateString('en-GB',{month:'short',year:'numeric'})};
const cmComposer=(key,ph,go,mid,btn)=>cmCanSocial()?`<div class="cc-comp"><textarea id="${key}" data-d="1" rows="2" maxlength="600" placeholder="${ph}" aria-label="${ph}">${esc(cmD.x[key]||'')}</textarea><div class="vc-row"><span class="vc-gap"></span><button type="button" class="vc-btn sm" onclick="${go}">${btn||'Post'}</button></div><div id="${mid}" class="msg" role="status"></div></div>`:'';
async function cmReload(){
 const g=c=>db.collection(c),m=x=>x.docs.map(d=>({id:d.id,...d.data()})),s=q=>q.get().catch(()=>null);
 const r=await Promise.all([s(g('posts').orderBy('createdAt','desc').limit(500)),s(g('reactions')),s(g('circles').orderBy('createdAt','desc').limit(100)),s(g('circleMembers')),s(g('circlePosts').orderBy('createdAt','desc').limit(300)),s(g('messages').where('to','==',U.uid)),s(g('messages').where('from','==',U.uid)),s(g('roster'))]);
 if(r[0])posts=m(r[0]);if(r[1])reacts=m(r[1]);if(r[2])circles=m(r[2]);if(r[3])circMem=m(r[3]);if(r[4])circPosts=m(r[4]);if(r[5]&&r[6])msgs=[...m(r[5]),...m(r[6])];if(r[7])roster=m(r[7]);
}

/* ---------- Twin journey ---------- */
const CM_ST=[[0,'Core','Your Twin is switched on. Every approved entry powers it.'],[3,'Boot','Your Twin is starting up.'],[10,'Frame','Your Twin has built its first crown.'],[20,'Branched','Your Twin is extending its limbs.'],[35,'System','Your Twin is running as a full system.'],[55,'Network','Your Twin is fully grown.']];
const CM_MS={sv:[5e5,1e6,2e6,5e6,1e7,2e7,5e7],sh:[1,5,10,25,50,100],rd:[3,6,12,24],at:[3,6,12,24]};
function cmMonths(A){
 const ks=A.map(e=>(e.date||'').slice(0,7)).filter(Boolean).sort(),end=ym(new Date());
 if(!ks.length||ks[0]>end)return[end];
 const out=[];let[y,m]=ks[0].split('-').map(Number),k=ks[0];
 while(k<=end&&out.length<240){out.push(k);m++;if(m>12){m=1;y++}k=y+'-'+String(m).padStart(2,'0')}
 return out;
}
function cmCum(A,k){
 const u=A.filter(e=>(e.date||'').slice(0,7)<=k&&e.date),sv=u.filter(e=>e.type==='saving'),
  savings=sv.reduce((a,e)=>a+(Number(e.amount)||0),0),svM=new Set(sv.map(e=>e.date.slice(0,7))).size,
  shares=u.filter(e=>e.type==='share').reduce((a,e)=>a+(Number(e.shares)||0),0),
  rd=new Set(u.filter(e=>e.type==='reading').map(e=>e.date.slice(0,7))).size,
  att=u.filter(e=>e.type==='attendance'&&/^present/i.test(e.detail||'')).length,
  div=u.filter(e=>e.type==='dividend').reduce((a,e)=>a+(Number(e.amount)||0),0);
 return{savings,svM,shares,rd,att,div,gp:svM*2+shares*3+rd*2+att};
}
const cmStage=gp=>{let i=0;CM_ST.forEach((s,j)=>{if(gp>=s[0])i=j});return i};
/* A machine tree. Stage (growth points) sets crown and trunk size. Trunk cells = months saving, gold hexagons = shares,
   blue leaves = reading months, root lights = meetings, two trunk lamps = this month's saving and reading. */
function cmBot(st,shares,d){
 const n=v=>Math.min(12,Math.max(0,v||0)),GY=160,TH=[0,30,46,54,60,62][st],RX=[0,28,44,60,76,82][st],RY=[0,18,28,38,46,50][st],top=GY-TH,cy=top-RY*.55,
  M='#C9D4EA',J='#5B6F9E',G='#F0BC48',B='#6FD3FF';
 const dot=(x,y,r,f)=>`<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r}" fill="${f}"/>`;
 const hex=(x,y,r,f,k)=>`<path d="M${x.toFixed(1)} ${(y-r).toFixed(1)}l${(r*.87).toFixed(1)} ${r/2}v${r}l-${(r*.87).toFixed(1)} ${r/2}l-${(r*.87).toFixed(1)} -${r/2}v-${r}z" fill="${f}" stroke="${k}" stroke-width="1.2"/>`;
 let g='';
 /* roots: circuit cables, two meeting lights on each */
 [-1,1].forEach((s,a)=>[[58,6],[42,14],[24,18]].forEach(([l,h],i)=>{const x=120+s*l,k=(a*3+i)*2;g+=`<path d="M${120+s*6} ${GY-6}L${120+s*l*.5} ${GY+h}H${x}" fill="none" stroke="${J}" stroke-width="3" stroke-linejoin="round"/>`+dot(x,GY+h,3,k<n(d.att)?G:M)+dot(x-s*9,GY+h,2,k+1<n(d.att)?G:J)}));
 /* Offshoot trees exist only once dividends are earned; total dividends set their size, leaves and number. */
 const lv=[1,50000,200000,500000,1000000].filter(v=>(d.divTot||0)>=v).length;
 (lv>2?[22,218]:lv?[22]:[]).forEach(x=>{const h=14+lv*9,y=GY+4-h,leaf=[[0,-6],[-9,1],[9,1],[-9,-11],[9,-11],[0,-18]].slice(0,[0,1,3,3,5,6][lv]);
  g+=`<path d="M${x} ${GY+4}V${y}" stroke="${M}" stroke-width="${2+lv*.6}"/><path d="M${x} ${GY+4}H120" stroke="#5CE0A0" stroke-width="1.2" stroke-dasharray="3 3" fill="none"/>`+leaf.map((q,i)=>hex(x+q[0],y+q[1],lv>1?8:7,lv>3&&i%2===0?G:'#5CE0A0','#fff')).join('')});
 const leaves=[];
 if(st)for(let row=-4;row<=4;row++)for(let col=-6;col<=6;col++){const dx=col*16+(row&1?8:0),dy=row*13.5;if((dx/RX)**2+(dy/RY)**2<=1.05&&Math.hypot(dx,cy+dy-top)>18)leaves.push([120+dx,cy+dy])}
 leaves.forEach(q=>{g+=hex(q[0],q[1],9,'#24427F',J)});
 /* trunk and angled limbs */
 if(st){g+=`<path d="M104 ${GY}L112 ${GY-14}V${top}H128V${GY-14}L136 ${GY}Z" fill="${M}"/>`;
  [[-1,.55,.8],[1,.55,.8],[-1,.25,1],[1,.25,1],[0,1,0]].forEach(([s,f,h])=>{const x=120+s*RX*f,y=cy-RY*(s?h*.2:.6);g+=`<path d="M120 ${top+8}L${(120+x)/2} ${top-4}L${x.toFixed(1)} ${y.toFixed(1)}" fill="none" stroke="${M}" stroke-width="${s&&f>.4?3.5:4.5}" stroke-linejoin="round"/>`+dot(x,y,3.2,B)});}
 /* lit leaves are spread across the crown */
 const order=leaves.map((q,i)=>[q,(i*.618)%1]).sort((a,b)=>a[1]-b[1]).map(x=>x[0]),rd=Math.min(n(d.rd),order.length);
 order.slice(0,rd).forEach(q=>{g+=hex(q[0],q[1],8,B,'#fff')});
 order.slice(rd,rd+n(shares)).forEach(q=>{g+=hex(q[0],q[1],7,G,'#fff')});
 if(st){const p12=d.paid&&d.paid.slice(-12),h=(TH-16)/12;for(let i=0;i<12;i++)g+=`<rect x="115" y="${(GY-16-(i+1)*h+.4).toFixed(1)}" width="10" height="${Math.max(1,h-.9).toFixed(1)}" fill="${p12?(p12[i]?'#C89021':p12[i]===false?'#041A4A':'#263A6B'):i<n(d.svM)?'#C89021':'#263A6B'}"${p12&&p12[i]===false?' stroke="#FF7A7A" stroke-width=".8"':''}/>`;}
 if(d.goal>1){const f=Math.min(1.5,Math.sqrt(d.goal));g+=`<ellipse cx="120" cy="${cy}" rx="${Math.min(114,(RX+8)*f)}" ry="${Math.min(cy-3,(RY+8)*f)}" fill="none" stroke="#fff" stroke-opacity=".55" stroke-dasharray="4 5"/>`}
 const eye=st?top:GY-14;
 g+=hex(120,eye,13,M,J)+dot(120,eye,6,'#041A4A')+dot(120,eye,3,B);
 g+=dot(114,GY-6,3,d.svNow?'#C89021':J)+dot(126,GY-6,3,d.rdNow?'#1E9FE0':J);
 if(!st)g+=`<rect x="100" y="${GY-2}" width="40" height="8" rx="3" fill="${M}"/>`;
 return g;
}
/* Month by month from joining: true = savings covered everything due to that month (ezSave rule), false = a break, null = this month still open. */
function cmPaid(A,k){
 const j=me&&me.joinedAt&&me.joinedAt.toDate?me.joinedAt.toDate():null;if(!j)return null;
 const out=[];let due=0,d=new Date(j.getFullYear(),j.getMonth(),1);
 for(let i=0;ym(d)<=k&&i<600;i++){due+=ezSave(i);const key=ym(d),paid=A.filter(e=>e.type==='saving'&&(e.date||'').slice(0,7)<=key).reduce((v,e)=>v+(Number(e.amount)||0),0);out.push(paid>=due?true:key===ym(new Date())?null:false);d.setMonth(d.getMonth()+1)}
 return out;
}
const cmBotData=(A,k,c)=>({paid:cmPaid(A,k),divTot:A.filter(e=>e.type==='dividend'&&(e.date||'').slice(0,7)<=k).reduce((v,e)=>v+(Number(e.amount)||0),0),svM:c.svM,rd:c.rd,att:c.att,svNow:A.some(e=>e.type==='saving'&&(e.date||'').slice(0,7)===k),rdNow:A.some(e=>e.type==='reading'&&(e.date||'').slice(0,7)===k)});
function cmTree(st,shares,d){
 return `<svg viewBox="0 0 240 190" class="cj-tree tw-svg" role="img" aria-label="${CM_ST[st][1]}, your Digital Twin"><rect width="240" height="190" rx="16" fill="#041A4A"/>${cmBot(st,shares,d||{})}</svg>`;
}
function cmMoments(A){
 const E=A.filter(e=>e.date).sort((a,b)=>a.date<b.date?-1:1),out=[],rd=new Set();let sv=0,sh=0,at=0;
 const push=(d,ic,t)=>out.push({k:d.slice(0,7),ic,t});
 E.forEach(e=>{
  if(e.type==='saving'){const b=sv;sv+=Number(e.amount)||0;if(!b&&sv)push(e.date,'🌱','You made your first saving.');CM_MS.sv.forEach(t=>{if(b<t&&sv>=t)push(e.date,'💰','Your savings passed '+NF(t)+'.')})}
  if(e.type==='share'){const b=sh;sh+=Number(e.shares)||0;CM_MS.sh.forEach(t=>{if(b<t&&sh>=t)push(e.date,'📈',t===1?'You became a shareholder.':'You reached '+t+' shares.')})}
  if(e.type==='reading'){const b=rd.size;rd.add(e.date.slice(0,7));if(rd.size>b&&CM_MS.rd.includes(rd.size))push(e.date,'📚',rd.size+' months of reading.')}
  if(e.type==='attendance'&&/^present/i.test(e.detail||'')){at++;if(CM_MS.at.includes(at))push(e.date,'🤝','You attended '+at+' meetings.')}
 });
 return out;
}
const cmNext=(a,v)=>a.find(x=>x>v);
const CM_STI={sv:'<rect x="3" y="6" width="18" height="13" rx="2.5"/><path d="M3 10h18M16 14.5h2"/>',sh:'<path d="M4 19V9M10 19V5M16 19v-7M21 19H3"/>',rd:'<path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2zM4 19a2 2 0 0 1 2-2h13"/>',at:'<circle cx="9" cy="8" r="3.2"/><path d="M3 20c0-3.5 2.7-6 6-6s6 2.5 6 6M16 5.5a3 3 0 0 1 0 5.5M18 14.3c1.8.8 3 2.7 3 5.7"/>'};
function cmStat(id,A,c,k){
 const P={
  sv:['Savings',NF(c.savings),CM_MS.sv,c.savings,n=>NF(n),'t-navy'],
  sh:['Shares',String(c.shares),CM_MS.sh,c.shares,n=>vcPlural(n,'share'),'t-gold'],
  rd:['Reading',vcPlural(c.rd,'month'),CM_MS.rd,c.rd,n=>n+' months','t-blue'],
  at:['Meetings',String(c.att),CM_MS.at,c.att,n=>n+' attended','t-navy']
 }[id],nx=cmNext(P[2],P[3]),pc=nx?Math.max(3,Math.round(P[3]*100/nx)):100;
 return `<div class="tz-stat ${P[5]}"><div class="tz-ring" style="--p:${pc}" role="img" aria-label="${pc}% of the way to the next milestone"><span>${CM_SVG(CM_STI[id])}</span></div><div class="tz-sb"><small>${P[0]}</small><b>${esc(P[1])}</b><em>${nx?'Next: '+esc(P[4](nx)):'All milestones reached'}</em></div></div>`;
}
function cmSpark(A,ms,i){
 if(ms.length<2)return '';
 const vals=ms.map(m=>cmCum(A,m).savings),mx=Math.max(1,...vals),pts=vals.map((v,j)=>[(j*296/(ms.length-1)+2).toFixed(1),(70-v*60/mx).toFixed(1)]),line=pts.map(p=>p.join(',')).join(' ');
 return `<section class="tz-card"><div class="tz-ch"><div><small>SAVINGS OVER TIME</small><b>${NF(vals[i])}</b></div><span class="tz-pill">${esc(cmMon(ms[i]))}</span></div><div class="tz-plot"><svg viewBox="0 0 300 78" class="tz-spark" preserveAspectRatio="none" aria-hidden="true"><defs><linearGradient id="tzA" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#0D3990" stop-opacity=".28"/><stop offset="1" stop-color="#0D3990" stop-opacity="0"/></linearGradient></defs><polygon points="2,74 ${line} 298,74" fill="url(#tzA)"/><polyline points="${line}" fill="none" stroke="#0D3990" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round" vector-effect="non-scaling-stroke"/></svg><div class="tz-mark" style="left:${(pts[i][0]/3).toFixed(1)}%;top:${(pts[i][1]/78*100).toFixed(1)}%"><i></i></div></div><p class="tz-ax"><span>${cmMon(ms[0])}</span><span>${cmMon(ms[ms.length-1])}</span></p></section>`;
}
const cmGoalKey=()=>'ezTwinGoal:'+U.uid,cmGoal=()=>{try{return Number(localStorage.getItem(cmGoalKey()))||0}catch(e){return 0}};
function cmSetGoal(){const v=Number(String($('tzGoal').value).replace(/\D/g,''));try{v?localStorage.setItem(cmGoalKey(),v):localStorage.removeItem(cmGoalKey())}catch(e){}cmRe()}
let cmPlayT=0;
function cmPlay(btn){
 if(cmPlayT){clearInterval(cmPlayT);cmPlayT=0;btn.textContent='Play my growth';return}
 const len=cmMonths(cmData().A).length,step=Math.ceil(len/24);let i=0;btn.textContent='Stop';
 const tick=()=>{const r=document.querySelector('.tz-time input');if(!r){clearInterval(cmPlayT);cmPlayT=0;return}r.value=i;cmJ(i);if(i>=len-1){clearInterval(cmPlayT);cmPlayT=0;btn.textContent='Play my growth';return}i=Math.min(len-1,i+step)};
 cmPlayT=setInterval(tick,600);tick();
}
/* Rings, then and now, goal and a 12-month look ahead. */
function cmGrowth(A){
 const ms=cmMonths(A),k=ms[ms.length-1],c=cmCum(A,k),card=(t,b)=>`<section class="tz-card"><h3 class="tz-h">${t}</h3>${b}</section>`;
 const yrs={};A.filter(e=>e.type==='saving'&&e.date).forEach(e=>{const y=e.date.slice(0,4);yrs[y]=(yrs[y]||0)+(Number(e.amount)||0)});
 const Y=Object.keys(yrs).sort().slice(-6),max=Math.max(1,...Y.map(y=>yrs[y])),step=54/Math.max(1,Y.length);
 const rings=Y.length?`<svg viewBox="0 0 120 120" class="tz-rings" role="img" aria-label="Growth rings, oldest at the centre">${Y.map((y,i)=>`<circle cx="60" cy="60" r="${6+step*i}" fill="none" stroke="${i%2?'#062B72':'#C89021'}" stroke-width="${(1.5+(step-2.5)*yrs[y]/max).toFixed(1)}"/>`).join('')}</svg><p class="tz-note">One ring a year, oldest in the centre. Thicker means more saved.<br>${Y.map(y=>y+': '+esc(NF(yrs[y]))).join('<br>')}</p>`:'<p class="tz-note">Your first ring appears with your first saving.</p>';
 const P=cmPaid(A,k);let run=0;if(P)for(let i=P.length-1;i>=0;i--){if(P[i]===null)continue;if(!P[i])break;run++}
 const bi=Math.max(0,ms.length-13),was=cmCum(A,ms[bi]),mini=(x,m,label,extra)=>`<figure>${cmTree(cmStage(x.gp),x.shares,cmBotData(A,m,x))}<figcaption><b>${label}</b>${extra}</figcaption></figure>`;
 const recent=ms.slice(-6),pace=A.filter(e=>e.type==='saving'&&recent.includes((e.date||'').slice(0,7))).reduce((v,e)=>v+(Number(e.amount)||0),0)/recent.length,goal=cmGoal(),
  fut={...c,savings:c.savings+pace*12,gp:c.gp+(pace?24:0),svM:c.svM+(pace?12:0)};
 const months=P?`<div class="tz-months">${P.slice(-12).map(v=>`<i class="${v?'ok':v===false?'miss':''}"></i>`).join('')}</div>`:'';
 if(cmTwinTab==='now')return card('Consistency circuit',months+`<p class="tz-note">${P?`${run} ${run===1?'month':'months'} in a row fully paid.`:'Your join date is not recorded yet, so paid months cannot be checked.'}</p>`)
  +card('My goal',`<div class="tz-goal"><input id="tzGoal" inputmode="numeric" aria-label="Savings goal in UGX" placeholder="Savings goal (UGX)" value="${goal||''}"><button type="button" onclick="cmSetGoal()">Save goal</button></div>${goal?`<div class="tz-meter"><i style="width:${Math.min(100,c.savings*100/goal)}%"></i></div>`:''}<p class="tz-note">${goal?`${Math.min(100,Math.floor(c.savings*100/goal))}% of ${esc(NF(goal))}. The dashed outline on your tree marks what you are growing towards.`:'Set a target to see its outline around your tree. It is kept on this device only.'}</p>`);
 return card('Growth rings',rings)
  +(ms.length>1?card('Then and now',`<div class="tz-pair">${mini(was,ms[bi],cmMon(ms[bi]),esc(NF(was.savings)))}${mini(c,k,'Today',esc(NF(c.savings)))}</div><p class="tz-note">Savings up ${esc(NF(c.savings-was.savings))}, shares up ${c.shares-was.shares}.</p>`):'')
  +card('Future branches',pace?`<div class="tz-pair">${mini(fut,k,'In 12 months',esc(NF(Math.round(fut.savings))))}</div><p class="tz-note">An estimate from your average saving over the last ${recent.length} ${recent.length===1?'month':'months'}. It assumes no returns or dividends and is not a promise.</p>`:'<p class="tz-note">Save in the coming months to see an estimate.</p>');
}
function cmJView(A){
 const ms=cmMonths(A),i=cmJi<0?ms.length-1:Math.min(cmJi,ms.length-1),k=ms[i],c=cmCum(A,k),st=cmStage(c.gp),nxs=CM_ST[st+1],
  pc=nxs?Math.round((c.gp-CM_ST[st][0])*100/(nxs[0]-CM_ST[st][0])):100;
 return `<section class="tz-d navy"><div class="tz-top"><span class="tz-chip">${esc(cmMon(k))}</span><span class="tz-chip g">Stage ${st+1} of ${CM_ST.length}</span></div>
<div class="tz-tree">${cmTree(st,c.shares,{...cmBotData(A,k,c),goal:cmGoal()&&c.savings?cmGoal()/c.savings:0})}</div><details class="tz-key"><summary>How to read your tree</summary><p class="tz-legend">Trunk: last 12 months, gold if fully paid, red edge if missed. Small green trees: dividends earned. Gold hexagons: shares. Blue leaves: reading. Root lights: meetings. Two lamps: this month’s saving and reading.</p></details></section>
<section class="tz-d"><div class="tz-info"><span class="tz-eye">YOUR DIGITAL TWIN</span><p class="tz-name">${CM_ST[st][1]}</p>
<div class="tz-gp"><div class="tz-gpt"><b>${pc}%</b><span>${nxs?`${nxs[0]-c.gp} more growth points to become a ${nxs[1].toLowerCase()}`:'Fully grown'}</span></div><div class="tz-bar" aria-hidden="true"><i style="width:${Math.max(3,pc)}%"></i></div></div>
</div></section>
<section class="tz-d"><h3 class="tz-h">Your figures</h3><div class="tz-kpis"><div><small>Savings</small><b>${esc(NF(c.savings))}</b></div><div><small>Shares</small><b>${c.shares}</b></div><div><small>Growth points</small><b>${c.gp}</b></div></div></section>
<section class="tz-d"><h3 class="tz-h">Growth stages</h3><ol class="tz-road" aria-label="Growth stages">${CM_ST.map((x,j)=>`<li class="${j<st?'done':j===st?'now':''}"><i aria-hidden="true"></i><span>${x[1].split(' ')[0]}</span></li>`).join('')}</ol></section>`;
}
let cmTwinTab='now';
function cmTwinTabSet(t){cmTwinTab=t;cmRe()}
function cmJStats(A,ms,i){const k=ms[i],c=cmCum(A,k);return cmTwinTab==='grow'?cmSpark(A,ms,i):`<p class="tz-sec">Next milestones</p><div class="tz-stats">${['sv','sh','rd','at'].map(id=>cmStat(id,A,c,k)).join('')}</div>`}
function cmJourney(D){
 const A=D.A,ms=cmMonths(A),i=cmJi<0?ms.length-1:Math.min(cmJi,ms.length-1),k=ms[i],c=cmCum(A,k),pend=mine.filter(e=>e.status==='pending').length;
 if(!A.length)return `<section class="tz-hero"><div class="tz-top"><span class="tz-chip g">Stage 1 of ${CM_ST.length}</span></div><div class="tz-grid"><div class="tz-tree">${cmTree(0,0)}</div><div class="tz-info"><span class="tz-eye">YOUR DIGITAL TWIN</span><p class="tz-name">Your journey starts here</p><p class="tz-desc">Your Twin grows from approved savings, shares, reading and attendance.</p><p class="tz-empty">Nothing has been approved yet. ${pend?`${vcPlural(pend,'entry')} waiting for approval will plant your Twin.`:'Once your first entry is approved, your Twin will appear here.'}</p></div></div></section>`;
 const mom=cmMoments(A).reverse(),cand=[['sv',c.savings,CM_MS.sv],['sh',c.shares,CM_MS.sh],['rd',c.rd,CM_MS.rd],['at',c.att,CM_MS.at]].map(x=>({id:x[0],f:cmNext(x[2],x[1])?x[1]/cmNext(x[2],x[1]):1,nx:cmNext(x[2],x[1])})).filter(x=>x.nx).sort((a,b)=>b.f-a.f)[0];
 const hint={sv:'Your next saving moves your Twin toward its next savings milestone.',sh:'Your next share will add a gold hexagon to your Twin.',rd:'Record this month’s reading to extend your reading streak.',at:'Attending the next meeting brings you closer to your next attendance milestone.'};
 return `<div class="tz-split"><div id="cmjv">${cmJView(A)}</div>${ms.length>1?'<section class="tz-d"><h3 class="tz-h">Replay your growth</h3><button type="button" class="tz-play" onclick="cmPlay(this)">Play my growth</button>':''}${ms.length>1?`<label class="tz-time"><span>Go back in time <b>${cmMon(ms[0])} – today</b></span><input type="range" min="0" max="${ms.length-1}" value="${i}" aria-label="Month" aria-valuetext="${cmMon(k)}" oninput="cmJ(this.value)"></label></section>`:''}</div>
${cand?`<div class="tz-next"><span aria-hidden="true">${CM_SVG('<path d="M12 3l2.2 5.3 5.8.5-4.4 3.8 1.4 5.6L12 15l-5 3.2 1.4-5.6L4 8.8l5.8-.5z"/>')}</span><div><b>Your Twin’s next step</b><p>${esc(hint[cand.id])}</p></div></div>`:''}
<div class="tz-tabs" role="group" aria-label="View">${[['now','Overview'],['grow','Growth'],['story','Story']].map(t=>`<button type="button" aria-pressed="${cmTwinTab===t[0]}" onclick="cmTwinTabSet('${t[0]}')">${t[1]}</button>`).join('')}</div>
${cmTwinTab==='story'?`${mom.length?`<ol class="tz-story">${mom.map(m=>`<li><button type="button" onclick="cmJGo('${m.k}')"><span class="tz-ic" aria-hidden="true">${m.ic}</span><span class="tz-st"><b>${esc(m.t)}</b><small>${cmMon(m.k)}</small></span></button></li>`).join('')}</ol>`:'<p class="tz-note">Your first milestone is close.</p>'}`:`${cmGrowth(A)}<div id="cmjc">${cmJStats(A,ms,i)}</div>`}${pend?`<p class="tz-note">${vcPlural(pend,'entry')} awaiting approval will grow your Twin once approved.</p>`:''}`;
}
function cmJ(v){cmJi=Number(v);const A=cmData().A,ms=cmMonths(A),i=Math.min(cmJi,ms.length-1),e=$('cmjv');if(e)e.innerHTML=cmJView(A);const ch=$('cmjc');if(ch)ch.innerHTML=cmJStats(A,ms,i);const r=document.querySelector('.tw-time input');if(r)r.setAttribute('aria-valuetext',cmMon(ms[i]))}
function cmJGo(k){const ms=cmMonths(cmData().A),i=ms.indexOf(k);if(i<0)return;cmJi=i;cmRe();jumpTop()}
function cmJcSet(id){cmJc=cmJc===id?'':id;cmRe()}
/* My Twin lives on the portal Home page (route twin), no longer inside Community. */
function twinPage(){
 const D=cmData();
 return `<div class="vc cm cx cx-page tz"><div role="region" aria-label="My Twin">${cmJourney(D)}</div></div>`;
}
function cmTwinMark(st,shares,pc,d){
 /* Homescreen mark: a flat, geometric tree inside its own progress ring. The ring shows progress to the next stage; gold fruit are shares (up to 8). */
 const R=56,C=2*Math.PI*R,g=`<g transform="translate(-6 4) scale(.55)">${cmBot(st,shares,d||{})}</g>`;
 const arc=pc>0?`<circle cx="60" cy="60" r="${R}" fill="none" stroke="#F0BC48" stroke-width="4" stroke-linecap="round" stroke-dasharray="${(C*Math.min(100,Math.max(3,pc))/100).toFixed(1)} ${C.toFixed(1)}" transform="rotate(-90 60 60)"/>`:'';
 return `<svg viewBox="0 0 120 120" class="twm-svg" aria-hidden="true" focusable="false"><defs><clipPath id="twmC"><circle cx="60" cy="60" r="47"/></clipPath></defs><circle cx="60" cy="60" r="${R}" fill="none" stroke="#fff" stroke-opacity=".16" stroke-width="4"/>${arc}<circle cx="60" cy="60" r="47" fill="#fff" fill-opacity=".07"/><g clip-path="url(#twmC)">${g}</g></svg>`;
}
function cmTwinCard(D){
 /* Homescreen My Twin card: stage, progress to the next stage, and the three numbers that grow it. */
 const empty=!D.A.length,c=empty?null:cmCum(D.A,ym(new Date())),st=empty?0:cmStage(c.gp),nx=CM_ST[st+1],
  pc=empty?0:nx?Math.round((c.gp-CM_ST[st][0])*100/(nx[0]-CM_ST[st][0])):100,
  name=empty?'Your Twin is waiting':CM_ST[st][1],
  cap=empty?'It starts growing once your first entry is approved.':nx?`${nx[0]-c.gp} ${nx[0]-c.gp===1?'point':'points'} to ${nx[1].toLowerCase()}.`:'Fully grown. Keep it thriving.',
  steps=CM_ST.map((x,j)=>`<i class="${j<st?'d':j===st?'c':''}"></i>`).join(''),
  stats=empty?'':`<span class="twm-stats"><span><b>${c.gp}</b><small>Growth points</small></span><span><b>${c.shares}</b><small>Shares held</small></span><span><b>${c.svM}</b><small>Months saving</small></span></span>`;
 return `<button type="button" class="twm" onclick="goTab('twin')" aria-label="My Twin, stage ${st+1} of ${CM_ST.length}: ${esc(name)}. ${esc(cap)} Open my journey"><span class="twm-head"><b>My Twin</b><span class="twm-view">View journey<i aria-hidden="true">›</i></span></span><span class="twm-hero"><span class="twm-text"><b class="twm-name">${esc(name)}</b><span class="twm-steps" aria-hidden="true">${steps}</span><span class="twm-cap">${esc(cap)}</span></span><span class="twm-mark">${cmTwinMark(st,empty?0:c.shares,pc,empty?{}:cmBotData(D.A,ym(new Date()),c))}</span></span>${stats}</button>`;
}

/* ---------- Reflections: reactions, comments, replies ---------- */
function cmRefCard(p){
 const R=reacts.filter(r=>r.post===p.id),my=R.find(r=>r.uid===U.uid),cs=posts.filter(c=>c.kind==='comment'&&c.parent===p.id).sort((a,b)=>cmMs(a)-cmMs(b)),open=cmOpen===p.id,soc=cmCanSocial();
 const rx=CM_RX.map(r=>{const n=R.filter(x=>x.kind===r[0]).length,on=my&&my.kind===r[0];return `<button type="button" class="cc-rx${on?' on':''}" aria-pressed="${!!on}" aria-label="${r[2]}${n?', '+n:''}"${soc?` onclick="cmReact('${p.id}','${r[0]}')"`:' disabled'}><span aria-hidden="true">${r[1]}</span>${r[2]}${n?`<em>${n}</em>`:''}</button>`}).join('');
 return `<article class="vc-item cc-post"><div class="vc-ih">${cmAv(p.name)}<div class="vc-who"><b>${esc(p.name)}</b><span>${when(p)}</span></div>${(()=>{const n=cmFa.likes.filter(r=>r.post===p.id).length+cmFa.comments.filter(c=>c.parent===p.id).length;return n?`<span class="cx-newchip">${n} new</span>`:''})()}<span class="vc-chip is-anon">${esc(p.title)}</span></div><p class="vc-text">${esc(p.body)}</p><div class="cc-rxs" role="group" aria-label="Reactions">${rx}</div><button type="button" class="cc-more" aria-expanded="${open}" onclick="cmToggle('${p.id}')">${cs.length?vcPlural(cs.length,'comment'):(soc?'Add a comment':'No comments yet')}<i aria-hidden="true">${open?'▴':'▾'}</i></button>${open?cmThreadBox(p,cs):''}</article>`;
}
function cmThreadBox(p,cs){
 const top=cs.filter(c=>!(c.title||'').startsWith('re:')),rp=id=>cs.filter(c=>c.title==='re:'+id),soc=cmCanSocial();
 const one=(c,sub)=>`<div class="cc-cm${sub?' sub':''}">${cmAv(c.name)}<div><div class="cc-ch"><b>${esc(c.name)}</b><span>${when(c)}</span></div><p>${esc(c.body)}</p>${!sub&&soc?`<button type="button" class="cc-link" onclick="cmReplyTo('${c.id}')">Reply</button>`:''}${!sub&&cmReply===c.id?cmComposer('cmc_'+c.id,'Write a reply','cmComment(\''+p.id+'\',\''+c.id+'\')','cmm_'+c.id,'Reply'):''}</div></div>`;
 return `<div class="cc-thread">${top.map(c=>one(c,false)+rp(c.id).map(r=>one(r,true)).join('')).join('')}${cmComposer('cmc_'+p.id,'Write a comment','cmComment(\''+p.id+'\',\'\')','cmm_'+p.id,'Comment')}</div>`;
}
function cmToggle(id){cmOpen=cmOpen===id?'':id;cmReply='';cmRe()}
function cmReplyTo(id){cmReply=cmReply===id?'':id;cmRe()}
async function cmReact(pid,k){
 if(!cmCanSocial())return;
 const id=pid+'_'+U.uid,cur=reacts.find(r=>r.id===id),ref=db.collection('reactions').doc(id),prev=reacts;
 try{
  if(cur&&cur.kind===k){reacts=reacts.filter(r=>r.id!==id);cmRe();await ref.delete()}
  else if(cur){reacts=reacts.map(r=>r.id===id?{...r,kind:k}:r);cmRe();await ref.update({kind:k,createdAt:TS()})}
  else{reacts=[...reacts,{id,post:pid,uid:U.uid,kind:k}];cmRe();await ref.set({post:pid,uid:U.uid,kind:k,createdAt:TS()})}
 }catch(e){reacts=prev;cmFlash='Your reaction could not be saved: '+(e.message||e);cmRe()}
}
async function cmComment(pid,replyTo){
 if(cmBusy)return;cmSave();
 const key='cmc_'+(replyTo||pid),mid='cmm_'+(replyTo||pid),t=(cmD.x[key]||'').trim();
 try{
  if(!t)throw'Write something first.';cmBusy=true;
  await db.collection('posts').add({kind:'comment',title:replyTo?'re:'+replyTo:'Comment',body:t.slice(0,600),parent:pid,month:ym(new Date()),uid:U.uid,name:me.name,createdAt:TS()});
  delete cmD.x[key];if(replyTo)cmReply='';await cmReload();cmRe();
 }catch(e){if($(mid))note(mid,e)}finally{cmBusy=false}
}

/* ---------- Study circles ---------- */
const cmMembersOf=id=>circMem.filter(m=>m.circle===id),cmIn=id=>circMem.some(m=>m.id===id+'_'+U.uid);
function cmCirc(D){
 const soc=cmCanSocial();
 if(cmCircle){const c=circles.find(x=>x.id===cmCircle);if(c)return cmCircView(c);cmCircle=''}
 const lead=D.rank[0]?D.rank[0].p.title:'';
 const form=!soc?'':cmCNew?`<section class="vc-card"><h3>Start a study circle</h3><p class="vc-help">Read a book together and talk about it with members who join.</p><label for="cmcb">Book</label><input id="cmcb" data-d="1" maxlength="150" placeholder="${esc(lead||'Book title')}" value="${esc(cmD.x.cmcb||'')}"><label for="cmca">What will you focus on? (optional)</label><textarea id="cmca" data-d="1" rows="2" maxlength="300">${esc(cmD.x.cmca||'')}</textarea><div class="vc-row"><span class="vc-gap"></span><button type="button" class="vc-btn ghost sm" onclick="cmCNew=false;cmRe()">Cancel</button><button type="button" class="vc-btn sm" onclick="cmCircNew()">Start circle</button></div><div id="cmcm" class="msg" role="status"></div></section>`:`<div class="vc-row"><button type="button" class="vc-btn p" onclick="cmCNew=true;cmRe()">Start a study circle</button></div>`;
 const list=circles.length?circles.map(c=>{const ms=cmMembersOf(c.id),inn=cmIn(c.id),np=circPosts.filter(p=>p.circle===c.id).length;
  return `<article class="vc-item cc-circ"><div class="vc-ih"><span class="cm-pos" aria-hidden="true">📖</span><div class="vc-who"><b>${esc(c.book)}</b><span>Started by ${esc(c.name)} · ${vcPlural(ms.length,'member')} · ${vcPlural(np,'message')}</span></div>${inn&&cmCircUn(c.id)?`<span class="cx-newchip">${cmCircUn(c.id)} new</span>`:inn?'<span class="vc-chip is-ok">You are in</span>':''}</div>${c.about?`<p class="vc-text">${esc(c.about)}</p>`:''}<div class="cc-avs" aria-hidden="true">${ms.slice(0,6).map(m=>cmAv(m.name)).join('')}</div><div class="vc-row"><span class="vc-gap"></span><button type="button" class="vc-btn ${inn?'ghost':'p'} sm" onclick="cmCircOpen('${c.id}')">${inn?'Open':'View'}</button></div></article>`}).join(''):'<p class="vc-empty">No study circles yet. Start the first one.</p>';
 return `<div class="cm-head b"><span>STUDY CIRCLES</span><b>${circles.length}</b><small>small groups reading and learning together</small></div>${form}${list}`;
}
function cmCircView(c){
 const ms=cmMembersOf(c.id),inn=cmIn(c.id),ps=circPosts.filter(p=>p.circle===c.id).sort((a,b)=>cmMs(a)-cmMs(b)),soc=cmCanSocial();
 if(inn&&ps.length)cmSs('c_'+c.id,cmMs(ps[ps.length-1]));
 return `<div class="cm-head b"><span>STUDY CIRCLE</span><b>${esc(c.book)}</b><small>${c.about?esc(c.about)+' · ':''}Started by ${esc(c.name)}</small></div>
<div class="cc-avs" aria-label="${vcPlural(ms.length,'member')}">${ms.map(m=>`<span class="cc-pill">${cmAv(m.name)}${esc(m.name)}</span>`).join('')}</div>
${soc?`<div class="vc-row"><span class="vc-gap"></span><button type="button" class="vc-btn ${inn?'ghost':'p'} sm" onclick="cmCircJoin('${c.id}',${inn})">${inn?'Leave circle':'Join circle'}</button></div>`:''}<div id="cmcj" class="msg" role="status"></div>
<div class="cc-feed">${ps.length?ps.map(p=>`<div class="cc-cm">${cmAv(p.name)}<div><div class="cc-ch"><b>${esc(p.name)}</b><span>${when(p)}</span></div><p>${esc(p.body)}</p></div></div>`).join(''):'<p class="vc-empty">No messages yet. Say hello to the circle.</p>'}</div>
${inn?cmComposer('cmcp_'+c.id,'Share a thought with the circle','cmCircPost(\''+c.id+'\')','cmcpm','Send'):soc?'<p class="vc-help">Join the circle to take part in the discussion.</p>':''}`;
}
function cmCircOpen(id){cmCircle=id;cmRe();jumpTop()}
async function cmCircNew(){
 if(cmBusy)return;cmSave();
 try{
  const b=(cmD.x.cmcb||'').trim();if(!b)throw'Enter the book for your circle.';cmBusy=true;
  const ref=db.collection('circles').doc();
  await ref.set({book:b.slice(0,150),about:(cmD.x.cmca||'').trim().slice(0,300),month:ym(new Date()),uid:U.uid,name:me.name,createdAt:TS()});
  await db.collection('circleMembers').doc(ref.id+'_'+U.uid).set({circle:ref.id,uid:U.uid,name:me.name,createdAt:TS()});
  cmD.x.cmcb='';cmD.x.cmca='';cmCNew=false;cmCircle=ref.id;cmFlash='Study circle started.';await cmReload();cmRe();
 }catch(e){if($('cmcm'))note('cmcm',e)}finally{cmBusy=false}
}
async function cmCircJoin(id,leave){
 if(cmBusy)return;cmBusy=true;
 try{
  const r=db.collection('circleMembers').doc(id+'_'+U.uid);
  if(leave)await r.delete();else await r.set({circle:id,uid:U.uid,name:me.name,createdAt:TS()});
  await cmReload();cmRe();
 }catch(e){if($('cmcj'))note('cmcj',e)}finally{cmBusy=false}
}
async function cmCircPost(id){
 if(cmBusy)return;cmSave();const key='cmcp_'+id,t=(cmD.x[key]||'').trim();
 try{
  if(!t)throw'Write something first.';cmBusy=true;
  await db.collection('circlePosts').add({circle:id,body:t.slice(0,600),uid:U.uid,name:me.name,createdAt:TS()});
  delete cmD.x[key];await cmReload();cmRe();
 }catch(e){if($('cmcpm'))note('cmcpm',e)}finally{cmBusy=false}
}

/* ---------- New-activity badges: messages, likes, comments and circle posts received ---------- */
const cmBoot=Date.now();
const cmSk=k=>'ez_cmseen_'+U.uid+'_'+k;
function cmSg(k){try{let v=localStorage.getItem(cmSk(k));if(v===null){v=String(cmBoot);localStorage.setItem(cmSk(k),v)}return Number(v)||cmBoot}catch(e){return cmBoot}}
function cmSs(k,v){try{if(v>cmSg(k))localStorage.setItem(cmSk(k),String(v))}catch(e){}}
let cmFreshSince=Date.now(),cmFa={likes:[],comments:[]};
function cmRefAct(since){
 if(!U)return{likes:[],comments:[]};
 const mp=new Set(posts.filter(p=>p.kind==='reflection'&&p.uid===U.uid).map(p=>p.id)),mc=new Set(posts.filter(p=>p.kind==='comment'&&p.uid===U.uid).map(p=>p.id));
 return{likes:reacts.filter(r=>r.uid!==U.uid&&mp.has(r.post)&&cmMs(r)>since),
  comments:posts.filter(c=>c.kind==='comment'&&c.uid!==U.uid&&cmMs(c)>since&&(mp.has(c.parent)||((c.title||'').startsWith('re:')&&mc.has(c.title.slice(3)))))};
}
function cmMarkRefl(){let m=0;reacts.forEach(r=>{m=Math.max(m,cmMs(r))});posts.forEach(p=>{if(p.kind==='comment')m=Math.max(m,cmMs(p))});cmSs('refl',m)}
const cmCircUn=id=>circPosts.filter(p=>p.circle===id&&p.uid!==U.uid&&cmMs(p)>cmSg('c_'+id)).length;
function cmAlerts(){
 const z={msg:0,refl:0,circ:0,likes:0,comments:0,total:0};
 if(!U||!me||!cmCanMsg())return z;
 const ra=cmRefAct(cmSg('refl'));
 z.msg=cmConvs().reduce((a,c)=>a+c.un,0);z.likes=ra.likes.length;z.comments=ra.comments.length;z.refl=z.likes+z.comments;
 z.circ=circles.filter(c=>cmIn(c.id)).reduce((a,c)=>a+cmCircUn(c.id),0);z.total=z.msg+z.refl+z.circ;return z;
}
/* paint a blue number at the top right of the Services button and of every Community entry (Services page, menu, drawer) */
/* messages icon in the top bar (every page): opens Chats, shows the unread count */
function topMsgBtn(){
 try{if(typeof U==='undefined'||!U||!me||!cmCanMsg())return '';const n=cmAlerts().msg;
  return `<button type="button" class="top-msg" onclick="cmGoMsg()" aria-label="Messages${n?', '+n+' unread':''}" title="Messages"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12a8 8 0 0 1-11.6 7.1L4 20.5l1.4-4.6A8 8 0 1 1 21 12z"/></svg>${n?`<em class="ez-nb">${n>99?'99+':n}</em>`:''}</button>`}catch(_){return ''}
}
function cmGoMsg(){if(typeof tab!=='undefined'&&tab!=='com')goTab('com');cmSet('msg')}
function cmBadgeSync(){
 try{
  if(typeof U==='undefined'||!U||!me)return;
  const al=cmAlerts(),set=(el,n)=>{let b=el.querySelector(':scope>.ez-nb');if(!n){if(b)b.remove();return}if(!b){b=document.createElement('em');b.className='ez-nb';el.appendChild(b)}b.textContent=n>99?'99+':String(n);b.setAttribute('aria-label',n+' new')};
  document.querySelectorAll('[onclick*="goTab(\'com\')"]').forEach(e=>set(e,al.total));
  const tm=document.querySelector('.top-msg');if(tm)set(tm,al.msg);
 }catch(_){}
 navBadges();
}
/* Numbers on the navigation bar: Office = work waiting for this officer, Services = unread messages. */
function officeActions(){
 if(!OFF())return 0;
 let n=0;
 try{
  if(me.role==='admin')n=adminData().open+(typeof aeAll==='object'?Object.values(aeAll).filter(r=>!r.granted).length:0);
  else if(me.role==='cfo')n=cfoData().openCount;
  else if(me.role==='secretary')n=queue.length+apos.filter(a=>a.status==='pending').length;
  else if(me.role==='cio')n=bizProps.filter(x=>(x.status||'submitted')==='submitted').length;
 }catch(e){console.warn('Office count',e)}
 /* member messages waiting for this office's reply */
 if(typeof ocWaiting==='function'&&ocIsOfficer())n+=ocWaiting();
 return n;
}
function navBadges(){
 try{
  if(typeof U==='undefined'||!U||!me)return;
  const offices=typeof ocUnread==='function'?Object.keys(OC_OFFICES).reduce((a,o)=>a+ocUnread(o),0):0;
  const set=(page,n,what)=>{const el=document.querySelector('.bottom-nav-item[href="#'+page+'"]');if(!el)return;
   let b=el.querySelector(':scope>.ez-nb');if(!n){if(b)b.remove();return}
   if(!b){b=document.createElement('em');b.className='ez-nb';el.appendChild(b)}b.textContent=n>99?'99+':String(n);b.setAttribute('aria-label',n+' '+what)};
  set('ovServices',cmAlerts().total+offices,'new messages');
  set('dash',officeActions(),'waiting for action');
 }catch(e){console.warn('Navigation counts',e)}
}
async function cmAlertPoll(){
 if(!U||!me||document.hidden||!cmCanMsg())return;
 try{await cmReload()}catch(e){return}
 if(typeof tab!=='undefined'&&tab==='com'&&cmTab==='refl')cmMarkRefl();
 cmBadgeSync();
 const a=document.activeElement;
 if(typeof tab!=='undefined'&&tab==='com'&&cmTab==='home'&&!(a&&/INPUT|TEXTAREA/.test(a.tagName)))render();
}
setInterval(cmAlertPoll,45000);
(function(){const r=render;render=function(){const x=r.apply(this,arguments);cmBadgeSync();try{cmFit();cmJumpSync()}catch(_){}return x}})();

/* ---------- Private messages ---------- */
const cmSeenKey=o=>'ez_cmseen_'+U.uid+'_'+o;
function cmSeen(o){try{return Number(localStorage.getItem(cmSeenKey(o)))||0}catch(e){return 0}}
function cmMark(o){try{const c=cmConvs().find(x=>x.id===o);if(c)localStorage.setItem(cmSeenKey(o),String(Math.max(cmSeen(o),cmMs(c.last))))}catch(e){}}
/* helpers for the chat view: a message still being sent has no server time yet, so it counts as "now" (it used to sort to the top) */
let cmOpenSeen=0,cmDr={},cmCq='',cmForce=false,cmUnOnly=false;
const CM_AVC=['#062B72','#0D3990','#8A5F0E','#1B6B5A','#6B3FA0','#B3261E','#0B6E8F','#7A5A00'];
const cmHue=n=>{let h=0;for(const ch of String(n||'?'))h=(h*31+ch.charCodeAt(0))>>>0;return CM_AVC[h%CM_AVC.length]};
const cmAvW=n=>`<span class="wa-av" style="background:${cmHue(n)}" aria-hidden="true">${esc(((n||'?').trim()[0]||'?').toUpperCase())}</span>`;
const cmMm=m=>cmMs(m)||Date.now();
const cmDk=ms=>new Date(ms).toDateString();
function cmDayLbl(ms){const n=Date.now();return cmDk(ms)===cmDk(n)?'Today':cmDk(ms)===cmDk(n-864e5)?'Yesterday':new Date(ms).toLocaleDateString('en-GB',{weekday:'short',day:'numeric',month:'short',year:new Date(ms).getFullYear()===new Date(n).getFullYear()?undefined:'numeric'})}
const cmHM=ms=>new Date(ms).toLocaleTimeString('en-GB',{hour:'2-digit',minute:'2-digit'});
function cmShort(m){if(!m.createdAt)return 'Now';const ms=cmMs(m),n=Date.now();return cmDk(ms)===cmDk(n)?cmHM(ms):cmDk(ms)===cmDk(n-864e5)?'Yesterday':n-ms<6*864e5?new Date(ms).toLocaleDateString('en-GB',{weekday:'short'}):new Date(ms).toLocaleDateString('en-GB',{day:'numeric',month:'short'})}
const cmClock='<svg class="cc-tk pend" viewBox="0 0 18 18" width="12" height="12" role="img" aria-label="Sending" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><title>Sending</title><circle cx="9" cy="9" r="7"/><path d="M9 5v4l2.5 1.5"/></svg>';
function cmConvs(){
 if(!U)return[];const by={};
 msgs.forEach(m=>{const o=m.from===U.uid?m.to:m.from,nm=m.from===U.uid?m.toName:m.fromName;(by[o]=by[o]||{id:o,name:nm,list:[]}).list.push(m)});
 return Object.values(by).map(c=>{c.list.sort((a,b)=>cmMm(a)-cmMm(b));c.last=c.list[c.list.length-1];const s=cmSeen(c.id);c.un=c.list.filter(m=>m.to===U.uid&&cmMs(m)>s).length;return c}).sort((a,b)=>cmMm(b.last)-cmMm(a.last));
}
function cmPeople(){
 const map={};
 const add=(id,n)=>{if(id&&id!==U.uid&&n&&n!=='Administrator'&&!map[id])map[id]=n};
 roster.forEach(p=>add(p.id,p.name));profs.forEach(p=>add(p.id,p.name));posts.forEach(p=>add(p.uid,p.name));circMem.forEach(m=>add(m.uid,m.name));cmConvs().forEach(c=>add(c.id,c.name));
 return Object.entries(map).map(x=>({id:x[0],name:x[1]})).sort((a,b)=>a.name.localeCompare(b.name));
}
function cmConvList(){
 const all=cmConvs(),q=cmCq.toLowerCase().trim();
 if(!all.length)return '';
 let cs=all;if(cmUnOnly)cs=cs.filter(c=>c.un);
 if(q)cs=cs.filter(c=>c.name.toLowerCase().includes(q)||cmPrev(c.last).toLowerCase().includes(q));
 if(!cs.length)return `<p class="vc-empty">${q?'No conversations match your search.':'No unread messages. You are all caught up.'}</p>`;
 const row=c=>{
  const dr=(cmDr[c.id]||'').trim(),mine=c.last.from===U.uid,
   pv=dr?`<span class="wa-dr">Draft:</span> ${esc(dr.slice(0,60))}`:(mine?`<span class="wa-tk">${c.last.createdAt?cmTick(c.last):cmClock}</span>`:'')+esc(cmPrev(c.last).slice(0,80));
  return `<button type="button" class="wa-row${c.un?' un':''}" onclick="cmOpenT('${c.id}')">${cmAvW(c.name)}<span class="wa-mid"><span class="wa-l1"><b>${esc(c.name)}</b><small class="wa-tm">${cmShort(c.last)}</small></span><span class="wa-l2"><span class="wa-pv">${pv}</span>${c.un?`<em class="wa-bd" aria-label="${c.un} unread">${c.un>99?'99+':c.un}</em>`:''}</span></span></button>`};
 const nu=cs.filter(c=>c.un),old=cs.filter(c=>!c.un),head=t=>`<p class="wa-grp">${t}</p>`;
 return !q&&!cmUnOnly&&nu.length&&old.length?head('Unread')+nu.map(row).join('')+head('Earlier')+old.map(row).join(''):cs.map(row).join('');
}
function cmUnF(on){cmUnOnly=!!on;const e=$('cmconv');if(e)e.innerHTML=cmConvList();document.querySelectorAll('.wa-chip').forEach(b=>b.setAttribute('aria-pressed',String((b.dataset.f==='un')===cmUnOnly)))}
function cmCf(v){cmCq=v;const e=$('cmconv');if(e)e.innerHTML=cmConvList()}
function cmPeopleList(q){
 q=(q||'').toLowerCase().trim();const l=cmPeople().filter(p=>!q||p.name.toLowerCase().includes(q));
 return l.length?l.map(p=>`<button type="button" class="wa-row" onclick="cmOpenT('${p.id}')">${cmAvW(p.name)}<span class="wa-mid"><span class="wa-l1"><b>${esc(p.name)}</b></span><span class="wa-l2"><span class="wa-pv">Tap to message</span></span></span></button>`).join(''):'<p class="vc-empty">No members found.</p>';
}
function cmBubbles(){
 const c=cmConvs().find(x=>x.id===cmThread);
 if(!c)return '<p class="vc-empty">No messages yet. Say hello.</p>';
 const L=c.list,isNew=m=>m.from!==U.uid&&cmOpenSeen>0&&cmMs(m)>cmOpenSeen;let h='',day='',newDone=false;
 L.forEach((m,i)=>{
  const ms=cmMm(m),d=cmDayLbl(ms),mine=m.from===U.uid,pv=L[i-1],nx=L[i+1];
  if(d!==day){h+=`<div class="cc-day"><span>${d}</span></div>`;day=d}
  const divider=!newDone&&isNew(m);if(divider){h+='<div class="cc-new" role="separator"><span>New messages</span></div>';newDone=true}
  const first=divider||!pv||pv.from!==m.from||cmDayLbl(cmMm(pv))!==d||ms-cmMm(pv)>3e5,
   last=!nx||nx.from!==m.from||cmDayLbl(cmMm(nx))!==d||cmMm(nx)-ms>3e5||(!newDone&&isNew(nx)),
   meta=!last?'':mine?`<div class="cc-mt"><small>${m.createdAt?cmHM(ms):'Sending…'}</small>${m.createdAt?cmTick(m):cmClock}</div>`:`<small>${cmHM(ms)}</small>`;
  h+=`<div class="cc-b${mine?' me':''}${first?'':' cont'}${m.kind?' media':''}">${cmBody(m)}${meta}</div>`;
 });
 return h;
}
/* what a message looks like inside a bubble / in the list: text, a voice note, a photo or a file */
const CM_ICO={clip:'<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 11.5 12.6 20a5.5 5.5 0 0 1-7.8-7.8l9-9a3.7 3.7 0 0 1 5.2 5.2l-9 9a1.8 1.8 0 0 1-2.6-2.6l8.3-8.3"/></svg>',
 mic:'<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/></svg>',
 file:'<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5"/></svg>',
 trash:'<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/></svg>',
 x:'<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>',
 pen:'<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 20h4L19 9a2.8 2.8 0 0 0-4-4L4 16z"/><path d="M13.5 6.5l4 4"/></svg>',
 check:'<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5 10 17.5 19 7"/></svg>'};
const cmSize=b=>b<1024?b+' B':b<1048576?Math.round(b/1024)+' KB':(b/1048576).toFixed(1)+' MB';
const cmDur=s=>{s=Math.max(0,Math.round(s||0));return Math.floor(s/60)+':'+String(s%60).padStart(2,'0')};
const cmUrlOk=u=>typeof u==='string'&&/^(https:\/\/firebasestorage\.googleapis\.com\/|blob:|db:[A-Za-z0-9]+$)/.test(u);
const cmBlobs={};
function cmFetch(id,type){
 if(!cmBlobs[id]){const ref=db.collection('msgFiles').doc(id);
  cmBlobs[id]={p:ref.get().then(async f=>{const all=[];for(let i=0;i<f.data().parts;i++)all.push((await ref.collection('parts').doc(String(i)).get()).data().data.toUint8Array());
   return cmBlobs[id].url=URL.createObjectURL(new Blob(all,{type}))}).catch(e=>{delete cmBlobs[id];throw e})}}
 return cmBlobs[id].p;
}
async function cmOpenFile(b){
 try{const a=document.createElement('a');a.href=await cmFetch(b.dataset.id,b.dataset.t);a.download=b.dataset.n;document.body.appendChild(a);a.click();a.remove()}
 catch(e){note('cmdmm','Could not open the file. Check your connection and try again.')}
}
function cmPrev(m){
 if(m.kind==='audio')return '🎤 Voice message'+(m.duration?' ('+cmDur(m.duration)+')':'');
 if(m.kind==='file')return (/^image\//.test(m.fileType||'')?'📷 Photo':'📎 '+(m.fileName||'File'))+(m.body?': '+m.body:'');
 return m.body||'';
}
function cmBody(m){
 let h='';
 if(m.kind&&cmUrlOk(m.fileUrl)&&m.fileUrl.startsWith('db:')){
  const id=m.fileUrl.slice(3),media=m.kind==='audio'||/^image\//.test(m.fileType||'');
  if(!media){const n=esc(m.fileName||'File');return `<button type="button" class="cc-file" style="border:0;width:100%;text-align:left;font:inherit" data-id="${id}" data-n="${n}" data-t="${esc(m.fileType||'')}" onclick="cmOpenFile(this)"><span class="cc-fi" aria-hidden="true">${esc((m.fileName||'').split('.').pop().slice(0,4).toUpperCase())}</span><span class="cc-cn"><b>${n}</b><small>${cmSize(m.fileSize||0)} · tap to save</small></span></button>`+(m.body?`<p>${esc(m.body)}</p>`:'')}
  if(cmBlobs[id]&&cmBlobs[id].url)m=Object.assign({},m,{fileUrl:cmBlobs[id].url});
  else{if(!cmBlobs[id])cmFetch(id,m.fileType).then(()=>cmMsgRedraw(),()=>{});return `<p class="cc-gone">${esc(cmPrev(m))} (loading…)</p>`}
 }
 if(m.kind&&cmUrlOk(m.fileUrl)){
  const u=esc(m.fileUrl),n=esc(m.fileName||'File');
  if(m.kind==='audio')h=`<div class="cc-au"><audio controls preload="none" src="${u}" aria-label="Voice message"></audio><small>${cmDur(m.duration)}</small></div>`;
  else if(/^image\//.test(m.fileType||''))h=`<a class="cc-img" href="${u}" target="_blank" rel="noopener"><img src="${u}" alt="${n}" loading="lazy"></a>`;
  else h=`<a class="cc-file" href="${u}" target="_blank" rel="noopener" download="${n}"><span class="cc-fi" aria-hidden="true">${esc(((m.fileName||'').split('.').pop()||'FILE').slice(0,4).toUpperCase())}</span><span class="cc-cn"><b>${n}</b><small>${cmSize(m.fileSize||0)} · tap to open</small></span></a>`;
 }else if(m.kind)h=`<p class="cc-gone">${esc(cmPrev(m))}</p>`;
 return h+(m.body?`<p>${esc(m.body)}</p>`:'');
}
function cmMsg(D){
 if(!cmCanMsg())return `<div class="cm-head r"><span>MESSAGES</span><b>Members only</b><small>Private messages are between members.</small></div>`;
 if(cmThread){
  const nm=(cmConvs().find(c=>c.id===cmThread)||cmPeople().find(p=>p.id===cmThread)||{}).name||'Member',dr=cmDr[cmThread]||'';
  return `<div class="cc-th"><button type="button" class="wa-bk" onclick="cmBack()" aria-label="Back to chats">‹</button>${cmAvW(nm)}<span><b>${esc(nm)}</b><small>Private · only you two can read this</small></span></div><div class="cc-wrap"><div class="cc-bubbles" id="cmthread" role="log" aria-live="polite">${cmBubbles()}</div><button type="button" class="cc-jump" id="cmjump" hidden onclick="cmScroll('smooth')" aria-label="Jump to the latest message">↓</button></div><div class="cc-comp"><div id="cmatt" class="cc-att"${cmAtt?'':' hidden'}>${cmAttHtml()}</div><div id="cmup" class="cc-upw"></div><div class="cc-field" id="cmfield"><button type="button" class="cc-ic" onclick="$('cmfile').click()" aria-label="Attach a file or photo" title="Attach a file or photo">${CM_ICO.clip}</button><input type="file" id="cmfile" hidden accept="image/*,.pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.txt,.csv" onchange="cmPick(this)"><textarea id="cmdm" rows="1" maxlength="500" placeholder="Write a message" aria-label="Write a message" oninput="cmDraft(this)" onkeydown="cmKey(event)">${esc(dr)}</textarea><button type="button" id="cmsendb" class="cc-send" onclick="cmSend()" aria-label="Send message"${(dr.trim()||cmAtt)?'':' hidden'}><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg></button><button type="button" id="cmmicb" class="cc-send cc-mic" onclick="cmRecStart()" aria-label="Record a voice message" title="Record a voice message"${(dr.trim()||cmAtt)?' hidden':''}>${CM_ICO.mic}</button></div><div class="cc-rec" id="cmrec" hidden><button type="button" class="cc-ic cc-rcx" onclick="cmRecStop(false)" aria-label="Cancel recording" title="Cancel">${CM_ICO.trash}</button><span class="cc-dot" aria-hidden="true"></span><span class="cc-rt"><b id="cmrect">0:00</b><small>Recording… tap ✓ to send</small></span><button type="button" class="cc-send" onclick="cmRecStop(true)" aria-label="Send voice message">${CM_ICO.check}</button></div><div class="cc-count" id="cmcnt"></div><div id="cmdmm" class="msg" role="status"></div></div>`;
 }
 const cs=cmConvs(),un=cs.reduce((a,c)=>a+c.un,0);
 return `<div class="wa-top"><div><b>Chats</b><small>${un?un+' unread':cs.length?vcPlural(cs.length,'conversation'):'No chats yet'}</small></div>${cmNew?'':`<button type="button" class="wa-new" onclick="cmNew=true;cmPq='';cmRe()">${CM_ICO.pen}<span>New message</span></button>`}</div>
${typeof pushCard==='function'?pushCard():''}
${cmNew?`<section class="wa-pick"><div class="wa-pk"><b>New message</b><button type="button" class="wa-x" onclick="cmNew=false;cmPq='';cmRe()" aria-label="Close">${CM_ICO.x}</button></div><input id="cmpq" class="wa-search" type="search" autocomplete="off" placeholder="Search members" aria-label="Search members" value="${esc(cmPq)}" oninput="cmPf(this.value)"><div id="cmpl" class="wa-list">${cmPeopleList(cmPq)}</div></section>`:''}
${!cs.length&&!cmNew?`<div class="cc-empty"><span aria-hidden="true">${CM_IC.msg}</span><b>No messages yet</b><small>Start a private conversation with a fellow member.</small></div>`:''}
${cs.length?`<input id="cmcq" class="wa-search" type="search" autocomplete="off" placeholder="Search chats" aria-label="Search chats" value="${esc(cmCq)}" oninput="cmCf(this.value)"><div class="wa-chips" role="group" aria-label="Filter chats"><button type="button" class="wa-chip" data-f="all" aria-pressed="${!cmUnOnly}" onclick="cmUnF(false)">All</button><button type="button" class="wa-chip" data-f="un" aria-pressed="${cmUnOnly}" onclick="cmUnF(true)">Unread${un?` <em>${un}</em>`:''}</button></div>`:''}
<div id="cmconv" class="wa-list">${cmConvList()}</div>`;
}
/* composer: remembers a draft per conversation, grows with the text, Enter sends on a computer (Shift+Enter = new line) */
function cmFit(){
 const el=$('cmdm');if(!el)return;
 el.style.height='auto';el.style.height=Math.min(el.scrollHeight+2,132)+'px';
 const n=el.value.length,left=500-n,c=$('cmcnt');
 if(c){c.textContent=left<=100?left+' characters left':'';c.className='cc-count'+(left<=20?' warn':'')}
 cmUi();
}
/* which composer controls show: mic when empty, send when there is text or an attachment, the recorder while recording */
function cmUi(){
 const el=$('cmdm');if(!el)return;
 const has=!!(el.value.trim()||cmAtt),rec=!!cmRec,g=id=>$(id);
 if(g('cmsendb'))g('cmsendb').hidden=!has||rec;if(g('cmmicb'))g('cmmicb').hidden=has||rec;if(g('cmfield'))g('cmfield').hidden=rec;if(g('cmrec'))g('cmrec').hidden=!rec;
}
function cmDraft(el){cmDr[cmThread]=el.value;cmFit()}
function cmKey(e){if(e.key==='Enter'&&!e.shiftKey&&!e.isComposing&&window.matchMedia&&matchMedia('(pointer:fine)').matches){e.preventDefault();cmSend()}}
function cmJumpSync(){const t=$('cmthread'),b=$('cmjump');if(t&&b)b.hidden=t.scrollHeight-t.scrollTop-t.clientHeight<120}
document.addEventListener('scroll',e=>{if(e.target&&e.target.id==='cmthread')cmJumpSync()},true);
function cmPf(v){cmPq=v;const e=$('cmpl');if(e)e.innerHTML=cmPeopleList(v)}
function cmOpenT(id){cmThread=id;cmNew=false;cmOpenSeen=cmSeen(id);cmMark(id);cmRe();cmScroll('open');cmReceipts()}
/* 'open' = jump to the first unread message (or the bottom); 'smooth' = glide to the latest message; otherwise the bottom */
function cmScroll(mode){setTimeout(()=>{const t=$('cmthread');if(!t)return;const d=mode==='open'&&t.querySelector('.cc-new');
 if(d)t.scrollTop=Math.max(0,d.offsetTop-t.offsetTop-12);else if(mode==='smooth'&&t.scrollTo)t.scrollTo({top:t.scrollHeight,behavior:'smooth'});else t.scrollTop=t.scrollHeight;cmFit();cmJumpSync()},0)}
async function cmSend(){
 if(cmAtt)return cmDeliver();
 const el=$('cmdm'),t=((el?el.value:cmDr[cmThread])||'').trim(),to=cmThread;
 try{
  if(!t)throw'Write a message first.';
  const nm=(cmConvs().find(c=>c.id===to)||cmPeople().find(p=>p.id===to)||{}).name;if(!nm)throw'Could not find that member.';
  /* clear the box and show the message at once; the live listener draws it with a clock until the server confirms */
  cmDr[to]='';if(el){el.value='';cmFit()}cmForce=true;
  const ok=await db.collection('messages').add({from:U.uid,fromName:me.name,to,toName:nm,body:t.slice(0,500),createdAt:TS()}).then(r=>{if(typeof pushSend==='function')pushSend(r);return true},e=>{
   if(!cmDr[to]){cmDr[to]=t;const b=$('cmdm');if(b&&cmThread===to){b.value=t;cmFit()}}
   if($('cmdmm'))note('cmdmm','Not sent: '+((e&&e.message)||'check your connection and try again.'));cmForce=false;cmMsgRedraw();return false});
  if(ok){try{await cmReload()}catch(e){}cmMark(to);cmMsgRedraw()}
 }catch(e){if($('cmdmm'))note('cmdmm',e)}
}

/* ---------- Voice messages and attachments ----------
   Files are saved in the database (msgFiles/{id}), then the message is saved with kind 'audio' or 'file' and a download link.
   Limits (also enforced by firestore.rules): 5 MB, voice notes up to 5 minutes. */
const CM_MAX=5*1024*1024,CM_PART=900000,CM_EXT={pdf:'application/pdf',doc:'application/msword',docx:'application/vnd.openxmlformats-officedocument.wordprocessingml.document',xls:'application/vnd.ms-excel',xlsx:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',ppt:'application/vnd.ms-powerpoint',pptx:'application/vnd.openxmlformats-officedocument.presentationml.presentation',txt:'text/plain',csv:'text/csv',jpg:'image/jpeg',jpeg:'image/jpeg',png:'image/png',gif:'image/gif',webp:'image/webp',heic:'image/heic',heif:'image/heif'};
const CM_OK=/^(image\/(jpeg|png|gif|webp|heic|heif)|application\/(pdf|msword|vnd\.ms-(excel|powerpoint)|vnd\.openxmlformats-officedocument\.(wordprocessingml\.document|spreadsheetml\.sheet|presentationml\.presentation))|text\/(plain|csv))$/;
let cmAtt=null,cmRec=null,cmDirty=false;
const cmMime=f=>{let t=(f.type||'').split(';')[0];if(!CM_OK.test(t))t=CM_EXT[(f.name.split('.').pop()||'').toLowerCase()]||t;return t};
function cmAttHtml(){
 if(!cmAtt)return '';
 const a=cmAtt,img=a.kind==='file'&&/^image\//.test(a.type);
 if(img&&!a.url)a.url=URL.createObjectURL(a.file);
 return `<div class="cc-chip">${img?`<img src="${a.url}" alt="">`:`<span class="cc-fi" aria-hidden="true">${a.kind==='audio'?CM_ICO.mic:esc(((a.name.split('.').pop()||'FILE')).slice(0,4).toUpperCase())}</span>`}<span class="cc-cn"><b>${esc(a.name)}</b><small>${a.kind==='audio'?'Voice message · '+cmDur(a.duration)+' · not sent yet':cmSize(a.size)}</small></span><button type="button" class="cc-x" onclick="cmAttClear()" aria-label="Remove attachment">${CM_ICO.x}</button></div>`;
}
function cmAttUi(){const e=$('cmatt');if(e){e.innerHTML=cmAttHtml();e.hidden=!cmAtt}}
function cmAttClear(){if(cmAtt&&cmAtt.url){try{URL.revokeObjectURL(cmAtt.url)}catch(e){}}cmAtt=null;cmAttUi();cmFit()}
function cmPick(inp){
 const f=inp.files&&inp.files[0];inp.value='';if(!f||cmBusy)return;
 const t=cmMime(f);
 if(!CM_OK.test(t)){note('cmdmm','That file type is not supported. Send a photo, PDF, Word, Excel, PowerPoint or text file.');return}
 if(f.size<1||f.size>CM_MAX){note('cmdmm','That file is too large. The limit is 5 MB.');return}
 if(cmAtt)cmAttClear();
 cmAtt={file:f,name:f.name,size:f.size,type:t,kind:'file'};cmAttUi();cmFit();if($('cmdmm'))$('cmdmm').textContent='';
 const el=$('cmdm');if(el&&window.matchMedia&&matchMedia('(pointer:fine)').matches)el.focus();
}
function cmUpUi(p){const e=$('cmup');if(e)e.innerHTML=p<0?'':`<div class="cc-up" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${p}"><span style="width:${p}%"></span></div><small>Uploading… ${p}%</small>`}
async function cmDeliver(){
 const a=cmAtt,to=cmThread;if(!a||cmBusy)return;
 const el=$('cmdm'),cap=a.kind==='audio'?'':((el?el.value:cmDr[to]||'').trim().slice(0,500));
 try{
  const nm=(cmConvs().find(c=>c.id===to)||cmPeople().find(p=>p.id===to)||{}).name;if(!nm)throw'Could not find that member.';
  cmBusy=true;cmUpUi(0);if($('cmdmm'))$('cmdmm').textContent='';
  /* Free plan: the file is kept in the database, in pieces (msgFiles/{id}/parts), readable only by sender and recipient. */
  const ref=db.collection('msgFiles').doc(),bytes=new Uint8Array(await a.file.arrayBuffer()),parts=Math.ceil(bytes.length/CM_PART);
  await ref.set({from:U.uid,to,type:a.type,size:bytes.length,parts,createdAt:TS()});
  for(let i=0;i<parts;i++){await ref.collection('parts').doc(String(i)).set({data:firebase.firestore.Blob.fromUint8Array(bytes.slice(i*CM_PART,(i+1)*CM_PART))});cmUpUi(Math.round(100*(i+1)/parts))}
  const d={from:U.uid,fromName:me.name,to,toName:nm,body:cap,createdAt:TS(),kind:a.kind,fileUrl:'db:'+ref.id,filePath:'msgFiles/'+ref.id,fileName:a.name.slice(0,150),fileType:a.type,fileSize:bytes.length};
  if(a.kind==='audio')d.duration=a.duration;
  cmForce=true;const sent=await db.collection('messages').add(d);if(typeof pushSend==='function')pushSend(sent);
  cmUpUi(-1);cmAttClear();cmDr[to]='';const e2=$('cmdm');if(e2&&cmThread===to){e2.value='';cmFit()}
  try{await cmReload()}catch(e){}cmMark(to);cmMsgRedraw();
 }catch(e){cmUpUi(-1);cmAttUi();cmFit();note('cmdmm','Not sent: '+(typeof e==='string'?e:((e&&e.message)||'check your connection and try again.')))}
 finally{cmBusy=false}
}
async function cmRecStart(){
 if(cmRec||cmBusy)return;
 if(!(navigator.mediaDevices&&navigator.mediaDevices.getUserMedia&&window.MediaRecorder)){note('cmdmm','Voice messages are not supported on this browser.');return}
 try{
  const stream=await navigator.mediaDevices.getUserMedia({audio:true}),
   mt=['audio/webm;codecs=opus','audio/webm','audio/mp4','audio/ogg;codecs=opus'].find(t=>MediaRecorder.isTypeSupported&&MediaRecorder.isTypeSupported(t))||'',
   rec=mt?new MediaRecorder(stream,{mimeType:mt}):new MediaRecorder(stream),
   r={rec,stream,chunks:[],t0:Date.now(),to:cmThread,send:false,mime:(rec.mimeType||mt||'audio/webm').split(';')[0]};
  cmRec=r;
  rec.ondataavailable=e=>{if(e.data&&e.data.size)r.chunks.push(e.data)};
  rec.onstop=()=>cmRecDone(r);
  rec.start(250);r.timer=setInterval(cmRecTick,250);cmUi();cmRecTick();
 }catch(e){cmRec=null;cmUi();note('cmdmm',e&&e.name==='NotAllowedError'?'Microphone access is blocked. Allow the microphone for this site in your browser settings, then try again.':'Could not start the microphone.')}
}
function cmRecTick(){
 const r=cmRec;if(!r)return;
 if(typeof tab==='undefined'||tab!=='com'||cmTab!=='msg'||cmThread!==r.to){cmRecStop(false);return}
 const s=Math.floor((Date.now()-r.t0)/1000),e=$('cmrect');if(e)e.textContent=cmDur(s);
 if(s>=300)cmRecStop(true);
}
function cmRecStop(send){
 const r=cmRec;if(!r)return;
 r.send=!!send;clearInterval(r.timer);cmRec=null;
 try{if(r.rec.state!=='inactive')r.rec.stop()}catch(e){}
 try{r.stream.getTracks().forEach(t=>t.stop())}catch(e){}
 cmUi();
}
function cmRecDone(r){
 if(!r.send||!r.chunks.length)return;
 const dur=Math.round((Date.now()-r.t0)/1000);
 if(dur<1){note('cmdmm','That was too short. Tap the microphone and speak, then tap ✓.');return}
 const ext=/mp4/.test(r.mime)?'m4a':/ogg/.test(r.mime)?'ogg':'webm',blob=new Blob(r.chunks,{type:r.mime});
 if(blob.size>CM_MAX){note('cmdmm','That recording is too large to send.');return}
 if(cmThread!==r.to)return;
 cmAtt={file:blob,name:'Voice message.'+ext,size:blob.size,type:r.mime,kind:'audio',duration:dur};cmAttUi();cmFit();cmDeliver();
}
/* a voice note that was playing while the chat refreshed: redraw once it stops */
['pause','ended'].forEach(ev=>document.addEventListener(ev,e=>{if(e.target&&e.target.tagName==='AUDIO'&&cmDirty){cmDirty=false;cmMsgRedraw()}},true));
async function cmPoll(){
 if(!U||!me||typeof tab==='undefined'||tab!=='com'||cmTab!=='msg'||document.hidden)return;
 const n=msgs.length;try{await cmReload()}catch(e){return}cmBadgeSync();
 if(msgs.length===n)return;
 cmMsgRedraw();
}
setInterval(cmPoll,20000);

/* ---------- Message ticks (sender sees them on their own messages) ----------
   one grey tick   = sent, the recipient's portal has not received it (recipient not online)
   two gold ticks  = delivered: the recipient's open portal received it (deliveredAt is written by the RECIPIENT's portal, so it only happens while they are online)
   two blue ticks  = read: the recipient opened the conversation while the page was visible (readAt, also written by the recipient)
   Messages are live (listeners below), so ticks change on the sender's screen as they happen. */
function cmTick(m){
 const st=m.readAt?'read':m.deliveredAt?'delivered':'sent',lb={sent:'Sent',delivered:'Delivered',read:'Read'}[st];
 return `<svg class="cc-tk ${st}" viewBox="0 0 18 11" width="${st==='sent'?12:18}" height="11" role="img" aria-label="${lb}" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><title>${lb}</title><path d="M1 6 4.5 9.5 11 1.5"/>${st==='sent'?'':'<path d="M6.5 9.5 13 1.5"/>'}</svg>`;
}
let cmMsgTo=[],cmMsgFrom=[],cmMsgUn=[],cmMsgKey='',cmRcpt=new Set(),cmRcptRetry=new Set(),cmRcptWarned=false;
function cmReceipts(){
 try{
  if(!U||!me||!cmCanMsg())return;
  const reading=typeof tab!=='undefined'&&tab==='com'&&cmTab==='msg'&&!!cmThread&&!document.hidden,ups=[];
  cmMsgTo.forEach(m=>{
   if(m.to!==U.uid||m.readAt)return;
   const rd=reading&&m.from===cmThread;
   if(rd){if(!cmRcpt.has(m.id+':r')){cmRcpt.add(m.id+':r');ups.push([m.id,(m.deliveredAt||cmRcpt.has(m.id+':d'))?{readAt:TS()}:{deliveredAt:TS(),readAt:TS()}])}}
   else if(!m.deliveredAt&&!cmRcpt.has(m.id+':d')){cmRcpt.add(m.id+':d');ups.push([m.id,{deliveredAt:TS()}])}
  });
  for(let i=0;i<ups.length;i+=400){
   const b=db.batch();ups.slice(i,i+400).forEach(u=>b.update(db.collection('messages').doc(u[0]),u[1]));
   b.commit().catch(e=>{ups.slice(i,i+400).forEach(u=>{if(!cmRcptRetry.has(u[0])){cmRcptRetry.add(u[0]);cmRcpt.delete(u[0]+':d');cmRcpt.delete(u[0]+':r')}});if(!cmRcptWarned){cmRcptWarned=true;console.warn('Message receipts not saved (publish the updated Firestore rules):',e&&e.code||e)}});
  }
 }catch(e){console.warn('Message receipts skipped:',e&&e.message||e)}
}
function cmMsgRedraw(){if(typeof ezScrub==='function')ezScrub();
 try{
  if(typeof tab==='undefined'||tab!=='com'){cmBadgeSync();return}
  if(cmTab==='msg'){
   const t=$('cmthread');
   if(t&&[...t.querySelectorAll('audio')].some(a=>!a.paused&&!a.ended)){cmDirty=true;cmBadgeSync();return}
   if(t){const nb=t.scrollHeight-t.scrollTop-t.clientHeight<60;t.innerHTML=cmBubbles();if(nb||cmForce)t.scrollTop=t.scrollHeight;cmForce=false;cmJumpSync();if(!document.hidden)cmMark(cmThread)}
   else if($('cmconv')){if(document.querySelector('.cc-empty'))render();else $('cmconv').innerHTML=cmConvList()}
  }else if(cmTab==='home'){const a=document.activeElement;if(!(a&&/INPUT|TEXTAREA|SELECT/.test(a.tagName)))render()}
  cmBadgeSync();
 }catch(e){}
}
function cmWatchMessages(){
 if(!U||!me||!cmCanMsg())return;
 const uid=U.uid;
 if(cmMsgKey===uid&&cmMsgUn.length)return;
 cmMsgUn.forEach(u=>{try{u()}catch(e){}});cmMsgUn=[];cmMsgKey=uid;
 cmMsgTo=msgs.filter(m=>m.to===uid);cmMsgFrom=msgs.filter(m=>m.from===uid);
 const map=snap=>snap.docs.map(d=>({id:d.id,...d.data()})),warn=e=>console.warn('Live messages unavailable:',e&&e.code||e);
 cmMsgUn.push(db.collection('messages').where('to','==',uid).onSnapshot(snap=>{
  if(!U||U.uid!==uid)return;
  cmMsgTo=map(snap);msgs=[...cmMsgTo,...cmMsgFrom];cmReceipts();cmMsgRedraw();
 },warn));
 cmMsgUn.push(db.collection('messages').where('from','==',uid).onSnapshot(snap=>{
  if(!U||U.uid!==uid)return;
  cmMsgFrom=map(snap);msgs=[...cmMsgTo,...cmMsgFrom];cmMsgRedraw();
 },warn));
}
if(!window.__cmRcptVis){window.__cmRcptVis=1;document.addEventListener('visibilitychange',()=>{if(!document.hidden)cmReceipts()})}
