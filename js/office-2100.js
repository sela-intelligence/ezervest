/* OFFICE 2100 features (officers only): briefing, search + voice, trends, orbit map, motion.
   Remove its <script> in portal.html to undo. Reads existing data; writes nothing. */
(()=>{
const money=v=>'UGX '+Math.round(v).toLocaleString('en-US');
const pages=()=>roleWorkspaceGroups().flatMap(g=>g.items.map(i=>({tab:i[0],label:i[1]})));
const can=t=>pages().some(p=>p.tab===t);
const seesMoney=()=>['cfo','admin','auditor'].includes(me.role);
const seen={};

function briefing(root){
  const p=root.querySelector('.cx-hero p,.hb-hero p');if(!p)return;
  const parts=[];let go='';
  if(['cfo','admin'].includes(me.role)&&queue.length){parts.push(queue.length+(queue.length===1?' payment is':' payments are')+' waiting for approval');go=me.role==='cfo'?'cfoActions':'adminActions'}
  if(seesMoney()){
    const m=ymd(new Date()).slice(0,7);
    const due=Object.values(members).filter(x=>x.status==='active'&&!allA.some(e=>e.uid===x.id&&e.type==='saving'&&String(e.date).startsWith(m))).length;
    if(due)parts.push(due+(due===1?' member has':' members have')+' no saving recorded this month')}
  if(!parts.length)return; /* keep the existing greeting line */
  p.textContent=parts.join(' and ')+'.';
  if(go&&can(go)){p.insertAdjacentHTML('beforeend',' <button type="button" class="f21-go">Review now</button>');p.lastChild.onclick=()=>goTab(go)}
}

function search(root){
  const hero=root.querySelector('.cx-hero,.hb-hero');if(!hero)return;
  const SR=window.SpeechRecognition||window.webkitSpeechRecognition;
  hero.insertAdjacentHTML('afterend','<div class="f21-ask"><input type="search" aria-label="Search pages and members" placeholder="Search pages or members">'+(SR?'<button type="button" aria-label="Search by voice">🎙</button>':'')+'</div><div class="f21-res" aria-live="polite"></div>');
  const box=hero.nextElementSibling,out=box.nextElementSibling,inp=box.querySelector('input');
  const find=()=>{
    const q=inp.value.toLowerCase().replace(/^(show|open|go to)\s+/,'').replace(/['’]s\b/g,'').replace(/[.?!]$/,'').trim();out.innerHTML='';if(q.length<2)return;
    const words=q.split(/\s+/);
    pages().filter(x=>words.every(w=>x.label.toLowerCase().includes(w))).slice(0,5).forEach(x=>{
      const b=document.createElement('button');b.type='button';b.textContent=x.label;b.onclick=()=>goTab(x.tab);out.append(b)});
    Object.values(members).filter(x=>words.some(w=>w.length>1&&String(x.name||'').toLowerCase().split(' ').some(n=>n.startsWith(w)))).slice(0,4).forEach(x=>{
      const d=document.createElement('div'),sum=t=>allA.filter(e=>e.uid===x.id&&e.type===t).reduce((s,e)=>s+(+e.amount||0),0);
      d.textContent=x.name+(x.membershipNumber?' · '+x.membershipNumber:'')+(seesMoney()?' · Savings '+money(sum('saving'))+' · Subscriptions '+money(sum('subscription'))+' (portal records)':'');out.append(d)});
    if(!out.children.length)out.textContent='Nothing found. Try a page name or a member’s name.';
  };
  inp.oninput=find;
  if(SR)box.querySelector('button').onclick=()=>{const r=new SR();r.lang='en-GB';
    r.onresult=e=>{inp.value=e.results[0][0].transcript;find()};
    r.onerror=()=>{out.textContent='Voice search is not available right now. Type instead.'};
    try{r.start()}catch(e){r.onerror()}};
}

function trends(root){
  if(!seesMoney())return;
  root.querySelectorAll('.cx-fig,.ez-kpi').forEach(card=>{
    const label=(card.querySelector('.cx-fig-l,.ez-kpi-label')||{}).textContent||'';
    const type=/savings/i.test(label)?'saving':/subscription/i.test(label)?'subscription':'';if(!type)return;
    const now=new Date(),months=[...Array(6)].map((_,i)=>ymd(new Date(now.getFullYear(),now.getMonth()-5+i,1)).slice(0,7));
    const v=months.map(m=>allA.filter(e=>e.type===type&&String(e.date).startsWith(m)).reduce((s,e)=>s+(+e.amount||0),0));
    const max=Math.max(...v,1),pts=v.map((n,i)=>(i*40)+','+(34-n/max*30).toFixed(1)).join(' ');
    card.insertAdjacentHTML('beforeend',`<svg class="f21-line" viewBox="-2 0 204 38" role="img" aria-label="Amounts recorded in each of the last six months"><polyline points="${pts}"/></svg><span class="f21-note">Last 6 months · this month ${money(v[5])}, last month ${money(v[4])}</span>`);
  });
}

function changed(root){
  root.querySelectorAll('.cx-fig,.ez-kpi').forEach(c=>{
    const l=c.querySelector('.cx-fig-l,.ez-kpi-label'),n=c.querySelector('.cx-fig-v,.ez-kpi-value');if(!l||!n)return;
    const k=me.role+l.textContent;if(k in seen&&seen[k]!==n.textContent)c.classList.add('f21-new');seen[k]=n.textContent});
}

function orbit(){
  const tabs=document.querySelector('.ot-tabs');if(!tabs||otSec!=='overview')return;
  const n=[['people','Members',Object.keys(members).length,50,13],['money','Money',allA.length+' records',85,50],['governance','Decisions',votes.length+' votes',50,87],['activity','Activity',events.length+' events',15,50]];
  tabs.insertAdjacentHTML('afterend','<div class="f21-orbit"><b>Ezervest</b>'+n.map(x=>`<button type="button" style="left:${x[3]}%;top:${x[4]}%" onclick="otSet('${x[0]}')">${x[1]}<small>${x[2]}</small></button>`).join('')+'</div>');
}

function enhance(){
  if(!me||!OFF())return;
  if(tab==='orgtwin')orbit();
  const root=document.querySelector('.portal-content.office .official-dashboard');if(!root)return;
  changed(root);briefing(root);search(root);trends(root);
}
const oldRender=render;render=function(){const r=oldRender.apply(this,arguments);try{enhance()}catch(e){console.warn('office-2100',e)}return r};
const oldGo=goTab;goTab=function(){const a=arguments;
  if(document.startViewTransition&&!matchMedia('(prefers-reduced-motion:reduce)').matches){const v=document.startViewTransition(()=>oldGo.apply(this,a));/* a quick second tap skips the animation; that must not count as a loading failure */v.ready.catch(()=>{});v.finished.catch(()=>{})}
  else return oldGo.apply(this,a)};
})();
