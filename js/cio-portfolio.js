/* CIO: the table behind the public Investment Portfolio page (portfolio/public). */
let pfDraft=null,pfBusy=false,pfMsg='';
function cioPortfolioPage(){
  if(!pfDraft){pfLoad();return '<div class="workspace-page"><p class="s">Loading the portfolio…</p></div>'}
  const row=(list,i,fields)=>`<div class="card">${fields.map(([k,l,t])=>`<label>${l}<input ${t||''} value="${pfEsc(pfDraft[list][i][k])}" oninput="pfSet('${list}',${i},'${k}',this.value)"></label>`).join('')}<button type="button" onclick="pfRemove('${list}',${i})">Remove</button></div>`;
  return `<div class="workspace-page">${workspacePageIntro('INVESTMENT OFFICE','Investment portfolio','What you publish here appears on the public Investment Portfolio page. Only percentages are shown, never amounts.')}
<section class="workspace-section"><h3>Current investments</h3><div id="pf-preview" class="pf-preview">${pfPreview()}</div>
${pfDraft.holdings.map((_,i)=>row('holdings',i,[['name','Investment','maxlength="80"'],['pct','Percentage of collective funds','type="number" min="0" max="100" step="0.01" inputmode="decimal"']])).join('')}
<button type="button" onclick="pfAdd('holdings')">Add investment</button></section>
<button type="button" onclick="pfPublish()" ${pfBusy?'disabled':''}>Publish portfolio</button><p id="pf-msg" role="status">${pfEsc(pfMsg)}</p></div>`;
}
const pfTotal=()=>Math.round(pfDraft.holdings.reduce((a,h)=>a+(Number(h.pct)||0),0)*100)/100;
function pfPreview(){return (pfDraft.holdings.length?`<style>.pf-preview svg{width:180px;border-radius:50%}.pf-preview .pf-sw{display:inline-block;width:12px;height:12px;margin-right:8px}.pf-preview b{margin-left:8px}</style>${pfPie(pfDraft.holdings)}`:'')+`<p class="s">Invested: ${pfTotal()}% of 100%</p>`}
async function pfLoad(){
  if(pfBusy)return;pfBusy=true;
  try{const s=await db.doc('portfolio/public').get(),d=s.exists?s.data():{};
    pfDraft={holdings:(d.holdings||[]).map(x=>({...x}))};pfMsg='';
  }catch(e){pfDraft={holdings:[],failed:true};pfMsg='Could not load the published portfolio. Reload before making changes.'}
  pfBusy=false;render();
}
function pfSet(list,i,k,v){pfDraft[list][i][k]=v;const p=document.getElementById('pf-preview');if(list==='holdings'&&p)p.innerHTML=pfPreview()}
function pfAdd(list){pfDraft[list].push({name:'',pct:''});render()}
function pfRemove(list,i){pfDraft[list].splice(i,1);render()}
async function pfPublish(){
  if(pfBusy)return;
  const clean=(s,n)=>String(s||'').trim().slice(0,n);
  const holdings=pfDraft.holdings.map(h=>({name:clean(h.name,80),pct:Math.round((Number(h.pct)||0)*100)/100}));
  pfMsg=pfDraft.failed?'Reload the page first, so the published portfolio is not overwritten.'
    :holdings.some(h=>!h.name||h.pct<=0)?'Every investment needs a name and a percentage above 0.'
    :pfTotal()>100?'The percentages add up to '+pfTotal()+'%. They cannot exceed 100%.':'';
  if(pfMsg)return render();
  pfBusy=true;render();
  try{await db.doc('portfolio/public').set({holdings,updatedAt:TS(),updatedBy:U.uid});pfMsg='Published.'}
  catch(e){pfMsg=(e&&e.message)||'Could not publish.'}
  pfBusy=false;render();
}
