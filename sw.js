// cho phép mở app khi mất mạng
const CACHE="so-chu-v1";
const SHELL=["./","index.html","config.js","manifest.webmanifest","icon-192.png","icon-512.png","firebase-app-compat.js","firebase-auth-compat.js","firebase-firestore-compat.js"];
self.addEventListener("install",e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(SHELL)).then(()=>self.skipWaiting())));
self.addEventListener("activate",e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n!==CACHE).map(n=>caches.delete(n)))).then(()=>self.clients.claim())));
self.addEventListener("fetch",e=>{
  const u=new URL(e.request.url);
  if(e.request.method!=="GET"||u.origin!==location.origin)return;
  const save=r=>{if(r.ok){const copy=r.clone();caches.open(CACHE).then(c=>c.put(e.request,copy));}return r;};
  // dữ liệu nét và thư viện ít đổi: lấy từ bộ nhớ trước; còn lại: lấy bản mới trước
  e.respondWith(/\/net\/|firebase-/.test(u.pathname)
    ?caches.match(e.request).then(hit=>hit||fetch(e.request).then(save))
    :fetch(e.request).then(save).catch(()=>caches.match(e.request,{ignoreSearch:true}).then(hit=>hit||caches.match("index.html"))));
});
