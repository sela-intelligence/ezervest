/* Ezervest Global: money received, investment profits and expenditures. */
let coIn=null,coLed=null,coErr='',coOn=false,coD={kind:'expense',source:'ezervest',date:'',amount:'',detail:''};
function coListen(){
  if(coOn)return;coOn=true;
  const got=set=>s=>{set(s.docs.map(d=>d.data()));render()},bad=e=>{coErr=e.message;render()};
  db.collection('entries').where('type','in',['subscription','fine']).where('status','==','approved').onSnapshot(got(r=>coIn=r),bad);
  db.collection('companyLedger').onSnapshot(got(r=>coLed=r),bad);
}
async function coSave(){
  const amount=Number(coD.amount),detail=coD.detail.trim();
  if(!coD.date||!detail||!Number.isSafeInteger(amount)||!amount){alert('Enter the date, description and amount.');return}
  if(!confirm('Record '+coD.kind+' of UGX '+NF(amount)+'?'))return;
  try{
    await db.collection('companyLedger').add({kind:coD.kind,source:coD.kind==='profit'?'ezervest':coD.source,date:coD.date,detail,amount,createdBy:U.uid,createdAt:TS()});
    coD.amount='';coD.detail='';render();
  }catch(e){alert(e.message)}
}
function companyFundsCard(page){
  if(!isCompany(me)&&!(['cfo','auditor','admin'].includes(me.role)&&['dash','workspace'].includes(page)))return '';
  coListen();
  if(coErr)return `<div class="card"><p>Could not load Ezervest funds: ${esc(coErr)}</p></div>`;
  if(!coIn||!coLed)return '<div class="card"><p>Loading…</p></div>';
  const sum=(a,f)=>a.filter(f).reduce((s,e)=>s+(Number(e.amount)||0),0),
    sub=sum(coIn,e=>e.type==='subscription'),fine=sum(coIn,e=>e.type==='fine'),profit=sum(coLed,e=>e.kind==='profit'),
    own=sum(coLed,e=>e.kind==='expense'&&e.source==='ezervest'),ext=sum(coLed,e=>e.kind==='expense'&&e.source==='external'),
    line=(l,v)=>`<div class="row"><span>${l}</span><b>${NF(v)}</b></div>`,
    label=e=>e.type?(e.type==='fine'?'Fine':'Subscription'):e.kind==='profit'?'Profit':e.source==='external'?'Expense, met externally':'Expense',
    rows=[...coIn,...coLed].sort((a,b)=>String(b.date).localeCompare(String(a.date)))
      .map(e=>line(`${esc(e.date)} · ${label(e)}${e.detail&&e.kind?' · '+esc(e.detail):''}`,Number(e.amount)||0)).join(''),
    opt=(k,v,l)=>`<option value="${v}" ${coD[k]===v?'selected':''}>${l}</option>`,
    form=me.role==='cfo'||me.role==='admin'?`<h3>Record</h3>
      <label>Type<select onchange="coD.kind=this.value">${opt('kind','expense','Expenditure')}${opt('kind','profit','Investment profit')}</select></label>
      <label>Paid from (expenditure)<select onchange="coD.source=this.value">${opt('source','ezervest','Ezervest funds')}${opt('source','external','External source')}</select></label>
      <label>Date<input type="date" value="${esc(coD.date)}" onchange="coD.date=this.value"></label>
      <label>Amount (UGX)<input type="number" value="${esc(coD.amount)}" oninput="coD.amount=this.value"></label>
      <label>Description (name any external source)<input maxlength="300" value="${esc(coD.detail)}" oninput="coD.detail=this.value"></label>
      <button type="button" onclick="coSave()">Save record</button>`:'';
  return `<div class="card"><h2>Ezervest Global funds (UGX)</h2>${line('Subscriptions',sub)}${line('Fines',fine)}${line('Investment profits',profit)}${line('Spent from Ezervest funds',-own)}
    ${line('<b>Balance held</b>',sub+fine+profit-own)}${line('Met by external sources (not deducted)',ext)}${form}<h3>Records</h3>${rows||'<p>No records yet.</p>'}</div>`;
}
