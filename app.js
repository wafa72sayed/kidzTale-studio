// App: dashboard, projects, character studio, scene editor.
const $=(s,r=document)=>r.querySelector(s);
const h=(t,a={},...k)=>{const e=document.createElement(t);for(const[n,v]of Object.entries(a)){if(n.startsWith('on'))e.addEventListener(n.slice(2),v);else if(n==='class')e.className=v;else e.setAttribute(n,v)}e.append(...k.flat());return e};
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,6);
const S={chars:[],view:'home',cur:null,editing:null,sel:null,ticks:new Set()};
function toast(m){const t=$('#toast');t.textContent=m;t.classList.add('show');clearTimeout(toast.t);toast.t=setTimeout(()=>t.classList.remove('show'),2200)}
function download(name,text){const a=h('a',{href:URL.createObjectURL(new Blob([text],{type:'application/json'})),download:name});a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)}
function pick(cb){const i=h('input',{type:'file',accept:'.json,application/json'});i.onchange=async()=>{try{cb(JSON.parse(await i.files[0].text()))}catch(e){toast('That file is not a valid kidzTale file')}};i.click()}
function sel(opts,val,fn){const s=h('select',{onchange:()=>fn(s.value)});opts.forEach(o=>{const[v,l]=Array.isArray(o)?o:[o,o];s.append(h('option',{value:v},l))});s.value=val;return s}
const row=(l,c)=>h('label',{},l,c);
function live(el,get){S.ticks.add(t=>{const r=get();if(r)el.innerHTML=Char.svg(r[0],r[1],t,r[2])})}
let t0=null;requestAnimationFrame(function loop(n){t0??=n;S.ticks.forEach(f=>f((n-t0)/1000));requestAnimationFrame(loop)});
function show(v){S.view=v;S.ticks.clear();if(typeof A!=='undefined')A.stopAll();document.querySelectorAll('nav button').forEach(b=>b.classList.toggle('on',b.dataset.v===v));const m=$('#main');m.innerHTML='';({home:vHome,projects:vProjects,chars:vChars,scene:vScene,backgrounds:vBackgrounds,export:vExport})[v](m)}
const BGOLD={park:'park',room:'bedroom',night:'space',beach:'beach'};
function migrate(p){if(!p.scenes){p.scenes=[{id:uid(),bg:BGOLD[p.bg]||'park',dur:5,items:(p.items||[]).map(i=>({speed:1,...i})),lines:p.caption?[{who:'narrator',text:p.caption}]:[]}];delete p.items;delete p.bg;delete p.caption}p.aspect=p.aspect||'9/16';p.vols=p.vols||{music:.4,sfx:.9,voice:1};p.scenes.forEach(s=>s.sfx=s.sfx||[]);return p}
const usedChars=p=>S.chars.filter(c=>migrate(p).scenes.some(s=>s.items.some(i=>i.cid===c.id)));
function newProject(){const[a,b]=S.chars,it=(c,x,an)=>({cid:c.id,x,y:62,s:1,anim:an,expr:'happy',flip:0,speed:1}),sc=newScene('park',[a&&it(a,32,'wave'),b&&it(b,70,'idle')].filter(Boolean));sc.lines=[{who:'narrator',text:'One sunny morning...'},...(a?[{who:a.id,text:'Hello friends!'}]:[])];return{id:uid(),name:'My first story',updated:Date.now(),aspect:'9/16',scenes:[sc]}}

function vHome(m){
 const d1=h('div'),d2=h('div');const r=S.chars[0],a=S.chars[1];
 if(r)live(d1,()=>[S.chars[0],'walk']);if(a)live(d2,()=>[S.chars[1],'walk']);
 m.append(h('div',{class:'hero'},h('div',{},h('h1',{},'Make cartoon stories for kidzTale'),h('p',{},'Create characters, put them in a scene, and save your work. Everything runs on your device, free.'),h('div',{class:'row'},h('button',{class:'warn',onclick:()=>{S.cur=newProject();show('scene')}},'Create New Story'),h('button',{onclick:()=>show('projects')},'My Projects'),h('button',{onclick:()=>show('chars')},'Character Studio'),h('button',{onclick:()=>show('backgrounds')},'Backgrounds'))),h('div',{class:'duo'},d1,d2)));
 const later=[['Text-to-speech and lip-sync',4],['Video Export',4],['Settings',5]];
 m.append(h('h2',{},'Coming in the next phases'),h('p',{},'These tools are not built yet, so they are not clickable.'),h('div',{class:'grid'},later.map(([n,p])=>h('div',{class:'card later'},h('b',{},n),h('span',{class:'tag'},'Phase '+p)))));
}

