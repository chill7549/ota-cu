const ticketUrl='https://www.agfkorea.com/ticket';
const dineUrl='https://www.ehyundai.com/newPortal/DP/DN/DN000000_V.do?branchCd=B00145000';
export const flavors={
  normal:{label:'일반권',time:'10:00',place:'킨텍스 제1전시장',desc:'일반 입장 대기열의 위치는 당일 현장 표지와 안내요원을 확인하세요.'},
  fast:{label:'패스트권',time:'09:30',place:'1홀 전용 입구',desc:'제1전시장 1홀 전용 입구에서 패스트권 검표 후 입장합니다.'},
  reentry:{label:'3일권 재입장',time:'11:00',place:'재입장 전용 입구',desc:'금요일에 받은 3일권 팔찌를 착용한 경우, 일요일 11시부터 추가 검표 없이 재입장할 수 있어요.'}
};
export const food=[
 {id:'yangsu',name:'양수면옥',area:'out',kind:'한식 · 정식',place:'현대백화점 킨텍스점 8층',address:'고양시 일산서구 호수로 817',items:['청국장 정식 · 16,000원','함흥냉면 · 14,000원'],img:'meal',source:dineUrl},
 {id:'dimsum',name:'딤섬가이즈',area:'out',kind:'중식 · 딤섬',place:'현대백화점 킨텍스점 지하 1층',address:'고양시 일산서구 호수로 817',items:['완탕면 · 12,000원','소룡포 3개 · 6,800원'],source:dineUrl},
 {id:'hansol',name:'한솔냉면',area:'out',kind:'한식 · 면',place:'현대백화점 킨텍스점 지하 1층',address:'고양시 일산서구 호수로 817',items:['물냉면 · 12,000원','전주비빔밥 · 11,500원'],source:dineUrl},
 {id:'bon',name:'본우리반상',area:'in',kind:'한식 · 반상',place:'킨텍스 제1전시장 2층',address:'고양시 일산서구 킨텍스로 217-60',items:['한식 반상 · 당일 메뉴와 가격은 매장 확인'],source:'https://www.kintex.com/download/formatModal/Meeting%20Organizer%20Manual.pdf#page=57'}
];
export function external(url,label){return '<a href="'+url+'" target="_blank" rel="noopener noreferrer">'+label+' ↗</a>'}
export function entryPage(day,kind,minutes,dayButtons){
 const t=flavors[kind],base=Number(t.time.slice(0,2))*60+Number(t.time.slice(3))-minutes,goal=String(Math.floor(base/60)).padStart(2,'0')+':'+String(base%60).padStart(2,'0');
 return '<a class="back" href="#home">‹ 내 방문</a><h1>입장 안내</h1>'+dayButtons+'<div class="segments">'+Object.entries(flavors).filter(([k])=>day===6||k!=="reentry").map(([k,v])=>'<button data-ticket="'+k+'" aria-pressed="'+(kind===k)+'">'+v.label+'</button>').join('')+'</div><p class="eyebrow">12월 '+day+'일 · '+t.label+'</p><h2>'+t.place+'</h2><p class="note">'+t.desc+'</p><img class="heroArt subtitle" src="assets/entry.webp" alt="킨텍스 제1전시장 일러스트"><section class="section"><div class="heading"><h2>도착 계획</h2><label class="minor">여유 <select id="buffer">'+[30,60,90].map(n=>'<option value="'+n+'" '+(n===minutes?'selected':'')+'>'+n+'분</option>').join('')+'</select></label></div>'+(kind==='fast'?'<div class="infoRow"><b>패스트권 검표 시작</b><time>08:00</time></div>':'')+'<div class="infoRow target"><b>나의 도착 목표</b><time>'+goal+'</time></div><div class="infoRow"><b>'+t.label+' 입장 시작</b><time>'+t.time+'</time></div><p class="note">도착 목표는 선택한 여유 시간을 뺀 개인 계획입니다. 현장 대기 인원에 따라 검표 시간이 달라질 수 있어요.</p></section><div class="links">'+external(ticketUrl,'공식 티켓 안내')+external('https://x.com/AGF_Korea/status/2124774957393576217','패스트 입구 공지')+external('https://maps.apple.com/?dirflg=w&amp;daddr='+encodeURIComponent('킨텍스 제1전시장, 고양시 일산서구 킨텍스로 217-60'),'현재 위치에서 전시장까지')+'</div>';
}
export function foodPage(area){
 return '<h1>주변 식당</h1><p class="lede">킨텍스 제1전시장 기준</p><div class="segments">'+[['out','전시장 밖'],['in','전시장 안']].map(([k,name])=>'<button data-area="'+k+'" aria-pressed="'+(k===area)+'">'+name+'</button>').join('')+'</div><img src="assets/noodles.webp" class="heroArt artfood" alt="국수 한 그릇 일러스트"><section class="section"><div class="heading"><h2>'+ (area==='out'?'전시장 밖에서 먹기':'전시장 안에서 먹기')+'</h2></div>'+food.filter(f=>f.area===area).map(f=>'<a class="rowlink" href="#food/'+f.id+'"><span><strong>'+f.name+'</strong><small>'+f.kind+' · '+f.place+'</small></span><b class="push">›</b></a>').join('')+'</section>';
}
export function restaurantPage(f){
 return '<a class="back" href="#food">‹ 주변 식당</a><p class="eyebrow">'+f.kind+'</p><h1>'+f.name+'</h1><p class="lede">'+f.place+'</p>'+(f.img?'<img class="heroArt" src="assets/'+f.img+'.webp" alt="한식 정식 일러스트">':'')+'<section class="section"><h2>대표 메뉴</h2>'+f.items.map(i=>'<div class="infoRow">'+i+'</div>').join('')+'</section><section class="section"><h2>찾아가는 길</h2><p class="subtitle">'+f.address+'<br>'+f.place+'</p><div class="links">'+external(f.source,'시설 공식 안내')+'</div><a class="primary wide" target="_blank" rel="noopener" href="https://map.naver.com/p/search/'+encodeURIComponent(f.place.split(' ')[0]+' '+f.name)+'">지도 앱에서 찾기 ↗</a><p class="note">외부 지도는 인터넷 연결이 필요해요.</p></section>';
}
