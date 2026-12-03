import {booths} from './booths.js';
import {makeRouter} from './routing.js';
import {planTour} from './tour.js';

self.onmessage = async ({data}) => {
  try {
    const response = await fetch('./assets/aisles.bin');
    if (!response.ok) throw Error('저장한 통로 지도를 열 수 없어요.');
    const router = makeRouter(new Uint8Array(await response.arrayBuffer()), booths);
    self.postMessage({plan:planTour(router, data.start, data.ids, data.fixedOrder)});
  } catch {
    self.postMessage({error:'경로를 계산하지 못했어요. 현장 자료 저장 상태를 확인한 뒤 다시 시도하세요.'});
  }
};
