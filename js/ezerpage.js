/* EzerPage: notes kept on this device (private ones encrypted) plus the shared Officer Record. */
(()=>{
const $=s=>document.querySelector(s),app=$('#app'),esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const COL=['#f3cb6a','#5b8def','#37b98a','#ef6f8f','#9a75e8'],TPL={Blank:'',Lecture:'Course:\nKey ideas:\n\nQuestions:\n\nSummary:',Meeting:'Present:\nDiscussed:\n\nDecisions:\n\nTo do:\n☐ ',Checklist:'☐ \n☐ \n☐ ','Money decision':'What was decided:\nAmount:\nWho approved:\nReason:\nEvidence:'};
let uid='',me=null,tab='mine',list=[],key=null,salt=null,q='',view='all',cur=null,stop=null,timer,saving=Promise.resolve();
const K=n=>'ezp_'+uid+'_'+n,get=n=>{try{return JSON.parse(localStorage.getItem(K(n)))}catch(e){return null}},put=(n,v)=>{try{localStorage.setItem(K(n),JSON.stringify(v));return true}catch(e){alert('Not saved: storage on this device is full or blocked.');return false}};
const b64=a=>{let s='';new Uint8Array(a).forEach(c=>s+=String.fromCharCode(c));return btoa(s)},un=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
/* Only plain formatting tags survive, with no attributes, so a pasted or restored note can never run code. */
const OK=['B','STRONG','I','EM','U','S','STRIKE','SUB','SUP','H1','H2','H3','UL','OL','LI','BR','DIV','P','MARK','SPAN','FONT','BLOCKQUOTE','HR'];
const CSS=['font-family','font-size','font-weight','font-style','text-decoration-line','color','background-color','text-align','margin-left'];
function safe(h){const d=new DOMParser().parseFromString(String(h),'text/html').body;
  const walk=p=>[...p.childNodes].forEach(c=>{if(c.nodeType===3)return;if(c.nodeType!==1||/^(SCRIPT|STYLE)$/.test(c.tagName))return c.remove();walk(c);
    if(!OK.includes(c.tagName))return c.replaceWith(...c.childNodes);
    const keep=CSS.map(k=>[k,c.style.getPropertyValue(k)]).filter(x=>x[1]&&!/url|expression/i.test(x[1]));
    [...c.attributes].forEach(x=>{if(!(c.tagName==='FONT'&&/^(face|size|color)$/.test(x.name)))c.removeAttribute(x.name)});keep.forEach(x=>c.style.setProperty(...x))});
  walk(d);return d.innerHTML}
const toHtml=t=>esc(t).replace(/\n/g,'<br>');
async function derive(p,s){const m=await crypto.subtle.importKey('raw',new TextEncoder().encode(p),'PBKDF2',false,['deriveKey']);return crypto.subtle.deriveKey({name:'PBKDF2',salt:s,iterations:250000,hash:'SHA-256'},m,{name:'AES-GCM',length:256},false,['encrypt','decrypt'])}
function save(){
  if(tab==='mine')return put('notes',list);
  const k=key,s=salt,data=JSON.stringify(list);if(!k)return;
  saving=saving.then(async()=>{const iv=crypto.getRandomValues(new Uint8Array(12));put('vault',{salt:b64(s),iv:b64(iv),data:b64(await crypto.subtle.encrypt({name:'AES-GCM',iv},k,new TextEncoder().encode(data)))})});
}
function streak(mark){let s=get('streak')||{d:'',n:0};const day=t=>new Date(t).toLocaleDateString('en-CA'),today=day(Date.now()),yest=day(Date.now()-864e5);
  if(mark&&s.d!==today){s={d:today,n:s.d===yest?s.n+1:1};put('streak',s)}
  $('#streak').textContent=(s.d===today||s.d===yest)?'🔥 '+s.n+'-day writing streak':'Write today to start a streak'}
function go(t){cur=null;q='';view='all';tab=t;key=null;list=t==='mine'?get('notes')||[]:[];if(stop){stop();stop=null}
  document.querySelectorAll('nav button').forEach(b=>b.classList.toggle('on',b.dataset.tab===t));
  t==='mine'?shelf():t==='vault'?lock():record()}
function lock(){const v=get('vault');
  app.innerHTML=`<div class="box"><b>${v?'Unlock your private notes':'Create your private password'}</b><br>${v?'':'At least 8 characters. Nobody can recover it: if you forget it, these notes are lost.'}<input id="pw" type="password" placeholder="Password">${v?'':'<input id="pw2" type="password" placeholder="Repeat password">'}<button class="pri" id="open">${v?'Unlock':'Create'}</button> <span id="msg" role="alert"></span></div>`;
  $('#open').onclick=async()=>{const p=$('#pw').value;if(!v&&(p.length<8||p!==$('#pw2').value))return $('#msg').textContent='Use 8+ characters and type it the same twice.';
    try{await saving;const w=get('vault'),s=w?un(w.salt):crypto.getRandomValues(new Uint8Array(16)),k=await derive(p,s);
      const l=w?JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:un(w.iv)},k,un(w.data)))):[];
      if(tab!=='vault')return;key=k;salt=s;list=l;if(!w)save();shelf()}catch(e){$('#msg').textContent='Wrong password.'}}}
