'use strict';
// Each deployment has its own versioned application-shell cache. Shared files
// briefly use a separate inbox; archives selected normally are never cached.
const CACHE_PREFIX='comic-reader-'+encodeURIComponent(self.registration.scope)+'-';
const CACHE_NAME=CACHE_PREFIX+'v7.1';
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
const SHARE_ACTION=new URL('share-target',SCOPE).href;
const SHARE_CACHE='comic-reader-inbox-'+encodeURIComponent(SCOPE.href);
const SHARE_TTL=60*60*1000;
const SHARE_ID=/^[0-9a-z]+-[0-9a-f-]{36}$/;
const ZIP_TYPES=new Set(['application/zip','application/x-zip-compressed','application/x-zip','application/vnd.comicbook+zip','application/x-cbz']);
function isComic(file){
  return file instanceof File&&(/\.(zip|cbz)$/i.test(file.name)||ZIP_TYPES.has(file.type.toLowerCase()));
}
async function pruneInbox(){
  if(!await caches.has(SHARE_CACHE))return;
  const inbox=await caches.open(SHARE_CACHE),cutoff=Date.now()-SHARE_TTL;
  await Promise.all((await inbox.keys()).map(key=>{
    const id=new URL(key.url).pathname.split('/').pop();
    if(!SHARE_ID.test(id)||parseInt(id.split('-')[0],36)<cutoff)return inbox.delete(key);
  }));
}
function shareRedirect(name,value){
  const url=new URL(INDEX);url.searchParams.set(name,value);return Response.redirect(url.href,303);
}
async function receiveShare(request){
  try{
    await pruneInbox();
    const form=await request.formData();
    const file=form.getAll('archive').find(isComic);
    if(!file)return shareRedirect('share-error','type');
    const id=Date.now().toString(36)+'-'+crypto.randomUUID();
    const key=new URL('share-inbox/'+id,SCOPE).href;
    const inbox=await caches.open(SHARE_CACHE);
    // Keep the original name and MIME type, including non-ASCII names.
    const name=/\.(zip|cbz)$/i.test(file.name)?file.name:(file.name||'Comic')+(/cbz|comicbook/.test(file.type)?'.cbz':'.zip');
    await inbox.put(key,new Response(file,{headers:{'Content-Type':file.type||'application/zip','X-Comic-Name':encodeURIComponent(name)}}));
    return shareRedirect('share',id);
  }catch{return shareRedirect('share-error','receive')}
}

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
  const url=new URL(request.url);
  // Handle the OS share intent entirely in the service worker: never POST the
  // selected archive to the hosting server.
  if(request.method==='POST'&&url.href===SHARE_ACTION){
    event.respondWith(receiveShare(request));return;
  }
  if(request.method!=='GET')return;
  if(url.origin!==SCOPE.origin)return;
  const canonical=new URL(url.href);canonical.search='';canonical.hash='';
  // The reader can start at the directory or at index.html, even offline.
  if(request.mode==='navigate'&&(canonical.href===SCOPE.href||canonical.href===INDEX)){
    event.waitUntil(pruneInbox().catch(()=>{}));
    event.respondWith((async()=>{
      const cache=await caches.open(CACHE_NAME);
      // Share tokens are local; serve the cached v7.1 shell for this launch.
      if(url.searchParams.has('share')||url.searchParams.has('share-error')){
        const shell=await cache.match(INDEX);if(shell)return shell;
        return fetch(INDEX);
      }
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
