import {booths} from './booths.js';

const boothNames = new Map(booths.map(b => [b.id, b.name]));
const kinds = ['판매', '참여 보상', '구매 특전'];
const order = { '참여 보상': 0, '구매 특전': 1, '판매': 2 };
const gallerySelection = {booth: '', kind: '전체'};
const eventDays=[4,5,6], weekdays={4:'금',5:'토',6:'일'};
export function dayStatus(item, day) {
  if (!item.days?.length) return 'unknown';
  if (!item.days.includes(day)) return 'other';
  return eventDays.every(d => item.days.includes(d)) ? 'both' : 'selected';
}
function dateLabel(item) {
  if (!item.days?.length) return '요일 미확인';
  return eventDays.filter(d => item.days.includes(d)).map(d => '12.0'+d+' '+weekdays[d]).join(' · ');
}
let catalog;
export function loadCatalog() {
  if (!catalog) catalog = fetch('./assets/gallery/catalog.json').then(r => {
    if (!r.ok) throw Error('catalog');
    return r.json().then(items => {
      if (!Array.isArray(items)) throw Error('catalog');
      return items.filter(item => item && boothNames.has(item.booth) &&
        typeof item.src === 'string' && /^assets\/gallery\/[A-Za-z0-9_-]+\.webp$/.test(item.src));
    });
  }).catch(error => { catalog = null; throw error; });
  return catalog;
}

function element(tag, className, text) {
  const el = document.createElement(tag);
  if (className) el.className = className;
  if (text) el.textContent = text;
  return el;
}
function link(label, url, remote = false) {
  const a = element('a', '', label);
  if (remote) {
    let dest;
    try { dest = new URL(url); if (dest.protocol !== 'https:' || dest.username || dest.password) return document.createDocumentFragment(); }
    catch { return document.createDocumentFragment(); }
    a.href = dest.href;
    a.target = '_blank'; a.rel = 'noopener noreferrer';
  } else { a.href = url; }
  return a;
}
function showPhoto(item, opener) {
  const dialog = element('dialog', 'photoDialog');
  dialog.setAttribute('aria-label', item.title);
  const close = element('button', 'secondary', '닫기');
  close.onclick = () => dialog.close();
  const bar = element('div', 'photoBar');
  bar.append(element('strong', '', item.title), close);
  const viewer = element('div', 'photoViewport');
  const image = element('img');
  image.src = item.src; image.alt = item.title;
  viewer.append(image);
  const zoom = element('button', 'secondary', '이미지 확대');
  zoom.onclick = () => {
    const large = viewer.classList.toggle('zoomed');
    zoom.textContent = large ? '화면에 맞추기' : '이미지 확대';
    zoom.setAttribute('aria-pressed', String(large));
  };
  const footer = element('div', 'photoFoot');
  footer.append(zoom, link('공식 안내 ↗', item.source, true));
  const notices = [...new Set(item.sources || [])].filter(url => url !== item.source);
  notices.forEach((url,index) => footer.append(link(
    notices.length > 1 ? '추가 공지 ' + (index+1) + ' ↗' : '추가 공지 ↗', url, true)));
  const originals = item.originals?.length ? item.originals : [item.original];
  originals.forEach((url,index) => footer.append(link(
    originals.length > 1 ? '원본 ' + (index+1) + ' ↗' : '원본 이미지 ↗', url, true)));
  dialog.append(bar, viewer, element('b', 'photoDay', dateLabel(item)), element('p', 'photoCondition', item.condition), footer);
  document.body.append(dialog);
  dialog.addEventListener('close', () => { dialog.remove(); opener.focus(); }, {once: true});
  dialog.showModal();
}
function photoButton(item) {
  const button = element('button', 'photoButton');
  button.setAttribute('aria-label', item.title + ' 크게 보기');
  const img = element('img');
  img.src = item.src; img.alt = item.title; img.loading = 'lazy'; img.decoding = 'async';
  button.append(img);
  button.onclick = () => showPhoto(item, button);
  return button;
}
function card(item, showBooth) {
  const figure = element('figure', 'photoCard');
  figure.append(photoButton(item));
  const caption = element('figcaption');
  caption.append(element('span','photoKind',item.kind), element('span','photoDay',dateLabel(item)), element('h3','',item.title),
    element('p','photoCondition',item.condition));
  const links = element('div', 'photoLinks');
  if (showBooth) {
    for (const id of item.locations || [item.booth]) {
      links.append(link(id + ' · ' + boothNames.get(id), '#booth/' + id));
    }
  }
  links.append(link('공식 안내 ↗', item.source, true));
  caption.append(links); figure.append(caption);
  return figure;
}

