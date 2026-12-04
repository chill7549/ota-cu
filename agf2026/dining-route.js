import {venues} from './dining.js';
import {booths} from './booths.js';
import {mapPanel} from './map.js';

// Bounds of the printed labels on the KINTEX 1 facilities plan (1200 × 799).
const labels = {
  274:[52,321,84,53], 36:[152,418,85,52], 45:[342,331,86,52],
  46:[265,445,86,53], 47:[455,331,86,52], 48:[567,331,87,52],
  275:[575,510,83,46], 272:[678,270,68,25], 276:[678,245,68,25],
  273:[678,295,68,24], 240:[722,448,56,65], 38:[940,500,84,47],
  246:[874,288,71,36]
};
const plans = {1:[37,208,710,362], 2:[716,411,454,183], 3:[754,221,382,182]};
const foodBooths = {E01:'메가박스',E02:'애니플러스 콜라보 카페',E03:'오사카당고'};
export function diningDestination(id) {
  if (Object.hasOwn(foodBooths,id)) return {id,name:foodBooths[id],event:true,floor:1,location:'4홀 '+id};
  const shop=venues.find(v=>String(v.id)===id);
  if(!shop)return null;
  const hall={274:1,36:2,45:2,46:3,47:4,48:5,275:5,272:5,276:5,273:5,240:1,38:3,246:3}[shop.id];
  return {...shop,hall};
}
function lobbyDirections(v) {
  if (v.id===240) return ['2홀 출구로 나와 로비에서 1홀 쪽으로 이동하세요.','1홀과 2홀 사이, 본도시락 옆 계단으로 2층에 올라가세요.','2층 1홀 쪽 푸드코트 입구에서 교동DF를 찾으세요.'];
  if (v.floor>1) return ['2홀 출구로 나와 로비에서 3홀 쪽으로 이동하세요.','3홀 앞 던킨도너츠와 세븐일레븐 사이의 엘리베이터에서 '+v.floor+'층 회의실 방면 표지를 확인하고 올라가세요.',
    v.floor===2?'2층에서 206~208호 표지를 따라가면 208호 앞에 본우리반상이 있어요.':'3층에서 305~307호 표지를 따라가면 306호 앞에 일산열무가 있어요.'];
  if (v.id===36) return ['2홀 출구로 나와 로비에서 1홀 쪽 계단 방향을 보세요.','1층 로비 계단 옆 본도시락을 찾으세요.'];
  if (v.id===45) return ['2홀 출구로 나와 3홀 방향으로 로비를 따라가세요.','2홀 앞 공차 간판을 찾으세요.'];
  const direction=v.id===274?'1홀':v.id===46?'3홀':v.id===47?'4홀':'5홀';
  return ['2홀 출구로 나와 1층 로비를 '+direction+' 방향으로 따라가세요.',v.location+'에서 '+v.name+' 간판을 찾으세요.'];
}
function floorPlan(level, box, caption) {
  const [x,y,w,h]=plans[level];
  const [left,top,width,height]=box;
  const view=[x,y,w,h].join(' ');
  const zoomWidth=Math.min(w, Math.max(width*3.5,175));
  const zoomHeight=Math.min(h,zoomWidth*h/w);
  const zoom=[Math.max(x,Math.min(x+w-zoomWidth,left+width/2-zoomWidth/2)),Math.max(y,Math.min(y+h-zoomHeight,top+height/2-zoomHeight/2)),zoomWidth,zoomHeight].join(' ');
  return `<figure class="facilityPlan"><figcaption><b>${level}층 · ${caption}</b><button type="button" data-plan-zoom aria-pressed="false">확대</button></figcaption>
    <svg viewBox="${view}" data-full="${view}" data-close="${zoom}" role="img" aria-label="${level}층 킨텍스 안내도, 테두리로 표시한 ${caption}">
    <image href="assets/dining/floor-${level}.webp" x="${x}" y="${y}" width="${w}" height="${h}"/>
    <rect class="facilityHalo" x="${left-2}" y="${top-2}" width="${width+4}" height="${height+4}" rx="4"/>
    <rect class="facilityMark" x="${left-2}" y="${top-2}" width="${width+4}" height="${height+4}" rx="4"/>
    </svg></figure>`;
}
export function diningRoutePage(v, visit, fromFloor) {
  const back=[1,2,3].includes(Number(fromFloor))?'/'+Number(fromFloor):'';
  const source=visit.foodOrigin;
  const options=booths.map(b=>`<option value="${b.id}" ${source===b.id?'selected':''}>${b.id} · ${b.name.replaceAll('&','&amp;').replaceAll('<','&lt;')}</option>`).join('');
  const steps=v.event?[]:lobbyDirections(v);
  return `<a class="back" href="#food/hall${back}">‹ 먹거리 목록</a>
    <p class="eyebrow">먹거리 길찾기 · ${v.floor}층 · ${v.location}</p><h1 class="articleTitle">${v.name}</h1>
    <label class="diningOrigin">지금 있는 부스<select id="foodOrigin"><option value="">${visit.start?'저장한 통로 출발점':'부스를 선택하세요'}</option>${options}</select></label>
    <p id="foodRouteStatus" class="routeInfo" role="status">지도에서 현재 부스나 흰색 통로를 눌러 출발할 수 있어요.</p>
    <div id="foodCanvas">${mapPanel(true,false,v)}</div>
    ${v.event?'':`<section class="section"><h2>2홀 출구에서 ${v.name}까지</h2><ol class="foodSteps">${steps.map(s=>'<li>'+s+'</li>').join('')}</ol>
    ${v.floor===1?'':floorPlan(1,v.id===240?[141,438,17,21]:[374,450,18,23],v.id===240?'본도시락 옆 계단':'3홀 앞 로비 엘리베이터')}
    ${floorPlan(v.floor,labels[v.id],v.name+' 위치')}
    <p class="note">현장 출구 통제와 승강기 운행은 안내 표지를 확인하세요. 식사 후 행사장에 돌아올 예정이면 나가기 전에 팔찌의 재입장 조건을 확인하세요.</p>
    <div class="links"><a href="https://www.kintex.com/web/ko/service/facilities.do?gubun=A05001" target="_blank" rel="noopener noreferrer">킨텍스 공식 편의시설 안내 ↗</a><a href="https://www.agfkorea.com/ticket" target="_blank" rel="noopener noreferrer">AGF 입장권 안내 ↗</a></div></section>`}`;
}
