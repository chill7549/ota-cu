/** @OnlyCurrentDoc */
const HOUR = 3600000, MINUTE = 60000;
const KINDS = {wait:'대기 시간',stock:'굿즈 품절',event:'이벤트 접수 마감',note:'자유 입력'};
const DAYS = ['12-04 금','12-05 토','12-06 일'];

function setup() {
  const book=SpreadsheetApp.getActiveSpreadsheet();
  const rows=book.getSheetByName('제보 대상').getDataRange().getValues().slice(1);
  const props=PropertiesService.getScriptProperties();
  const options={};
  for(const [day,booth,,kind,index] of rows) {
    const key='options/'+day+'/'+booth;
    if(!options[key]) options[key]={};
    options[key][kind]=Number(index)+1;
  }
  props.setProperties(Object.fromEntries(Object.entries(options).map(([k,v])=>[k,JSON.stringify(v)])));
  if(!ScriptApp.getProjectTriggers().some(t=>t.getHandlerFunction()==='backupHourly')){
    ScriptApp.newTrigger('backupHourly').timeBased().everyMinutes(5).create();
  }
  props.setProperty('ready','1');
}

function dayAt(ms){
  const d=new Date(ms+9*HOUR).toISOString().slice(0,10);
  return ['2026-12-04','2026-12-05','2026-12-06'].includes(d)?Number(d.slice(-2)):0;
}
function json(value){return ContentService.createTextOutput(JSON.stringify(value)).setMimeType(ContentService.MimeType.JSON);}
function readBins(props) {
  return Object.entries(props).filter(([key])=>key.startsWith('bin/')).flatMap(([key,raw])=>{
    const [,slot,booth,kind,target]=key.split('/');
    if(kind==='note')return JSON.parse(raw).map(entry=>({key,slot:Number(slot),booth,kind,target:0,text:entry.text,hist:{0:1}}));
    return {key,slot:Number(slot),booth,kind,target:Number(target),hist:JSON.parse(raw)};
  });
}
function summary(bins) {
  const groups=new Map();
  for(const b of bins){
    const key=JSON.stringify([b.booth,b.kind,b.target,b.text]);
    const g=groups.get(key)||{booth:b.booth,kind:b.kind,target:b.target,last:0,count:0,hist:{}};
    g.last=Math.max(g.last,b.slot);
    if(b.kind==='note')g.text=b.text;
    for(const [v,n] of Object.entries(b.hist)){g.count+=n;g.hist[v]=(g.hist[v]||0)+n;}
    groups.set(key,g);
  }
  return Array.from(groups.values(),g=>{
    if(g.kind==='wait'){
      let total=0,low;
      for(const v of Object.keys(g.hist).map(Number).sort((a,b)=>a-b)){
        total+=g.hist[v];
        if(low===undefined && total>=Math.ceil(g.count/2))low=v;
        if(total>g.count/2){g.value=(low+v)/2;break;}
      }
    }
    delete g.hist;
    return g;
  }).sort((a,b)=>b.last-a.last||b.count-a.count);
}
function doGet(e){
  const day=Number(e.parameter.day);
  if(![4,5,6].includes(day))return json({error:'invalid'});
  const cache=CacheService.getScriptCache(),key='view/'+day;
  const hit=cache.get(key);
  if(hit)return ContentService.createTextOutput(hit).setMimeType(ContentService.MimeType.JSON);
  const props=PropertiesService.getScriptProperties().getProperties(), now=Date.now();
  if(!props.ready)return json({error:'setup'});
  const recent=summary(readBins(props).filter(b=>dayAt(b.slot)===day && b.slot>now-HOUR));
  const payload={at:now,recent};
  const text=JSON.stringify(payload);
  if(text.length<20000)cache.put(key,text,15);
  return json(payload);
}
function doPost(e){
  if(!e.postData||e.postData.length>1024)return json({error:'invalid'});
  let d;
  try{d=JSON.parse(e.postData.contents);}catch(_){return json({error:'invalid'});}
  const now=Date.now();
  if(!d || !/^[a-zA-Z0-9-]{36}$/.test(d.id||'') || !/^[A-Z][0-9]{2}$/.test(d.booth||'') ||
    !Object.prototype.hasOwnProperty.call(KINDS,d.kind) || !dayAt(now) || dayAt(now)!==d.day ||
    !Number.isInteger(d.target) || d.target<0 || !Number.isInteger(d.value) || d.value<0 ||
    d.value>360 || d.value%5!==0 || (d.kind!=='wait'&&d.value!==0))return json({error:'invalid'});
  const p=PropertiesService.getScriptProperties(), cache=CacheService.getScriptCache();
  const allowed=JSON.parse(p.getProperty('options/'+d.day+'/'+d.booth)||'{}');
  const note=d.kind==='note';
  if(!p.getProperty('ready') || (note ? !allowed.wait || d.target!==0 : !(d.target<allowed[d.kind])))return json({error:'invalid'});
  if(note){
    if(typeof d.text!=='string'||d.text.length>120)return json({error:'invalid'});
    d.text=d.text.replace(/\s+/g,' ').trim();
    if(!d.text || /[\u0000-\u001f\u007f]/.test(d.text))return json({error:'invalid'});
  }
  const lock=LockService.getScriptLock();
  if(!lock.tryLock(4000))return json({error:'busy'});
  try{
    const accepted=Date.now();
    if(dayAt(accepted)!==d.day)return json({error:'invalid'});
    const key=['bin',Math.floor(accepted/MINUTE)*MINUTE,d.booth,d.kind,d.target].join('/');
    if(cache.get('ack/'+d.id))return json({ok:true});
    const bin=JSON.parse(p.getProperty(key)||(note?'[]':'{}'));
    if(note){
      if(bin.some(entry=>entry.id===d.id))return json({ok:true});
      if(bin.length>=16)return json({error:'busy'});
      bin.push({id:d.id,text:d.text});
    }else{
      if(Object.values(bin).reduce((a,b)=>a+b,0)>=60)return json({error:'busy'});
      bin[d.value]=(bin[d.value]||0)+1;
    }
    p.setProperty(key,JSON.stringify(bin));
    cache.put('ack/'+d.id,'1',3600);
    cache.remove('view/'+d.day);
    return json({ok:true});
  }finally{lock.releaseLock();}
}

