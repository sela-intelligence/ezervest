/* MEMBER STATEMENT 2026: a "Download My Statement" button under the New Year flier, until the member downloads the PDF (remembered on that device).
   Reads the member's own record and entries. Needs ezSubStatus (core.js) and the PDF text helpers (resumepdf.js). */
const ST26_MONTHS=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
const st26Key=uid=>'ezStm2026_'+uid;
function st26Done(uid){try{return !!localStorage.getItem(st26Key(uid))}catch(e){return false}}
const st26Money=n=>'UGX '+Number(n||0).toLocaleString('en-US');
const st26Date=d=>{const p=String(d).slice(0,10).split('-');return p.length===3?Number(p[2])+' '+ST26_MONTHS[p[1]-1]+' '+p[0]:''};

/* Only approved entries count. A later correction of a 2026 entry is counted with 2026. */
function st26Data(m,entries){
  const ok=entries.filter(e=>e.status==='approved'),byId={};ok.forEach(e=>byId[e.id]=e);
  const in26=e=>String(e.date||'').startsWith('2026')||!!(e.reverses&&byId[e.reverses]&&String(byId[e.reverses].date||'').startsWith('2026'));
  const sum=a=>a.reduce((v,e)=>v+(Number(e.amount)||0),0),
    saving=ok.filter(e=>e.type==='saving'&&in26(e)),
    months=ST26_MONTHS.map((x,i)=>sum(saving.filter(e=>{const d=String(e.reverses&&byId[e.reverses]?byId[e.reverses].date:e.date);return d.slice(0,7)==='2026-'+String(i+1).padStart(2,'0')}))),
    j=m.joinedAt&&m.joinedAt.toDate?m.joinedAt.toDate():null;
  /* The 2026 subscription may still be paid during 2027 (it covers both years), so those payments count. */
  const sub=ezSubStatus(ok,j||new Date(2026,0,1),new Date(2027,0,2));
  const rows=saving.concat(ok.filter(e=>e.type==='subscription'&&String(e.date||'')<'2028')).sort((a,b)=>String(a.date).localeCompare(String(b.date)));
  return {name:m.name||'Ezervest Member',number:membershipNumberValue(m)||'Pending',email:m.email||'',
    status:m.status==='active'?'Active':String(m.status||''),joined:j?st26Date(j.toLocaleDateString('en-CA')):'Not recorded',
    lock:m.lockPeriod||'Not recorded',saved:sum(saving),months,active:months.filter(v=>v>0).length,
    sub:{need:sub.need,paid:sub.paid,left:sub.left,ok:sub.ok},rows,
    pending:entries.filter(e=>e.status==='pending'&&(e.type==='saving'||e.type==='subscription')&&String(e.date||'').startsWith('2026')).length,
    eligible:!j||j<new Date(2027,0,1)||saving.length>0};
}
async function st26Load(uid){
  const ms=await db.collection('members').doc(uid).get();if(!ms.exists)return null;
  const m=ms.data();if(m.status!=='active'||isCompany(m))return null;
  const es=await db.collection('entries').where('uid','==',uid).get();
  if(es.metadata&&es.metadata.fromCache&&!es.docs.length)return null; /* offline with nothing saved: never show a false zero */
  const d=st26Data(m,es.docs.map(x=>({id:x.id,...x.data()})));
  return d.eligible?d:null;
}

