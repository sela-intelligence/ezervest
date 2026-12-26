// Simulated check of the message tick logic in js/community.js (no Firebase needed). Run: node tools/ticks-check.js
const fs=require('fs'),vm=require('vm');
const src=fs.readFileSync(__dirname+'/../js/community.js','utf8');
const a=src.indexOf('function cmTick'),b=src.indexOf('function cmMsgRedraw');
const code=src.slice(a,b);
const batches=[];
const ctx={U:{uid:'ann'},me:{role:'member'},cmCanSocial:()=>true,cmCanMsg:()=>true,tab:'com',cmTab:'home',cmThread:'',document:{hidden:false},TS:()=>'TS',console,
 db:{batch:()=>{const ups=[];const bt={update:(ref,u)=>{ups.push([ref.id,u])},commit:()=>{batches.push(ups);return Promise.resolve()}};return bt},collection:()=>({doc:id=>({id})})}};
vm.createContext(ctx);vm.runInContext(code+'\nthis.X={cmTick,cmReceipts,setTo:v=>{cmMsgTo=v},rc:cmRcpt};',ctx);
const X=ctx.X;let ok=0,bad=0;const T=(n,c)=>{c?ok++:(bad++,console.log('FAIL',n))};
T('one grey tick when sent',/class="cc-tk sent"/.test(X.cmTick({}))&&(X.cmTick({}).match(/<path/g)||[]).length===1);
T('two gold ticks when delivered',/class="cc-tk delivered"/.test(X.cmTick({deliveredAt:1}))&&(X.cmTick({deliveredAt:1}).match(/<path/g)||[]).length===2);
T('blue when read',/class="cc-tk read"/.test(X.cmTick({deliveredAt:1,readAt:2})));
T('read wins even without deliveredAt',/class="cc-tk read"/.test(X.cmTick({readAt:2})));
// recipient online, thread closed -> delivered only
X.setTo([{id:'m1',from:'bob',to:'ann'},{id:'m2',from:'bob',to:'ann',deliveredAt:1}]);
X.cmReceipts();
T('delivered written only for undelivered',batches.length===1&&batches[0].length===1&&batches[0][0][0]==='m1'&&Object.keys(batches[0][0][1]).join()==='deliveredAt');
X.cmReceipts();
T('no repeated write',batches.length===1);
// open the thread with bob
ctx.tab='com';ctx.cmTab='msg';ctx.cmThread='bob';
X.setTo([{id:'m1',from:'bob',to:'ann'},{id:'m2',from:'bob',to:'ann',deliveredAt:1},{id:'m3',from:'bob',to:'ann'},{id:'m4',from:'eve',to:'ann',deliveredAt:1}]);
X.cmReceipts();
const w=Object.fromEntries(batches[1]);
T('read for open thread only',!!w.m1&&!!w.m2&&!!w.m3&&!w.m4);
T('m1 (delivery in flight) gets readAt only, no duplicate deliveredAt',Object.keys(w.m1).join()==='readAt');
T('m3 never delivered gets both',Object.keys(w.m3).sort().join()==='deliveredAt,readAt');
T('m2 already delivered gets readAt only',Object.keys(w.m2).join()==='readAt');
// hidden page: no read
ctx.document.hidden=true;X.setTo([{id:'m9',from:'bob',to:'ann',deliveredAt:1}]);const n=batches.length;X.cmReceipts();
T('hidden page does not mark read',batches.length===n);
console.log(ok+' passed, '+bad+' failed');process.exit(bad?1:0);
