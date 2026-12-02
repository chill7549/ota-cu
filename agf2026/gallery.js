import {booths} from './booths.js';

const boothNames = new Map(booths.map(b => [b.id, b.name]));
const kinds = ['판매', '참여 보상', '구매 특전'];
const order = { '참여 보상': 0, '구매 특전': 1, '판매': 2 };
let catalog;
export function loadCatalog() {
  if (!catalog) catalog = fetch('./assets/gallery/catalog.json').then(r => {
    if (!r.ok) throw Error('catalog');
    return r.json();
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
  a.href = url;
  if (remote) { a.target = '_blank'; a.rel = 'noopener noreferrer'; }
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
  const originals = item.originals?.length ? item.originals : [item.original];
  originals.forEach((url,index) => footer.append(link(
    originals.length > 1 ? '원본 ' + (index+1) + ' ↗' : '원본 이미지 ↗', url, true)));
  dialog.append(bar, viewer, element('p', 'photoCondition', item.condition), footer);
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
  caption.append(element('span','photoKind',item.kind), element('h3','',item.title),
    element('p','photoCondition',item.condition));
  const links = element('div', 'photoLinks');
  if (showBooth) links.append(link(item.booth + ' · ' + boothNames.get(item.booth), '#booth/' + item.booth));
  links.append(link('공식 안내 ↗', item.source, true));
  caption.append(links); figure.append(caption);
  return figure;
}

class OfficialGallery extends HTMLElement {
  async connectedCallback() {
    try {
      const items = await loadCatalog();
      if (!this.isConnected) return;
      const booth = this.getAttribute('booth');
      const entries = booth ? items.filter(i => i.booth === booth) : items;
      if (!entries.length) { this.hidden = true; return; }
      if (this.hasAttribute('preview')) { this.preview(entries); return; }
      const grid = element('div', 'photoGrid');
      if (booth) {
        const section = element('section', 'section');
        section.append(element('h2','','공식 굿즈·참여 보상 이미지'), grid);
        this.replaceChildren(section);
        grid.append(...entries.slice(0, 2).map(i => card(i, false)));
        if (entries.length > 2) {
          const details = element('details', 'help');
          const more = element('div', 'photoGrid');
          details.append(element('summary', '', '공식 이미지 ' + (entries.length-2) + '장 더 보기'), more);
          details.ontoggle = () => {
            if (details.open && !more.children.length) more.append(...entries.slice(2).map(i => card(i,false)));
          };
          section.append(details);
        }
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
      let selected = '전체';
      function update() {
        const filtered = entries.filter(i => (!picker.value || i.booth === picker.value) && (selected === '전체' || i.kind === selected));
        filters.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', String(b.textContent === selected)));
        count.textContent = filtered.length ? filtered.length + '개의 공식 이미지' : '이 조합으로 저장된 이미지가 없어요.';
        grid.replaceChildren(...filtered.map(i => card(i, true)));
      }
      ['전체', ...kinds].forEach(kind => {
        const b = element('button','pill',kind);
        b.onclick = () => { selected = kind; update(); };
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
  preview(entries) {
    const section = element('section','section');
    const header = element('div','heading');
    header.append(element('h2','','굿즈·참여 보상'),link('모두 보기','#gallery'));
    const rail = element('div','photoRail');
    const distinct = new Set();
    const featured = entries.slice().sort((a,b) => order[a.kind] - order[b.kind]).filter(i => {
      if (distinct.has(i.booth)) return false;
      distinct.add(i.booth); return true;
    }).slice(0,3);
    featured.forEach(i => {
      const tile = link('', '#booth/'+i.booth);
      const img = element('img'); img.src=i.src; img.alt=i.title; img.loading='lazy';
      tile.append(img, element('small','',i.booth + ' · ' + i.kind),element('strong','',i.title));
      rail.append(tile);
    });
    section.append(header,rail);
    this.replaceChildren(section);
  }
}
customElements.define('official-gallery', OfficialGallery);
