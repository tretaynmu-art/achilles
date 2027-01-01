// The build supplies VERSION and FILES: an explicit list of shipped teaching files.
const base=self.registration.scope
const prefix=`anatomica-offline:${new URL(base).pathname}:`
const cacheName=prefix+VERSION
const urls=new Set(FILES.map(path=>new URL(path,base).href))

self.addEventListener('install',event=>{
  event.waitUntil((async()=>{
    try{
      const cache=await caches.open(cacheName)
      await cache.addAll([...urls].map(url=>new Request(url,{cache:'reload',credentials:'omit'})))
    }catch(error){
      await caches.delete(cacheName)
      throw error
    }
  })())
})
self.addEventListener('activate',event=>{
  event.waitUntil((async()=>{
    const keys=await caches.keys()
    await Promise.all(keys.filter(key=>key.startsWith(prefix)&&key!==cacheName).map(key=>caches.delete(key)))
    await self.clients.claim()
  })())
})
self.addEventListener('fetch',event=>{
  const {request}=event
  if(request.method!=='GET'||request.headers.has('range'))return
  const url=request.url===base?new URL('index.html',base).href:request.url
  if(!urls.has(url))return
  // No runtime writes. Never record files supplied by the visitor or other URLs.
  event.respondWith(caches.match(url,{cacheName}).then(hit=>hit||fetch(request)))
})