function backupHourly(){
  const store=PropertiesService.getScriptProperties();
  const all=readBins(store.getProperties());
  const now=Date.now(),current=Math.floor(now/HOUR)*HOUR;
  const periods=[...new Set(all.map(b=>Math.floor(b.slot/HOUR)*HOUR).filter(p=>p<current))].sort();
  if(!periods.length)return;
  const lock=LockService.getScriptLock();
  if(!lock.tryLock(4000))return;
  try{
    const book=SpreadsheetApp.getActiveSpreadsheet(), master=book.getSheetByName('시간별 요약');
    const dict=new Map(book.getSheetByName('제보 대상').getDataRange().getValues().slice(1)
      .map(([day,b,name,kind,index,label])=>[[day,b,kind,index].join('/'),{name,label}]));
    // Read again under the write lock, including the final submission at an hour boundary.
    const bins=readBins(store.getProperties());
    const complete=new Set(master.getLastRow()>2?master.getRange(3,1,master.getLastRow()-2,2).getValues().map(r=>String(r[0])+'/'+r[1]):[]);
    for(const period of periods){
      const day=dayAt(period),hr=new Date(period+9*HOUR).getUTCHours();
      const hourly=bins.filter(b=>b.slot>=period && b.slot<period+HOUR);
      const groups=summary(hourly);
      if(!groups.length)continue;
      const dateKey=Utilities.formatDate(new Date(period),'Asia/Seoul','yyyy-MM-dd');
      const dayTab=DAYS[day-4];
      const views=[dayTab,...new Set(groups.map(g=>g.booth))];
      for(const view of views){
        const sheet=book.getSheetByName(view),cell=sheet.getRange('A3');
        if(!cell.getFormula()){
          const col=view===dayTab?'A':'C', criterion=view===dayTab?dateKey:view;
          cell.setFormula('=IFNA(FILTER(\'시간별 요약\'!A3:H,\'시간별 요약\'!'+col+'3:'+col+'="'+criterion+'"),"")');
        }
      }
      if(!complete.has(dateKey+'/'+hr)){
        const busiest=new Map();
        for(const g of groups.filter(g=>g.kind==='wait')){
          const prior=busiest.get(g.booth);
          if(!prior || prior.count<g.count)busiest.set(g.booth,g);
        }
        const rows=groups.filter(g=>g.kind!=='wait'||busiest.get(g.booth)===g).map(g=>{
          const note=g.kind==='note';
          const opt=dict.get([day,g.booth,note?'wait':g.kind,g.target].join('/'));
          const label=note?(/^[=+@'-]/.test(g.text)?"'"+g.text:g.text):opt.label;
          return [dateKey,hr,g.booth,opt.name,KINDS[g.kind],label,g.value===undefined?'':g.value,g.count];
        });
        const first=master.getLastRow()+1;
        master.getRange(first,1,rows.length,1).setNumberFormat('@');
        master.getRange(first,1,rows.length,8).setValues(rows);
        SpreadsheetApp.flush();
      }
      for(const key of new Set(hourly.filter(b=>b.slot<=now-HOUR).map(b=>b.key)))store.deleteProperty(key);
    }
  }finally{lock.releaseLock();}
}