/* ---------- PDF (A4, no libraries) ---------- */
function st26Pdf(d,logo){
  const W=595.28,H=841.89,M=40,CW=W-2*M,NAVY='0.024 0.169 0.447',GOLD='0.953 0.796 0.416',INK='0.12 0.14 0.18',GREY='0.34 0.41 0.54',WHITE='1 1 1',PALE='0.945 0.96 0.99',LINE='0.86 0.89 0.96';
  const pages=[[]];let y;
  const out=s=>pages[pages.length-1].push(s),f=n=>n.toFixed(2);
  const box=(x,t,w,h,c)=>out(`${c} rg ${f(x)} ${f(t-h)} ${f(w)} ${f(h)} re f`);
  const text=(s,x,yy,size,bold,color,align)=>{let e=rpdfEnc(s);if(align){const w=rpdfWidth(e,size,bold);x-=align==='r'?w:w/2}out(`BT /F${bold?2:1} ${size} Tf ${color} rg ${f(x)} ${f(yy)} Td (${e.replace(/[\\()]/g,'\\$&')}) Tj ET`)};
  const fit=(s,size,bold,max)=>{let t=String(s);while(t.length>4&&rpdfWidth(rpdfEnc(t),size,bold)>max)t=t.slice(0,-4)+'...';return t};
  const heading=s=>{y-=26;text(s.toUpperCase(),M,y,10,true,NAVY);box(M,y-6,34,2.5,GOLD);y-=18};
  box(0,H,W,112,NAVY);box(0,H-112,W,4,GOLD);
  let x=M;if(logo){box(M,H-26,60,60,WHITE);out(`q 52 0 0 ${f(52*logo.h/logo.w)} ${M+4} ${f(H-56-26*logo.h/logo.w)} cm /Lg Do Q`);x=M+76}
  text('EZERVEST',x,H-48,20,true,WHITE);text('BUILDING GENERATIONAL WEALTH',x,H-64,8,false,GOLD);
  text('Member Statement',W-M,H-50,18,true,WHITE,'r');text('1 January to 31 December 2026',W-M,H-68,10,false,WHITE,'r');
  y=H-116;
  heading('Membership details');
  const info=[['Member name',d.name],['Membership number',d.number],['Email',d.email],['Status',d.status],['Date of admission',d.joined],['Savings lock period',d.lock]],cw=(CW-10)/2;
  info.forEach((a,i)=>{const cx=M+(i%2)*(cw+10),t=y-Math.floor(i/2)*42+6;box(cx,t,cw,36,PALE);text(a[0].toUpperCase(),cx+10,t-13,7,false,GREY);text(fit(a[1],10.5,true,cw-20),cx+10,t-28,10.5,true,INK)});
  y-=3*42-6;
  heading('2026 at a glance');
  const kw=(CW-20)/3;
  [['TOTAL SAVINGS',st26Money(d.saved),d.active+' of 12 months saved',NAVY,WHITE],['SUBSCRIPTION PAID',st26Money(d.sub.paid),'of '+st26Money(d.sub.need),GOLD,NAVY],['SUBSCRIPTION BALANCE',st26Money(d.sub.left),d.sub.ok?'Paid in full':'Still due',PALE,NAVY]].forEach((k,i)=>{const cx=M+i*(kw+10),t=y+6;box(cx,t,kw,64,k[3]);text(k[0],cx+10,t-16,7.5,true,k[4]);text(k[1],cx+10,t-38,14,true,k[4]);text(k[2],cx+10,t-54,8,false,k[4])});
  y-=58;
  heading('Savings by month');
  const max=Math.max(1,...d.months),slot=CW/12,base=y-96;
  box(M,base,CW,0.8,LINE);
  d.months.forEach((v,i)=>{const cx=M+i*slot,h=Math.max(0,v)/max*80;if(h)box(cx+9,base+h,slot-18,h,NAVY);text(v?v.toLocaleString('en-US'):'-',cx+slot/2,base+h+5,7,true,v?INK:GREY,'c');text(ST26_MONTHS[i],cx+slot/2,base-12,8,false,GREY,'c')});
  y=base-16;
  heading('Savings and subscription records');
  const head=()=>{box(M,y+10,CW,20,NAVY);text('DATE',M+10,y-3,8,true,WHITE);text('RECORD',M+140,y-3,8,true,WHITE);text('AMOUNT (UGX)',W-M-10,y-3,8,true,WHITE,'r');y-=24};
  head();
  if(!d.rows.length){text('No approved records for 2026.',M+10,y,9.5,false,GREY);y-=18}
  d.rows.forEach((e,i)=>{if(y<78){pages.push([]);y=H-M-10;head()}if(i%2)box(M,y+11,CW,17,PALE);
    text(st26Date(e.date),M+10,y,9.5,false,INK);text((e.type==='saving'?'Savings':'Subscription')+(e.reverses?' (correction)':''),M+140,y,9.5,false,INK);text((Number(e.amount)||0).toLocaleString('en-US'),W-M-10,y,9.5,true,INK,'r');y-=17});
  if(d.pending){y-=4;text(d.pending+' payment(s) awaiting approval are not included.',M,y,8.5,false,GREY)}
  const made=new Date().toLocaleDateString('en-GB',{day:'numeric',month:'long',year:'numeric',timeZone:'Africa/Kampala'});
  pages.forEach((p,i)=>{const s=`q ${LINE} rg ${M} 46 ${f(CW)} 0.8 re f Q`;p.push(s);
    p.push(`BT /F1 8 Tf ${GREY} rg ${M} 32 Td (Approved records in the Ezervest member portal on ${made}. Page ${i+1} of ${pages.length}.) Tj ET`)});
  const objs=['<</Type/Catalog/Pages 2 0 R>>','','<</Type/Font/Subtype/Type1/BaseFont/Helvetica/Encoding/WinAnsiEncoding>>','<</Type/Font/Subtype/Type1/BaseFont/Helvetica-Bold/Encoding/WinAnsiEncoding>>'];
  let xo='';if(logo){objs.push(`<</Type/XObject/Subtype/Image/Width ${logo.w}/Height ${logo.h}/ColorSpace/DeviceRGB/BitsPerComponent 8/Filter/DCTDecode/Length ${logo.data.length}>>\nstream\n${logo.data}\nendstream`);xo=`/XObject<</Lg ${objs.length} 0 R>>`}
  const kids=[];
  pages.forEach(p=>{const s=p.join('\n'),n=objs.length+1;kids.push(n+' 0 R');objs.push(`<</Type/Page/Parent 2 0 R/MediaBox[0 0 ${W} ${H}]/Resources<</Font<</F1 3 0 R/F2 4 0 R>>${xo}>>/Contents ${n+1} 0 R>>`,`<</Length ${s.length}>>\nstream\n${s}\nendstream`)});
  objs[1]=`<</Type/Pages/Kids[${kids.join(' ')}]/Count ${kids.length}>>`;
  let pdf='%PDF-1.4\n';const off=objs.map((o,i)=>{const at=pdf.length;pdf+=`${i+1} 0 obj\n${o}\nendobj\n`;return at}),at=pdf.length;
  return pdf+`xref\n0 ${objs.length+1}\n0000000000 65535 f \n${off.map(o=>String(o).padStart(10,'0')+' 00000 n \n').join('')}trailer\n<</Size ${objs.length+1}/Root 1 0 R>>\nstartxref\n${at}\n%%EOF`;
}
/* The Ezervest mark, if it can be read as a colour JPEG; the statement is still made without it. */
async function st26Logo(){
  try{const r=await fetch('logo.jpg');if(!r.ok)return null;const b=new Uint8Array(await r.arrayBuffer());
    for(let i=2;i<b.length-9;i+=2+(b[i+2]<<8|b[i+3])){if(b[i]!==255)return null;
      if(b[i+1]===192||b[i+1]===194){if(b[i+9]!==3)return null;let s='';for(let k=0;k<b.length;k+=8192)s+=String.fromCharCode.apply(null,b.subarray(k,k+8192));return{data:s,h:b[i+5]<<8|b[i+6],w:b[i+7]<<8|b[i+8]}}}}catch(e){}
  return null;
}
async function st26Download(d,uid){
  const pdf=st26Pdf(d,await st26Logo()),a=document.createElement('a');
  a.href=URL.createObjectURL(new Blob([Uint8Array.from(pdf,c=>c.charCodeAt(0))],{type:'application/pdf'}));
  a.download='Ezervest_Statement_2026_'+(d.name.replace(/[^\p{L}\p{N}\- ]+/gu,'').trim().replace(/\s+/g,'_')||'Member')+'.pdf';
  document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},60000);
  try{localStorage.setItem(st26Key(uid),new Date().toISOString())}catch(e){}
}