function displayPhotos(host, list, day, showBooth) {
  host.replaceChildren();
  const groups = [
    ['selected', weekdays[day]+'요일 보상·상품'],
    ['both','금·토·일 공통'],
    ['unknown','요일 미확인']
  ];
  for (const [status, title] of groups) {
    const matching = list.filter(item => dayStatus(item, day) === status);
    if (!matching.length) continue;
    const section = element('section', 'photoGroup');
    section.append(element('h3','photoGroupTitle', title));
    if (status==='unknown') section.append(element('p','minor','공식 자료에서 이날 받을 수 있는지 확인되지 않았어요.'));
    const grid = element('div','photoGrid');
    const limit = showBooth ? matching.length : 2;
    grid.append(...matching.slice(0,limit).map(i => card(i,showBooth)));
    section.append(grid);
    if (matching.length > limit) {
      const details = element('details','help');
      const more = element('div','photoGrid');
      details.append(element('summary','','사진 ' + (matching.length-limit) + '장 더 보기'),more);
      details.ontoggle = () => {
        if (details.open && !more.children.length) more.append(...matching.slice(limit).map(i => card(i,showBooth)));
      };
      section.append(details);
    }
    host.append(section);
  }
  if (!host.children.length) {
    host.append(element('p','empty', list.length
      ? '이 조건의 사진은 다른 날짜에 있어요. 위에서 방문 날짜를 바꿔 확인하세요.'
      : '선택한 조건에 해당하는 이미지가 없어요.'));
  }
}

