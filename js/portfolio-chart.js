/* Shared by portfolio.html and the CIO portfolio editor. */
const PF_COLORS=['#062B72','#C99A2E','#1F8A70','#B5473A','#5B6FD6','#7A4E9D','#2D9CDB','#8A6D3B','#3F7D20','#C2568B'];
const pfEsc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function pfSlices(holdings){
  const rows=holdings.map((h,i)=>({name:h.name,pct:Math.max(0,Number(h.pct)||0),color:PF_COLORS[i%PF_COLORS.length]})).filter(h=>h.pct>0);
  const rest=Math.round((100-rows.reduce((a,h)=>a+h.pct,0))*100)/100;
  if(rest>0)rows.push({name:'Not yet invested',pct:rest,color:'#B9C0CC'});
  return rows;
}
function pfPie(holdings){
  const rows=pfSlices(holdings);let at=0;
  const pt=v=>{const t=v/100*2*Math.PI;return (50+50*Math.sin(t)).toFixed(3)+' '+(50-50*Math.cos(t)).toFixed(3)};
  const arcs=rows.map(r=>{const from=at;at+=r.pct;
    return r.pct>=99.99?`<circle cx="50" cy="50" r="50" fill="${r.color}"/>`
      :`<path fill="${r.color}" d="M50 50L${pt(from)}A50 50 0 ${r.pct>50?1:0} 1 ${pt(at)}Z"/>`}).join('');
  const label=rows.map(r=>r.name+' '+r.pct+'%').join(', ');
  return `<svg viewBox="0 0 100 100" role="img" aria-label="${pfEsc(label)}">${arcs}</svg><ul>${rows.map(r=>`<li><span class="pf-sw" style="background:${r.color}"></span><span>${pfEsc(r.name)}</span><b>${r.pct}%</b></li>`).join('')}</ul>`;
}
