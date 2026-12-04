import { booths } from './booths.js';
import { program } from './program.js';
import { salesFor } from './sales.js';

export const boothNames = new Map(booths.map(b => [b.id,b.name]));
export const kinds = {wait:'대기 시간', stock:'굿즈 품절', event:'이벤트 접수 마감', note:'자유 입력'};
export function eventDay(time) {
  const iso = new Date(time + 9 * 3600000).toISOString().slice(0,10);
  return ['2026-12-04','2026-12-05','2026-12-06'].includes(iso) ? Number(iso.slice(-2)) : 0;
}
export function targets(booth, day, kind) {
  const data = program[booth];
  const sales = salesFor(booth, day);
  if (kind === 'wait') return [...new Set(['부스 입장','굿즈 구매','이벤트 참여',...sales.map(group => group.zone)])];
  if (kind === 'stock') return [...new Set([...sales.flatMap(group => group.items.map(item => group.zone+' · '+item)),...(data?.goods || []),'일부 굿즈 (품목 미확인)'])];
  return [...new Set([...(data?.events || []).filter(e => e.days.includes(day)).map(e => e.text),'일부 이벤트 (이름 미확인)'])];
}
