// Appteka – service worker: działanie bez internetu + przypomnienia w tle
const V='appteka-v3';
const PLIKI=['./','index.html','leki.json','manifest.webmanifest','lib/zxing-reader.js','lib/zxing_reader.wasm','ikony/ikona-v2-192.png','ikony/ikona-v2-512.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(PLIKI)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n!==V&&n!=='appteka-dane').map(n=>caches.delete(n)))).then(()=>self.clients.claim()))});
// najpierw sieć (świeża wersja), bez sieci – kopia
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin)return;
  e.respondWith(fetch(e.request).then(r=>{if(r.ok){const k=r.clone();caches.open(V).then(c=>c.put(e.request,k))}return r}).catch(()=>caches.match(e.request,{ignoreSearch:true})))});
const dzis=()=>{const d=new Date(),p=n=>String(n).padStart(2,'0');return `${d.getFullYear()}-${p(d.getMonth()+1)}-${p(d.getDate())}`};
async function sprawdz(){
  const c=await caches.open('appteka-dane'),a=await c.match('alerty.json');if(!a)return;
  const lista=await a.json(),pok=await c.match('pokazane.json'),P=new Set(pok?await pok.json():[]),t=dzis();
  for(const e of lista)if(e.date<=t&&!P.has(e.id)){await self.registration.showNotification('Appteka',{body:e.title,tag:e.grupa||e.id,icon:'ikony/ikona-v2-192.png',badge:'ikony/ikona-v2-192.png'});P.add(e.id)}
  await c.put('pokazane.json',new Response(JSON.stringify([...P])));
}
self.addEventListener('periodicsync',e=>{if(e.tag==='appteka-alerty')e.waitUntil(sprawdz())});
self.addEventListener('message',e=>{if(e.data==='sprawdz')e.waitUntil(sprawdz())});
self.addEventListener('notificationclick',e=>{e.notification.close();e.waitUntil(self.clients.matchAll({type:'window'}).then(l=>l[0]?l[0].focus():self.clients.openWindow('./#ustaw')))});
