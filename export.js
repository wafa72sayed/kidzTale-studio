// Video export: draws every frame onto a canvas in real time, mixes all audio with Web Audio, and records both with MediaRecorder.
const FORMATS=[['video/webm;codecs=vp9,opus','WebM (VP9) - recommended'],['video/webm;codecs=vp8,opus','WebM (VP8)'],['video/webm','WebM'],['video/mp4;codecs=avc1.42E01E,mp4a.40.2','MP4 (H.264) - new in Chrome, may glitch in some players'],['video/mp4','MP4 - new in Chrome, may glitch in some players']];
// Strict image parsers reject repeated attributes on one tag (the page parser keeps the first). Keep the first so the look is unchanged.
const dedupe=s=>s.replace(/<[a-z][^>]*>/g,t=>{const seen=new Set();return t.replace(/\s([a-zA-Z:-]+)="[^"]*"/g,(m,n)=>seen.has(n)?'':(seen.add(n),m))});
const loadImg=src=>new Promise((ok,no)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=()=>no(new Error('Could not draw a picture for the video'));i.src=src});
const svgUrl=s=>URL.createObjectURL(new Blob([s],{type:'image/svg+xml'}));
function wrapText(g,text,maxW){const L=[];let c='';for(const x of text.split(' ')){const t=c?c+' '+x:x;if(g.measureText(t).width>maxW&&c){L.push(c);c=x}else c=t}if(c)L.push(c);return L}
async function renderVideo(p,o,prog,ctl){
 const W=o.w,H=o.h,total=p.scenes.reduce((a,s)=>a+s.dur,0);
 await A.ac().resume();await A.preload(p);
 const cv=document.createElement('canvas');cv.width=W;cv.height=H;const g=cv.getContext('2d'),bgs={};
 for(const id of new Set(p.scenes.map(s=>s.bg))){const b=BGS.find(x=>x.id===id)||BGS[0],u=svgUrl(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 1000 1000" preserveAspectRatio="xMidYMid slice">${b.s}</svg>`);bgs[id]=await loadImg(u);URL.revokeObjectURL(u)}
 const ac=A.ac(),dest=ac.createMediaStreamDestination();A.out=dest;const lead=.4,base=ac.currentTime+lead,srcs=[];
 const play=(id,at,vol,loop)=>{const b=A.buf[id];if(!b)return;const s=ac.createBufferSource(),gn=ac.createGain();s.buffer=b;s.loop=!!loop;gn.gain.value=vol;s.connect(gn).connect(dest);s.start(base+at);if(loop)s.stop(base+total);srcs.push(s)};
 if(p.music)play(p.music.aid,0,p.vols.music,true);
 let s0=0;p.scenes.forEach(sc=>{const n=sc.lines.length;sc.lines.forEach((l,j)=>l.aid&&play(l.aid,s0+sc.dur/n*j,p.vols.voice));
  (sc.sfx||[]).forEach(f=>{const at=s0+f.at;if(f.src.startsWith('a:'))play(f.src.slice(2),at,p.vols.sfx*f.vol);else A.synth(f.src.slice(4),p.vols.sfx*f.vol,base-ac.currentTime+at)});s0+=sc.dur});
 const stream=cv.captureStream(o.fps);dest.stream.getAudioTracks().forEach(t=>stream.addTrack(t));
 const rec=new MediaRecorder(stream,{mimeType:o.mime,videoBitsPerSecond:Math.round(W*H*o.fps*.12),audioBitsPerSecond:128000}),chunks=[];
 rec.ondataavailable=e=>e.data&&e.data.size&&chunks.push(e.data);const stopped=new Promise(ok=>rec.onstop=ok);
 const draw=async T=>{const F=frameState(p,T,undefined,T,true,true),tr=F.tr,cm=F.cam;
  // Finish loading every animated character image BEFORE clearing the canvas.
  // captureStream can sample the canvas while image decoding is pending; clearing first
  // exposed incomplete frames and made characters flash/disappear in exported video.
  const parts=await Promise.all(F.items.map(async q=>{const hh=q.it.s*.5*H,ww=hh*200/320,vw=ww*260/200,vh=hh*400/320,u=svgUrl(dedupe(Char.svg(q.c,q.an,q.t,q.it.expr,q.mo).replace('viewBox="0 0 200 320"',`viewBox="-30 -60 260 400" width="${vw}" height="${vh}"`))),im=await loadImg(u);URL.revokeObjectURL(u);return{im,q,ww,hh,vw,vh}}));
  // Draw the complete frame in one synchronous pass so the recorder never sees a blank character layer.
  g.fillStyle='#000';g.fillRect(0,0,W,H);
  g.save();g.translate(W/2+(cm.tx+(tr?tr.off:0))*W,H/2);g.scale(cm.s,cm.s);g.translate(-W/2,-H/2);g.drawImage(bgs[F.sc.bg],0,0);
  for(const r of parts){g.save();g.translate(r.q.it.x/100*W,r.q.it.y/100*H);if(r.q.it.flip)g.scale(-1,1);g.drawImage(r.im,-r.ww/2-30*r.ww/200,-r.hh/2-60*r.hh/320,r.vw,r.vh);g.restore()}
  g.restore();
  const ln=F.ln;if(ln&&ln.text){const who=ln.who==='narrator'?'':((S.chars.find(c=>c.id===ln.who)||{}).name||'?')+': ',fs=Math.round(Math.min(W,H)*.05);g.font=`900 ${fs}px "Trebuchet MS","Segoe UI",sans-serif`;
   const L=wrapText(g,who+ln.text,W*.9-fs),bh=L.length*fs*1.25+fs*.7,by=H*.96-bh,bx=W*.05;g.fillStyle='#fff';g.strokeStyle='#2B2140';g.lineWidth=Math.max(3,fs*.12);g.beginPath();g.roundRect(bx,by,W*.9,bh,fs*.5);g.fill();g.stroke();
   g.fillStyle='#2B2140';g.textAlign='center';g.textBaseline='top';L.forEach((t,i)=>g.fillText(t,W/2,by+fs*.35+i*fs*1.25))}
  if(tr&&tr.a>0){g.globalAlpha=tr.a;g.fillStyle=tr.color;g.fillRect(0,0,W,H);g.globalAlpha=1}};
 let wake=null;try{wake=await navigator.wakeLock.request('screen')}catch(e){}
 try{rec.start(500);const t0=performance.now()+lead*1000;
  for(;;){if(ctl.cancel)throw new Error('Export cancelled');const T=Math.max(0,(performance.now()-t0)/1000);if(T>=total)break;await draw(T);prog(T/total);await new Promise(r=>requestAnimationFrame(r))}
  await draw(Math.max(0,total-.001));await new Promise(r=>setTimeout(r,500));rec.stop();await stopped}
 finally{if(rec.state!=='inactive')try{rec.stop()}catch(e){}srcs.forEach(s=>{try{s.stop()}catch(e){}});A.out=null;if(A.b){A.b.disconnect();A.b=null}stream.getTracks().forEach(t=>t.stop());if(wake)wake.release().catch(()=>{})}
 return new Blob(chunks,{type:rec.mimeType||o.mime})}
function vExport(m){
 if(!S.cur){m.append(h('h2',{},'Export Video'),h('p',{},'Open or create a story first.'),h('button',{class:'go',onclick:()=>show('projects')},'My Projects'));return}
 const p=migrate(S.cur),total=p.scenes.reduce((a,s)=>a+s.dur,0),can=!!(window.MediaRecorder&&HTMLCanvasElement.prototype.captureStream&&AudioContext),fm=can?FORMATS.filter(f=>MediaRecorder.isTypeSupported(f[0])):[];
 const o={ori:p.aspect==='16/9'?'16/9':'9/16',res:0,fps:30,fmt:0},box=h('div',{class:'sndbox'}),out=h('div'),bar=h('i'),ctl={};
 const ttsN=p.scenes.flatMap(s=>s.lines).filter(l=>l.tts&&!l.aid).length;
 const dims=()=>[[540,960],[720,1280],[1080,1920]].map(([a,b])=>o.ori==='9/16'?[a,b]:[b,a]);
 function draw(){box.innerHTML='';
  box.append(h('p',{},`"${p.name}": ${p.scenes.length} scene(s), ${total.toFixed(1)} seconds.`),
   row('Shape',sel([['9/16','Vertical 9:16 (Shorts, Reels)'],['16/9','Horizontal 16:9 (YouTube)']],o.ori,v=>{o.ori=v;draw()})),
   row('Size',sel(dims().map((x,i)=>[i,x[0]+' x '+x[1]+['  (fastest)','  (HD)','  (Full HD, slow on phones)'][i]]),o.res,v=>o.res=+v)),
   row('Frames per second',sel([30,24],o.fps,v=>o.fps=+v)),
   fm.length?row('File type',sel(fm.map((f,i)=>[i,f[1]]),o.fmt,v=>o.fmt=+v)):h('p',{class:'bad'},can?'This browser cannot record in any video format. Please use Chrome.':'This browser cannot export video. Please use Chrome on a computer or Android.'),
   h('small',{},fm.some(f=>f[0].includes('mp4'))?'WebM is the safest choice. This browser can also write MP4, but Chrome\'s MP4 recording is new and can have timing glitches. Files are only called MP4 when the browser really made an MP4.':'MP4 is not available in this browser, so the video is saved as WebM. It plays in Chrome and VLC and uploads to YouTube. It is never renamed to MP4.'),
   ttsN?h('p',{class:'bad'},ttsN+' line(s) use a computer voice. Browsers cannot record that voice, so those lines will be silent in the video. Record or upload audio for those lines to include them.'):h('small',{}, ''),
   h('small',{},'The video is recorded in real time, so a 60 second story takes about 60 seconds. Keep this screen open and the phone awake.'),
   h('div',{class:'row'},h('button',{class:'go',...(fm.length?{}:{disabled:''}),onclick:start},'Start export'),h('button',{class:'warn',onclick:()=>ctl.cancel=true},'Cancel')),h('div',{class:'bar'},bar))}
 async function start(){ctl.cancel=false;S.exp=ctl;out.innerHTML='';bar.style.width='0';const[w,hh]=dims()[o.res];A.stopAll();
  try{const blob=await renderVideo(p,{w,h:hh,fps:o.fps,mime:fm[o.fmt][0]},k=>bar.style.width=Math.round(k*100)+'%',ctl);bar.style.width='100%';
   if(!blob.size)throw new Error('The browser produced an empty video');
   const url=URL.createObjectURL(blob),ext=blob.type.includes('mp4')?'mp4':'webm',nm=(p.name.replace(/[^\w\- ]+/g,'').trim()||'kidztale');
   out.append(h('p',{},`Done! ${(blob.size/1048576).toFixed(1)} MB, ${ext.toUpperCase()} (${blob.type||'recorded by the browser'}).`),h('video',{class:'res',src:url,controls:'',playsinline:''}),h('a',{class:'dl',href:url,download:nm+'.'+ext},'Download video'))}
  catch(e){out.append(h('p',{class:'bad'},'Export problem: '+(e.message||e)))}}
 m.append(h('h2',{},'Export Video'),box,out);draw();
}

