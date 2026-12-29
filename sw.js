const name='qingyu-weather-pages-13cb6514abcc'
const root=new URL('./',self.registration.scope)
const core=['./','app.webmanifest','favicon-64.png','apple-touch-icon.png','icon-192.png','icon-512.png','engine.js','place-search.js']
const version='13cb6514abcc'
const key=path=>new URL(path,root).href
async function prepare(){
 const bucket=await caches.open(name)
 const app=await fetch(root.href,{cache:'reload',redirect:'error'})
 if(!app.ok||!app.headers.get('content-type')?.includes('text/html')||!(await app.clone().text()).includes('qingyu-weather-pages-13cb6514abcc'))throw Error('Unexpected application page')
 await bucket.put(root.href,app)
 await Promise.all(core.slice(1).map(async file=>{
   const res=await fetch(key(file),{cache:'reload'})
   if(!res.ok||res.headers.get('content-type')?.includes('text/html'))throw Error('Asset not available '+file)
   await bucket.put(key(file),res)
 }))
 await self.skipWaiting()
}
self.addEventListener('install',e=>e.waitUntil(prepare()))
self.addEventListener('activate',e=>e.waitUntil((async()=>{
 const list=await caches.keys()
 await Promise.all(list.filter(n=>n.startsWith('qingyu-weather-pages-')&&n!==name).map(n=>caches.delete(n)))
 await self.clients.claim()
})()))
const filename=url=>url.pathname.slice(root.pathname.length)
self.addEventListener('fetch',e=>{
 const r=e.request,url=new URL(r.url)
 if(r.method!=='GET'||url.origin!==root.origin||!url.pathname.startsWith(root.pathname))return
 const file=filename(url)
 if((file===''||file==='index.html'||file==='go/'||file==='go/index.html')&&r.mode==='navigate'){
   e.respondWith((async()=>{
      const bucket=await caches.open(name)
      const hit=await bucket.match(root.href)
      try{
        const controller=new AbortController()
        const timer=hit?setTimeout(()=>controller.abort(),5500):null
        let res
        try{res=await fetch(r,{signal:controller.signal,cache:'no-cache'})}
        finally{if(timer)clearTimeout(timer)}
        if(res.ok||res.status<500||!hit)return res
      }catch(e){if(!hit)throw e}
      return hit
   })())
   return
 }
 if(url.searchParams.has('v')&&url.searchParams.get('v')!==version)return
 if(core.includes(file)||file==='world.bin'||/^art\/[a-z0-9-]+\.webp$/i.test(file)){
   e.respondWith((async()=>{
     const bucket=await caches.open(name)
     const hit=await bucket.match(key(file))
     if(hit)return hit
     const response=await fetch(r)
     if(response.ok&&response.type!=='opaque'&&!response.redirected&&!response.headers.get('content-type')?.includes('text/html')){
       try{await bucket.put(key(file),response.clone())}catch{}
     }
     return response
   })())
 }
})
