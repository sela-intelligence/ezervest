/* Meeting hub under each calendar meeting: RSVP, phone reminder, live agenda, attendance replies, follow-up. */
const mtState={};
const mtStart=e=>e.start&&e.start.toDate?e.start.toDate():null;
const mtOfficer=()=>me&&(me.role==='secretary'||me.role==='admin');
function mtWatch(id){
  if(mtState[id])return mtState[id];
  const s=mtState[id]={replies:[],live:null,circle:[]};
  const fail=err=>console.warn('Meeting updates unavailable:',err&&err.code||err);
  db.collection('meetingRsvp').where('eventId','==',id).onSnapshot(q=>{s.replies=q.docs.map(d=>d.data());mtPaint(id)},fail);
  db.collection('meetingLive').doc(id).onSnapshot(d=>{s.live=d.exists?d.data():null;mtPaint(id)},fail);
  db.collection('meetingTwin').where('eventId','==',id).onSnapshot(q=>{s.circle=q.docs.map(d=>d.data());mtPaint(id)},fail);
  return s;
}
function mtPaint(id){const el=document.getElementById('mt-'+id),e=events.find(x=>x.id===id);if(!el||!e)return;
  const box=el.querySelector('.mt-note'),text=box?box.value:'',typing=box&&box===document.activeElement;
  el.innerHTML=mtInner(e);
  const next=el.querySelector('.mt-note');if(next){next.value=text;if(typing)next.focus()}
}
function mtJoin(e){
  const p=meetParse(e.location);
  return p.url?`<div class="mt-row"><a class="mt-join" href="${esc(p.url)}" target="_blank" rel="noopener noreferrer">${esc(p.label)}</a></div><div class="mt-count">After joining, switch back here. On a phone, the call may stay in a small floating window.</div>`:'';
}
function mtInner(e){
  const s=mtWatch(e.id),start=mtStart(e),now=Date.now(),t=start.getTime();
  const ended=now>t+3*36e5,live=now>=t-15*6e4&&!ended,id=esc(e.id);
  const mine=s.replies.find(r=>r.uid===U.uid),yes=s.replies.filter(r=>r.answer==='yes'),no=s.replies.filter(r=>r.answer==='no');
  if(ended)return `<div class="mt-row"><button onclick="goTab('minutes')">Minutes</button><button onclick="goTab('resView')">My actions</button></div>`;
  const days=Math.floor((t-now)/864e5),hours=Math.floor((t-now)/36e5);
  let h=`<div class="mt-when">${live?'● Meeting time':days>0?'In '+days+' day'+(days>1?'s':''):hours>0?'In '+hours+' h':'Starting soon'}</div>${mtJoin(e)}
  <div class="mt-row"><button class="${mine&&mine.answer==='yes'?'on':''}" onclick="mtReply('${id}','yes')">I’ll attend</button><button class="${mine&&mine.answer==='no'?'on':''}" onclick="mtReply('${id}','no')">Send apologies</button><button onclick="mtRemind('${id}')">Add reminder</button></div>
  <div class="mt-count">${yes.length} attending · ${no.length} apolog${no.length===1?'y':'ies'}</div>`;
  if(mtOfficer()&&s.replies.length)h+=`<details><summary>Who replied</summary><div class="mt-count"><b>Attending:</b> ${yes.map(r=>esc(r.name)).join(', ')||'—'}<br><b>Apologies:</b> ${no.map(r=>esc(r.name)).join(', ')||'—'}</div></details>`;
  const a=agendas.find(x=>x.id===e.id&&x.status==='published');
  if(live&&a){
    const cur=s.live?s.live.item:-1;
    h+=`<ol class="mt-live">${a.items.map((x,i)=>`<li class="${i===cur?'now':i<cur?'done':''}"><span>${esc(x.t)}</span>${i===cur?'<em>Now</em>':''}${mtOfficer()?`<button onclick="mtItem('${id}',${i})">Discuss</button>`:''}</li>`).join('')}</ol>`;
  }
  if(live)h+=mtCircle(e.id,s);
  if(live)h+=`<div class="mt-row"><button onclick="goTab('vote')">Open voting</button></div>`;
  return h;
}
const MT_SIGNS={here:'Present',hand:'✋ Wants to speak',agree:'👍 Agrees',concern:'⚠️ Has a concern',idea:'💡 Has an idea'};
const mtTree=n=>n>=6?'🌳':n>=3?'🌿':n>=1?'🌱':'🌰';
function mtCircle(id,s){
  const me_=s.circle.find(x=>x.uid===U.uid),k=esc(id);
  const seats=s.circle.slice().sort((a,b)=>a.name.localeCompare(b.name)).map(x=>`<div class="mt-seat ${x.signal==='hand'?'up':''}"><i>${mtTree(x.n)}</i><b>${esc(x.name)}</b><small>${MT_SIGNS[x.signal]||''}</small>${x.note?`<q>${esc(x.note)}</q>`:''}${mtOfficer()&&x.signal==='hand'?`<button onclick="mtCalled('${k}','${esc(x.uid)}')">Called</button>`:''}</div>`).join('');
  const act=me_?`<div class="mt-row">${['hand','agree','concern','idea'].map(v=>`<button class="${me_.signal===v?'on':''}" onclick="mtSign('${k}','${v}')">${MT_SIGNS[v]}</button>`).join('')}</div><input class="mt-note" maxlength="200" placeholder="Add a few words (optional), then tap a button">`:`<div class="mt-row"><button class="on" onclick="mtSign('${k}','here')">🌰 Bring my twin into the meeting</button></div>`;
  return `<div class="mt-circle"><div class="mt-when">Twin Circle · ${s.circle.length} in the room</div>${act}<div class="mt-seats">${seats}</div></div>`;
}
async function mtSign(id,signal){
  const old=mtState[id].circle.find(x=>x.uid===U.uid),box=document.querySelector('#mt-'+CSS.escape(id)+' .mt-note');
  const note=box?box.value.trim():'';if(box)box.value='';
  try{await db.collection('meetingTwin').doc(id+'_'+U.uid).set({eventId:id,uid:U.uid,name:me.name,signal,note,n:old?Math.min(old.n+1,50):0,at:TS()})}
  catch(err){if(box)box.value=note;alert('Your twin could not send that. Check your connection and try again.')}
}
async function mtCalled(id,uid){
  try{await db.collection('meetingTwin').doc(id+'_'+uid).update({signal:'here',at:TS()})}
  catch(err){alert('Could not lower the hand. Try again.')}
}
async function mtReply(id,answer){
  try{await db.collection('meetingRsvp').doc(id+'_'+U.uid).set({eventId:id,uid:U.uid,name:me.name,answer,at:TS()})}
  catch(err){alert('Your reply was not saved. Check your connection and try again.')}
}
async function mtItem(id,item){
  try{await db.collection('meetingLive').doc(id).set({item,at:TS()})}
  catch(err){alert('The agenda item was not updated. Try again.')}
}
function mtRemind(id){
  const e=events.find(x=>x.id===id);if(!e)return;
  const f=d=>d.toISOString().replace(/[-:]|\.\d{3}/g,''),c=v=>String(v||'').replace(/[\\;,]/g,'\\$&').replace(/\r?\n/g,'\\n');
  const alarm=m=>['BEGIN:VALARM','TRIGGER:-PT'+m+'M','ACTION:DISPLAY','DESCRIPTION:Ezervest meeting','END:VALARM'];
  const ics=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Ezervest//Meetings//EN','BEGIN:VEVENT','UID:'+id+'@ezervest','DTSTAMP:'+f(new Date()),'DTSTART:'+f(mtStart(e)),'DTEND:'+f(new Date(mtStart(e).getTime()+72e5)),'SUMMARY:'+c(e.title),'LOCATION:'+c(e.location),...alarm(1440),...alarm(60),'END:VEVENT','END:VCALENDAR'].join('\r\n');
  const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([ics],{type:'text/calendar'}));a.download='ezervest-meeting.ics';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000);
}
const mtBaseAgenda=calAgenda;
calAgenda=function(e){return mtBaseAgenda(e)+(mtStart(e)?`<div class="mt" id="mt-${esc(e.id)}">${mtInner(e)}</div>`:'')};

