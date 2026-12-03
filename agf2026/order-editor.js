// Keep unconfirmed changes in the editor until the visitor taps Save.
export function openOrderEditor(host, ids, boothName, onSave, onCancel) {
  host.innerHTML = '<p class="orderHint">손잡이를 끌거나 화살표를 눌러 순서를 바꾸세요.</p><ol class="editStops"></ol><p class="orderAnnouncement" role="status"></p><div class="actions"><button class="secondary" data-cancel>취소</button><button class="primary" data-save>순서 저장</button></div>';
  const list = host.querySelector('ol');
  const announcement = host.querySelector('[role="status"]');
  for (const id of ids) {
    const row = document.createElement('li');
    row.dataset.id = id;
    row.innerHTML = '<span class="orderGrip" aria-hidden="true">⠿</span><span class="orderName"><small></small><strong></strong></span><button data-step="-1">↑</button><button data-step="1">↓</button>';
    row.querySelector('strong').textContent = boothName(id);
    list.append(row);
  }
  function numberRows() {
    Array.from(list.children).forEach((row, i) => {
      row.querySelector('small').textContent = (i+1)+'번째 · '+row.dataset.id;
      row.querySelectorAll('button').forEach(button => {
        const up = button.dataset.step === '-1';
        button.disabled = up ? i === 0 : i === list.children.length-1;
        button.setAttribute('aria-label', boothName(row.dataset.id)+(up?' 위로':' 아래로')+' 이동');
      });
    });
  }
  function moved(row) {
    numberRows();
    announcement.textContent = boothName(row.dataset.id)+' · '+row.querySelector('small').textContent;
  }
  numberRows();
  list.onclick = event => {
    const button = event.target.closest('[data-step]');
    if (!button || button.disabled) return;
    const row = button.closest('li');
    if (button.dataset.step === '-1') row.previousElementSibling.before(row);
    else row.nextElementSibling.after(row);
    moved(row);
    (button.disabled ? row.querySelector('button:not(:disabled)') : button)?.focus();
  };

  let drag = null;
  function track() {
    if (!drag || !list.isConnected) return;
    const {row, y} = drag;
    const bottom = document.querySelector('#tabs').getBoundingClientRect().top;
    if (y < 60) window.scrollBy(0, -9);
    else if (y > bottom-50) window.scrollBy(0, 9);
    const before = Array.from(list.children).find(item => {
      if (item === row) return false;
      const box = item.getBoundingClientRect();
      return y < box.top + box.height/2;
    }) || null;
    if (drag.before !== before) {
      list.querySelector('.dropBefore')?.classList.remove('dropBefore');
      before?.classList.add('dropBefore');
      list.classList.toggle('dropEnd', !before);
      drag.before = before;
    }
    drag.frame = requestAnimationFrame(track);
  }
  list.onpointerdown = event => {
    if (!event.isPrimary || event.button !== 0 || !event.target.closest('.orderGrip')) return;
    const row = event.target.closest('li');
    event.preventDefault();
    list.setPointerCapture(event.pointerId);
    row.classList.add('dragging');
    drag = {row, pointer:event.pointerId, y:event.clientY};
    track();
  };
  list.onpointermove = event => {
    if (drag?.pointer === event.pointerId) drag.y = event.clientY;
  };
  function finishDrag(event, commit) {
    if (drag?.pointer !== event.pointerId) return;
    if (commit) {
      drag.y = event.clientY;
      cancelAnimationFrame(drag.frame);
      track();
    }
    const {row, before, frame} = drag;
    cancelAnimationFrame(frame);
    drag = null;
    row.classList.remove('dragging');
    before?.classList.remove('dropBefore');
    list.classList.remove('dropEnd');
    if (commit) { list.insertBefore(row, before); moved(row); }
  }
  list.onpointerup = event => finishDrag(event, true);
  list.onlostpointercapture = list.onpointercancel = event => finishDrag(event, false);
  host.querySelector('[data-save]').onclick = () => onSave(Array.from(list.children, row => row.dataset.id));
  host.querySelector('[data-cancel]').onclick = onCancel;
}
