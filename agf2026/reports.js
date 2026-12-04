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
function choices(parent, caption, options, select, className){
  const field=element('fieldset',undefined,className);
  field.append(element('legend',caption));
  const group=element('div',undefined,'reportChoices');
  const buttons=options.map(([value,label])=>{
    const button=element('button',label,'reportChoice');
    button.type='button';button.value=String(value);button.setAttribute('aria-pressed','false');
    button.onclick=()=>{mark(value);select(value)};
    group.append(button);return button;
  });
  function mark(value){for(const b of buttons)b.setAttribute('aria-pressed',String(b.value===String(value)))}
  field.append(group);parent.append(field);return mark;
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
      const name=r.kind==='note'?r.text:targets(r.booth,this.day,r.kind)[r.target];
      if(!name)continue;
      const li=element('li'),head=element('strong',r.kind==='wait'?'대기 '+r.value+'분':kinds[r.kind]);
      if(r.kind==='stock'||r.kind==='event')head.className='reportAlert';
      if(!this.booth){const a=element('a',r.booth+' '+boothNames.get(r.booth));a.href='#booth/'+r.booth;li.append(a);}
      li.append(head,element('span',name),element('small',clock.format(r.last)+' · 제보 '+r.count+'건'+(r.kind==='wait'?' · 중앙값':'')));
      this.list.append(li);
    }
    if(this.ids.size&&!this.list.children.length)this.list.append(element('li',this.data?'최근 1시간에 표시할 제보가 없어요.':online&&reportsUrl&&!this.failed?'제보를 불러오는 중…':'받아 둔 제보가 없어요.','reportEmpty'));
    if(this.send)this.send.disabled=!this.valid?.()||this.sending||!online||!reportsUrl||eventDay(now)!==this.day;
    if(this.hint)this.hint.textContent=eventDay(now)!==this.day?'선택한 날짜의 행사 당일에 제보할 수 있어요.':!online?'인터넷에 연결하면 제보할 수 있어요.':'';
  }
  makeForm(){
    const form=element('form'),fields=element('fieldset'),body=element('div',undefined,'reportBody');
    const actions=element('div',undefined,'reportActions'),result=element('p','','minor');
    const state={kind:null,target:0,minutes:15,text:''};
    let input;
    this.hint=element('p','','minor');
    this.send=element('button','제보 등록','primary');this.send.type='submit';
    result.setAttribute('role','status');
    actions.append(this.send);body.hidden=actions.hidden=true;
    const redrawValidity=()=>{
      this.ticket=null;
      this.paint();
    };
    this.valid=()=>Boolean(state.kind) && (state.kind==='note'?Boolean(state.text.trim()):
      state.kind==='wait'?Boolean(input?.value)&&input.validity.valid:true);
    const chooseType=(kind,focus=true)=>{
      state.kind=kind;state.target=0;this.setAttribute('data-editing','');
      result.textContent='';body.replaceChildren();body.hidden=actions.hidden=false;
      if(kind==='note'){
        const label=element('label','현장 상황');
        input=element('textarea');input.name='text';input.maxLength=120;input.rows=3;input.required=true;
        input.placeholder='예: 시연 대기 줄이 부스 오른쪽으로 옮겨졌어요.';
        input.value=state.text;
        const meta=element('div',undefined,'reportTextMeta');
        const count=element('span',state.text.length+' / 120');
        meta.append(element('span','다른 방문자에게 공개됩니다.'),count);
        input.oninput=()=>{state.text=input.value;count.textContent=state.text.length+' / 120';redrawValidity()};
        label.append(input);body.append(label,meta);if(focus)input.focus({preventScroll:true});
      }else{
        const options=targets(this.booth,this.day,kind);
        const caption={wait:'대기 줄',stock:'품절된 굿즈',event:'마감된 이벤트'}[kind];
        const mark=choices(body,caption,options.map((text,i)=>[i,text]),value=>{state.target=value;redrawValidity()},'reportTargets');
        mark(0);
        if(kind==='wait'){
          const label=element('label','대기 시간 (분)');
          input=element('input');input.type='number';input.name='minutes';input.min='0';input.max='360';input.step='5';
          input.required=true;input.inputMode='numeric';input.value=String(state.minutes);label.append(input);
          const markTime=choices(body,'빠른 시간 선택',[0,15,30,60].map(v=>[v,v+'분']),v=>{
            state.minutes=v;input.value=String(v);redrawValidity();
          },'reportTimes');
          input.oninput=()=>{state.minutes=input.value;markTime(input.value);redrawValidity()};
          markTime(input.value);body.append(label);
        }
      }
      redrawValidity();
    };
    choices(fields,'현장 상황 제보하기',Object.entries(kinds),chooseType,'reportKinds');
    fields.append(body,actions);form.append(fields,this.hint,result);this.append(form);
    form.onsubmit=async e=>{
      e.preventDefault();
      if(this.send.disabled)return;
      if(!this.ticket){
        this.ticket={id:crypto.randomUUID(),booth:this.booth,day:this.day,kind:state.kind,target:state.target,value:state.kind==='wait'?Number(state.minutes):0};
        if(state.kind==='note')this.ticket.text=state.text.trim();
      }
      this.sending=true;fields.disabled=true;this.paint();
      result.textContent='제보를 보내고 있어요…';
      try{
        await request(this.day,this.ticket);
        this.ticket=null;
        if(state.kind==='note'){state.text='';chooseType('note',false);}
        result.textContent='제보를 등록했어요.';
        await this.refresh();
      }catch(err){result.textContent=err.message==='busy'?'제보가 몰리고 있어요. 잠시 후 다시 눌러 주세요.':'등록 확인을 받지 못했어요. 연결을 확인하고 다시 눌러 주세요.';}
      finally{this.sending=false;fields.disabled=false;this.paint();}
    };
  }
}
customElements.define('ota-reports',Reports);
