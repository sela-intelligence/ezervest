/* ===== FINES (Phase 3 Rules of Engagement) =====
   UGX 50,000 for missing three consecutive meetings.
   UGX 5,000 for a month with less than half the monthly saving (carried-forward money counts).
   Every fine is deducted from the member's savings.

   How it works:
   - The portal works out which fines are due from the attendance register and the savings records.
   - The Treasurer creates them as PENDING fine records (one click) and approves or rejects each one.
   - An approved fine with a fineKind is deducted from the member's savings balance (netSavings below).
   - Fines carry a fixed record id, so the same fine can never be created twice, even after a rejection.
   Older fine records (no fineKind) are left exactly as they were. */
const FINE_KINDS={
 missed_meetings:{amount:50000,label:'Missed three consecutive meetings',prefix:'fineM'},
 late_contribution:{amount:5000,label:'Missed monthly saving',prefix:'fineL'}
};
const FINE_MISSED_TRIGGER=3,CONTRIB_DEADLINE_DAY=15,FINES_DEFAULT_FROM='2027-01-01';
/* Members are still migrating into the portal, so fines start in January 2027 unless the Treasurer sets an earlier month
   (settings/fineSchedule, set from the fines card). Setting an earlier month charges fines for the previous months too. */
let fineFrom=FINES_DEFAULT_FROM,fineFromLoaded=false;
async function fineScheduleLoad(){
 try{const s=await db.collection('settings').doc('fineSchedule').get(),m=s.exists&&s.data().startMonth;
  if(typeof m==='string'&&/^20\d\d-(0[1-9]|1[0-2])$/.test(m))fineFrom=m+'-01';else fineFrom=FINES_DEFAULT_FROM;}
 catch(e){fineFrom=FINES_DEFAULT_FROM}
 fineFromLoaded=true;
}
const fineFromLabel=()=>new Date(fineFrom+'T12:00:00').toLocaleDateString('en-GB',{month:'long',year:'numeric'});
async function saveFineStart(){
 if(!isTreasurer()){alert('Only the Treasurer or Administrator can change this.');return}
 const el=$('fineFromIn'),m=el&&el.value;
 if(!/^20\d\d-(0[1-9]|1[0-2])$/.test(m||'')||m<'2025-01'){alert('Choose a month (January 2025 or later).');return}
 const label=new Date(m+'-01T12:00:00').toLocaleDateString('en-GB',{month:'long',year:'numeric'});
 if(!confirm('Fines will be counted from '+label+'.\n\n'+(m+'-01'<fineFrom?'Fines for the earlier months will be proposed when you tap \u201cCheck for fines due\u201d. You still approve or reject each one.':'Fines before that month will no longer be proposed.')))return;
 try{
  const b=db.batch(),rid='fineStart'+Date.now();
  b.set(db.collection('settings').doc('fineSchedule'),{startMonth:m,updatedBy:U.uid,updatedAt:TS()});
  auditSet(b,'create','create','fineSchedule',rid,'Fines counted from '+label);
  await b.commit();
  fineFrom=m+'-01';fineFromLoaded=true;fineProps=null;fineErr='';render();
 }catch(e){fineErr=e.message||String(e);render()}
}
let fineProps=null,fineBusy=false,fineErr='';

const fineToday=()=>new Date().toLocaleDateString('en-CA',{timeZone:'Africa/Kampala'});
const deductedFineIds=list=>new Set((list||[]).filter(e=>e&&e.type==='fine'&&FINE_KINDS[e.fineKind]).map(e=>e.id));
/* Amount an entry takes off savings: a fine with a fineKind, or a reversal of one (negative, so it gives the money back). */
const fineDeduction=(e,ids)=>{
 if(!e||e.type!=='fine')return 0;
 if(FINE_KINDS[e.fineKind])return Number(e.amount)||0;
 if(e.reverses&&ids&&ids.has(e.reverses))return Number(e.amount)||0;
 return 0;
};
const finesDeducted=list=>{const a=(list||[]).filter(e=>e.status==='approved'),ids=deductedFineIds(a);return a.reduce((s,e)=>s+fineDeduction(e,ids),0)};
const netSavings=list=>{const a=(list||[]).filter(e=>e.status==='approved');return a.filter(e=>e.type==='saving').reduce((s,e)=>s+(Number(e.amount)||0),0)-finesDeducted(a)};

