const CACHE = "doudou-static-v4";
const ASSETS = [
  "./", "./index.html", "./style.css?v=4", "./app.js?v=4",
  "./manifest.webmanifest", "./icons/icon.svg",
  "./豆豆的温馨卧室日常.png", "./豆豆狗狗角色设定集.png", "./豆豆的家·场景元素拆分.png"
];
self.addEventListener("install",event=>{
  event.waitUntil(caches.open(CACHE).then(cache=>cache.addAll(ASSETS)).then(()=>self.skipWaiting()));
});
self.addEventListener("activate",event=>{
  event.waitUntil(caches.keys().then(keys=>Promise.all(
    keys.filter(key=>key.startsWith("doudou-static-") && key!==CACHE).map(key=>caches.delete(key))
  )).then(()=>self.clients.claim()));
});
self.addEventListener("fetch",event=>{
  const request=event.request;
  if(request.method!=="GET" || new URL(request.url).origin!==self.location.origin ||
     !request.url.startsWith(self.registration.scope)) return;
  if(request.mode==="navigate"){
    event.respondWith(fetch(request).catch(async()=>{
      const cache=await caches.open(CACHE);
      return (await cache.match("./index.html")) || Response.error();
    }));
    return;
  }
  event.respondWith(caches.open(CACHE).then(async cache=>{
    const hit=await cache.match(request);
    if(hit) return hit;
    const response=await fetch(request);
    if(response.ok) await cache.put(request,response.clone());
    return response;
  }));
});
