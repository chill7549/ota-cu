// 참가사가 AGF 공식 디렉터리에 제출한 현장 안내 요약. 가격 및 재고는 별도 공지가 있을 때만 기재한다.
const directory = { label: "AGF 공식 참가사 안내", url: "https://www.agfkorea.com/information" };

function exhibitor(goods, activities) {
  return { goods, events: activities.map(text => ({ text, days: [4, 5, 6] })), sources: [directory] };
}

// 참가사 공지 기준. 요일별 경품·공연 정보는 대상 날짜를 별도로 표시한다.
export const program = {
  A03: exhibitor(
    ["체험 특전 · 메타포 ‘검의 시련’ 클리어 기념품"],
    ["페르소나4 리바이벌 발매 전 시연", "메타포: 리판타지오의 전투를 모티브로 한 ‘검의 시련’ 체험"],
  ),
  A04: {
    goods: [
      "판매 · 스텔라 소라 신규 굿즈. 옵션별로 1인 최대 3개",
      "구매 특전 · 현장 증정품은 준비 수량이 소진되면 종료",
    ],
    events: [
      { text: "대왕 주사위 체험 · 금요일 경품은 증명사진 디자인", days: [4] },
      { text: "대왕 주사위 체험 · 토요일 경품은 도어 행거", days: [5] },
      { text: "대왕 주사위 체험 · 일요일 경품은 티켓 디자인", days: [6] },
    ],
    sources: [{ label: "요스타 · 스텔라 소라 공식 공지", url: "https://game.naver.com/lounge/stellasora/board/detail/8490248" }],
  },
  A06: {
    goods: [
      "판매 · 페이트/그랜드 오더 9주년 굿즈 중 사전 판매 잔여분",
      "증정 · 방문 기념품과 스탬프 랠리 경품은 통로 쪽 교환소에서 수령",
    ],
    events: [
      { text: "체험 · 망치 파워 챌린지, 9초 스톱워치, 떨어지는 성정석 잡기", days: [4, 5, 6] },
      { text: "전시 · 성도기록실에서 역대 한국 서비스 주년 일러스트 관람", days: [4, 5, 6] },
    ],
    sources: [{ label: "넷마블 · 9주년 부스 안내", url: "https://ch.netmarble.com/Games/GameNews/Detail?bbs_code=1005&post_seq=7146" }],
  },
  A08: {
    goods: ["증정 · 홀로라이브 드림즈 부스 한정 전단"],
    events: [
      { text: "부스 무대에서 홀로라이브 드림즈 미니게임 체험", days: [4, 5, 6] },
      { text: "금요일 홀로드리 무대 · 로보코 씨와 AZKi", days: [4] },
      { text: "토요일 홀로드리 무대 · 시로가네 노엘과 라플라스 다크니스", days: [5] },
      { text: "일요일 홀로드리 무대 · 오토노세 카나데와 토도로키 하지메", days: [6] },
    ],
    sources: [{ label: "홀로라이브 프로덕션 · 부스 특전과 일자별 출연자", url: "https://hololive.hololivepro.com/news/20261127-01-425/" }],
  },
  A07: exhibitor([], ["발매 전 신작 국내 첫 시연"]),
  A09: exhibitor([], ["고양이와 스프 및 신작 ‘마법의 레시피’를 소개하는 고양이 테마 부스"]),
  A10: {
    goods: ["직원 창작 굿즈는 A존·B존 자판기에서 각각 16개 품목을 판매합니다. 카드로 결제하며 수익금은 전액 기부합니다."],
    events: [
      {text:"버터 백팩 · 부스 사진을 필수 해시태그와 함께 SNS에 올린 뒤 매직미러에 게시글을 보여 주세요. 1인 1회, 당일 수량 소진 시 종료됩니다.",days:[4,5,6]},
      {text:"특특대 우로롱 쿠션 · SNS 인증 참여자 중 매일 17시에 5명 추첨. 부스 전광판과 참여 계정 DM에서 당첨 여부를 확인하세요.",days:[4,5,6]},
      {text:"10:00~18:00 매 정각 · 부스 앞 깜짝 타임. 별도 경품 없이 진행되는 현장 프로그램입니다.",days:[4,5,6]},
    ],
    sources: [{label:"트릭컬 공식 라운지 · 굿즈 가격표와 참여 방법",url:"https://game.naver.com/lounge/Trickcal/board/detail/8516317"},
      {label:"트릭컬 공식 X · 현장 품절 안내",url:"https://x.com/Trickcal_Re"}],
  },
  A11: {
    goods: [
      "판매 · 카오스 제로 나이트메어 장패드, 아크릴 스탠드, 응원봉",
      "증정 · 미래시 부스 방문 리플릿. 팔로우·사전예약 랠리로 캐릭터 캔배지 수령",
    ],
    events: [
      { text: "카제나 무대 · 마술쇼와 성우 라이브 더빙", days: [4] },
      { text: "카제나 무대 · 도비비와 CielA의 OST 밴드 공연", days: [5, 6] },
      { text: "카제나 무대 · Mitsukiyo DJ 공연", days: [5] },
      { text: "카제나 무대 · ESAI의 DJ 공연과 개발진 소통 행사", days: [4, 5, 6] },
      { text: "미래시 · 부스 미션 완료 후 선착순으로 코스어와 1분 사인회", days: [4, 5, 6] },
    ],
    sources: [{ label: "스마일게이트 · 현장 프로그램", url: "https://newsroom.smilegate.com/bbs/board.php?bo_table=news&wr_id=2411" }],
  },
  A12: {
    goods: ["브라운더스트2 공식 굿즈 · 품목별 가격은 현장 안내 확인"],
    events: [
      { text: "3.5주년 크리스마스 타운 테마 부스 운영", days: [4, 5, 6] },
    ],
    sources: [
      { label: "브라운더스트2 · 크리스마스 타운 공개", url: "https://x.com/BROWNDUST2_KR/status/2123658913665167560" },
      { label: "브라운더스트2 · 3.5주년 행사", url: "https://www.browndust2.com/3-5-anniversary/kr/" },
    ],
  },
  A17: {
    goods: [
      "판매 · 승리의 여신: 니케 공식 굿즈샵 운영",
      "이벤트 경품 · 퀴즈 정답자에게 아크릴 스탠드 3종",
    ],
    events: [
      { text: "11:00–11:50 · 부스 퀴즈 쇼", days: [4, 5, 6] },
      { text: "12:00–12:30 · 니케 성우 무대", days: [4, 5, 6] },
      { text: "13:00–13:30 · 방문 코스플레이어 포토 타임", days: [4, 5, 6] },
      { text: "16:30–17:00 · 방문 코스플레이어 추가 포토 타임", days: [4, 6] },
      { text: "16:30–17:00 · 승리의 날개호 코스프레 미니 퍼레이드", days: [5] },
      { text: "승리의 날개호 · 미션 3개 완료 후 럭키드로우 티켓으로 탑승권 추첨", days: [4, 5, 6] },
    ],
    sources: [{ label: "승리의 여신: 니케 · 공식 라운지", url: "https://game.naver.com/lounge/nikke/board/detail/8516232" }],
  },
  A13: exhibitor([], ["‘나의 작은 골프’ 첫 3개 홀 플레이", "스콘 버튜버를 카드로 만나는 ‘라방’ TCG 체험"]),
  A14: exhibitor([], ["게임 속 타소가레관과 메이츠를 만나는 테마 부스"]),
  A16: exhibitor([], ["코스플레이어 8명이 참여하는 아주르 프로밀리아 현장 이벤트. 출연 시간은 현장 안내 확인"]),
  A18: exhibitor(["판매 · 스테퍼 레트로: 초능력 추리 퀘스트 굿즈"], []),
  A22: exhibitor([], ["일본무역진흥기구가 소개하는 일본 인디게임 시연"]),
  A32: exhibitor(["라스트오리진 현장 굿즈"], ["라스트오리진 참여 이벤트와 밸로프 신작 소개"]),
  A34: exhibitor(["뱅드림! 아워 노트 현장 굿즈"], ["신작 모바일 리듬 게임 ‘뱅드림! 아워 노트’ 직접 플레이"]),
  A35: exhibitor(["승리의 여신: 니케 음반 및 CD 플레이어 행사 첫 공개"], []),
  A33: {
    goods: [
      "티저 아트북 25,000원 · 2027 캘린더 20,000원",
      "아크릴 액자 28,000원 · 데스크 매트 25,000원",
      "캐릭터 캔 배지 각 6,000원 · 미니 아크릴 블록 6,000원",
      "하프컷 스티커 각 3,000원 · 두 장 세트 5,000원",
      "구매 제한 · 품목당 1인 2개. 아트북 구매 시 권당 클리어 파일 백 1매",
    ],
    events: [
      { text: "11:30–12:30 · 앙리형·고뇨 초청 무대", days: [4] },
      { text: "15:00–16:00 · 특구청 입문 퀴즈쇼", days: [4] },
      { text: "11:30–12:30 · 클랜 탐문 퀴즈", days: [6] },
      { text: "15:00–16:00 · 김나성 초청 무대", days: [6] },
      { text: "16:30–17:30 · 특구청 럭키드로우", days: [4, 6] },
      { text: "게임 시연·스탬프 랠리 · 4개부터 키링 등, 5개부터 명함 케이스", days: [4, 6] },
    ],
    sources: [{ label: "엔씨 · 아스트라에 오라티오 특설 페이지", url: "https://astraeoratio.plaync.com/ko-kr/conts/agf2026" }],
  },
  B02: {
    goods: [
      "판매 · AMNIBUS의 ‘그 비스크 돌은 사랑을 한다’ 시즌 2 캐릭터 굿즈",
      "구매 특전 · 해당 작품 상품을 한 번에 2만 원 구매할 때마다 포스트카드 1장",
    ],
    events: [],
    sources: [{ label: "AMNIBUS · 애니플러스 부스 판매 공지", url: "https://prtimes.jp/main/html/rd/p/000009893.000016064.html" }],
  },
  B06: exhibitor([], ["무한성편 장면을 재현한 포토존에서 사진 촬영"]),
  B03: {
    goods: ["학산 도서·팬시·웹툰 굿즈·퍼즐은 영수증 1건의 금액에 따라 특전을 증정합니다. 게임 굿즈에는 별도 특전이 적용됩니다."],
    events: [
      { text: "학산 금액별 구매 특전 · 2만 원 이상부터 캔배지 랜덤 증정", days: [4] },
      { text: "학산 금액별 구매 특전 · 2만 원 이상부터 홀로그램 PVC 카드 랜덤 증정", days: [5] },
      { text: "학산 금액별 구매 특전 · 2만 원 이상부터 캔배지와 PVC 카드를 섞어 랜덤 증정", days: [6] },
      { text: "학산 1만 원 이상 구매 시 쇼핑백과 아크릴 키링 증정 · 선착순 소진 시 종료", days: [4, 5, 6] },
    ],
    sources: [{ label: "학산문화사 · 윈터 페스타 금액별 특전", url: "https://x.com/haksan_comic/status/2123335174859718956" }],
  },
  B09: {
    goods: ["애니플렉스 한정 기념품"],
    events: [
      { text: "귀멸의 칼날·마법사의 밤·마도카 마기카·봇치 더 록! 테마 체험", days: [4, 6] },
      { text: "블루 스테이지에서 신작 TV 애니메이션 선행 상영", days: [6] },
    ],
    sources: [directory],
  },
  B11: exhibitor([], ["무직전생·전생한 대성녀는 성녀임을 철저히 숨긴다 전시"]),
  C01: exhibitor(
    ["CCS TOYS 현장 한정판 판매"],
    ["메가하우스 룩업 등 100여 종 소개", "부시로드 크리에이티브의 팔버스·더박스 제품 전시"],
  ),
  C04: exhibitor(["리코리스 리코일 상품 · 스킵과 로퍼 종이책 현장 선판매"], ["리코리스 리코일 작품 전시"]),
  C06: exhibitor(["판매 · 게임·애니메이션 해외 수입 서적"], []),
  C10: exhibitor(["버추얼 캐릭터를 활용한 3D 굿즈"], []),
  C14: exhibitor(["PVC 캐릭터 포토카드"], ["포카이브 스테이션에서 캐릭터 카드 뽑기"]),
  C18: exhibitor(["판매 · 크루 캐릭터 아티산 키캡"], ["블루 아카이브·스텔라이브·홀로라이브 등의 협업 키캡 전시"]),
  C21: exhibitor([], ["게임·애니메이션 피규어와 굿즈 뽑기"]),
  C24: exhibitor([], ["가우리피규어 ‘장군’과 태권V 프로젝트. 피규어 제작 과정 공개"]),
  C26: exhibitor(["로봇 프라모델, 메카닉 피규어, 52TOYS 블라인드 박스"], []),
  B08: {
    goods: [
      "리제로 10주년 랜덤 캔 배지 7,500원",
      "문호 스트레이독스 나카지마 아츠시 아크릴 스탠드 20,500원",
      "최애의 아이 아쿠아 아크릴 스탠드 피규어 24,000원",
    ],
    events: [
      { text: "구매 특전 · 리제로·코노스바·문호 스트레이독스는 같은 작품 굿즈 2만 원당 랜덤 카드 1장. 피규어·프라모델 제외", days: [4, 6] },
      { text: "14:15–15:00 · 최애의 아이 스페셜 무대. 장소는 5B홀 레드 스테이지이며 사전 좌석 예매 필요", days: [6] },
    ],
    sources: [{ label: "KADOKAWA · 한국 AGF 상품 및 일정", url: "https://prtimes.jp/main/html/rd/p/000020749.000007006.html" }],
  },
  D02: {
    goods: [
      "판매 · 부시로드 카드게임 및 캐릭터 굿즈",
      "구매 특전 · 결제당 쇼핑백 1개. 4만 원 이상 결제 시 랜덤 아크릴 코스터",
    ],
    events: [
      { text: "11:00 / 12:30 / 14:30 · 아이바배 주사위 챌린지 예선. 준결승은 16:30", days: [4] },
      { text: "14:15 · 꿈의 결창 특별 무대 (5A홀 블루 스테이지)", days: [5] },
      { text: "15:30 · 아이바 아이나 카드 개봉 챌린지 (부스 내, 사전 추첨 당첨자)", days: [5] },
      { text: "12:30 · 아이바 아이나 주사위 챌린지 결승. 참가 시 결승 참가권 필요", days: [6] },
      { text: "상시 · 카드게임 강습, 뱅드림 공연 의상 전시. 무료 오리지널 카드 만들기는 매일 선착순", days: [4, 5, 6] },
    ],
    sources: [
      { label: "부시로드 · 부스 프로그램", url: "https://bushiroad.com/2026bushiroadexpo_korea_booth_kr" },
      { label: "부시로드 · 요일별 시간표", url: "https://bushiroad.com/2026bushiroadexpo_korea_special_kr" },
    ],
  },
  D03: exhibitor(["Play Points 다이아몬드 회원용 VIP 선물"], ["구글플레이 아지트 · Play Points 다이아몬드 회원 대상 라운지"]),
  D04: exhibitor([], ["희망스튜디오 기부 체험 · 게임 플레이존과 굿즈존 운영"]),
  D05: {
    goods: ["무료 룰렛 경품 · 3SKM 클리어파일 또는 3SKM·VOLTACTION·RhyZyGy 엽서 중 랜덤. 재고 소진 시 종료"],
    events: [
      {text:"부스 룰렛은 1인 하루 1회. 설문 응답 시 1회 더 도전할 수 있어요.", days:[4,5,6]},
      {text:"3SKM·VOLTACTION·RhyZyGy 전시와 3SKM·VOLTACTION 특별 영상 상영", days:[4,5,6]},
    ],
    sources:[directory,{label:"ANYCOLOR · 니지산지 부스 특전",url:"https://www.anycolor.co.jp/news/vyrr62oge"}],
  },
  D07: exhibitor([], ["Lenovo Legion 게이밍 기기와 게임 체험"]),
  D08: exhibitor(["AGF 한정 베이비챗 굿즈"], ["비비와 채팅 체험 · 럭키드로우"]),
  D10: {
    goods:["마법소녀 콘셉트 MW:MEU 멤버 굿즈"],
    events:[
      {text:"캐릭터 쿠지 뽑기",days:[4,6]},
      {text:"공식 SNS 구독 인증 시 생수와 사탕 증정",days:[4,6]},
      {text:"MW:MEU 능력 시험에 도전하면 경품 증정. 품목·수량은 미공개",days:[6]},
    ],
    sources:[directory,{label:"MW:MEU · AGF 현장 이벤트",url:"https://x.com/mwmeu_bereo/status/2119701527686242689"}],
  },
  D14: exhibitor([], ["휴대폰으로 굿즈를 스캔해 AR 콘텐츠와 게임 체험"]),
  D17: exhibitor(["그린기린 작품 공식 굿즈 판매"], ["참여형 퀴즈와 무료 코스프레 포토 타임"]),
  D19: exhibitor(["버튜버 TCG 한정 상품 판매"], ["카드·굿즈 전시와 초보자용 게임 체험"]),
  D20: exhibitor(["판매 · 미스틱뮤즈 포토카드와 포토북"], ["전속 코스플레이어 포토 타임·체키 촬영"]),
  D21: exhibitor(["일러스트레이터 협업 한정 카드 슬리브"], []),
  D22: exhibitor(["캐릭터 카드, 스포츠 카드와 카드 굿즈"], []),
  D23: exhibitor([], ["광학식 실시간 모션캡처 시연"]),
  E02: exhibitor(["마도카 마기카 극장판·리본 히어로·카오스 제로 나이트메어 테마 메뉴"], []),
};