async function vProjects(m){
 let list=[];try{list=await DB.all('projects')}catch(e){toast('Could not read saved projects: '+(e.message||e))}const g=h('div',{class:'grid'});
 const q=h('input',{placeholder:'Search projects',oninput:draw}),so=sel([['new','Newest first'],['name','Name A to Z']],'new',draw);
 const st=h('p',{},'');DB.usage().then(x=>st.textContent='Storage: '+x+'. Back up with Export, because browsers can clear site data.');
 m.append(h('h2',{},'My Projects'),h('div',{class:'row'},h('button',{class:'go',onclick:()=>{S.cur=newProject();show('scene')}},'New project'),h('button',{onclick:()=>pick(async j=>{const p=j.project&&migrate(j.project);if(!p)return toast('No project found in file');for(const c of j.characters||[])if(!S.chars.find(x=>x.id===c.id)){await DB.put('characters',c);S.chars.push(c)}for(const a of j.audio||[])await DB.put('audio',{id:a.id,name:a.name,type:a.type,blob:await(await fetch(a.data)).blob()});p.id=uid();p.name+=' (imported)';await DB.put('projects',p);toast('Project imported');show('projects')})},'Import project')),h('div',{class:'row'},q,so),st,g);
 function draw(){const k=q.value.toLowerCase(),L=list.filter(p=>p.name.toLowerCase().includes(k)).sort((a,b)=>so.value==='name'?a.name.localeCompare(b.name):b.updated-a.updated);g.innerHTML='';
  if(!L.length)g.append(h('p',{},list.length?'No projects match your search.':'No projects yet. Tap New project to start.'));
  L.forEach(p=>g.append(h('div',{class:'card'},h('b',{},p.name),h('small',{},new Date(p.updated).toLocaleString()+' · '+migrate(p).scenes.length+' scenes'),h('div',{class:'row'},
   h('button',{class:'go',onclick:()=>{S.cur=p;show('scene')}},'Open'),
   h('button',{onclick:async()=>{const n=prompt('New name',p.name);if(n){p.name=n;await DB.put('projects',p);show('projects')}}},'Rename'),
   h('button',{onclick:async()=>{await DB.put('projects',{...structuredClone(p),id:uid(),name:p.name+' copy',updated:Date.now()});show('projects')}},'Duplicate'),
   h('button',{onclick:()=>exportP(p)},'Export'),
   h('button',{class:'warn',onclick:async()=>{if(confirm('Delete "'+p.name+'"? This cannot be undone.')){await DB.del('projects',p.id);show('projects')}}},'Delete')))))}
 draw();
}

function vChars(m){
 S.editing??={...(S.chars[0]||Char.blank())};const e=S.editing;let anim='idle';
 const pv=h('div',{class:'prev'});live(pv,()=>[S.editing,anim,S.editing.expr]);
 const F=(k,l,type,...o)=>row(l,type==='sel'?sel(o[0],e[k],v=>e[k]=v):h('input',{type,...(type==='range'?{min:o[0],max:o[1],step:.05}:{}),value:e[k],oninput:ev=>e[k]=type==='range'?+ev.target.value:ev.target.value}));
 const refresh=async()=>{S.chars=await DB.all('characters');show('chars')};
 m.append(h('h2',{},'Character Studio'),h('div',{class:'chars'},
  h('div',{class:'left'},h('button',{class:'go',onclick:()=>{S.editing=Char.blank();show('chars')}},'New character'),h('button',{onclick:async()=>{for(const d of Char.defaults())if(!S.chars.some(c=>c.id===d.id))await DB.put('characters',d);S.chars=await DB.all('characters');toast('Rohan and Aman are available');show('chars')}},'Restore Rohan and Aman'),h('button',{onclick:()=>pick(async j=>{const c=j.character;if(!c)return toast('No character in file');c.id=uid();await DB.put('characters',c);S.editing=c;refresh()})},'Import character'),S.chars.map(c=>h('button',{class:c.id===e.id?'on':'',onclick:()=>{S.editing={...c};show('chars')}},c.name))),
  h('div',{class:'right'},pv,
   h('div',{class:'form'},F('name','Name','text'),F('skin','Skin colour','color'),F('shape','Face shape','sel',['round','oval']),F('hair','Hair style','sel',Char.hairs),F('hairColor','Hair colour','color'),F('eye','Eye colour','color'),F('eyeSize','Eye size','range',.7,1.4),F('shirt','T-shirt colour','color'),F('pants','Shorts or pants colour','color'),F('shoes','Shoe colour','color'),F('build','Body width','range',.8,1.3),F('acc','Accessory','sel',['none','glasses','cap']),F('expr','Expression','sel',Char.exprs),row('Preview animation',sel(Char.anims,anim,v=>anim=v))),
   h('div',{class:'row'},h('button',{class:'go',onclick:async()=>{await DB.put('characters',S.editing);toast('Saved '+e.name);refresh()}},'Save'),
    h('button',{onclick:async()=>{const c={...e,id:uid(),name:e.name+' copy'};await DB.put('characters',c);S.editing=c;toast('Duplicated');refresh()}},'Duplicate'),
    h('button',{onclick:()=>download(e.name+'.json',JSON.stringify({kidztale:1,character:e}))},'Export'),
    h('button',{class:'warn',onclick:async()=>{if(S.chars.length<2)return toast('Keep at least one character');if(confirm('Delete '+e.name+'? Scenes using it will skip it.')){await DB.del('characters',e.id);S.editing=null;S.chars=await DB.all('characters');S.editing={...S.chars[0]};show('chars')}}},'Delete')))));
}

document.querySelectorAll('nav button').forEach(b=>b.onclick=()=>show(b.dataset.v));
window.addEventListener('unhandledrejection',e=>toast('Error: '+((e.reason&&e.reason.message)||e.reason)));
(async()=>{let c=[],err=null;try{c=await DB.all('characters');if(!c.length){for(const d of Char.defaults())await DB.put('characters',d);c=await DB.all('characters')}}catch(e){err=e;c=Char.defaults()}
 S.chars=c.sort((a,b)=>a.id==='rohan'?-1:b.id==='rohan'?1:a.id==='aman'?-1:0);show('home');
 if(err)toast('Saving is not available in this browser mode: '+(err.message||err))})();
