// Audio engine: recording, uploads (saved in IndexedDB), built-in synthesized sound effects, and scheduled playback.
const SYN={pop:'Pop',boing:'Boing',ding:'Ding',whoosh:'Whoosh',footsteps:'Footsteps',birds:'Birds',rain:'Rain'};
function envOf(b){const d=b.getChannelData(0),w=Math.max(1,Math.floor(b.sampleRate/30)),n=Math.floor(d.length/w),v=new Float32Array(n);let mx=0;for(let i=0;i<n;i++){let s=0;for(let j=0;j<w;j++){const x=d[i*w+j];s+=x*x}v[i]=Math.sqrt(s/w);mx=Math.max(mx,v[i])}for(let i=0;i<n;i++){v[i]=Math.min(1,v[i]/(mx*.75||1));if(i)v[i]=.6*v[i]+.4*v[i-1]}return v}
const A={buf:{},env:{},urls:{},ctx:null,b:null,live:[],mus:null,
 ac(){return this.ctx??=new(window.AudioContext||window.webkitAudioContext)()},
 bus(){if(!this.b){this.b=this.ac().createGain();this.b.connect(this.out||this.ctx.destination)}return this.b},
 async add(blob,name){const id=uid();await DB.put('audio',{id,name,type:blob.type,blob});return id},
 async url(id){if(!this.urls[id]){const r=await DB.get('audio',id);if(!r)return null;this.urls[id]=URL.createObjectURL(r.blob)}return this.urls[id]},
 used(p){const s=new Set();if(p.music&&p.music.aid)s.add(p.music.aid);p.scenes.forEach(sc=>{sc.lines.forEach(l=>l.aid&&s.add(l.aid));(sc.sfx||[]).forEach(f=>f.src.startsWith('a:')&&s.add(f.src.slice(2)))});return[...s]},
 async preload(p){for(const id of this.used(p)){await this.url(id);if(!this.buf[id]){try{const r=await DB.get('audio',id);this.buf[id]=await this.ac().decodeAudioData(await r.blob.arrayBuffer());this.env[id]=envOf(this.buf[id])}catch(e){}}}},
 mouth(ln,tin,exp){const e=ln.aid&&this.env[ln.aid];if(e){const i=Math.floor(tin*30);return i>=0&&i<e.length?e[i]:-1}if(ln.tts&&!exp&&TTS.ok()){const n=performance.now();return TTS.n>0?Math.abs(Math.sin(n/90))*(.6+.4*Math.sin(n/370)):-1}},
 pick(cb){const i=h('input',{type:'file',accept:'audio/*'});i.onchange=()=>i.files[0]&&cb(i.files[0]);i.click()},
 async rec(){if(!navigator.mediaDevices||!window.MediaRecorder)throw new Error('this browser cannot record');
  const s=await navigator.mediaDevices.getUserMedia({audio:true}),mt=['audio/webm;codecs=opus','audio/webm','audio/mp4'].find(t=>MediaRecorder.isTypeSupported(t)),r=new MediaRecorder(s,mt?{mimeType:mt}:{}),ch=[];
  r.ondataavailable=e=>ch.push(e.data);const done=new Promise(ok=>r.onstop=()=>{s.getTracks().forEach(t=>t.stop());ok(new Blob(ch,{type:r.mimeType}))});r.start();return{stop(){r.stop();return done}}},
 play(src,vol=1){if(src.startsWith('syn:'))return this.synth(src.slice(4),vol);const u=this.urls[src.slice(2)];if(!u)return;
  const el=new Audio(u);el.volume=Math.max(0,Math.min(1,vol));el.play().catch(()=>toast('Tap Play again to allow sound'));this.live.push(el);el.onended=()=>this.live=this.live.filter(x=>x!==el);return el},
 startMusic(p){this.stopMusic();const u=p.music&&this.urls[p.music.aid];if(!u)return;this.mus=new Audio(u);this.mus.loop=true;this.mus.volume=p.vols.music;this.mus.play().catch(()=>toast('Tap Play again to allow sound'))},
 stopMusic(){if(this.mus){this.mus.pause();this.mus=null}},
 stopAll(){if(typeof TTS!=='undefined')TTS.cancel();this.stopMusic();this.live.forEach(e=>e.pause());this.live=[];if(this.b){this.b.disconnect();this.b=null}},
 fire(p,a,b){let s0=0;const V=p.vols;p.scenes.forEach(s=>{const n=s.lines.length;s.lines.forEach((l,j)=>{const at=s0+s.dur/n*j;if(at>a&&at<=b){if(l.aid)this.play('a:'+l.aid,V.voice);else if(l.tts)TTS.speak(l.text,l.tts,V.voice)}});(s.sfx||[]).forEach(f=>{const at=s0+f.at;if(at>a&&at<=b)this.play(f.src,V.sfx*f.vol)});s0+=s.dur})},
 synth(n,vol,at=0){const x=this.ac(),t=x.currentTime+at,g=x.createGain();g.gain.value=vol;g.connect(this.bus());
  const tone=(f0,f1,d,ty='sine',at=0,v=.6)=>{const o=x.createOscillator(),e=x.createGain();o.type=ty;o.frequency.setValueAtTime(f0,t+at);o.frequency.exponentialRampToValueAtTime(f1,t+at+d);e.gain.setValueAtTime(v,t+at);e.gain.exponentialRampToValueAtTime(.001,t+at+d);o.connect(e).connect(g);o.start(t+at);o.stop(t+at+d)};
  const noise=(d,f,at=0,v=.5,flat=0)=>{const b=x.createBuffer(1,x.sampleRate*d,x.sampleRate),a=b.getChannelData(0);for(let i=0;i<a.length;i++)a[i]=Math.random()*2-1;const s=x.createBufferSource(),fl=x.createBiquadFilter(),e=x.createGain();s.buffer=b;fl.type='bandpass';fl.frequency.value=f;e.gain.setValueAtTime(v,t+at);if(!flat)e.gain.exponentialRampToValueAtTime(.001,t+at+d);s.connect(fl).connect(e).connect(g);s.start(t+at)};
  if(n==='pop')tone(600,150,.12);if(n==='boing')tone(180,420,.45,'triangle');if(n==='ding'){tone(1200,1200,.9);tone(1800,1800,.6,'sine',0,.3)}if(n==='whoosh')noise(.6,800);
  if(n==='footsteps')for(let i=0;i<6;i++){noise(.08,300,i*.3,.7);tone(80,50,.1,'sine',i*.3)}
  if(n==='birds')for(let i=0;i<6;i++)tone(2400+(i*173)%800,3200,.1,'sine',i*.35,.3);
  if(n==='rain')noise(4,4000,0,.25,1)}};
async function exportP(p){migrate(p);const au=[];for(const id of A.used(p)){const r=await DB.get('audio',id);if(r)au.push({id,name:r.name,type:r.type,data:await new Promise(ok=>{const f=new FileReader();f.onload=()=>ok(f.result);f.readAsDataURL(r.blob)})})}
 download(p.name+'.json',JSON.stringify({kidztale:3,project:p,characters:usedChars(p),audio:au}));if(au.length)toast('Exported with '+au.length+' audio file(s). The file may be large.')}