function shelf(){cur=null;
  app.innerHTML=`${tab==='mine'?'<a class="go" href="portal.html#home">Continue to portal →</a>':''}<input type="search" id="q" placeholder="Search your notes" value="${esc(q)}"><div class="row">${[['all','All'],['pin','Pinned'],['bin','Bin']].map(a=>`<button data-v="${a[0]}" class="${view===a[0]?'on':''}">${a[1]}</button>`).join('')}${key?'<button id="lk">Lock</button>':''}</div><div class="list" id="g"></div><details><summary>Back up or restore</summary><button id="exp">Back up</button> <button id="imp">Restore</button></details><button class="pri fab" id="new">＋ New note</button>`;
  const draw=()=>{const l=list.filter(n=>(view==='bin'?n.bin:!n.bin&&(view!=='pin'||n.pin))&&(n.title+' '+n.body).toLowerCase().includes(q.toLowerCase())).sort((a,b)=>(b.pin||0)-(a.pin||0)||b.at-a.at);
    $('#g').innerHTML=l.map(n=>`<button class="note" data-id="${n.id}" style="--c:${COL[n.c]||COL[0]}"><i></i><span><b>${n.pin?'📌 ':''}${esc(n.title||'Untitled')}</b><em>${esc(n.body.slice(0,90)||'Empty note')}</em><small>${n.due?'Due '+esc(n.due):new Date(n.at).toLocaleDateString(undefined,{day:'numeric',month:'short'})}</small></span></button>`).join('')||'<div class="box">No notes here yet. Tap “New note”.</div>'};
  draw();$('#q').oninput=e=>{q=e.target.value;draw()};
  $('#new').onclick=()=>{const n={id:Date.now().toString(36),title:'',body:'',c:0,at:Date.now()};list.push(n);view='all';edit(n)};
  $('#g').onclick=e=>{const b=e.target.closest('[data-id]');if(b)edit(list.find(n=>n.id===b.dataset.id))};
  app.querySelectorAll('[data-v]').forEach(b=>b.onclick=()=>{view=b.dataset.v;shelf()});
  if($('#lk'))$('#lk').onclick=()=>go('vault');
  $('#exp').onclick=async()=>{await saving;const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify({ezp:1,notes:get('notes')||[],vault:get('vault')})],{type:'application/json'}));a.download='ezerpage-backup.json';a.click()};
  $('#imp').onclick=()=>{const f=document.createElement('input');f.type='file';f.accept='.json';f.onchange=async()=>{try{const d=JSON.parse(await f.files[0].text());if(d.ezp!==1||!Array.isArray(d.notes))throw 0;
    if(!confirm('Replace the notes on this device with this backup?'))return;const clean=d.notes.map(n=>({id:String(n.id).replace(/\W/g,''),title:String(n.title||''),body:String(n.body||''),html:n.html==null?undefined:safe(n.html),c:+n.c||0,sp:+n.sp||1.7,at:+n.at||0,pin:n.pin?1:0,bin:n.bin?1:0,due:String(n.due||'')}));
    put('notes',clean);if(d.vault)put('vault',d.vault);go('mine')}catch(e){alert('That is not an EzerPage backup.')}};f.click()}}
