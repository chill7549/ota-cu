// Friday observations and day-specific guidance. These are not live status.
const news1=['뉴스1 현장 보도','https://www.news1.kr/it-science/game-review/6376292'];
const asora=['아스트라에 오라티오 공식 부스 안내','https://astraeoratio.plaync.com/ko-kr/conts/agf2026'];
const haksan=['학산 첫날 공지 모음','https://www.teapawt.net/haksan_comic'];
const fgo=['페그오 공식 공지 모음','https://www.teapawt.net/FateGO_KR'];
export const fieldTips={
 A33:{
  reports:[
   {kind:'현장 제보',text:'영지관리회 폴딩 카트: 12/4 09:30 배부 시작, 12:00쯤 금요일 물량 소진.'},
   {kind:'현장 보도',text:'부스 내 스탬프존에 입장 시작 5분 만에 약 50m 대기열이 생겼어요. 별도 PC 시연 줄은 일반 입장 개시 후 30분 안에 일시 마감됐어요.',sources:[['조선비즈 스탬프존 기록','https://prod.biz.chosun.com/it-science/ict/2026/12/04/JICGCG6SY5F5NIPABYP3FHJRBI/'],news1]}
  ],
  weekend:{text:'카트가 목표라면 입장 후 A33 스탬프존부터. 카트는 구매품이 아닌 스탬프 6개 이상 달성 보상이에요. 줄에 서기 전에 당일 잔량·교환 위치와 미션 조건을 스태프에게 확인하세요. 토·일 카트 시작·소진 시각은 미확인입니다.',sources:[asora]}
 },
 A14:{
  reports:[{kind:'현장 보도',text:'파레이돌리아 시연은 첫날 약 2시간 대기가 보도됐어요.',sources:[news1]}],
  weekend:{text:'시연이 목적이면 A14 도착 직후 접수 가능 여부부터 확인하세요. 시연 줄이 길면 포토존·미니게임 등 별도 체험부터 보고, 시연 접수가 다시 열리는지 스태프에게 확인하세요.',sources:[['파레이돌리아 부스 프로그램','https://m.inven.co.kr/webzine/wznews.php?idx=323923&iskin=archeage&mainnews=1']]}
 },
 A17:{
  reports:[{kind:'현장 보도',text:'4홀 A17 니케 굿즈숍은 개막 직후 줄이 길어졌고, 12:00쯤 새 대기 접수가 마감됐어요. 상품 전체가 품절됐다는 뜻은 아니에요.',sources:[['포인트데일리 굿즈숍 현장 기록','https://www.pointdaily.co.kr/news/articleViewAmp.html?idxno=328766']]}],
  weekend:{text:'구매가 목적이면 입장 직후 A17 굿즈숍 줄의 접수 여부부터 확인하세요. 무대·포토존 방문과 굿즈숍 대기는 별개예요. 정오까지 줄을 받을 거라고 가정하지 마세요.'}
 },
 B03:{
  reports:[{kind:'참가사 공지',text:'3홀 B03 대원미디어 그룹 내 학산 코너에서 프리렌·헌터×헌터 아크릴 스탠드 특전과 입장 컬렉션 티켓의 금요일 물량이 소진됐어요. 판매 상품 품절과는 별개예요.',sources:[haksan]}],
  weekend:{text:'학산 특전은 B03 공동부스 안 학산 코너에서 확인하세요. 대원씨아이·니벨아레나 특전과는 별개예요.'},
  days:{
   5:{text:'프리렌·헌터×헌터 스탠드 특전과 입장 컬렉션 티켓은 토요일 별도 수량을 선착순 지급해요. 학산 도서·팬시·웹툰 굿즈·퍼즐 구매 특전은 홀로그램 PVC 카드이며, 게임 굿즈 특전은 별도예요.',sources:[haksan]},
   6:{text:'일요일 학산 금액별 특전은 캔뱃지·PVC 카드 랜덤 증정으로 공지됐어요. 작품별 스탠드와 입장 티켓의 일요일 수량은 별도 확인이 필요해요.',sources:[['학산 요일별 특전 공지','https://www.teapawt.net/haksan_comic/status/2123335174859718956']]}
  }
 },
 A06:{
  reports:[{kind:'참가사 공지',text:'금요일 13:30 수량표에서 에레쉬키갈 SD 쿠션과 마슈 SD 무드등의 금요일 배정분이 소진됐어요.',sources:[['금요일 13:30 수량표','https://monawa.com/bbs/bbs_view.php?bcode=fgo&catecode=007&pid=1032710&scode=11']]}],
  weekend:{text:'굿즈는 2홀 A06 부스 내 판매소에서 일자별 한정 판매해요. 원하는 상품이 있으면 그날 수량표와 판매 줄부터 확인하세요.'},
  days:{
   5:{text:'토요일 판매 예정: 에레쉬키갈 SD 쿠션 6개, 마슈 SD 무드등 31개. 성우 무대는 13:00 5B홀 레드 스테이지, 이어 14:30–16:00 2홀 A06 부스 방송이에요.',sources:[['토요일 판매 수량표','https://monawa.com/bbs/bbs_view.php?bcode=fgo&catecode=007&pid=1032725&scode=11'],['무대·부스 방송 안내','https://monawa.com/bbs/bbs_view.php?bcode=fgo&catecode=007&pid=1032721&scode=11']]},
   6:{text:'일요일 물량은 별도 공지 대상이에요. 금·토 수량을 일요일 재고로 보지 말고 방문 전 공지를 확인하세요.',sources:[fgo]}
  }
 }
};
