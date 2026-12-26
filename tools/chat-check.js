/* Smoke test for the private-message chat view in js/community.js (no Firebase, no browser). Run: node tools/chat-check.js
   Checks: a message still being sent sorts last (not first), day separators, grouping, the "New messages" divider,
   the clock on unsent messages, short times in the list, the per-conversation draft, and that conversation search works. */
const fs=require('fs'),vm=require('vm');
const src=fs.readFileSync(__dirname+'/../js/community.js','utf8');
const a=src.indexOf('function cmConvs'),b=src.indexOf('function cmPeople('),d=src.indexOf('function cmTick'),e=src.indexOf('function cmConvList()'),f=src.indexOf('function cmPeopleList(q)'),g=src.indexOf('function cmBubbles'),h=src.indexOf('function cmMsg(D)');
const pre=src.slice(src.indexOf('const cmSeenKey=o'),a), tick=src.slice(d,src.indexOf('let cmMsgTo'));
const now=Date.now(),ts=ms=>({toMillis:()=>ms,toDate:()=>new Date(ms)});
const ctx={U:{uid:'me'},msgs:[],cmThread:'g',localStorage:{getItem:()=>null,setItem(){}},esc:s=>String(s),cmAv:()=>'',cmMs:p=>p&&p.createdAt&&p.createdAt.toMillis?p.createdAt.toMillis():0,Date,console};
vm.createContext(ctx);
vm.runInContext(pre+src.slice(a,b)+src.slice(e,f)+src.slice(g,h)+tick+'\nthis.X={cmConvs,cmBubbles,cmBody,cmPrev,cmConvList,cmShort,cmDayLbl,setSeen:v=>{cmOpenSeen=v},setQ:v=>{cmCq=v}};',ctx);
const X=ctx.X;let ok=0,bad=0;const T=(n,c)=>{c?ok++:(bad++,console.log('FAIL',n))};
const H=36e5,m=(id,from,ago,body,x)=>Object.assign({id,from,to:from==='me'?'g':'me',fromName:from==='me'?'Me':'Grace',toName:from==='me'?'Grace':'Me',body,createdAt:ts(now-ago)},x||{});
ctx.msgs=[m('1','g',50*H,'old one'),m('2','g',50*H-6e4,'old two'),m('3','me',2*H,'mine'),m('4','g',60e3,'newest'),m('p','me',0,'pending',{createdAt:null})];
const cs=X.cmConvs();
T('one conversation',cs.length===1);
T('pending message sorts LAST, not first',cs[0].list[cs[0].list.length-1].id==='p'&&cs[0].list[0].id==='1');
let h1=X.cmBubbles();
T('day separators',(h1.match(/class="cc-day"/g)||[]).length>=2&&h1.includes('Today'));
T('second bubble of a close pair is grouped',h1.includes('class="cc-b cont"'));
T('pending shows a clock and "Sending…"',h1.includes('Sending…')&&h1.includes('cc-tk pend'));
T('no divider when nothing was unread',!h1.includes('New messages'));
X.setSeen(now-10*H);h1=X.cmBubbles();
T('divider before first message newer than last visit',h1.includes('New messages')&&h1.indexOf('New messages')<h1.indexOf('newest')&&h1.indexOf('New messages')>h1.indexOf('mine'));
T('list time: Now for pending last, short for older',X.cmShort(m('z','g',2*864e5,'x')).length>2&&X.cmShort({createdAt:null})==='Now');
ctx.msgs=[m('a','g',5*H,'hello there')];T('list shows conversation',X.cmConvList().includes('Grace'));
X.setQ('zzz');T('search with no match',X.cmConvList().includes('No conversations match'));X.setQ('hello');T('search matches message text',X.cmConvList().includes('Grace'));
T('send never writes keys the rules forbid',/add\(\{from:U\.uid,fromName:me\.name,to,toName:nm,body:t\.slice\(0,500\),createdAt:TS\(\)\}\)/.test(src));
// voice notes and attachments
const URL1='https://firebasestorage.googleapis.com/v0/b/x/o/a?alt=media';
const au=X.cmBody({kind:'audio',fileUrl:URL1,duration:75,body:''});
T('voice note renders an audio player with its length',au.includes('<audio controls')&&au.includes('1:15'));
const pdf=X.cmBody({kind:'file',fileUrl:URL1,fileName:'List.pdf',fileType:'application/pdf',fileSize:2048,body:'see this'});
T('file renders a download card with type, size and caption',pdf.includes('class="cc-file"')&&pdf.includes('PDF')&&pdf.includes('2 KB')&&pdf.includes('see this'));
T('photo renders inline',X.cmBody({kind:'file',fileUrl:URL1,fileName:'a.png',fileType:'image/png',fileSize:9,body:''}).includes('<img'));
const evil=X.cmBody({kind:'file',fileUrl:'javascript:alert(1)',fileName:'x',fileType:'application/pdf',fileSize:1,body:''});
T('a link outside Firebase Storage is never used',!evil.includes('javascript:')&&!evil.includes('<a '));
T('list previews',X.cmPrev({kind:'audio',duration:5})==='🎤 Voice message (0:05)'&&X.cmPrev({kind:'file',fileName:'List.pdf',fileType:'application/pdf'})==='📎 List.pdf'&&X.cmPrev({kind:'file',fileType:'image/png'})==='📷 Photo'&&X.cmPrev({body:'hi'})==='hi');
X.setQ('');ctx.msgs=[m('v','g',5*H,'',{kind:'audio',fileUrl:URL1,duration:3})];T('a voice-only message shows in the list',X.cmConvList().includes('Voice message'));
ctx.msgs=[m('1','g',5*H,'in'),m('2','me',4*H,'out')];const q=X.cmBubbles();T('sent and received bubbles have different classes',q.includes('class="cc-b"')&&q.includes('class="cc-b me"'));
// draft per conversation; what the rules allow
T('composer keeps a draft per conversation',/cmDr\[cmThread\]=el\.value/.test(src));
T('send writes only keys the rules allow',/add\(\{from:U\.uid,fromName:me\.name,to,toName:nm,body:t\.slice\(0,500\),createdAt:TS\(\)\}\)/.test(src)&&/d=\{from:U\.uid,fromName:me\.name,to,toName:nm,body:cap,createdAt:TS\(\),kind:a\.kind,fileUrl:'db:'\+ref\.id,filePath:'msgFiles\/'\+ref\.id,fileName:a\.name\.slice\(0,150\),fileType:a\.type,fileSize:bytes\.length\}/.test(src));
T('uploads are recorded against the sender',/ref\.set\(\{from:U\.uid,to,/.test(src));
console.log(ok+' passed, '+bad+' failed');process.exit(bad?1:0);
