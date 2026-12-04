import './stage-data.js';

const {performances, stageRoom, instant, makeCalendar} = globalThis.agfStageCalendar;
const escapeText = value => String(value||'').replace(/[&<>"]/g, c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const selectedShows = (day, ids) => performances.filter(s=>s.day===day && ids.includes(s.id));

export function stagePage(day, ids, days) {
  const today=performances.filter(s=>s.day===day).sort((a,b)=>a.start.localeCompare(b.start)||b.stage.localeCompare(a.stage));
  const rows=today.map(s=>'<label class="stageRow"><input type="checkbox" data-show="'+s.id+'" '+(ids.includes(s.id)?'checked':'')+'><span><small>'+s.start+'–'+s.end+' · '+stageRoom(s)+'</small><strong>'+escapeText(s.name)+'</strong>'+(s.guests?'<span>'+escapeText(s.guests)+'</span>':'')+'</span></label>').join('');
  return '<a class="back" href="#home">‹ 내 방문</a><h1>스테이지 시간표</h1>'+days+
    '<p class="lede">보고 싶은 공연을 체크하세요. 앱을 보고 있으면 시작 10분 전에 화면으로 알려드려요.</p>'+
    '<div id="calendarActions"></div><div class="stageList">'+rows+'</div>'+
    '<p class="note">한국 시간 · 12월 4일 공식 편성 확인. '+(day===4?'금요일은 블루 스테이지만 열려요.':'같은 시각에 두 무대가 열려요. 레드 스테이지 검표는 공연 30분 전부터 시작해요.')+'</p>'+
    '<div class="links"><a href="https://www.agfkorea.com/stage?idx=2" target="_blank" rel="noopener">공식 블루 시간표 ↗</a><a href="https://www.agfkorea.com/stage?idx=1" target="_blank" rel="noopener">공식 레드 시간표 ↗</a></div>';
}
export function paintCalendar(day, ids) {
  const target=document.querySelector('#calendarActions');
  const shows=selectedShows(day,ids);
  if(!shows.length){target.innerHTML='<p class="note">잠금 화면 알림을 받으려면 공연을 체크한 뒤 핸드폰 캘린더에도 추가하세요.</p>';return}
  const single=s=>'assets/stages/'+s.id+'.ics';
  const href=shows.length===1?single(shows[0]):'./stage-reminders.ics?ids='+encodeURIComponent(shows.map(s=>s.id).join(','));
  target.innerHTML='<section class="panel"><h3>선택한 공연 '+shows.length+'개</h3><a id="openCalendar" class="primary subtitle" href="'+href+'">캘린더에 추가</a><p class="note">캘린더에서 추가를 완료하고 알림이 ‘10분 전’인지 확인하세요. 캘린더 알림을 허용하면 화면이 잠겨도 받을 수 있어요. 이미 추가한 일정은 캘린더에서 수정하거나 삭제하세요.</p><button id="downloadCalendar" class="bare">일정 파일 저장 (.ics)</button></section>';
  if(shows.length>1)target.querySelector('section').insertAdjacentHTML('beforeend','<details class="help"><summary>공연별로 캘린더에 추가</summary>'+shows.map(s=>'<a class="record" href="'+single(s)+'">'+s.start+' · '+escapeText(s.name)+'</a>').join('')+'</details>');
  target.querySelector('section').insertAdjacentHTML('beforeend','<details class="help"><summary>캘린더가 열리지 않을 때</summary><p>일정 파일(.ics)을 저장한 뒤 가져오기를 지원하는 캘린더에서 여세요. 아이폰에서는 Mail에 첨부된 일정 파일을 열어 추가할 수도 있어요.</p></details>');
  function download() {
    const url=URL.createObjectURL(new Blob([makeCalendar(shows)],{type:'text/calendar;charset=utf-8'}));
    const a=document.createElement('a');a.href=url;a.download='AGF-12-0'+day+'.ics';document.body.append(a);a.click();a.remove();
    setTimeout(()=>URL.revokeObjectURL(url),60000);
  }
  target.querySelector('#downloadCalendar').onclick=download;
  target.querySelector('#openCalendar').onclick=e=>{
    if(shows.length>1&&!navigator.serviceWorker?.controller){e.preventDefault();download();}
  };
}

export function checkReminders(visits, now=Date.now()) {
  if(document.visibilityState!=='visible')return false;
  const panel=document.querySelector('#stageAlert');
  const list=panel.querySelector('ul');
  for(const item of list.children.length ? [...list.children] : []){
    const v=visits[item.dataset.day];
    if(now>=Number(item.dataset.start)||!v.shows.includes(item.dataset.id))item.remove();
  }
  panel.hidden=!list.children.length;
  const due=performances.filter(s=>{
    const v=visits[s.day],remaining=instant(s,s.start)-now;
    return v.shows.includes(s.id)&&!v.notified.includes(s.id)&&remaining>0&&remaining<=600000;
  });
  if(!due.length)return false;
  for(const s of due){
    const item=document.createElement('li');
    item.dataset.day=s.day;item.dataset.start=instant(s,s.start);item.dataset.id=s.id;
    item.textContent=s.start+' '+stageRoom(s)+' · '+s.name;list.append(item);
    visits[s.day].notified.push(s.id);
  }
  panel.hidden=false;
  panel.querySelector('button').onclick=()=>{panel.hidden=true;list.replaceChildren()};
  return true;
}
