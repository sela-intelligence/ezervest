process.env.TZ='Africa/Kampala';
const fs=require('fs'),assert=require('assert');
const src=fs.readFileSync(__dirname+'/../js/state.js','utf8').match(/^function ymd\(d\).*$/m)[0];
const ymd=new Function(src+';return ymd')();
assert.strictEqual(ymd(new Date(2027,2,15)),'2027-03-15');
assert.strictEqual(ymd(new Date('2026-12-31T22:00:00Z')),'2027-01-01');
for(const f of ['member','noticeboard','shared','state'])assert(!/(st|en|new Date\(\))\.toISOString\(\)\.slice\(0,10\)/.test(fs.readFileSync(__dirname+'/../js/'+f+'.js','utf8')),f);
console.log('date-check: passed');