function edit(n){cur=n;
  const sel=(f,name,o)=>`<select data-s="${f}" aria-label="${name}"><option value="">${name}</option>${o.map(x=>`<option value="${x[0]}">${x[1]}</option>`).join('')}</select>`,
    btn=a=>a.map(x=>`<button data-f="${x[0]}" aria-label="${x[2]}" title="${x[2]}">${x[1]}</button>`).join('');
  app.innerHTML=`<div class="row"><button id="back">← Notes</button><span style="flex:1"></span><button id="pin">${n.pin?'Unpin':'Pin'}</button><button class="pri" id="pdf">Download PDF</button></div><input id="title" placeholder="Title" value="${esc(n.title)}">
  <div id="fmt"><div>${sel('formatBlock','Style',[['div','Normal'],['h1','Title'],['h2','Heading'],['h3','Subheading'],['blockquote','Quote']])}${sel('fontName','Font',[['sans-serif','Sans'],['serif','Serif'],['monospace','Mono'],['cursive','Handwriting'],['sans-serif-condensed','Condensed']])}${sel('fontSize','Size',[[2,'Small'],[3,'Normal'],[4,'Medium'],[5,'Large'],[6,'Huge']])}${sel('space','Spacing',[[1.3,'Tight'],[1.7,'Relaxed'],[2.2,'Double']])}</div>
  <div>${btn([['bold','<b>B</b>','Bold'],['italic','<i>I</i>','Italic'],['underline','<u>U</u>','Underline'],['strikeThrough','<s>S</s>','Strikethrough'],['superscript','x²','Superscript'],['subscript','x₂','Subscript']])}<label>Text<input type="color" data-s="foreColor" value="#2147b8"></label><label>Mark<input type="color" data-s="hiliteColor" value="#ffe27a"></label>${btn([['removeFormat','Clear','Clear formatting']])}</div>
  <div>${btn([['insertUnorderedList','• List','Bullet list'],['insertOrderedList','1. List','Numbered list'],['task','☐ Task','Task'],['justifyLeft','⇤','Align left'],['justifyCenter','↔','Centre'],['justifyRight','⇥','Align right'],['justifyFull','≡','Justify'],['indent','→|','Indent'],['outdent','|←','Outdent'],['insertHorizontalRule','―','Divider'],['undo','↶','Undo'],['redo','↷','Redo']])}</div></div>
  <div id="body" class="page" style="line-height:${+n.sp||1.7}" contenteditable="true" role="textbox" aria-multiline="true" aria-label="Note text">${safe(n.html??toHtml(n.body))}</div><small id="count"></small>
  <details><summary>Template, due date, colour and more</summary><div class="row"><select id="tpl"><option value="">Add a template…</option>${Object.keys(TPL).slice(1).map(t=>`<option>${t}</option>`).join('')}</select><input type="date" id="due" aria-label="Due date" value="${esc(n.due)}">${COL.map((c,i)=>`<button data-c="${i}" style="background:${c};width:42px;border-radius:50%" aria-label="Colour ${i+1}"></button>`).join('')}<button id="bin">${n.bin?'Restore':'Move to bin'}</button>${n.bin?'<button id="kill">Delete forever</button>':''}${key&&me?'<button class="pri" id="share">Send to officers</button>':''}</div></details>`;
  const body=$('#body'),count=()=>$('#count').textContent=(body.innerText.match(/\S+/g)||[]).length+' words, saved on this device';
  const change=()=>{n.title=$('#title').value;n.body=body.innerText.trim();n.html=safe(body.innerHTML);n.due=$('#due').value;n.at=Date.now();save();count();streak(true)};
  count();['title','body','due'].forEach(i=>$('#'+i).oninput=change);
  $('#tpl').onchange=e=>{body.innerHTML+=(body.innerText.trim()?'<br><br>':'')+toHtml(TPL[e.target.value]);e.target.value='';change()};
  let range=null;document.onselectionchange=()=>{const s=getSelection();if(s.rangeCount&&body.contains(s.anchorNode))range=s.getRangeAt(0).cloneRange()};
  const run=(f,v)=>{body.focus();if(range){const s=getSelection();s.removeAllRanges();s.addRange(range)}
    document.execCommand('styleWithCSS',false,/Color|justify/.test(f));f==='task'?document.execCommand('insertText',false,'☐ '):document.execCommand(f,false,v);const s=getSelection();if(s.rangeCount)range=s.getRangeAt(0).cloneRange();change()};
  app.querySelectorAll('[data-f]').forEach(b=>{b.onpointerdown=e=>e.preventDefault();b.onclick=()=>run(b.dataset.f)});
  app.querySelectorAll('[data-s]').forEach(el=>el.onchange=()=>{const f=el.dataset.s,v=el.value;if(!v)return;if(f==='space'){n.sp=+v;body.style.lineHeight=v;change()}else run(f,v);if(el.tagName==='SELECT')el.value=''});
  $('#pdf').onclick=()=>pdf(n,body);
  body.onpaste=e=>{e.preventDefault();document.execCommand('insertText',false,e.clipboardData.getData('text/plain'))};
  body.ondrop=e=>e.preventDefault();
  body.onclick=()=>{const s=getSelection(),t=s.anchorNode;if(!s.isCollapsed||!t||t.nodeType!==3)return;
    for(const i of [s.anchorOffset,s.anchorOffset-1]){const c=t.data[i];if(c==='☐'||c==='☑'){t.replaceData(i,1,c==='☐'?'☑':'☐');change();break}}};
  app.querySelectorAll('[data-c]').forEach(b=>b.onclick=()=>{n.c=+b.dataset.c;save()});
  $('#back').onclick=()=>{if(!n.title&&!n.body){list=list.filter(x=>x!==n);save()}shelf()};
  $('#pin').onclick=()=>{n.pin=n.pin?0:1;save();edit(n)};
  $('#bin').onclick=()=>{n.bin=n.bin?0:1;save();shelf()};
  if($('#kill'))$('#kill').onclick=()=>{if(confirm('Delete this note forever?')){list=list.filter(x=>x!==n);save();shelf()}};
  if($('#share'))$('#share').onclick=async()=>{if(!navigator.onLine)return alert('Connect to the internet to send.');if(!n.title||!n.body)return alert('Add a title and text first.');
    if(!confirm('All officers will be able to read this copy. It cannot be edited or deleted. Send?'))return;
    try{await db().collection('officerRecords').add({uid,name:me,title:n.title,body:n.body,status:'open',replies:[],createdAt:Date.now()});alert('Sent to the Officer record.')}catch(e){alert('Not sent. Please try again.')}}}
