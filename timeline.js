// Visual timeline: scene blocks (drag the right edge to change duration), character/animation tracks, dialogue track, playhead.
function Timeline(p,st,api){
 const el=h('div',{class:'tl'}),inner=h('div',{class:'tlin'}),ph=h('div',{class:'ph'}),LW=96;
 const tot=()=>p.scenes.reduce((a,s)=>a+s.dur,0),AL=Object.fromEntries(Char.anims),nm=id=>(S.chars.find(c=>c.id===id)||{}).name||'Narrator';
 el.append(inner);
 function lane(label,fill){const z=st.zoom,l=h('div',{class:'lane',style:`width:${tot()*z}px`});
  l.onpointerdown=e=>{if(e.target.classList.contains('hd'))return;l.setPointerCapture(e.pointerId);const go=ev=>api.seek((ev.clientX-l.getBoundingClientRect().left)/z);go(e);l.onpointermove=go;l.onpointerup=()=>l.onpointermove=l.onpointerup=null};
  fill(l);inner.append(h('div',{class:'tr'},h('span',{class:'tlab'},label),l))}
 function draw(){const z=st.zoom;let a=0;const S0=p.scenes.map(s=>{const x=a;a+=s.dur;return x});inner.innerHTML='';inner.style.width=(LW+tot()*z+30)+'px';
  lane('Time',l=>{const step=z<30?5:z<60?2:1;for(let s=0;s<=tot();s+=step)l.append(h('i',{class:'tk',style:`left:${s*z}px`},s+'s'))});
  lane('Scenes',l=>p.scenes.forEach((s,i)=>{const lab=h('span',{},`${i+1}. ${(BGS.find(x=>x.id===s.bg)||{}).name||''} · ${s.dur}s`),b=h('div',{class:'blk sc'+(i===st.si?' cur':''),style:`left:${S0[i]*z}px;width:${s.dur*z}px`},lab),hd=h('div',{class:'hd'});
   hd.onpointerdown=ev=>{ev.stopPropagation();hd.setPointerCapture(ev.pointerId);const x0=ev.clientX,d0=s.dur;hd.onpointermove=v=>{s.dur=Math.max(1,Math.min(120,Math.round((d0+(v.clientX-x0)/z)*2)/2));b.style.width=s.dur*z+'px';lab.textContent=`${i+1}. ${(BGS.find(x=>x.id===s.bg)||{}).name||''} · ${s.dur}s`};hd.onpointerup=()=>{hd.onpointermove=hd.onpointerup=null;api.done()}};
   b.append(hd);l.append(b)}));
  [...new Set(p.scenes.flatMap(s=>s.items.map(i=>i.cid)))].forEach(id=>lane(nm(id),l=>p.scenes.forEach((s,i)=>{const it=s.items.find(x=>x.cid===id);if(it)l.append(h('div',{class:'blk an',style:`left:${S0[i]*z}px;width:${s.dur*z}px`},(AL[it.anim]||it.anim)+' · '+it.expr))})));
  lane('Music',l=>{if(p.music)l.append(h('div',{class:'blk mu',style:`left:0;width:${tot()*z}px`},'♪ '+p.music.name))});
  lane('Effects',l=>p.scenes.forEach((s,i)=>(s.sfx||[]).forEach(f=>l.append(h('div',{class:'blk fx',style:`left:${(S0[i]+f.at)*z}px;width:${Math.max(48,z)}px`},f.name)))));
  lane('Dialogue',l=>p.scenes.forEach((s,i)=>{const n=s.lines.length;s.lines.forEach((ln,j)=>l.append(h('div',{class:'blk dl'+(ln.who==='narrator'?' nr':''),style:`left:${(S0[i]+s.dur/n*j)*z}px;width:${s.dur/n*z}px`},(ln.aid?'🔊 ':ln.tts?'🗣 ':'')+(ln.who==='narrator'?'':nm(ln.who)+': ')+ln.text)))}));
  inner.append(ph);move(st.T)}
 function move(T){const x=LW+T*st.zoom;ph.style.left=x+'px';if(st.play&&(x>el.scrollLeft+el.clientWidth-30||x<el.scrollLeft+LW))el.scrollLeft=Math.max(0,x-LW-20)}
 return{el,draw,move};
}
