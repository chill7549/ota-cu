import {boothNames,eventDay,kinds,targets} from './report-options.js';
import {reportsUrl} from './reports-config.js';
const clock=new Intl.DateTimeFormat('ko-KR',{timeZone:'Asia/Seoul',hour:'2-digit',minute:'2-digit',hour12:false});
const cacheKey=day=>'otaqu.reports.v1.'+day;
function element(tag,text,className){
  const el=document.createElement(tag);
  if(text!==undefined)el.textContent=text;
  if(className)el.className=className;
  return el;
}
function selectField(form,label,name,options){
  const field=element('label',label),select=document.createElement('select');
  select.name=name;
  for(const [value,text] of options)select.add(new Option(text,value));
  field.append(select);form.append(field);
  return select;
}
function cache(day){try{return JSON.parse(localStorage.getItem(cacheKey(day)))}catch{return null}}
async function request(day,report){
  const url=new URL(reportsUrl,location.href);
  url.searchParams.set('day',day);
  const abort=new AbortController(),timeout=setTimeout(()=>abort.abort(),18000);
  try{
    const response=await fetch(url,{method:report?'POST':'GET',body:report?JSON.stringify(report):undefined,
      credentials:'omit',cache:'no-store',referrerPolicy:'no-referrer',signal:abort.signal});
    if(!response.ok)throw Error('network');
    const data=await response.json();
    if(data.error)throw Error(data.error);
    if(report?!data.ok:!Array.isArray(data.recent)||!Number.isFinite(data.at))throw Error('network');
    return data;
  }finally{clearTimeout(timeout);}
}
class Reports extends HTMLElement{
  connectedCallback(){
    this.day=Number(this.getAttribute('day'));
    this.booth=this.getAttribute('booth');
    this.ids=new Set(this.booth?[this.booth]:(this.getAttribute('favorites')||'').split(',').filter(Boolean));
    this.data=cache(this.day);
    this.className='reportPanel section';
    const title=element('h2',this.booth?'현장 제보':'찜한 부스의 최신 제보');
    this.status=element('p','','minor');
    this.list=element('ul',undefined,'reportList');
    this.replaceChildren(title,this.status,this.list);
    this.pending=false;
    this.redraw=()=>{this.paint();if(navigator.onLine&&!document.hidden)this.refresh()};
    if(this.booth)this.makeForm();
    this.paint();this.refresh();
    this.timer=setInterval(this.redraw,30000);
    window.addEventListener('online',this.redraw);
    window.addEventListener('offline',this.redraw);
    document.addEventListener('visibilitychange',this.redraw);
  }
  disconnectedCallback(){
    clearInterval(this.timer);
    window.removeEventListener('online',this.redraw);window.removeEventListener('offline',this.redraw);
    document.removeEventListener('visibilitychange',this.redraw);
  }
  async refresh(){
    if(!this.ids.size||!reportsUrl||this.pending||!navigator.onLine||document.hidden)return;
    this.pending=true;
    try{
      const response=await request(this.day);
      this.data=response;this.failed=false;
      try{localStorage.setItem(cacheKey(this.day),JSON.stringify(response))}catch{}
    }catch{this.failed=true}
    finally{this.pending=false;if(this.isConnected)this.paint();}
  }
  paint(){
    const online=navigator.onLine,now=Date.now();
    const when=this.data?.at?' · 마지막 수신 '+clock.format(this.data.at):'';
    this.status.textContent=!this.ids.size?'이 날짜에 찜한 부스를 지도에서 추가하세요.':!reportsUrl?'제보 서버 연결 준비 중':!online?'오프라인'+when:this.failed?'연결 지연'+when:'최근 1시간 · 방문자 제보'+when;
    this.list.replaceChildren();
    for(const r of this.data?.recent||[]){
      if(!this.ids.has(r.booth)||!Object.hasOwn(kinds,r.kind)||r.last<=now-3600000||eventDay(r.last)!==this.day)continue;
      const name=targets(r.booth,this.day,r.kind)[r.target];
      if(!name)continue;
      const li=element('li'),head=element('strong',r.kind==='wait'?'대기 '+r.value+'분':kinds[r.kind]);
      if(!this.booth){const a=element('a',r.booth+' '+boothNames.get(r.booth));a.href='#booth/'+r.booth;li.append(a);}
      li.append(head,element('span',name),element('small',clock.format(r.last)+' · 제보 '+r.count+'건'+(r.kind==='wait'?' · 중앙값':'')));
      this.list.append(li);
    }
    if(this.ids.size&&!this.list.children.length)this.list.append(element('li',this.data?'최근 1시간에 표시할 제보가 없어요.':online&&reportsUrl&&!this.failed?'제보를 불러오는 중…':'받아 둔 제보가 없어요.','reportEmpty'));
    if(this.send)this.send.disabled=this.sending||!online||!reportsUrl||eventDay(now)!==this.day;
    if(this.hint)this.hint.textContent=eventDay(now)!==this.day?'선택한 날짜의 행사 당일에 제보할 수 있어요.':!online?'인터넷에 연결하면 제보할 수 있어요.':'지금 현장에서 확인한 내용을 선택해 주세요.';
  }
  makeForm(){
    const details=document.createElement('details'),form=document.createElement('form');
    details.append(element('summary','현장 상황 제보하기'),form);
    this.hint=element('p','','minor');form.append(this.hint);
    const type=selectField(form,'제보 유형','kind',Object.entries(kinds));
    const target=selectField(form,'대상','target',[]);
    const value=selectField(form,'대기 시간','value',Array.from({length:73},(_,i)=>[i*5,i*5+'분']));
    const change=()=>{
      target.replaceChildren(...targets(this.booth,this.day,type.value).map((t,i)=>new Option(t,i)));
      value.parentElement.hidden=type.value!=='wait';value.value='15';this.ticket=null;
    };
    change();type.onchange=change;form.oninput=()=>{this.ticket=null;};
    this.send=element('button','제보 등록','primary');this.send.type='submit';
    const result=element('p','','minor');result.setAttribute('role','status');
    form.append(this.send,result);this.append(details);
    form.onsubmit=async e=>{
      e.preventDefault();
      if(this.send.disabled)return;
      if(!this.ticket)this.ticket={id:crypto.randomUUID(),booth:this.booth,day:this.day,kind:type.value,target:Number(target.value),value:type.value==='wait'?Number(value.value):0};
      this.sending=true;this.paint();type.disabled=target.disabled=value.disabled=true;
      result.textContent='제보를 보내고 있어요…';
      try{
        await request(this.day,this.ticket);
        this.ticket=null;result.textContent='제보를 등록했어요.';
        await this.refresh();
      }catch{result.textContent='등록 확인을 받지 못했어요. 연결을 확인하고 다시 눌러 주세요.';}
      finally{this.sending=false;type.disabled=target.disabled=value.disabled=false;this.paint();}
    };
  }
}
customElements.define('ota-reports',Reports);