/* PDF: lay the note out on a white A4-width sheet, paint each word with its own style, save the pages as images. */
function pdf(n,src){
  const W=800,H=1131,M=50,box=document.createElement('div');box.className='page';
  box.style.cssText=`position:absolute;left:-9999px;top:0;width:${W-2*M}px;padding:0;min-height:0;border-radius:0;background:#fff;color:#101a36;line-height:${+n.sp||1.7}`;
  box.innerHTML=`<h1 style="margin-top:0">${esc(n.title||'Untitled')}</h1>${safe(src.innerHTML)}`;document.body.appendChild(box);
  const o=box.getBoundingClientRect(),ops=[],add=(r,fn)=>ops.push({t:r.top-o.top,h:r.height,x:r.left-o.left+M,w:r.width,fn});
  const walker=document.createTreeWalker(box,NodeFilter.SHOW_TEXT),rg=document.createRange();let node;
  while(node=walker.nextNode()){const el=node.parentElement,s=getComputedStyle(el);let bg='',u=false,st=false;
    for(let p=el;p!==box;p=p.parentElement){const c=getComputedStyle(p),d=c.textDecorationLine;if(!bg&&/^(MARK|SPAN|FONT)$/.test(p.tagName)&&c.backgroundColor!=='rgba(0, 0, 0, 0)')bg=c.backgroundColor;u=u||d.includes('underline');st=st||d.includes('line-through')}
    const font=`${s.fontStyle} ${s.fontWeight} ${s.fontSize} ${s.fontFamily}`,color=s.color,paint=(word,a,b)=>{rg.setStart(node,a);rg.setEnd(node,b);const q=rg.getClientRects();
      if(q.length>1&&b-a>1){for(let i=a;i<b;i++)paint(node.data[i],i,i+1);return}if(!q.length)return;
      add(q[0],(g,x,y,w,h)=>{if(bg){g.fillStyle=bg;g.fillRect(x,y,w,h)}g.font=font;g.fillStyle=color;g.textBaseline='middle';g.fillText(word,x,y+h/2);if(u)g.fillRect(x,y+h*.9,w,1);if(st)g.fillRect(x,y+h*.52,w,1)})};
    for(const m of node.data.matchAll(/\S+\s*/g))paint(m[0],m.index,m.index+m[0].length)}
  box.querySelectorAll('li').forEach(li=>{const r=li.getBoundingClientRect(),mark=li.parentElement.tagName==='OL'?[...li.parentElement.children].indexOf(li)+1+'.':'•',s=getComputedStyle(li),lh=parseFloat(s.lineHeight)||26;
    add({top:r.top,left:r.left-22,width:18,height:lh},(g,x,y,w,h)=>{g.font=`${s.fontSize} sans-serif`;g.fillStyle=s.color;g.textBaseline='middle';g.fillText(mark,x,y+h/2)})});
  box.querySelectorAll('hr').forEach(e=>add(e.getBoundingClientRect(),(g,x,y,w)=>{g.fillStyle='#ccd';g.fillRect(x,y,w,1)}));
  box.remove();ops.sort((a,b)=>a.t-b.t);
  const pages=[];let c,g,start=0;const page=()=>{c=document.createElement('canvas');c.width=W*2;c.height=H*2;g=c.getContext('2d');g.scale(2,2);g.fillStyle='#fff';g.fillRect(0,0,W,H);pages.push(c)};page();
  ops.forEach(p=>{if(p.t+p.h-start>H-2*M){start=p.t;page()}p.fn(g,p.x,p.t-start+M,p.w,p.h)});
  const objs=['<</Type/Catalog/Pages 2 0 R>>',''],kids=[];
  pages.forEach(cv=>{const img=atob(cv.toDataURL('image/jpeg',.92).split(',')[1]),i=objs.length+1,draw='q 595 0 0 842 0 0 cm /I Do Q';kids.push(i+' 0 R');
    objs.push(`<</Type/Page/Parent 2 0 R/MediaBox[0 0 595 842]/Resources<</XObject<</I ${i+2} 0 R>>>>/Contents ${i+1} 0 R>>`,`<</Length ${draw.length}>>stream\n${draw}\nendstream`,`<</Type/XObject/Subtype/Image/Width ${cv.width}/Height ${cv.height}/ColorSpace/DeviceRGB/BitsPerComponent 8/Filter/DCTDecode/Length ${img.length}>>stream\n${img}\nendstream`)});
  objs[1]=`<</Type/Pages/Count ${kids.length}/Kids[${kids.join(' ')}]>>`;
  let out='%PDF-1.4\n';const off=objs.map((x,i)=>{const at=out.length;out+=`${i+1} 0 obj\n${x}\nendobj\n`;return at}),xref=out.length;
  out+=`xref\n0 ${objs.length+1}\n0000000000 65535 f \n${off.map(v=>String(v).padStart(10,'0')+' 00000 n \n').join('')}trailer\n<</Size ${objs.length+1}/Root 1 0 R>>\nstartxref\n${xref}\n%%EOF`;
  const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([Uint8Array.from(out,ch=>ch.charCodeAt(0))],{type:'application/pdf'}));a.download=(n.title||'note').replace(/[^\w\- ]+/g,'').trim().slice(0,60)+'.pdf';a.click()}
