// Camera moves, scene transitions, and frameState(): what is on screen at time T. Used by BOTH the editor preview and video export.
const CAMS=[['none','No camera move'],['zoomin','Zoom in'],['zoomout','Zoom out'],['panleft','Pan left'],['panright','Pan right']];
const TRS=[['cut','Cut (no effect)'],['fade','Fade from black'],['fadewhite','Fade from white'],['slide','Slide in']];
const ease=k=>k<.5?2*k*k:1-Math.pow(-2*k+2,2)/2;
function camAt(sc,lt){const c=sc.cam||{},d=Math.max(.3,Math.min(sc.dur,c.dur||sc.dur)),k=ease(Math.min(1,lt/d));
 return({zoomin:{s:1+.3*k,tx:0},zoomout:{s:1.3-.3*k,tx:0},panleft:{s:1.25,tx:-.1+.2*k},panright:{s:1.25,tx:.1-.2*k}})[c.type]||{s:1,tx:0}}
function trAt(sc,lt){const t=sc.tr||{},d=Math.max(.2,t.dur||1);if(!t.type||t.type==='cut'||lt>=d)return null;const k=1-ease(lt/d);return t.type==='slide'?{off:k,a:0}:{a:k,color:t.type==='fadewhite'?'#fff':'#000',off:0}}
function sceneAt(p,T){let a=0;for(let i=0;i<p.scenes.length;i++){const d=p.scenes[i].dur;if(T<a+d||i===p.scenes.length-1)return[i,a];a+=d}return[0,0]}
// live=true while playing/exporting (camera, lip-sync). exp=true while exporting (computer voices cannot be captured, so they do not lip-sync).
function frameState(p,T,si,ta,live,exp){let a;if(si==null)[si,a]=sceneAt(p,T);else a=p.scenes.slice(0,si).reduce((x,s)=>x+s.dur,0);
 const sc=p.scenes[si],lt=Math.max(0,Math.min(sc.dur,T-a)),n=sc.lines.length,idx=n?Math.min(n-1,Math.floor(lt/sc.dur*n)):-1,ln=idx>=0?sc.lines[idx]:null,ls=n?sc.dur/n*idx:0;
 const items=sc.items.map(it=>{const c=S.chars.find(x=>x.id===it.cid);if(!c)return null;let an=it.anim,mo=null;
  if(live&&ln&&ln.who===it.cid){const m=A.mouth(ln,lt-ls,exp);if(m===undefined)an='talk';else if(m>=0)mo=m}
  return{it,c,an,mo,t:ta*(it.speed||1)}}).filter(Boolean);
 return{si,sc,lt,ln,items,cam:live?camAt(sc,lt):{s:1,tx:0},tr:live?trAt(sc,lt):null}}
function camPanel(sc,changed,preview){sc.cam=sc.cam||{type:'none',dur:sc.dur};sc.tr=sc.tr||{type:'cut',dur:1};
 const num=(l,o,k,min,max,step)=>row(l,h('input',{type:'number',min,max,step,value:o[k],onchange:e=>{o[k]=Math.max(min,Math.min(max,+e.target.value||min));changed()}}));
 return h('div',{class:'sndbox'},h('h3',{},'Camera and transition'),row('Camera move',sel(CAMS,sc.cam.type,v=>{sc.cam.type=v;changed()})),num('Camera move duration (seconds)',sc.cam,'dur',.5,120,.5),
  row('Transition into this scene',sel(TRS,sc.tr.type,v=>{sc.tr.type=v;changed()})),num('Transition duration (seconds)',sc.tr,'dur',.2,5,.1),h('button',{class:'go',onclick:preview},'Preview this scene with effects'))}
