importScripts('./stage-data.js');
const scope = self.registration.scope;
const prefix = 'ota-cu:' + new URL(scope).pathname + ':';
const current = prefix + 'agf-2026-reports-1';
const catalogUrl = new URL('assets/gallery/catalog.json',scope).href;
const galleryRoot = new URL('assets/gallery/',scope).href;
const paths = [
  'index.html','style.css','manifest.webmanifest','app.js','reports.js','reports-config.js','report-options.js','backup.js','map.js','routing.js','tour.js','tour-worker.js','order-editor.js',
  'program.js','field-tips.js','sales.js','contact.js','booths.js','doors.js','guide.js','dining.js','dining-route.js','gallery.js','assets/aisles.bin','assets/entry-gates.jpg','assets/otaqu-web-qr.png',
  ...[1,2,3].map(level=>'assets/dining/floor-'+level+'.webp'),
  ...[274,36,45,47,275,272,276,273,38].map(id=>'assets/dining/'+id+'-menu.webp'),
  ...[274,36,45,46,47,48,275,272,276,273,240,38,246].map(id=>'assets/dining/'+id+'.webp'),
  'stage-data.js','stages.js',...[18,19,20,21].map(id=>'assets/cafe/'+id+'.jpg'),
  ...self.agfStageCalendar.performances.map(show=>'assets/stages/'+show.id+'.ics'),
  ...['visitor','entry','noodles','meal'].map(n => 'assets/'+n+'.webp'),
  ...['floor_1_1','floor_2','floor_3_1','floor_4_1','floor_5_1'].map(n => 'assets/'+n+'.jpg'),
  ...[32,180,192,512].map(n => 'assets/icon-'+n+'.png?v=violet'), 'assets/icon-maskable-512.png?v=violet'
];
const urls = [...paths.map(p => new URL(p,scope).href), catalogUrl];
let saving;
async function storeFile(cache, url) {
    if (await cache.match(url)) return;
    const response = await fetch(new Request(url,{cache:'reload',credentials:'same-origin'}));
    const contentType = response.headers.get('content-type') || '';
    if (!response.ok || (contentType.includes('text/html') && !url.endsWith('index.html'))) throw Error('자료를 받을 수 없어요');
    await cache.put(url, response);
}
async function packUrls(cache) {
  const manifest = await cache.match(catalogUrl);
  if (!manifest) throw Error('이미지 목록이 필요해요');
  const photos = (await manifest.json()).map(item => new URL(item.src, scope).href);
  if (!photos.length || photos.some(url => !url.startsWith(galleryRoot) || !url.endsWith('.webp'))) {
    throw Error('이미지 목록을 확인해 주세요');
  }
  return [...new Set([...urls, ...photos])];
}
async function savePack() {
  const cache = await caches.open(current);
  await storeFile(cache, catalogUrl);
  const pack = await packUrls(cache);
  for (let i=0; i<pack.length; i+=4) {
    await Promise.all(pack.slice(i,i+4).map(url=>storeFile(cache,url)));
  }
}
function ensureSaved() {
  if (!saving) saving = savePack().finally(()=>{saving=null});
  return saving;
}
async function status() {
  const cache=await caches.open(current);
  const keys=new Set((await cache.keys()).map(k=>k.url));
  const pack=await packUrls(cache);
  const count=pack.filter(u=>keys.has(u)).length;
  return {ready:count===pack.length,count,total:pack.length};
}
self.addEventListener('install',event=>event.waitUntil(ensureSaved().then(()=>self.skipWaiting())));
self.addEventListener('activate',event=>event.waitUntil((async()=>{
  await self.clients.claim();
  for(const key of await caches.keys()) if(key.startsWith(prefix)&&key!==current) await caches.delete(key);
})()));
self.addEventListener('message',event=>{
  if(!['STATUS','SAVE'].includes(event.data)) return;
  const port=event.ports[0];
  event.waitUntil((async()=>{
    try{if(event.data==='SAVE')await ensureSaved(); port?.postMessage(await status())}
    catch{port?.postMessage({ready:false,error:true})}
  })());
});
self.addEventListener('fetch',event=>{
  const req=event.request;
  if(req.method!=='GET')return;
  const at=new URL(req.url);
  if(at.origin===self.location.origin && at.pathname===new URL('stage-reminders.ics',scope).pathname){
    const ids=new Set((at.searchParams.get('ids')||'').split(','));
    const {performances,makeCalendar}=self.agfStageCalendar;
    const shows=performances.filter(show=>ids.has(show.id));
    event.respondWith(Promise.resolve(shows.length?new Response(makeCalendar(shows),{headers:{'Content-Type':'text/calendar; charset=utf-8','Content-Disposition':'inline; filename="agf-stage.ics"','Cache-Control':'no-store'}}):new Response('No selected performances',{status:400})));
    return;
  }
  let target=req.url;
  if(req.mode==='navigate' && (at.pathname===new URL(scope).pathname || at.pathname===new URL('index.html',scope).pathname)) target=urls[0];
  if(!urls.includes(target) && !(target.startsWith(galleryRoot) && target.endsWith('.webp')))return;
  event.respondWith((async()=>{
    const cache=await caches.open(current);
    return await cache.match(target) || fetch(req);
  })());
});
