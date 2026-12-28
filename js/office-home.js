/* Office desks use the same home as the CFO, Secretary and Auditor (hbHub in js/hub.js). */
(function(){
let sub=null;
window.ofOpen=(k,v)=>{sub=v?{k,v}:null;render();scrollTo(0,0)};
const leave=goTab;goTab=function(){sub=null;return leave.apply(this,arguments)};
const run=(k,v)=>`js:ofOpen('${k}','${v}')`;
const wrap=html=>`<div class="official-dashboard official-secretary">${html}</div>`;
const page=(k,title,text,body)=>wrap(`<div class="hb-page"><button type="button" class="hb-back" onclick="ofOpen('${k}')">‹ Dashboard</button>${hbBack(OF_LIST[k][0].toUpperCase(),title,text)}${body}</div>`);
const headOfCalls=()=>(ofListen('cchead',db.collection('callCentre'))[0]||{}).headUid===U.uid;
const upcoming=()=>events.filter(e=>e.start&&e.start.toDate&&e.start.toDate()>new Date()).length;

window.officeDeskPage=officeDeskPage=(function(base){return function(key){
 if(key==='manage'||!OF_LIST[key]||!ofHeld().includes(key))return base(key);
 hbStyles();
 const unread=ofUnreadDesk[key]||0;
 const msg=[`js:ofMessages('${key}')`,'✉','Member messages',unread+' unread','Questions sent to your office',unread?unread+' unread':''];
 const shared=[['resView','§','Resolutions & actions',resolutions.length+' recorded','Decisions and follow-up',''],
  ['minutes','PDF','Minutes',minutes.length+' uploaded','Official records archive',''],
  ['cal','▦','Calendar',upcoming()+' upcoming','Meetings and events',''],
  ['dcs','▣','Governance documents','Approved','Rules and manuals','']];
 let kpis,own,sheet=sub&&sub.k===key?sub.v:'';
 if(key==='chair'||key==='vice'){
  const done=ofListen('approvals',db.collection('officeApprovals'));
  const wait=(kind,list)=>list.filter(x=>!done.some(a=>a.id===kind+'_'+x.id)).length;
  const r=wait('resolution',resolutions),m=wait('minutes',minutes);
  if(sheet==='approvals')return page(key,'Approvals','Resolutions and minutes waiting for your approval.',ofApprovalsCard(key));
  kpis=[['§','Resolutions to approve',r,'Waiting'],['PDF','Minutes to approve',m,'Waiting'],['▦','Coming meetings',upcoming(),'On the calendar'],['✉','Unread messages',unread,'Your office']];
  own=[[run(key,'approvals'),'✓','Approvals',(r+m)+' waiting','Resolutions and minutes',r+m?(r+m)+' to approve':'']];
 }else if(OF_INVEST.includes(key)){
  const list=ofListen('proposals',db.collection('businessProposals')),advice=ofListen('advice',db.collection('officeAdvice'));
  const mine=advice.filter(a=>a.office===key),due=list.filter(p=>p.uid!==U.uid&&!mine.some(a=>a.proposalId===p.id)).length;
  if(sheet==='proposals')return page(key,'Proposals','Review each proposal and record your recommendation.',ofProposalsCard(key));
  kpis=[['◇','Proposals',list.length,'Submitted'],['◷','Awaiting advice',due,'From this desk'],['✓','Advice given',mine.length,'Recorded'],['✉','Unread messages',unread,'Your office']];
  own=[[run(key,'proposals'),'◇','Proposals to recommend',due+' waiting','Member business proposals',due?due+' to review':'']];
  if(key==='ventures')own.unshift(['js:fgOpen()','▤','Case studies & challenges','Publish','Share studies and collect member ideas','']);
 }else if(key==='hr'){
  const pend=ofListen('pending',db.collection('members').where('status','==','pending')),head=headOfCalls();
  const apps=head?ofListen('applications',db.collection('officeApplications')).filter(a=>a.status==='applied'&&a.uid!==U.uid).length:0;
  if(sheet==='waiting')return page(key,'Waiting list','People waiting to join Ezervest.',ofRelationshipCard()+ofMyRequests('activate'));
  kpis=[['♙','Waiting to join',pend.length,'Pending members'],['☎','Callers',ofHolders('calls').length,'In The Call Room'],['▦','Coming meetings',upcoming(),'On the calendar'],['✉','Unread messages',unread,'Your office']];
  own=[[run(key,'waiting'),'♙','Waiting list',pend.length+' waiting','Recommend new members',pend.length?pend.length+' waiting':''],
   ['js:ccOpen()','✓','Call centre','Call sheets','Assign and review calls','']];
  if(head)own.push(['js:apOpen()','✎','Role interviews',apps+' to interview','Office applicants',apps?apps+' to interview':'']);
 }else{
  const open=ofListen('mysheets',db.collection('callSheets').where('callerUid','==',U.uid)).filter(s=>s.status==='open');
  const left=open.reduce((a,s)=>a+s.rows.length-Object.keys(s.responses||{}).length,0);
  const late=open.filter(s=>s.dueAt&&s.dueAt.toMillis()<Date.now()).length;
  kpis=[['☎','Open sheets',open.length,'Assigned to you'],['◷','Calls remaining',left,'Not yet recorded'],['!','Past deadline',late,'Submit or ask for time'],['✉','Unread messages',unread,'Your office']];
  own=[['js:ccOpen()','✓','My call sheets',open.length+' open','Call and record responses',left?left+' calls left':'']];
 }
 own.push(msg);
 return wrap(hbHub({eyebrow:(OF_INVEST.includes(key)?'INVESTAROOM · ':'')+OF_LIST[key][0].toUpperCase(),kpis,tiles:own.concat(shared),
  groups:[['Your office',own.map(t=>t[0])],['Records and meetings',shared.map(t=>t[0])]]}));
}})(officeDeskPage);

const draw=render;render=function(){const r=draw.apply(this,arguments);
 if(tab.startsWith('of_')&&tab!=='of_manage'){const c=document.querySelector('.portal-content');if(c)c.classList.add('office')}
 return r};
})();
