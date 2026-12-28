/* Members-only library. Free plan only: titles, links and PDFs are all kept in Firestore, so only signed-in approved (active)
   members and the Administrator can see them (firestore.rules). Nothing about them is written into the website. */
const BOOK_PART=900000,BOOK_PDFJS='https://cdn.jsdelivr.net/npm/pdfjs-dist@3.11.174/build/';
let bookMsg='',bookLib=null,bookCache={};
const bookAdmin=()=>!!(U&&U.email===ADMIN);
let bookItems=null,bookKey='',bookStop=null,bookErr='';
function bookWatch(){
 const key=U?U.uid:'';if(key===bookKey)return;
 if(bookStop)bookStop();bookStop=null;bookKey=key;bookItems=null;bookCache={};bookMsg='';bookErr='';if(!key)return;
 bookStop=db.collection('bookFiles').onSnapshot(s=>{bookItems=s.docs.map(d=>Object.assign({id:d.id},d.data())).sort((a,b)=>String(a.title||a.id).localeCompare(String(b.title||b.id)));if(tab==='lib')render();else if(window.c21LibraryChanged)c21LibraryChanged()},
  /* A failed load is not an empty library: say so, and let the person try again. */
  e=>{bookItems=[];bookStop=null;bookErr=String(e&&e.code||'unknown error');console.warn('library',bookErr);if(tab==='lib')render()});
}
function bookRetry(){bookKey='';render()}
let libTab='books',libAddOpen=false,libLinked=new URLSearchParams(location.search).get('book')||'',libScrolled=false;
/* Short summaries in our own words. A summary saved on the book by the Administrator replaces these. */
const BOOK_SUMMARIES={
 'the-final-quest':'The Final Quest by Rick Joyner recounts a series of visions of a great spiritual battle between good and evil. It urges believers to guard against pride, stay humble, extend grace and persevere, keeping in mind that each life will be weighed by how well it loved.',
 'the-psychology-of-money':'The Psychology of Money by Morgan Housel shows that doing well with money depends more on behaviour than on intelligence. Patience, saving, leaving room for error and letting compounding work over time matter more than chasing quick returns.'};
