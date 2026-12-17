'use strict';
// Each deployment has its own versioned cache. Only the small application shell
// is cached; locally selected comic archives never enter the Cache API.
const CACHE_PREFIX='comic-reader-'+encodeURIComponent(self.registration.scope)+'-';
const CACHE_NAME=CACHE_PREFIX+'v3';
const SHELL_FILES=[
  'index.html',
  'manifest.webmanifest',
  'icons/icon-192.png',
  'icons/icon-512.png',
  'icons/icon-maskable-512.png',
  'icons/apple-touch-icon.png'
].map(path=>new URL(path,self.registration.scope).href);
const INDEX=SHELL_FILES[0];
const SCOPE=new URL(self.registration.scope);

self.addEventListener('install',event=>{
  event.waitUntil((async()=>{
    const cache=await caches.open(CACHE_NAME);
    await cache.addAll(SHELL_FILES.map(url=>new Request(url,{cache:'reload'})));
    await self.skipWaiting();
  })());
});
self.addEventListener('activate',event=>{
  event.waitUntil((async()=>{
    const keys=await caches.keys();
    await Promise.all(keys.filter(key=>key.startsWith(CACHE_PREFIX)&&key!==CACHE_NAME).map(key=>caches.delete(key)));
    await self.clients.claim();
  })());
});
self.addEventListener('fetch',event=>{
  const request=event.request;
  if(request.method!=='GET')return;
  const url=new URL(request.url);
  if(url.origin!==SCOPE.origin)return;
  const canonical=new URL(url.href);canonical.search='';canonical.hash='';
  // The reader can start at the directory or at index.html, even offline.
  if(request.mode==='navigate'&&(canonical.href===SCOPE.href||canonical.href===INDEX)){
    event.respondWith((async()=>{
      const cache=await caches.open(CACHE_NAME);
      try{
        const response=await fetch(request);
        if(response.ok)return response;
      }catch{}
      return await cache.match(INDEX)||Response.error();
    })());
    return;
  }
  // Serve only known application assets. Do not intercept arbitrary files.
  if(SHELL_FILES.includes(canonical.href)){
    event.respondWith((async()=>{
      const cache=await caches.open(CACHE_NAME);
      return await cache.match(canonical.href)||fetch(request);
    })());
  }
});
