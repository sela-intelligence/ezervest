/* CFO screens: finance home, record transactions, statements, cash position, reconciliation, budget, dividends, period closing, reports. */

function cfoWorkspaceOverview(){return cfoDash();}
function financialReportingPage(){if(isCfo()&&!previousFundsLoaded&&!previousFundsLoading)setTimeout(loadPreviousFunds,0);const approved=allA.filter(e=>e.status==='approved'&&MONEY.includes(e.type)),sum=t=>approved.filter(e=>e.type===t).reduce((a,e)=>a+(Number(e.amount)||0),0),legacy=previousFundsTotals(),monthKey=ym(new Date()),monthSavings=approved.filter(e=>e.type==='saving'&&e.date&&e.date.startsWith(monthKey)).reduce((a,e)=>a+(Number(e.amount)||0),0);return `<div class="workspace-page">${workspacePageIntro('FINANCIAL INTELLIGENCE','Financial reporting','Review portal financial records together with separately held legacy balances. Legacy records are excluded from portal membership and individual member accounts.')}<div class="workspace-kpi-grid"><div class="workspace-kpi"><span>TOTAL SAVINGS · PORTAL + LEGACY</span><b>${NF(sum('saving')+legacy.savings)}</b></div><div class="workspace-kpi"><span>TOTAL SUBSCRIPTIONS · PORTAL + LEGACY</span><b>${NF(sum('subscription')+legacy.subscriptions)}</b></div><div class="workspace-kpi"><span>SHARE UNITS · PORTAL + LEGACY</span><b>${(approved.filter(e=>e.type==='share').reduce((a,e)=>a+(Number(e.shares)||0),0)+legacy.shareUnits).toLocaleString('en-US')}</b></div><div class="workspace-kpi"><span>THIS MONTH'S PORTAL SAVINGS</span><b>${NF(monthSavings)}</b></div></div><p class="s">Legacy savings convert at UGX 30,000 per whole share. Legacy balances remain separate and are not added to any member’s personal dashboard.</p><section class="workspace-section"><h3>Export financial register</h3><p>Export the existing portal financial register. Legacy holding records remain in the separate Previous Members’ Funds register.</p><button class="p" onclick="cfoExport()">Export financial register (Excel)</button></section><section class="workspace-section"><h3>Reporting integrity</h3><p>Portal approval is not proof of bank settlement. Verify bank records before reporting or distributions.</p></section></div>`;}

function cfoMoneyEntries(){return [...allA,...queue].filter(e=>MONEY.includes(e.type));}
let cfsSel=null;
function cfoMemberStatementsPage(){
 const ms=Object.values(members).filter(m=>m.status==='active').sort(byName),m0=(cfsSel&&members[cfsSel.uid])||ms[0],from=cfsSel?cfsSel.from:(new Date(new Date().getFullYear(),new Date().getMonth(),1)).toISOString().slice(0,10),to=cfsSel?cfsSel.to:today();
 return `<div class="workspace-page">${workspacePageIntro('FINANCE & TREASURY','Member statements','Generate a clear financial statement for one member and a selected period. Only approved records are included in the statement.')}
 <section class="workspace-section"><div class="g2"><label>Member<select id="cfsMember" onchange="refreshCfoStatement()">${ms.map(m=>`<option value="${m.id}"${m0&&m.id===m0.id?' selected':''}>${esc(m.name)}${m.membershipNumber?' · '+esc(m.membershipNumber):''}</option>`).join('')}</select></label><label>From<input id="cfsFrom" type="date" value="${from}" onchange="refreshCfoStatement()"></label><label>To<input id="cfsTo" type="date" value="${to}" onchange="refreshCfoStatement()"></label><button class="p" onclick="exportCfoStatement()">Export statement</button></div></section>
 <section class="workspace-section" id="cfsOut">${cfoStatementMarkup(((_o)=>_o==null?void 0:_o.id)(m0),from,to)}</section></div>`;
}
function cfoStatementMarkup(uid,from,to){const m=members[uid]||{},rows=allA.filter(e=>e.status==='approved'&&MONEY.includes(e.type)&&e.uid===uid&&(!from||e.date>=from)&&(!to||e.date<=to)).sort((a,b)=>a.date.localeCompare(b.date)||String(a.id).localeCompare(String(b.id)));let running=0;const totals={saving:0,subscription:0,share:0,fine:0,dividend:0};rows.forEach(e=>{const v=e.type==='share'?Number(e.shares)||0:Number(e.amount)||0;totals[e.type]=(totals[e.type]||0)+v; if(e.type==='saving')running+=v; if(e.type==='fine')running-=v;});return `<div class="cfo-statement-head"><div><span class="eyebrow">MEMBER FINANCIAL STATEMENT</span><h3>${esc(m.name||'Select a member')}</h3><p class="sub">${esc(m.membershipNumber||m.email||'')} · ${esc(from||'Start')} to ${esc(to||'Present')}</p></div><span class="bd approved">Approved records only</span></div><div class="workspace-kpi-grid cfo-tool-kpis"><div class="workspace-kpi"><span>SAVINGS</span><b>${NF(totals.saving)}</b></div><div class="workspace-kpi"><span>SUBSCRIPTIONS</span><b>${NF(totals.subscription)}</b></div><div class="workspace-kpi"><span>SHARES</span><b>${Number(totals.share||0).toLocaleString('en-US')}</b></div><div class="workspace-kpi"><span>FINES</span><b>${NF(totals.fine)}</b></div></div><div class="scroll"><table class="cfo-table"><thead><tr><th>Date</th><th>Category</th><th>Amount / shares</th><th>Reference</th><th>Record status</th>${isCfo()?'<th class="no-print"></th>':''}</tr></thead><tbody>${rows.map(e=>`<tr><td>${esc(e.date||'')}</td><td>${esc(LB[e.type]||e.type)}</td><td>${e.type==='share'?esc(e.shares||0)+' share(s)':NF(e.amount)}</td><td>${esc(e.detail||'—')}</td><td><span class="bd approved">Approved</span></td>${isCfo()?`<td class="no-print">${cfoCanDelete(e)?`<button class="danger" onclick="deleteMemberRecord('${e.id}')">Delete</button>`:''}</td>`:''}</tr>`).join('')||'<tr><td colspan="6" class="s">No approved financial records were found for this period.</td></tr>'}</tbody></table></div><p class="cfo-governance-note"><b>Statement control</b> — This statement reflects approved portal records. It is not a bank statement and does not by itself prove external settlement.</p></div>`;}
function refreshCfoStatement(){const uid=((_o)=>_o==null?void 0:_o.value)($('cfsMember')),from=((_o)=>_o==null?void 0:_o.value)($('cfsFrom'))||'',to=((_o)=>_o==null?void 0:_o.value)($('cfsTo'))||'';cfsSel={uid,from,to};if($('cfsOut'))$('cfsOut').innerHTML=cfoStatementMarkup(uid,from,to);}
function exportCfoStatement(){const uid=((_o)=>_o==null?void 0:_o.value)($('cfsMember')),from=((_o)=>_o==null?void 0:_o.value)($('cfsFrom'))||'',to=((_o)=>_o==null?void 0:_o.value)($('cfsTo'))||'',m=members[uid]||{},rows=allA.filter(e=>e.status==='approved'&&MONEY.includes(e.type)&&e.uid===uid&&(!from||e.date>=from)&&(!to||e.date<=to)).sort((a,b)=>a.date.localeCompare(b.date));if(!rows.length)return alert('There are no approved records for this statement period.');csv([['EZERVEST | BUILDING GENERATIONAL WEALTH'],['Member statement'],['Member',m.name||''],['Membership number',m.membershipNumber||''],['Period',from+' to '+to],[],['Date','Category','Amount / shares','Reference','Status'],...rows.map(e=>[e.date,LB[e.type]||e.type,e.type==='share'?e.shares+' shares':e.amount,e.detail||'',e.status])],`Ezervest_Member_Statement_${(m.name||'member').replace(/[^a-z0-9]+/gi,'_')}_${from}_${to}.csv`);}
function cfoCashPositionPage(){const latest={};cashPositions.forEach(x=>{const k=x.accountType+':'+x.accountName;if(!latest[k])latest[k]=x});const arr=Object.values(latest),total=arr.reduce((a,x)=>a+(Number(x.balance)||0),0);return `<div class="workspace-page">${workspacePageIntro('FINANCE & TREASURY','Cash position','Record verified balances held outside the portal and see the latest total position. This is a control record, not a live bank connection.')}
 <div class="workspace-kpi-grid"><div class="workspace-kpi"><span>ACCOUNTS RECORDED</span><b>${arr.length}</b></div><div class="workspace-kpi"><span>TOTAL VERIFIED POSITION</span><b>${NF(total)}</b></div><div class="workspace-kpi"><span>LAST UPDATED</span><b>${arr.length?esc(arr.map(x=>x.asOf||'').sort().reverse()[0]||'—'):'—'}</b></div><div class="workspace-kpi"><span>OUTSTANDING REVIEWS</span><b>${queue.length}</b></div></div>
 <section class="workspace-section"><h3>Record verified balance</h3><p>Enter the balance from the relevant bank, mobile-money or cash record. Do not enter an estimate.</p><div class="g2"><label>Account type<select id="cpType"><option>Bank</option><option>Mobile Money</option><option>Cash</option><option>Other</option></select></label><label>Account / wallet name<input id="cpName" maxlength="80" placeholder="e.g. Main Bank Account"></label><label>Balance (UGX)<input id="cpBal" inputmode="numeric" placeholder="0"></label><label>As-of date<input id="cpDate" type="date" value="${previousFundsToday()}"></label><label>Reference / evidence note<input id="cpRef" maxlength="200" placeholder="Statement date, balance confirmation, etc."></label></div><button class="p" style="margin-top:10px" onclick="saveCfoCashPosition()">Save verified balance</button><div id="cpm" class="msg"></div></section>
 <section class="workspace-section"><h3>Latest recorded positions</h3>${arr.sort((a,b)=>(b.asOf||'').localeCompare(a.asOf||'')).map(x=>`<div class="row"><div><b>${esc(x.accountName)}</b><div class="s">${esc(x.accountType)} · As of ${esc(x.asOf||'—')} · ${esc(x.reference||'No reference')}</div></div><b>${NF(x.balance)}</b></div>`).join('')||'<div class="workspace-empty">No verified cash positions have been recorded.</div>'}</section></div>`;}
async function saveCfoCashPosition(){try{const type=$('cpType').value,name=$('cpName').value.trim(),bal=Number(String($('cpBal').value).replace(/,/g,'')),asOf=$('cpDate').value,reference=$('cpRef').value.trim();if(!name||!(bal>=0)||!/^[0-9]{4}-[0-9]{2}-[0-9]{2}$/.test(asOf))throw new Error('Enter an account name, non-negative balance and valid date.');await finAdd('cashPositions',{accountType:type,accountName:name.slice(0,80),balance:bal,asOf,reference:reference.slice(0,200),createdBy:U.uid,createdAt:TS()},'create','Cash position '+name.slice(0,60)+' as of '+asOf);await refresh();render();}catch(e){note('cpm',e.message||String(e));}}
function reconDone(){const s=new Set();reconciliations.forEach(r=>(r.lines||[]).forEach(l=>{if(l.m)s.add(l.m)}));return s}
function reconPool(){const done=reconDone(),used=new Set(recon.lines.map(l=>l.m).filter(Boolean));return allA.filter(e=>MONEY.includes(e.type)&&e.status==='approved'&&!done.has(e.id)&&!used.has(e.id))}
function reconSync(){const g=id=>$(id)?$(id).value:undefined,m={rcAcct:'acct',rcType:'type',rcFrom:'from',rcTo:'to',rcClose:'closing',rcNote:'note',rcPaste:'paste'};Object.entries(m).forEach(([id,k])=>{const v=g(id);if(v!==undefined)recon[k]=v})}
function rcDate(x){x=String(x||'').trim();let m=x.match(/^(\d{4})-(\d{2})-(\d{2})$/);if(m)return x;m=x.match(/^(\d{1,2})[\/.-](\d{1,2})[\/.-](\d{4})$/);return m?m[3]+'-'+m[2].padStart(2,'0')+'-'+m[1].padStart(2,'0'):''}
function rcAmt(x){let t=String(x||'').trim();const neg=/^\(.*\)$/.test(t)||/^-/.test(t);t=t.replace(/[^\d.]/g,'');const n=Math.round(Number(t));return t&&isFinite(n)?(neg?-n:n):NaN}
function reconLoad(){try{if(!isCfo())throw new Error('Only the CFO can reconcile.');reconSync();const errs=[],out=[];
 String(recon.paste||'').split(/\r?\n/).map(x=>x.trim()).filter(Boolean).forEach((ln,i)=>{const p=(ln.includes('\t')?ln.split('\t'):ln.split(',')).map(x=>x.trim());if(p.length<2)return;const d=rcDate(p[0]),a=rcAmt(p[p.length-1]);if(!d){if(i>0||/\d/.test(p[0]))errs.push('Line '+(i+1)+': date not recognised');return}if(!(isFinite(a)&&a!==0)){errs.push('Line '+(i+1)+': amount not recognised');return}out.push({d,r:p.slice(1,-1).join(' ').slice(0,80),a,m:'',s:'unmatched',n:''})});
 if(errs.length)throw new Error(errs.slice(0,5).join(' · '));if(!out.length)throw new Error('Paste statement lines as: date, reference, amount (money out as a negative number).');if(out.length>400)throw new Error('A reconciliation can hold at most 400 statement lines. Split the statement by period.');
 out.sort((x,y)=>x.d.localeCompare(y.d));recon.lines=out;if(!recon.from)recon.from=out[0].d;if(!recon.to)recon.to=out[out.length-1].d;
 const pool=reconPool();recon.lines.forEach(l=>{const c=pool.filter(e=>signedAmt(e)===l.a&&rcDays(e.date,l.d)<=7).sort((x,y)=>(rcHit(l.r,y.detail)-rcHit(l.r,x.detail))||rcDays(x.date,l.d)-rcDays(y.date,l.d))[0];if(c){l.m=c.id;l.s='matched';pool.splice(pool.indexOf(c),1)}});
 render()}catch(e){note('rcm',e.message||String(e))}}
function reconSet(i,v){reconSync();const l=recon.lines[i];if(!l)return;if(v==='__explain'){const t=prompt('Explain this statement line (e.g. bank charge, expense paid, transfer between accounts):');if(!t||t.trim().length<3){render();return}l.m='';l.s='explained';l.n=t.trim().slice(0,120)}else if(v===''){l.m='';l.s='unmatched';l.n=''}else{l.m=v;l.s='matched';l.n=''}render()}
function reconClear(){if(recon.lines.length&&!confirm('Discard the current working reconciliation?'))return;recon={acct:'',type:'Bank',from:'',to:'',closing:'',note:'',paste:'',lines:[]};render()}
function reconRows(lines){return [['Date','Statement reference','Amount (UGX)','Result','Ledger entry / explanation'],...lines.map(l=>{const e=l.m?allA.find(x=>x.id===l.m):null;return [l.d,l.r,l.a,l.s,l.s==='matched'?(e?((members[e.uid]||{}).name||'')+' · '+(LB[e.type]||e.type)+' · '+e.date+' · '+(e.detail||''):l.m):(l.n||'')]})]}
function reconExport(id){const r=id?reconciliations.find(x=>x.id===id):null,lines=r?r.lines:recon.lines;if(!lines.length)return alert('Nothing to export.');csv([['EZERVEST | STATEMENT RECONCILIATION'],['Account',r?r.account:recon.acct],['Period',(r?r.statementFrom:recon.from)+' to '+(r?r.statementTo:recon.to)],[],...reconRows(lines)],'Ezervest_Reconciliation_'+(r?r.statementTo:(recon.to||today()))+'.csv')}
async function reconSave(){try{if(!isCfo())throw new Error('Only the CFO can save a reconciliation.');reconSync();const L=recon.lines,acct=(recon.acct||'').trim();
 if(!acct)throw new Error('Enter the account / wallet name.');if(!/^\d{4}-\d{2}-\d{2}$/.test(recon.from)||!/^\d{4}-\d{2}-\d{2}$/.test(recon.to)||recon.from>recon.to)throw new Error('Enter a valid statement period.');if(!L.length)throw new Error('Load statement lines first.');
 const sum=a=>a.reduce((v,l)=>v+l.a,0),M=L.filter(l=>l.s==='matched'),X=L.filter(l=>l.s==='explained'),U2=L.filter(l=>l.s==='unmatched');
 if(U2.length&&!confirm(U2.length+' statement line(s) are neither matched nor explained. Save the reconciliation with these differences recorded?'))return;
 const data={account:acct.slice(0,80),accountType:recon.type,statementFrom:recon.from,statementTo:recon.to,statementTotal:sum(L),matchedTotal:sum(M),explainedTotal:sum(X),unexplainedTotal:sum(U2),matchedCount:M.length,explainedCount:X.length,unexplainedCount:U2.length,lines:L.map(l=>({d:l.d,r:l.r,a:l.a,m:l.m,s:l.s,n:l.n})),note:(recon.note||'').trim().slice(0,250),status:U2.length?'differences':'balanced',createdBy:U.uid,createdAt:TS()};
 const cb=String(recon.closing||'').trim();if(cb!==''){const n=rcAmt(cb);if(!isFinite(n))throw new Error('Closing balance is not a number.');data.closingBalance=n}
 await finAdd('reconciliations',data,'reconcile',acct.slice(0,60)+' '+recon.from+' to '+recon.to+': '+M.length+' matched, '+X.length+' explained, '+U2.length+' unresolved');
 recon={acct:'',type:'Bank',from:'',to:'',closing:'',note:'',paste:'',lines:[]};await refresh();render();note('rcm','Reconciliation saved.',1)}catch(e){note('rcm',e.message||String(e))}}
