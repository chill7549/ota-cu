import {diningDirectory} from './dining.js';
const ticketUrl='https://www.agfkorea.com/ticket';
const dineUrl='https://www.ehyundai.com/newPortal/DP/DN/DN000000_V.do?branchCd=B00145000';
export const flavors={
  normal:{label:'일반권',time:'10:00',place:'킨텍스 제1전시장',desc:'일반 입장 대기열의 위치는 당일 현장 표지와 안내요원을 확인하세요.'},
  fast:{label:'패스트권',time:'09:30',place:'1홀 전용 입구',desc:'제1전시장 1홀 전용 입구에서 패스트권 검표 후 입장합니다.'},
  reentry:{label:'3일권 재입장',time:'11:00',place:'재입장 전용 입구',desc:'3일권 팔찌를 이미 착용한 경우, 토·일 11시부터 재입장 전용 입구를 이용할 수 있어요.'}
};
export const food=[
 {id:'yangsu',name:'양수면옥',area:'out',kind:'한식 · 정식',place:'현대백화점 킨텍스점 8층',address:'고양시 일산서구 호수로 817',items:['청국장 정식 · 16,000원','함흥냉면 · 14,000원'],img:'meal',source:dineUrl},
 {id:'dimsum',name:'딤섬가이즈',area:'out',kind:'중식 · 딤섬',place:'현대백화점 킨텍스점 지하 1층',address:'고양시 일산서구 호수로 817',items:['완탕면 · 12,000원','소룡포 3개 · 6,800원'],source:dineUrl},
 {id:'hansol',name:'한솔냉면',area:'out',kind:'한식 · 면',place:'현대백화점 킨텍스점 지하 1층',address:'고양시 일산서구 호수로 817',items:['물냉면 · 12,000원','전주비빔밥 · 11,500원'],source:dineUrl},
 {id:'bon',name:'본우리반상',area:'in',kind:'한식 · 반상',place:'킨텍스 제1전시장 2층 208호 회의실 앞',address:'고양시 일산서구 킨텍스로 217-60',items:['제육불고기 반상 · 13,900원','설렁탕 반상 · 11,900원'],source:'https://www.kintex.com/imageView3.do?seq=38&type=1JP&gubun=M'}
];
export function external(url,label){
 let dest;
 try{dest=new URL(url);if(dest.protocol!=='https:'||dest.username||dest.password)return ''}catch{return ''}
 const href=dest.href.replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 return '<a href="'+href+'" target="_blank" rel="noopener noreferrer">'+label+' ↗</a>';
}
export function gateGuide(day,kind){
 const weekday={4:'금요일',5:'토요일',6:'일요일'}[day];
 const admission={normal:'일반권 · 10:00부터. 일반 입장 대기열 표지를 따라가세요. 공식 안내에는 일반 입장 홀 번호가 명시되지 않았어요.',fast:'패스트권 · 1홀 전용 입구에서 08:00부터 검표, 09:30부터 입장해요.',reentry:'3일권 팔찌 · 11:00부터 재입장 전용 입구를 이용하세요. 공식 안내에는 재입장 홀 번호가 명시되지 않았어요.'};
 return '<section class="gateGuide"><h3>'+weekday+' 입장·퇴장</h3><dl><dt>입장</dt><dd>'+admission[kind]+'</dd><dt>퇴장</dt><dd><strong>2홀 출구</strong> 앞에 공식 설문 부스가 있어요. 당일 열려 있는 출구는 현장 표지를 확인하세요.</dd></dl>'+(day!==4?'<p class="note">레드 스테이지 예매자는 공연 시작 30분 전부터 5B홀 전용 입구에서 검표해요.</p>':'')+'</section>';
}
export function entryPage(day,kind,minutes,dayButtons){
 const t=flavors[kind],base=Number(t.time.slice(0,2))*60+Number(t.time.slice(3))-minutes,goal=String(Math.floor(base/60)).padStart(2,'0')+':'+String(base%60).padStart(2,'0');
 return '<a class="back" href="#home">‹ 내 방문</a><h1>입장 안내</h1>'+dayButtons+'<div class="segments">'+Object.entries(flavors).filter(([k])=>day!==4||k!=="reentry").map(([k,v])=>'<button data-ticket="'+k+'" aria-pressed="'+(kind===k)+'">'+v.label+'</button>').join('')+'</div><p class="eyebrow">12월 '+day+'일 · '+t.label+'</p><h2>'+t.place+'</h2><p class="note">'+t.desc+'</p>'+gateGuide(day,kind)+'<details class="help"><summary>공식 입구 안내도 보기</summary><img class="menuPoster" src="assets/entry-gates.jpg" alt="AGF 공식 입구 안내도. 패스트 1홀, 레드 스테이지 5B홀, 3일권 재입장 운영 시간."></details><a class="bare" href="#map">부스 지도에서 홀 위치 보기 ›</a><section class="section"><div class="heading"><h2>도착 계획</h2><label class="minor">여유 <select id="buffer">'+[30,60,90].map(n=>'<option value="'+n+'" '+(n===minutes?'selected':'')+'>'+n+'분</option>').join('')+'</select></label></div>'+(kind==='fast'?'<div class="infoRow"><b>패스트권 검표 시작</b><time>08:00</time></div>':'')+'<div class="infoRow target"><b>나의 도착 목표</b><time>'+goal+'</time></div><div class="infoRow"><b>'+t.label+' 입장 시작</b><time>'+t.time+'</time></div><p class="note">도착 목표는 선택한 여유 시간을 뺀 개인 계획입니다. 현장 대기 인원에 따라 검표 시간이 달라질 수 있어요.</p></section><div class="links">'+external(ticketUrl,'공식 티켓 안내')+external('https://x.com/AGF_Korea/status/2124774957393576217','패스트 입구 공지')+external('https://x.com/AGF_Korea/status/2127281474982601050','2홀 출구 안내 근거')+external('https://maps.apple.com/?dirflg=w&daddr='+encodeURIComponent('킨텍스 제1전시장, 고양시 일산서구 킨텍스로 217-60'),'현재 위치에서 전시장까지')+'</div>';
}
export function foodPage(area,floor){
 if(area==='in')return hallFood(floor);
 return '<h1>주변 식당</h1><p class="lede">킨텍스 제1전시장 기준</p><div class="segments">'+[['out','전시장 밖'],['in','전시장 안']].map(([k,name])=>'<button data-area="'+k+'" aria-pressed="'+(k===area)+'">'+name+'</button>').join('')+'</div><img src="assets/noodles.webp" class="heroArt artfood" alt="국수 한 그릇 일러스트"><section class="section"><div class="heading"><h2>'+ (area==='out'?'전시장 밖에서 먹기':'전시장 안에서 먹기')+'</h2></div>'+food.filter(f=>f.area===area).map(f=>'<a class="rowlink" href="#food/'+f.id+'"><span><strong>'+f.name+'</strong><small>'+f.kind+' · '+f.place+'</small></span><b class="push">›</b></a>').join('')+'</section>';
}
function hallFood(floor){
 const menus=[
  [18,'카오스 제로 나이트메어',[['하이데마리의 악몽제 버거','15,000원','치킨버거와 감자칩. 기본맛 또는 수량 한정 붕괴맛'],['나이트메어 카니발 드링크','7,000원','사이다']]],
  [19,'마법소녀 마도카☆마기카',[['큐베의 화이트트러플 프라이와 팝콘치킨','15,000원','트러플 감자튀김, 팝콘치킨, 소시지와 화이트소스'],['발푸르기스의 밤 스파클링 에이드','7,000원','콜라']]],
  [20,'리본 히어로',[['파인의 샌드위치','15,000원','풀드포크 바게트와 감자칩'],['다시 태어난 블루 에이드','7,000원','시트러스 베리 에이드']]],
  [21,'자판기 캔 드링크',[['걸즈 밴드 크라이 캔 드링크','7,000원','11가지 캔 디자인 중 랜덤 1종 · 카드 결제']]]
 ];
 const groups=menus.map(([id,title,items])=>'<section class="menuGroup"><h3>'+title+'</h3>'+items.map(([name,price,desc])=>'<div class="menuItem"><span><strong>'+name+'</strong><small>'+desc+'</small></span><b>'+price+'</b></div>').join('')+'<img loading="lazy" class="menuPoster" src="assets/cafe/'+id+'.jpg" alt="'+title+' 공식 메뉴판"><div class="links">'+external('https://www.agfkorea.com/collabo?idx='+id,'공식 안내')+'</div></section>').join('');
 const eventFood = '<details class="eventDining help"><summary>4홀 AGF 한정 먹거리 · 콜라보 카페 등 3곳</summary><p class="eyebrow">4홀 · E02</p><h2>애니플러스 콜라보 카페</h2><a class="bare" href="#dine/E02/1">카페까지 길찾기 ›</a>'+groups+
  '<section class="section"><h2>4홀의 다른 식음 부스</h2><a class="rowlink" href="#dine/E03/1"><span><strong>E03 오사카당고</strong><small>당고 · 맛과 가격은 현장 확인</small></span><b class="push">›</b></a><a class="rowlink" href="#dine/E01/1"><span><strong>E01 메가박스</strong><small>부스 위치 확인 · 판매 메뉴와 가격 미확인</small></span><b class="push">›</b></a><div class="links">'+external('https://www.agfkorea.com/event?idx=3','공식 부스 배치도')+'</div></section></details>';
 return '<h1>전시장 안 먹거리</h1><div class="segments"><button data-area="out" aria-pressed="false">전시장 밖</button><button data-area="in" aria-pressed="true">전시장 안</button></div>'+(!['2','3'].includes(floor)?eventFood:'')+diningDirectory(floor,external);
}
export function restaurantPage(f){
 return '<a class="back" href="#food/'+(f.area==='in'?'hall/2':'out')+'">‹ 식당 목록</a><p class="eyebrow">'+f.kind+'</p><h1>'+f.name+'</h1><p class="lede">'+f.place+'</p>'+(f.img?'<img class="heroArt" src="assets/'+f.img+'.webp" alt="한식 정식 일러스트">':'')+'<section class="section"><h2>대표 메뉴</h2>'+f.items.map(i=>'<div class="infoRow">'+i+'</div>').join('')+'</section><section class="section"><h2>찾아가는 길</h2><p class="subtitle">'+f.address+'<br>'+f.place+'</p><div class="links">'+external(f.source,'시설 공식 안내')+'</div><a class="primary wide" target="_blank" rel="noopener" href="https://map.naver.com/p/search/'+encodeURIComponent(f.place.split(' ')[0]+' '+f.name)+'">지도 앱에서 찾기 ↗</a><p class="note">외부 지도는 인터넷 연결이 필요해요.</p></section>';
}
