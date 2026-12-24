// Online: always fetch the newest app. Offline or slow: use the saved copy.
const C="studio-app";
self.addEventListener("install",e=>{self.skipWaiting();e.waitUntil(caches.open(C).then(c=>c.addAll(["./","index.html"].map(u=>new Request(u,{cache:"reload"})))))});
self.addEventListener("activate",e=>e.waitUntil(self.clients.claim()));
self.addEventListener("fetch",e=>{
  const r=e.request;
  if(r.method!=="GET"||new URL(r.url).origin!==location.origin)return;
  const saved=()=>caches.match(r,{ignoreSearch:true});
  const fresh=fetch(r.url,{cache:"no-cache"}).then(async res=>{
    if(!res.ok)throw new Error("bad response");
    await (await caches.open(C)).put(r,res.clone());return res;
  });
  e.waitUntil(fresh.catch(()=>{}));
  const slow=new Promise(ok=>setTimeout(ok,4000)).then(saved).then(x=>x||fresh);
  e.respondWith(Promise.race([fresh,slow]).catch(async()=>(await saved())||Response.error()));
});
