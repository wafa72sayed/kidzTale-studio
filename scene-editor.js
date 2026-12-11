// Multi-scene editor: stage, scene tools, per-character animation, dialogue/narration lines, script editor, playback.
const newScene=(bg='park',items=[])=>({id:uid(),bg,dur:5,items,lines:[]});
const lineAt=(sc,lt)=>{const n=sc.lines.length;return n?sc.lines[Math.min(n-1,Math.floor(lt/sc.dur*n))]:null};
function vScene(m){
 if(!S.cur)S.cur=newProject();const p=migrate(S.cur);S.cur=p;
 const st={si:Math.min(S.si||0,p.scenes.length-1),T:0,play:false,zoom:60,sel:null};
 const stage=h('div',{class:'stage'}),capEl=h('div',{class:'cap'}),panel=h('div',{class:'panel'}),stat=h('small',{},'Not changed yet'),nodes=[];let tm,lastCap=null,cam,fx;
 const start=i=>p.scenes.slice(0,i).reduce((a,s)=>a+s.dur,0),total=()=>start(p.scenes.length),cf=it=>S.chars.find(c=>c.id===it.cid),nm=id=>(cf({cid:id})||{}).name||'?';
 st.T=start(st.si);
 const save=()=>{stat.textContent='Saving...';clearTimeout(tm);tm=setTimeout(async()=>{p.updated=Date.now();await DB.put('projects',p);stat.textContent='Saved automatically'},500)};
 const api={seek(T){T=Math.max(0,Math.min(total(),T));let i=0,a=0;while(i<p.scenes.length-1&&T>=a+p.scenes[i].dur){a+=p.scenes[i].dur;i++}st.T=T;if(st.play)st.prev=T-.001;if(i!==st.si){st.si=i;st.sel=null;drawStage();drawPanel();tl.draw()}},done(){tl.draw();drawPanel();save()}};
 const tl=Timeline(p,st,api);
 const playBtn=h('button',{class:'go',onclick:()=>startPlay()},'Play'),time=h('span',{class:'tm'},'0.0s');
 const zoom=h('input',{type:'range',min:20,max:140,value:60,oninput:ev=>{st.zoom=+ev.target.value;tl.draw()}});
 m.append(h('div',{class:'split'},h('div',{class:'stagewrap'},stage),panel),h('div',{class:'row'},playBtn,h('button',{onclick:()=>{st.play=false;A.stopAll();playBtn.textContent='Play';go(st.si)}},'Back to scene start'),time,h('label',{class:'zm'},'Timeline zoom',zoom)),tl.el);
 function drawStage(){const sc=p.scenes[st.si];S.si=st.si;stage.className='stage '+(p.aspect==='16/9'?'hz':'v');stage.innerHTML='';cam=h('div',{class:'cam'});cam.innerHTML=bgSvg(sc.bg);fx=h('div',{class:'fade'});nodes.length=0;
  sc.items.forEach((it,i)=>{if(!cf(it))return;const d=h('div',{class:'it'+(i===st.sel?' sel':'')});d.style.cssText=`left:${it.x}%;top:${it.y}%;--s:${it.s};--f:${it.flip?-1:1}`;nodes[i]=d;
   d.onpointerdown=ev=>{st.sel=i;nodes.forEach((n,j)=>n&&n.classList.toggle('sel',j===i));d.setPointerCapture(ev.pointerId);const r=stage.getBoundingClientRect();
    d.onpointermove=v=>{it.x=Math.max(0,Math.min(100,(v.clientX-r.left)/r.width*100));it.y=Math.max(0,Math.min(100,(v.clientY-r.top)/r.height*100));d.style.left=it.x+'%';d.style.top=it.y+'%'};
    d.onpointerup=()=>{d.onpointermove=d.onpointerup=null;save()};drawPanel()};cam.append(d)});
  stage.append(cam,fx,capEl);lastCap=null}
 async function startPlay(lim=0){if(st.play){st.play=false;A.stopAll();playBtn.textContent='Play';return}if(!lim&&st.T>=total()-.01){st.si=0;st.T=0;refresh()}st.limit=lim;A.ac().resume();await A.preload(p);st.prev=st.T-.001;A.startMusic(p);st.play=true;playBtn.textContent='Pause'}
 S.ticks.add(t=>{let dt=0;if(st.last!=null)dt=t-st.last;st.last=t;
  if(st.play){st.T+=dt;A.fire(p,st.prev,st.T);st.prev=st.T;const end=st.limit||total();if(st.T>=end){st.T=end;st.play=false;A.stopAll();playBtn.textContent='Play'}let i=0,a=0;while(i<p.scenes.length-1&&st.T>=a+p.scenes[i].dur){a+=p.scenes[i].dur;i++}if(i!==st.si){st.si=i;st.sel=null;drawStage();drawPanel();tl.draw()}}
  const F=frameState(p,st.T,st.si,t,st.play),sc=F.sc,ln=F.ln,txt=ln?(ln.who==='narrator'?ln.text:nm(ln.who)+': '+ln.text):'';
  if(txt!==lastCap){capEl.textContent=txt;lastCap=txt}
  F.items.forEach(o=>{const i=sc.items.indexOf(o.it);if(nodes[i])nodes[i].innerHTML=Char.svg(o.c,o.an,o.t,o.it.expr,o.mo)});
  cam.style.transform=st.play?`translate(${(F.cam.tx+(F.tr?F.tr.off:0))*100}%,0) scale(${F.cam.s})`:'';fx.style.opacity=F.tr?F.tr.a:0;fx.style.background=(F.tr&&F.tr.color)||'#000';
  time.textContent=st.T.toFixed(1)+'s / '+total().toFixed(1)+'s';tl.move(st.T)});
 function refresh(){drawStage();drawPanel();tl.draw()}
 function go(i){st.si=i;st.T=start(i);st.sel=null;refresh()}
 const add=()=>{const sc=p.scenes[st.si];p.scenes.splice(st.si+1,0,newScene(sc.bg,sc.items.map(i=>({...i}))));go(st.si+1);save()};
 const dup=()=>{const c=structuredClone(p.scenes[st.si]);c.id=uid();p.scenes.splice(st.si+1,0,c);go(st.si+1);save()};
 const del=()=>{if(p.scenes.length<2)return toast('A story needs at least one scene');if(!confirm('Delete scene '+(st.si+1)+'?'))return;p.scenes.splice(st.si,1);go(Math.min(st.si,p.scenes.length-1));save()};
 const mv=d=>{const j=st.si+d;if(j<0||j>=p.scenes.length)return toast('Scene is already at the '+(d<0?'start':'end'));[p.scenes[st.si],p.scenes[j]]=[p.scenes[j],p.scenes[st.si]];go(j);save()};
 const scriptOf=()=>p.scenes.map(s=>`Scene: ${(BGS.find(b=>b.id===s.bg)||{}).name}, ${s.dur}s\n`+s.lines.map(l=>`${l.who==='narrator'?'Narrator':nm(l.who)}: ${l.text}`).join('\n')).join('\n\n');
 function applyScript(txt){const out=[];let c=null;
  for(const raw of txt.split('\n')){const l=raw.trim();if(!l)continue;
   if(/^scene\b/i.test(l)){const parts=l.replace(/^scene\s*\d*\s*:?\s*/i,'').split(',');c={bg:'park',dur:5,lines:[]};const b=BGS.find(x=>x.name.toLowerCase()===parts[0].trim().toLowerCase());if(b)c.bg=b.id;const d=parseFloat(parts[1]);if(d>0)c.dur=Math.min(120,d);out.push(c);continue}
   const mt=l.match(/^([^:]{1,20}):\s*(.+)$/);if(!mt)continue;if(!c){c={bg:'park',dur:5,lines:[]};out.push(c)}
   const ch=S.chars.find(x=>x.name.toLowerCase()===mt[1].trim().toLowerCase());c.lines.push({who:ch?ch.id:'narrator',text:mt[2].trim()})}
  if(!out.length)return toast('No scenes found. Start each scene with "Scene: Park, 5s"');
  const old=p.scenes,xs=[30,70,50,15,85];
  p.scenes=out.map((c,i)=>{const o=old[i]||old[old.length-1],items=o.items.map(x=>({...x}));[...new Set(c.lines.map(l=>l.who))].filter(w=>w!=='narrator'&&!items.some(x=>x.cid===w)).forEach(w=>items.push({cid:w,x:xs[items.length%5],y:62,s:1,anim:'idle',expr:'happy',flip:0}));return{id:old[i]?old[i].id:uid(),bg:c.bg,dur:c.dur,items,lines:c.lines}});
  go(0);save();toast(out.length+' scenes built from your script')}
 function drawPanel(){const sc=p.scenes[st.si],it=sc.items[st.sel],ch=it&&cf(it);panel.innerHTML='';const B=(l,fn,c='')=>h('button',{class:c,onclick:fn},l);
  const addSel=sel(S.chars.map(c=>[c.id,c.name]),S.chars[0]?.id,()=>{});
  const ta=h('textarea',{rows:10,class:'mono'},scriptOf()),dt=h('details',{ontoggle:()=>S.script=dt.open},h('summary',{},'Story script (write the whole story here)'),h('small',{},'Start each scene with "Scene: Park, 6s". Then write lines like "Rohan: Hello!" or "Narrator: One sunny day...". Unknown names become narration.'),ta,B('Apply script',()=>applyScript(ta.value),'go'));if(S.script)dt.open=true;
  panel.append(row('Story name',h('input',{value:p.name,oninput:ev=>{p.name=ev.target.value;save()}})),h('b',{},`Scene ${st.si+1} of ${p.scenes.length}`),
   h('div',{class:'row'},B('Previous',()=>st.si>0?go(st.si-1):toast('This is the first scene')),B('Next',()=>st.si<p.scenes.length-1?go(st.si+1):toast('This is the last scene')),B('Add scene',add,'go'),B('Duplicate',dup),B('Move earlier',()=>mv(-1)),B('Move later',()=>mv(1)),B('Delete scene',del,'warn')),
   h('div',{class:'row'},['9/16','16/9'].map(a=>B(a==='9/16'?'Vertical 9:16':'Horizontal 16:9',()=>{p.aspect=a;drawStage();drawPanel();save()},p.aspect===a?'on':''))),
   row('Background',h('div',{class:'row'},sel(BGS.map(b=>[b.id,b.name]),sc.bg,v=>{sc.bg=v;drawStage();tl.draw();save()}),B('Browse library',()=>show('backgrounds')))),
   row('Scene duration (seconds)',h('input',{type:'number',min:1,max:120,step:.5,value:sc.dur,onchange:ev=>{sc.dur=Math.max(1,Math.min(120,+ev.target.value||5));tl.draw();save()}})),
   row('Add a character',h('div',{class:'row'},addSel,B('Add',()=>{if(!addSel.value)return toast('Create a character in Character Studio first');sc.items.push({cid:addSel.value,x:50,y:62,s:1,anim:'idle',expr:'happy',flip:0,speed:1});st.sel=sc.items.length-1;refresh();save()},'go'))));
  if(ch)panel.append(h('h3',{},'Selected: '+ch.name),row('Animation',sel(Char.anims,it.anim,v=>{it.anim=v;tl.draw();save()})),row('Expression',sel(Char.exprs,it.expr,v=>{it.expr=v;tl.draw();save()})),
   row('Animation speed',h('input',{type:'range',min:.3,max:2.5,step:.1,value:it.speed||1,oninput:ev=>{it.speed=+ev.target.value;save()}})),row('Size',h('input',{type:'range',min:.4,max:1.6,step:.05,value:it.s,oninput:ev=>{it.s=+ev.target.value;nodes[st.sel].style.setProperty('--s',it.s);save()}})),
   h('div',{class:'row'},B('Flip',()=>{it.flip=it.flip?0:1;nodes[st.sel].style.setProperty('--f',it.flip?-1:1);save()}),B('Remove',()=>{sc.items.splice(st.sel,1);st.sel=null;refresh();save()},'warn')));
  else panel.append(h('small',{},'Tap a character on the stage to edit it. Drag to move it.'));
  panel.append(h('h3',{},'Dialogue and narration'),...sc.lines.map((l,i)=>h('div',{class:'lnw'},h('div',{class:'ln'},sel([['narrator','Narrator'],...S.chars.map(c=>[c.id,c.name])],l.who,v=>{l.who=v;tl.draw();save()}),h('input',{value:l.text,placeholder:'What is said?',oninput:ev=>{l.text=ev.target.value;tl.draw();save()}}),B('Delete',()=>{sc.lines.splice(i,1);drawPanel();tl.draw();save()},'warn')),lineAudio(l,()=>{tl.draw();save()}))),
   B('Add line',()=>{sc.lines.push({who:'narrator',text:''});drawPanel();save()}),soundPanel(p,sc,()=>{tl.draw();save()}),camPanel(sc,save,()=>{if(st.play)return startPlay();go(st.si);startPlay(start(st.si)+p.scenes[st.si].dur)}),dt,
   h('div',{class:'row'},B('Save now',async()=>{p.updated=Date.now();await DB.put('projects',p);stat.textContent='Saved';toast('Project saved')},'go'),B('Export JSON',()=>exportP(p))),stat)}
 refresh();save();
}
