// Exhibitor announcements, checked 2026-12-04 KST. These are not live stock counts.
const allDays = [4, 5, 6];
export const sales = {
  B03: [
    { zone: '대원미디어 · AMNIBUS', days: allDays, items: [
      '최애의 아이 AMNIBUS 굿즈', 'WIND BREAKER AMNIBUS 굿즈', '은혼 AMNIBUS 굿즈'
    ], source: 'https://x.com/daewonmedia_tv/status/2128037097101734243' },
    { zone: '대원씨아이', days: allDays, items: [
      '카구라바치 12권 특별판', '봇치 더 록! 외전 히로이 키쿠리의 과음일기 7권 특별판',
      '애니메이션 봇치 더 록! 원화집', '황천의 츠가이 13권'
    ], source: 'https://x.com/dw_ci/status/2125106845840798132' },
    { zone: '대원씨아이', days: allDays, items: [
      '원신 공식 일러스트집 제3권', '먼작귀 트윙클·플라워 스탠딩 스티커', '먼작귀 씰스티커북',
      '먼작귀 스티커미니북', '먼작귀 목표달성스티커북'
    ], source: 'https://x.com/dw_ci/status/2127614092827676767' },
    { zone: '학산문화사 · 코믹팝', days: allDays, items: [
      '블루 아카이브 밀레니엄 세미나 Winter Night Party MD',
    ], source: 'https://x.com/comicpop_store/status/2126586899837923372',
    note: '3만 원당 랜덤 홀로그램 엽서, 10만 원 이상 일러스트 보드(1인 1개)는 구매 특전입니다.' },
    { zone: '학산문화사 · 코믹팝', days: allDays, items: [
      '니케 대원 모집 초콜릿 1탄 스페셜 에디션', '니케 대원 모집 초콜릿 2탄'
    ], source: 'https://x.com/comicpop_store/status/2126224519547506924' },
    { zone: '니벨아레나', days: allDays, items: [
      '블루 아카이브 컬렉션 박스', '블루 아카이브 플레이 매트 세트', '블루 아카이브 플라스틱 덱 케이스',
      '블루 아카이브 아크릴 스탠드', '블루 아카이브 카드 일러스트 담요', '니케 카드 일러스트 담요'
    ], source: 'https://x.com/NivelArena/status/2127991571044016298' }
  ],
  B08: [
    { zone: 'KADOKAWA SHOP', days: allDays, items: [
      '리제로 반짝이 트레이딩 캔뱃지 10th Anniversary ver. PACK · 7,500원',
      '코노스바 반짝이 트레이딩 캔뱃지 Cheerful ver. PACK · 7,500원',
      '문호 스트레이독스 나카지마 아츠시 아크릴 스탠드 AGF2026 ver. · 20,500원',
      '최애의 아이 아쿠아 아크릴 스탠드 피규어 (하고이타) · 24,000원'
    ], source: 'https://group.kadokawa.co.jp/information/promotional_topics/article-16267.html' }
  ],
  C03: [
    { zone: '디앤씨미디어', days: allDays, items: [
      '청춘? 일상! 블루 아카이브 2권 특별판 · 53,000원', '청춘? 일상! 블루 아카이브 1권 일반판'
    ], source: 'https://x.com/dnc_comics/status/2127311671186100467' }
  ],
  C08: [
    { zone: '소미미디어', days: allDays, items: [
      '그 비스크 돌은 사랑을 한다 박스판', '학생회에도 구멍은 있다 13권', '묘쌤은 이렇게 말했다 12권'
    ], source: 'https://x.com/SomyMedia/status/2123293603711897839' }
  ],
  C13: [
    { zone: '아미아미', days: allDays, items: ['사노바위치 굿즈'], source: 'https://x.com/amiami_k_event/status/2126240864598933991' }
  ]
};
export const salesFor = (id,day) => (sales[id] || []).filter(entry => entry.days.includes(day));
export const salesSearchText = (id,day) => salesFor(id,day).flatMap(({zone,items})=>[zone,...items]).join(' ');