class OfficialGallery extends HTMLElement {
  async connectedCallback() {
    try {
      const items = await loadCatalog();
      if (!this.isConnected) return;
      const booth = this.getAttribute('booth');
      const selected = Number(this.getAttribute('day'));
      const day = eventDays.includes(selected) ? selected : 4;
      const entries = booth ? items.filter(i => i.booth === booth) : items;
      if (this.hasAttribute('field')) {
        const today=entries.filter(i=>dayStatus(i,day)!=='other');
        this.replaceChildren();
        for (const [title,items] of [
          ['참여 보상',today.filter(i=>i.kind==='참여 보상')],
          ['굿즈·구매 특전',today.filter(i=>i.kind!=='참여 보상')]
        ]) {
          const section=element('section','fieldItems');
          const heading=element('h3','',title);
          if(items.length)heading.append(element('small','',String(items.length)));
          section.append(heading);
          if(items.length){
            const rail=element('div','fieldRail');
            for(const item of items){
              const tile=element('figure');
              const caption=element('figcaption');
              caption.append(element('strong','',item.title),
                element('small','',item.kind==='참여 보상'?dateLabel(item):item.kind+' · '+dateLabel(item)),
                element('p','',item.condition));
              tile.append(photoButton(item),caption);rail.append(tile);
            }
            section.append(rail);
          }else section.append(element('p','fieldEmpty','이 방문일에 확인된 '+title+' 사진이 없어요.'));
          this.append(section);
        }
        return;
      }
      if (!entries.length) { this.hidden = true; return; }
      if (this.hasAttribute('preview')) { this.preview(entries,day); return; }
      const grid = element('div');
      if (booth) {
        if (entries.some(item => item.zone)) {
          const groups = new Map();
          for (const item of entries.filter(i => dayStatus(i,day) !== 'other')) {
            const title = item.zone ? '판매 굿즈 · '+item.zone+'존 자판기' : item.kind;
            if (!groups.has(title)) groups.set(title, []);
            groups.get(title).push(item);
          }
          this.replaceChildren();
          for (const [title, photos] of groups) {
            const section = element('section','section');
            const grid = element('div','photoGrid');
            grid.append(...photos.map(i => card(i,false)));
            section.append(element('h2','',title+' ('+photos.length+')'),grid);
            this.append(section);
          }
          return;
        }
        const section = element('section', 'section');
        section.append(element('h2','','공식 굿즈·참여 보상 이미지'), grid);
        this.replaceChildren(section);
        displayPhotos(grid,entries,day,false);
        return;
      }
      const filters = element('div', 'filters');
      const picker = element('select','boothPicker');
      picker.setAttribute('aria-label','이미지로 볼 부스');
      picker.add(new Option('모든 부스',''));
      [...new Set(entries.map(i => i.booth))].sort().forEach(id =>
        picker.add(new Option(id + ' · ' + boothNames.get(id),id)));
      const count = element('p','minor photoCount');
      count.setAttribute('aria-live','polite');
      picker.value=gallerySelection.booth;
      function update() {
        gallerySelection.booth=picker.value;
        const matches = entries.filter(i => (!picker.value || i.booth === picker.value) && (gallerySelection.kind === '전체' || i.kind === gallerySelection.kind));
        const unique = new Map();
        for (const item of matches) {
          const key = JSON.stringify([item.src,item.title,item.kind,item.condition,item.days,item.source]);
          if (!unique.has(key)) unique.set(key,{...item,locations:[]});
          unique.get(key).locations.push(item.booth);
        }
        const filtered = [...unique.values()];
        filters.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', String(b.textContent === gallerySelection.kind)));
        const available=filtered.filter(i=>i.days?.includes(day)).length;
        const unknown=filtered.filter(i=>!i.days?.length).length;
        count.textContent = '방문일 확인 '+available+'건 · 요일 미확인 '+unknown+'건';
        displayPhotos(grid,filtered,day,true);
      }
      ['전체', ...kinds].forEach(kind => {
        const b = element('button','pill',kind);
        b.onclick = () => { gallerySelection.kind = kind; update(); };
        filters.append(b);
      });
      picker.onchange = update;
      this.replaceChildren(picker,filters,count,grid);
      update();
    } catch {
      if (!this.isConnected) return;
      const retry = element('button','secondary','공식 이미지 다시 불러오기');
      retry.onclick = () => this.connectedCallback();
      this.replaceChildren(retry);
    }
  }
  preview(entries,day) {
    const section = element('section','section');
    const header = element('div','heading');
    header.append(element('h2','','굿즈·참여 보상'),link('모두 보기','#gallery'));
    const rail = element('div','photoRail');
    const distinct = new Set();
    const priority={selected:0,both:1,unknown:2};
    const featured = entries.filter(i=>dayStatus(i,day)!=='other').sort((a,b) => priority[dayStatus(a,day)]-priority[dayStatus(b,day)] || order[a.kind] - order[b.kind]).filter(i => {
      if (distinct.has(i.booth)) return false;
      distinct.add(i.booth); return true;
    }).slice(0,3);
    featured.forEach(i => {
      const tile = link('', '#booth/'+i.booth);
      const img = element('img'); img.src=i.src; img.alt=i.title; img.loading='lazy';
      tile.append(img, element('small','',i.booth + ' · ' + i.kind),element('strong','',i.title),element('small','',dateLabel(i)));
      rail.append(tile);
    });
    section.append(header,rail);
    this.replaceChildren(section);
  }
}
customElements.define('official-gallery', OfficialGallery);
