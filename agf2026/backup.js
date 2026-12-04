import {booths} from './booths.js';
import './stage-data.js';

const format = 'ota-cu/agf2026/visit-backup';
const days = [4,5,6];
const boothIds = new Set(booths.map(b=>b.id));
const stageDay = new Map(globalThis.agfStageCalendar.performances.map(s=>[s.id,s.day]));
const invalidMessage = 'AGF 2026 오타큐에서 저장한 올바른 백업 파일을 선택해 주세요.';

function ids(value, allowed) {
  if (!Array.isArray(value) || !value.every(id=>typeof id==='string' && allowed(id)) || new Set(value).size!==value.length) throw new Error(invalidMessage);
  return value.slice();
}

function readBackup(text) {
  let file;
  try { file=JSON.parse(text); } catch { throw new Error(invalidMessage); }
  if (file?.format!==format || file.version!==1 || !days.includes(file.day) || !file.visits) throw new Error(invalidMessage);
  const visits={};
  for (const day of days) {
    const row=file.visits[day];
    if (!row || typeof row!=='object') throw new Error(invalidMessage);
    const fav=ids(row.fav,id=>boothIds.has(id));
    const order=row.order===null ? null : ids(row.order,id=>fav.includes(id));
    if (order && order.length!==fav.length) throw new Error(invalidMessage);
    const shows=ids(row.shows,id=>stageDay.get(id)===day);
    const notified=ids(row.notified,id=>shows.includes(id));
    visits[day]={fav,order,shows,notified};
  }
  return {day:file.day,visits};
}

function saveBackup(state) {
  const visits={};
  for (const day of days) {
    const {fav,order,shows,notified}=state.visits[day];
    visits[day]={fav,order,shows,notified:notified.filter(id=>shows.includes(id))};
  }
  const now=new Date();
  const text=JSON.stringify({format,version:1,createdAt:now.toISOString(),day:state.day,visits},null,2);
  const url=URL.createObjectURL(new Blob([text],{type:'application/json'}));
  const a=document.createElement('a');
  a.href=url;
  a.download='오타큐-AGF2026-'+now.toISOString().replace(/[:.]/g,'-')+'.json';
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(()=>URL.revokeObjectURL(url),60000);
}

export function backupPanel(getState, restore) {
  const panel=document.createElement('section');
  panel.className='section';panel.id='personalBackup';
  panel.innerHTML=`<h2>내 방문 백업·복원</h2>
    <p class="note">이 핸드폰의 금·토·일 찜한 부스, 방문 순서, 체크한 공연 알림을 파일 하나에 담아요. 파일은 직접 선택한 위치에 저장되며 오타큐 서버로 전송되지 않아요.</p>
    <div class="actions"><button class="secondary" type="button" data-export>백업 파일 저장</button><button class="secondary" type="button" data-import>백업 불러오기</button></div>
    <details class="help"><summary>홈 화면에 다시 추가할 때</summary><p>기존 아이콘에서 먼저 백업하세요. 아이폰에서 파일 미리보기가 열리면 공유 → 파일에 저장을 선택하세요. 새 아이콘에서 백업 불러오기를 누르고 같은 파일을 선택하세요.</p></details>
    <input type="file" accept=".json,application/json" hidden>
    <p class="note" role="status" data-message></p>
    <div class="panel" data-preview hidden><h3>복원할 방문 기록</h3><ul></ul>
    <p class="note">복원하면 이 핸드폰에 있는 세 날짜의 찜·순서·공연 선택을 선택한 백업 내용으로 교체해요. 캘린더에 등록된 일정은 별도로 관리돼요.</p>
    <div class="actions"><button class="primary" type="button" data-apply>이 내용으로 복원</button><button class="secondary" type="button" data-cancel>취소</button></div></div>`;
  const input=panel.querySelector('input'), preview=panel.querySelector('[data-preview]'), message=panel.querySelector('[data-message]');
  let pending=null, selection=0;
  function reset() {
    selection++;
    pending=null;
    input.value='';
    preview.hidden=true;
    message.textContent='';
  }
  panel.querySelector('[data-export]').onclick=()=>{
    saveBackup(getState());
    message.textContent='백업 파일을 내려받습니다. 다운로드 또는 파일 앱에서 확인하세요.';
  };
  panel.querySelector('[data-import]').onclick=()=>{reset();input.click()};
  input.onchange=async()=>{
    const file=input.files[0], current=selection;
    if (!file) return;
    try {
      if (file.size>128*1024) throw new Error(invalidMessage);
      const data=readBackup(await file.text());
      if (!panel.isConnected || current!==selection) return;
      pending=data;
      const rows=days.map((day,i)=>{
        const {fav,order,shows}=data.visits[day];
        const li=document.createElement('li');
        li.textContent=['금','토','일'][i]+'요일 · 찜 '+fav.length+'곳 · '+(order?.length?'직접 정한 순서':'자동 순서')+' · 공연 '+shows.length+'개';
        return li;
      });
      preview.querySelector('ul').replaceChildren(...rows);
      preview.hidden=false;
      message.textContent='복원할 내용을 확인하세요.';
      preview.querySelector('[data-apply]').focus();
    } catch (error) {
      if(current===selection)message.textContent=error.message===invalidMessage?invalidMessage:'백업 파일을 읽을 수 없어요. 파일을 다시 선택해 주세요.';
    }
  };
  panel.querySelector('[data-cancel]').onclick=()=>{reset();panel.querySelector('[data-import]').focus()};
  panel.querySelector('[data-apply]').onclick=()=>{
    if (!pending) return;
    try { restore(pending); }
    catch { message.textContent='핸드폰 저장 공간을 확인하고 다시 복원해 주세요.'; }
  };
  return panel;
}
