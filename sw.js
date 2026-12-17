// 電氣架構圖工坊：離線快取（由 pwa/build.py 產生版本號，請不要直接改 site/ 裡的檔案）
const PREFIX='elec-arch-quest-';
const CACHE=PREFIX+'5fb83af4f738';
const FILES=['./','./manifest.webmanifest','./icons/icon-192.png','./icons/icon-512.png','./icons/maskable-512.png','./icons/apple-180.png'];

self.addEventListener('install',e=>{
  // cache:'reload' 避免拿到瀏覽器 HTTP 快取裡的舊檔
  e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:'reload'})))));
});
self.addEventListener('activate',e=>{
  // 只清自己的舊版本；同網域（例如 帳號.github.io）可能還有別的網站
  e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith(PREFIX)&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));
});
self.addEventListener('message',e=>{if(e.data==='update')self.skipWaiting();});
self.addEventListener('fetch',e=>{
  const r=e.request;
  if(r.method!=='GET'||!r.url.startsWith(self.registration.scope))return;
  // 先用快取：工地、地下室訊號不穩也能馬上開；新版由 install 在背景下載
  e.respondWith(caches.open(CACHE).then(async c=>
    (r.mode==='navigate'?await c.match('./'):await c.match(r,{ignoreSearch:true}))||fetch(r)));
});
