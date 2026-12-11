// Text-to-speech using the browser's built-in voices (free). Speech is played live; browsers cannot capture it as an audio file.
const TTS={n:0,
 ok(){return 'speechSynthesis' in window&&typeof SpeechSynthesisUtterance!=='undefined'},
 voices(){return this.ok()?speechSynthesis.getVoices():[]},
 speak(text,cfg,vol=1){if(!this.ok()||!text)return false;const u=new SpeechSynthesisUtterance(text),v=this.voices().find(x=>x.name===cfg.voice);if(v){try{u.voice=v;u.lang=v.lang}catch(e){}}u.rate=cfg.rate||1;u.pitch=cfg.pitch||1;u.volume=Math.max(0,Math.min(1,vol));this.n++;const d=()=>{this.n=Math.max(0,this.n-1)};u.onend=d;u.onerror=d;speechSynthesis.speak(u);return true},
 cancel(){if(this.ok())speechSynthesis.cancel();this.n=0}};
function ttsRow(l,changed,onSet){const box=h('div',{class:'row aud'});
 if(!TTS.ok()){box.append(h('small',{},'Computer voice (text-to-speech) is not supported in this browser. Use Record or Upload instead.'));return box}
 const cur={voice:(l.tts&&l.tts.voice)||'',rate:(l.tts&&l.tts.rate)||1};
 const draw=()=>{box.innerHTML='';const vs=TTS.voices();
  if(!vs.length){box.append(h('small',{},'No computer voices found yet. On Android you may need to install a voice in the phone settings.'),h('button',{onclick:draw},'Reload voices'));return}
  if(!vs.some(v=>v.name===cur.voice))cur.voice=vs[0].name;
  box.append(h('b',{},'Computer voice'),sel(vs.map(v=>[v.name,v.name+' ('+v.lang+')']),cur.voice,v=>{cur.voice=v;if(l.tts){l.tts.voice=v;changed()}}),
   h('label',{class:'zm'},'Speed',h('input',{type:'range',min:.5,max:1.5,step:.1,value:cur.rate,oninput:e=>{cur.rate=+e.target.value;if(l.tts){l.tts.rate=cur.rate;changed()}}})),
   h('button',{onclick:()=>{TTS.cancel();if(!TTS.speak(l.text,cur,1))toast('Type some text for this line first')}},'Preview'),
   h('button',{class:'go',onclick:()=>{if(!l.text)return toast('Type some text for this line first');TTS.cancel();l.tts={voice:cur.voice,rate:cur.rate,pitch:1};onSet();changed();draw()}},l.tts?'Replace voice':'Use this voice'),
   ...(l.tts?[h('button',{class:'warn',onclick:()=>{delete l.tts;changed();draw()}},'Remove voice')]:[]),
   h('small',{},l.tts?'This line will be spoken by the computer voice during Play. It cannot be recorded into exported video.':''))};
 speechSynthesis.addEventListener('voiceschanged',()=>{if(box.isConnected)draw()});box.redraw=draw;draw();return box}