const fineMembers=()=>Object.values(members).filter(m=>m&&m.status==='active'&&m.role!=='admin'&&!isCompany(m));
const fineWhen=iso=>{const d=new Date(iso+'T12:00:00');return isNaN(d)?iso:d.toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric'})};

/* Three unexcused absences in a row, counted across the recorded meetings in date order. A meeting the
   member is present at, excused from, or has no record for, starts the count again. */
function missedMeetingCandidates(){
 const att=allA.filter(e=>e.type==='attendance'&&e.date&&e.date>=fineFrom),mid=e=>e.meetingId||('date_'+e.date);
 const byKey=new Map(att.map(e=>[e.uid+'|'+mid(e),e])),meetingMap=new Map();
 att.forEach(e=>{if(!meetingMap.has(mid(e)))meetingMap.set(mid(e),e.date)});
 const meetings=[...meetingMap.entries()].map(([id,date])=>({id,date})).sort((a,b)=>a.date.localeCompare(b.date)||a.id.localeCompare(b.id)),out=[];
 fineMembers().forEach(m=>{
  let run=[];
  meetings.forEach(mt=>{
   const row=byKey.get(m.id+'|'+mt.id);
   if(!row){run=[];return}
   const w=attWord(row),excused=w==='present'||w==='excused'||apos.some(a=>a.uid===m.id&&a.eventId===row.meetingId&&a.status==='accepted');
   if(excused){run=[];return}
   run.push(mt.date);
   if(run.length===FINE_MISSED_TRIGGER){
    const ref=mt.date.slice(2,4)+mt.date.slice(5,7)+mt.date.slice(8,10),k=FINE_KINDS.missed_meetings;
    out.push({id:k.prefix+m.id+ref,uid:m.id,kind:'missed_meetings',amount:k.amount,ref,
     summary:'Absent without excuse on '+run.map(fineWhen).join(', '),
     detail:'Auto-deducted from savings: '+k.label+' ('+run.join(', ')+')'});
    run=[];
   }
  });
 });
 return out;
}

/* Fined after a month ends if less than half its saving was paid or covered by carried-forward money. */
function lateContributionCandidates(){
  const now=new Date(fineToday()+'T12:00:00'),out=[],k=FINE_KINDS.late_contribution,
    pool=[...allA,...queue].filter(e=>e.type==='saving'&&e.status!=='rejected'&&Number(e.amount)>0&&e.date&&!(String(e.id||'').startsWith('np')&&e.status!=='approved'));
  fineMembers().forEach(m=>{
    const j=m.joinedAt&&m.joinedAt.toDate?m.joinedAt.toDate():(m.createdAt&&m.createdAt.toDate?m.createdAt.toDate():null);
    if(!j)return;
    ezMonths(pool.filter(e=>e.uid===m.id),j,now).slice(0,-1).forEach(r=>{
      if(r.covered>=r.req/2||r.key+'-01'<fineFrom)return;
      const ref=r.key.slice(2,4)+r.key.slice(5,7);
      out.push({id:k.prefix+m.id+ref,uid:m.id,kind:'late_contribution',amount:k.amount,ref,
        summary:'Less than half the monthly saving recorded for '+r.key,
        detail:'Auto-deducted from savings: '+k.label+' for '+r.key});
    });
  });
  return out;
}

/* Candidates for fines that do not exist yet. Existing fine records (pending, approved or rejected) are skipped. */
async function loadFineProposals(){
 if(!isTreasurer())return;
 fineBusy=true;fineErr='';render();
 try{
  await fineScheduleLoad();
  const cands=[...missedMeetingCandidates(),...lateContributionCandidates()].slice(0,600),
   exists=await Promise.all(cands.map(c=>db.collection('entries').doc(c.id).get().then(s=>s.exists).catch(()=>true)));
  fineProps=cands.filter((c,i)=>!exists[i]);
 }catch(e){fineErr=e.message||String(e)}
 fineBusy=false;render();
}

async function createFineEntries(){
 if(!isTreasurer()){alert('Only the Treasurer or Administrator can record fines.');return}
 if(!fineProps||!fineProps.length)return;
 const total=fineProps.reduce((s,c)=>s+c.amount,0);
 if(!confirm('Create '+fineProps.length+' pending fine(s) totalling '+NF(total)+'?\n\nYou will then approve or reject each one in the list below. Approved fines are deducted from the member\u2019s savings.'))return;
 try{
  const date=fineToday();
  for(let i=0;i<fineProps.length;i+=10){
   const b=db.batch();
   fineProps.slice(i,i+10).forEach(c=>{
    b.set(db.collection('entries').doc(c.id),{uid:c.uid,type:'fine',date,amount:c.amount,status:'pending',createdBy:U.uid,createdAt:TS(),detail:c.detail.slice(0,300),fineKind:c.kind,fineRef:c.ref});
    auditSet(b,'create','create','entries',c.id,FINE_KINDS[c.kind].label+' fine '+NF(c.amount)+' for '+((members[c.uid]||{}).name||c.uid)+' ('+c.ref+')');
   });
   await b.commit();
  }
  fineProps=null;fineErr='';
  await refresh();render();
 }catch(e){fineErr=e.code==='permission-denied'?'Not allowed: a fine may already exist for one of these members.':(e.message||String(e));render()}
}

function fineProposalsCard(){
 if(!isTreasurer())return '';
 if(!fineFromLoaded){fineFromLoaded=true;fineScheduleLoad().then(()=>render())}
 const rows=(fineProps||[]).map(c=>`<div class="row"><span><b>${esc((members[c.uid]||{}).name||c.uid)}</b><br><span class="s">${esc(FINE_KINDS[c.kind].label)} · ${esc(c.summary)}</span></span><b>${NF(c.amount)}</b></div>`).join('');
 return `<div class="card"><div class="admin-head"><div><h2>Fines due under the Rules</h2><p class="sub">${NF(FINE_KINDS.missed_meetings.amount)} for missing ${FINE_MISSED_TRIGGER} consecutive meetings. ${NF(FINE_KINDS.late_contribution.amount)} for each month with less than half the monthly saving. Approved fines are deducted from the member\u2019s savings.</p></div></div>${fineErr?`<div class="msg">${esc(fineErr)}</div>`:''}${fineProps===null?'':(rows||'<p class="s">No new fines are due.</p>')}<div class="fin-start"><label class="s">Fines counted from<input type="month" id="fineFromIn" min="2025-01" value="${fineFrom.slice(0,7)}"></label><button type="button" onclick="saveFineStart()">Save</button><p class="s">Currently counted from <b>${esc(fineFromLabel())}</b>. Choose an earlier month to charge fines for previous months; you still approve or reject each fine.</p></div><div class="fin-actions"><button ${fineBusy?'disabled':''} onclick="loadFineProposals()">${fineBusy?'Checking\u2026':'Check for fines due'}</button>${fineProps&&fineProps.length?`<button class="p" onclick="createFineEntries()">Create ${fineProps.length} pending fine(s)</button>`:''}</div></div>`;
}
