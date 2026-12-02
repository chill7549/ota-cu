import {booths} from './booths.js';
import {makeRouter} from './routing.js';

const W=1550,H=914;
let routerPromise;
let currentObserver;
function loadRouter(){
  if(!routerPromise) routerPromise=fetch('./assets/aisles.bin').then(async r=>{
    if(!r.ok)throw Error('통로 지도를 열 수 없어요');
    const bytes=new Uint8Array(await r.arrayBuffer());
    if(bytes.length!==11030)throw Error('통로 파일을 다시 저장해 주세요');
    return makeRouter(bytes,booths);
  }).catch(e=>{routerPromise=null;throw e});
  return routerPromise;
}
export function mapPanel(){
  return '<div class="tools"><strong>공식 부스 배치도</strong><div><button data-zoom="out" aria-label="지도 축소">−</button><button data-zoom="in" aria-label="지도 확대">＋</button><button data-zoom="fit">전체</button></div></div><div class="mapport" tabindex="0" aria-label="좌우로 이동하거나 확대할 수 있는 부스 지도"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1550 914" role="img" aria-label="킨텍스 제1전시장 1~5홀 공식 배치도"><image href="assets/floor_2.jpg" width="1550" height="914"/><g class="overlay" pointer-events="none"></g></svg></div><div class="mapLegend"><i>● 출발</i><b>◆ 목적 부스</b><span>보라색 선 · 추천 통로</span></div>';
}
export async function mountMap(root,{booth,start=null,picking=false,onPick,onBooth,notify,onRoute}){
  const svg=root.querySelector('svg'),port=root.querySelector('.mapport'),overlay=root.querySelector('.overlay');
  let zoom=1,origin=start,chosen=booth,points=[],router;
  const marker=(x,y,color,shape)=>{
    const scale=Math.min(3.5,Math.max(.6,W/(svg.clientWidth||W)));
    const symbol=shape==='start'?'<circle r="5"/>':'<path d="M0 0l-5 -8a6 6 0 1 1 10 0z"/>';
    return '<g transform="translate('+x+' '+y+') scale('+scale+')" fill="'+color+'" stroke="white" stroke-width="1.3">'+symbol+'</g>';
  };
  function draw(){
    points=router&&origin&&chosen?router.route(origin,chosen):[];
    const poly=points.map(p=>p.x+','+p.y).join(' ');
    overlay.innerHTML=(points.length?'<polyline points="'+poly+'" fill="none" stroke="white" stroke-width="9" stroke-linejoin="round"/><polyline points="'+poly+'" fill="none" stroke="#5025c5" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>'+marker(points.at(-1).x,points.at(-1).y,'#542dc5','end'):'')+(chosen?'<circle cx="'+chosen.x+'" cy="'+chosen.y+'" r="17" fill="none" stroke="#4a22bc" stroke-width="3" stroke-dasharray="4 3"/>':'')+(origin?marker(origin.x,origin.y,'#ee5131','start'):'');
    if(router)onRoute?.(points);
  }
  function size(action='fit'){
    const oldWidth=svg.clientWidth||port.clientWidth;
    const cx=(port.scrollLeft+port.clientWidth/2)/oldWidth,cy=(port.scrollTop+port.clientHeight/2)/(oldWidth*H/W);
    zoom=action==='fit'?1:action==='in'?Math.min(8,zoom*2):Math.max(1,zoom/2);
    const w=port.clientWidth*zoom;
    svg.style.width=w+'px';svg.style.height=(w*H/W)+'px';
    draw();
    port.style.height=Math.min(w*H/W+2,Math.min(445,Math.max(250,window.innerHeight*.41)))+'px';
    if(zoom===1){port.scrollTo(0,0);return}
    const focus=chosen&&oldWidth<=port.clientWidth+2?chosen:null;
    port.scrollTo((focus?focus.x/W:cx)*w-port.clientWidth/2,(focus?focus.y/H:cy)*w*H/W-port.clientHeight/2);
  }
  size();
  root.querySelectorAll('[data-zoom]').forEach(b=>b.onclick=()=>size(b.dataset.zoom));
  currentObserver?.disconnect();
  const observer=new ResizeObserver(entries=>{
    const width=entries[0].contentRect.width;
    if(Math.abs(svg.clientWidth-width*zoom)>2)size('fit');
    if(!root.isConnected)observer.disconnect();
  }); observer.observe(port);currentObserver=observer;
  window.addEventListener('hashchange',()=>observer.disconnect(),{once:true});
  svg.onclick=e=>{
    const rect=svg.getBoundingClientRect(),x=(e.clientX-rect.left)*W/rect.width,y=(e.clientY-rect.top)*H/rect.height;
    if(picking){
      if(!router){notify('통로 지도를 준비하고 있어요. 잠시 후 다시 눌러주세요.');return}
      const hit=router.snap(x,y,9);
      if(!hit){notify('부스 사이의 흰색 통로를 눌러주세요. 확대하면 더 정확해요.');return}
      origin=hit;onPick?.(hit);draw();return;
    }
    let nearest,dist=Infinity;
    for(const b of booths){const d=Math.hypot(b.x-x,b.y-y);if(d<dist){nearest=b;dist=d}}
    if(dist<=55){chosen=nearest;draw();onBooth?.(nearest)}else notify('부스 번호를 누르거나 기업명을 검색해 주세요.');
  };
  try{router=await loadRouter();if(root.isConnected)draw()}
  catch(e){if(root.isConnected)notify(e.message)}
}
