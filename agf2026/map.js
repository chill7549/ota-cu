import {booths} from './booths.js';
import {makeRouter} from './routing.js';

const W=1550,H=914;
let routerPromise;
let currentObserver;
let tourWorker;
export function unmountMap(){
  currentObserver?.disconnect();
  tourWorker?.terminate();
  tourWorker=null;
}
function loadRouter(){
  if(!routerPromise) routerPromise=fetch('./assets/aisles.bin').then(async r=>{
    if(!r.ok)throw Error('통로 지도를 열 수 없어요');
    const bytes=new Uint8Array(await r.arrayBuffer());
    if(bytes.length!==11030)throw Error('통로 파일을 다시 저장해 주세요');
    return makeRouter(bytes,booths);
  }).catch(e=>{routerPromise=null;throw e});
  return routerPromise;
}
const ns='http://www.w3.org/2000/svg';
function svgNode(tag,attrs,text){
  const el=document.createElementNS(ns,tag);
  for(const [name,value] of Object.entries(attrs))el.setAttribute(name,value);
  if(text)el.textContent=text;
  return el;
}
function boothLayer(layer,picking){
  const blocks=new Map();
  const measure=document.createElement('canvas').getContext('2d');
  measure.font='600 10px -apple-system, sans-serif';
  for(const b of booths){
    const [x,y,w,h]=b.bounds,cx=x+w/2,cy=y+h/2;
    const box=svgNode('g',{'data-booth':b.id,'class':'fieldBlock field'+b.id[0]});
    if(!picking){
      box.setAttribute('role','button');box.setAttribute('tabindex','0');
      box.setAttribute('aria-label',b.id+' '+b.name);
      box.setAttribute('aria-pressed','false');
    }
    box.append(svgNode('title',{},b.id+' · '+b.name),svgNode('rect',{x,y,width:w,height:h}));
    const usable=w*.93;
    // For narrow footprints, wrap the short map name before reducing the type.
    const ratio=text=>Math.max(1,measure.measureText(text).width/10);
    let lines=[b.label];
    if(ratio(b.label)*Math.min(9,h*.26)>usable && b.label.length>3){
      let split=1,score=Infinity;
      for(let n=1;n<b.label.length;n++){
        const parts=[b.label.slice(0,n).trim(),b.label.slice(n).trim()];
        const cost=Math.max(...parts.map(ratio))+(b.label[n]===' '||b.label[n-1]===' '?0:.35);
        if(cost<score){split=n;score=cost;}
      }
      lines=[b.label.slice(0,split).trim(),b.label.slice(split).trim()];
    }
    const sub=Math.min(11,h/(lines.length+1.7)*.83,usable/Math.max(...lines.map(ratio)));
    const code=Math.min(16,h*.41,usable/2);
    const lineHeight=sub*1.12;
    const top=cy-(code+lineHeight*lines.length)/2;
    box.append(svgNode('text',{x:cx,y:top+code*.83,'font-size':code,'class':'fieldCode'},b.id));
    lines.forEach((line,n)=>box.append(svgNode('text',{x:cx,y:top+code+lineHeight*(n+.85),'font-size':sub},line)));
    blocks.set(b.id,box);layer.append(box);
  }
  return blocks;
}
// Hall-level labels sit beneath the printed hall numbers, away from selectable booths.
function gateLabels(svg){
  const layer=svgNode('g',{'class':'gateLabels','pointer-events':'none'});
  for(const [x,label,color] of [[139,'1홀 · 패스트 입장','#245641'],[449,'2홀 · 출구','#633b79']]){
    const group=svgNode('g',{transform:'translate('+x+' 881)'});
    group.append(svgNode('rect',{x:-88,y:-15,width:176,height:30,rx:7,fill:color}),svgNode('text',{'text-anchor':'middle',y:6,fill:'white','font-size':20,'font-weight':700},label));
    layer.append(group);
  }
  svg.append(layer);
}
export function mapPanel(picking=false,tour=false,food=null){
  const endLabel=food?(food.event?'◆ 음식 부스':'◆ 2홀 출구 방면'):tour?'숫자 · 방문 순서':'◆ 목적 부스';
  const legend=picking?'<div class="mapLegend"><i>● 출발</i><b>'+endLabel+'</b><span>보라색 선 · 추천 통로</span></div>':'';
  const hallPicker=picking?'<strong>전시장 배치도</strong>':'<label class="hallPicker">홀 이동 <select aria-label="지도에서 이동할 홀"><option value="">선택</option>'+[1,2,3,4,5].map(n=>'<option value="'+n+'">'+n+'홀</option>').join('')+'</select></label>';
  return '<div class="tools">'+hallPicker+'<div><button data-zoom="out" aria-label="지도 축소">−</button><button data-zoom="in" aria-label="지도 확대">＋</button><button data-zoom="fit" aria-label="전시장 전체 보기">전체</button></div></div><div class="mapport" tabindex="0" aria-label="부스 지도. 확대한 뒤 지도를 밀어 이동할 수 있습니다"><svg xmlns="'+ns+'" viewBox="0 0 1550 914" role="group" aria-label="킨텍스 제1전시장 1~5홀"><image href="assets/floor_2.jpg" width="1550" height="914" preserveAspectRatio="none"/><g class="boothLayer"></g><g class="overlay" pointer-events="none"></g></svg></div>'+legend;
}
export async function mountMap(root,{booth,start=null,picking=false,onPick,onBooth,notify,onRoute,tourIds,fixedOrder=false,onTour,food=null,startBooth=null}){
  const svg=root.querySelector('svg'),port=root.querySelector('.mapport'),overlay=root.querySelector('.overlay');
  const blocks=boothLayer(svg.querySelector('.boothLayer'),picking&&!food);
  if(!food)gateLabels(svg);
  let marked;
  let zoom=1,origin=start,chosen=booth,points=[],router;
  let plan=null,activeLeg=-1;
  const marker=(x,y,color,shape)=>{
    const scale=Math.min(3.5,Math.max(.6,W/(svg.clientWidth||W)));
    const symbol=shape==='start'?'<circle r="5"/>':'<path d="M0 0l-5 -8a6 6 0 1 1 10 0z"/>';
    return '<g transform="translate('+x+' '+y+') scale('+scale+')" fill="'+color+'" stroke="white" stroke-width="1.3">'+symbol+'</g>';
  };
  function draw(){
    if(food){
      const eventBooth=food.event && booths.find(b=>b.id===food.id);
      const end=eventBooth || {x:450,y:794};
      const source=blocks.get(startBooth);
      if(marked!==source){
        marked?.classList.remove('isSelected');marked?.setAttribute('aria-pressed','false');
        source?.classList.add('isSelected');source?.setAttribute('aria-pressed','true');marked=source;
      }
      points=router?router.foodRoute(origin,startBooth,eventBooth?.id):[];
      overlay.replaceChildren();
      if(points.length)overlay.append(svgNode('polyline',{points:points.map(p=>p.x+','+p.y).join(' '),class:'tourLine'}));
      overlay.insertAdjacentHTML('beforeend',marker(end.x,end.y,'#542dc5','end'));
      const first=points[0] || (!startBooth && origin);
      if(first)overlay.insertAdjacentHTML('beforeend',marker(first.x,first.y,'#ee5131','start'));
      const label=eventBooth?food.id+' '+food.name:food.name+' · '+food.floor+'층 '+(food.floor>1?'올라가는 곳 방면':'방면');
      const hall=food.hall;
      const scale=Math.max(1,Math.min(2.6,W/(svg.clientWidth||W)));
      const half=Math.min(158,Math.max(80,label.length*6.5));
      const targetX=eventBooth?eventBooth.x:[155,450,760,1060,1385][hall-1];
      const x=Math.max(half*scale+3,Math.min(W-half*scale-3,targetX));
      const y=eventBooth?eventBooth.y+30*scale:H-20*scale;
      const tag=svgNode('g',{class:'diningMapTag',transform:'translate('+x+' '+y+') scale('+scale+')'});
      tag.append(svgNode('rect',{x:-half,y:-19,width:half*2,height:37,rx:7}),svgNode('text',{'text-anchor':'middle',y:6},label));overlay.append(tag);
      if(router)onRoute?.(points);
      return;
    }
    if(tourIds){
      overlay.replaceChildren();
      for(const [i,leg] of (plan?.legs||[]).entries()){
        if(activeLeg!==-1 && activeLeg!==i)continue;
        overlay.append(svgNode('polyline',{points:leg.points.map(p=>p.x+','+p.y).join(' '),class:'tourLine'}));
      }
      const legStart=activeLeg<0?origin:plan.legs[activeLeg].points[0];
      if(legStart)overlay.insertAdjacentHTML('beforeend',marker(legStart.x,legStart.y,'#ee5131','start'));
      for(const [i,leg] of (plan?.legs||[]).entries()){
        if(activeLeg!==-1 && activeLeg!==i)continue;
        const stop=booths.find(b=>b.id===leg.id);
        const scale=Math.max(.7,Math.min(4,W/(svg.clientWidth||W)));
        const pin=svgNode('g',{transform:'translate('+stop.x+' '+stop.y+') scale('+scale+')','class':'tourPin'});
        pin.append(svgNode('circle',{r:9}),svgNode('text',{y:3.5},String(i+1)));
        overlay.append(pin);
      }
      return;
    }
    if(marked!==chosen){
      if(marked){const old=blocks.get(marked.id);old.classList.remove('isSelected');if(!picking)old.setAttribute('aria-pressed','false');}
      if(chosen){const next=blocks.get(chosen.id);next.classList.add('isSelected');if(!picking)next.setAttribute('aria-pressed','true');}
      marked=chosen;
    }
    points=router&&origin&&chosen?router.route(origin,chosen):[];
    const poly=points.map(p=>p.x+','+p.y).join(' ');
    overlay.innerHTML=(points.length?'<polyline points="'+poly+'" fill="none" stroke="white" stroke-width="9" stroke-linejoin="round"/><polyline points="'+poly+'" fill="none" stroke="#5025c5" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>'+marker(points.at(-1).x,points.at(-1).y,'#542dc5','end'):'')+(origin?marker(origin.x,origin.y,'#ee5131','start'):'');
    if(router)onRoute?.(points);
  }
  function size(action='fit',target=null){
    const oldWidth=svg.clientWidth||port.clientWidth;
    const cx=(port.scrollLeft+port.clientWidth/2)/oldWidth,cy=(port.scrollTop+port.clientHeight/2)/(oldWidth*H/W);
    if(action==='initial')zoom=picking?1:Math.max(1,Math.min(6,W*.90/port.clientWidth));
    else if(action==='hall')zoom=Math.max(1,W/350);
    else if(action==='leg'||action==='pinch')zoom=target.zoom;
    else if(action==='fit')zoom=1;
    else if(action==='in')zoom=Math.min(32,zoom*2);
    else if(action==='out')zoom=Math.max(1,zoom/2);
    const w=port.clientWidth*zoom;
    svg.style.width=w+'px';svg.style.height=(w*H/W)+'px';
    if(action!=='pinch')draw();
    port.style.height=Math.min(w*H/W+2,Math.min(445,Math.max(250,window.innerHeight*.41)))+'px';
    if(action==='pinch'){
      port.scrollTo(target.mapX*w-target.x,target.mapY*w*H/W-target.y);
      return;
    }
    if(zoom===1){port.scrollTo(0,0);return}
    const selectedVisible=chosen && Math.abs(chosen.x/W-cx)*oldWidth<port.clientWidth/2 && Math.abs(chosen.y/H-cy)*oldWidth*H/W<port.clientHeight/2;
    const focus=target || (action==='initial'||(action==='in'&&selectedVisible)?chosen:null);
    port.scrollTo((focus?focus.x/W:cx)*w-port.clientWidth/2,(focus?focus.y/H:cy)*w*H/W-port.clientHeight/2);
  }
  size('initial');
  // Keep the same map coordinate under the midpoint, including when both fingers move.
  const touches=new Map();
  let pinch=null,dragged=false,lastFinger=null;
  function fingerPair(){
    const [a,b]=touches.values(),rect=port.getBoundingClientRect();
    return {x:(a.x+b.x)/2-rect.left-port.clientLeft,y:(a.y+b.y)/2-rect.top-port.clientTop,
      distance:Math.max(1,Math.hypot(a.x-b.x,a.y-b.y))};
  }
  function beginPinch(){
    const p=fingerPair();
    pinch={zoom,distance:p.distance,mapX:(port.scrollLeft+p.x)/svg.clientWidth,mapY:(port.scrollTop+p.y)/svg.clientHeight};
  }
  port.addEventListener('pointerdown',e=>{
    if(e.pointerType!=='touch'){dragged=false;return}
    if(!touches.size){dragged=false;lastFinger={x:e.clientX,y:e.clientY}}
    touches.set(e.pointerId,{x:e.clientX,y:e.clientY});
    if(touches.size===2){dragged=true;beginPinch()}
  });
  port.addEventListener('pointermove',e=>{
    if(!touches.has(e.pointerId))return;
    const here={x:e.clientX,y:e.clientY};
    touches.set(e.pointerId,here);
    if(touches.size>=2){
      const p=fingerPair();
      size('pinch',{...p,mapX:pinch.mapX,mapY:pinch.mapY,zoom:Math.max(1,Math.min(32,pinch.zoom*p.distance/pinch.distance))});
    }else if(lastFinger){
      const dx=lastFinger.x-here.x,dy=lastFinger.y-here.y;
      if(!dragged && Math.hypot(dx,dy)<5)return;
      dragged=true;lastFinger=here;
      const top=port.scrollTop;
      port.scrollBy(dx,dy);
      if(Math.abs(dy)>Math.abs(dx))window.scrollBy(0,dy-(port.scrollTop-top));
    }
  });
  function endTouch(e){
    if(!touches.delete(e.pointerId))return;
    if(touches.size>=2){beginPinch();return}
    if(pinch){pinch=null;draw()}
    lastFinger=touches.values().next().value||null;
  }
  port.addEventListener('pointerup',endTouch);
  port.addEventListener('pointercancel',endTouch);
  port.addEventListener('lostpointercapture',endTouch);
  function showLeg(idx){
    activeLeg=idx;
    if(idx<0){size('fit');return}
    const points=plan.legs[idx].points,stop=booths.find(b=>b.id===plan.legs[idx].id);
    const xs=[stop.x,...points.map(p=>p.x)],ys=[stop.y,...points.map(p=>p.y)];
    const left=Math.min(...xs),right=Math.max(...xs),top=Math.min(...ys),bottom=Math.max(...ys);
    const scale=Math.min((port.clientWidth-32)/Math.max(1,right-left),(Math.min(445,Math.max(250,window.innerHeight*.41))-32)/Math.max(1,bottom-top));
    size('leg',{x:(left+right)/2,y:(top+bottom)/2,zoom:Math.max(1,Math.min(8,scale*W/port.clientWidth))});
  }
  function calculateTour(){
    if(!tourIds?.length || !origin || !root.isConnected)return;
    tourWorker?.terminate();plan=null;activeLeg=-1;draw();onTour({loading:true});
    const fail=()=>onTour({error:'현장 자료 저장 상태를 확인하고 출발점을 다시 찍어 주세요.'});
    try{
      const worker=new Worker(new URL('./tour-worker.js',import.meta.url),{type:'module'});
      tourWorker=worker;
      worker.onmessage=({data})=>{
        if(tourWorker!==worker || !root.isConnected)return;
        worker.terminate();tourWorker=null;
        if(data.error){onTour(data);return}
        plan=data.plan;draw();onTour({plan,showLeg});
      };
      worker.onerror=()=>{if(tourWorker===worker){worker.terminate();tourWorker=null;fail()}};
      worker.postMessage({start:origin,ids:tourIds,fixedOrder});
    }catch{fail()}
  }
  root.querySelectorAll('[data-zoom]').forEach(b=>b.onclick=()=>size(b.dataset.zoom));
  const picker=root.querySelector('.hallPicker select');
  if(picker)picker.onchange=()=>{
    if(picker.value)size('hall',{x:[140,450,760,1060,1390][Number(picker.value)-1],y:450});
    picker.value='';
  };
  currentObserver?.disconnect();
  const observer=new ResizeObserver(entries=>{
    const width=entries[0].contentRect.width;
    if(Math.abs(svg.clientWidth-width*zoom)>2)size('resize');
    if(!root.isConnected)observer.disconnect();
  }); observer.observe(port);currentObserver=observer;
  function select(target){
    const id=target.closest('[data-booth]')?.dataset.booth;
    if(!id)return;
    chosen=booths.find(b=>b.id===id);draw();onBooth?.(chosen);
  }
  function pickFoodBooth(id){
    startBooth=id;onBooth?.(booths.find(b=>b.id===id));draw();
  }
  svg.onkeydown=e=>{if((!picking||food)&&(e.key==='Enter'||e.key===' ')&&e.target.hasAttribute('data-booth')){e.preventDefault();if(food)pickFoodBooth(e.target.dataset.booth);else select(e.target)}};
  svg.onclick=e=>{
    if(dragged && e.detail!==0)return;
    const rect=svg.getBoundingClientRect(),x=(e.clientX-rect.left)*W/rect.width,y=(e.clientY-rect.top)*H/rect.height;
    if(picking){
      const id=e.target.closest('[data-booth]')?.dataset.booth;
      if(food&&id){pickFoodBooth(id);return}
      if(!router){notify('통로 지도를 준비하고 있어요. 잠시 후 다시 눌러주세요.');return}
      const hit=router.snap(x,y,9);
      if(!hit){notify('부스 사이의 흰색 통로를 눌러주세요. 확대하면 더 정확해요.');return}
      origin=hit;startBooth=null;onPick?.(hit);draw();calculateTour();return;
    }
    select(e.target);
  };
  try{router=await loadRouter();if(root.isConnected){draw();calculateTour()}}
  catch(e){if(root.isConnected){if(tourIds)onTour({error:e.message});else notify(e.message)}}
}
