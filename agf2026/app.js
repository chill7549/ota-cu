import {loadCatalog,dayStatus} from './gallery.js';
import {booths} from './booths.js';
import {program} from './program.js';
import {fieldTips} from './field-tips.js';
import {salesFor,salesSearchText} from './sales.js';
import './contact.js';
import './reports.js';
import {mapPanel,mountMap,unmountMap} from './map.js';
import {diningDestination,diningRoutePage} from './dining-route.js';
import {openOrderEditor} from './order-editor.js';
import {backupPanel} from './backup.js';
import {stagePage,paintCalendar,checkReminders} from './stages.js';
import {entryPage,foodPage,restaurantPage,food,flavors,external,gateGuide} from './guide.js';
const app=document.querySelector('#app'),byId=new Map(booths.map(b=>[b.id,b]));
const key='ota-cu.agf26.visits.v1';
let state={};try{state=JSON.parse(localStorage.getItem(key))||{}}catch{}
const eventDays=[4,5,6], weekdays={4:'금',5:'토',6:'일'}, weekdaysEn={4:'FRI',5:'SAT',6:'SUN'};
const dateParts=Object.fromEntries(new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Seoul',year:'numeric',month:'numeric',day:'numeric'}).formatToParts(new Date()).map(({type,value})=>[type,Number(value)]));
const seoulDay=dateParts.year===2026&&dateParts.month===12?dateParts.day:0;
let day=eventDays.includes(state.day)?state.day:(eventDays.includes(seoulDay)?seoulDay:4);
const visits=state.visits&&typeof state.visits==='object'?state.visits:{};
function reconcileOrder(order,favorites){
 if(!Array.isArray(order)||!favorites.length)return null;
 return [...new Set([...order.filter(id=>favorites.includes(id)),...favorites])];
}
for(const d of eventDays){
 const old=visits[d]||{};
 visits[d]={fav:Array.isArray(old.fav)?old.fav.filter(id=>byId.has(id)):[],ticket:flavors[old.ticket]&&(d!==4||old.ticket!=='reentry')?old.ticket:'normal',minutes:[30,60,90].includes(old.minutes)?old.minutes:30,start:old.start&&Number.isFinite(old.start.x)&&Number.isFinite(old.start.y)?old.start:null};
 visits[d].foodOrigin=byId.has(old.foodOrigin)?old.foodOrigin:null;
 visits[d].order=reconcileOrder(old.order,visits[d].fav);
 visits[d].shows=Array.isArray(old.shows)?old.shows:[];
 visits[d].notified=Array.isArray(old.notified)?old.notified:[];
}
const visit=()=>visits[day];
function persist(){try{localStorage.setItem(key,JSON.stringify({day,visits}))}catch{notify('기기 저장 공간을 확인해 주세요. 방문 설정은 이번 실행에만 유지돼요.')}}
function restoreBackup(backup){
 const updated={};
 for(const d of eventDays)updated[d]={...visits[d],...backup.visits[d]};
 localStorage.setItem(key,JSON.stringify({day:backup.day,visits:updated}));
 Object.assign(visits,updated);
 day=backup.day;
 render();
 pollStage();
 document.querySelector('#personalBackup [data-message]').textContent='금·토·일 방문 기록을 이 핸드폰에 복원했어요.';
 document.querySelector('#personalBackup [data-import]').focus();
}
let timer;
function notify(text){
 const t=document.querySelector('#toast');t.textContent=text;t.classList.add('show');
 clearTimeout(timer);timer=setTimeout(()=>t.classList.remove('show'),3200);
}
const paths={home:'<path d="m3 10 9-7 9 7v10h-6v-6H9v6H3z"/>',map:'<path d="m2 5 7-3 6 3 7-3v17l-7 3-6-3-7 3zM9 2v17m6-14v17"/>',food:'<path d="M4 3v6c0 4 6 4 6 0V3M7 3v18m10 0V3c-5 3-5 10 0 10"/>',pin:'<path d="M19 10c0 5-7 11-7 11S5 15 5 10a7 7 0 1 1 14 0Z"/><circle cx="12" cy="10" r="2"/>',ticket:'<path d="M3 6h18v4a2 2 0 0 0 0 4v4H3v-4a2 2 0 0 0 0-4zM15 7v3m0 4v3"/>',search:'<circle cx="10" cy="10" r="7"/><path d="m15 15 6 6"/>'};
const icon=n=>'<svg aria-hidden="true" class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round">'+paths[n]+'</svg>';
const esc=str=>String(str??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const days=()=>'<div class="days" aria-label="방문 날짜">'+eventDays.map(d=>'<button data-day="'+d+'" aria-pressed="'+(day===d)+'">12.0'+d+' '+weekdays[d]+'</button>').join('')+'</div>';
const boothPhotos=new Map();
function hasPhoto(id,kind) {
 return (boothPhotos.get(id)||[]).some(item=>dayStatus(item,day)!=='other' && (!kind||item.kind===kind));
}
const info=id=>program[id]||{goods:[],events:[],sources:[]};
function announcedSales(id){
 const groups=salesFor(id,day);
 if(!groups.length)return '';
 return '<section class="section"><h2>판매 안내</h2><p class="minor">참가사 공지 기준 · 당일 재고와 가격은 현장에서 확인해 주세요.</p>'+groups.map(group=>'<div class="saleGroup"><h3>'+esc(group.zone)+'</h3><ul>'+group.items.map(item=>'<li>'+esc(item)+'</li>').join('')+'</ul>'+(group.note?'<p class="minor">'+esc(group.note)+'</p>':'')+external(group.source,'참가사 공지')+'</div>').join('')+'</section>';
}
const activeEvents=id=>info(id).events.filter(e=>e.days.includes(day));
const dayLabel=()=>weekdays[day]+'요일';
const row=(b,sub)=>'<a class="record" href="#booth/'+b.id+'"><b class="code">'+b.id+'</b><span><strong>'+esc(b.name)+'</strong><small>'+esc(sub||b.aliases||'부스 상세 보기')+'</small></span></a>';
let page,selectedId='A33',query='',filter='전체',saved=false,saveText='기기 저장 상태 확인 중…',working=false;
function storageSection(){
 return '<div class="heading"><h2>핸드폰에 저장</h2><span class="minor"><i class="statusDot '+(saved?'ready':'')+'"></i>'+(saved?'준비 완료':'현장 자료')+'</span></div><div class="panel"><h3>금·토·일 오프라인 팩</h3><p class="saveLine">공식 지도 · 107개 부스 · 굿즈와 보상 이미지 · 도보 통로</p><p class="saveState" role="status">'+esc(saveText)+'</p><button class="secondary wide" id="savePack" '+(working?'disabled':'')+'>'+(working?'준비 중…':saved?'저장 상태 다시 확인':'현장 자료 저장')+'</button></div><details class="help"><summary>아이폰·안드로이드 홈 화면에 추가하는 방법</summary><p><strong>아이폰</strong> · Safari에서 공유 → 홈 화면에 추가 → 추가를 누르세요. ‘웹 앱으로 열기’가 보이면 켜세요.</p><p><strong>안드로이드</strong> · Chrome에서 ⋮ → 설치 및 바로가기 만들기 → 설치를 누르세요. 버전에 따라 ‘앱 설치’ 또는 ‘홈 화면에 추가’로 표시돼요.</p><p>두 기기 모두 홈 화면의 오타큐를 온라인에서 열고 ‘오프라인 사용 가능’을 확인하세요. 다시 설치할 때는 기존 아이콘에서 먼저 내 방문 기록을 백업하세요.</p></details>';
}
function paintStorage(){
 const el=document.querySelector('#offline');if(el){const open=el.querySelector('details')?.open;el.innerHTML=storageSection();el.querySelector('details').open=!!open}
}
let reg;
function askWorker(worker,command){return new Promise((resolve,reject)=>{
 const ch=new MessageChannel();const finish=()=>{clearTimeout(timeout);ch.port1.close()};
 const timeout=setTimeout(()=>{finish();reject(Error('시간 초과'))},command==='SAVE'?90000:8000);
 ch.port1.onmessage=e=>{finish();resolve(e.data)};worker.postMessage(command,[ch.port2]);
})}
async function prepare(command='STATUS'){
 if(working)return;
 working=true;saved=false;saveText='지도와 현장 자료를 확인하고 있어요…';paintStorage();
 try{
   if(!isSecureContext||!('serviceWorker' in navigator))throw Error('오프라인으로 저장하려면 Safari 또는 Chrome에서 오타큐의 HTTPS 주소를 열어 주세요.');
   reg=await navigator.serviceWorker.getRegistration('./');
   if(reg?.scope!==new URL('./',location.href).href)reg=null;
   if(!reg||!reg.active||navigator.onLine)reg=await navigator.serviceWorker.register('./sw.js',{scope:'./'});
   const worker=reg.installing||reg.waiting||reg.active;
   if(!worker)throw Error('서비스 워커를 다시 준비해 주세요.');
   if(worker.state!=='activated')await new Promise((resolve,reject)=>{
     let timeout;
     const check=()=>{if(worker.state==='activated'||worker.state==='redundant'){clearTimeout(timeout);worker.removeEventListener('statechange',check);worker.state==='activated'?resolve():reject(Error('파일을 모두 받지 못했어요. 인터넷 연결 후 다시 저장해 주세요.'))}};
     timeout=setTimeout(()=>{worker.removeEventListener('statechange',check);reject(Error('연결을 확인하고 다시 저장해 주세요.'))},180000);
     worker.addEventListener('statechange',check);check();
   });
   const pack=await askWorker(reg.active||worker,command);
   saved=!!pack.ready;saveText=saved?'오프라인 사용 가능 · 자료 '+pack.count+'개 저장됨':'일부 자료가 없어요. 인터넷에 연결한 뒤 다시 저장해 주세요.';
 }catch(e){saveText=e.message&&e.message.match(/[가-힣]/)?e.message:'인터넷 연결과 저장 공간을 확인한 뒤 다시 저장해 주세요.'}
 working=false;paintStorage();
}
const homeHeading = `<div class="homeHeading"><h1>나의 AGF</h1>
 <button type="button" class="shareQr" aria-label="오타큐 웹앱 QR 코드 확대" aria-haspopup="dialog" aria-controls="webQr">
 <img src="assets/otaqu-web-qr.png" width="54" height="54" alt=""><span>QR 확대</span></button></div>
 <dialog id="webQr" aria-labelledby="webQrTitle"><h2 id="webQrTitle">오타큐 웹앱 QR 코드</h2>
 <img src="assets/otaqu-web-qr.png" width="564" height="564" alt="오타큐 정식 웹앱 주소를 담은 QR 코드">
 <p>다른 핸드폰의 카메라로 스캔하세요.</p><button type="button" class="secondary" autofocus>닫기</button></dialog>`;
function home(){
 const v=visit(),t=flavors[v.ticket];
 return homeHeading+days()+'<section class="ticket"><div class="copy"><strong>AGF<span>2026</span></strong><b>킨텍스 제1전시장 · 1–5홀</b></div><img alt="" src="assets/visitor.webp"><div class="stub">12.0'+day+' / '+weekdaysEn[day]+'</div></section><a class="rowlink" href="#entry"><span class="iconTile">'+icon('ticket')+'</span><span><strong>입장 안내</strong><small>'+t.label+' · '+t.time+' 입장</small></span><b class="push">›</b></a><official-gallery preview day="'+day+'"></official-gallery><div class="homeGrid"><section class="section"><div class="heading"><h2>찜한 부스</h2><span class="minor">'+dayLabel()+' · '+v.fav.length+'곳</span></div><div class="list">'+(v.fav.length?v.fav.map(id=>row(byId.get(id),'상세 정보와 길찾기')).join(''):'<p class="empty">가고 싶은 부스에서 ‘찜하기’를 누르면 여기에 모여요.</p>')+'</div><a class="primary wide subtitle" href="#map">'+icon('map')+'부스 지도 열기</a></section><section id="offline" class="section">'+storageSection()+'</section></div>';
}
const favoriteLabel=pressed=>pressed?'♥ 찜 해제':'♡ 찜하기';
function favoriteButton(id){
 const pressed=visit().fav.includes(id);
 return '<button type="button" class="tagBtn" data-fav="'+id+'" aria-pressed="'+pressed+'">'+favoriteLabel(pressed)+'</button>';
}
function favorites(button){
 const id=button.dataset.fav;
 const fav=visit().fav,idx=fav.indexOf(id);if(idx>=0)fav.splice(idx,1);else fav.push(id);
 visit().order=reconcileOrder(visit().order,fav);
 persist();
 const pressed=idx<0;
 button.setAttribute('aria-pressed',String(pressed));
 button.textContent=favoriteLabel(pressed);
 if(page==='map'){
  app.querySelector('.tourLink span').textContent=tourCount();
  if(filter==='찜한 부스')results();
 }
 notify(dayLabel()+(pressed?' 방문 목록에 담았어요.':' 목록에서 뺐어요.'));
}
function fieldAdvice(id){
 const data=fieldTips[id];
 if(!data)return '';
 const sourceLinks=sources=>sources?.length?'<div class="fieldTipSources">'+sources.map(([label,url])=>external(url,esc(label))).join('')+'</div>':'';
 const block=(item,label,kind)=>'<div class="fieldTip '+kind+'"><h3>'+esc(label)+'</h3><p>'+esc(item.text)+'</p>'+sourceLinks(item.sources)+'</div>';
 const dayTip=data.days?.[day];
 const upcoming=day===4?Object.entries(data.days||{}):dayTip?[[day,dayTip]]:[];
 return '<section class="fieldAdvice" aria-label="첫날 현장 기록과 주말 방문 팁">'+
  '<h2>2·3일차 방문 팁</h2>'+
  block(data.weekend,'토·일 공통','tipPlan')+
  upcoming.map(([date,item])=>block(item,'12/'+date+' '+weekdays[date]+'요일','tipPlan')).join('')+
  '<details class="tipHistory" open><summary>1일차 현장 기록 · 12/4 금요일</summary>'+
  data.reports.map(item=>block(item,item.kind,'tipReport')).join('')+'</details>'+
  '<p class="minor">첫날 기록은 실시간 재고·대기 정보가 아니에요.</p></section>';
}
function foodFromBooth(b){
 return '<button type="button" class="secondary" data-food-from="'+b.id+'">여기서 먹거리 찾기</button>';
}
const reportsFor=id=>'<ota-reports day="'+day+'" booth="'+id+'"></ota-reports>';
function boothPage(b){
 const d=info(b.id),events=activeEvents(b.id);
 return '<a class="back" href="#map">‹ 부스 지도</a><div class="metaLine"><p class="eyebrow">킨텍스 제1전시장 / '+b.id+'</p>'+favoriteButton(b.id)+'</div><h1 class="articleTitle">'+esc(b.name)+'</h1>'+days()+'<div class="actions"><a class="primary" href="#route/'+b.id+'">'+icon('pin')+'이 부스로 길찾기</a>'+foodFromBooth(b)+'</div>'+reportsFor(b.id)+fieldAdvice(b.id)+'<official-gallery day="'+day+'" booth="'+b.id+'"></official-gallery>'+announcedSales(b.id)+'<section class="section"><h2>굿즈</h2>'+(d.goods.length?d.goods.map(s=>'<div class="infoRow">'+esc(s)+'</div>').join(''):'<p class="empty">'+(hasPhoto(b.id)?'판매·증정 조건은 위 공식 이미지에서 확인하세요.':'저장된 굿즈 안내가 없어요.')+'</p>')+'</section><section class="section"><div class="heading"><h2>현장 이벤트</h2><small>'+dayLabel()+'</small></div>'+(events.length?events.map(e=>'<div class="infoRow">'+esc(e.text)+'</div>').join(''):'<p class="empty">'+(hasPhoto(b.id,'참여 보상')?'참여 보상 조건은 위 공식 이미지에서 확인하세요.':'이날로 확인해 저장한 이벤트가 없어요.')+'</p>')+'</section><div class="sources links">'+d.sources.map(s=>external(s.url,esc(s.label))).join('')+external('https://www.agfkorea.com/event?idx=3','AGF 공식 배치도')+'</div><p class="note">12월 2일 확인 · 재고와 대기 상황은 현장에서 확인해 주세요.</p>';
}
function selectedCard(b){
 const d=info(b.id),events=activeEvents(b.id);
 const notes=(items)=>items.map(s=>'<li>'+esc(s)+'</li>').join('');
 return '<header class="fieldHeader"><span class="fieldId">'+b.id+'</span><h2>'+esc(b.name)+'</h2></header>'+
   '<div class="fieldActions">'+favoriteButton(b.id)+'<a class="fieldRoute" href="#route/'+b.id+'">'+icon('pin')+'길찾기</a>'+foodFromBooth(b)+'</div>'+
   '<p class="fieldIntro">'+esc(b.intro)+'</p>'+reportsFor(b.id)+fieldAdvice(b.id)+
   '<official-gallery field booth="'+b.id+'" day="'+day+'"></official-gallery>'+announcedSales(b.id)+
   '<details class="fieldNotes" '+(!hasPhoto(b.id)&&(events.length||d.goods.length)?'open':'')+'><summary>현장 안내 · '+dayLabel()+'</summary>'+
   (d.goods.length||events.length?'<ul>'+notes([...d.goods,...events.map(e=>e.text)])+'</ul>':'<p>이날의 추가 운영 안내는 아직 확인되지 않았어요.</p>')+'</details>'+
   '<a class="fieldMore" href="#booth/'+b.id+'">부스 상세와 출처 보기 ›</a>';
}
const norm=s=>s.toLowerCase().replace(/[\s/:_-]/g,'');
function results(){
 const matches=booths.filter(b=>norm([b.id,b.name,b.aliases,salesSearchText(b.id,day)].join(' ')).includes(norm(query))&&(filter==='전체'||filter==='굿즈'&&(info(b.id).goods.length||salesFor(b.id,day).length||hasPhoto(b.id))||filter==='이벤트'&&(activeEvents(b.id).length||hasPhoto(b.id,'참여 보상'))||filter==='찜한 부스'&&visit().fav.includes(b.id)));
 document.querySelector('#count').textContent=matches.length+'곳';
 const listSection=document.querySelector('#resultHeading').closest('section');
 const hasCriteria=Boolean(query.trim())||filter!=='전체';
 if(hasCriteria)document.querySelector('#mapCanvas').before(listSection);
 else app.append(listSection);
 document.querySelector('#list').innerHTML=matches.length?matches.map(b=>row(b,b.aliases||'킨텍스 제1전시장')).join(''):'<p class="empty">조건에 맞는 부스가 없어요. 기업명이나 부스 번호를 바꿔 보세요.</p>';
}
function mapPage(){
 return '<div class="fieldTop"><div><h1>부스 지도</h1><p>킨텍스 제1전시장 · 1–5홀</p></div>'+days()+'</div><label class="searchbox">'+icon('search')+'<input id="query" type="search" placeholder="브랜드·상품·부스 번호 검색" aria-label="브랜드, 상품 또는 부스 번호" value="'+esc(query)+'"></label><div class="filters">'+['전체','굿즈','이벤트','찜한 부스'].map(f=>'<button class="pill" data-filter="'+f+'" aria-pressed="'+(f===filter)+'">'+f+'</button>').join('')+'</div><div id="mapCanvas">'+mapPanel()+'</div><div class="mapCard" id="mapCard">'+selectedCard(byId.get(selectedId))+'</div><details class="help"><summary>공식 원본 지도와 참가사 명단</summary><div class="links">'+[['floor_1_1','전체 배치도'],['floor_2','부스 번호 지도'],['floor_3_1','참가사 명단 1'],['floor_4_1','참가사 명단 2'],['floor_5_1','참가사 명단 3']].map(([n,l])=>'<a href="assets/'+n+'.jpg" target="_blank">'+l+' ↗</a>').join('')+'</div><p>AGF 2026 조직위원회 제공 · 12월 2일 저장본</p></details><section class="section"><div class="heading"><h2 id="resultHeading">부스 목록</h2><span id="count"></span></div><div class="list" id="list"></div></section>';
}
function routePage(b){
 return '<a class="back" href="#booth/'+b.id+'">‹ 부스 상세</a><h1>부스 길찾기</h1><p class="eyebrow">12월 '+day+'일 '+dayLabel()+'</p><div class="panel"><div class="infoRow"><b>출발</b><span id="origin">'+(visit().start?'지도에서 찍은 위치':'지도에서 선택')+'</span></div><div class="infoRow"><b>도착</b><strong>'+b.id+' · '+esc(b.name)+'</strong></div></div><p class="routeInfo" id="routeText" role="status">지도를 확대하고 지금 서 있는 흰색 통로를 누르세요.</p><div id="mapCanvas">'+mapPanel(true)+'</div><p class="note">주최측 도면의 빈 통로를 따라 부스 가장자리까지 안내해요. 현장 대기줄과 임시 통제선은 현장 안내를 따라주세요.</p><div class="actions"><button class="secondary" id="resetStart">출발점 지우기</button><a class="secondary" href="#map">다른 부스 찾기</a></div>';
}
const tourCount=()=>visit().fav.length+'곳 ›';
function tourLink(){
 return '<a class="tourLink" href="#tour">'+icon('map')+'<strong>찜한 부스 동선</strong><span>'+tourCount()+'</span></a>';
}
function tourPage(){
 const top='<a class="back" href="#map">‹ 부스 지도</a><h1>찜한 부스 동선</h1>'+days();
 if(!visit().fav.length)return top+'<p class="empty">'+dayLabel()+'에 찜한 부스가 없어요. 지도에서 원하는 부스를 누른 뒤 ♡ 찜하기를 눌러 주세요.</p><a class="primary" href="#map">부스 고르기</a>';
 const {fav,order,start}=visit();
 const controls='<section class="visitOrder"><div class="heading"><h2>방문 순서</h2>'+(fav.length>1?'<button class="secondary" id="editOrder">순서 편집</button>':'')+'</div><div id="orderEditor" hidden></div><div id="orderView">'+(order?'<div class="orderMode"><b>내가 정한 순서</b><button class="bare" id="autoOrder">자동 추천으로 복귀</button></div>':'')+'<div id="tourList">'+(!start&&order?'<ol class="plannedStops">'+order.map(id=>'<li>'+id+' · '+esc(byId.get(id).name)+'</li>').join('')+'</ol>':'')+'</div></div></section>';
 return top+'<p class="lede">지도에서 출발할 통로를 눌러 찜한 '+fav.length+'곳까지의 경로를 확인하세요.</p><p class="routeInfo" id="tourStatus" role="status">'+(start?'저장한 출발점에서 경로를 계산하고 있어요.':'흰색 통로에서 지금 서 있는 위치를 찍어 주세요.')+'</p><div id="mapCanvas">'+mapPanel(true,true)+'</div>'+controls+'<p class="note">지도에 표시된 통로 길이를 기준으로 계산해요. 대기줄과 현장 통제는 반영되지 않아요.</p><div class="actions"><button class="secondary" id="resetStart">출발점 지우기</button><a class="secondary" href="#map">부스 고르기</a></div>';
}
function editVisitOrder(){
 const editor=app.querySelector('#orderEditor'),view=app.querySelector('#orderView'),edit=app.querySelector('#editOrder');
 const shown=Array.from(view.querySelectorAll('[data-stop]'),el=>el.dataset.stop);
 const draft=visit().order||reconcileOrder(shown,visit().fav);
 view.hidden=true;edit.hidden=true;editor.hidden=false;
 openOrderEditor(editor,draft,id=>byId.get(id).name,order=>{
  visit().order=order;persist();render();app.querySelector('#editOrder')?.focus({preventScroll:true});notify(dayLabel()+' 방문 순서를 저장했어요.');
 },()=>{
  editor.replaceChildren();editor.hidden=true;view.hidden=false;edit.hidden=false;edit.focus({preventScroll:true});
 });
 editor.querySelector('button:not(:disabled)')?.focus({preventScroll:true});
}
function paintTourResult({loading,error,plan,showLeg}){
 const status=document.querySelector('#tourStatus'),list=document.querySelector('#tourList');
 list.replaceChildren();
 if(loading||error){status.textContent=error||'찜한 부스 사이의 통로를 계산하고 있어요.';return}
 const {legs,missing,exact}=plan;
 status.textContent=legs.length?legs.length+'곳 · '+(visit().order?'내가 정한 순서':exact?'통로 기준 최단 동선':'추천 동선 · 13곳 이상은 근사 경로'):'이 출발점에서 연결된 부스를 찾지 못했어요.';
 if(legs.length){
  list.innerHTML='<button class="tagBtn" data-leg="-1" aria-pressed="true">전체 경로</button><ol class="tourStops">'+legs.map(({id},i)=>'<li data-stop="'+id+'"><button type="button" class="tourStop" data-leg="'+i+'" aria-pressed="false"><b>'+(i+1)+'</b><span><small>'+(i?legs[i-1].id:'출발점')+' → '+id+'</small><strong>'+esc(byId.get(id).name)+'</strong></span><em>구간 보기</em></button></li>').join('')+'</ol>';
  list.onclick=e=>{
   const button=e.target.closest('[data-leg]');if(!button)return;
   list.querySelectorAll('[data-leg]').forEach(el=>el.setAttribute('aria-pressed',String(el===button)));
   showLeg(Number(button.dataset.leg));
   document.querySelector('#mapCanvas').scrollIntoView({block:'center'});
  };
 }
 if(missing.length){
  const note=document.createElement('p');note.className='note';note.textContent='통로가 연결되지 않아 제외한 부스 · '+missing.map(id=>id+' '+(byId.get(id)?.name||'')).join(', ');list.append(note);
 }
}
function render(){
 unmountMap();
 const [raw,id,floor]=location.hash.slice(1).split('/');
 page=raw||'home';const b=byId.get(id);
 if((page==='booth'||page==='route')&&!b)page='map';
 const dest=page==='dine'?diningDestination(id):null;
 if(page==='dine'&&!dest)page='food';
 const f=food.find(i=>i.id===id);
 let html;
 switch(page){
 case 'entry':html=entryPage(day,visit().ticket,visit().minutes,days());break;
 case 'map':html=mapPage();break;
 case 'tour':html=tourPage();break;
 case 'gallery':html='<a class="back" href="#home">‹ 내 방문</a><h1 class="articleTitle">굿즈·참여 보상</h1><p class="lede">방문할 날짜를 선택하고 사진을 눌러 수령 조건을 확인하세요.</p>'+days()+'<official-gallery day="'+day+'"></official-gallery>';break;
 case 'booth':selectedId=id;html=boothPage(b);break;
 case 'route':selectedId=id;html=routePage(b);break;
 case 'stage':html=stagePage(day,visit().shows,days());break;
 case 'dine':html=diningRoutePage(dest,visit(),floor);break;
 case 'food':html=f?restaurantPage(f):foodPage(id==='out'?'out':'in',floor);break;
 default:page='home';html=home();
 }
 app.innerHTML=html;
 const mapCanvas=app.querySelector('#mapCanvas');
 if(mapCanvas)mapCanvas.insertAdjacentHTML('beforeend','<p class="mapHint">두 손가락으로 확대·축소 · 한 손가락으로 이동</p><details class="help mapGates"><summary>'+dayLabel()+' 출입구 · 패스트 1홀 / 출구 2홀</summary>'+gateGuide(day,visit().ticket)+'<a class="bare" href="#entry">권종별 입장 안내 ›</a></details>');
 const active=['booth','route','tour','dine'].includes(page)?'map':['entry','gallery','stage'].includes(page)?'home':page;
 document.querySelector('#tabs').innerHTML=[['home','내 방문'],['map','부스 지도'],['food','먹거리']].map(([p,t])=>'<a href="#'+p+'" '+(p===active?'aria-current="page"':'')+'>'+icon(p)+t+'</a>').join('');
 document.title=(app.querySelector('h1')?.textContent||'나의 AGF')+' · 오타큐';
 if(page==='stage')paintCalendar(day,visit().shows);
 if(page==='home'){
  const reports=document.createElement('ota-reports');
  reports.setAttribute('day',day); reports.setAttribute('favorites',visit().fav.join(','));
  app.querySelector('official-gallery').before(reports);
  const qr=app.querySelector('#webQr');
  app.querySelector('.shareQr').onclick=()=>qr.showModal();
  qr.querySelector('button').onclick=()=>qr.close();
  app.querySelector('.homeGrid').after(backupPanel(()=>({day,visits}),restoreBackup));
  app.append(document.createElement('ota-contact'));
  app.querySelector('.homeGrid .list').insertAdjacentHTML('beforebegin',tourLink());
  app.querySelector('official-gallery').insertAdjacentHTML('beforebegin','<div class="fieldLinks"><a class="secondary" href="#stage">스테이지 시간표 · 알림</a><a class="secondary" href="#food/hall">전시장 안 먹거리</a></div>');
 }
 if(page==='tour'&&visit().fav.length){
  mountMap(app.querySelector('#mapCanvas'),{start:visit().start,picking:true,tourIds:visit().order||visit().fav,fixedOrder:!!visit().order,notify,onPick:p=>{visit().start=p;persist()},onTour:paintTourResult});
 }
 if(page==='map'){
  app.querySelector('.filters').insertAdjacentHTML('afterend',tourLink());
  results();
  mountMap(document.querySelector('#mapCanvas'),{booth:byId.get(selectedId),notify,onBooth:b=>{selectedId=b.id;
    const panel=document.querySelector('#mapCard');
    panel.innerHTML=selectedCard(b);
    const excess=panel.getBoundingClientRect().top-(window.innerHeight-320);
    if(excess>0)window.scrollBy(0,excess);}});
  document.querySelector('#query').oninput=e=>{query=e.target.value;results()};
  document.querySelector('#query').onkeydown=e=>{if(e.key==='Enter'){e.target.blur();document.querySelector('#resultHeading').scrollIntoView()}};
 }
 if(page==='dine'){
  const select=app.querySelector('#foodOrigin'),status=app.querySelector('#foodRouteStatus');
  select.onchange=()=>{visit().foodOrigin=byId.has(select.value)?select.value:null;persist();render();app.querySelector('#foodOrigin').focus({preventScroll:true})};
  mountMap(app.querySelector('#foodCanvas'),{food:dest,start:visit().start,startBooth:visit().foodOrigin,picking:true,notify,
   onBooth:b=>{visit().foodOrigin=b.id;select.value=b.id;persist()},
   onPick:p=>{visit().foodOrigin=null;visit().start=p;select.value='';select.options[0].textContent='지도에서 찍은 통로';persist()},
   onRoute:points=>{
    const origin=byId.get(visit().foodOrigin);
    if(!origin&&!visit().start){status.textContent='지금 있는 부스를 선택하거나 지도에서 부스·흰색 통로를 누르세요.';return}
    const name=origin?origin.id+' '+origin.name:'선택한 통로';
    status.textContent=points.length?name+' → '+(dest.event?dest.id+' '+dest.name:'2홀 출구 방면 → '+dest.floor+'층 '+dest.name):'연결된 통로를 찾지 못했어요. 가까운 흰색 통로를 다시 눌러 주세요.';
   }});
 }
 if(page==='route'){
  mountMap(document.querySelector('#mapCanvas'),{booth:b,start:visit().start,picking:true,notify,onPick:p=>{visit().start=p;persist();document.querySelector('#origin').textContent='지도에서 찍은 위치'},onRoute:points=>{
   if(visit().start)document.querySelector('#routeText').textContent=points.length?'보라색 선을 따라 '+b.id+' 부스 옆 통로까지 이동하세요.':'연결된 통로를 찾지 못했어요. 출발점을 다시 찍어 주세요.';
  }});
 }
}
app.addEventListener('click',e=>{
 const btn=e.target.closest('button');if(!btn)return;
 const a=btn.dataset;
 if(eventDays.includes(Number(a.day))){day=Number(a.day);persist();render()}
 if(a.ticket){visit().ticket=a.ticket;persist();render()}
 if(a.foodFrom&&byId.has(a.foodFrom)){visit().foodOrigin=a.foodFrom;persist();location.hash='#food/hall'}
 if(btn.hasAttribute('data-plan-zoom')){
  const svg=btn.closest('figure').querySelector('svg'),zoom=btn.getAttribute('aria-pressed')!=='true';
  svg.setAttribute('viewBox',zoom?svg.dataset.close:svg.dataset.full);btn.setAttribute('aria-pressed',String(zoom));btn.textContent=zoom?'층 전체':'확대';
 }
 if(a.area)location.hash=a.area==='in'?'#food/hall':'#food/out';
 if(a.fav)favorites(btn);
 if(a.filter){filter=a.filter;app.querySelectorAll('[data-filter]').forEach(el=>el.setAttribute('aria-pressed',el.dataset.filter===filter));results()}
 if(btn.id==='savePack')prepare('SAVE');
 if(btn.id==='editOrder')editVisitOrder();
 if(btn.id==='autoOrder'){visit().order=null;persist();render();notify('자동 추천 순서로 돌아왔어요.')}
 if(btn.id==='resetStart'){visit().start=null;persist();render()}
});
app.addEventListener('change',e=>{if(e.target.id==='buffer'){visit().minutes=Number(e.target.value);persist();render()}});
window.addEventListener('hashchange',()=>{window.scrollTo(0,0);render()});
function pollStage(){if(checkReminders(visits))persist()}
app.addEventListener('change',e=>{
 const id=e.target.dataset.show;if(!id)return;
 const v=visit();v.shows=v.shows.filter(s=>s!==id);
 if(e.target.checked)v.shows.push(id);
 persist();paintCalendar(day,v.shows);pollStage();
});
setInterval(pollStage,15000);
document.addEventListener('visibilitychange',pollStage);
window.addEventListener('pageshow',pollStage);
window.addEventListener('online',()=>{if(!saved)prepare()});
render();prepare();
loadCatalog().then(items=>{
  for(const item of items){
    if(!boothPhotos.has(item.booth))boothPhotos.set(item.booth,[]);
    boothPhotos.get(item.booth).push(item);
  }
  if(page==='map'){results();if(!app.querySelector('ota-reports[data-editing]'))document.querySelector('#mapCard').innerHTML=selectedCard(byId.get(selectedId));}
  if(page==='booth'&&!app.querySelector('ota-reports[data-editing]'))render();
}).catch(()=>{});
