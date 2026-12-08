// App: dashboard, projects, character studio, scene editor.
const $=(s,r=document)=>r.querySelector(s);
const h=(t,a={},...k)=>{const e=document.createElement(t);for(const[n,v]of Object.entries(a)){if(n.startsWith('on'))e.addEventListener(n.slice(2),v);else if(n==='class')e.className=v;else e.setAttribute(n,v)}e.append(...k.flat());return e};
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,6);
const S={chars:[],view:'home',cur:null,editing:null,sel:null,ticks:new Set()};
const BG={park:['Park','linear-gradient(#8fd8ff 0 58%,#7ed957 58%)'],room:['Bedroom','linear-gradient(#ffe3a3 0 70%,#c98b52 70%)'],night:['Night','linear-gradient(#1d1b4d 0 60%,#2e7d4f 60%)'],beach:['Beach','linear-gradient(#7fdcff 0 45%,#3aa6d9 45% 60%,#ffe08a 60%)']};
function toast(m){const t=$('#toast');t.textContent=m;t.classList.add('show');clearTimeout(toast.t);toast.t=setTimeout(()=>t.classList.remove('show'),2200)}
function download(name,text){const a=h('a',{href:URL.createObjectURL(new Blob([text],{type:'application/json'})),download:name});a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)}
function pick(cb){const i=h('input',{type:'file',accept:'.json,application/json'});i.onchange=async()=>{try{cb(JSON.parse(await i.files[0].text()))}catch(e){toast('That file is not a valid kidzTale file')}};i.click()}
function sel(opts,val,fn){const s=h('select',{onchange:()=>fn(s.value)});opts.forEach(o=>{const[v,l]=Array.isArray(o)?o:[o,o];s.append(h('option',{value:v},l))});s.value=val;return s}
const row=(l,c)=>h('label',{},l,c);
function live(el,get){S.ticks.add(t=>{const r=get();if(r)el.innerHTML=Char.svg(r[0],r[1],t,r[2])})}
let t0=null;requestAnimationFrame(function loop(n){t0??=n;S.ticks.forEach(f=>f((n-t0)/1000));requestAnimationFrame(loop)});
function show(v){S.view=v;S.ticks.clear();document.querySelectorAll('nav button').forEach(b=>b.classList.toggle('on',b.dataset.v===v));const m=$('#main');m.innerHTML='';({home:vHome,projects:vProjects,chars:vChars,scene:vScene})[v](m)}
function newProject(){const [a,b]=S.chars;const it=(c,x,an)=>({cid:c.id,x,y:62,s:1,anim:an,expr:'happy',flip:0});return{id:uid(),name:'My first story',updated:Date.now(),aspect:'9/16',bg:'park',caption:'Hello friends!',items:[a&&it(a,32,'wave'),b&&it(b,70,'idle')].filter(Boolean)}}

function vHome(m){
 const d1=h('div'),d2=h('div');const r=S.chars[0],a=S.chars[1];
 if(r)live(d1,()=>[S.chars[0],'walk']);if(a)live(d2,()=>[S.chars[1],'walk']);
 m.append(h('div',{class:'hero'},h('div',{},h('h1',{},'Make cartoon stories for kidzTale'),h('p',{},'Create characters, put them in a scene, and save your work. Everything runs on your device, free.'),h('div',{class:'row'},h('button',{class:'warn',onclick:()=>{S.cur=newProject();show('scene')}},'Create New Story'),h('button',{onclick:()=>show('projects')},'My Projects'),h('button',{onclick:()=>show('chars')},'Character Studio'))),h('div',{class:'duo'},d1,d2)));
 const later=[['Background Library',2],['Story and Script Writer',2],['Timeline Editor',2],['Voice Studio',3],['Video Export',4],['Settings',5]];
 m.append(h('h2',{},'Coming in the next phases'),h('p',{},'These tools are not built yet, so they are not clickable.'),h('div',{class:'grid'},later.map(([n,p])=>h('div',{class:'card later'},h('b',{},n),h('span',{class:'tag'},'Phase '+p)))));
}

