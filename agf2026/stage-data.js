(() => {
// AGF official stage timeline, retrieved 2026-12-04 (KST).
const performances = [
  {
    "id": "4-blue-1145",
    "day": 4,
    "stage": "blue",
    "start": "11:45",
    "end": "12:30",
    "name": "VO6 ON STAGE",
    "guests": "큐랑, 니야, 만디, 오토카도 루키(스페셜 게스트)"
  },
  {
    "id": "4-blue-1300",
    "day": 4,
    "stage": "blue",
    "start": "13:00",
    "end": "13:45",
    "name": "V-LUP",
    "guests": "시트리, 리미, 헤도, 키키모라, 루벨린"
  },
  {
    "id": "4-blue-1415",
    "day": 4,
    "stage": "blue",
    "start": "14:15",
    "end": "15:00",
    "name": "Magical World☆MEU!",
    "guests": "지한(Z-HAN), 이비(IVI), 수아(SUA), 카나(KANA),  초은(CHOEUN)"
  },
  {
    "id": "4-blue-1530",
    "day": 4,
    "stage": "blue",
    "start": "15:30",
    "end": "16:15",
    "name": "유닛 그룹 '헤일로 (h.a.l.o)' 스페셜 스테이지",
    "guests": "하로하(블루점프), 모아(미츄), 레비얀(헥시아), 아오토라 유키(스콘)"
  },
  {
    "id": "4-blue-1645",
    "day": 4,
    "stage": "blue",
    "start": "16:45",
    "end": "17:30",
    "name": "LIGHTSUM(라잇썸) 미니 콘서트",
    "guests": "LIGHTSUM(라잇썸)"
  },
  {
    "id": "6-blue-1145",
    "day": 6,
    "stage": "blue",
    "start": "11:45",
    "end": "12:30",
    "name": "뱅드림! 아워 노트 × 와타세 유즈키 스페셜 토크 & 게임 스테이지",
    "guests": "와타세 유즈키"
  },
  {
    "id": "6-blue-1300",
    "day": 6,
    "stage": "blue",
    "start": "13:00",
    "end": "13:45",
    "name": "ANIPLEX 신작 TV 애니메이션 선행 상영회 Vol.1",
    "guests": "BLESS, 신경 쓰이는 사람이 남자가 아니었다"
  },
  {
    "id": "6-blue-1415",
    "day": 6,
    "stage": "blue",
    "start": "14:15",
    "end": "15:00",
    "name": "[Crunchyroll] 〈체인소 맨〉 덴지 역 성우 ‘토야 키쿠노스케’ 스페셜 스테이지",
    "guests": "토야 키쿠노스케"
  },
  {
    "id": "6-blue-1530",
    "day": 6,
    "stage": "blue",
    "start": "15:30",
    "end": "16:15",
    "name": "파워레인저 넘버원포스",
    "guests": "후유노 미오, 스즈키 히데하루"
  },
  {
    "id": "6-blue-1645",
    "day": 6,
    "stage": "blue",
    "start": "16:45",
    "end": "17:30",
    "name": "ANIPLEX 신작 TV 애니메이션 선행 상영회 Vol.2",
    "guests": "마슐 삼마 대항 신각자 최종 시험 편"
  },
  {
    "id": "6-red-1030",
    "day": 6,
    "stage": "red",
    "start": "10:30",
    "end": "11:15",
    "name": "NIJISANJI_AGF2026",
    "guests": "키타미 유우세이, 카이세이, 사카키 네스"
  },
  {
    "id": "6-red-1145",
    "day": 6,
    "stage": "red",
    "start": "11:45",
    "end": "12:30",
    "name": "극장판 마법소녀 마도카☆마기카 <발푸르기스의 회천>",
    "guests": "사이토 치와, 카토 에미리"
  },
  {
    "id": "6-red-1300",
    "day": 6,
    "stage": "red",
    "start": "13:00",
    "end": "13:45",
    "name": "Gachiakuta",
    "guests": "이치카와 아오이, 코니시 카츠유키"
  },
  {
    "id": "6-red-1415",
    "day": 6,
    "stage": "red",
    "start": "14:15",
    "end": "15:00",
    "name": "【최애의 아이】 스페셜 스테이지",
    "guests": "이고마 유리에, 한 메구미"
  },
  {
    "id": "6-red-1530",
    "day": 6,
    "stage": "red",
    "start": "15:30",
    "end": "16:15",
    "name": "「고깔모자의 아틀리에」 스페셜 스테이지",
    "guests": "모토무라 레나, 하나에 나츠키"
  },
  {
    "id": "6-red-1700",
    "day": 6,
    "stage": "red",
    "start": "17:00",
    "end": "17:45",
    "name": "DJ Kazu <Anime Ⅹ Game Festival 2026 CLOSING PARTY>",
    "guests": "DJ Kazu"
  }
];
const stageRoom = show => show.stage === 'red' ? '레드 · 5B홀' : '블루 · 5A홀';
const instant = (show, time) => Date.parse('2026-12-0'+show.day+'T'+time+':00+09:00');
const stamp = ms => new Date(ms).toISOString().replace(/[-:]/g,'').replace(/\.\d{3}/,'');
const calendarText = value => String(value).replace(/\\/g,'\\\\').replace(/\r\n|\r|\n/g,'\\n').replace(/[,;]/g,c=>'\\'+c);
function foldLine(line) {
  const encoder=new TextEncoder(), lines=[];
  let part='',bytes=0;
  for (const ch of line) {
    const size=encoder.encode(ch).length;
    if(bytes+size>75){lines.push(part);part=' ';bytes=1;}
    part+=ch;bytes+=size;
  }
  lines.push(part);
  return lines.join('\r\n');
}
function makeCalendar(shows) {
  const lines=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//OtaCu//AGF 2026//KO','CALSCALE:GREGORIAN'];
  for(const show of shows){
    lines.push('BEGIN:VEVENT','UID:'+show.id+'@agf2026.ota-cu','DTSTAMP:20261203T150000Z',
      'DTSTART:'+stamp(instant(show,show.start)),'DTEND:'+stamp(instant(show,show.end)),
      'SUMMARY:'+calendarText(show.name),'LOCATION:'+calendarText('킨텍스 제1전시장 '+stageRoom(show)),
      'BEGIN:VALARM','ACTION:DISPLAY','TRIGGER:-PT10M','DESCRIPTION:'+calendarText(show.name+' · 10분 전'),
      'END:VALARM','END:VEVENT');
  }
  return [...lines,'END:VCALENDAR'].map(foldLine).join('\r\n')+'\r\n';
}
// Shared by the page and classic service worker for offline calendar links.
globalThis.agfStageCalendar={performances,stageRoom,instant,makeCalendar};
})();
