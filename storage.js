// IndexedDB storage. Projects and characters stay in the original 'kidztale' database (no version change, so old data
// and old open tabs can never block it). Audio recordings/uploads live in a separate 'kidztale-audio' database.
const DB={dbs:{},
conn(name,stores){if(this.dbs[name])return this.dbs[name];
 const p=new Promise((ok,no)=>{const r=indexedDB.open(name);r.onupgradeneeded=()=>stores.forEach(s=>{if(!r.result.objectStoreNames.contains(s))r.result.createObjectStore(s,{keyPath:'id'})});
  r.onsuccess=()=>{const db=r.result;db.onversionchange=()=>{db.close();delete this.dbs[name]};const miss=stores.filter(s=>!db.objectStoreNames.contains(s));if(miss.length){db.close();no(new Error('Database is missing: '+miss.join(', ')))}else ok(db)};
  r.onerror=()=>no(r.error||new Error('Could not open storage'))});
 p.catch(()=>{delete this.dbs[name]});return this.dbs[name]=p},
open(s){return s==='audio'?this.conn('kidztale-audio',['audio']):this.conn('kidztale',['projects','characters'])},
async tx(s,m,f){const db=await this.open(s);return new Promise((ok,no)=>{let q;const t=db.transaction(s,m);try{q=f(t.objectStore(s))}catch(e){return no(e)}t.oncomplete=()=>ok(q&&q.result);t.onerror=()=>no(t.error);t.onabort=()=>no(t.error||new Error('Save was cancelled'))})},
all(s){return this.tx(s,'readonly',o=>o.getAll())},
get(s,id){return this.tx(s,'readonly',o=>o.get(id))},
put(s,v){return this.tx(s,'readwrite',o=>o.put(v))},
del(s,id){return this.tx(s,'readwrite',o=>o.delete(id))},
async usage(){try{const e=await navigator.storage.estimate();return `${(e.usage/1048576).toFixed(1)} MB used of about ${(e.quota/1048576).toFixed(0)} MB available`}catch(e){return 'Storage size not reported by this browser'}}};
