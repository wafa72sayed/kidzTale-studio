// Sound UI: per-line voice audio (record/upload), background music, scene sound effects, volume sliders.
function lineAudio(l,changed){const box=h('div',{class:'row aud'});let rc=null;const tr=ttsRow(l,changed,()=>{delete l.aid;draw();changed()});
 const draw=()=>{box.innerHTML='';if(tr.redraw)tr.redraw();
  if(l.aid)box.append(h('small',{},'Voice audio attached'),h('button',{onclick:async()=>{A.stopAll();await A.url(l.aid);A.play('a:'+l.aid,1)}},'Play'),h('button',{class:'warn',onclick:()=>{delete l.aid;draw();changed()}},'Remove audio'));
  else{const rb=h('button',{onclick:async()=>{if(rc){const b=await rc.stop();rc=null;delete l.tts;l.aid=await A.add(b,'Voice');await A.url(l.aid);draw();changed();return}
    try{rc=await A.rec();rb.textContent='Stop recording';rb.classList.add('warn')}catch(e){toast('Microphone not available: '+(e.message||e))}}},'Record voice');
   box.append(rb,h('button',{onclick:()=>A.pick(async f=>{delete l.tts;l.aid=await A.add(f,f.name);await A.url(l.aid);draw();changed()})},'Upload audio'))}};
 draw();return h('div',{class:'lnaud'},box,tr)}
function soundPanel(p,sc,changed){sc.sfx=sc.sfx||[];const box=h('div',{class:'sndbox'}),redraw=()=>{box.replaceWith(soundPanel(p,sc,changed))};
 const slider=(l,k)=>h('label',{},l+' volume',h('input',{type:'range',min:0,max:1,step:.05,value:p.vols[k],oninput:e=>{p.vols[k]=+e.target.value;if(k==='music'&&A.mus)A.mus.volume=p.vols.music;changed()}}));
 const mus=p.music?h('div',{class:'row'},h('small',{},'♪ '+p.music.name),h('button',{onclick:async()=>{A.stopAll();await A.url(p.music.aid);const e=A.play('a:'+p.music.aid,p.vols.music);setTimeout(()=>e&&e.pause(),5000)}},'Preview 5s'),h('button',{class:'warn',onclick:()=>{delete p.music;changed();redraw()}},'Remove music')):h('button',{onclick:()=>A.pick(async f=>{const id=await A.add(f,f.name);await A.url(id);p.music={aid:id,name:f.name};changed();redraw()})},'Upload background music');
 const ss=sel(Object.entries(SYN).map(([k,v])=>['syn:'+k,v]),'syn:pop',()=>{}),at=h('input',{type:'number',min:0,max:sc.dur,step:.5,value:0});
 box.append(h('h3',{},'Sound'),h('small',{},'Only use music and sounds you made or have the right to use.'),h('b',{},'Background music (plays across the whole story)'),mus,
  slider('Music','music'),slider('Effects','sfx'),slider('Voice','voice'),h('b',{},'Sound effects in this scene'),
  ...sc.sfx.map((f,i)=>h('div',{class:'row'},h('small',{},f.name+' at '+f.at+'s'),h('button',{onclick:()=>{A.stopAll();A.play(f.src,p.vols.sfx*f.vol)}},'Test'),h('button',{class:'warn',onclick:()=>{sc.sfx.splice(i,1);changed();redraw()}},'Delete'))),
  h('div',{class:'row'},ss,h('label',{},'Starts at (seconds)',at),h('button',{class:'go',onclick:()=>{sc.sfx.push({src:ss.value,name:SYN[ss.value.slice(4)],at:Math.max(0,Math.min(sc.dur,+at.value||0)),vol:1});changed();redraw()}},'Add effect'),
   h('button',{onclick:()=>A.pick(async f=>{const id=await A.add(f,f.name);await A.url(id);sc.sfx.push({src:'a:'+id,name:f.name,at:Math.max(0,+at.value||0),vol:1});changed();redraw()})},'Upload my own sound')));
 return box}