const bookSummary=b=>b.summary||BOOK_SUMMARIES[b.id]||(b.title||b.id)+(b.author?' by '+b.author:'');
function bookShare(id){
 const b=(bookItems||[]).find(x=>x.id===id);if(!b)return;
 const link='https://sela-intelligence.github.io/ezervest/portal.html?book='+encodeURIComponent(id)+'#lib';
 const text=bookSummary(b)+'\n\n'+link+'\n\n*#Ezervest*\n*#BuildingGenerationalWealth*';
 if(navigator.share)navigator.share({text}).catch(e=>{if(e.name!=='AbortError')waShare(text)});else waShare(text);
}
async function bookEditSummary(id){
 const b=(bookItems||[]).find(x=>x.id===id);if(!b)return;
 const t=prompt('Summary shown when this book is shared:',b.summary||BOOK_SUMMARIES[id]||'');if(t===null)return;
 try{await bookDoc(id).update({summary:t.trim().slice(0,600)});bookSay('Summary saved.')}catch(e){bookSay('Could not save: '+(e&&e.code||e))}
}
function bookList(){
 if(bookErr)return `<div class="lb-empty"><p>The books could not be loaded (${esc(bookErr)}).</p><button type="button" class="lb-btn" onclick="bookRetry()">Try again</button></div>`;
 if(!bookItems)return '<p class="lb-empty">Loading books…</p>';
 const q=libq.toLowerCase(),L=bookItems.filter(b=>((b.title||b.id)+' '+(b.author||'')).toLowerCase().includes(q));
 if(!L.length)return `<p class="lb-empty">${q?'No books match your search.':'Nothing has been added yet.'}</p>`;
 return `<ul class="lb-shelf">${L.map(b=>`<li class="lb-book${b.id===libLinked?' lb-hit':''}" id="bk-${esc(b.id)}"><div class="lb-stage" aria-hidden="true"><div class="lb-cover${b.url?' lb-link':''}"><span>${esc(b.title||b.id)}</span><i></i><small>${esc(b.author||'')}</small></div></div>
 <div class="lb-info"><h3>${esc(b.title||b.id)}</h3><p>${esc(b.author||'')}</p><p class="lb-kind">${b.url?'Web link':'PDF'}</p>
 <div class="lb-acts">${b.url?`<a class="lb-btn" href="${esc(b.url)}" target="_blank" rel="noopener">Open link</a>`:`<button type="button" class="lb-btn" onclick="bookRead('${esc(b.id)}')">Read</button><button type="button" class="lb-btn lb-alt" onclick="bookDownload('${esc(b.id)}')">Download</button>`}<button type="button" class="lb-btn lb-alt" onclick="bookShare('${esc(b.id)}')">Share</button>${window.c21Reflect&&cmCanPost()?`<button type="button" class="lb-btn lb-alt" onclick="c21Nominate('${esc(b.id)}')">Nominate</button><button type="button" class="lb-btn lb-alt" onclick="c21Reflect('${esc(b.id)}')">Reflect</button>`:''}${bookAdmin()?`<button type="button" class="lb-quiet" onclick="bookEditSummary('${esc(b.id)}')">Edit summary</button><button type="button" class="lb-quiet" onclick="bookRemove('${esc(b.id)}')">Remove</button>`:''}</div></div></li>`).join('')}</ul>`;
}
function bookShelf(){
 bookWatch();
 if(libLinked&&!libScrolled&&bookItems){libScrolled=true;libTab='books';setTimeout(()=>{const e=document.getElementById('bk-'+libLinked);if(e)e.scrollIntoView({block:'center'})},300)}
 return `<div id="lb-books">${bookList()}</div>
 ${bookAdmin()?`<details class="lb-add"${libAddOpen?' open':''} ontoggle="libAddOpen=this.open"><summary>Add a book or guide</summary><div class="lb-form"><input id="book-title" placeholder="Title" aria-label="Title" maxlength="150"><input id="book-author" placeholder="Author or source" aria-label="Author or source" maxlength="100"><textarea id="book-summary" placeholder="Short summary for sharing, in your own words" aria-label="Summary" maxlength="600" rows="4"></textarea><input id="book-url" placeholder="Web link (leave empty for a PDF)" aria-label="Web link"><input id="book-file" type="file" accept="application/pdf" aria-label="PDF file"><button type="button" class="lb-btn" onclick="bookAdd()">Add to library</button></div></details>`:''}<p id="book-msg" class="lb-msg" role="status">${esc(bookMsg)}</p>`;
}
function bookSay(t){bookMsg=t;const e=document.getElementById('book-msg');if(e)e.textContent=t}
const bookDoc=id=>db.collection('bookFiles').doc(id);
async function bookAdd(){
 const val=i=>document.getElementById(i).value.trim();
 const title=val('book-title'),author=val('book-author'),url=val('book-url'),file=document.getElementById('book-file').files[0];
 const id=title.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
 if(!id){bookSay('Enter a title.');return}
 if(url&&!/^https:\/\//.test(url)){bookSay('The web link must start with https://');return}
 if(!url&&(!file||file.type!=='application/pdf'||file.size>5*1024*1024)){bookSay('Choose a PDF of 5 MB or less, or enter a web link.');return}
 bookSay('Saving…');
 try{
  const info={title,author,summary:val('book-summary'),updatedAt:TS()};
  if(url)info.url=url;
  else{const all=new Uint8Array(await file.arrayBuffer()),parts=Math.ceil(all.length/BOOK_PART);
   for(let i=0;i<parts;i++)await bookDoc(id).collection('parts').doc(String(i)).set({data:firebase.firestore.Blob.fromUint8Array(all.slice(i*BOOK_PART,(i+1)*BOOK_PART))});
   info.parts=parts;info.size=all.length}
  await bookDoc(id).set(info);delete bookCache[id];bookSay('Added to the library.');
 }catch(e){bookSay('Could not save: '+(e&&e.code||e))}
}
async function bookRemove(id){
 if(!confirm('Remove this item from the library?'))return;
 try{const p=await bookDoc(id).collection('parts').get();for(const d of p.docs)await d.ref.delete();await bookDoc(id).delete();delete bookCache[id];bookSay('Removed.')}
 catch(e){bookSay('Could not remove: '+(e&&e.code||e))}
}
async function bookBytes(id){
 if(bookCache[id])return bookCache[id];
 const info=await bookDoc(id).get();
 if(!info.exists)throw new Error('This book has not been uploaded yet.');
 const snaps=await Promise.all(Array.from({length:info.data().parts},(_,i)=>bookDoc(id).collection('parts').doc(String(i)).get()));
 const all=new Uint8Array(info.data().size);let at=0;
 snaps.forEach(s=>{const p=s.data().data.toUint8Array();all.set(p,at);at+=p.length});
 return bookCache[id]=all;
}
const bookFail=e=>bookSay(e&&/not been uploaded/.test(e.message)?e.message:'Could not open the book. Check your connection and try again.');
async function bookDownload(id){
 const b=(bookItems||[]).find(x=>x.id===id)||{};bookSay('Preparing the download…');
 try{
  const url=URL.createObjectURL(new Blob([await bookBytes(id)],{type:'application/pdf'})),a=document.createElement('a');
  a.href=url;a.download=(b.title||id)+'.pdf';document.body.appendChild(a);a.click();a.remove();
  setTimeout(()=>URL.revokeObjectURL(url),60000);bookSay('Saved to your downloads.');
 }catch(e){bookFail(e)}
}
function bookLoadViewer(){
 if(!bookLib)bookLib=new Promise((res,rej)=>{const s=document.createElement('script');s.src=BOOK_PDFJS+'pdf.min.js';
  s.onload=()=>{pdfjsLib.GlobalWorkerOptions.workerSrc=BOOK_PDFJS+'pdf.worker.min.js';res()};s.onerror=()=>{bookLib=null;rej(new Error('viewer'))};document.head.appendChild(s)});
 return bookLib;
}
/* The reader closes with the phone's own Back (js/history.js). Pages are drawn as they come into view. */
function bookClose(){const m=document.getElementById('bookModal');if(!m)return;if(m.watch)m.watch.disconnect();m.remove()}
async function bookRead(id){
 bookSay('Opening…');
 try{
  await bookLoadViewer();
  const pdf=await pdfjsLib.getDocument({data:(await bookBytes(id)).slice(),isEvalSupported:false}).promise;
  const first=(await pdf.getPage(1)).getViewport({scale:1});
  bookClose();bookSay('');
  const m=document.createElement('div');m.id='bookModal';
  m.style.cssText='position:fixed;inset:0;z-index:2147482000;background:#071F4D;overflow:auto;padding:8px';
  m.watch=new IntersectionObserver(seen=>seen.forEach(async x=>{
   const box=x.target;if(!x.isIntersecting){box.textContent='';box.dataset.on='';return}
   if(box.dataset.on)return;box.dataset.on='1';
   const page=await pdf.getPage(Number(box.dataset.n)),base=page.getViewport({scale:1}),view=page.getViewport({scale:box.clientWidth/base.width*Math.min(2,window.devicePixelRatio||1)});
   const c=document.createElement('canvas');c.width=view.width;c.height=view.height;c.style.width='100%';
   await page.render({canvasContext:c.getContext('2d'),viewport:view}).promise;
   if(box.dataset.on){box.textContent='';box.appendChild(c)}
  }),{root:m,rootMargin:'600px 0px'});
  for(let n=1;n<=pdf.numPages;n++){
   const box=document.createElement('div');box.dataset.n=n;
   box.style.cssText=`max-width:760px;margin:0 auto 8px;background:#fff;overflow:hidden;aspect-ratio:${first.width}/${first.height}`;
   m.appendChild(box);
  }
  document.body.appendChild(m);
  m.querySelectorAll('[data-n]').forEach(x=>m.watch.observe(x));
 }catch(e){bookFail(e)}
}