/* Tapping any Join link (panel, home or notices) leaves the meeting's panel waiting for when the member switches back. */
let mtBack='';
function mtShow(){const el=mtBack&&document.getElementById('mt-'+mtBack);if(el)el.scrollIntoView({block:'start'})}
document.addEventListener('click',ev=>{
  const a=ev.target.closest&&ev.target.closest('a[href]');if(!a)return;
  const now=Date.now(),e=events.find(x=>{const t=mtStart(x);return t&&now<t.getTime()+3*36e5&&meetParse(x.location).url===a.getAttribute('href')});
  if(!e)return;
  mtBack=e.id;
  setTimeout(async()=>{
    goTab('cal');setTimeout(mtShow,300);
    if(now<mtStart(e).getTime()-15*6e4)return;
    try{
      const ref=db.collection('meetingTwin').doc(e.id+'_'+U.uid);
      const mine=await db.collection('meetingTwin').where('eventId','==',e.id).get();
      if(!mine.docs.some(d=>d.id===ref.id))await ref.set({eventId:e.id,uid:U.uid,name:me.name,signal:'here',note:'',n:0,at:TS()});
    }catch(err){console.warn('Twin Circle entry failed:',err&&err.code||err)}
  },300);
});
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&mtBack){setTimeout(mtShow,200)}});