function cfoReconPage(){
 const L=recon.lines,pool=reconPool(),M=L.filter(l=>l.s==='matched'),X=L.filter(l=>l.s==='explained'),U2=L.filter(l=>l.s==='unmatched'),sum=a=>a.reduce((v,l)=>v+l.a,0),
 notOn=recon.from&&recon.to?pool.filter(e=>e.date>=recon.from&&e.date<=recon.to):[],ent=e=>esc(e.date)+' · '+esc((members[e.uid]||{}).name||'Member')+' · '+esc(LB[e.type]||e.type)+(e.detail?' · '+esc(e.detail):'')+' · '+NF(Math.abs(signedAmt(e)));
 const opts=(l)=>{const cur=l.m?allA.find(x=>x.id===l.m):null,c=[...(cur?[cur]:[]),...pool.filter(e=>signedAmt(e)===l.a&&rcDays(e.date,l.d)<=45)];return `<option value="">— not matched —</option>${c.map(e=>`<option value="${esc(e.id)}" ${l.m===e.id?'selected':''}>${ent(e).replace(/&amp;/g,'&')}</option>`).join('')}<option value="__explain" ${l.s==='explained'?'selected':''}>Explain (no ledger entry)…</option>`};
 return `<div class="workspace-page">${workspacePageIntro('FINANCE & TREASURY','Statement reconciliation','Compare a bank or mobile-money statement with approved portal records and investigate differences. Reconciliation never changes a ledger entry: correct a difference by recording a new entry or a reversal on the Record transactions page.')}
 <section class="workspace-section"><h3>1 · Load statement</h3><div class="g2"><label>Account / wallet<input id="rcAcct" maxlength="80" value="${esc(recon.acct)}" placeholder="e.g. Main Bank Account"></label><label>Account type<select id="rcType">${['Bank','Mobile Money','Cash','Other'].map(t=>`<option ${recon.type===t?'selected':''}>${t}</option>`).join('')}</select></label><label>Statement from<input id="rcFrom" type="date" value="${esc(recon.from)}"></label><label>Statement to<input id="rcTo" type="date" value="${esc(recon.to)}"></label><label>Closing balance on statement (optional)<input id="rcClose" inputmode="numeric" value="${esc(recon.closing)}" placeholder="0"></label></div>
 <label>Statement lines — one per line: date, reference, amount (money out as a negative number). Paste from Excel or type with commas.<textarea id="rcPaste" rows="6" placeholder="2026-11-05, MM ref 8841 Hosea savings, 20000&#10;2026-11-12, Bank charge, -3500">${esc(recon.paste)}</textarea></label>
 <button class="p" style="margin-top:10px" onclick="reconLoad()">Load &amp; auto-match</button> <button onclick="reconClear()">Clear</button><div id="rcm" class="msg"></div><p class="s">Matching rule: same amount and direction within 7 days of the entry date. Shares are valued at UGX 30,000 each; dividends are money out. Each ledger entry can be reconciled only once.</p></section>
 ${L.length?`<section class="workspace-section"><h3>2 · Review matches</h3><div class="workspace-kpi-grid cfo-tool-kpis"><div class="workspace-kpi"><span>MATCHED</span><b>${M.length}</b></div><div class="workspace-kpi"><span>EXPLAINED</span><b>${X.length}</b></div><div class="workspace-kpi"><span>UNRESOLVED</span><b>${U2.length}</b></div><div class="workspace-kpi"><span>UNRESOLVED AMOUNT</span><b>${NF(sum(U2))}</b></div></div><div class="scroll"><table class="cfo-table"><thead><tr><th>Date</th><th>Reference</th><th>Amount</th><th>Ledger match</th></tr></thead><tbody>${L.map((l,i)=>`<tr><td>${esc(l.d)}</td><td>${esc(l.r||'—')}</td><td>${NF(l.a)}</td><td><select onchange="reconSet(${i},this.value)">${opts(l)}</select>${l.s==='explained'?`<div class="s">${esc(l.n)}</div>`:''}<span class="bd ${l.s==='unmatched'?'rejected':'approved'}">${l.s}</span></td></tr>`).join('')}</tbody></table></div></section>
 <section class="workspace-section"><h3>Approved ledger entries in this period not on the statement (${notOn.length})</h3><p class="s">These may belong to another account or may not have reached the account yet. Total: ${NF(notOn.reduce((v,e)=>v+signedAmt(e),0))}</p>${notOn.slice(0,100).map(e=>`<div class="row"><div>${ent(e)}</div></div>`).join('')||'<div class="workspace-empty">None.</div>'}</section>
 <section class="workspace-section"><h3>3 · Save</h3><label>Note (optional)<input id="rcNote" maxlength="250" value="${esc(recon.note)}" placeholder="Summary of findings"></label><button class="p" style="margin-top:10px" onclick="reconSave()">Save reconciliation</button> <button onclick="reconExport()">Export working sheet</button><p class="s">Saved reconciliations are permanent and audit-logged. To redo one, save a new reconciliation.</p></section>`:''}
 <section class="workspace-section"><h3>Saved reconciliations</h3>${reconciliations.map(r=>`<div class="row"><div><b>${esc(r.account)}</b> · ${esc(r.statementFrom)} to ${esc(r.statementTo)}<div class="s">${r.matchedCount} matched · ${r.explainedCount} explained · ${r.unexplainedCount} unresolved (${NF(r.unexplainedTotal)})${r.note?' · '+esc(r.note):''}</div></div><span><button onclick="reconExport('${r.id}')">Export</button> <span class="bd ${r.status==='balanced'?'approved':'rejected'}">${esc(r.status)}</span></span></div>`).join('')||'<div class="workspace-empty">No reconciliations have been saved.</div>'}</section></div>`}

function cfoBudgetPage(){const periods=[...new Set([ym(new Date()),...budgets.map(x=>x.period).filter(Boolean)])].sort().reverse(),p0=periods[0],items=budgets.filter(x=>x.period===p0);return `<div class="workspace-page">${workspacePageIntro('FINANCE & TREASURY','Budget & expense control','Set an approved budget, record actual expenditure and monitor variance by period and category.')}
 <section class="workspace-section"><h3>Create / update budget line</h3><div class="g2"><label>Period<input id="budPeriod" type="month" value="${p0||ym(new Date())}"></label><label>Category<input id="budCat" maxlength="80" placeholder="e.g. Operations"></label><label>Budget (UGX)<input id="budAmt" inputmode="numeric" placeholder="0"></label><label>Actual spent (UGX)<input id="budActual" inputmode="numeric" placeholder="0"></label></div><button class="p" style="margin-top:10px" onclick="saveCfoBudgetLine()">Save budget line</button><button style="margin-top:10px" onclick="exportCfoBudget()">Export budget</button><div id="budm" class="msg"></div></section>
 <section class="workspace-section"><h3>Budget performance · ${esc(p0||'')}</h3><div class="workspace-kpi-grid cfo-tool-kpis"><div class="workspace-kpi"><span>PLANNED</span><b>${NF(items.reduce((a,x)=>a+(Number(x.budget)||0),0))}</b></div><div class="workspace-kpi"><span>ACTUAL</span><b>${NF(items.reduce((a,x)=>a+(Number(x.actual)||0),0))}</b></div><div class="workspace-kpi"><span>VARIANCE</span><b>${NF(items.reduce((a,x)=>a+(Number(x.budget)||0)-(Number(x.actual)||0),0))}</b></div><div class="workspace-kpi"><span>LINES</span><b>${items.length}</b></div></div><div class="scroll"><table class="cfo-table"><thead><tr><th>Category</th><th>Budget</th><th>Actual</th><th>Variance</th><th>Status</th></tr></thead><tbody>${items.map(x=>{const v=(Number(x.budget)||0)-(Number(x.actual)||0);return `<tr><td>${esc(x.category)}</td><td>${NF(x.budget)}</td><td>${NF(x.actual)}</td><td>${NF(v)}</td><td><span class="bd ${v>=0?'approved':'rejected'}">${v>=0?'Within budget':'Over budget'}</span></td></tr>`}).join('')||'<tr><td colspan="5" class="s">No budget lines recorded for this period.</td></tr>'}</tbody></table></div></section></div>`;}
async function saveCfoBudgetLine(){try{const period=$('budPeriod').value,category=$('budCat').value.trim(),budget=Number(String($('budAmt').value).replace(/,/g,'')),actual=Number(String($('budActual').value||0).replace(/,/g,''));if(!/^\d{4}-\d{2}$/.test(period)||!category||!(budget>=0)||!(actual>=0))throw new Error('Enter a valid period, category and non-negative amounts.');await finAdd('budgets',{period,category:category.slice(0,80),budget,actual,createdBy:U.uid,createdAt:TS()},'create','Budget line '+period+' '+category.slice(0,60));await refresh();render();}catch(e){note('budm',e.message||String(e));}}
function exportCfoBudget(){const p=((_o)=>_o==null?void 0:_o.value)($('budPeriod'))||ym(new Date()),rows=budgets.filter(x=>x.period===p);if(!rows.length)return alert('No budget lines for this period.');csv([['EZERVEST | BUDGET & EXPENSE CONTROL'],['Period',p],[],['Category','Budget (UGX)','Actual (UGX)','Variance (UGX)','Status'],...rows.map(x=>{const v=(Number(x.budget)||0)-(Number(x.actual)||0);return [x.category,x.budget,x.actual,v,v>=0?'Within budget':'Over budget']}),[],['Total',rows.reduce((a,x)=>a+(Number(x.budget)||0),0),rows.reduce((a,x)=>a+(Number(x.actual)||0),0),rows.reduce((a,x)=>a+(Number(x.budget)||0)-(Number(x.actual)||0),0),'']],`Ezervest_Budget_${p}.csv`);}
function cfoDividendPage(){const approved=cfoMoneyEntries().filter(e=>e.status==='approved'),shares={};Object.values(members).filter(m=>m.status==='active').forEach(m=>shares[m.id]=approved.filter(e=>e.uid===m.id&&e.type==='share').reduce((a,e)=>a+(Number(e.shares)||0),0));const totalShares=Object.values(shares).reduce((a,v)=>a+v,0),last=dividendRuns[0];return `<div class="workspace-page">${workspacePageIntro('FINANCE & TREASURY','Dividend calculation workspace','Calculate a proposed distribution from realised earnings after legitimate deductions and the mandatory 20% reserve. The result remains subject to review, approval and applicable obligations.')}
 <section class="workspace-section"><h3>Calculation inputs</h3><div class="g2"><label>Period<input id="dvPeriod" type="month" value="${((_o)=>_o==null?void 0:_o.period)(last)||ym(new Date())}"></label><label>Realised earnings (UGX)<input id="dvEarn" inputmode="numeric" placeholder="0"></label><label>Legitimate expenses (UGX)<input id="dvExp" inputmode="numeric" placeholder="0"></label><label>Taxes / obligations (UGX)<input id="dvTax" inputmode="numeric" placeholder="0"></label><label>Other approved provisions (UGX)<input id="dvOther" inputmode="numeric" placeholder="0"></label></div><button class="p" style="margin-top:10px" onclick="calculateCfoDividend()">Calculate distribution</button><div id="dvm" class="msg"></div></section>
 <section class="workspace-section"><h3>Calculation result</h3><div id="dvResult"><div class="workspace-empty">Enter the realised earnings and deductions to calculate a proposed distribution.</div></div></section>
 <section class="workspace-section"><h3>Saved calculation runs</h3>${dividendRuns.slice(0,10).map(x=>`<div class="row"><div><b>${esc(x.period||'')}</b><div class="s">Distributable ${NF(x.distributable||0)} · ${esc(x.status||'draft')} · ${x.createdAt&&x.createdAt.toDate?x.createdAt.toDate().toLocaleString('en-GB',{timeZone:'Africa/Kampala'}):'recently'}</div></div><span>${x.status==='draft'&&isCfo()?`<button onclick="approveDividendRun('${x.id}')">Approve calculation</button> `:''}<span class="bd ${x.status==='approved'?'approved':''}">${esc(x.status||'draft')}</span></span></div>`).join('')||'<div class="workspace-empty">No dividend calculations have been saved.</div>'}</section></div>`;}
function calculateCfoDividend(){const earn=Number(String(((_o)=>_o==null?void 0:_o.value)($('dvEarn'))||0).replace(/,/g,'')),exp=Number(String(((_o)=>_o==null?void 0:_o.value)($('dvExp'))||0).replace(/,/g,'')),tax=Number(String(((_o)=>_o==null?void 0:_o.value)($('dvTax'))||0).replace(/,/g,'')),other=Number(String(((_o)=>_o==null?void 0:_o.value)($('dvOther'))||0).replace(/,/g,'')),net=Math.max(0,earn-exp-tax-other),reserve=net*0.20,dist=Math.max(0,net-reserve),approved=allA.filter(e=>e.status==='approved'&&e.type==='share'),sh={};Object.values(members).filter(m=>m.status==='active').forEach(m=>sh[m.id]=approved.filter(e=>e.uid===m.id).reduce((a,e)=>a+(Number(e.shares)||0),0));const total=Object.values(sh).reduce((a,v)=>a+v,0),alloc=Object.entries(sh).map(([uid,v])=>({uid,shares:v,amount:total&&v?dist*v/total:0})).filter(x=>x.shares>0);if(!(earn>=0&&exp>=0&&tax>=0&&other>=0))return note('dvm','Enter non-negative amounts.');$('dvResult').innerHTML=`<div class="workspace-kpi-grid cfo-tool-kpis"><div class="workspace-kpi"><span>NET EARNINGS</span><b>${NF(net)}</b></div><div class="workspace-kpi"><span>20% RESERVE</span><b>${NF(reserve)}</b></div><div class="workspace-kpi"><span>DISTRIBUTABLE</span><b>${NF(dist)}</b></div><div class="workspace-kpi"><span>ELIGIBLE SHARES</span><b>${total.toLocaleString('en-US')}</b></div></div><div class="scroll"><table class="cfo-table"><thead><tr><th>Member</th><th>Shares</th><th>Pro-rata allocation</th></tr></thead><tbody>${alloc.map(x=>`<tr><td>${esc((members[x.uid]||{}).name||'Member')}</td><td>${x.shares}</td><td>${NF(x.amount)}</td></tr>`).join('')||'<tr><td colspan="3" class="s">No eligible shareholding is recorded.</td></tr>'}</tbody></table></div><div class="fin-actions"><button class="p" onclick="saveCfoDividend(${earn},${exp},${tax},${other},${net},${reserve},${dist},${total})">Save calculation run</button><button onclick="exportCfoDividend(${earn},${exp},${tax},${other},${net},${reserve},${dist},${total})">Export calculation</button></div><p class="cfo-governance-note"><b>Control</b> — Unrealised gains are not treated as distributable earnings. The calculation does not authorise payment.</p>`;}
async function approveDividendRun(id){try{if(!isCfo())throw new Error('Only the CFO can approve a dividend calculation.');if(!confirm('Approve this dividend calculation? Approval records the calculation only; it does not authorise payment.'))return;const b=db.batch();b.update(db.collection('dividendRuns').doc(id),{status:'approved',approvedBy:U.uid,approvedAt:TS()});auditSet(b,'approve','approve_dividend_run','dividendRuns',id,'Dividend calculation run approved');await b.commit();await refresh();render()}catch(e){alert(e.message||e)}}
async function saveCfoDividend(earn,exp,tax,other,net,reserve,dist,total){try{const period=$('dvPeriod').value;if(!/^\d{4}-\d{2}$/.test(period))throw new Error('Enter a valid dividend period.');await finAdd('dividendRuns',{period,realisedEarnings:earn,expenses:exp,taxes:tax,otherProvisions:other,netEarnings:net,reserve,reserveRate:0.20,distributable:dist,eligibleShares:total,status:'draft',createdBy:U.uid,createdAt:TS()},'create','Dividend calculation run '+period);await refresh();render();}catch(e){note('dvm',e.message||String(e));}}
function exportCfoDividend(earn,exp,tax,other,net,reserve,dist,total){const p=((_o)=>_o==null?void 0:_o.value)($('dvPeriod'))||ym(new Date());csv([['EZERVEST | DIVIDEND CALCULATION'],['Period',p],['Realised earnings',earn],['Legitimate expenses',exp],['Taxes / obligations',tax],['Other approved provisions',other],['Net earnings',net],['Mandatory reserve (20%)',reserve],['Distributable balance',dist],['Eligible shares',total]],`Ezervest_Dividend_Calculation_${p}.csv`);}
function cfoClosePage(){const current=ym(new Date()),p0=((_o)=>_o==null?void 0:_o.period)(financialPeriods[0])||current;return `<div class="workspace-page">${workspacePageIntro('FINANCE & TREASURY','Financial period closing','Use a controlled checklist to review a period before marking it closed. Closing here is an administrative control; it does not silently prevent later corrections or entries.')}
 <section class="workspace-section"><h3>Close a period</h3><div class="g2"><label>Financial period<input id="clPeriod" type="month" value="${p0}"></label><label>Closing note<input id="clNote" maxlength="250" placeholder="e.g. December 2026 management close"></label></div><div class="check-list"><label><input id="cl1" type="checkbox"> All pending financial approvals reviewed</label><label><input id="cl2" type="checkbox"> Member statements/reporting reviewed</label><label><input id="cl3" type="checkbox"> Cash position updated from external records</label><label><input id="cl4" type="checkbox"> Budget / expense position reviewed</label><label><input id="cl5" type="checkbox"> Investment and dividend items reviewed where applicable</label></div><button class="p" onclick="saveCfoClose()">Mark period closed</button><div id="clm" class="msg"></div></section>
 <section class="workspace-section"><h3>Closed periods</h3>${financialPeriods.map(x=>`<div class="row"><div><b>${esc(x.period)}</b><div class="s">${esc(x.note||'No note')} · Closed ${x.closedAt&&x.closedAt.toDate?x.closedAt.toDate().toLocaleString('en-GB',{timeZone:'Africa/Kampala'}):'recently'}</div></div><span class="bd approved">Closed</span></div>`).join('')||'<div class="workspace-empty">No financial periods have been closed.</div>'}</section></div>`;}