const db=()=>firebase.firestore();
function record(){app.innerHTML='<div class="box">Loading the Officer record…</div>';
  if(!me)return;
  stop=db().collection('officerRecords').orderBy('createdAt','desc').limit(100).onSnapshot(s=>{
    app.innerHTML=s.docs.map(d=>{const r=d.data();return `<div class="box" data-id="${esc(d.id)}"><b>${r.status==='open'?'🟡':'✅'} ${esc(r.title)}</b><br><small>${esc(r.name)}, ${new Date(r.createdAt).toLocaleString()}</small><br>${esc(r.body)}${r.replies.map(x=>`<br><br><b>${esc(x.name)}:</b> ${esc(x.text)}`).join('')}<input placeholder="Ask a question or answer it" maxlength="1000"><button data-a="reply">Post</button> ${r.uid===uid?`<button data-a="status">${r.status==='open'?'Mark answered':'Reopen'}</button>`:''}</div>`}).join('')||'<div class="box">Nothing recorded yet. Open a private note and tap “Send to officers”.</div>';
  },()=>app.innerHTML='<div class="box">Could not load. Check your connection.</div>');
  app.onclick=async e=>{const a=e.target.dataset.a;if(tab!=='record'||!a)return;const box=e.target.closest('[data-id]'),ref=db().collection('officerRecords').doc(box.dataset.id),text=box.querySelector('input').value.trim();
    try{if(a==='reply'&&text)await ref.update({replies:firebase.firestore.FieldValue.arrayUnion({uid,name:me,text,at:Date.now()})});
      if(a==='status')await ref.update({status:e.target.textContent==='Reopen'?'open':'answered'})}catch(x){alert('Not saved. Please try again.')}}}
