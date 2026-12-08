// IndexedDB storage: stores 'projects' and 'characters'. Data stays on this device only.
const DB={db:null,
open(){return this.db?Promise.resolve(this.db):new Promise((ok,no)=>{const r=indexedDB.open('kidztale',1);r.onupgradeneeded=()=>{['projects','characters'].forEach(s=>r.result.createObjectStore(s,{keyPath:'id'}))};r.onsuccess=()=>{this.db=r.result;ok(r.result)};r.onerror=()=>no(r.error)})},
async tx(s,m,f){const db=await this.open();return new Promise((ok,no)=>{const t=db.transaction(s,m),q=f(t.objectStore(s));t.oncomplete=()=>ok(q&&q.result);t.onerror=()=>no(t.error)})},
all(s){return this.tx(s,'readonly',o=>o.getAll())},
put(s,v){return this.tx(s,'readwrite',o=>o.put(v))},
del(s,id){return this.tx(s,'readwrite',o=>o.delete(id))},
async usage(){try{const e=await navigator.storage.estimate();return `${(e.usage/1048576).toFixed(1)} MB used of about ${(e.quota/1048576).toFixed(0)} MB available`}catch(e){return 'Storage size not reported by this browser'}}};