async function saveCfoClose(){try{const period=$('clPeriod').value,noteText=$('clNote').value.trim(),checks=['cl1','cl2','cl3','cl4','cl5'].map(id=>!!((_o)=>_o==null?void 0:_o.checked)($(id)));if(!/^\d{4}-\d{2}$/.test(period)||checks.some(x=>!x))throw new Error('Complete every closing control before marking the period closed.');if(financialPeriods.some(x=>x.period===period))throw new Error('That period is already marked closed.');await finAdd('financialPeriods',{period,note:noteText.slice(0,250),controls:checks,closedBy:U.uid,closedAt:TS(),status:'closed'},'close_period','Period '+period+' closed');await refresh();render();}catch(e){note('clm',e.message||String(e));}}
async function recordCfoTransfer(){try{if(me.role!=='cfo')throw new Error('Only the CFO can record share transfers.');const seller=$('trSeller').value,buyer=$('trBuyer').value,n=parseInt($('trShares').value);if(!seller||!buyer||seller===buyer||!(n>0))throw new Error('Select different seller and buyer members and enter a valid number of shares.');const sm=members[seller],bm=members[buyer];await finAdd('transfers',{sellerUid:seller,sellerName:sm.name||'',buyerUid:buyer,buyerName:bm.name||'',shares:n,status:'completed',createdAt:TS(),reviewedBy:U.uid},'record_transfer',n+' share(s) from '+(sm.name||seller)+' to '+(bm.name||buyer));await refresh();render();note('tm','Share transfer recorded successfully.',1)}catch(e){note('tm',e.message||String(e))}}
async function cfoExport(){
 const records=[...allA,...queue]
  .filter(e=>['saving','fine','subscription'].includes(e.type))
  .sort((a,b)=>(a.date||'').localeCompare(b.date||''));
 if(!records.length){alert('There are no savings, fines or subscription entries to export yet.');return}
 if(!window.ExcelJS){alert('The Excel export library could not load. Check your internet connection and try again.');return}
 const wb=new ExcelJS.Workbook();wb.creator='Ezervest';wb.subject='Member financial contributions register';wb.title='Ezervest Financial Register';wb.created=new Date();
 const ws=wb.addWorksheet('Financial Register',{views:[{state:'frozen',ySplit:4}]});
 ws.columns=[
  {header:'Member ID',key:'memberId',width:30},
  {header:'Name',key:'name',width:28},
  {header:'Amount Saved (UGX)',key:'amount',width:23},
  {header:'Category',key:'category',width:20},
  {header:'Transaction Reference',key:'reference',width:34},
  {header:'Recorded At (EAT)',key:'recordedAt',width:25}
 ];
 ws.mergeCells('A1:F1');ws.getCell('A1').value='EZERVEST | BUILDING GENERATIONAL WEALTH';
 ws.getCell('A1').font={name:'Aptos Display',size:16,bold:true,color:{argb:'FFFFFFFF'}};
 ws.getCell('A1').fill={type:'pattern',pattern:'solid',fgColor:{argb:'FF123D82'}};
 ws.getCell('A1').alignment={vertical:'middle',horizontal:'left'};ws.getRow(1).height=30;
 ws.mergeCells('A2:F2');ws.getCell('A2').value='MEMBER CONTRIBUTIONS & FINANCIAL RECORDS';
 ws.getCell('A2').font={name:'Aptos',size:11,bold:true,color:{argb:'FF123D82'}};
 ws.getCell('A2').fill={type:'pattern',pattern:'solid',fgColor:{argb:'FFF2F5FA'}};ws.getRow(2).height=22;
 ws.mergeCells('A3:F3');ws.getCell('A3').value='Generated '+new Date().toLocaleString('en-GB',{timeZone:'Africa/Kampala'})+' EAT · Amounts in Uganda shillings (UGX)';
 ws.getCell('A3').font={name:'Aptos',size:9,italic:true,color:{argb:'FF64748B'}};ws.getRow(3).height=19;
 const header=ws.getRow(4);header.values=['Member ID','Name','Amount Saved (UGX)','Category','Transaction Reference','Recorded At (EAT)'];header.height=25;
 header.eachCell(c=>{c.font={name:'Aptos',bold:true,color:{argb:'FFFFFFFF'},size:10};c.fill={type:'pattern',pattern:'solid',fgColor:{argb:'FF123D82'}};c.alignment={vertical:'middle',horizontal:'left'};c.border={bottom:{style:'medium',color:{argb:'FFC69A43'}}}});
 records.forEach((e,i)=>{const m=members[e.uid]||{};const recorded=e.createdAt&&e.createdAt.toDate?e.createdAt.toDate().toLocaleString('en-GB',{timeZone:'Africa/Kampala',day:'2-digit',month:'2-digit',year:'numeric',hour:'2-digit',minute:'2-digit',second:'2-digit',hour12:false})+' EAT':'Not available';const row=ws.addRow([e.uid||'',m.name||'Name not found',Number(e.amount)||0,({saving:'Saving',fine:'Fine',subscription:'Subscription'})[e.type]||e.type,e.detail||e.link||'',recorded]);row.height=21;row.eachCell(c=>{c.font={name:'Aptos',size:10,color:{argb:'FF263750'}};c.alignment={vertical:'middle'};c.border={bottom:{style:'hair',color:{argb:'FFE5EAF1'}}};if(i%2===1)c.fill={type:'pattern',pattern:'solid',fgColor:{argb:'FFF5F7FB'}}});row.getCell(3).numFmt='"UGX "#,##0;[Red]("UGX "#,##0)';row.getCell(3).alignment={horizontal:'right',vertical:'middle'}});
 ws.autoFilter={from:'A4',to:'F'+(4+records.length)};
 ws.getColumn(3).alignment={horizontal:'right'};
 const buffer=await wb.xlsx.writeBuffer();const blob=new Blob([buffer],{type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'});const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download='Ezervest_Member_Financial_Register_'+today()+'.xlsx';document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);
}
/* ===== CFO dashboards: a clean home hub + six focused dashboard pages =====
   cfoDash() = home hub (greeting, 4 key figures, 6 dashboard tiles).
   Each tile opens its own page: cfoActions, cfoOps, cfoTreasury, cfoPlanning, cfoPerf, cfoActivity. */

/* CFO dashboard styles are injected here so they always load together with these pages. */
const CFO_DASH_CSS=`/* ===== CFO dashboards hub: spacious tiles, one idea per page ===== */
.cfo-dash-label{margin:22px 2px 10px}
.cfo-dash-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:16px;margin-bottom:22px}
.cfo-dash-tile{display:flex;flex-direction:column;align-items:flex-start;gap:6px;text-align:left;padding:20px;min-height:178px;background:#fff!important;color:#10213f;border:1px solid #E6EDFB!important;border-radius:16px!important;box-shadow:0 2px 10px rgba(13,57,144,.06);cursor:pointer;transition:transform .18s,box-shadow .18s,border-color .18s;font:inherit}
.cfo-dash-tile:hover,.cfo-dash-tile:focus-visible{transform:translateY(-2px);box-shadow:0 10px 26px rgba(13,57,144,.14);border-color:#0D3990!important;outline:none}
.cfo-dash-top{display:flex;align-items:center;justify-content:space-between;width:100%;margin-bottom:4px}
.cfo-dash-icon{display:inline-flex;align-items:center;justify-content:center;width:42px;height:42px;border-radius:12px;background:#EEF3FD;color:#0D3990}
.cfo-dash-flag{font-style:normal;font-size:11px;font-weight:800;padding:4px 9px;border-radius:99px;background:#FFF1D6;color:#8A5A00}
.cfo-dash-title{font-size:15px;font-weight:700;color:#10213f}
.cfo-dash-stat{font-size:24px;line-height:1.2;color:#0D3990;font-weight:800;word-break:break-word}
.cfo-dash-cap{font-size:12.5px;line-height:1.45;color:#5b6a85}
.cfo-dash-open{margin-top:auto;padding-top:8px;font-size:12.5px;font-weight:700;color:#0D3990;display:inline-flex;align-items:center;gap:6px}
.cfo-dash-open i{font-style:normal;display:inline-flex}
.cfo-subhead{margin:0 0 12px}
.cfo-back{display:inline-flex;align-items:center;gap:8px;padding:9px 14px!important;border-radius:99px!important;background:#fff!important;border:1px solid #D5E0F5!important;color:#0D3990!important;font-weight:700!important;font-size:13px!important;cursor:pointer}
.cfo-back:hover{background:#EEF3FD!important}
.cfo-hero-sub{min-height:0!important}
.cfo-link-list{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:14px;margin:0 0 20px}
.cfo-link-list .cfo-nav-card{width:100%;min-height:84px}
.cfo-nav-end em.is-alert{background:#FFF1D6;color:#8A5A00}
.official-dashboard .cfo-metrics-3{grid-template-columns:repeat(3,minmax(0,1fr))!important}
@media(max-width:980px){.cfo-dash-grid{grid-template-columns:repeat(2,minmax(0,1fr))}}
@media(max-width:620px){.cfo-dash-grid{grid-template-columns:1fr;gap:12px}.cfo-dash-tile{min-height:0;padding:16px}.cfo-link-list{grid-template-columns:1fr}.official-dashboard .cfo-metrics-3{grid-template-columns:1fr!important}}

/* ===== CFO dashboard link rows (same card look as before, now on each dashboard page) ===== */
#app .cfo-link-list{display:grid!important;grid-template-columns:repeat(2,minmax(0,1fr))!important;gap:12px!important;width:100%!important;margin:0!important;align-items:stretch!important}
#app .cfo-link-list button.cfo-nav-card{appearance:none!important;-webkit-appearance:none!important;box-sizing:border-box!important;display:grid!important;grid-template-columns:42px minmax(0,1fr) auto!important;align-items:center!important;gap:12px!important;width:100%!important;min-width:0!important;min-height:94px!important;padding:15px!important;margin:0!important;text-align:left!important;white-space:normal!important;overflow:hidden!important;background:#fff!important;border:1px solid #D9E3F1!important;border-radius:14px!important;box-shadow:0 4px 14px rgba(15,42,82,.055)!important;color:#102A55!important;cursor:pointer!important;transition:border-color .18s ease,box-shadow .18s ease,transform .18s ease!important}
#app .cfo-link-list button.cfo-nav-card:nth-child(4n+1){border:1px solid #C5D7F5!important}
#app .cfo-link-list button.cfo-nav-card:nth-child(4n+2){border:1px solid #E8D7A8!important}
#app .cfo-link-list button.cfo-nav-card:nth-child(4n+3){border:1px solid #C5E2D6!important}
#app .cfo-link-list button.cfo-nav-card:nth-child(4n){border:1px solid #D9CFF0!important}
#app .cfo-link-list button.cfo-nav-card:hover{transform:translateY(-1px)!important;box-shadow:0 8px 20px rgba(15,42,82,.09)!important;border-color:#B58A2A!important;background:#fff!important}
#app .cfo-link-list .cfo-nav-icon{display:grid!important;place-items:center!important;width:42px!important;height:42px!important;min-width:42px!important;border-radius:12px!important;background:#EEF3FC!important;color:#123B7A!important;font-size:20px!important;font-weight:700!important;line-height:1!important}
#app .cfo-link-list .cfo-nav-copy{display:block!important;min-width:0!important;overflow-wrap:anywhere!important}
#app .cfo-link-list .cfo-nav-copy b{display:block!important;color:#102A55!important;font-size:14px!important;font-weight:750!important;line-height:1.3!important;margin:0 0 5px!important;white-space:normal!important}
#app .cfo-link-list .cfo-nav-copy small{display:block!important;color:#68778D!important;font-size:11px!important;font-weight:400!important;line-height:1.45!important;margin:0!important;white-space:normal!important}
#app .cfo-link-list .cfo-nav-end{display:flex!important;align-items:center!important;justify-content:flex-end!important;min-width:0!important;max-width:100%!important}
#app .cfo-link-list .cfo-nav-end i{display:grid!important;place-items:center!important;width:28px!important;height:28px!important;border-radius:50%!important;background:#F5F7FB!important;color:#9A741E!important;font-size:17px!important;font-style:normal!important;font-weight:700!important}
#app .cfo-link-list .cfo-nav-end em{display:inline-block!important;padding:5px 8px!important;border-radius:20px!important;background:#F5F7FB!important;color:#4D607C!important;font-size:9px!important;font-style:normal!important;font-weight:750!important;line-height:1.2!important;white-space:nowrap!important}
@media(max-width:760px){
 #app .cfo-link-list{grid-template-columns:1fr!important;gap:9px!important}
 #app .cfo-link-list button.cfo-nav-card{grid-template-columns:40px minmax(0,1fr) 28px!important;min-height:82px!important;padding:12px!important;gap:10px!important;border-radius:12px!important}
 #app .cfo-link-list .cfo-nav-icon{width:40px!important;height:40px!important;min-width:40px!important}
 #app .cfo-link-list .cfo-nav-copy b{font-size:13px!important}
 #app .cfo-link-list .cfo-nav-copy small{font-size:10.5px!important;line-height:1.4!important}
}
@media(max-width:380px){#app .cfo-link-list button.cfo-nav-card{grid-template-columns:36px minmax(0,1fr) 24px!important;padding:10px!important;gap:8px!important}#app .cfo-link-list .cfo-nav-icon{width:36px!important;height:36px!important;min-width:36px!important}}
#app .cfo-metrics-new.cfo-metrics-3{grid-template-columns:repeat(3,minmax(0,1fr))!important}
@media(max-width:760px){#app .cfo-metrics-new.cfo-metrics-3{grid-template-columns:1fr!important}#app .cfo-link-list{grid-template-columns:1fr!important}}
#app .cfo-subhead{margin:0 0 12px!important}
#app .cfo-hero-sub{display:block!important}
@media(max-width:760px){#app .cfo-link-list button.cfo-nav-card{grid-template-columns:40px minmax(0,1fr) auto!important}}

/* ===== CFO dashboards: modern professional finish ===== */
#app .official-cfo{--cf-navy:#0B2A66;--cf-blue:#1456C8;--cf-ink:#0F1F3D;--cf-mute:#64748B;--cf-line:#E3E9F4;--cf-bg:#F6F8FC}
/* slim greeting banner */
#app .official-cfo .cfo-hero-slim{min-height:0!important;padding:20px 24px!important;margin:0 0 18px!important;border-radius:16px!important;background:linear-gradient(120deg,#0A2259 0%,#0F3C94 62%,#1456C8 100%)!important;box-shadow:0 10px 28px rgba(11,42,102,.20)!important}
#app .official-cfo .cfo-hero-slim:before,#app .official-cfo .cfo-hero-slim:after{opacity:.5}
#app .official-cfo .cfo-hero-slim h2{margin:0!important;font:700 clamp(22px,2.6vw,28px)/1.2 -apple-system,"Segoe UI",Inter,Arial,sans-serif!important;letter-spacing:-.01em;color:#fff!important}
/* sub-page banners */
#app .official-cfo .cfo-hero-sub{padding:20px 24px!important;margin:0 0 18px!important;border-radius:16px!important;background:linear-gradient(120deg,#0A2259 0%,#0F3C94 62%,#1456C8 100%)!important;box-shadow:0 10px 28px rgba(11,42,102,.18)!important}
#app .official-cfo .cfo-hero-sub h2{font:700 clamp(21px,2.4vw,26px)/1.25 -apple-system,"Segoe UI",Inter,Arial,sans-serif!important;letter-spacing:-.01em}
#app .official-cfo .cfo-hero-sub p{color:#CFDBF5!important;font-size:14px!important}
/* key figures */
#app .official-cfo .cfo-metric{position:relative;overflow:hidden;background:#fff!important;border:1px solid var(--cf-line)!important;border-radius:14px!important;box-shadow:0 1px 2px rgba(15,31,61,.04),0 6px 18px rgba(15,31,61,.05)!important}
#app .official-cfo .cfo-metric:before{content:"";position:absolute;left:0;top:0;bottom:0;width:4px;background:linear-gradient(180deg,#1456C8,#0B2A66)}
#app .official-cfo .cfo-metric-top span{color:var(--cf-mute)!important;letter-spacing:.09em;font-weight:700}
#app .official-cfo .cfo-metric strong{color:var(--cf-ink)!important;letter-spacing:-.02em;font-feature-settings:"tnum"}
#app .official-cfo .cfo-metric small{color:var(--cf-mute)!important}
/* dashboard tiles */
#app .official-cfo .cfo-dash-label .eyebrow{color:var(--cf-mute)!important;letter-spacing:.14em;font-size:11px!important;font-weight:700}
#app .official-cfo .cfo-dash-grid{gap:18px}
#app .official-cfo .cfo-dash-tile{--tone:#1456C8;--tone-bg:#EAF1FF;position:relative;overflow:hidden;border:1px solid var(--cf-line)!important;border-radius:18px!important;padding:22px!important;min-height:190px;background:linear-gradient(180deg,#fff 0%,#FBFCFF 100%)!important;box-shadow:0 1px 2px rgba(15,31,61,.04),0 8px 22px rgba(15,31,61,.06)!important}
#app .official-cfo .cfo-dash-tile:before{content:"";position:absolute;left:0;right:0;top:0;height:3px;background:var(--tone)}
#app .official-cfo .cfo-dash-tile:hover,#app .official-cfo .cfo-dash-tile:focus-visible{transform:translateY(-3px);border-color:var(--tone)!important;box-shadow:0 14px 34px rgba(15,31,61,.13)!important}
#app .official-cfo .cfo-dash-tile.tone-1{--tone:#D9822B;--tone-bg:#FFF2E2}
#app .official-cfo .cfo-dash-tile.tone-2{--tone:#1456C8;--tone-bg:#EAF1FF}
#app .official-cfo .cfo-dash-tile.tone-3{--tone:#0E8F7E;--tone-bg:#E3F6F2}
#app .official-cfo .cfo-dash-tile.tone-4{--tone:#6B4FD3;--tone-bg:#EFEAFD}
#app .official-cfo .cfo-dash-tile.tone-5{--tone:#2A9D4B;--tone-bg:#E5F6EA}
#app .official-cfo .cfo-dash-tile.tone-6{--tone:#475A7A;--tone-bg:#EBEFF6}
#app .official-cfo .cfo-dash-icon{width:46px;height:46px;border-radius:14px;background:var(--tone-bg)!important;color:var(--tone)!important}
#app .official-cfo .cfo-dash-title{font-size:13px;font-weight:700;letter-spacing:.02em;color:var(--cf-mute)!important;text-transform:uppercase;margin-top:6px}
#app .official-cfo .cfo-dash-stat{font-size:28px;letter-spacing:-.02em;color:var(--cf-ink)!important;font-feature-settings:"tnum"}
#app .official-cfo .cfo-dash-cap{color:var(--cf-mute)!important}
#app .official-cfo .cfo-dash-open{color:var(--tone)!important;border-top:1px solid var(--cf-line);width:100%;padding-top:12px;margin-top:auto}
#app .official-cfo .cfo-dash-flag{background:var(--tone-bg)!important;color:var(--tone)!important;border:1px solid transparent}
/* link rows on dashboard pages */
#app .official-cfo .cfo-link-list{gap:14px}
#app .official-cfo .cfo-link-list button.cfo-nav-card{border:1px solid var(--cf-line)!important;border-radius:16px!important;background:#fff!important;box-shadow:0 1px 2px rgba(15,31,61,.04),0 6px 16px rgba(15,31,61,.05)!important;min-height:92px!important}
#app .official-cfo .cfo-link-list button.cfo-nav-card:hover{border-color:#1456C8!important;box-shadow:0 12px 28px rgba(15,31,61,.12)!important}
#app .official-cfo .cfo-link-list .cfo-nav-icon{background:#EAF1FF!important;color:#1456C8!important;border-radius:13px!important}
#app .official-cfo .cfo-link-list .cfo-nav-copy b{color:var(--cf-ink)!important;font-size:15px!important;font-weight:700!important}
#app .official-cfo .cfo-link-list .cfo-nav-copy small{color:var(--cf-mute)!important;font-size:12.5px!important}
#app .official-cfo .cfo-link-list .cfo-nav-end i{background:#EAF1FF!important;color:#1456C8!important}
#app .official-cfo .cfo-link-list .cfo-nav-end em{font-size:11px!important;background:#EEF2F8!important;color:#475A7A!important}
#app .official-cfo .cfo-link-list .cfo-nav-end em.is-alert{background:#FFF2E2!important;color:#B4600D!important}
/* panels, trend, tasks, table */
#app .official-cfo .card,#app .official-cfo .cfo-panel,#app .official-cfo .cfo-priority-panel{border:1px solid var(--cf-line)!important;border-radius:18px!important;box-shadow:0 1px 2px rgba(15,31,61,.04),0 8px 22px rgba(15,31,61,.06)!important;background:#fff!important}
#app .official-cfo .cfo-panel-head h3{color:var(--cf-ink)!important;letter-spacing:-.01em}
#app .official-cfo .cfo-trend-track{height:10px;border-radius:99px;background:#EAF0FA}
#app .official-cfo .cfo-trend-track i{border-radius:99px;background:linear-gradient(90deg,#1456C8,#4C8DF6)}
#app .official-cfo .cfo-trend-row b{font-feature-settings:"tnum";color:var(--cf-ink)}
#app .official-cfo .cfo-task{border:1px solid var(--cf-line)!important;border-radius:14px!important;background:#fff!important}
#app .official-cfo .cfo-task-warn{border-left:4px solid #D9822B!important}
#app .official-cfo .cfo-task-good{border-left:4px solid #2A9D4B!important}
#app .official-cfo .cfo-task-icon{border-radius:12px!important}
#app .official-cfo .cfo-priority-count{border-radius:99px;font-weight:700}
#app .official-cfo .cfo-table{border-collapse:separate;border-spacing:0}
#app .official-cfo .cfo-table th{background:#F3F6FC!important;color:var(--cf-mute)!important;letter-spacing:.06em;font-weight:700;border-bottom:1px solid var(--cf-line)!important}
#app .official-cfo .cfo-table td{border-bottom:1px solid #EEF2F8!important}
#app .official-cfo .cfo-table tbody tr:hover td{background:#F8FAFE}
#app .official-cfo .cfo-followup-number{font-size:44px;letter-spacing:-.03em;color:var(--cf-ink)}
#app .official-cfo .cfo-back{background:#fff!important;border:1px solid var(--cf-line)!important;box-shadow:0 1px 2px rgba(15,31,61,.05)}
@media(max-width:760px){
 #app .official-cfo .cfo-hero-slim,#app .official-cfo .cfo-hero-sub{padding:17px 18px!important;border-radius:14px!important}
 #app .official-cfo .cfo-dash-grid{gap:12px}
 #app .official-cfo .cfo-dash-tile{min-height:0;padding:18px!important}
 #app .official-cfo .cfo-dash-stat{font-size:25px}
}
#app .portal-content .official-cfo button.cfo-dash-tile{padding:22px!important;min-height:190px!important;height:auto!important;display:flex!important;flex-direction:column!important;align-items:flex-start!important;justify-content:flex-start!important;gap:6px!important;border-radius:18px!important;background:linear-gradient(180deg,#fff 0%,#FBFCFF 100%)!important;color:#0F1F3D!important}
#app .portal-content .official-cfo button.cfo-dash-tile .cfo-dash-open{margin-top:auto!important;padding-top:12px!important}
#app .portal-content .official-cfo button.cfo-back{padding:9px 16px!important;min-height:0!important;border-radius:99px!important;display:inline-flex!important}
@media(max-width:760px){#app .portal-content .official-cfo button.cfo-dash-tile{padding:18px!important;min-height:0!important}}
#app .portal-content .official-cfo button.cfo-dash-tile.tone-1.tone-1,#app .portal-content .official-cfo button.cfo-dash-tile.cfo-dash-tile.cfo-dash-tile.cfo-dash-tile.cfo-dash-tile.cfo-dash-tile.cfo-dash-tile.cfo-dash-tile.cfo-dash-tile.cfo-dash-tile{padding:22px 22px 18px!important}
@media(max-width:760px){#app .portal-content .official-cfo button.cfo-dash-tile.cfo-dash-tile.cfo-dash-tile.cfo-dash-tile.cfo-dash-tile.cfo-dash-tile.cfo-dash-tile.cfo-dash-tile.cfo-dash-tile.cfo-dash-tile{padding:18px 18px 14px!important}}

/* ===== Two-per-row dashboard tiles (div based, immune to global button rules) ===== */
#app .ez-dgrid{display:grid!important;grid-template-columns:repeat(2,minmax(0,1fr))!important;gap:12px!important;margin:0 0 22px!important;width:100%}
@media(min-width:1000px){#app .ez-dgrid{grid-template-columns:repeat(3,minmax(0,1fr))!important;gap:18px!important}}
#app .ez-tile{--tone:#1456C8;--tone-bg:#EAF1FF;position:relative;box-sizing:border-box;display:flex;flex-direction:column;gap:10px;min-width:0;min-height:176px;padding:16px;background:#fff;border:1px solid #E3E9F4;border-radius:18px;box-shadow:0 1px 2px rgba(15,31,61,.04),0 8px 22px rgba(15,31,61,.06);cursor:pointer;overflow:hidden;text-align:left;color:#0F1F3D;font-family:-apple-system,"Segoe UI",Inter,Arial,sans-serif;transition:transform .18s,box-shadow .18s,border-color .18s;-webkit-tap-highlight-color:transparent}
#app .ez-tile:before{content:"";position:absolute;left:0;right:0;top:0;height:4px;background:var(--tone)}
#app .ez-tile:hover,#app .ez-tile:focus-visible{transform:translateY(-2px);border-color:var(--tone);box-shadow:0 14px 32px rgba(15,31,61,.13);outline:none}
#app .ez-tile:active{transform:scale(.99)}
#app .ez-tile.tone-1{--tone:#D9822B;--tone-bg:#FFF2E2}
#app .ez-tile.tone-2{--tone:#1456C8;--tone-bg:#EAF1FF}
#app .ez-tile.tone-3{--tone:#0E8F7E;--tone-bg:#E3F6F2}
#app .ez-tile.tone-4{--tone:#6B4FD3;--tone-bg:#EFEAFD}
#app .ez-tile.tone-5{--tone:#2A9D4B;--tone-bg:#E5F6EA}
#app .ez-tile.tone-6{--tone:#475A7A;--tone-bg:#EBEFF6}
#app .ez-tile-top{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-top:4px}
#app .ez-tile-icon{flex:none;display:grid;place-items:center;width:42px;height:42px;border-radius:13px;background:var(--tone-bg);color:var(--tone)}
#app .ez-tile-flag{font-style:normal;font-size:10.5px;font-weight:800;line-height:1;padding:5px 8px;border-radius:99px;background:var(--tone-bg);color:var(--tone);white-space:nowrap}
#app .ez-tile-body{display:flex;flex-direction:column;gap:5px;min-width:0}
#app .ez-tile-title{font-size:12px;font-weight:800;letter-spacing:.05em;text-transform:uppercase;color:#64748B;line-height:1.3}
#app .ez-tile-stat{font-size:21px;font-weight:800;letter-spacing:-.02em;line-height:1.2;color:#0F1F3D;overflow-wrap:anywhere;font-feature-settings:"tnum"}
#app .ez-tile-cap{font-size:12px;line-height:1.4;color:#64748B;font-weight:400}
#app .ez-tile-foot{margin-top:auto;display:flex;justify-content:flex-end}
#app .ez-tile-go{display:grid;place-items:center;width:30px;height:30px;border-radius:50%;background:var(--tone-bg);color:var(--tone)}
@media(min-width:700px){#app .ez-tile{padding:20px;min-height:190px}#app .ez-tile-stat{font-size:26px}#app .ez-tile-cap{font-size:13px}}

/* ===== Key-figure cards (top of Finance home) ===== */
#app .ez-kpis{display:grid!important;grid-template-columns:repeat(2,minmax(0,1fr))!important;gap:12px!important;margin:0 0 22px!important}
@media(min-width:900px){#app .ez-kpis{grid-template-columns:repeat(4,minmax(0,1fr))!important;gap:16px!important}}
#app .ez-kpi{--k:#1456C8;--kbg:#EAF1FF;box-sizing:border-box;display:flex;flex-direction:column;gap:10px;min-width:0;min-height:128px;padding:16px;background:#fff;border:1px solid #E3E9F4;border-radius:16px;box-shadow:0 1px 2px rgba(15,31,61,.04),0 6px 18px rgba(15,31,61,.05);font-family:-apple-system,"Segoe UI",Inter,Arial,sans-serif}
#app .ez-kpi.kpi-1{--k:#1456C8;--kbg:#EAF1FF}#app .ez-kpi.kpi-2{--k:#0E8F7E;--kbg:#E3F6F2}#app .ez-kpi.kpi-3{--k:#6B4FD3;--kbg:#EFEAFD}#app .ez-kpi.kpi-4{--k:#D9822B;--kbg:#FFF2E2}
#app .ez-kpi-head{display:flex;align-items:center;gap:10px;min-width:0}
#app .ez-kpi-icon{flex:none;display:grid;place-items:center;width:34px;height:34px;border-radius:11px;background:var(--kbg);color:var(--k)}
#app .ez-kpi-label{font-size:11px;font-weight:800;letter-spacing:.07em;text-transform:uppercase;color:#64748B;line-height:1.3}
#app .ez-kpi-value{display:flex;align-items:baseline;gap:6px;flex-wrap:wrap;min-width:0;font-size:24px;font-weight:800;letter-spacing:-.02em;line-height:1.15;color:#0F1F3D;font-feature-settings:"tnum"}
#app .ez-kpi-value span{overflow-wrap:anywhere}
#app .ez-kpi-cur{font-size:12px;font-weight:700;letter-spacing:.04em;color:var(--k)}
#app .ez-kpi-note{margin-top:auto;font-size:12px;line-height:1.4;color:#64748B;padding-top:8px;border-top:1px dashed #E3E9F4}
@media(min-width:700px){#app .ez-kpi{padding:20px;min-height:140px}#app .ez-kpi-value{font-size:28px}#app .ez-kpi-note{font-size:13px}}
/* read-only note: slim and quiet */
#app .official-cfo .dashboard-control-note{display:block!important;padding:9px 14px!important;margin:0 0 14px!important;border:1px solid #E3E9F4!important;border-left:3px solid #1456C8!important;border-radius:12px!important;background:#F8FAFE!important;box-shadow:none!important;font-size:12px!important;line-height:1.45!important;color:#64748B!important}
#app .official-cfo .dashboard-control-note b{display:inline!important;margin-right:6px;color:#0B2A66!important;font-size:12px!important}
#app .official-cfo .dashboard-control-note span{font-size:12px!important;color:#64748B!important}

/* ===== Consistent, uncluttered CFO sub-dashboard layout ===== */
#app .official-cfo .pf-panel,#app .official-cfo .cfa-panel{margin:0 0 16px!important;padding:18px!important;border:1px solid #E3E9F4!important;border-radius:15px!important;box-shadow:0 3px 12px rgba(15,31,61,.045)!important;background:#fff!important;min-width:0!important}
#app .official-cfo .pf-panel .cfo-panel-head,#app .official-cfo .cfa-panel .cfo-panel-head{display:flex!important;align-items:flex-start!important;justify-content:space-between!important;gap:12px!important;margin:0 0 15px!important}
#app .official-cfo .pf-panel .cfo-panel-head h3,#app .official-cfo .cfa-panel .cfo-panel-head h3{margin:0 0 5px!important;font-size:16px!important;line-height:1.35!important;color:#102A55!important}
#app .official-cfo .pf-panel .cfo-panel-head .sub,#app .official-cfo .cfa-panel .cfo-panel-head .sub{margin:0!important;max-width:660px!important;line-height:1.5!important;color:#68778D!important;font-size:12.5px!important}
#app .official-cfo .pf-form-grid{display:grid!important;grid-template-columns:repeat(2,minmax(0,1fr))!important;gap:13px 16px!important;margin:0 0 13px!important}
#app .official-cfo .pf-panel label,#app .official-cfo .cfa-panel label{display:block!important;min-width:0!important;font-size:12px!important;font-weight:650!important;color:#40516B!important}
#app .official-cfo .pf-panel input,#app .official-cfo .pf-panel textarea,#app .official-cfo .cfa-panel select{box-sizing:border-box!important;width:100%!important;max-width:100%!important;min-width:0!important;margin-top:6px!important;border:1px solid #D8E1EF!important;border-radius:10px!important;padding:11px 12px!important;background:#FBFCFE!important;color:#10213F!important;font:inherit!important;font-size:14px!important}
#app .official-cfo .pf-panel textarea{min-height:76px!important;resize:vertical!important}
#app .official-cfo .pf-panel button.p,#app .official-cfo .cfa-panel button.p{margin-top:12px!important;min-height:40px!important;border-radius:10px!important;padding:10px 15px!important;font-weight:700!important}
#app .official-cfo .pf-summary{display:grid!important;grid-template-columns:repeat(2,minmax(0,1fr))!important;gap:14px!important;margin:0 0 16px!important}
#app .official-cfo .pf-summary .cfo-metric{min-width:0!important;padding:17px 18px 16px 21px!important}
#app .official-cfo .pf-summary .cfo-metric b{display:block!important;overflow-wrap:anywhere!important;font-size:clamp(19px,2vw,25px)!important;line-height:1.25!important;margin:7px 0!important}
#app .official-cfo .pf-panel .scroll,#app .official-cfo .cfa-panel .scroll{width:100%!important;max-width:100%!important;overflow-x:auto!important;-webkit-overflow-scrolling:touch!important}
#app .official-cfo .pf-table,#app .official-cfo .cfa-table{width:100%!important;min-width:680px!important;border-collapse:collapse!important}
#app .official-cfo .pf-table th,#app .official-cfo .pf-table td,#app .official-cfo .cfa-table th,#app .official-cfo .cfa-table td{padding:11px 10px!important;vertical-align:middle!important;line-height:1.4!important}
#app .official-cfo .pf-table td small,#app .official-cfo .cfa-table td small{color:#718096!important;font-size:11px!important;line-height:1.4!important}
#app .official-cfo .pf-table .cfo-row-actions{display:flex!important;flex-wrap:wrap!important;gap:6px!important}
#app .official-cfo .pf-table .cfo-row-actions button{margin:0!important;white-space:nowrap!important}
#app .official-cfo .cfa-history #cfoAccountAudit article{padding:13px 0!important;border-bottom:1px solid #E8EDF5!important;overflow-wrap:anywhere!important}
#app .official-cfo .cfa-history #cfoAccountAudit article:last-child{border-bottom:0!important}
#app .official-cfo .cfa-history #cfoAccountAudit p{margin:5px 0 0!important;line-height:1.45!important}
@media(max-width:760px){
 #app .official-cfo .pf-panel,#app .official-cfo .cfa-panel{padding:14px!important;margin-bottom:12px!important;border-radius:13px!important}
 #app .official-cfo .pf-form-grid{grid-template-columns:1fr!important;gap:10px!important}
 #app .official-cfo .pf-summary{grid-template-columns:1fr!important;gap:10px!important}
 #app .official-cfo .pf-summary .cfo-metric{padding:14px 15px 13px 19px!important}
 #app .official-cfo .pf-panel .cfo-panel-head,#app .official-cfo .cfa-panel .cfo-panel-head{gap:8px!important;margin-bottom:12px!important}
 #app .official-cfo .pf-panel .cfo-panel-head h3,#app .official-cfo .cfa-panel .cfo-panel-head h3{font-size:15px!important}
 #app .official-cfo .pf-panel .cfo-panel-head .sub,#app .official-cfo .cfa-panel .cfo-panel-head .sub{font-size:11.5px!important}
 #app .official-cfo .pf-panel .scroll,#app .official-cfo .cfa-panel .scroll{margin:0 -2px!important;width:calc(100% + 4px)!important}
 #app .official-cfo .pf-table,#app .official-cfo .cfa-table{min-width:650px!important}
 #app .official-cfo .pf-table th,#app .official-cfo .pf-table td,#app .official-cfo .cfa-table th,#app .official-cfo .cfa-table td{padding:9px 8px!important;font-size:11px!important}
 #app .official-cfo .pf-table .cfo-row-actions{flex-direction:column!important;align-items:stretch!important}
 #app .official-cfo .pf-table .cfo-row-actions button{width:100%!important;min-height:34px!important;padding:7px 9px!important;font-size:11px!important}
 #app .official-cfo .pf-panel button.p,#app .official-cfo .cfa-panel button.p{width:100%!important}
}
@media(max-width:380px){#app .official-cfo .pf-panel,#app .official-cfo .cfa-panel{padding:12px!important}#app .official-cfo .pf-summary .cfo-metric b{font-size:19px!important}}

/* ===== Member account records: refined CFO financial workspace ===== */
#app .official-cfo.cfa-page{max-width:1180px;margin-left:auto;margin-right:auto}
#app .official-cfo .cfa-memberbar{display:grid;grid-template-columns:minmax(0,1fr) minmax(260px,.72fr);gap:16px 24px;align-items:center;padding:20px!important;margin:0 0 16px!important;background:linear-gradient(145deg,#fff 0%,#F8FAFE 100%)!important}
#app .official-cfo .cfa-memberbar-copy{min-width:0}
#app .official-cfo .cfa-overline{display:block;margin:0 0 6px;color:#71809A;font-size:10px;font-weight:800;letter-spacing:.12em}
#app .official-cfo .cfa-memberbar-copy h3{margin:0 0 5px;color:#102A55;font-size:18px;letter-spacing:-.02em}
#app .official-cfo .cfa-memberbar-copy p{margin:0;color:#68778D;font-size:12.5px;line-height:1.5}
#app .official-cfo .cfa-memberbar-control{min-width:0}
#app .official-cfo .cfa-memberbar-control label{display:block;margin:0 0 6px;color:#52627A;font-size:11px;font-weight:750}
#app .official-cfo .cfa-memberbar-control select{box-sizing:border-box;width:100%;min-width:0;padding:12px 13px;border:1px solid #D6E0EF;border-radius:11px;background:#fff;color:#102A55;font:inherit;font-size:13px;outline:none}
#app .official-cfo .cfa-memberbar-control select:focus{border-color:#1456C8;box-shadow:0 0 0 3px rgba(20,86,200,.1)}
#app .official-cfo .cfa-member-identity{grid-column:1/-1;display:flex;align-items:center;gap:12px;padding-top:14px;border-top:1px solid #E7ECF4;min-width:0}
#app .official-cfo .cfa-avatar{display:grid;place-items:center;width:42px;height:42px;flex:0 0 42px;border-radius:13px;background:#EAF0FC;color:#123B7A;font-size:17px;font-weight:800}
#app .official-cfo .cfa-member-identity>div{display:flex;flex-direction:column;gap:3px;min-width:0}
#app .official-cfo .cfa-member-identity b{color:#102A55;font-size:13px}
#app .official-cfo .cfa-member-identity span:not(.cfa-avatar){color:#60718A;font-size:11px}
#app .official-cfo .cfa-member-identity small{color:#8591A3;font-size:10.5px;overflow-wrap:anywhere}
#app .official-cfo .cfa-member-state{margin-left:auto;padding:5px 9px;border-radius:99px;background:#EFF3F9;color:#52627A;font-size:10px;font-weight:750;text-transform:capitalize}
#app .official-cfo .cfa-stat-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px;margin:0 0 16px}
#app .official-cfo .cfa-stat{display:flex;align-items:center;gap:13px;min-width:0;padding:16px 17px;background:#fff;border:1px solid #E3E9F4;border-radius:14px;box-shadow:0 3px 12px rgba(15,31,61,.04)}
#app .official-cfo .cfa-stat-icon{display:grid;place-items:center;width:40px;height:40px;flex:0 0 40px;border-radius:12px;font-size:18px;font-weight:800}
#app .official-cfo .cfa-blue{background:#EEF3FD;color:#1456C8}
#app .official-cfo .cfa-gold{background:#FBF5E7;color:#9A741E}
#app .official-cfo .cfa-green{background:#EAF5EF;color:#28734B}
#app .official-cfo .cfa-stat>div{display:flex;flex-direction:column;gap:3px;min-width:0}
#app .official-cfo .cfa-stat small{color:#71809A;font-size:9px;font-weight:800;letter-spacing:.08em}
#app .official-cfo .cfa-stat strong{color:#102A55;font-size:clamp(16px,2vw,21px);line-height:1.2;overflow-wrap:anywhere;font-variant-numeric:tabular-nums}
#app .official-cfo .cfa-stat em{color:#8490A2;font-size:10px;font-style:normal}
#app .official-cfo .cfa-records .cfo-panel-head{align-items:center}
#app .official-cfo .cfa-record-count{display:flex;flex-direction:column;align-items:center;justify-content:center;min-width:62px;padding:8px 10px;border:1px solid #E2E9F3;border-radius:11px;background:#F8FAFD}
#app .official-cfo .cfa-record-count b{color:#123B7A;font-size:18px;line-height:1.1}
#app .official-cfo .cfa-record-count span{margin-top:3px;color:#71809A;font-size:8px;font-weight:800;letter-spacing:.08em}
#app .official-cfo .cfa-quickline{display:flex;flex-wrap:wrap;gap:14px;margin:0 0 10px;color:#71809A;font-size:10.5px}
#app .official-cfo .cfa-quickline span{display:inline-flex;align-items:center;gap:5px}
#app .official-cfo .cfa-dot{width:7px;height:7px;border-radius:50%;display:inline-block}
#app .official-cfo .cfa-dot-approved{background:#26945D}
#app .official-cfo .cfa-dot-pending{background:#D39A27}
#app .official-cfo .cfa-table{min-width:690px!important}
#app .official-cfo .cfa-table th{color:#68778D;font-size:9px!important;font-weight:800!important;letter-spacing:.07em;text-transform:uppercase;background:#F7F9FC}
#app .official-cfo .cfa-date{color:#64748B;font-size:11px;font-variant-numeric:tabular-nums}
#app .official-cfo .cfa-record-type{display:block;color:#17345F;font-size:12px}
#app .official-cfo .cfa-reference{display:block;max-width:250px;margin-top:4px;overflow-wrap:anywhere;color:#8490A2;font-size:10px}
#app .official-cfo .cfa-value{color:#102A55;font-size:12px;font-weight:750;font-variant-numeric:tabular-nums;white-space:nowrap}
#app .official-cfo .cfa-status{display:inline-flex;padding:5px 8px;border-radius:99px;background:#F0F3F8;color:#617087;font-size:9px;font-weight:800;text-transform:capitalize;white-space:nowrap}
#app .official-cfo .cfa-status-approved{background:#EAF5EF;color:#247047}
#app .official-cfo .cfa-status-pending{background:#FFF5E3;color:#93640C}
#app .official-cfo .cfa-status-rejected{background:#FDEEEE;color:#A33B3B}
#app .official-cfo .cfa-edit-btn{display:inline-flex;align-items:center;gap:6px;padding:7px 10px!important;border:1px solid #D6E2F5!important;border-radius:9px!important;background:#F5F8FE!important;color:#1456C8!important;font-size:10.5px!important;font-weight:800!important;white-space:nowrap}
#app .official-cfo .cfa-edit-btn:hover{background:#EAF1FD!important;border-color:#B9CDEE!important}
#app .official-cfo .cfa-refresh-btn{padding:8px 11px!important;border:1px solid #DCE5F1!important;border-radius:9px!important;background:#F8FAFD!important;color:#385477!important;font-size:10.5px!important;font-weight:750!important;white-space:nowrap}
#app .official-cfo .cfa-empty{display:flex;flex-direction:column;align-items:center;gap:5px;padding:24px 12px;color:#7A8799;text-align:center;font-size:11px}
#app .official-cfo .cfa-empty b{color:#40516B;font-size:12px}
@media(max-width:760px){
 #app .official-cfo .cfa-memberbar{grid-template-columns:1fr;gap:12px;padding:15px!important}
 #app .official-cfo .cfa-member-identity{gap:10px}
 #app .official-cfo .cfa-stat-grid{grid-template-columns:1fr;gap:9px}
 #app .official-cfo .cfa-stat{padding:13px 14px}
 #app .official-cfo .cfa-stat-icon{width:36px;height:36px;flex-basis:36px}
 #app .official-cfo .cfa-stat strong{font-size:18px}
 #app .official-cfo .cfa-records .cfo-panel-head{align-items:flex-start}
 #app .official-cfo .cfa-records .cfo-panel-head>div:first-child{min-width:0}
 #app .official-cfo .cfa-record-count{min-width:50px;padding:7px}
 #app .official-cfo .cfa-quickline{gap:9px;font-size:9.5px}
 #app .official-cfo .cfa-table{min-width:650px!important}
 #app .official-cfo .cfa-history .cfo-panel-head{align-items:flex-start}
 #app .official-cfo .cfa-refresh-btn{padding:7px 8px!important;font-size:9.5px!important}
}
@media(max-width:380px){
 #app .official-cfo .cfa-memberbar{padding:12px!important}
 #app .official-cfo .cfa-member-identity{align-items:flex-start;flex-wrap:wrap}
 #app .official-cfo .cfa-member-state{margin-left:52px}
 #app .official-cfo .cfa-records,#app .official-cfo .cfa-history{padding:12px!important}
}
`;
function cfoEnsureStyles(){if(typeof document==="undefined"||document.getElementById("cfo-dash-css"))return;const st=document.createElement("style");st.id="cfo-dash-css";st.textContent=CFO_DASH_CSS;document.head.appendChild(st);}
function cfoData(){
 if(isCfo()&&!previousFundsLoaded&&!previousFundsLoading)setTimeout(loadPreviousFunds,0);
 const legacy=previousFundsTotals(),now=new Date(),monthKey=ym(now),active=Object.values(members).filter(m=>m.status==='active');
 const approved=allA.filter(e=>MONEY.includes(e.type)&&e.status==='approved');
 const pending=queue.filter(e=>MONEY.includes(e.type)&&e.status==='pending');
 const total=t=>approved.filter(e=>e.type===t).reduce((a,e)=>a+(Number(e.amount)||0),0)+(t==='saving'?legacy.savings:t==='subscription'?legacy.subscriptions:0);
 const portalShareUnits=approved.filter(e=>e.type==='share').reduce((a,e)=>a+(Number(e.shares)||0),0),shareUnits=portalShareUnits+legacy.shareUnits;
 const monthSavings=approved.filter(e=>e.type==='saving'&&e.date&&e.date.startsWith(monthKey)).reduce((a,e)=>a+(Number(e.amount)||0),0);
 const pendingAmount=pending.filter(e=>e.type!=='share').reduce((a,e)=>a+(Number(e.amount)||0),0);
 const nowPayCount=pending.filter(e=>String(e.id||'').startsWith('np')).length;
 const questions=auditQs.filter(q=>q.status!=='answered');
 const noSavings=active.filter(m=>!approved.some(e=>e.uid===m.id&&e.type==='saving'&&e.date&&e.date.startsWith(monthKey)));
 const transferQueue=transfers.filter(t=>['accepted','buyback_requested'].includes(t.status));
 const unresolvedRecon=reconciliations.filter(r=>r.status!=='balanced');
 const recent=[...approved,...pending].sort((a,b)=>(b.date||'').localeCompare(a.date||'')).slice(0,8);
 const months=[...Array(6)].map((_,i)=>new Date(now.getFullYear(),now.getMonth()-5+i,1));
 const trend=months.map(d=>({label:d.toLocaleDateString('en-GB',{month:'short'}),value:approved.filter(e=>e.type==='saving'&&e.date&&e.date.startsWith(ym(d))).reduce((a,e)=>a+(Number(e.amount)||0),0)+previousFundsCache.filter(x=>(x.status||'held')==='held'&&x.recordDate&&x.recordDate.startsWith(ym(d))).reduce((a,x)=>a+(Number(x.savingsAmount)||0),0)}));
 const latestCash={};cashPositions.forEach(x=>{const k=x.accountType+':'+x.accountName;if(!latestCash[k])latestCash[k]=x});
 const cashTotal=Object.values(latestCash).reduce((a,x)=>a+(Number(x.balance)||0),0);
 const openCount=pending.length+questions.length+transferQueue.length+unresolvedRecon.length;
 return {now,monthKey,active,approved,pending,total,shareUnits,legacy,monthSavings,pendingAmount,nowPayCount,questions,noSavings,transferQueue,unresolvedRecon,recent,trend,cashTotal,cashAccounts:Object.keys(latestCash).length,openCount,monthLabel:now.toLocaleDateString('en-GB',{month:'long',year:'numeric'})};
}
function cfoBack(title,sub){cfoEnsureStyles();return `<section class="cfo-hero cfo-hero-new cfo-hero-sub"><div><span class="eyebrow">EZERVEST · OFFICE OF THE CFO</span><h2>${title}</h2><p>${sub}</p></div></section>`;}
function cfoLink(id,icon,title,desc,badge,alert){return `<button class="cfo-nav-card" type="button" aria-label="Open ${title}" onclick="goTab('${id}')"><span class="cfo-nav-icon" aria-hidden="true">${icon}</span><span class="cfo-nav-copy"><b>${title}</b><small>${desc}</small></span><span class="cfo-nav-end">${badge?`<em class="${alert?'is-alert':''}">${badge}</em>`:''}</span></button>`;}
/* CFO home: same dashboard plan as Community (hero + status line, one featured tile, grouped two-column tiles). */
const CF_TI={
 actions:CM_SVG('<path d="M12 4l9 16H3z"/><path d="M12 10v4M12 17v.4"/>'),
 ops:CM_SVG('<rect x="3" y="6" width="18" height="13" rx="2.5"/><path d="M3 10.5h18M15.5 15h2.5"/>'),
 treasury:CM_SVG('<path d="M3 9.5L12 4l9 5.5M5.5 10.5v7M9.8 10.5v7M14.2 10.5v7M18.5 10.5v7M3 20h18"/>'),
 plan:CM_SVG('<path d="M7 3.5h7l4 4V20.5H7z"/><path d="M14 3.5V8h4M9.5 13h5M9.5 16.5h5"/>'),
 perf:CM_SVG('<path d="M3.5 17l6-6 4 4 7-8"/><path d="M15.5 7h5v5"/>'),
 recent:CM_SVG('<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>')
};
function cfoDash(){
 cfoEnsureStyles();const d=cfoData(),h=d.now.getHours(),greet=h<12?'morning':h<17?'afternoon':'evening',first=esc((me.name||'CFO').split(' ')[0]);
 const money=v=>NF(v).replace(/^UGX\s*/,''),n=d.openCount,plural=(k,w)=>k+' '+w+(k===1?'':'s');
 const fig=(label,value,note,cur)=>`<article class="cx-fig"><span class="cx-fig-l">${label}</span><b class="cx-fig-v">${cur?'<small>UGX</small>':''}${value}</b><span class="cx-fig-n">${note}</span></article>`;
 const parts=[d.pending.length&&plural(d.pending.length,'approval'),d.questions.length&&plural(d.questions.length,'question'),d.transferQueue.length&&plural(d.transferQueue.length,'transfer')].filter(Boolean);
 return `<div class="vc cm cx cx-home cx-cfo"><div class="cx-hero"><h2>Good ${greet}, ${first}</h2><p><span class="cx-dot${n?' n':''}" aria-hidden="true">${n||'✓'}</span>${n?plural(n,'thing')+(n===1?' needs':' need')+' your attention.':'Nothing needs your decision today.'}</p></div>
${cmTile('wide','feat',CF_TI.actions,'Action centre',n?(parts.length?parts.join(' · '):'Approvals and follow-ups'):'Approvals and follow-ups',n,"goTab('cfoActions')")}
<h3 class="cx-grp">Key figures</h3><div class="cx-figs" aria-label="Key figures">${fig('Total savings',money(d.total('saving')),money(d.legacy.savings)+' legacy · '+NF(d.monthSavings)+' portal this month',1)}${fig('Subscriptions',money(d.total('subscription')),money(d.legacy.subscriptions)+' legacy holding',1)}${fig('Share units',d.shareUnits.toLocaleString('en-US'),d.legacy.shareUnits.toLocaleString('en-US')+' legacy · UGX 30,000/share')}${fig('Active members',d.active.length.toLocaleString('en-US'),'Current membership')}</div>
<h3 class="cx-grp">Money</h3><div class="cx-grid">${cmTile('','navy',CF_TI.ops,'Transactions',d.pending.length?plural(d.pending.length,'pending record'):'Record and approve payments',d.pending.length,"goTab('cfoOps')")}${cmTile('','navy',CF_TI.treasury,'Members &amp; treasury',d.cashAccounts?NF(d.cashTotal):'Statements, cash, transfers',d.unresolvedRecon.length,"goTab('cfoTreasury')")}</div>
<h3 class="cx-grp">Reports</h3><div class="cx-grid">${cmTile('','gold',CF_TI.plan,'Planning &amp; reports','Budgets, dividends, exports',0,"goTab('cfoPlanning')")}${cmTile('','gold',CF_TI.perf,'Performance',d.noSavings.length?plural(d.noSavings.length,'member')+' due this month':NF(d.monthSavings)+' this month',d.noSavings.length,"goTab('cfoPerf')")}${cmTile('wide','gold',CF_TI.recent,'Recent activity',plural(d.recent.length,'record')+' · latest transactions',0,"goTab('cfoActivity')")}</div>
<p class="cx-note"><b>Read-only dashboard</b> — figures are generated from authorised records and cannot be edited here. Savings, subscriptions and share units include held legacy balances; Active members remains the portal-only membership count.<br><b>Financial governance</b> — A portal approval confirms the member ledger entry. Bank settlement must be independently verified; the cash position and reconciliation tools record that separate control.</p></div>`;
}
function cfoActionsPage(){
 const d=cfoData(),task=(icon,title,copy,tab,label)=>`<div class="cfo-task cfo-task-warn"><div class="cfo-task-icon">${icon}</div><div class="cfo-task-body"><b>${title}</b><p>${copy}</p></div><button class="p" onclick="goTab('${tab}')">${label}</button></div>`,a=[];
 if(d.pending.length)a.push(task('!','Financial approvals waiting',`${d.pending.length} record(s) · ${NF(d.pendingAmount)} in amount-based entries${d.nowPayCount?' · '+d.nowPayCount+' NowPay payment(s)':''}. Verify evidence before approving.`,'off','Review now'));
 if(d.questions.length)a.push(task('?','Member questions need answers',`${d.questions.length} financial question(s) are waiting for the CFO.`,'aud','Open inbox'));
 if(d.transferQueue.length)a.push(task('⇄','Share transfers need verification',`${d.transferQueue.length} transfer(s) await CFO completion or decline.`,'shr','Review transfers'));
 if(d.unresolvedRecon.length)a.push(task('!','Reconciliation differences',`${d.unresolvedRecon.length} saved reconciliation(s) contain unresolved differences.`,'cfoRecon','Investigate'));
 if(d.noSavings.length)a.push(task('↗','Monthly contribution follow-up',`${d.noSavings.length} active member(s) have no approved savings entry for ${d.monthLabel}.`,'cfoStatements','Check members'));
 if(!a.length)a.push(`<div class="cfo-task cfo-task-good"><div class="cfo-task-icon">✓</div><div class="cfo-task-body"><b>No urgent financial actions</b><p>No pending approvals, unanswered questions or outstanding transfer decisions.</p></div></div>`);
 return `<div class="official-dashboard official-cfo">${cfoBack('Action centre','Everything that may need a decision or follow-up, in one short list.')}<section class="card cfo-priority-panel"><div class="cfo-panel-head"><div><h3>Needs your attention</h3></div><span class="cfo-priority-count ${d.openCount?'is-alert':''}">${d.openCount} open</span></div>${a.join('')}</section></div>`;
}
function cfoOpsPage(){
 const d=cfoData(),n=d.pending.length;
 return `<div class="official-dashboard official-cfo">${cfoBack('Transactions & payments','Capture records, approve submissions and handle member payments.')}<section class="cfo-metrics cfo-metrics-new cfo-metrics-3"><article class="cfo-metric"><div class="cfo-metric-top"><span>PENDING APPROVALS</span></div><strong>${n}</strong><small>${NF(d.pendingAmount)} in amount-based entries</small></article><article class="cfo-metric"><div class="cfo-metric-top"><span>NOWPAY WAITING</span></div><strong>${d.nowPayCount}</strong><small>Member-declared bank payments</small></article><article class="cfo-metric"><div class="cfo-metric-top"><span>QUESTIONS OPEN</span></div><strong>${d.questions.length}</strong><small>Awaiting an answer</small></article></section><section class="cfo-link-list">${cfoLink('led','＋','Record transactions','Enter savings, subscriptions, shares, fines or dividends')}${cfoLink('off','✓','Financial approvals','Approve or reject submitted records',n?n+' waiting':'Clear',n)}${cfoLink('nowpay','₦','NowPay payment journeys','Review member-declared bank payments',d.nowPayCount?d.nowPayCount+' new':'',d.nowPayCount)}${cfoLink('aud','?','Financial questions','Answer member questions',d.questions.length?d.questions.length+' unanswered':'Inbox clear',d.questions.length)}</section></div>`;
}
function cfoTreasuryPage(){
 const d=cfoData(),t=d.transferQueue.length,r=d.unresolvedRecon.length;
 return `<div class="official-dashboard official-cfo">${cfoBack('Members & treasury','Member accounts, verified external balances and ownership transfers.')}<section class="cfo-metrics cfo-metrics-new cfo-metrics-3"><article class="cfo-metric"><div class="cfo-metric-top"><span>VERIFIED POSITION</span><i>UGX</i></div><strong>${d.cashAccounts?NF(d.cashTotal):'—'}</strong><small>${d.cashAccounts} account(s) recorded</small></article><article class="cfo-metric"><div class="cfo-metric-top"><span>RECON DIFFERENCES</span></div><strong>${r}</strong><small>Saved with unresolved items</small></article><article class="cfo-metric"><div class="cfo-metric-top"><span>TRANSFERS WAITING</span></div><strong>${t}</strong><small>Need CFO verification</small></article></section><section class="cfo-link-list">${cfoLink('cfoPreviousFunds','◷','Previous members’ funds','Register legacy savings and subscriptions for members not yet on the portal')}${cfoLink('cfoAccounts','✎','Member account records','Correct financial records with a full audit trail')}${cfoLink('cfoStatements','▤','Member statements','Review approved entries by member')}${cfoLink('cfoCash','▣','Cash position','Record verified bank, mobile-money and cash balances')}${cfoLink('cfoRecon','⇄','Statement reconciliation','Match approved records to external statements',r?r+' differences':'Review',r)}${cfoLink('shr','◇','Share transfers','Verify payment and ownership transfer',t?t+' waiting':'No pending',t)}</section><p class="cfo-footnote">Portal approvals are not proof of bank settlement. The cash position is a control record, not a live bank feed.</p></div>`;
}
function cfoPlanningPage(){
 return `<div class="official-dashboard official-cfo">${cfoBack('Planning & reporting','Prepare budgets and distributions, close periods and export reports.')}<section class="cfo-link-list">${cfoLink('cfoBudget','◫','Budget & expenses','Compare planned budgets with actual spending')}${cfoLink('cfoDividends','◇','Dividend workspace','Calculate proposed distributions and reserves')}${cfoLink('cfoClose','✓','Financial period closing','Complete the period review checklist')}${cfoLink('finReport','▥','Reports & exports','Review approved totals and export records')}</section></div>`;
}
function cfoPerfPage(){
 const d=cfoData(),max=Math.max(1,...d.trend.map(x=>x.value)),rows=d.trend.map(x=>`<div class="cfo-trend-row"><span>${x.label}</span><div class="cfo-trend-track"><i style="width:${Math.max(0,Math.min(100,x.value/max*100))}%"></i></div><b>${NF(x.value)}</b></div>`).join('');
 return `<div class="official-dashboard official-cfo">${cfoBack('Financial performance','Approved savings over time and who may need a contribution check.')}<section class="card cfo-panel"><div class="cfo-panel-head"><div><h3>Six-month savings trend</h3><p class="sub">Approved member savings recorded in the portal.</p></div><span class="cfo-tag">6 MONTHS</span></div><div class="cfo-trend">${rows}</div><p class="cfo-footnote">Portal approvals are not proof of bank settlement or available cash.</p></section><section class="card cfo-panel"><div class="cfo-panel-head"><div><h3>Contribution monitoring</h3><p class="sub">Active members with no approved savings record for ${d.monthLabel}.</p></div></div><div class="cfo-followup-number">${d.noSavings.length}</div><p class="sub">${d.noSavings.length?d.noSavings.length+' member(s) may need a contribution check.':'Every active member has an approved savings entry this month.'}</p><button onclick="goTab('cfoStatements')">Open member statements</button></section></div>`;
}
function cfoActivityPage(){
 const d=cfoData(),name=e=>(members[e.uid]||{}).name||'Member name unavailable';
 return `<div class="official-dashboard official-cfo">${cfoBack('Recent activity','The latest approved and pending member transactions.')}<section class="card cfo-panel cfo-recent-panel"><div class="cfo-panel-head"><div><h3>Latest financial records</h3></div><button onclick="goTab('led')">Open ledger</button></div><div class="scroll"><table class="cfo-table"><thead><tr><th>Member</th><th>Date</th><th>Category</th><th>Value</th><th>Status</th></tr></thead><tbody>${d.recent.map(e=>`<tr><td><b>${esc(name(e))}</b></td><td>${esc(e.date||'—')}</td><td>${esc(LB[e.type]||e.type)}</td><td>${e.type==='share'?esc(e.shares||0)+' units':NF(e.amount)}</td><td><span class="bd ${e.status==='approved'?'approved':e.status==='rejected'?'rejected':''}">${esc(e.status||'unknown')}</span></td></tr>`).join('')||'<tr><td colspan="5" class="s">No financial entries are available.</td></tr>'}</tbody></table></div></section></div>`;
}
function syncGr(){gr=gr.map((x,i)=>$('gu'+i)?{u:$('gu'+i).value,t:$('gt'+i).value,d:$('gd'+i).value,v:$('gv'+i).value,r:$('gr'+i).value}:x)}
function ledger(){const cfo=me.role==='cfo',ms=Object.values(members).filter(m=>m.status==='active').sort(byName);if(cfo&&!gr.length)gr=[blank(),blank(),blank()];
const grid=cfo?`<div class="card sheet"><div class="admin-head"><div><span class="eyebrow">TRANSACTION CAPTURE</span><h2 style="margin:4px 0">Record financial transactions</h2><p class="sub">Record a transaction and add its reference. Your entry needs independent approval.</p></div></div><textarea id="lgp" rows="3" placeholder="Jane Doe, savings, 2026-12-05, 30000, MoMo ref 123"></textarea><button onclick="importPaste()">Import pasted rows</button><div class="scroll" style="margin-top:10px"><table><tr><th>Member</th><th>Type</th><th>Date</th><th>Amount / shares</th><th>Reference</th><th></th></tr>${gr.map((x,i)=>`<tr><td><select id="gu${i}"><option value="">Member…</option>${ms.map(m=>`<option value="${m.id}" ${m.id===x.u?'selected':''}>${esc(m.name)}</option>`).join('')}</select></td><td><select id="gt${i}">${['saving','subscription','fine','share','dividend'].map(t=>`<option value="${t}" ${t===x.t?'selected':''}>${LB[t]}</option>`).join('')}</select></td><td><input id="gd${i}" type="date" value="${esc(x.d)}"></td><td><input id="gv${i}" inputmode="numeric" value="${esc(x.v)}" placeholder="UGX or shares"></td><td><input id="gr${i}" value="${esc(x.r)}" placeholder="Receipt / reference"></td><td><button onclick="delRow(${i})">✕</button></td></tr>`).join('')}</table></div><div class="g2" style="margin-top:10px"><button onclick="addRows()">+ Add 5 rows</button><button class="p" onclick="saveGr()">Save all rows</button></div><div id="lgm" class="msg"></div></div>`:'';
return grid+`<div class="card sheet"><div class="admin-head"><div><span class="eyebrow">FINANCIAL CONTROL</span><h2 style="margin:4px 0">Master financial ledger</h2><p class="sub">Searchable member-level record of approved and pending financial activity.</p></div><button class="p" onclick="cfoExport()">Export Excel-compatible register</button></div><div class="g2"><select onchange="lf.u=this.value;$('ltb').innerHTML=ledRows()"><option value="">All members</option>${ms.map(m=>`<option value="${m.id}">${esc(m.name)}</option>`).join('')}</select><select onchange="lf.t=this.value;$('ltb').innerHTML=ledRows()"><option value="">All types</option>${MONEY.map(t=>`<option value="${t}">${LB[t]}</option>`).join('')}</select></div><input type="month" onchange="lf.m=this.value;$('ltb').innerHTML=ledRows()"><div class="scroll" style="margin-top:8px"><table><tr><th>Date</th><th>Member</th><th>Type</th><th>Amount / shares</th><th>Reference</th><th>Status</th><th></th></tr><tbody id="ltb">${ledRows()}</tbody></table></div></div>`+matrix(ms)}
function ledRows(){const L=[...allA,...queue].filter(e=>MONEY.includes(e.type)&&(!lf.u||e.uid===lf.u)&&(!lf.t||e.type===lf.t)&&(!lf.m||e.date.startsWith(lf.m))).sort((a,b)=>b.date.localeCompare(a.date)).slice(0,300);
return L.map(e=>`<tr class="l"><td>${esc(e.date)}</td><td>${esc((members[e.uid]||{}).name||'')}</td><td>${LB[e.type]}</td><td>${e.type==='share'?e.shares:NF(e.amount)}</td><td>${esc(e.detail||'')}</td><td>${e.status}</td><td>${me.role==='cfo'&&e.status==='approved'&&!e.reverses?`<button onclick="revEntry('${e.id}')">Reverse</button>`:''}${cfoCanDelete(e)?`<button class="danger" onclick="deleteMemberRecord('${e.id}')">Delete</button>`:''}</td></tr>`).join('')||'<tr><td colspan="7" class="s">No entries.</td></tr>'}
function matrix(ms){const n=new Date(),cols=[5,4,3,2,1,0].map(k=>new Date(n.getFullYear(),n.getMonth()-k,1)),sum=(u,d)=>allA.filter(e=>e.uid===u&&e.type==='saving'&&e.date.startsWith(ym(d))).reduce((a,e)=>a+(e.amount||0),0);
return `<div class="card sheet"><h2>Savings by member</h2><p class="sub">Last 6 months. Green meets the member's minimum.</p><div class="scroll"><table><tr><th>Member</th>${cols.map(d=>`<th>${d.toLocaleString('en',{month:'short'})}</th>`).join('')}</tr>${ms.map(m=>`<tr class="l"><td>${esc(m.name)}</td>${cols.map(d=>{const v=sum(m.id,d),r=reqFor(m.joinedAt?m.joinedAt.toDate():null,d);return `<td style="color:${v&&r&&v>=r?'#17643a':v?'#6E4A0B':'#c0392b'};font-weight:${v?'bold':'normal'}">${v?v.toLocaleString('en-US'):'–'}</td>`}).join('')}</tr>`).join('')}<tr class="l"><td><b>Total</b></td>${cols.map(d=>`<td><b>${ms.reduce((a,m)=>a+sum(m.id,d),0).toLocaleString('en-US')}</b></td>`).join('')}</tr></table></div></div>`}
function addRows(){syncGr();for(let i=0;i<5;i++)gr.push(blank());render()}
function delRow(i){syncGr();gr.splice(i,1);render()}
function importPaste(){syncGr();const T={savings:'saving',saving:'saving',subscription:'subscription',subscriptions:'subscription',fine:'fine',fines:'fine',share:'share',shares:'share',dividend:'dividend'};
$('lgp').value.split(/\r?\n/).map(x=>x.trim()).filter(Boolean).forEach(l=>{const p=(l.includes('\t')?l.split('\t'):l.split(',')).map(x=>x.trim()),m=Object.values(members).find(q=>q.name.toLowerCase()===(p[0]||'').toLowerCase());gr.push({u:m?m.id:'',t:T[(p[1]||'').toLowerCase()]||'saving',d:p[2]||today(),v:(p[3]||'').replace(/[^\d]/g,''),r:p[4]||''})});gr=gr.filter(x=>x.u||x.v||x.r);render()}
async function saveGr(){
 syncGr();const out=[],errs=[];
 gr.forEach((x,i)=>{if(!x.u&&!x.v&&!x.r.trim())return;const v=parseInt(String(x.v).replace(/,/g,''),10);if(!members[x.u])errs.push('Row '+(i+1)+': choose a member');else if(!['saving','subscription','fine','share','dividend'].includes(x.t))errs.push('Row '+(i+1)+': choose a valid transaction type');else if(!(v>0))errs.push('Row '+(i+1)+': enter a positive amount or share quantity');else if(!/^\d{4}-\d{2}-\d{2}$/.test(x.d))errs.push('Row '+(i+1)+': check the date');else out.push({x,v,row:i+1})});
 if(errs.length)return note('lgm',errs.join(' · '));if(!out.length)return note('lgm','Nothing to save.');
 const saveBtn=document.querySelector('button[onclick="saveGr()"]');if(saveBtn){saveBtn.disabled=true;saveBtn.textContent='Saving records…'}
 try{
  const pendingNotices=[];
  for(let k=0;k<out.length;k+=150){
   const b=db.batch(),grp={};
   out.slice(k,k+150).forEach(({x,v})=>{if(!isCfo())throw new Error('Only the CFO can record financial entries.');const own=x.u===U.uid,d={uid:x.u,type:x.t,date:x.d,status:(own||x.t==='saving')?'pending':'approved',createdBy:U.uid,createdAt:TS()};if(x.t==='share')d.shares=v;else d.amount=v;if(x.r.trim())d.detail=x.r.trim().slice(0,300);const eref=db.collection('entries').doc();b.set(eref,d);auditSet(b,'create','create','entries',eref.id,(LB[x.t]||x.t)+' '+(x.t==='share'?v+' share(s)':NF(v))+' for '+((members[x.u]||{}).name||x.u)+' dated '+x.d);if(!own)(grp[x.u]=grp[x.u]||[]).push(LB[x.t]+' '+(x.t==='share'?v+' share(s)':NF(v)))});
   Object.entries(grp).forEach(([u,l])=>pendingNotices.push({uid:u,title:'New record'+(l.length>1?'s':'')+' on your account',body:('Recorded by the CFO: '+l.join('; ')).slice(0,390),read:false,createdAt:TS()}));
   await b.commit();
  }
  // Notifications are secondary. A notification failure must never roll back or disguise saved ledger entries.
  for(const n of pendingNotices){try{await db.collection('notices').add(n)}catch(noticeError){console.warn('Financial entry saved; member notice could not be sent:',noticeError)}}
  const count=out.length;gr=[blank(),blank(),blank()];await refresh();render();note('lgm',count+' financial record(s) saved successfully.',1);
 }catch(e){console.error('CFO financial entry save failed:',e);const msg=e.code==='permission-denied'?'Firestore denied the ledger write. Confirm this account has role "cfo", status "active", and that the latest entries rules have been published to the Ezervest Firebase project.':(e.message||String(e));note('lgm','Could not save records: '+msg)}finally{if(saveBtn){saveBtn.disabled=false;saveBtn.textContent='Save all rows'}}
}
/* ===== CFO: delete a member's savings, share or subscription record =====
   Hard delete of the entry (and any reversal rows that point at it) with an append-only audit record
   (financialAudit/delete_<id>) in the same batch. The member is notified. The live entries listener in
   core.js (watchEntryUpdates) then drops the record from every open member and officer page. */


/* CFO: legacy funds register for former members who have not activated their portal account. */
let previousFundsCache=[],previousFundsLoaded=false,previousFundsLoading=false,previousFundsAuditCache=[];
const PREVIOUS_SAVING_SHARE_PRICE=30000;
function previousMemberIdentityKey(x){return String(x.membershipNumber||x.memberName||x.id).trim().toLowerCase();}
function previousMemberShareUnits(x){const key=previousMemberIdentityKey(x),balance=previousFundsCache.filter(v=>(v.status||'held')==='held'&&previousMemberIdentityKey(v)===key).reduce((n,v)=>n+(Number(v.savingsAmount)||0),0);return Math.floor((balance+1e-8)/PREVIOUS_SAVING_SHARE_PRICE);}
function previousFundsTotals(){const held=previousFundsCache.filter(x=>(x.status||'held')==='held'),savings=held.reduce((n,x)=>n+(Number(x.savingsAmount)||0),0),subscriptions=held.reduce((n,x)=>n+(Number(x.subscriptionAmount)||0),0),groups={};held.forEach(x=>{const key=previousMemberIdentityKey(x);groups[key]=(groups[key]||0)+(Number(x.savingsAmount)||0);});const shareUnits=Object.values(groups).reduce((n,balance)=>n+Math.floor((balance+1e-8)/PREVIOUS_SAVING_SHARE_PRICE),0);return {savings,subscriptions,shareUnits,records:held.length};}
function previousFundsToday(){return ymd(new Date());}
function previousFundsPage(){
 if(!isCfo())return '<section class="card"><p>Only the CFO can access previous members’ funds.</p></section>';
 if(!previousFundsLoaded&&!previousFundsLoading)setTimeout(loadPreviousFunds,0);
 const active=previousFundsCache.filter(x=>(x.status||'held')==='held');
 const totals=previousFundsTotals(),savings=totals.savings,subs=totals.subscriptions;
 const fmt=n=>NF(n);
 return `<div class="official-dashboard official-cfo">${cfoBack('Previous members’ funds','A controlled holding register for savings and subscriptions belonging to previous members who have not yet activated their Digital Twin accounts.')}
 <section class="cfo-metrics cfo-metrics-new cfo-metrics-3 pf-summary"><article class="cfo-metric"><span>HOLDING · SAVINGS</span><b>${fmt(savings)}</b><small>${active.filter(x=>Number(x.savingsAmount)>0).length} member records</small></article><article class="cfo-metric"><span>HOLDING · SUBSCRIPTIONS</span><b>${fmt(subs)}</b><small>${active.filter(x=>Number(x.subscriptionAmount)>0).length} member records</small></article><article class="cfo-metric"><span>ESTIMATED SHARE UNITS</span><b>${totals.shareUnits.toLocaleString('en-US')}</b><small>UGX 30,000 per whole share</small></article></section>
 <section class="card cfo-panel pf-panel"><div class="cfo-panel-head"><div><h3>Register a previous member</h3><p class="sub">Enter the former member’s funds separately. These are not included in active member portal balances until transferred.</p></div></div>
 <div class="g2 pf-form-grid"><label>Previous member’s full name<input id="pfName" maxlength="120" placeholder="Full name"></label><label>Membership number (optional)<input id="pfNumber" maxlength="40" placeholder="Former membership number"></label><label>Savings balance (UGX)<input id="pfSavings" type="number" min="0" step="1" value="0"></label><label>Subscriptions balance (UGX)<input id="pfSubs" type="number" min="0" step="1" value="0"></label><label>Record date<input id="pfDate" type="date" value="${previousFundsToday()}"></label><label>Contact / reference (optional)<input id="pfContact" maxlength="120" placeholder="Phone or reference"></label></div><label>Notes (optional)<textarea id="pfNotes" maxlength="500" rows="2" placeholder="Source of record or supporting reference"></textarea><button class="p" type="button" onclick="savePreviousFund()">Save previous member record</button></section>
 <section class="card cfo-panel pf-panel"><div class="cfo-panel-head"><div><h3>Unclaimed funds</h3><p class="sub">Only records still held appear here. Transferred or settled records remain in the history.</p></div><button type="button" onclick="loadPreviousFunds()">Refresh</button></div>
 <div class="scroll"><table class="cfo-table pf-table"><thead><tr><th>Previous member</th><th>Savings</th><th>Subscriptions</th><th>Estimated shares</th><th>Record date</th><th>Actions</th></tr></thead><tbody>${active.map(x=>`<tr><td><b>${esc(x.memberName||'Unnamed')}</b><small style="display:block">${esc(x.membershipNumber||'')}${x.contact?' · '+esc(x.contact):''}</small></td><td>${fmt(x.savingsAmount||0)}</td><td>${fmt(x.subscriptionAmount||0)}</td><td>${previousMemberShareUnits(x).toLocaleString('en-US')}</td><td>${esc(x.recordDate||'—')}</td><td><div class="cfo-row-actions"><button class="p" type="button" onclick="editPreviousFund('${esc(x.id)}')">Edit</button><button class="p" type="button" onclick="transferPreviousFund('${esc(x.id)}')">Move to member</button><button class="p" type="button" onclick="settlePreviousFund('${esc(x.id)}')">Resolve / shares sold</button></div></td></tr>`).join('')||'<tr><td colspan="6">No previous-member funds are currently held.</td></tr>'}</tbody></table></div></section>
 <section class="card cfo-panel pf-panel pf-secondary"><div class="cfo-panel-head"><div><h3>Resolved / transferred history</h3><p class="sub">These records are retained for accountability and are no longer counted in the holding totals.</p></div></div><div class="scroll"><table class="cfo-table pf-table"><thead><tr><th>Member</th><th>Original savings</th><th>Original subscriptions</th><th>Outcome</th><th>Date</th></tr></thead><tbody>${previousFundsCache.filter(x=>x.status&&x.status!=='held').map(x=>`<tr><td>${esc(x.memberName||'Unnamed')}</td><td>${fmt(x.savingsAmount||0)}</td><td>${fmt(x.subscriptionAmount||0)}</td><td>${esc(x.status==='transferred'?'Moved to member account':x.status==='settled'?'Resolved / shares sold':x.status)}</td><td>${esc(x.resolvedAt&&x.resolvedAt.toDate?x.resolvedAt.toDate().toLocaleDateString():x.recordDate||'—')}</td></tr>`).join('')||'<tr><td colspan="5">No resolved records yet.</td></tr>'}</tbody></table></div></section><section class="card cfo-panel pf-panel pf-secondary"><div class="cfo-panel-head"><div><h3>Register activity</h3><p class="sub">Append-only history of registrations, edits, transfers and resolutions.</p></div></div><div class="scroll"><table class="cfo-table pf-table"><thead><tr><th>Action</th><th>Details</th><th>Recorded</th></tr></thead><tbody>${previousFundsAuditCache.map(a=>`<tr><td>${esc(a.action||'')}</td><td>${esc(a.summary||'')}${a.device?`<small style="display:block">Device: ${esc(a.device)}</small>`:''}</td><td>${esc(a.createdAt&&a.createdAt.toDate?a.createdAt.toDate().toLocaleString():'—')}</td></tr>`).join('')||'<tr><td colspan="3">No activity recorded yet.</td></tr>'}</tbody></table></div></section></div>`;
}
async function loadPreviousFunds(){
 if(!isCfo()||previousFundsLoading)return;previousFundsLoading=true;
 try{const snap=await db.collection('previousMemberFunds').get();previousFundsCache=snap.docs.map(d=>({id:d.id,...d.data()}));const audit=await db.collection('previousMemberFundsAudit').get();previousFundsAuditCache=audit.docs.map(d=>({id:d.id,...d.data()})).sort((a,b)=>{const av=a.createdAt&&a.createdAt.toMillis?a.createdAt.toMillis():0,bv=b.createdAt&&b.createdAt.toMillis?b.createdAt.toMillis():0;return bv-av});previousFundsLoaded=true;if(['cfoPreviousFunds','dash','cfoPerf','finReport','cfoPlanning'].includes(tab))render();}
 catch(e){console.warn('Previous-member funds could not be loaded',e);alert('Could not load the previous members’ funds register. Check the deployed Firestore rules.');}
 finally{previousFundsLoading=false;}
}
async function previousFundsAudit(batch,action,id,summary,extra={}){
 const ref=db.collection('previousMemberFundsAudit').doc();batch.set(ref,{action,recordId:id,actorUid:U.uid,actorRole:'cfo',summary:String(summary||'').slice(0,300),createdAt:TS(),...extra});
}
async function savePreviousFund(){
 if(!isCfo())return alert('Only the CFO can record previous-member funds.');
 const name=($('pfName')?.value||'').trim(),savings=Number($('pfSavings')?.value||0),subs=Number($('pfSubs')?.value||0),date=$('pfDate')?.value||previousFundsToday();
 if(name.length<2)return alert('Enter the previous member’s full name.');
 if(!Number.isFinite(savings)||savings<0||!Number.isFinite(subs)||subs<0||savings+subs<=0)return alert('Enter a valid savings or subscriptions amount greater than zero.');
 const ref=db.collection('previousMemberFunds').doc(),batch=db.batch(),data={memberName:name,membershipNumber:($('pfNumber')?.value||'').trim().slice(0,40),savingsAmount:savings,subscriptionAmount:subs,recordDate:date,contact:($('pfContact')?.value||'').trim().slice(0,120),notes:($('pfNotes')?.value||'').trim().slice(0,500),status:'held',createdBy:U.uid,createdAt:TS(),updatedBy:U.uid,updatedAt:TS()};
 batch.set(ref,data);await previousFundsAudit(batch,'create',ref.id,'Registered previous member funds for '+name+'.');
 try{await batch.commit();await loadPreviousFunds();render();}catch(e){console.error(e);alert('Could not save this record: '+(e.message||e));}
}
async function editPreviousFund(id){
 if(!isCfo())return;const x=previousFundsCache.find(v=>v.id===id&&v.status==='held');if(!x)return alert('This holding record is no longer active. Refresh the dashboard.');
 const name=prompt('Previous member full name:',x.memberName||'');if(name===null)return;
 const savings=prompt('Savings balance (UGX):',String(x.savingsAmount||0));if(savings===null)return;
 const subs=prompt('Subscriptions balance (UGX):',String(x.subscriptionAmount||0));if(subs===null)return;
 const reason=prompt('Reason for editing this holding record:');if(reason===null)return;
 const sv=Number(savings),su=Number(subs);if(name.trim().length<2||!Number.isFinite(sv)||sv<0||!Number.isFinite(su)||su<0||sv+su<=0||reason.trim().length<5)return alert('Check the name, amounts and provide a reason of at least 5 characters.');
 const ref=db.collection('previousMemberFunds').doc(id),batch=db.batch(),before={memberName:x.memberName,savingsAmount:x.savingsAmount,subscriptionAmount:x.subscriptionAmount},after={memberName:name.trim(),savingsAmount:sv,subscriptionAmount:su};
 batch.update(ref,{...after,updatedBy:U.uid,updatedAt:TS(),lastEditReason:reason.trim().slice(0,300)});
 await previousFundsAudit(batch,'edit',id,'Edited previous member funds for '+name.trim()+'. Reason: '+reason.trim(),{before,after,device:((navigator.platform||'Unknown platform')+' · '+(navigator.userAgent||'Unknown browser')).slice(0,500)});
 try{await batch.commit();await loadPreviousFunds();render();}catch(e){console.error(e);alert('Could not edit this record: '+(e.message||e));}
}
async function transferPreviousFund(id){
 if(!isCfo())return;const x=previousFundsCache.find(v=>v.id===id&&v.status==='held');if(!x)return alert('This holding record is no longer active.');
 const active=Object.values(members).filter(m=>m.status==='active').sort(byName);if(!active.length)return alert('There are no activated member accounts to receive these funds.');
 const choices=active.map((m,i)=>`${i+1}. ${m.name}${m.membershipNumber?' · '+m.membershipNumber:''}`).join('\n');const pick=prompt('Select the activated member account by number.\n'+choices);if(pick===null)return;const m=active[Number(pick)-1];if(!m)return alert('Select a valid member number.');
 const confirmText=`Move the held funds for ${x.memberName} to ${m.name}?\nSavings: ${NF(x.savingsAmount||0)}\nSubscriptions: ${NF(x.subscriptionAmount||0)}\nThis creates approved entries in the selected member portal.`;if(!confirm(confirmText))return;
 const batch=db.batch(),created=[];[['saving',Number(x.savingsAmount)||0],['subscription',Number(x.subscriptionAmount)||0]].forEach(([type,amount])=>{if(amount<=0)return;const ref=db.collection('entries').doc();created.push({id:ref.id,type,amount});batch.set(ref,{uid:m.id,type,date:x.recordDate||previousFundsToday(),status:'approved',createdBy:U.uid,createdAt:TS(),amount,detail:('Transferred from previous-member holding register · '+x.memberName).slice(0,300)});const ar=db.collection('financialAudit').doc('create_'+ref.id);batch.set(ar,{action:'create',collection:'entries',recordId:ref.id,actorUid:U.uid,actorRole:'cfo',summary:'Transferred previous-member '+type+' funds for '+x.memberName+' into '+m.name+' account.',createdAt:TS()});});
 if(!created.length)return alert('There are no funds to transfer.');
 batch.update(db.collection('previousMemberFunds').doc(id),{status:'transferred',transferredToUid:m.id,transferredToName:m.name,transferredAt:TS(),updatedBy:U.uid,updatedAt:TS(),createdEntryIds:created.map(v=>v.id)});
 await previousFundsAudit(batch,'transfer',id,'Transferred previous-member funds for '+x.memberName+' into '+m.name+'.',{memberUid:m.id,entryIds:created.map(v=>v.id)});
 batch.set(db.collection('notices').doc(),{uid:m.id,title:'Previous financial records added',body:'The CFO transferred your previous savings and subscriptions records into your Digital Twin account. Please review your financial portal.',read:false,createdAt:TS()});
 try{await batch.commit();await refresh();await loadPreviousFunds();render();}catch(e){console.error(e);alert('Transfer failed. No holding record was closed. '+(e.message||e));}
}
async function settlePreviousFund(id){
 if(!isCfo())return;const x=previousFundsCache.find(v=>v.id===id&&v.status==='held');if(!x)return alert('This holding record is no longer active.');
 const reason=prompt('Explain why this previous-member holding is being resolved (for example, shares sold and proceeds settled):');if(reason===null)return;if(reason.trim().length<5)return alert('Please provide a reason of at least 5 characters.');
 if(!confirm('Mark '+x.memberName+' as resolved? The record will disappear from the active holding dashboard but remain in the history.'))return;
 const batch=db.batch();batch.update(db.collection('previousMemberFunds').doc(id),{status:'settled',resolutionReason:reason.trim().slice(0,300),resolvedAt:TS(),updatedBy:U.uid,updatedAt:TS()});await previousFundsAudit(batch,'settle',id,'Resolved previous-member holding for '+x.memberName+'. Reason: '+reason.trim());
 try{await batch.commit();await loadPreviousFunds();render();}catch(e){console.error(e);alert('Could not resolve this record: '+(e.message||e));}
}

/* CFO member-account correction: each change is paired with an immutable audit document. */
let cfoAccountAuditRows=[],cfoAccountRowsCache=[],cfoAccountRowsUid='';
function cfoAccountsPage(){
 if(!isCfo())return '<section class="card"><p>Only the CFO can access member account corrections.</p></section>';
 const ms=Object.values(members).sort(byName);
 const selected=(window.cfoAccountSelectedUid&&members[window.cfoAccountSelectedUid])||ms[0];
 if(selected)window.cfoAccountSelectedUid=selected.id;
 const uid=selected&&selected.id;
 const rows=uid?(cfoAccountRowsUid===uid?cfoAccountRowsCache:[...allA,...queue].filter(e=>e.uid===uid&&MONEY.includes(e.type))).sort((a,b)=>(b.date||'').localeCompare(a.date||'')):[];
 const option=ms.map(m=>`<option value="${esc(m.id)}"${uid===m.id?' selected':''}>${esc(m.name||'Member')}${m.membershipNumber?' · '+esc(m.membershipNumber):''}</option>`).join('');
 const sum=(type)=>rows.filter(e=>e.type===type&&e.status==='approved').reduce((a,e)=>a+(Number(type==='share'?e.shares:e.amount)||0),0);
 const pending=rows.filter(e=>e.status==='pending').length;
 const status=e=>String(e.status||'unknown').toLowerCase().replace(/[^a-z0-9_-]/g,'');
 if(uid){setTimeout(cfoLoadAccountAudit,0);if(cfoAccountRowsUid!==uid)setTimeout(cfoLoadAccountRows,0);}
 return `<div class="official-dashboard official-cfo cfa-page">${cfoBack('Member account records','A controlled view of each member’s financial history. Review records, make authorised corrections and retain a complete audit trail.')}
 <section class="cfa-memberbar cfa-panel">
  <div class="cfa-memberbar-copy"><span class="cfa-overline">ACCOUNT LOOKUP</span><h3>Select a member</h3><p>Choose a member to inspect their recorded financial activity.</p></div>
  <div class="cfa-memberbar-control"><label for="cfoAccountMember">Member account</label><select id="cfoAccountMember" onchange="cfoSelectAccount(this.value)">${option||'<option value="">No members available</option>'}</select></div>
  ${selected?`<div class="cfa-member-identity"><span class="cfa-avatar" aria-hidden="true">${esc((selected.name||'M').trim().charAt(0).toUpperCase())}</span><div><b>${esc(selected.name||'Member')}</b><span>${esc(selected.membershipNumber||'Membership number not recorded')}</span><small>${esc(selected.email||'Email not recorded')}</small></div><span class="cfa-member-state">${esc(selected.status||'Account')}</span></div>`:'<p class="cfa-empty">No member accounts are available.</p>'}
 </section>
 ${uid?`<section class="cfa-stat-grid" aria-label="Member financial summary">
  <article class="cfa-stat"><span class="cfa-stat-icon cfa-blue">S</span><div><small>APPROVED SAVINGS</small><strong>${NF(sum('saving'))}</strong><em>UGX</em></div></article>
  <article class="cfa-stat"><span class="cfa-stat-icon cfa-gold">₊</span><div><small>APPROVED SUBSCRIPTIONS</small><strong>${NF(sum('subscription'))}</strong><em>UGX</em></div></article>
  <article class="cfa-stat"><span class="cfa-stat-icon cfa-green">◇</span><div><small>SHARE UNITS</small><strong>${Number(sum('share')).toLocaleString('en-US')}</strong><em>Approved units</em></div></article>
 </section>`:''}
 <section class="card cfo-panel cfa-panel cfa-records">
  <div class="cfo-panel-head"><div><span class="cfa-overline">FINANCIAL REGISTER</span><h3>Account activity</h3><p class="sub">Approved and pending savings, subscriptions, dividends, fines and share records. Select Edit to correct an eligible entry.</p></div><div class="cfa-record-count"><b>${rows.length}</b><span>RECORDS</span></div></div>
  <div class="cfa-quickline"><span><i class="cfa-dot cfa-dot-approved"></i> ${rows.filter(e=>e.status==='approved').length} approved</span><span><i class="cfa-dot cfa-dot-pending"></i> ${pending} pending</span><span>${rows.filter(e=>e.status==='rejected').length} rejected</span></div>
  <div class="scroll"><table class="cfo-table cfa-table"><thead><tr><th>Date</th><th>Transaction</th><th>Amount / units</th><th>Status</th><th>Action</th></tr></thead><tbody>${rows.map(e=>`<tr><td><span class="cfa-date">${esc(e.date||'—')}</span></td><td><b class="cfa-record-type">${esc(LB[e.type]||e.type)}</b>${e.detail?`<small class="cfa-reference">${esc(e.detail)}</small>`:''}</td><td class="cfa-value">${e.type==='share'?esc(e.shares||0)+' units':NF(e.amount)}</td><td><span class="cfa-status cfa-status-${status(e)}">${esc(e.status||'Unknown')}</span></td><td><button class="cfa-edit-btn" type="button" onclick="cfoEditMemberRecord('${esc(e.id)}')"><span aria-hidden="true">✎</span> Edit</button></td></tr>`).join('')||'<tr><td colspan="5"><div class="cfa-empty"><b>No financial records yet</b><span>When this member has recorded financial activity, it will appear here.</span></div></td></tr>'}</tbody></table></div>
 </section>
 <section class="card cfo-panel cfa-panel cfa-history"><div class="cfo-panel-head"><div><span class="cfa-overline">ACCOUNTABILITY</span><h3>Correction history</h3><p class="sub">A permanent record of previous edits, including the before-and-after values, responsible CFO and device details.</p></div><button class="cfa-refresh-btn" type="button" onclick="cfoLoadAccountAudit()">↻ Refresh</button></div><div id="cfoAccountAudit"><p class="sub">Loading correction history…</p></div></section></div>`;
}

function cfoSelectAccount(uid){window.cfoAccountSelectedUid=uid;cfoAccountRowsUid='';cfoAccountRowsCache=[];render();cfoLoadAccountRows();cfoLoadAccountAudit();}
async function cfoLoadAccountRows(){
 const uid=window.cfoAccountSelectedUid;if(!uid||!isCfo())return;
 try{
  const snap=await db.collection('entries').where('uid','==',uid).get();
  if(window.cfoAccountSelectedUid!==uid)return;
  cfoAccountRowsCache=snap.docs.map(d=>({id:d.id,...d.data()})).filter(e=>MONEY.includes(e.type));
  cfoAccountRowsUid=uid;render();
 }catch(e){console.warn('Could not load full member financial register',e);}
}
async function cfoDeviceDetails(){
 const ua=navigator.userAgent||'',p=navigator.platform||'';
 let label=/Android/i.test(ua)?'Android phone/tablet':/iPhone/i.test(ua)?'iPhone':/iPad/i.test(ua)?'iPad':/Windows/i.test(ua)?'Windows device':/Mac/i.test(ua)?'Mac':/Linux/i.test(ua)?'Linux device':'Unknown device';
 let browser=/Edg\//.test(ua)?'Microsoft Edge':/Chrome\//.test(ua)?'Chrome':/Firefox\//.test(ua)?'Firefox':/Safari\//.test(ua)?'Safari':'Other browser',model='';
 try{if(navigator.userAgentData){const hi=await navigator.userAgentData.getHighEntropyValues(['model','platform','fullVersionList']);model=hi.model||'';if(hi.platform)label=hi.platform+(model?' · '+model:'');if(hi.fullVersionList&&hi.fullVersionList.length)browser=hi.fullVersionList.find(x=>!/Not.A.Brand/i.test(x.brand))?.brand||browser;}}catch(_){}
 return {deviceLabel:label,deviceModel:model,browser,platform:p,userAgent:ua.slice(0,500),isMobile:/Android|iPhone|iPad|Mobile/i.test(ua)};
}
async function cfoLoadAccountAudit(){
 const host=$('cfoAccountAudit'),uid=window.cfoAccountSelectedUid;
 if(!host||!uid||!isCfo())return;
 host.innerHTML='<p class="sub">Loading correction history…</p>';
 try{
  const snap=await db.collection('financialAudit').where('memberUid','==',uid).get();
  const rows=snap.docs.map(d=>({id:d.id,...d.data()})).filter(x=>x.action==='edit').sort((a,b)=>{const av=a.createdAt&&a.createdAt.toMillis?a.createdAt.toMillis():0,bv=b.createdAt&&b.createdAt.toMillis?b.createdAt.toMillis():0;return bv-av});
  host.innerHTML=rows.length?rows.map(x=>`<article style="padding:12px 0;border-bottom:1px solid #e5eaf2"><b>${esc(x.summary||'Financial record edited')}</b><p class="sub">By ${esc((members[x.actorUid]||{}).name||x.actorUid||'CFO')} · ${x.createdAt&&x.createdAt.toDate?x.createdAt.toDate().toLocaleString():'Time unavailable'}</p><p class="sub">Before: ${esc(x.beforeValue||'—')} → After: ${esc(x.afterValue||'—')}</p><p class="sub">Device: ${esc(x.deviceLabel||'Unknown')}${x.deviceModel?' · '+esc(x.deviceModel):''} · ${esc(x.browser||'Browser unknown')} · ${esc(x.platform||'Platform unknown')}</p><p class="sub">Browser device details: ${esc(x.userAgent||'Not supplied by browser')}</p></article>`).join(''):'<p class="sub">No corrections have been recorded for this member.</p>';
 }catch(e){console.warn('Could not load member correction history',e);host.innerHTML='<p class="sub">Correction history could not be loaded. Check the published Firestore rules and try again.</p>';}
}
async function cfoEditMemberRecord(id){
 if(!isCfo())return alert('Only the CFO can edit member financial records.');
 const e=[...cfoAccountRowsCache,...allA,...queue].find(x=>x.id===id);
 if(!e||!MONEY.includes(e.type))return alert('This financial record is no longer available. Refresh and try again.');
 if(e.reverses||Number(e.amount)<0||Number(e.shares)<0)return alert('Reversal entries cannot be edited. Use the existing reversal process to correct a reversed transaction.');
 if(e.type==='share'&&String(e.detail||'').startsWith(AUTO_SAVING_SHARE_PREFIX))return alert('Automatically converted savings shares cannot be edited directly. Correct the underlying savings record instead.');
 const member=members[e.uid]||{},share=e.type==='share',field=share?'shares':'amount',old=Number(e[field]);
 const answer=prompt((share?'Enter the corrected number of share units.':'Enter the corrected amount in UGX.')+'\n\nMember: '+(member.name||'Member')+'\nRecord: '+(LB[e.type]||e.type)+' · '+(e.date||'')+'\nCurrent value: '+old,String(old));
 if(answer===null)return;
 const value=Number(String(answer).replace(/,/g,'').trim());
 if(!Number.isFinite(value)||value<0||!String(answer).trim())return alert('Enter a valid non-negative number.');
 if(value===old)return alert('No change was made.');
 const reason=prompt('Why is this record being corrected? This explanation will be permanently recorded.');
 if(reason===null)return;
 if(reason.trim().length<5)return alert('Please provide a reason of at least 5 characters.');
 const entryRef=db.collection('entries').doc(id),auditRef=db.collection('financialAudit').doc('edit_'+id+'_'+db.collection('financialAudit').doc().id);
 const device=await cfoDeviceDetails(),beforeValue=share?old+' share unit(s)':NF(old),afterValue=share?value+' share unit(s)':NF(value);
 const patch={[field]:value,lastEditedBy:U.uid,lastEditedAt:TS(),lastEditedDevice:device.deviceLabel+' · '+device.browser+' · '+device.platform,lastEditAuditId:auditRef.id};
 const batch=db.batch();
 let conversionUpdate=null;
 if(e.type==='saving'&&e.status==='approved'){
  const balanceRef=db.collection('shareConversionBalances').doc(e.uid),balanceSnap=await balanceRef.get();
  if(balanceSnap.exists){
   const accountRows=cfoAccountRowsCache.filter(x=>x.uid===e.uid&&x.status==='approved');
   const saved=accountRows.filter(x=>x.type==='saving').reduce((sum,x)=>sum+(x.id===id?value:(Number(x.amount)||0)),0);
   const converted=Math.max(0,Math.round(accountRows.filter(x=>x.type==='share'&&String(x.detail||'').startsWith(AUTO_SAVING_SHARE_PREFIX)).reduce((sum,x)=>sum+(Number(x.shares)||0),0)));
   conversionUpdate={ref:balanceRef,data:{balance:saved-converted*SAVING_SHARE_PRICE,totalShares:converted,updatedBy:U.uid,updatedAt:TS()}};
  }
 }
 batch.update(entryRef,patch);
 if(conversionUpdate)batch.update(conversionUpdate.ref,conversionUpdate.data);
 batch.set(auditRef,{action:'edit',collection:'entries',recordId:id,memberUid:e.uid,actorUid:U.uid,actorRole:'cfo',summary:'Corrected '+(LB[e.type]||e.type)+' for '+(member.name||'member')+'. Reason: '+reason.trim().slice(0,180),beforeValue,afterValue,deviceLabel:device.deviceLabel,deviceModel:device.deviceModel||'',browser:device.browser,platform:device.platform,userAgent:device.userAgent,isMobile:device.isMobile,createdAt:TS()});
 batch.set(db.collection('notices').doc(),{uid:e.uid,title:'Financial record updated',body:('The CFO corrected your '+(LB[e.type]||e.type)+' record dated '+(e.date||'')+'. Your portal totals and statements have been updated. Contact the CFO if you have a question.').slice(0,390),read:false,createdAt:TS()});
 try{await batch.commit();await refresh();cfoAccountRowsUid='';await cfoLoadAccountRows();render();setTimeout(cfoLoadAccountAudit,150);}
 catch(err){console.error('CFO account correction failed',err);alert(err.code==='permission-denied'?'Firestore refused this correction. Publish the updated Firestore rules before trying again.':'Could not save correction: '+(err.message||err));}
}

const CFO_DELETABLE=['saving','share','subscription'];
function cfoCanDelete(e){return !!e&&isCfo()&&CFO_DELETABLE.includes(e.type)}
async function deleteMemberRecord(id){
 try{
  if(!isCfo())return alert('Only the CFO can delete member financial records.');
  const e=[...cfoAccountRowsCache,...allA,...queue].find(x=>x.id===id);
  if(!cfoCanDelete(e))return alert('This record can no longer be found or is not a savings, share or subscription record. The page will refresh.');
  const m=members[e.uid]||{},mname=m.name||'this member',val=e.type==='share'?(Number(e.shares)||0)+' share(s)':NF(e.amount),
   label=(LB[e.type]||e.type)+' '+val+' dated '+e.date,
   pair=[...allA,...queue].filter(x=>x.reverses===id&&CFO_DELETABLE.includes(x.type)),
   all=[e,...pair],gone=new Set(all.map(x=>x.id)),
   auto=e.type==='saving'&&e.status==='approved';
  let msg='Permanently delete this record for '+mname+'?\n\n'+label+(e.detail?'\nReference: '+e.detail:'')+'\nStatus: '+e.status;
  if(pair.length)msg+='\n\n'+pair.length+' linked reversal record(s) will also be deleted.';
  if(e.reverses)msg+='\n\nThis is a reversal row. Deleting it restores the effect of the original record.';
  if(auto)msg+='\n\nShares already issued from this saving by automatic conversion are NOT removed. Delete them separately if needed. The member\'s share-conversion balance will be recalculated.';
  msg+='\n\nThis cannot be undone. It is recorded in the financial audit trail and the member is notified.';
  if(!confirm(msg))return;
  const reason=prompt('Reason for deleting (at least 5 characters). It is kept in the audit trail and sent to the member:');
  if(reason===null)return;
  const r=reason.trim();if(r.length<5)return alert('Please give a reason of at least 5 characters.');
  const b=db.batch();
  all.forEach(x=>{
   const xv=x.type==='share'?(Number(x.shares)||0)+' share(s)':NF(x.amount);
   b.delete(db.collection('entries').doc(x.id));
   auditSet(b,'delete','delete','entries',x.id,'Deleted '+(LB[x.type]||x.type)+' '+xv+' dated '+x.date+' ('+x.status+') for '+mname+'. Reason: '+r);
  });
  // Keep the savings-to-share conversion balance consistent with the remaining approved records.
  const affectsBalance=all.some(x=>x.status==='approved'&&(x.type==='saving'||(x.type==='share'&&String(x.detail||'').startsWith(AUTO_SAVING_SHARE_PREFIX))));
  if(affectsBalance){
   const bref=db.collection('shareConversionBalances').doc(e.uid),bs=await bref.get();
   if(bs.exists){
    const rest=allA.filter(x=>x.uid===e.uid&&!gone.has(x.id)),
     saved=rest.filter(x=>x.type==='saving').reduce((a,x)=>a+(Number(x.amount)||0),0),
     conv=Math.max(0,Math.round(rest.filter(x=>x.type==='share'&&String(x.detail||'').startsWith(AUTO_SAVING_SHARE_PREFIX)).reduce((a,x)=>a+(Number(x.shares)||0),0)));
    b.update(bref,{balance:saved-conv*SAVING_SHARE_PRICE,totalShares:conv,updatedBy:U.uid,updatedAt:TS()});
   }
  }
  b.set(db.collection('notices').doc(),{uid:e.uid,title:'Financial record deleted',body:('Your '+label+' was deleted by the CFO. Reason: '+r+'. Your totals and statements have been updated.').slice(0,390),read:false,createdAt:TS()});
  await b.commit();
  await refresh();render();
 }catch(err){console.error('CFO record delete failed:',err);alert(err.code==='permission-denied'?'Not allowed: Firestore refused the delete. Confirm the latest firestore.rules (CFO delete + audit) are published.':'Could not delete: '+(err.message||err))}
}
async function revEntry(id){if(!isCfo())return alert('Only the CFO can reverse a financial record.');const e=allA.find(x=>x.id===id);if(!e)return;if(allA.some(x=>x.reverses===id))return alert('This entry was already reversed.');const r=prompt('Reason for reversal:');if(r===null)return;
try{const d={uid:e.uid,type:e.type,date:e.date,status:e.uid===U.uid?'pending':'approved',createdBy:U.uid,createdAt:TS(),reverses:id,detail:('Reversal: '+r).slice(0,300)};if(e.type==='share')d.shares=-e.shares;else d.amount=-e.amount;const rref=db.collection('entries').doc(),b=db.batch();b.set(rref,d);auditSet(b,'create','reverse','entries',rref.id,'Reversal of '+id+': '+r.slice(0,150));await b.commit();await refresh();render()}catch(x){alert(x.message)}}