async function officer(u){try{const m=(await db().collection('members').doc(u.uid).get()).data()||{},admin=u.email==='kehosea7@gmail.com'&&u.emailVerified;
  let ok=admin||(m.status==='active'&&['cfo','secretary','auditor','cio'].includes(m.role));
  if(!ok&&m.status==='active')ok=!(await db().collection('offices').where('holders','array-contains',u.uid).get()).empty;
  if(ok){me=m.name||'Administrator';$('#recTab').hidden=false;if(cur&&key)edit(cur)}}catch(e){}}
$('#theme').onclick=()=>{const d=document.body.classList.toggle('dark');try{localStorage.setItem('ez_theme',d?'dark':'light')}catch(e){}};
document.body.classList.add('dark');try{if(localStorage.getItem('ez_theme')==='light')document.body.classList.remove('dark')}catch(e){}
document.querySelectorAll('nav button').forEach(b=>b.onclick=()=>{if(uid)go(b.dataset.tab)});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&tab==='vault'&&key)go('vault')});
function start(id){if(uid===id)return;uid=id;streak();go('mine')}
function signIn(){uid='';key=null;list=[];app.innerHTML='<div class="box">Sign in to the portal once, then EzerPage works offline.<br><a href="portal.html#home">Sign in</a></div>'}
const last=()=>{try{return localStorage.getItem('ezp_last')}catch(e){return null}};
if(window.firebase&&firebase.auth){firebase.initializeApp({apiKey:"AIzaSyBdLzN1n5iyP9AECpLOfydZxXW8g1cGZhc",authDomain:"ezervest-digital-roe-be93f.firebaseapp.com",projectId:"ezervest-digital-roe-be93f",appId:"1:804776204820:web:d785b7d7d4b8188161e501"});
  firebase.auth().onAuthStateChanged(u=>{try{u?localStorage.setItem('ezp_last',u.uid):localStorage.removeItem('ezp_last')}catch(e){}
    me=null;$('#recTab').hidden=true;if(u){start(u.uid);officer(u)}else signIn()})}
else last()?start(last()):signIn();
if('serviceWorker' in navigator)navigator.serviceWorker.register('firebase-messaging-sw.js').catch(()=>{});
})();