async function vProjects(m){
 let list=await DB.all('projects');const g=h('div',{class:'grid'});
 const q=h('input',{placeholder:'Search projects',oninput:draw}),so=sel([['new','Newest first'],['name','Name A to Z']],'new',draw);
 const st=h('p',{},'');DB.usage().then(x=>st.textContent='Storage: '+x+'. Back up with Export, because browsers can clear site data.');
 m.append(h('h2',{},'My Projects'),h('div',{class:'row'},h('button',{class:'go',onclick:()=>{S.cur=newProject();show('scene')}},'New project'),h('button',{onclick:()=>pick(async j=>{const p=j.project;if(!p)return toast('No project found in file');for(const c of j.characters||[])if(!S.chars.find(x=>x.id===c.id)){await DB.put('characters',c);S.chars.push(c)}p.id=uid();p.name+=' (imported)';await DB.put('projects',p);toast('Project imported');show('projects')})},'Import project')),h('div',{class:'row'},q,so),st,g);
 function draw(){const k=q.value.toLowerCase(),L=list.filter(p=>p.name.toLowerCase().includes(k)).sort((a,b)=>so.value==='name'?a.name.localeCompare(b.name):b.updated-a.updated);g.innerHTML='';
  if(!L.length)g.append(h('p',{},list.length?'No projects match your search.':'No projects yet. Tap New project to start.'));
  L.forEach(p=>g.append(h('div',{class:'card'},h('b',{},p.name),h('small',{},new Date(p.updated).toLocaleString()+' · '+p.items.length+' characters'),h('div',{class:'row'},
   h('button',{class:'go',onclick:()=>{S.cur=p;show('scene')}},'Open'),
   h('button',{onclick:async()=>{const n=prompt('New name',p.name);if(n){p.name=n;await DB.put('projects',p);show('projects')}}},'Rename'),
   h('button',{onclick:async()=>{await DB.put('projects',{...structuredClone(p),id:uid(),name:p.name+' copy',updated:Date.now()});show('projects')}},'Duplicate'),
   h('button',{onclick:()=>download(p.name+'.json',JSON.stringify({kidztale:1,project:p,characters:S.chars.filter(c=>p.items.some(i=>i.cid===c.id))}))},'Export'),
   h('button',{class:'warn',onclick:async()=>{if(confirm('Delete "'+p.name+'"? This cannot be undone.')){await DB.del('projects',p.id);show('projects')}}},'Delete')))))}
 draw();
}

function vChars(m){
 S.editing??={...S.chars[0]};const e=S.editing;let anim='idle';
 const pv=h('div',{class:'prev'});live(pv,()=>[S.editing,anim,S.editing.expr]);
 const F=(k,l,type,...o)=>row(l,type==='sel'?sel(o[0],e[k],v=>e[k]=v):h('input',{type,...(type==='range'?{min:o[0],max:o[1],step:.05}:{}),value:e[k],oninput:ev=>e[k]=type==='range'?+ev.target.value:ev.target.value}));
 const refresh=async()=>{S.chars=await DB.all('characters');show('chars')};
 m.append(h('h2',{},'Character Studio'),h('div',{class:'chars'},
  h('div',{class:'left'},h('button',{class:'go',onclick:()=>{S.editing=Char.blank();show('chars')}},'New character'),h('button',{onclick:()=>pick(async j=>{const c=j.character;if(!c)return toast('No character in file');c.id=uid();await DB.put('characters',c);S.editing=c;refresh()})},'Import character'),S.chars.map(c=>h('button',{class:c.id===e.id?'on':'',onclick:()=>{S.editing={...c};show('chars')}},c.name))),
  h('div',{class:'right'},pv,
   h('div',{class:'form'},F('name','Name','text'),F('skin','Skin colour','color'),F('shape','Face shape','sel',['round','oval']),F('hair','Hair style','sel',Char.hairs),F('hairColor','Hair colour','color'),F('eye','Eye colour','color'),F('eyeSize','Eye size','range',.7,1.4),F('shirt','T-shirt colour','color'),F('pants','Shorts or pants colour','color'),F('shoes','Shoe colour','color'),F('build','Body width','range',.8,1.3),F('acc','Accessory','sel',['none','glasses','cap']),F('expr','Expression','sel',Char.exprs),row('Preview animation',sel(Char.anims,anim,v=>anim=v))),
   h('div',{class:'row'},h('button',{class:'go',onclick:async()=>{await DB.put('characters',S.editing);toast('Saved '+e.name);refresh()}},'Save'),
    h('button',{onclick:async()=>{const c={...e,id:uid(),name:e.name+' copy'};await DB.put('characters',c);S.editing=c;toast('Duplicated');refresh()}},'Duplicate'),
    h('button',{onclick:()=>download(e.name+'.json',JSON.stringify({kidztale:1,character:e}))},'Export'),
    h('button',{class:'warn',onclick:async()=>{if(S.chars.length<2)return toast('Keep at least one character');if(confirm('Delete '+e.name+'? Scenes using it will skip it.')){await DB.del('characters',e.id);S.editing=null;S.chars=await DB.all('characters');S.editing={...S.chars[0]};show('chars')}}},'Delete')))));
}

