const facilities = 'https://www.kintex.com/web/ko/service/facilities.do?gubun=A05001';
const dc = id => 'https://www.diningcode.com/profile.php?rid=' + id;
const yeolmu = 'https://www.tabling.co.kr/place/677cd4c666de5f06988e043f';

export const venues = [
  {id:274, name:'소담', floor:1, location:'1홀 옆', photo:'수제돈까스', board:true,
    menus:[['수제돈까스',12000],['나물비빔밥',11000]]},
  {id:36, name:'본도시락', floor:1, location:'2홀 앞', photo:'바싹불고기 국반상', board:true,
    menus:[['바싹불고기 국반상',9900],['제육볶음 국반상',10500]], rating:[3,1,'다이닝코드',dc('1fD9KYmAdNQz')]},
  {id:45, name:'공차', floor:1, location:'2홀 앞', photo:'블랙 밀크티 + 펄', board:true,
    menus:[['블랙 밀크티 + 펄 (J)',6500],['아메리카노 (J)',4400]]},
  {id:46, name:'던킨도너츠', floor:1, location:'3홀 앞', photo:'페이머스 글레이즈드', photoType:'브랜드 제품 사진',
    menus:[['페이머스 글레이즈드',1900],['커피',null]], note:'도넛은 브랜드 공시 가격이에요. 이 지점의 가격과 재고는 현장에서 확인하세요.',
    sources:[['던킨 제품 사진','https://www.dunkindonuts.co.kr/menu/view?cat=1&id=536&sub=37'],['브랜드 가격 안내','https://www.edaily.co.kr/News/Read?newsId=03585046645517800']]},
  {id:47, name:'바이트앤레스트 킨텍스', floor:1, location:'4홀 앞', photo:'음료 메뉴판', photoType:'메뉴판', board:true,
    menus:[['아메리카노','4,500~5,000원'],['딸기라떼',5800]]},
  {id:48, name:'뚜레쥬르', floor:1, location:'5홀 앞', photo:'5홀 앞 매장 입구', photoType:'매장 사진',
    menus:[['빵·케이크·커피',null]]},
  {id:275, name:'K-GARDEN', floor:1, location:'5A 입구 앞', photo:'브런치 플레이트', board:true,
    menus:[['브런치 플레이트',14000],['함박스테이크',18000]], rating:[4,1,'다이닝코드',dc('2oICir79EdY7')]},
  {id:272, name:'움버거앤윙스', floor:1, location:'5홀 측면', photo:'오리지널 버거', board:true,
    menus:[['오리지널 버거 단품',5600],['오리지널 버거 세트',9400]], rating:[4.8,2,'다이닝코드',dc('GWWrNnlQlYoL')]},
  {id:276, name:'얌샘김밥', floor:1, location:'5홀 측면', photo:'얌샘김밥 단면', board:true,
    menus:[['얌샘김밥',5000],['얌샘떡볶이',6500]]},
  {id:273, name:'디저트39', floor:1, location:'5홀 측면', photo:'소금빵과 크로칸슈', board:true,
    menus:[['소금빵',4400],['순수우유케이크 (조각)',7000]]},
  {id:240, name:'교동DF', floor:2, location:'1홀 부근', photo:'한식뷔페 반찬',
    menus:[['한식뷔페 (행사 기간)',13000]], note:'뷔페는 방문 후기 가격이에요. 행사별 운영과 당일 메뉴는 현장에서 확인하세요.',
    sources:[['방문 후기 가격',dc('pgWO7YBOxOb0')]]},
  {id:38, name:'본우리반상', floor:2, location:'208호 회의실 앞', photo:'제육불고기 반상', board:true,
    menus:[['제육불고기 반상',13900],['설렁탕 반상',11900]], rating:[2.3,4,'다이닝코드',dc('iaTIoa4g0g5Z')]},
  {id:246, name:'일산열무', floor:3, location:'306호 회의실 앞', photo:'열무국수와 반찬',
    menus:[['열무청보리국수',10000],['열무오색보리비빔밥',12000]], rating:[1.5,2,'테이블링·뽈레',yeolmu],
    sources:[['지점 메뉴 가격',yeolmu]]}
];

function amount(price) {
  if (price === null) return '가격 미확인';
  return typeof price === 'number' ? price.toLocaleString('ko-KR') + '원' : price;
}

function venueCard(v, link, floor) {
  const image = 'assets/dining/' + v.id;
  const caption = v.photoType || '음식 사진';
  const rating = v.rating ? '★ ' + v.rating[0].toFixed(1) + '/5 · ' + v.rating[1] + '명' : '별점 미확인';
  const sourceLinks = [...(v.sources || [])];
  if (v.board) sourceLinks.push(['킨텍스 원본 메뉴판','https://www.kintex.com/imageView3.do?seq='+v.id+'&type=1JP&gubun=M']);
  if (v.rating) sourceLinks.push([v.rating[2]+' 별점',v.rating[3]]);
  return `<li class="diningCard">
    <a class="dishRoute" href="#dine/${v.id}/${floor}"><span class="dishThumb"><img src="${image}.webp" alt="${v.photo}" loading="lazy"><small>${caption}</small></span>
    <span class="dishInfo"><small>${v.floor}층 · ${v.location}</small><strong>${v.name}</strong>
    ${v.menus.map(([name,price]) => `<span class="dishLine"><span>${name}</span> <b>${amount(price)}${v.id===46 && price?' (브랜드가)':''}${v.id===240?' (후기)':''}</b></span>`).join('')}
    <span class="dishFooter"><small>${rating}</small><small>지도 · 길찾기 ›</small></span></span></a>
    <details><summary class="dishMenuToggle">${v.name} ${v.board?'메뉴판':'사진'} 보기</summary>
    <div class="dishDetail"><img src="${image}${v.board?'-menu':''}.webp" loading="lazy" alt="${v.name} ${v.board?'공식 메뉴판':v.photo}">
    <p class="note">${v.note || (v.board?'킨텍스 지점 메뉴판에 표시된 가격입니다.':'킨텍스 제1전시장 지점 안내 사진입니다.')}</p>
    <div class="links">${sourceLinks.map(([label,url])=>link(url,label)).join('')}</div></div>
  </details></li>`;
}

export function diningDirectory(floor, link) {
  const levels = [1,2,3];
  const selected = levels.includes(Number(floor)) ? Number(floor) : 0;
  const onFloor = level => venues.filter(v=>!level || v.floor===level);
  const tabs = [0,...levels].map(level => `<a href="#food/hall${level?'/'+level:''}" ${level===selected?'aria-current="page"':''}>${level?level+'층':'전체'} <small>${onFloor(level).length}</small></a>`).join('');
  const sections = (selected?[selected]:levels).map(level=>`<section class="diningFloor"><h3>${level}층 <small>${onFloor(level).length}곳</small></h3><ul>${onFloor(level).map(v=>venueCard(v,link,selected)).join('')}</ul></section>`).join('');
  return `<h2>제1전시장 식당·카페</h2><nav class="floorFilters" aria-label="식당 층 선택">${tabs}</nav>${sections}<p class="note">12월 4일 확인 · 가격은 대표 메뉴 기준이며 행사 중 달라질 수 있어요. 별점은 지점별 후기의 5점 만점 평점이에요.</p><div class="links">${link(facilities,'킨텍스 식음시설 안내')}</div>`;
}
