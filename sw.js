/* 電波がなくても開けるように、アプリの部品をiPhoneの中に置く。中身を変えたら V を上げる(tools/stamp.js が書き換える)
   文字の読み取りの部品(約33MB)は大きいので、ios.js が進み具合を見せながら別に入れる */
const V='65aced9691',APP='app-'+V,OCR='ocr-1';
const LIST=[];
/* パスワード式で公開する時は、tools/lock.js が LOCK を 1 にし、部品を1つの暗号文 app.enc にまとめる。最初は lock.html が開いてしまっておく。
   新しい版は、lock.html が置いた鍵 (Cache の lock-1) を使って、ここで開く */
const LOCK=1,KEYS='lock-1',u8=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0)),note=async(n,t)=>(await caches.open(KEYS)).put(registration.scope+n,new Response(t));
async function unpack(){const q=await(await caches.open(KEYS)).match(registration.scope+'__key');/* 最初に公開した版は、鍵を IndexedDB に置いていた */const key=q?await crypto.subtle.importKey('raw',await q.arrayBuffer(),'AES-GCM',false,['decrypt']):await val('kv','key').catch(()=>0);if(!key){await note('__relock','1');throw Error('no key')}
  /* 進まない電波なら、あきらめて今の版のままにする */const a=new AbortController,t=setTimeout(()=>a.abort(),90000),r=await fetch('app.enc?'+V,{cache:'reload',signal:a.signal});if(!r.ok)throw Error('app.enc '+r.status);const b=new Uint8Array(await r.arrayBuffer());clearTimeout(t);const n=b.indexOf(10),head=b.subarray(0,n),h=JSON.parse(new TextDecoder().decode(head));if(h.v!==V)throw Error('version '+h.v+' '+V);if(b.length!==n+1+h.n)throw Error('app.enc が途中で切れました');
  let p;try{p=new Uint8Array(await crypto.subtle.decrypt({name:'AES-GCM',iv:u8(h.iv),additionalData:head},key,b.subarray(n+1)))}catch(e){/* パスワードが変わった。画面が聞き直す */await note('__relock','1');throw e}
  const m=new DataView(p.buffer).getUint32(0,true),c=await caches.open(APP),L=[];let at=4+m;for(const[name,type,len]of JSON.parse(new TextDecoder().decode(p.subarray(4,4+m)))){L.push([name==='./'?registration.scope:registration.scope+name,type,at,len]);at+=len}
  for(const[u,type,at,len]of L.slice(1).concat([L[0]]))await c.put(u,new Response(p.slice(at,at+len),{headers:{'content-type':type}}))}
const ready=async()=>!!await(await caches.open(APP)).match(registration.scope);
self.addEventListener('install',e=>e.waitUntil((async()=>{if(LOCK){if(!await ready())try{await unpack()}catch(x){await note('__err',String(x&&x.name+' '+x.message)).catch(()=>{});throw x}}else{const c=await caches.open(APP);await c.addAll(LIST.map(u=>new Request(u,{cache:'reload'})))}await self.skipWaiting()})()));
self.addEventListener('activate',e=>e.waitUntil((async()=>{for(const k of await caches.keys())if(k!==APP&&/^app-/.test(k))await caches.delete(k);await self.clients.claim()})()));
/* 保存した品書きの画像 (img/名前) */
let db=null;const open=()=>db||(db=new Promise((z,x)=>{const r=indexedDB.open('circle-map',1);r.onupgradeneeded=()=>['kv','img','ocr'].forEach(s=>r.result.createObjectStore(s));r.onsuccess=()=>{r.result.onclose=r.result.onversionchange=()=>{try{r.result.close()}catch(e){}db=null};z(r.result)};r.onerror=()=>{db=null;x(r.error)}}));
const get=async(s,n)=>{const d=await open();return new Promise((z,x)=>{const r=d.transaction(s).objectStore(s).get(n);r.onsuccess=()=>z(r.result);r.onerror=()=>x(r.error)})},val=async(s,n)=>{try{return await get(s,n)}catch(e){db=null;return get(s,n)}};
async function image(n){const o=await val('img',n);return o?new Response(o.b,{headers:{'content-type':o.t||'image/jpeg'}}):new Response('',{status:404})}
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin||!u.href.startsWith(registration.scope))return;const p=u.href.slice(registration.scope.length).split(/[?#]/)[0];
  if(p.startsWith('img/')){e.respondWith(image(decodeURIComponent(p.slice(4))));return}
  /* カタログのページから呼ばれる物は、いつも新しい方を使う */
  if(p==='mark.js'||p==='app.enc')return;
  /* パスワードを入れ直す画面 */
  if(LOCK&&e.request.mode==='navigate'&&u.search==='?unlock')return;
  e.respondWith((async()=>{const k=p===''||p==='index.html'||e.request.mode==='navigate'?registration.scope:registration.scope+p,look=async()=>await(await caches.open(APP)).match(k)||await(await caches.open(OCR)).match(k)/* 新しい版に入れ替わる最中は、この版の部品が先に片付いていることがある。その時は新しい方を返す */||await caches.match(k);let r=await look();
    if(!r&&LOCK&&k===registration.scope)try{await unpack();r=await look()}catch(x){}return r||fetch(e.request)})())});