function vScene(m){
 if(!S.cur)S.cur=newProject();const p=S.cur;S.sel=null;
 const stage=h('div',{class:'stage'}),cap=h('div',{class:'cap'}),panel=h('div',{class:'panel'}),stat=h('small',{},'Not changed yet'),nodes=[];let tm;
 m.append(h('div',{class:'split'},h('div',{class:'stagewrap'},stage),panel));
 const save=()=>{stat.textContent='Saving...';clearTimeout(tm);tm=setTimeout(async()=>{p.updated=Date.now();await DB.put('projects',p);stat.textContent='Saved automatically'},500)};
 const cf=it=>S.chars.find(c=>c.id===it.cid);
 function drawStage(){stage.className='stage '+(p.aspect==='9/16'?'v':'hz');stage.style.background=BG[p.bg][1];stage.innerHTML='';nodes.length=0;
  p.items.forEach((it,i)=>{if(!cf(it))return;const d=h('div',{class:'it'});d.style.cssText=`left:${it.x}%;top:${it.y}%;--s:${it.s};--f:${it.flip?-1:1}`;nodes[i]=d;
   d.onpointerdown=ev=>{S.sel=i;nodes.forEach((n,j)=>n.classList.toggle('sel',j===i));d.setPointerCapture(ev.pointerId);const r=stage.getBoundingClientRect();
    d.onpointermove=v=>{it.x=Math.max(0,Math.min(100,(v.clientX-r.left)/r.width*100));it.y=Math.max(0,Math.min(100,(v.clientY-r.top)/r.height*100));d.style.left=it.x+'%';d.style.top=it.y+'%'};
    d.onpointerup=()=>{d.onpointermove=d.onpointerup=null;save()};drawPanel()};stage.append(d)});
  cap.textContent=p.caption;stage.append(cap)}
 S.ticks.add(t=>p.items.forEach((it,i)=>{const c=cf(it);if(nodes[i]&&c)nodes[i].innerHTML=Char.svg(c,it.anim,t,it.expr)}));
 function drawPanel(){const it=p.items[S.sel],ch=it&&cf(it);panel.innerHTML='';
  const chg=(fn)=>v=>{fn(v);drawStage();save()};
  panel.append(row('Story name',h('input',{value:p.name,oninput:ev=>{p.name=ev.target.value;save()}})),
   h('div',{class:'row'},['9/16','16/9'].map(a=>h('button',{class:p.aspect===a?'on':'',onclick:()=>{p.aspect=a;drawStage();drawPanel();save()}},a==='9/16'?'Vertical 9:16':'Horizontal 16:9'))),
   row('Background',sel(Object.entries(BG).map(([k,v])=>[k,v[0]]),p.bg,chg(v=>p.bg=v))),
   row('Add a character',(()=>{const s=sel(S.chars.map(c=>[c.id,c.name]),S.chars[0]?.id,()=>{});return h('div',{class:'row'},s,h('button',{class:'go',onclick:()=>{p.items.push({cid:s.value,x:50,y:62,s:1,anim:'idle',expr:'happy',flip:0});S.sel=p.items.length-1;drawStage();nodes[S.sel]?.classList.add('sel');drawPanel();save()}},'Add'))})()));
  if(ch)panel.append(h('h3',{},'Selected: '+ch.name),row('Animation',sel(Char.anims,it.anim,v=>{it.anim=v;save()})),row('Expression',sel(Char.exprs,it.expr,v=>{it.expr=v;save()})),row('Size',h('input',{type:'range',min:.4,max:1.6,step:.05,value:it.s,oninput:ev=>{it.s=+ev.target.value;nodes[S.sel].style.setProperty('--s',it.s);save()}})),
   h('div',{class:'row'},h('button',{onclick:()=>{it.flip=it.flip?0:1;nodes[S.sel].style.setProperty('--f',it.flip?-1:1);save()}},'Flip'),h('button',{class:'warn',onclick:()=>{p.items.splice(S.sel,1);S.sel=null;drawStage();drawPanel();save()}},'Remove')));
  else panel.append(h('small',{},'Tap a character on the stage to edit it. Drag to move it.'));
  panel.append(row('Dialogue or narration text',h('textarea',{rows:3,oninput:ev=>{p.caption=ev.target.value;cap.textContent=p.caption;save()}},p.caption)),
   h('div',{class:'row'},h('button',{class:'go',onclick:async()=>{p.updated=Date.now();await DB.put('projects',p);stat.textContent='Saved';toast('Project saved')}},'Save now'),h('button',{onclick:()=>download(p.name+'.json',JSON.stringify({kidztale:1,project:p,characters:S.chars.filter(c=>p.items.some(i=>i.cid===c.id))}))},'Export JSON')),stat)}
 drawStage();drawPanel();save();
}

document.querySelectorAll('nav button').forEach(b=>b.onclick=()=>show(b.dataset.v));
(async()=>{try{let c=await DB.all('characters');if(!c.length){for(const d of Char.defaults())await DB.put('characters',d);c=await DB.all('characters')}S.chars=c.sort((a,b)=>a.id==='rohan'?-1:b.id==='rohan'?1:a.id==='aman'?-1:0);show('home')}catch(e){$('#main').textContent='This browser blocked local storage. Open the app in normal (not private) mode in Chrome.'}})();
