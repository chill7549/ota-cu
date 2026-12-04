import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import test from 'node:test';
import vm from 'node:vm';
import {randomUUID} from 'node:crypto';

test('separate visitors share timely reports, closed hours are backed up once before cleanup',()=>{
  let now=Date.parse('2026-12-05T09:45:00+09:00');
  class Clock extends Date {static now(){return now;}}
  const data=new Map(),cached=new Map(),written=[],formulas=new Map();
  const store={getProperties:()=>Object.fromEntries(data),getProperty:k=>data.get(k),setProperty:(k,v)=>data.set(k,v),deleteProperty:k=>data.delete(k)};
  const response=s=>({text:s,setMimeType(){return this}});
  const opts=[[5,'A33','엔씨','wait',0,'부스 입장'],[5,'A33','엔씨','stock',0,'굿즈'],[5,'A33','엔씨','event',0,'무대']];
  const master={getLastRow:()=>written.length+2,getRange:(r,c,n)=>({
    getValues:()=>written.slice(0,n).map(row=>row.slice(0,2)),setNumberFormat(){},setValues:rows=>written.push(...rows)})};
  const book={getSheetByName:name=>name==='시간별 요약'?master:name==='제보 대상'?{getDataRange:()=>({getValues:()=>[[],...opts]})}:
    {getRange:()=>({getFormula:()=>formulas.get(name),setFormula:value=>formulas.set(name,value)})}};
  const api=vm.createContext({Date:Clock,PropertiesService:{getScriptProperties:()=>store},CacheService:{getScriptCache:()=>({
    get:k=>cached.get(k),put:(k,v)=>cached.set(k,v),remove:k=>cached.delete(k)})},LockService:{getScriptLock:()=>({tryLock:()=>true,releaseLock(){}})},
    SpreadsheetApp:{getActiveSpreadsheet:()=>book,flush(){}},Utilities:{formatDate:ms=>new Date(+ms+9*3600000).toISOString().slice(0,10)},
    ContentService:{createTextOutput:response,MimeType:{JSON:'json'}}});
  vm.runInContext(readFileSync(new URL('Code.gs',import.meta.url),'utf8'),api);
  data.set('ready','1');data.set('options/5/A33',JSON.stringify({wait:1,stock:1,event:1}));
  const send=(kind,value,id=randomUUID(),extra={})=>{
    const contents=JSON.stringify({kind,value,id,day:5,booth:'A33',target:0,...extra});
    return JSON.parse(api.doPost({postData:{contents,length:contents.length}}).text);
  };
  const read=day=>JSON.parse(api.doGet({parameter:{day}}).text);
  assert.equal(send('stock',0,randomUUID(),{target:1}).error,'invalid');
  assert.equal(send('stock',0,randomUUID(),{day:4}).error,'invalid');
  const id=randomUUID();
  assert.ok(send('wait',10,id).ok);assert.ok(send('wait',10,id).ok);
  assert.ok(send('wait',40).ok);send('stock',0);send('event',0);
  assert.equal(send('note',0,randomUUID(),{text:'   '}).error,'invalid');
  assert.equal(send('note',0,randomUUID(),{text:'가'.repeat(121)}).error,'invalid');
  assert.equal(send('note',0,randomUUID(),{text:'hi',booth:'Z00'}).error,'invalid');
  const note={text:' =운영   안내 '},noteId=randomUUID();
  assert.ok(send('note',0,noteId,note).ok);assert.ok(send('note',0,noteId,note).ok);
  assert.ok(send('note',0,randomUUID(),note).ok);
  assert.ok(send('note',0,randomUUID(),{text:'다른 줄'}).ok);
  assert.deepEqual(read(5).recent.map(r=>[r.kind,r.count,r.value]),[['wait',2,25],['note',2,undefined],['stock',1,undefined],['event',1,undefined],['note',1,undefined]]);
  assert.equal(read(5).recent.find(r=>r.kind==='note').text,'=운영 안내');
  assert.equal(read(4).recent.length,0);
  now=Date.parse('2026-12-05T10:05:00+09:00');
  api.backupHourly();api.backupHourly();
  assert.equal(written.length,5);assert.equal(written[0][6],25);
  assert.ok(written.some(r=>r[4]==='자유 입력'&&r[5]==="'=운영 안내"&&r[7]===2));
  assert.ok(formulas.has('12-05 토') && formulas.has('A33'));
  now=Date.parse('2026-12-05T10:50:00+09:00');cached.clear();
  assert.equal(read(5).recent.length,0);
  api.backupHourly();
  assert.equal([...data.keys()].filter(k=>k.startsWith('bin/')).length,0);
  assert.equal(written.length,5);
});
