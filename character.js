// Cartoon character engine: draws an editable SVG from a character's settings and an animation pose.
const INK='#2B2140';
const Char={
hairs:['short','spiky','bob','none'],anims:['idle','walk','run','jump','wave','talk','dance'],exprs:['happy','laugh','sad','angry','surprised'],
blank(){return{id:'c'+Date.now().toString(36),name:'New Hero',skin:'#F4C28F',shape:'round',hair:'short',hairColor:'#1b1b1b',eye:'#5a3216',eyeSize:1,shirt:'#1BB6A6',pants:'#2F6FDB',shoes:'#ffffff',build:1,acc:'none',expr:'happy'}},
defaults(){const b=this.blank();return[{...b,id:'rohan',name:'Rohan'},{...b,id:'aman',name:'Aman',shirt:'#FF8A3D'}]},
pose(a,t){let bob=Math.sin(t*2)*1.5,y=0,la=3,ra=-3,ll=0,rl=0,m=0;
 if(a==='walk'||a==='run'){const f=a==='run'?14:8,k=a==='run'?45:30,s=Math.sin(t*f);la=s*k;ra=-s*k;ll=-s*k*.8;rl=s*k*.8;bob=-Math.abs(s)*5}
 if(a==='jump'){y=-Math.abs(Math.sin(t*4))*45;la=40;ra=-40;ll=10;rl=-10}
 if(a==='wave')ra=-(145+Math.sin(t*10)*22);
 if(a==='dance'){const s=Math.sin(t*8);la=100+s*30;ra=-(100-s*30);bob=-Math.abs(s)*8;ll=s*12;rl=s*12}
 if(a==='talk'){m=Math.abs(Math.sin(t*11))*(Math.sin(t*3)>-.3?1:.2);ra=-20-Math.sin(t*5)*15}
 return{bob:bob+y,la,ra,ll,rl,m}},
svg(c,anim='idle',t=0,expr){
 const P=this.pose(anim,t),e=expr||c.expr||'happy',b=c.build||1,w=30*b,S=`stroke="${INK}" stroke-width="5" stroke-linejoin="round"`,L=`fill="none" ${S} stroke-linecap="round"`;
 const arm=(x,a)=>`<g transform="rotate(${a} ${x} 162)"><rect x="${x-7}" y="158" width="14" height="58" rx="7" fill="${c.skin}" ${S}/><rect x="${x-10}" y="154" width="20" height="26" rx="9" fill="${c.shirt}" ${S}/></g>`;
 const leg=(x,a,d)=>`<g transform="rotate(${a} ${x} 226)"><rect x="${x-7}" y="250" width="14" height="38" fill="${c.skin}" ${S}/><ellipse cx="${x+d*3}" cy="292" rx="17" ry="9" fill="${c.shoes}" ${S}/><rect x="${x-13}" y="222" width="26" height="36" rx="8" fill="${c.pants}" ${S}/></g>`;
 const ey=c.eyeSize||1,blink=t%3.2<.14,eye=x=>`<ellipse cx="${x}" cy="92" rx="${11*ey}" ry="${blink?1.5:13*ey}" fill="#fff" ${S} stroke-width="3"/>`+(blink?'':`<circle cx="${x}" cy="93" r="${6.5*ey}" fill="${c.eye}"/><circle cx="${x}" cy="93" r="${3*ey}" fill="${INK}"/><circle cx="${x+2}" cy="90" r="2" fill="#fff"/>`);
 const inner={happy:-1,laugh:-3,sad:-9,angry:8,surprised:-10}[e]||0,ob=e==='surprised'?-8:0;
 const brow=`<path d="M62 ${72+ob} L92 ${72+ob+inner}M138 ${72+ob} L108 ${72+ob+inner}" ${L}/>`;
 const open=`fill="#8b2b3a" ${S} stroke-width="4"`;
 const mouth=anim==='talk'?`<ellipse cx="100" cy="122" rx="${8+P.m*3}" ry="${2+P.m*9}" ${open}/>`:{happy:`<path d="M80 114 Q100 136 120 114" ${L}/>`,laugh:`<path d="M76 112 Q100 146 124 112Z" ${open}/>`,sad:`<path d="M82 124 Q100 106 118 124" ${L}/>`,angry:`<path d="M84 120 L116 120" ${L}/>`,surprised:`<ellipse cx="100" cy="122" rx="7" ry="10" ${open}/>`}[e];
 const hair={short:'M46 90 Q40 30 100 32 Q160 30 154 90 Q140 62 100 60 Q60 62 46 90Z',spiky:'M46 88 L40 48 L66 58 L74 28 L96 50 L116 24 L128 54 L156 42 L154 88 Q140 62 100 60 Q60 62 46 88Z',bob:'M42 112 Q36 28 100 30 Q164 28 158 112 L140 112 Q146 66 100 62 Q54 66 60 112Z',none:''}[c.hair]||'';
 const acc=c.acc==='glasses'?`<circle cx="78" cy="92" r="17" fill="#fff3" ${S} stroke-width="4"/><circle cx="122" cy="92" r="17" fill="#fff3" ${S} stroke-width="4"/><path d="M95 92h10" ${L}/>`:c.acc==='cap'?`<path d="M44 76 Q46 24 100 24 Q154 24 156 76Z" fill="${c.shirt}" ${S}/><path d="M96 70 h74 q6 0 6 8 h-80Z" fill="${c.shirt}" ${S}/>`:'';
 const head=c.shape==='oval'?`<ellipse cx="100" cy="92" rx="50" ry="58" fill="${c.skin}" ${S}/>`:`<circle cx="100" cy="92" r="55" fill="${c.skin}" ${S}/>`;
 return`<svg viewBox="0 0 200 320" xmlns="http://www.w3.org/2000/svg"><ellipse cx="100" cy="304" rx="55" ry="8" fill="#0002"/><g transform="translate(0 ${P.bob})">${leg(100-w*.5,P.ll,-1)}${leg(100+w*.5,P.rl,1)}<rect x="${100-w}" y="148" width="${2*w}" height="84" rx="20" fill="${c.shirt}" ${S}/>${arm(100-w-7,P.la)}${arm(100+w+7,P.ra)}<circle cx="46" cy="95" r="9" fill="${c.skin}" ${S}/><circle cx="154" cy="95" r="9" fill="${c.skin}" ${S}/>${head}<circle cx="64" cy="112" r="7" fill="#ff7a9a55"/><circle cx="136" cy="112" r="7" fill="#ff7a9a55"/>${eye(78)}${eye(122)}${brow}<path d="M100 102 q5 6 0 8" ${L} stroke-width="3"/>${mouth}${hair?`<path d="${hair}" fill="${c.hairColor}" ${S}/>`:''}${acc}</g></svg>`}};
